import { useBlog } from '../context/BlogContext';

interface AdSlotBannerProps {
  slot: 'header' | 'inArticle' | 'sidebar' | 'footer';
  className?: string;
}

const SLOT_LABELS: Record<AdSlotBannerProps['slot'], { label: string; sizeHint: string }> = {
  header: { label: 'Advertisement · Leaderboard', sizeHint: '728 × 90 / Responsive Display' },
  inArticle: { label: 'Advertisement · In-Article Unit', sizeHint: 'Fluid Article Banner' },
  sidebar: { label: 'Sponsored · Display Unit', sizeHint: '300 × 250 Medium Rectangle' },
  footer: { label: 'Advertisement · Bottom Banner', sizeHint: '970 × 90 Responsive' },
};

export function AdSlotBanner({ slot, className = '' }: AdSlotBannerProps) {
  const { ads, isAdmin } = useBlog();
  if (!ads.adsEnabled) return null;

  const slotId =
    slot === 'header'
      ? ads.headerSlotId
      : slot === 'inArticle'
      ? ads.inArticleSlotId
      : slot === 'sidebar'
      ? ads.sidebarSlotId
      : ads.footerSlotId;

  const configured = Boolean(ads.adsensePublisherId && slotId);
  const meta = SLOT_LABELS[slot];

  // Only show subtle placement frame to signed-in admins before AdSense is connected
  if (!configured && !isAdmin) return null;

  return (
    <aside
      aria-label="Advertisement"
      className={`border border-dashed border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/50 rounded-lg px-4 py-4 text-center ${className}`}
    >
      <p className="text-[11px] font-mono text-slate-400 dark:text-slate-500 tracking-wide">
        {meta.label}
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
        {configured
          ? `AdSense unit ready (${ads.adsensePublisherId} · Slot ${slotId})`
          : `${meta.sizeHint} — Connect your AdSense ID in Admin → Monetization`}
      </p>
    </aside>
  );
}
