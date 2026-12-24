import { ExternalLink } from 'lucide-react';
import { useBlog } from '../context/BlogContext';

interface AdSlotBannerProps {
  slot: 'header' | 'inArticle' | 'sidebar' | 'footer';
  className?: string;
}

const SLOT_META: Record<
  AdSlotBannerProps['slot'],
  { label: string; sizeHint: string; iframeHeight: string }
> = {
  header: {
    label: 'Advertisement · Leaderboard',
    sizeHint: '728 × 90 / Responsive Display',
    iframeHeight: 'h-[100px]',
  },
  inArticle: {
    label: 'Advertisement · In-Article Unit',
    sizeHint: 'Fluid Native Banner',
    iframeHeight: 'h-[120px]',
  },
  sidebar: {
    label: 'Sponsored · Display Unit',
    sizeHint: '300 × 250 Medium Rectangle',
    iframeHeight: 'h-[260px]',
  },
  footer: {
    label: 'Advertisement · Bottom Banner',
    sizeHint: '970 × 90 Responsive',
    iframeHeight: 'h-[100px]',
  },
};

function isSafeHttpsUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function AdSlotBanner({ slot, className = '' }: AdSlotBannerProps) {
  const { ads, isAdmin } = useBlog();
  if (!ads.adsEnabled) return null;

  const meta = SLOT_META[slot];
  const useAdsterra = ads.network === 'adsterra' || ads.network === 'both';
  const useAdsense = ads.network === 'adsense' || ads.network === 'both';

  const adsterraBannerUrl =
    slot === 'header'
      ? ads.adsterraHeaderBannerUrl
      : slot === 'inArticle'
      ? ads.adsterraInArticleBannerUrl
      : slot === 'sidebar'
      ? ads.adsterraSidebarBannerUrl
      : ads.adsterraFooterBannerUrl;

  const adsenseSlotId =
    slot === 'header'
      ? ads.headerSlotId
      : slot === 'inArticle'
      ? ads.inArticleSlotId
      : slot === 'sidebar'
      ? ads.sidebarSlotId
      : ads.footerSlotId;

  // 1. Live Adsterra sandboxed HTTPS banner embed
  if (useAdsterra && isSafeHttpsUrl(adsterraBannerUrl)) {
    return (
      <aside aria-label="Advertisement" className={`w-full text-center ${className}`}>
        <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
          Advertisement
        </p>
        <div className={`w-full overflow-hidden rounded-lg border border-[#E2E6EC] dark:border-[#222C3A] bg-white dark:bg-[#121821] ${meta.iframeHeight}`}>
          <iframe
            src={adsterraBannerUrl.trim()}
            title={meta.label}
            sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
            referrerPolicy="no-referrer"
            className="w-full h-full border-0"
          />
        </div>
      </aside>
    );
  }

  // 2. Live Adsterra Direct / Smartlink sponsored callout (only on sidebar / inArticle)
  if (
    useAdsterra &&
    (slot === 'sidebar' || slot === 'inArticle') &&
    isSafeHttpsUrl(ads.adsterraDirectLink)
  ) {
    return (
      <aside
        aria-label="Sponsored content"
        className={`rounded-lg border border-[#E2E6EC] dark:border-[#222C3A] bg-white dark:bg-[#121821] p-4 flex items-center justify-between gap-4 ${className}`}
      >
        <div className="min-w-0">
          <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
            Sponsored
          </p>
          <p className="text-sm font-serif font-semibold text-[#0F1419] dark:text-white mt-0.5">
            Featured Partner Offer
          </p>
        </div>
        <a
          href={ads.adsterraDirectLink.trim()}
          target="_blank"
          rel="noopener noreferrer sponsored nofollow"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F2942] hover:bg-[#173B5E] rounded-md whitespace-nowrap shrink-0"
        >
          Learn More
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </aside>
    );
  }

  // 3. Google AdSense configured placeholder (ready when Publisher script is live)
  const adsenseConfigured = useAdsense && Boolean(ads.adsensePublisherId && adsenseSlotId);
  if (!adsenseConfigured && !isAdmin) return null;

  return (
    <aside
      aria-label="Advertisement"
      className={`border border-dashed border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/50 rounded-lg px-4 py-4 text-center ${className}`}
    >
      <p className="text-[11px] font-mono text-slate-400 dark:text-slate-500 tracking-wide">
        {meta.label}
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
        {adsenseConfigured
          ? `AdSense unit ready (${ads.adsensePublisherId} · Slot ${adsenseSlotId})`
          : `${meta.sizeHint} — Configure Adsterra or AdSense in Admin → Monetization`}
      </p>
    </aside>
  );
}
