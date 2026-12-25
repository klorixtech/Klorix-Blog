import crypto from 'crypto';
import type { IncomingMessage, ServerResponse } from 'http';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const FIREBASE_PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID || 'klorix-blog';
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'klorixtech@gmail.com').toLowerCase();

export const ALLOWED_ARTICLE_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-helium',
  'gemini-3.5-flash',
  'gemini-3-flash-preview',
  'gemini-3.7-flash',
  'gemini-3.6-flash',
] as const;

export const generateSchema = z.object({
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

export const testConnectionSchema = z.object({
  model: z.enum(ALLOWED_ARTICLE_MODELS).default('gemini-3.5-flash-lite'),
});

export type ApiRequest = IncomingMessage & {
  body?: unknown;
};

export type ApiResponse = ServerResponse & {
  status?: (code: number) => ApiResponse;
  json?: (payload: unknown) => ApiResponse | void;
};

export function sendJson(res: ApiResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export async function readJsonBody(req: ApiRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in Vercel Environment Variables.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// Cryptographic Firebase ID token verification using Google's public x509 certs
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

export async function verifyAdminRequest(
  req: ApiRequest,
  res: ApiResponse
): Promise<boolean> {
  try {
    const authHeader =
      typeof req.headers.authorization === 'string' ? req.headers.authorization : '';
    if (!authHeader.startsWith('Bearer ')) {
      sendJson(res, 401, {
        error: 'Sign in with your verified admin account to continue.',
      });
      return false;
    }

    const token = authHeader.slice(7).trim();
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
    if (!verifier.verify(cert, decodeBase64Url(sigB64))) {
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

    const email = (payload.email || '').toLowerCase();
    if (!payload.email_verified || email !== ADMIN_EMAIL) {
      sendJson(res, 403, {
        error: `Access restricted to the verified admin account (${ADMIN_EMAIL}).`,
      });
      return false;
    }

    return true;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unauthorized';
    sendJson(res, 401, { error: msg });
    return false;
  }
}

export function verifyCronSecret(req: ApiRequest, res: ApiResponse): boolean {
  const expectedSecret = process.env.CRON_SECRET;
  if (!expectedSecret) {
    sendJson(res, 503, { error: 'CRON_SECRET is not configured on the server.' });
    return false;
  }
  const authHeader =
    typeof req.headers.authorization === 'string' ? req.headers.authorization : '';
  const provided = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (
    !provided ||
    provided.length !== expectedSecret.length ||
    !crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(expectedSecret))
  ) {
    sendJson(res, 401, { error: 'Invalid cron authorization.' });
    return false;
  }
  return true;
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

interface GroundedSource {
  url: string;
  title: string;
}

export async function generateNewsArticle(params: z.infer<typeof generateSchema>) {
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
    if (msg.includes('tool') || msg.includes('google_search') || msg.includes('unsupported')) {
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
