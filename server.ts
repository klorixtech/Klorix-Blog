import express from 'express';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const FIREBASE_PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID || 'klorix-blog';
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'klorixtech@gmail.com').toLowerCase();

const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '2mb' }));

// Shared server-side Gemini client (API key stays strictly on the server)
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// ---------------------------------------------------------------------------
// Cryptographic Firebase ID Token verification via Google's public x509 certs
// (No IAM or firebase-admin service account required)
// ---------------------------------------------------------------------------
let cachedCerts: Record<string, string> | null = null;
let certsExpiresAt = 0;

async function getGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedCerts && now < certsExpiresAt) {
    return cachedCerts;
  }
  const resp = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  if (!resp.ok) {
    throw new Error('Unable to fetch Google signing certificates.');
  }
  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Math.min(Number(maxAgeMatch[1]), 3600) : 1800;
  cachedCerts = (await resp.json()) as Record<string, string>;
  certsExpiresAt = now + maxAgeSec * 1000;
  return cachedCerts;
}

function decodeBase64Url(input: string): Buffer {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (normalized.length % 4)) % 4;
  return Buffer.from(normalized + '='.repeat(padLen), 'base64');
}

interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  emailVerified: boolean;
}

async function verifyFirebaseIdToken(token: string): Promise<VerifiedFirebaseUser> {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed authentication token.');
  }
  const [headerB64, payloadB64, sigB64] = parts;
  const header = JSON.parse(decodeBase64Url(headerB64).toString('utf8')) as {
    alg?: string;
    kid?: string;
  };
  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported token algorithm or missing key ID.');
  }

  const certs = await getGooglePublicCerts();
  const cert = certs[header.kid];
  if (!cert) {
    throw new Error('Token signing key not recognized.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();
  const isValidSig = verifier.verify(cert, decodeBase64Url(sigB64));
  if (!isValidSig) {
    throw new Error('Invalid token signature.');
  }

  const payload = JSON.parse(decodeBase64Url(payloadB64).toString('utf8')) as {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    email?: string;
    email_verified?: boolean;
  };

  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.aud !== FIREBASE_PROJECT_ID) {
    throw new Error('Token audience mismatch.');
  }
  if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) {
    throw new Error('Token issuer mismatch.');
  }
  if (!payload.sub || !payload.exp || payload.exp < nowSec) {
    throw new Error('Authentication token expired.');
  }

  return {
    uid: payload.sub,
    email: (payload.email || '').toLowerCase(),
    emailVerified: Boolean(payload.email_verified),
  };
}

async function requireAdminAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Sign in with your authorized admin account to continue.' });
      return;
    }
    const token = authHeader.slice(7).trim();
    const user = await verifyFirebaseIdToken(token);
    if (!user.emailVerified || user.email !== ADMIN_EMAIL) {
      res.status(403).json({
        error: `Access restricted to the verified admin account (${ADMIN_EMAIL}).`,
      });
      return;
    }
    next();
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unauthorized';
    res.status(401).json({ error: msg });
  }
}

// ---------------------------------------------------------------------------
// Input validation schemas & AI Newsroom Generator
// ---------------------------------------------------------------------------
const ALLOWED_ARTICLE_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-helium',
  'gemini-3.5-flash',
  'gemini-3-flash-preview',
  'gemini-3.7-flash',
  'gemini-3.6-flash',
] as const;

const generateSchema = z.object({
  category: z
    .enum([
      'U.S. News',
      'World',
      'Business',
      'Tech & AI',
      'Politics',
      'Science',
      'Health',
      'Entertainment',
    ])
    .default('World'),
  topic: z.string().trim().max(240).optional(),
  tone: z.enum(['Breaking News', 'In-Depth Analysis', 'Explainer']).default('In-Depth Analysis'),
  length: z.enum(['concise', 'standard', 'longform']).default('standard'),
  model: z.enum(ALLOWED_ARTICLE_MODELS).default('gemini-3.5-flash-lite'),
  excludeTitles: z.array(z.string().trim().max(200)).max(60).optional(),
});

const testConnectionSchema = z.object({
  model: z.enum(ALLOWED_ARTICLE_MODELS).default('gemini-3.5-flash-lite'),
});

interface GroundedSource {
  url: string;
  title: string;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 90);
}

function extractSafeJson(raw: string): Record<string, unknown> {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate) as Record<string, unknown>;
  } catch {
    const firstBrace = candidate.indexOf('{');
    const lastBrace = candidate.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(candidate.slice(firstBrace, lastBrace + 1)) as Record<string, unknown>;
    }
    throw new Error('Could not parse structured article JSON from the model response.');
  }
}

async function generateNewsArticle(params: z.infer<typeof generateSchema>) {
  const ai = getGeminiClient();
  const wordTarget =
    params.length === 'concise' ? '450-600' : params.length === 'longform' ? '950-1200' : '650-850';

  const topicInstruction = params.topic
    ? `Focus specifically on: "${params.topic}".`
    : `Research and pick ONE trending, high-search-interest recent development in ${params.category} that readers in the United States, UK, Canada, and Europe are actively searching for right now.`;

  const excludeBlock =
    params.excludeTitles && params.excludeTitles.length > 0
      ? `\nDO NOT repeat or closely duplicate any of these already-published headlines:\n- ${params.excludeTitles.slice(0, 30).join('\n- ')}`
      : '';

  const systemInstruction = `You are a senior editor and investigative journalist at Klorix Blog (published by Klorix Tech), an authoritative U.S., European, and global digital newsroom.
Write strictly in crisp, objective, high-credibility English tailored for Tier-1 readers in the United States, UK, Canada, Australia, and Western Europe.
Optimize naturally for Google Search, Google News, and Google Discover: clear intent-matching headline, concise meta description, strong H2 subheadings, and authoritative context.
Never fabricate quotes, statistics, or URLs.
Return ONLY a valid JSON object (no markdown commentary outside JSON) with these exact string/array keys:
{
  "title": "Compelling broadsheet headline (55-85 chars, high-intent US/Europe SEO friendly)",
  "excerpt": "Concise deck summarizing the key takeaway (130-158 chars, ideal for meta description)",
  "content": "Multi-paragraph article (${wordTarget} words). Separate paragraphs with double newlines. Use '## Subheading' for 2-4 clear SEO section breaks. Include factual context and U.S./European economic or policy impact.",
  "pullQuote": "One sharp analytical takeaway sentence (max 140 chars)",
  "author": "Realistic staff desk name, e.g. Klorix Washington Desk or Klorix Global Markets Desk",
  "readTime": "e.g. 5 min read",
  "tags": ["tag1", "tag2", "tag3", "tag4"],
  "seoTitle": "SEO title tag strictly under 60 chars",
  "seoDescription": "Meta description 120-158 chars",
  "seoKeywords": "comma, separated, high-intent, us, europe, keywords"
}`;

  const promptInput = `Category: ${params.category}\nFormat: ${params.tone}\n${topicInstruction}\nTarget word count: ${wordTarget} words.${excludeBlock}`;

  let interaction;
  try {
    interaction = await ai.interactions.create({
      model: params.model,
      system_instruction: systemInstruction,
      input: promptInput,
      tools: [{ type: 'google_search' }],
      store: false,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    // If a lightweight model rejects google_search tool specifically, retry text-only without hiding auth/quota errors
    if (
      msg.includes('tool') ||
      msg.includes('google_search') ||
      msg.includes('unsupported')
    ) {
      interaction = await ai.interactions.create({
        model: params.model,
        system_instruction: systemInstruction,
        input: promptInput,
        store: false,
      });
    } else {
      throw err;
    }
  }

  const rawText = interaction.output_text || '';
  if (!rawText) {
    throw new Error('The AI service returned an empty response.');
  }

  // Extract grounded web citations from tool annotations
  const sourcesMap = new Map<string, GroundedSource>();
  for (const step of interaction.steps ?? []) {
    if (step.type === 'model_output') {
      for (const block of step.content ?? []) {
        if (block.type === 'text') {
          for (const ann of block.annotations ?? []) {
            if (ann.type === 'url_citation' && ann.url && /^https?:\/\//i.test(ann.url)) {
              if (!sourcesMap.has(ann.url)) {
                sourcesMap.set(ann.url, {
                  url: ann.url,
                  title: ann.title || new URL(ann.url).hostname.replace(/^www\./, ''),
                });
              }
            }
          }
        }
      }
    }
  }

  const parsed = extractSafeJson(rawText);
  const title = String(parsed.title || 'Global Briefing Update').trim().slice(0, 200);
  const excerpt = String(parsed.excerpt || '').trim().slice(0, 500);
  const content = String(parsed.content || '').trim();
  const pullQuote = String(parsed.pullQuote || '').trim().slice(0, 220);
  const author = String(parsed.author || 'Klorix Editorial Desk').trim().slice(0, 80);
  const readTime = String(parsed.readTime || '4 min read').trim().slice(0, 30);
  const tags = Array.isArray(parsed.tags)
    ? parsed.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 6)
    : [params.category];
  const seoTitle = String(parsed.seoTitle || title).trim().slice(0, 70);
  const seoDescription = String(parsed.seoDescription || excerpt).trim().slice(0, 165);
  const seoKeywords = String(parsed.seoKeywords || tags.join(', ')).trim().slice(0, 260);

  return {
    title,
    slug: `${slugify(title)}-${Date.now().toString(36).slice(-4)}`,
    excerpt: excerpt || content.slice(0, 155),
    content,
    pullQuote,
    category: params.category,
    author,
    readTime,
    tags,
    seoTitle,
    seoDescription,
    seoKeywords,
    isBreaking: params.tone === 'Breaking News',
    isAiGenerated: true,
    sources: Array.from(sourcesMap.values()).slice(0, 8),
    modelUsed: params.model,
  };
}

// ---------------------------------------------------------------------------
// API Routes
// ---------------------------------------------------------------------------
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    cronConfigured: Boolean(process.env.CRON_SECRET),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/visitor-geo', (req, res) => {
  const headerStr = (name: string): string => {
    const val = req.headers[name];
    return typeof val === 'string' ? val.trim() : '';
  };

  const country =
    headerStr('x-vercel-ip-country') ||
    headerStr('cf-ipcountry') ||
    headerStr('x-appengine-country') ||
    '';
  const region =
    headerStr('x-vercel-ip-country-region') ||
    headerStr('x-appengine-region') ||
    '';
  const city =
    decodeURIComponent(headerStr('x-vercel-ip-city') || headerStr('x-appengine-city') || '');

  res.json({
    country: country && country !== 'XX' ? country : null,
    region: region || null,
    city: city && city !== '?' ? city : null,
  });
});

app.post('/api/ai/test-connection', requireAdminAuth, async (req, res) => {
  const parsed = testConnectionSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400).json({ connected: false, error: 'Invalid model selected.' });
    return;
  }
  const startedAt = Date.now();
  try {
    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: parsed.data.model,
      input: 'Reply with OK only.',
      store: false,
    });
    const latencyMs = Date.now() - startedAt;
    res.json({
      connected: true,
      model: parsed.data.model,
      latencyMs,
      reply: (interaction.output_text || 'OK').trim().slice(0, 40),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Connection test failed.';
    const lower = message.toLowerCase();
    const status =
      lower.includes('api_key') || lower.includes('permission_denied') || lower.includes('gemini_api_key')
        ? 503
        : lower.includes('quota') || lower.includes('429') || lower.includes('resource_exhausted')
        ? 429
        : 500;
    res.status(status).json({
      connected: false,
      model: parsed.data.model,
      latencyMs: Date.now() - startedAt,
      error: message,
    });
  }
});

app.post('/api/ai/generate-article', requireAdminAuth, async (req, res) => {
  const parsed = generateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid article generation parameters.' });
    return;
  }

  try {
    const article = await generateNewsArticle(parsed.data);
    res.json({ article });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate article.';
    const lower = message.toLowerCase();
    const status =
      lower.includes('api_key') || lower.includes('permission_denied') || lower.includes('gemini_api_key')
        ? 503
        : lower.includes('quota') || lower.includes('429') || lower.includes('resource_exhausted')
        ? 429
        : 500;
    res.status(status).json({ error: message });
  }
});

// Automated Vercel Cron endpoint (secured via CRON_SECRET bearer header)
app.post('/api/cron/auto-post', async (req, res) => {
  const expectedSecret = process.env.CRON_SECRET;
  if (!expectedSecret) {
    res.status(503).json({ error: 'CRON_SECRET is not configured on the server.' });
    return;
  }
  const authHeader = req.headers.authorization || '';
  const provided = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (
    !provided ||
    provided.length !== expectedSecret.length ||
    !crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(expectedSecret))
  ) {
    res.status(401).json({ error: 'Invalid cron authorization.' });
    return;
  }

  const parsed = generateSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid cron payload.' });
    return;
  }

  try {
    const article = await generateNewsArticle(parsed.data);
    res.json({ article, generatedAt: new Date().toISOString() });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Cron generation failed.';
    res.status(500).json({ error: message });
  }
});

// ---------------------------------------------------------------------------
// Dev (Vite middleware) vs. Production static serving
// ---------------------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, '..', 'dist');
    const fallbackDist = path.resolve(__dirname, 'dist');
    const serveDir = fs.existsSync(distPath) ? distPath : fallbackDist;
    app.use(express.static(serveDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(serveDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Klorix Blog server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
