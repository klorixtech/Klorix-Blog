import type { ApiRequest, ApiResponse } from '../_lib/aiCore.js';
import {
  generateNewsArticle,
  generateSchema,
  readJsonBody,
  sendJson,
  verifyAdminRequest,
} from '../_lib/aiCore.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const isAuthorized = await verifyAdminRequest(req, res);
  if (!isAuthorized) return;

  const body = await readJsonBody(req);
  const parsed = generateSchema.safeParse(body);
  if (!parsed.success) {
    sendJson(res, 400, { error: 'Invalid article generation parameters.' });
    return;
  }

  try {
    const article = await generateNewsArticle(parsed.data);
    sendJson(res, 200, { article });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate article.';
    const lower = message.toLowerCase();
    const status =
      lower.includes('api_key') ||
      lower.includes('permission_denied') ||
      lower.includes('gemini_api_key')
        ? 503
        : lower.includes('quota') || lower.includes('429') || lower.includes('resource_exhausted')
        ? 429
        : 500;
    sendJson(res, status, { error: message });
  }
}
