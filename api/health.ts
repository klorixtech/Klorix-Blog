import type { ApiRequest, ApiResponse } from './_lib/aiCore.js';
import { sendJson } from './_lib/aiCore.js';

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method && req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  sendJson(res, 200, {
    status: 'ok',
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    cronConfigured: Boolean(process.env.CRON_SECRET),
    timestamp: new Date().toISOString(),
  });
}
