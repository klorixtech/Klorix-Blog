import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useBlog } from '../../context/BlogContext';
import { ADMIN_EMAIL } from '../../lib/firebase';
import { generateSitemapXml } from '../../lib/seo';

export function AdminBrandingTab() {
  const { branding, updateBranding } = useBlog();
  const [form, setForm] = useState(branding);
  const [saved, setSaved] = useState(false);

  const handleLogoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxH = 120;
        const scale = Math.min(1, maxH / img.height);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setForm({ ...form, logoDataUrl: canvas.toDataURL('image/png') });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateBranding(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#0F1419] dark:text-white">
          Branding &amp; Logo Upload
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Upload your Klorix Blog logo and update your Klorix Tech parent agency details.
        </p>
      </div>

      <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-5 border-b border-[#E2E6EC] dark:border-[#222C3A]">
          <div className="w-40 h-20 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-2">
            {form.logoDataUrl ? (
              <img
                src={form.logoDataUrl}
                alt="Site logo preview"
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <span className="text-xs text-slate-400">No logo uploaded</span>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              <label className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] hover:bg-[#173B5E] rounded-md cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                Upload Logo Image
                <input type="file" accept="image/*" className="sr-only" onChange={handleLogoFile} />
              </label>
              {form.logoDataUrl && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, logoDataUrl: '' })}
                  className="px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
                >
                  Remove Logo
                </button>
              )}
            </div>
            <p className="text-[11px] text-slate-500">
              PNG, JPG, or WebP. Automatically resized for fast page loads and Core Web Vitals.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Publication Name
            </label>
            <input
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Parent Agency Name
            </label>
            <input
              value={form.agencyName || 'Klorix Tech'}
              onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Tagline
            </label>
            <input
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              YouTube Channel URL
            </label>
            <input
              value={form.youtubeChannelUrl}
              onChange={(e) => setForm({ ...form, youtubeChannelUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Editorial Contact Email
            </label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Footer Copyright Text
            </label>
            <input
              value={form.footerCopyright}
              onChange={(e) => setForm({ ...form, footerCopyright: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="px-5 py-2 text-xs font-semibold text-white bg-[#0F2942] hover:bg-[#173B5E] rounded-md"
          >
            Save Branding
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved live
            </span>
          )}
        </div>
      </div>
    </form>
  );
}

export function AdminSeoTab() {
  const { seo, articles, updateSeo } = useBlog();
  const [form, setForm] = useState(seo);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSeo(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleDownloadSitemap = () => {
    const xml = generateSitemapXml(form, articles);
    const blob = new Blob([xml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sitemap.xml';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#0F1419] dark:text-white">
            SEO &amp; Google Search Console
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Control meta tags, canonical domain, Search Console verification, and XML sitemaps.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadSitemap}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          Download sitemap.xml
        </button>
      </div>

      <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Homepage Meta Title (30–60 chars recommended)
            </label>
            <input
              value={form.metaTitle}
              onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Meta Description (120–160 chars recommended)
            </label>
            <textarea
              rows={2}
              value={form.metaDescription}
              onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Target Keywords (comma-separated)
            </label>
            <input
              value={form.metaKeywords}
              onChange={(e) => setForm({ ...form, metaKeywords: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Canonical Domain URL (your Vercel / custom domain)
            </label>
            <input
              value={form.canonicalBaseUrl}
              onChange={(e) => setForm({ ...form, canonicalBaseUrl: e.target.value })}
              placeholder="https://klorix-blog.vercel.app"
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Google Search Console Verification Code
            </label>
            <input
              value={form.googleSiteVerification}
              onChange={(e) => setForm({ ...form, googleSiteVerification: e.target.value })}
              placeholder="Paste content value from meta tag"
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md font-mono"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Default OpenGraph Share Image URL (https://...)
            </label>
            <input
              value={form.ogImageUrl}
              onChange={(e) => setForm({ ...form, ogImageUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={form.robotsIndex}
            onChange={(e) => setForm({ ...form, robotsIndex: e.target.checked })}
          />
          Allow Google and search engines to index all published pages
        </label>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="px-5 py-2 text-xs font-semibold text-white bg-[#0F2942] hover:bg-[#173B5E] rounded-md"
          >
            Save SEO Settings
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" /> Meta tags updated
            </span>
          )}
        </div>
      </div>
    </form>
  );
}

export function AdminAdsTab() {
  const { ads, updateAds } = useBlog();
  const [form, setForm] = useState(ads);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateAds(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const showAdsterra = form.network === 'adsterra' || form.network === 'both';
  const showAdsense = form.network === 'adsense' || form.network === 'both';

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#0F1419] dark:text-white">
          Monetization · Adsterra &amp; Google AdSense
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Run Adsterra immediately via Smartlinks or HTTPS banner embeds, and connect Google AdSense when approved.
        </p>
      </div>

      <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E6EC] dark:border-[#222C3A]">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-800 dark:text-slate-100 cursor-pointer">
            <input
              type="checkbox"
              checked={form.adsEnabled}
              onChange={(e) => setForm({ ...form, adsEnabled: e.target.checked })}
            />
            Enable Ad Placements Across Site
          </label>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-md">
            {(
              [
                { id: 'adsterra', label: 'Adsterra' },
                { id: 'adsense', label: 'AdSense' },
                { id: 'both', label: 'Both' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setForm({ ...form, network: opt.id })}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                  form.network === opt.id
                    ? 'bg-white dark:bg-slate-900 text-[#0F2942] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {showAdsterra && (
          <div className="space-y-4">
            <h3 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white">
              Adsterra Units
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Paste your Adsterra <strong>Direct Link (Smartlink)</strong> or <strong>HTTPS Banner Embed URLs</strong>. Banner URLs load inside sandboxed iframes for safe performance. For full-page Popunder or Social Bar scripts, you can paste the script tag inside <code className="font-mono">index.html</code> right before pushing to GitHub &amp; Vercel.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Adsterra Direct Link / Smartlink URL (https://...)
                </label>
                <input
                  value={form.adsterraDirectLink || ''}
                  onChange={(e) => setForm({ ...form, adsterraDirectLink: e.target.value })}
                  placeholder="https://www.profitablegatecpm.com/..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Header Banner URL (728×90 HTTPS)
                </label>
                <input
                  value={form.adsterraHeaderBannerUrl || ''}
                  onChange={(e) => setForm({ ...form, adsterraHeaderBannerUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  In-Article Banner URL (Native / HTTPS)
                </label>
                <input
                  value={form.adsterraInArticleBannerUrl || ''}
                  onChange={(e) => setForm({ ...form, adsterraInArticleBannerUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Right Rail Sidebar Banner URL (300×250 HTTPS)
                </label>
                <input
                  value={form.adsterraSidebarBannerUrl || ''}
                  onChange={(e) => setForm({ ...form, adsterraSidebarBannerUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Footer Banner URL (HTTPS)
                </label>
                <input
                  value={form.adsterraFooterBannerUrl || ''}
                  onChange={(e) => setForm({ ...form, adsterraFooterBannerUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {showAdsense && (
          <div className={`space-y-4 ${showAdsterra ? 'pt-5 border-t border-[#E2E6EC] dark:border-[#222C3A]' : ''}`}>
            <h3 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white">
              Google AdSense
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  AdSense Publisher ID
                </label>
                <input
                  value={form.adsensePublisherId}
                  onChange={(e) => setForm({ ...form, adsensePublisherId: e.target.value })}
                  placeholder="ca-pub-XXXXXXXXXXXXXXXX"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Header Leaderboard Slot ID
                </label>
                <input
                  value={form.headerSlotId}
                  onChange={(e) => setForm({ ...form, headerSlotId: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  In-Article Ad Slot ID
                </label>
                <input
                  value={form.inArticleSlotId}
                  onChange={(e) => setForm({ ...form, inArticleSlotId: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Right Rail Sidebar Slot ID
                </label>
                <input
                  value={form.sidebarSlotId}
                  onChange={(e) => setForm({ ...form, sidebarSlotId: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Footer Banner Slot ID
                </label>
                <input
                  value={form.footerSlotId}
                  onChange={(e) => setForm({ ...form, footerSlotId: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md font-mono"
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="px-5 py-2 text-xs font-semibold text-white bg-[#0F2942] hover:bg-[#173B5E] rounded-md"
          >
            Save Ad Settings
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved
            </span>
          )}
        </div>
      </div>
    </form>
  );
}

export function AdminUsersAndDeployTab({ mode }: { mode: 'users' | 'deploy' }) {
  const {
    usersList,
    adminEmails,
    subscribers,
    seedCloudContent,
    addAdminEmail,
    removeAdminEmail,
  } = useBlog();
  const [seeding, setSeeding] = useState(false);
  const [seeded, setSeeded] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');

  if (mode === 'users') {
    const handleAddAdmin = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newAdminEmail.trim()) return;
      await addAdminEmail(newAdminEmail);
      setNewAdminEmail('');
    };

    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#0F1419] dark:text-white">
            Admins, Readers &amp; Subscribers
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {adminEmails.length + 1} authorized admin(s) · {usersList.length} accounts · {subscribers.length} subscribers
          </p>
        </div>

        {/* Dynamic Admin Manager */}
        <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5 space-y-4">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#0F2942] dark:text-blue-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white">
                Manage Admin Access
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Regular readers never see the Admin link. Any verified email listed below automatically unlocks the Admin Panel upon signing in.
              </p>
            </div>
          </div>

          <form onSubmit={handleAddAdmin} className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              required
              value={newAdminEmail}
              onChange={(e) => setNewAdminEmail(e.target.value)}
              placeholder="teammate@gmail.com"
              className="flex-1 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] hover:bg-[#173B5E] rounded-md inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Admin Email
            </button>
          </form>

          <div className="divide-y divide-[#E2E6EC] dark:divide-[#222C3A]">
            <div className="py-2.5 flex items-center justify-between text-xs">
              <span className="font-mono text-slate-800 dark:text-slate-100">{ADMIN_EMAIL}</span>
              <span className="text-slate-500">Primary Owner</span>
            </div>
            {adminEmails.map((email) => (
              <div key={email} className="py-2.5 flex items-center justify-between text-xs">
                <span className="font-mono text-slate-800 dark:text-slate-100">{email}</span>
                <button
                  type="button"
                  onClick={() => void removeAdminEmail(email)}
                  className="inline-flex items-center gap-1 text-red-600 hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5">
            <h3 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white mb-3">
              Firebase Accounts
            </h3>
            {usersList.length === 0 ? (
              <p className="text-xs text-slate-500">
                Registered readers appear here once Firestore rules are published in Firebase Console.
              </p>
            ) : (
              <div className="divide-y divide-[#E2E6EC] dark:divide-[#222C3A]">
                {usersList.map((u) => (
                  <div key={u.uid} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-100">
                        {u.displayName}
                      </p>
                      <p className="text-slate-500">{u.email}</p>
                    </div>
                    <span className="capitalize text-slate-500">{u.role}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5">
            <h3 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white mb-3">
              Newsletter Subscribers
            </h3>
            {subscribers.length === 0 ? (
              <p className="text-xs text-slate-500">No newsletter sign-ups yet.</p>
            ) : (
              <div className="divide-y divide-[#E2E6EC] dark:divide-[#222C3A]">
                {subscribers.map((s) => (
                  <div key={s.id} className="py-2.5 flex items-center justify-between text-xs">
                    <span className="text-slate-800 dark:text-slate-200">{s.email}</span>
                    <span className="font-mono tabular-nums text-slate-500">
                      {new Date(s.subscribedAt).toLocaleDateString('en-US')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#0F1419] dark:text-white">
          Firebase, GitHub, Vercel &amp; Search Console Setup
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Complete these four steps once to launch your live production newsroom under Klorix Tech.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5 space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <h3 className="font-serif text-base font-bold text-[#0F1419] dark:text-white">
            01. Firebase Console (klorix-blog)
          </h3>
          <p>Enable <strong>Google</strong> and <strong>Email/Password</strong> under Authentication → Sign-in method.</p>
          <p>Create Firestore Database and paste the updated <code className="font-mono">firebase.rules</code> file (included in project root) into Rules → Publish.</p>
          <p>Add your Vercel domain to Authentication → Settings → Authorized domains.</p>
          <button
            type="button"
            disabled={seeding}
            onClick={async () => {
              setSeeding(true);
              try {
                await seedCloudContent();
                setSeeded(true);
              } finally {
                setSeeding(false);
              }
            }}
            className="mt-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-md"
          >
            {seeding ? 'Syncing...' : seeded ? 'Starter Content Synced' : 'Push Starter Articles to Firestore'}
          </button>
        </div>

        <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5 space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <h3 className="font-serif text-base font-bold text-[#0F1419] dark:text-white">
            02. GitHub &amp; Vercel Deployment
          </h3>
          <p>Push this repository to your GitHub account and import it into Vercel.</p>
          <p>In Vercel Project Settings → Environment Variables, add <code className="font-mono">GEMINI_API_KEY</code>, <code className="font-mono">CRON_SECRET</code>, and <code className="font-mono">ADMIN_EMAIL=klorixtech@gmail.com</code>.</p>
          <p>The included <code className="font-mono">vercel.json</code> configures SPA routing and security headers automatically.</p>
        </div>

        <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5 space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <h3 className="font-serif text-base font-bold text-[#0F1419] dark:text-white">
            03. Google Search Console Verification
          </h3>
          <p>Add your live Vercel or custom domain inside Google Search Console.</p>
          <p>Copy the HTML verification meta value into <strong>Admin → SEO</strong> and save.</p>
          <p>Download the updated <code className="font-mono">sitemap.xml</code> or submit <code className="font-mono">/sitemap.xml</code> and <code className="font-mono">/robots.txt</code>.</p>
        </div>

        <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5 space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <h3 className="font-serif text-base font-bold text-[#0F1419] dark:text-white">
            04. Adsterra &amp; AdSense Monetization
          </h3>
          <p>Connect your <strong>Adsterra</strong> Smartlink or HTTPS banner URLs right away in <strong>Admin → Monetization</strong>.</p>
          <p>Once your traffic grows, add Google AdSense Publisher ID and Slot IDs to run either network or both side-by-side.</p>
        </div>
      </div>
    </div>
  );
}
