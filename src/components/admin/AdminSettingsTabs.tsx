import React, { useState } from 'react';
import { CheckCircle2, Download, Upload } from 'lucide-react';
import { useBlog } from '../../context/BlogContext';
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
          Upload your Clorix Blog logo and update your publication identity across the header and footer.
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
              Site Name
            </label>
            <input
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
            />
          </div>
          <div>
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
              placeholder="https://clorixblog.vercel.app"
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

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#0F1419] dark:text-white">
          Monetization &amp; Ad Slots
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Connect your Google AdSense Publisher ID and slot numbers once your site is approved.
        </p>
      </div>

      <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-6 space-y-4">
        <label className="flex items-center gap-2 text-sm font-medium text-slate-800 dark:text-slate-100 cursor-pointer">
          <input
            type="checkbox"
            checked={form.adsEnabled}
            onChange={(e) => setForm({ ...form, adsEnabled: e.target.checked })}
          />
          Enable Ad Placement Containers
        </label>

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
  const { usersList, subscribers, seedCloudContent } = useBlog();
  const [seeding, setSeeding] = useState(false);
  const [seeded, setSeeded] = useState(false);

  if (mode === 'users') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#0F1419] dark:text-white">
            Registered Readers &amp; Subscribers
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {usersList.length} accounts · {subscribers.length} newsletter subscribers
          </p>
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
          Complete these four steps once to launch your live production newsroom.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5 space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <h3 className="font-serif text-base font-bold text-[#0F1419] dark:text-white">
            01. Firebase Console (klorix-blog)
          </h3>
          <p>Enable <strong>Google</strong> and <strong>Email/Password</strong> under Authentication → Sign-in method.</p>
          <p>Create Firestore Database and paste the entire contents of <code className="font-mono">firebase.rules</code> (included in project root) into Rules → Publish.</p>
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
            04. Google AdSense &amp; Revenue
          </h3>
          <p>After publishing regular original reports and verifying traffic in Search Console, apply for AdSense with your custom domain.</p>
          <p>Paste your <code className="font-mono">ca-pub-...</code> ID and slot IDs in <strong>Admin → Monetization</strong> to activate header, in-article, sidebar, and footer placements.</p>
        </div>
      </div>
    </div>
  );
}
