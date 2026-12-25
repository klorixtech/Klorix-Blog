import type { ApiRequest, ApiResponse } from './_lib/aiCore.js';
import { sendJson } from './_lib/aiCore.js';

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method && req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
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
    headerStr('x-vercel-ip-country-region') || headerStr('x-appengine-region') || '';
  const rawCity = headerStr('x-vercel-ip-city') || headerStr('x-appengine-city') || '';
  let city = rawCity;
  try {
    city = decodeURIComponent(rawCity);
  } catch {
    city = rawCity;
  }

  sendJson(res, 200, {
    country: country && country !== 'XX' ? country : null,
    region: region || null,
    city: city && city !== '?' ? city : null,
  });
}
