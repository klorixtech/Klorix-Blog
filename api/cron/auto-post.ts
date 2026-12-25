import type { ApiRequest, ApiResponse } from '../_lib/aiCore.js';
import {
  generateNewsArticle,
  generateSchema,
  readJsonBody,
  sendJson,
  verifyCronSecret,
} from '../_lib/aiCore.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  if (!verifyCronSecret(req, res)) return;

  const body = await readJsonBody(req);
  const parsed = generateSchema.safeParse(body);
  if (!parsed.success) {
    sendJson(res, 400, { error: 'Invalid cron payload.' });
    return;
  }

  try {
    const article = await generateNewsArticle(parsed.data);
    sendJson(res, 200, { article, generatedAt: new Date().toISOString() });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Cron generation failed.';
    sendJson(res, 500, { error: message });
  }
}
