import { useEffect, useState } from 'react';
import { InfoPageId } from './InfoPagesView';

const CONSENT_KEY = 'klorix_cookie_consent';

interface CookieConsentProps {
  onOpenPolicy: (page: InfoPageId) => void;
}

export function CookieConsent({ onOpenPolicy }: CookieConsentProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (!saved) {
        const timer = window.setTimeout(() => setVisible(true), 1200);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  if (!visible) return null;

  const respond = (choice: 'accepted' | 'essential') => {
    try {
      localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      // ignore
    }
    setVisible(false);
  };

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#0B0F14]/95 backdrop-blur-md border-t border-[#E2E6EC] dark:border-[#222C3A] px-4 py-3"
    >
      <div className="max-w-[1600px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300">
        <p className="leading-relaxed">
          Klorix Blog uses cookies for analytics and advertising relevance (GDPR &amp; CCPA compliant). Read our{' '}
          <button
            type="button"
            onClick={() => onOpenPolicy('privacy')}
            className="font-semibold text-[#0F2942] dark:text-white underline"
          >
            Privacy Policy
          </button>{' '}
          and{' '}
          <button
            type="button"
            onClick={() => onOpenPolicy('cookies')}
            className="font-semibold text-[#0F2942] dark:text-white underline"
          >
            Cookie Policy
          </button>
          .
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => respond('essential')}
            className="px-3 py-1.5 font-medium border border-[#E2E6EC] dark:border-[#222C3A] rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => respond('accepted')}
            className="px-3.5 py-1.5 font-semibold text-white bg-[#0F2942] hover:bg-[#173B5E] rounded-md whitespace-nowrap"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
