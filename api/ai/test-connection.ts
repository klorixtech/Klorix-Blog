import type { ApiRequest, ApiResponse } from '../_lib/aiCore.js';
import {
  getGeminiClient,
  readJsonBody,
  sendJson,
  testConnectionSchema,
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
  const parsed = testConnectionSchema.safeParse(body);
  if (!parsed.success) {
    sendJson(res, 400, { connected: false, error: 'Invalid model selected.' });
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
    sendJson(res, 200, {
      connected: true,
      model: parsed.data.model,
      latencyMs: Date.now() - startedAt,
      reply: (interaction.output_text || 'OK').trim().slice(0, 40),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Connection test failed.';
    const lower = message.toLowerCase();
    const status =
      lower.includes('api_key') ||
      lower.includes('permission_denied') ||
      lower.includes('gemini_api_key')
        ? 503
        : lower.includes('quota') || lower.includes('429') || lower.includes('resource_exhausted')
        ? 429
        : 500;
    sendJson(res, status, {
      connected: false,
      model: parsed.data.model,
      latencyMs: Date.now() - startedAt,
      error: message,
    });
  }
}
