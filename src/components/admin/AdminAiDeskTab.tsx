import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  Trash2,
  Wand2,
} from 'lucide-react';
import { useBlog } from '../../context/BlogContext';
import { Article, NewsCategory } from '../../types/blog';

const AI_CATEGORIES: Array<Exclude<NewsCategory, 'Top Stories'>> = [
  'U.S. News',
  'World',
  'Business',
  'Tech & AI',
  'Politics',
  'Science',
  'Health',
  'Entertainment',
];

const DEFAULT_COVERS: Record<Exclude<NewsCategory, 'Top Stories'>, string> = {
  'U.S. News': '/src/assets/images/news_clean_energy_1798134242198.jpg',
  World: '/src/assets/images/news_global_shipping_1798134243364.jpg',
  Business: '/src/assets/images/hero_us_economy_1798134244201.jpg',
  'Tech & AI': '/src/assets/images/news_ai_data_center_1798134240682.jpg',
  Politics: '/src/assets/images/news_capitol_diplomacy_1798134241853.jpg',
  Science: '/src/assets/images/news_science_lab_1798134242568.jpg',
  Health: '/src/assets/images/news_science_lab_1798134242568.jpg',
  Entertainment: '/src/assets/images/hero_us_economy_1798134244201.jpg',
};

export function AdminAiDeskTab() {
  const { getIdToken, saveArticle, automation, updateAutomation } = useBlog();

  const [category, setCategory] = useState<Exclude<NewsCategory, 'Top Stories'>>(
    automation.defaultCategory || 'World'
  );
  const [tone, setTone] = useState<'Breaking News' | 'In-Depth Analysis' | 'Explainer'>(
    automation.defaultTone || 'In-Depth Analysis'
  );
  const [length, setLength] = useState<'concise' | 'standard' | 'longform'>('standard');
  const [topic, setTopic] = useState('');
  const [publishImmediately, setPublishImmediately] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successArticle, setSuccessArticle] = useState<Article | null>(null);
  const [newQueueTopic, setNewQueueTopic] = useState('');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessArticle(null);
    setLoading(true);

    try {
      const token = await getIdToken();
      if (!token) {
        throw new Error('Please sign in with your verified admin Google account first.');
      }

      const resp = await fetch('/api/ai/generate-article', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          category,
          tone,
          length,
          ...(topic.trim() ? { topic: topic.trim() } : {}),
        }),
      });

      const data = (await resp.json()) as {
        article?: Omit<Article, 'id' | 'views' | 'publishedAt' | 'status' | 'coverImage'>;
        error?: string;
      };

      if (!resp.ok || !data.article) {
        throw new Error(data.error || 'Failed to generate article.');
      }

      const saved = await saveArticle({
        ...data.article,
        coverImage: DEFAULT_COVERS[category],
        coverCaption: `${category} briefing curated by Clorix Blog.`,
        status: publishImmediately ? 'published' : 'draft',
        isFeatured: false,
      });

      setSuccessArticle(saved);
      setTopic('');
      await updateAutomation({
        ...automation,
        lastRunAt: new Date().toISOString(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate article.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddQueue = async () => {
    const clean = newQueueTopic.trim();
    if (!clean) return;
    await updateAutomation({
      ...automation,
      topicQueue: [...automation.topicQueue, clean],
    });
    setNewQueueTopic('');
  };

  const handleRemoveQueue = async (idx: number) => {
    await updateAutomation({
      ...automation,
      topicQueue: automation.topicQueue.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#0F1419] dark:text-white">
          AI Auto-Post Newsroom Desk
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Generate Google Search-grounded international and U.S. news reports via your server-side Gemini API connection.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-800 dark:text-red-200">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {successArticle && (
        <div className="flex items-start gap-2.5 p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-xs text-emerald-900 dark:text-emerald-200">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">
              {successArticle.status === 'published' ? 'Article published live:' : 'Draft saved:'}{' '}
              {successArticle.title}
            </p>
            <p className="mt-1 opacity-85">
              SEO meta title, description, keywords, and{' '}
              {successArticle.sources?.length || 0} grounded citation source(s) attached automatically.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Manual / One-Click AI Generator */}
        <form
          onSubmit={handleGenerate}
          className="xl:col-span-7 bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-6 space-y-5"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-[#E2E6EC] dark:border-[#222C3A]">
            <Wand2 className="w-4 h-4 text-[#0F2942] dark:text-blue-400" />
            <h3 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white">
              Generate Grounded Report
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Section
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Exclude<NewsCategory, 'Top Stories'>)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
              >
                {AI_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Format
              </label>
              <select
                value={tone}
                onChange={(e) =>
                  setTone(e.target.value as 'Breaking News' | 'In-Depth Analysis' | 'Explainer')
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
              >
                <option value="Breaking News">Breaking News</option>
                <option value="In-Depth Analysis">In-Depth Analysis</option>
                <option value="Explainer">Explainer</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Length
              </label>
              <select
                value={length}
                onChange={(e) => setLength(e.target.value as 'concise' | 'standard' | 'longform')}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
              >
                <option value="concise">Concise (~500 words)</option>
                <option value="standard">Standard (~750 words)</option>
                <option value="longform">Longform (~1,100 words)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Topic or Keyword (Optional)
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Leave blank to auto-pick the top breaking story in this section"
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
            />
          </div>

          <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={publishImmediately}
              onChange={(e) => setPublishImmediately(e.target.checked)}
              className="rounded border-slate-300"
            />
            Publish immediately to the live front page (uncheck to save as Draft)
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-5 py-2.5 text-sm font-semibold text-white bg-[#0F2942] hover:bg-[#173B5E] rounded-md inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Researching &amp; Writing...
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                {publishImmediately ? 'Generate & Publish Story' : 'Generate Draft'}
              </>
            )}
          </button>
        </form>

        {/* Topic Queue & Vercel Cron Setup */}
        <div className="xl:col-span-5 space-y-6">
          <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5 space-y-4">
            <h3 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white">
              Scheduled Topic Queue
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={newQueueTopic}
                onChange={(e) => setNewQueueTopic(e.target.value)}
                placeholder="Add topic for upcoming briefing..."
                className="flex-1 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
              />
              <button
                type="button"
                onClick={() => void handleAddQueue()}
                className="px-3 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-md inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>

            <ul className="divide-y divide-[#E2E6EC] dark:divide-[#222C3A]">
              {automation.topicQueue.map((item, idx) => (
                <li key={`${item}-${idx}`} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setTopic(item)}
                    className="text-left text-slate-700 dark:text-slate-200 hover:text-[#0F2942] dark:hover:text-blue-400 truncate"
                    title="Click to load into generator"
                  >
                    {item}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleRemoveQueue(idx)}
                    aria-label="Remove topic"
                    className="text-slate-400 hover:text-red-600 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900/70 border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5 text-xs space-y-2">
            <h4 className="font-semibold text-slate-800 dark:text-slate-100">
              Vercel Automatic Cron Endpoint
            </h4>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              After pushing to GitHub and deploying to Vercel, trigger automatic newsroom generation with your server <code className="font-mono">CRON_SECRET</code> header:
            </p>
            <pre className="p-2.5 rounded bg-slate-900 text-slate-100 font-mono text-[11px] overflow-x-auto">
{`POST /api/cron/auto-post
Authorization: Bearer <CRON_SECRET>
Content-Type: application/json

{"category": "World", "tone": "Breaking News"}`}
            </pre>
            {automation.lastRunAt && (
              <p className="text-[11px] text-slate-500 font-mono tabular-nums pt-1">
                Last run: {new Date(automation.lastRunAt).toLocaleString('en-US')}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
