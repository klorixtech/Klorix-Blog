import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { RefreshCw } from 'lucide-react';
import { useBlog } from '../../context/BlogContext';
import {
  getOrCreateSessionId,
  isAdminAnalyticsPath,
  isOwnerBrowserExcluded,
  setOwnerBrowserExcluded,
} from '../../lib/analytics';

const DEVICE_COLORS: Record<string, string> = {
  Desktop: '#0F2942',
  Mobile: '#B91C1C',
  Tablet: '#475569',
};

const HIDE_HOME_REGION_KEY = 'klorix_hide_owner_region';

export function AdminAnalyticsTab() {
  const { analyticsEvents, articles, subscribers, refreshAdminData } = useBlog();
  const [excludeMyBrowser, setExcludeMyBrowser] = useState<boolean>(() =>
    isOwnerBrowserExcluded()
  );
  const [hideHomeCountry, setHideHomeCountry] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(HIDE_HOME_REGION_KEY);
      return saved === null ? true : saved === '1';
    } catch {
      return true;
    }
  });

  const currentSessionId = useMemo(() => getOrCreateSessionId(), []);

  const filteredEvents = useMemo(() => {
    return analyticsEvents.filter((ev) => {
      if (isAdminAnalyticsPath(ev.path)) return false;
      if (excludeMyBrowser && ev.sessionId === currentSessionId) return false;
      if (hideHomeCountry && ev.country.toLowerCase() === 'bangladesh') return false;
      return true;
    });
  }, [analyticsEvents, excludeMyBrowser, hideHomeCountry, currentSessionId]);

  const hiddenCount = analyticsEvents.length - filteredEvents.length;

  const stats = useMemo(() => {
    const uniqueSessions = new Set(filteredEvents.map((e) => e.sessionId)).size;
    const totalArticleViews = articles.reduce((sum, a) => sum + (a.views || 0), 0);

    const byRegionMap = new Map<string, { label: string; country: string; count: number }>();
    const byDeviceMap = new Map<string, number>();
    const byBrowserMap = new Map<string, number>();

    for (const ev of filteredEvents) {
      const regionKey = `${ev.country} — ${ev.region}`;
      const existing = byRegionMap.get(regionKey);
      if (existing) {
        existing.count += 1;
      } else {
        byRegionMap.set(regionKey, {
          label: ev.region ? `${ev.region} (${ev.country})` : ev.country,
          country: ev.country,
          count: 1,
        });
      }
      byDeviceMap.set(ev.device, (byDeviceMap.get(ev.device) || 0) + 1);
      byBrowserMap.set(ev.browser, (byBrowserMap.get(ev.browser) || 0) + 1);
    }

    const regions = Array.from(byRegionMap.values()).sort((a, b) => b.count - a.count);
    const devices = ['Desktop', 'Mobile', 'Tablet']
      .map((name) => ({ name, value: byDeviceMap.get(name) || 0 }))
      .filter((d) => d.value > 0);
    const browsers = Array.from(byBrowserMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    return {
      totalEvents: filteredEvents.length,
      uniqueSessions,
      totalArticleViews,
      publishedCount: articles.filter((a) => a.status === 'published').length,
      regions,
      devices,
      browsers,
      topRegion: regions[0]?.label || 'Waiting for visits',
    };
  }, [filteredEvents, articles]);

  const topArticles = useMemo(
    () => [...articles].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 6),
    [articles]
  );

  const handleToggleBrowser = (checked: boolean) => {
    setExcludeMyBrowser(checked);
    setOwnerBrowserExcluded(checked);
  };

  const handleToggleHomeCountry = (checked: boolean) => {
    setHideHomeCountry(checked);
    try {
      localStorage.setItem(HIDE_HOME_REGION_KEY, checked ? '1' : '0');
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#0F1419] dark:text-white">
            Traffic &amp; Audience Analytics
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Showing external reader traffic only{hiddenCount > 0 ? ` · ${hiddenCount} owner/admin visits hidden` : ''}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refreshAdminData()}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh Data
        </button>
      </div>

      {/* Owner Traffic Exclusion Controls */}
      <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-700 dark:text-slate-300">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={excludeMyBrowser}
            onChange={(e) => handleToggleBrowser(e.target.checked)}
          />
          Exclude this browser &amp; admin account from tracking
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={hideHomeCountry}
            onChange={(e) => handleToggleHomeCountry(e.target.checked)}
          />
          Hide past Bangladesh (owner test) visits
        </label>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Recorded Page Views</p>
          <p className="font-sans tabular-nums text-2xl font-bold tracking-tight text-[#0F1419] dark:text-white mt-1.5">
            {stats.totalEvents.toLocaleString()}
          </p>
        </div>
        <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Unique Sessions</p>
          <p className="font-sans tabular-nums text-2xl font-bold tracking-tight text-[#0F1419] dark:text-white mt-1.5">
            {stats.uniqueSessions.toLocaleString()}
          </p>
        </div>
        <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Article Reads</p>
          <p className="font-sans tabular-nums text-2xl font-bold tracking-tight text-[#0F1419] dark:text-white mt-1.5">
            {stats.totalArticleViews.toLocaleString()}
          </p>
        </div>
        <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Newsletter Subscribers</p>
          <p className="font-sans tabular-nums text-2xl font-bold tracking-tight text-[#0F1419] dark:text-white mt-1.5">
            {subscribers.length.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Charts Row: Area / Region + Device Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white">
              Audience by Area / Region
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Top: {stats.topRegion}
            </span>
          </div>

          {stats.regions.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-10 text-center">
              No visitor location events recorded yet. Open a few articles to capture live geo telemetry.
            </p>
          ) : (
            <div className="space-y-5">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.regions.slice(0, 6)}
                    layout="vertical"
                    margin={{ top: 0, right: 20, left: 10, bottom: 0 }}
                  >
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={175}
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0F2942" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E6EC] dark:border-[#222C3A] text-slate-500">
                      <th className="text-left py-2 font-medium">Area / Region</th>
                      <th className="text-left py-2 font-medium">Country</th>
                      <th className="text-right py-2 font-medium">Visits</th>
                      <th className="text-right py-2 font-medium">Share</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#222C3A]">
                    {stats.regions.map((r) => (
                      <tr key={r.label}>
                        <td className="py-2 text-slate-800 dark:text-slate-200">{r.label}</td>
                        <td className="py-2 text-slate-500 dark:text-slate-400">{r.country}</td>
                        <td className="py-2 text-right font-mono tabular-nums">{r.count}</td>
                        <td className="py-2 text-right font-mono tabular-nums text-slate-500">
                          {stats.totalEvents > 0
                            ? `${Math.round((r.count / stats.totalEvents) * 100)}%`
                            : '0%'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="xl:col-span-5 bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5">
          <h3 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white mb-4">
            Device &amp; Browser Split
          </h3>

          {stats.devices.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-10 text-center">
              Device metrics will populate automatically as readers visit your site.
            </p>
          ) : (
            <div className="space-y-5">
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.devices}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={3}
                    >
                      {stats.devices.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={DEVICE_COLORS[entry.name] || '#64748B'}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 border-t border-[#E2E6EC] dark:border-[#222C3A] pt-4">
                {stats.devices.map((d) => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-200 font-medium">{d.name}</span>
                    <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {d.value} ({Math.round((d.value / stats.totalEvents) * 100)}%)
                    </span>
                  </div>
                ))}
              </div>

              {stats.browsers.length > 0 && (
                <div className="space-y-1.5 border-t border-[#E2E6EC] dark:border-[#222C3A] pt-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Browsers
                  </p>
                  {stats.browsers.map((b) => (
                    <div key={b.name} className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-400">{b.name}</span>
                      <span className="font-mono tabular-nums">{b.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Top Articles Table */}
      <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5">
        <h3 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white mb-4">
          Top Performing Articles
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#E2E6EC] dark:border-[#222C3A] text-slate-500">
                <th className="text-left py-2.5 font-medium">Headline</th>
                <th className="text-left py-2.5 font-medium">Section</th>
                <th className="text-left py-2.5 font-medium">Status</th>
                <th className="text-right py-2.5 font-medium">Views</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#222C3A]">
              {topArticles.map((art) => (
                <tr key={art.id}>
                  <td className="py-2.5 pr-4 font-medium text-slate-800 dark:text-slate-100 max-w-md truncate">
                    {art.title}
                  </td>
                  <td className="py-2.5 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {art.category}
                  </td>
                  <td className="py-2.5 text-slate-600 dark:text-slate-300 capitalize whitespace-nowrap">
                    {art.status}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums">
                    {(art.views || 0).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Visitor Log */}
      <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5">
        <h3 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white mb-4">
          Recent Visitor Activity
        </h3>
        {filteredEvents.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Visitor log populates automatically from external reader sessions. Your own admin and excluded browser visits are hidden.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#E2E6EC] dark:border-[#222C3A] text-slate-500">
                  <th className="text-left py-2 font-medium">Time</th>
                  <th className="text-left py-2 font-medium">Location</th>
                  <th className="text-left py-2 font-medium">Device</th>
                  <th className="text-left py-2 font-medium">Page</th>
                  <th className="text-left py-2 font-medium">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#222C3A]">
                {filteredEvents.slice(0, 15).map((ev) => (
                  <tr key={ev.id}>
                    <td className="py-2 pr-3 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      {new Date(ev.timestamp).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-2 pr-3 text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {ev.city ? `${ev.city}, ` : ''}
                      {ev.region} · {ev.country}
                    </td>
                    <td className="py-2 pr-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {ev.device} · {ev.browser}
                    </td>
                    <td className="py-2 pr-3 text-slate-700 dark:text-slate-200 max-w-xs truncate">
                      {ev.articleTitle || ev.path}
                    </td>
                    <td className="py-2 text-slate-500 whitespace-nowrap">{ev.referrer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
