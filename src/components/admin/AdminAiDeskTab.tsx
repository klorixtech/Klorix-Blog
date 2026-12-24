import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Loader2,
  Play,
  Plus,
  RefreshCw,
  Square,
  Trash2,
  Wand2,
} from 'lucide-react';
import { useBlog } from '../../context/BlogContext';
import { Article, NewsCategory } from '../../types/blog';
import {
  FALLBACK_PHOTO_COVERS,
  GEMINI_MODELS,
  US_PEAK_TIME_PRESETS,
  formatUtcCronFromEt,
} from '../../lib/aiModels';
import { generateEditorialCoverDataUrl } from '../../lib/editorialSvgArt';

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

type RunMode = 'single' | 'batch' | 'continuous';

interface CompletedEntry {
  id: string;
  title: string;
  category: string;
  sourcesCount: number;
  status: 'published' | 'draft';
  time: string;
}

export function AdminAiDeskTab() {
  const { articles, branding, getIdToken, saveArticle, automation, updateAutomation } = useBlog();

  const [selectedModel, setSelectedModel] = useState<string>(
    automation.selectedModel || 'gemini-3.5-flash-lite'
  );
  const [category, setCategory] = useState<Exclude<NewsCategory, 'Top Stories'>>(
    automation.defaultCategory || 'U.S. News'
  );
  const [rotateCategories, setRotateCategories] = useState<boolean>(true);
  const [tone, setTone] = useState<'Breaking News' | 'In-Depth Analysis' | 'Explainer'>(
    automation.defaultTone || 'In-Depth Analysis'
  );
  const [length, setLength] = useState<'concise' | 'standard' | 'longform'>('standard');
  const [topic, setTopic] = useState('');
  const [publishImmediately, setPublishImmediately] = useState(true);
  const [useGeneratedCoverArt, setUseGeneratedCoverArt] = useState<boolean>(
    automation.useGeneratedCoverArt ?? true
  );

  // Batch / Continuous auto-post controls
  const [runMode, setRunMode] = useState<RunMode>('batch');
  const [batchTarget, setBatchTarget] = useState<number>(10);
  const [delaySeconds, setDelaySeconds] = useState<number>(4);

  // Live connection test status
  const [connStatus, setConnStatus] = useState<'idle' | 'testing' | 'connected' | 'error'>('idle');
  const [connMessage, setConnMessage] = useState<string>('');

  // Generation runtime state
  const [running, setRunning] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [totalTargetDisplay, setTotalTargetDisplay] = useState<number | null>(null);
  const [currentActionText, setCurrentActionText] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [lastCoverPreview, setLastCoverPreview] = useState<string>('');
  const [completedLog, setCompletedLog] = useState<CompletedEntry[]>([]);

  // U.S. Peak-time Schedule
  const [scheduleEnabled, setScheduleEnabled] = useState<boolean>(
    Boolean(automation.scheduleEnabled)
  );
  const [scheduleHourEt, setScheduleHourEt] = useState<number>(automation.scheduleHourEt ?? 7);
  const [scheduleMinuteEt, setScheduleMinuteEt] = useState<number>(
    automation.scheduleMinuteEt ?? 0
  );
  const [schedulePostsPerRun, setSchedulePostsPerRun] = useState<number>(
    automation.schedulePostsPerRun ?? 1
  );
  const [scheduleSaved, setScheduleSaved] = useState(false);
  const [newQueueTopic, setNewQueueTopic] = useState('');
  const [liveClock, setLiveClock] = useState(() => new Date());

  const stopRef = useRef<boolean>(false);
  const existingTitlesRef = useRef<string[]>([]);

  useEffect(() => {
    existingTitlesRef.current = articles.map((a) => a.title);
  }, [articles]);

  useEffect(() => {
    const id = window.setInterval(() => setLiveClock(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const currentEtDateStr = useMemo(
    () =>
      liveClock.toLocaleDateString('en-CA', {
        timeZone: 'America/New_York',
      }),
    [liveClock]
  );

  const nyTimeText = useMemo(
    () =>
      liveClock.toLocaleTimeString('en-US', {
        timeZone: 'America/New_York',
        hour: '2-digit',
        minute: '2-digit',
      }),
    [liveClock]
  );

  const londonTimeText = useMemo(
    () =>
      liveClock.toLocaleTimeString('en-GB', {
        timeZone: 'Europe/London',
        hour: '2-digit',
        minute: '2-digit',
      }),
    [liveClock]
  );

  // Trigger scheduled daily run while Admin tab is open during selected U.S. ET window
  useEffect(() => {
    if (!scheduleEnabled || running) return;
    if (automation.lastScheduledDateEt === currentEtDateStr) return;
    const nyParts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
    }).formatToParts(liveClock);
    const h = Number(nyParts.find((p) => p.type === 'hour')?.value ?? -1);
    const m = Number(nyParts.find((p) => p.type === 'minute')?.value ?? -1);
    if (h === scheduleHourEt && m >= scheduleMinuteEt && m < scheduleMinuteEt + 5) {
      void updateAutomation({
        ...automation,
        lastScheduledDateEt: currentEtDateStr,
      });
      void executeAutoPostLoop('batch', Math.max(1, Math.min(10, schedulePostsPerRun)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveClock, scheduleEnabled, scheduleHourEt, scheduleMinuteEt]);

  const handleTestConnection = async () => {
    setConnStatus('testing');
    setConnMessage('');
    try {
      const token = await getIdToken();
      if (!token) {
        throw new Error('Please sign in with your verified admin account first.');
      }
      const resp = await fetch('/api/ai/test-connection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ model: selectedModel }),
      });
      const data = (await resp.json()) as {
        connected?: boolean;
        latencyMs?: number;
        error?: string;
      };
      if (!resp.ok || !data.connected) {
        throw new Error(data.error || 'Connection test failed.');
      }
      setConnStatus('connected');
      setConnMessage(`Connected · ${selectedModel} active (${data.latencyMs || 0} ms)`);
    } catch (err) {
      setConnStatus('error');
      setConnMessage(err instanceof Error ? err.message : 'Unable to connect to Gemini API.');
    }
  };

  const generateSingleStory = async (
    targetCat: Exclude<NewsCategory, 'Top Stories'>,
    explicitTopic?: string
  ): Promise<Article> => {
    const token = await getIdToken();
    if (!token) {
      throw new Error('Please sign in with your verified admin account first.');
    }

    const resp = await fetch('/api/ai/generate-article', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        category: targetCat,
        tone,
        length,
        model: selectedModel,
        excludeTitles: existingTitlesRef.current.slice(0, 30),
        ...(explicitTopic ? { topic: explicitTopic } : {}),
      }),
    });

    const data = (await resp.json()) as {
      article?: Omit<Article, 'id' | 'views' | 'publishedAt' | 'status' | 'coverImage'>;
      error?: string;
    };

    if (!resp.ok || !data.article) {
      throw new Error(data.error || 'Failed to generate article.');
    }

    const coverImage = useGeneratedCoverArt
      ? generateEditorialCoverDataUrl(data.article.title, targetCat, branding.siteName || 'Klorix Blog')
      : FALLBACK_PHOTO_COVERS[targetCat];

    const saved = await saveArticle({
      ...data.article,
      coverImage: coverImage || FALLBACK_PHOTO_COVERS[targetCat],
      coverCaption: useGeneratedCoverArt
        ? `Original editorial vector artwork · ${targetCat} briefing by ${branding.siteName || 'Klorix Blog'}.`
        : `${targetCat} briefing curated by ${branding.siteName || 'Klorix Blog'}.`,
      status: publishImmediately ? 'published' : 'draft',
      isFeatured: false,
    });

    existingTitlesRef.current = [saved.title, ...existingTitlesRef.current].slice(0, 60);
    setLastCoverPreview(saved.coverImage);
    return saved;
  };

  const executeAutoPostLoop = async (mode: RunMode, countLimit: number) => {
    setError(null);
    stopRef.current = false;
    setRunning(true);
    setCompletedCount(0);
    setTotalTargetDisplay(mode === 'continuous' ? null : countLimit);
    setCompletedLog([]);

    const queueCopy = [...automation.topicQueue];
    let done = 0;

    try {
      while (!stopRef.current) {
        if (mode !== 'continuous' && done >= countLimit) break;

        const targetCat = rotateCategories
          ? AI_CATEGORIES[(AI_CATEGORIES.indexOf(category) + done) % AI_CATEGORIES.length]
          : category;

        const nextTopic =
          mode === 'single' && topic.trim()
            ? topic.trim()
            : queueCopy.length > 0
            ? queueCopy.shift()
            : undefined;

        setCurrentActionText(
          `Generating #${done + 1}${mode === 'continuous' ? '' : ` of ${countLimit}`} · ${targetCat}${
            nextTopic ? ` — "${nextTopic.slice(0, 48)}"` : ' (researching trending topic...)'
          }`
        );

        const saved = await generateSingleStory(targetCat, nextTopic);
        done += 1;
        setCompletedCount(done);
        setCompletedLog((prev) => [
          {
            id: saved.id,
            title: saved.title,
            category: saved.category,
            sourcesCount: saved.sources?.length || 0,
            status: saved.status,
            time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          },
          ...prev,
        ]);

        if (mode === 'single') {
          setTopic('');
          break;
        }

        if (!stopRef.current && (mode === 'continuous' || done < countLimit)) {
          const waitMs = Math.max(2, Math.min(30, delaySeconds)) * 1000;
          setCurrentActionText(
            `Completed #${done}. Waiting ${Math.round(waitMs / 1000)}s to stay within free-tier rate limits...`
          );
          await new Promise((r) => setTimeout(r, waitMs));
        }
      }

      await updateAutomation({
        ...automation,
        defaultCategory: category,
        defaultTone: tone,
        selectedModel,
        useGeneratedCoverArt,
        lastRunAt: new Date().toISOString(),
      });
      setCurrentActionText(
        stopRef.current
          ? `Stopped cleanly after completing ${done} article(s).`
          : `Finished! ${done} article(s) generated and ${publishImmediately ? 'published live' : 'saved as drafts'}.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Auto-post stopped due to an error.');
      setCurrentActionText(`Stopped after ${done} completed article(s).`);
    } finally {
      setRunning(false);
    }
  };

  const handleStartSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const safeLimit = Math.max(1, Math.min(100, Math.floor(batchTarget) || 1));
    void executeAutoPostLoop(runMode, runMode === 'single' ? 1 : safeLimit);
  };

  const handleSaveSchedule = async () => {
    await updateAutomation({
      ...automation,
      defaultCategory: category,
      defaultTone: tone,
      selectedModel,
      scheduleEnabled,
      scheduleHourEt,
      scheduleMinuteEt,
      schedulePostsPerRun: Math.max(1, Math.min(10, schedulePostsPerRun)),
      useGeneratedCoverArt,
    });
    setScheduleSaved(true);
    setTimeout(() => setScheduleSaved(false), 2500);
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

  const selectedModelMeta = GEMINI_MODELS.find((m) => m.id === selectedModel);
  const progressPct =
    totalTargetDisplay && totalTargetDisplay > 0
      ? Math.min(100, Math.round((completedCount / totalTargetDisplay) * 100))
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#0F1419] dark:text-white">
            AI Auto-Post &amp; Schedule Desk
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Generate single, batch (1–100), or continuous SEO-optimized stories with original code-generated cover art.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleTestConnection()}
          disabled={connStatus === 'testing'}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-md border border-[#E2E6EC] dark:border-[#222C3A] bg-white dark:bg-[#121821] hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          {connStatus === 'testing' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <RefreshCw className="w-3.5 h-3.5" />
          )}
          {connStatus === 'testing' ? 'Testing...' : 'Test Gemini Connection'}
        </button>
      </div>

      {/* Live Server API Connection Status Strip */}
      <div
        className={`rounded-lg border p-3.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
          connStatus === 'connected'
            ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200'
            : connStatus === 'error'
            ? 'bg-red-50 dark:bg-red-950/35 border-red-200 dark:border-red-900/60 text-red-900 dark:text-red-200'
            : 'bg-slate-50 dark:bg-slate-900/70 border-[#E2E6EC] dark:border-[#222C3A] text-slate-600 dark:text-slate-300'
        }`}
      >
        <div className="flex items-start gap-2">
          {connStatus === 'connected' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
          ) : connStatus === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          ) : (
            <Wand2 className="w-4 h-4 shrink-0 mt-0.5 text-[#0F2942] dark:text-blue-400" />
          )}
          <div>
            <p className="font-semibold">
              {connStatus === 'connected'
                ? connMessage
                : connStatus === 'error'
                ? `Connection failed: ${connMessage}`
                : 'Gemini AI Studio key is securely managed on the server (Settings → Secrets / Vercel GEMINI_API_KEY).'}
            </p>
            <p className="text-[11px] opacity-80 mt-0.5">
              Active model: <code className="font-mono">{selectedModel}</code>
              {selectedModelMeta ? ` · ${selectedModelMeta.tierLabel}` : ''}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-800 dark:text-red-200">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Main Generator & Batch Engine */}
        <form
          onSubmit={handleStartSubmit}
          className="xl:col-span-7 bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E2E6EC] dark:border-[#222C3A]">
            <div className="flex items-center gap-2">
              <Wand2 className="w-4 h-4 text-[#0F2942] dark:text-blue-400" />
              <h3 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white">
                Auto-Post Engine
              </h3>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-md text-[11px]">
              {(
                [
                  { id: 'single', label: 'Single' },
                  { id: 'batch', label: 'Batch (1–100)' },
                  { id: 'continuous', label: 'Continuous' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  disabled={running}
                  onClick={() => setRunMode(m.id)}
                  className={`px-2.5 py-1 rounded font-medium transition-colors ${
                    runMode === m.id
                      ? 'bg-white dark:bg-slate-900 text-[#0F2942] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Gemini Model (Free-Tier Safe First)
              </label>
              <select
                value={selectedModel}
                disabled={running}
                onChange={(e) => {
                  setSelectedModel(e.target.value);
                  setConnStatus('idle');
                }}
                className="w-full px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
              >
                {GEMINI_MODELS.filter((m) => m.supportsArticleGen).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.id} — {m.tier === 'safe' ? 'Safe' : m.tier === 'moderate' ? 'Medium' : 'Heavy'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Starting Section
              </label>
              <select
                value={category}
                disabled={running}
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
                Article Format
              </label>
              <select
                value={tone}
                disabled={running}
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
                Target Length
              </label>
              <select
                value={length}
                disabled={running}
                onChange={(e) => setLength(e.target.value as 'concise' | 'standard' | 'longform')}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
              >
                <option value="concise">Concise (~500 words)</option>
                <option value="standard">Standard (~750 words)</option>
                <option value="longform">Longform (~1,100 words)</option>
              </select>
            </div>
          </div>

          {runMode === 'batch' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-[#E2E6EC] dark:border-[#222C3A]">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Total Posts Limit (1–100)
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  disabled={running}
                  value={batchTarget}
                  onChange={(e) => setBatchTarget(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Pause Between Posts (seconds)
                </label>
                <input
                  type="number"
                  min={2}
                  max={30}
                  disabled={running}
                  value={delaySeconds}
                  onChange={(e) => setDelaySeconds(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md tabular-nums"
                />
              </div>
            </div>
          )}

          {runMode === 'single' && (
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Custom Topic or Keyword (Optional)
              </label>
              <input
                type="text"
                disabled={running}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Leave blank to auto-research the top trending U.S./Europe story"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
              />
            </div>
          )}

          <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={useGeneratedCoverArt}
                disabled={running}
                onChange={(e) => setUseGeneratedCoverArt(e.target.checked)}
              />
              <ImageIcon className="w-3.5 h-3.5 text-[#0F2942] dark:text-blue-400" />
              Generate unique 1200×675 vector cover art in code (zero copyright risk)
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={rotateCategories}
                disabled={running}
                onChange={(e) => setRotateCategories(e.target.checked)}
              />
              Rotate automatically across all 8 sections during batch/continuous runs
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={publishImmediately}
                disabled={running}
                onChange={(e) => setPublishImmediately(e.target.checked)}
              />
              Publish live immediately with SEO title, meta description &amp; keywords (uncheck for Draft)
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {running ? (
              <button
                type="button"
                onClick={() => {
                  stopRef.current = true;
                  setCurrentActionText('Stopping after current article finishes...');
                }}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-md inline-flex items-center gap-2"
              >
                <Square className="w-4 h-4 fill-current" />
                Stop Auto-Post
              </button>
            ) : (
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0F2942] hover:bg-[#173B5E] rounded-md inline-flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                {runMode === 'single'
                  ? 'Generate 1 Post'
                  : runMode === 'batch'
                  ? `Start Auto-Post (${Math.max(1, Math.min(100, batchTarget || 1))} Posts)`
                  : 'Start Continuous Auto-Post'}
              </button>
            )}
          </div>

          {/* Live Progress Tracker */}
          {(running || completedLog.length > 0 || currentActionText) && (
            <div className="pt-4 border-t border-[#E2E6EC] dark:border-[#222C3A] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-200 flex items-center gap-2">
                  {running && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0F2942] dark:text-blue-400" />}
                  {currentActionText}
                </span>
                <span className="font-mono tabular-nums font-semibold text-[#0F2942] dark:text-white shrink-0 ml-2">
                  {totalTargetDisplay ? `${completedCount} / ${totalTargetDisplay}` : `${completedCount} done`}
                </span>
              </div>

              {totalTargetDisplay && (
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-[#0F2942] dark:bg-blue-400 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              )}

              {lastCoverPreview && (
                <div className="rounded-md overflow-hidden border border-[#E2E6EC] dark:border-[#222C3A] max-w-sm">
                  <img
                    src={lastCoverPreview}
                    alt="Latest generated cover preview"
                    className="w-full aspect-video object-cover"
                  />
                </div>
              )}

              {completedLog.length > 0 && (
                <div className="max-h-56 overflow-y-auto divide-y divide-[#E2E6EC] dark:divide-[#222C3A] border border-[#E2E6EC] dark:border-[#222C3A] rounded-md px-3">
                  {completedLog.map((entry, i) => (
                    <div key={`${entry.id}-${i}`} className="py-2 flex items-start justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <p className="font-medium text-slate-800 dark:text-slate-100 truncate">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 inline mr-1.5" />
                          {entry.title}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {entry.category} · {entry.status} · {entry.sourcesCount} source(s)
                        </p>
                      </div>
                      <span className="font-mono tabular-nums text-[11px] text-slate-400 shrink-0">
                        {entry.time}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </form>

        {/* Right Column: U.S. Peak-Time Scheduler & Topic Queue */}
        <div className="xl:col-span-5 space-y-6">
          <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#B91C1C]" />
                  U.S. Peak-Time Auto Schedule
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
                  Now: NY {nyTimeText} · LDN {londonTimeText}
                </p>
              </div>
              <label className="flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={scheduleEnabled}
                  onChange={(e) => setScheduleEnabled(e.target.checked)}
                />
                {scheduleEnabled ? 'On' : 'Off'}
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {US_PEAK_TIME_PRESETS.map((preset) => {
                const active =
                  scheduleHourEt === preset.hourEt && scheduleMinuteEt === preset.minuteEt;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setScheduleHourEt(preset.hourEt);
                      setScheduleMinuteEt(preset.minuteEt);
                    }}
                    className={`p-2.5 text-left rounded-md border text-xs transition-colors ${
                      active
                        ? 'border-[#0F2942] bg-[#0F2942]/5 dark:bg-blue-950/30 dark:border-blue-500'
                        : 'border-[#E2E6EC] dark:border-[#222C3A] hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <p className="font-semibold text-slate-900 dark:text-white">{preset.label}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{preset.note}</p>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Hour (ET 0–23)</label>
                <input
                  type="number"
                  min={0}
                  max={23}
                  value={scheduleHourEt}
                  onChange={(e) => setScheduleHourEt(Math.max(0, Math.min(23, Number(e.target.value) || 0)))}
                  className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Minute</label>
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={scheduleMinuteEt}
                  onChange={(e) => setScheduleMinuteEt(Math.max(0, Math.min(59, Number(e.target.value) || 0)))}
                  className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Posts / Day</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={schedulePostsPerRun}
                  onChange={(e) => setSchedulePostsPerRun(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
                  className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md tabular-nums"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => void handleSaveSchedule()}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] hover:bg-[#173B5E] rounded-md"
              >
                Save Schedule
              </button>
              {scheduleSaved && (
                <span className="text-xs text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Saved
                </span>
              )}
            </div>

            <div className="pt-3 border-t border-[#E2E6EC] dark:border-[#222C3A] space-y-1.5">
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Runs automatically while Admin is open during your selected ET window. For 24/7 closed-browser posting on Vercel, add this cron schedule (<code className="font-mono">{formatUtcCronFromEt(scheduleHourEt, scheduleMinuteEt)}</code> UTC) calling <code className="font-mono">POST /api/cron/auto-post</code> with <code className="font-mono">CRON_SECRET</code>:
              </p>
              <pre className="p-2.5 rounded bg-slate-900 text-slate-100 font-mono text-[10px] overflow-x-auto">
{`{"schedule": "${formatUtcCronFromEt(scheduleHourEt, scheduleMinuteEt)}", "model": "${selectedModel}", "category": "${category}"}`}
              </pre>
            </div>
          </div>

          <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5 space-y-3">
            <h3 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white">
              Priority Topic Queue
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={newQueueTopic}
                onChange={(e) => setNewQueueTopic(e.target.value)}
                placeholder="Add topic for upcoming auto-post..."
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
                <li key={`${item}-${idx}`} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setRunMode('single');
                      setTopic(item);
                    }}
                    className="text-left text-slate-700 dark:text-slate-200 hover:text-[#0F2942] dark:hover:text-blue-400 truncate"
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
        </div>
      </div>

      {/* Free-Tier & Model Quota Guide */}
      <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-5 space-y-3">
        <div>
          <h3 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white">
            Gemini AI Studio Free Models &amp; Quota Guide
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Click any article-capable model below to select it for your auto-post runs. Audio (TTS) and Embedding tools are listed for reference.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E6EC] dark:border-[#222C3A] text-slate-500">
                <th className="py-2.5 pr-4 font-semibold">Model</th>
                <th className="py-2.5 pr-4 font-semibold">Best Use</th>
                <th className="py-2.5 pr-4 font-semibold">Quota Risk</th>
                <th className="py-2.5 font-semibold text-right">Select</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#222C3A]">
              {GEMINI_MODELS.map((m) => {
                const isSelected = selectedModel === m.id;
                return (
                  <tr
                    key={m.id}
                    className={
                      isSelected
                        ? 'bg-[#0F2942]/5 dark:bg-blue-950/25'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-900/40'
                    }
                  >
                    <td className="py-2.5 pr-4 font-mono text-[11px] text-[#0F1419] dark:text-white whitespace-nowrap">
                      {m.label}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-300">
                      {m.useCase}
                    </td>
                    <td className="py-2.5 pr-4 whitespace-nowrap text-slate-700 dark:text-slate-200">
                      {m.tierLabel}
                    </td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      {m.supportsArticleGen ? (
                        <button
                          type="button"
                          disabled={running}
                          onClick={() => {
                            setSelectedModel(m.id);
                            setConnStatus('idle');
                          }}
                          className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                            isSelected
                              ? 'bg-[#0F2942] text-white'
                              : 'border border-[#E2E6EC] dark:border-[#222C3A] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          {isSelected ? 'Selected' : 'Use Model'}
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          {m.category === 'tts' ? 'Voice/TTS Tool' : 'Embeddings Tool'}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
