import { AnalyticsEvent } from '../types/blog';

export const OWNER_EXCLUDE_KEY = 'klorix_exclude_owner_analytics';

export function isOwnerBrowserExcluded(): boolean {
  try {
    return localStorage.getItem(OWNER_EXCLUDE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setOwnerBrowserExcluded(excluded: boolean): void {
  try {
    if (excluded) {
      localStorage.setItem(OWNER_EXCLUDE_KEY, '1');
    } else {
      localStorage.removeItem(OWNER_EXCLUDE_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function isAdminAnalyticsPath(path: string): boolean {
  return /(?:^|[?&])view=admin(?:&|$)/i.test(path);
}

export function getOrCreateSessionId(): string {
  try {
    const key = 'klorix_session_id';
    let id = sessionStorage.getItem(key);
    if (!id) {
      id = `ses_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(key, id);
    }
    return id;
  } catch {
    return `ses_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function detectDevice(): 'Desktop' | 'Mobile' | 'Tablet' {
  const ua = navigator.userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) return 'Tablet';
  if (/mobi|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) return 'Mobile';
  return 'Desktop';
}

export function detectBrowser(): string {
  const ua = navigator.userAgent;
  if (/Edg\//i.test(ua)) return 'Edge';
  if (/Chrome\//i.test(ua) && !/Chromium\//i.test(ua)) return 'Chrome';
  if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) return 'Safari';
  if (/Firefox\//i.test(ua)) return 'Firefox';
  return 'Other';
}

const TIMEZONE_TO_REGION: Record<string, { country: string; region: string }> = {
  'America/New_York': { country: 'United States', region: 'New York / East Coast' },
  'America/Chicago': { country: 'United States', region: 'Chicago / Central' },
  'America/Denver': { country: 'United States', region: 'Denver / Mountain' },
  'America/Los_Angeles': { country: 'United States', region: 'California / Pacific' },
  'America/Phoenix': { country: 'United States', region: 'Arizona' },
  'America/Anchorage': { country: 'United States', region: 'Alaska' },
  'Pacific/Honolulu': { country: 'United States', region: 'Hawaii' },
  'America/Toronto': { country: 'Canada', region: 'Ontario' },
  'America/Vancouver': { country: 'Canada', region: 'British Columbia' },
  'Europe/London': { country: 'United Kingdom', region: 'London' },
  'Europe/Berlin': { country: 'Germany', region: 'Berlin' },
  'Europe/Paris': { country: 'France', region: 'Île-de-France' },
  'Asia/Dhaka': { country: 'Bangladesh', region: 'Dhaka' },
  'Asia/Kolkata': { country: 'India', region: 'India' },
  'Asia/Singapore': { country: 'Singapore', region: 'Singapore' },
  'Asia/Tokyo': { country: 'Japan', region: 'Tokyo' },
  'Australia/Sydney': { country: 'Australia', region: 'New South Wales' },
};

const ISO_COUNTRY_NAMES: Record<string, string> = {
  US: 'United States',
  CA: 'Canada',
  GB: 'United Kingdom',
  AU: 'Australia',
  DE: 'Germany',
  FR: 'France',
  IN: 'India',
  BD: 'Bangladesh',
  SG: 'Singapore',
  JP: 'Japan',
};

export async function buildVisitEvent(
  path: string,
  articleTitle?: string
): Promise<Omit<AnalyticsEvent, 'id'>> {
  let country = 'Unknown';
  let region = 'Global';
  let city = '';

  try {
    const resp = await fetch('/api/visitor-geo');
    if (resp.ok) {
      const geo = (await resp.json()) as {
        country: string | null;
        region: string | null;
        city: string | null;
      };
      if (geo.country) {
        country = ISO_COUNTRY_NAMES[geo.country.toUpperCase()] || geo.country;
      }
      if (geo.region) region = geo.region;
      if (geo.city) city = geo.city;
    }
  } catch {
    // Fallback to timezone heuristic below
  }

  if (country === 'Unknown') {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const mapped = TIMEZONE_TO_REGION[tz];
    if (mapped) {
      country = mapped.country;
      region = mapped.region;
    } else if (tz.includes('/')) {
      const parts = tz.split('/');
      country = parts[0].replace(/_/g, ' ');
      region = parts[1].replace(/_/g, ' ');
    }
  }

  let referrer = 'Direct';
  if (document.referrer) {
    try {
      const refHost = new URL(document.referrer).hostname.replace(/^www\./, '');
      if (refHost && refHost !== window.location.hostname) {
        referrer = refHost;
      }
    } catch {
      referrer = 'Direct';
    }
  }

  return {
    sessionId: getOrCreateSessionId(),
    path: path.slice(0, 260),
    ...(articleTitle ? { articleTitle: articleTitle.slice(0, 140) } : {}),
    device: detectDevice(),
    browser: detectBrowser(),
    country: country.slice(0, 80),
    region: region.slice(0, 100),
    ...(city ? { city: city.slice(0, 80) } : {}),
    referrer: referrer.slice(0, 120),
    timestamp: new Date().toISOString(),
  };
}
