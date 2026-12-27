import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Play,
  Search,
  Video,
} from 'lucide-react';
import { Article, NewsCategory, VideoBriefing } from '../types/blog';
import { useBlog } from '../context/BlogContext';
import { EditorialImage } from './EditorialImage';
import { AdSlotBanner } from './AdSlotBanner';

export const NEWS_CATEGORIES: NewsCategory[] = [
  'Top Stories',
  'U.S. News',
  'World',
  'Business',
  'Tech & AI',
  'Politics',
  'Science',
  'Health',
  'Entertainment',
];

interface NewsFeedViewProps {
  selectedCategory: NewsCategory;
  onSelectCategory: (cat: NewsCategory) => void;
  onSelectArticle: (article: Article) => void;
  onWatchVideo: (video: VideoBriefing) => void;
  onOpenVideosPage: () => void;
  showSavedOnly?: boolean;
  initialSearchQuery?: string;
}

export function NewsFeedView({
  selectedCategory,
  onSelectCategory,
  onSelectArticle,
  onWatchVideo,
  onOpenVideosPage,
  showSavedOnly = false,
  initialSearchQuery = '',
}: NewsFeedViewProps) {
  const {
    articles,
    videos,
    branding,
    savedArticleIds,
    toggleBookmark,
    subscribeNewsletter,
  } = useBlog();

  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  const publishedArticles = useMemo(
    () =>
      articles
        .filter((a) => a.status === 'published')
        .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()),
    [articles]
  );

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedArticles.filter((a) => {
      if (showSavedOnly && !savedArticleIds.includes(a.id)) return false;
      if (!showSavedOnly && selectedCategory !== 'Top Stories' && a.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [publishedArticles, selectedCategory, searchQuery, showSavedOnly, savedArticleIds]);

  const leadArticle =
    !showSavedOnly && !searchQuery && selectedCategory === 'Top Stories'
      ? filteredArticles.find((a) => a.isFeatured) || filteredArticles[0]
      : filteredArticles[0];

  const remainingArticles = leadArticle
    ? filteredArticles.filter((a) => a.id !== leadArticle.id)
    : [];

  const secondaryFeatures = remainingArticles.slice(0, 2);
  const feedList = remainingArticles.slice(2);

  const trending = useMemo(
    () =>
      [...publishedArticles]
        .sort((a, b) => (b.views || 0) - (a.views || 0))
        .slice(0, 5),
    [publishedArticles]
  );

  const breakingArticle = useMemo(
    () => publishedArticles.find((a) => a.isBreaking) || publishedArticles[0],
    [publishedArticles]
  );

  const formatShortDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    await subscribeNewsletter(newsletterEmail, 'right-rail');
    setNewsletterEmail('');
    setNewsletterDone(true);
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Classic Broadsheet Edition Bar & Breaking Dispatch */}
      {!showSavedOnly && breakingArticle && (
        <div className="mb-6 border-y border-[#0F2942] dark:border-slate-600 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <a
            href={`/?article=${encodeURIComponent(breakingArticle.slug)}`}
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                e.preventDefault();
                onSelectArticle(breakingArticle);
              }
            }}
            className="text-left flex items-center gap-3 min-w-0 group"
          >
            <span className="text-[11px] font-bold tracking-widest uppercase text-[#B91C1C] whitespace-nowrap shrink-0">
              Breaking Dispatch
            </span>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">|</span>
            <span className="text-sm font-serif font-semibold text-[#0F1419] dark:text-slate-100 truncate group-hover:text-[#0F2942] dark:group-hover:text-blue-400">
              {breakingArticle.title}
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </a>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
            NY{' '}
            {new Date().toLocaleTimeString('en-US', {
              timeZone: 'America/New_York',
              hour: '2-digit',
              minute: '2-digit',
            })}{' '}
            · LDN{' '}
            {new Date().toLocaleTimeString('en-GB', {
              timeZone: 'Europe/London',
              hour: '2-digit',
              minute: '2-digit',
            })}{' '}
            · {branding.agencyName || 'Klorix Tech'}
          </span>
        </div>
      )}

      {/* Optional Header AdSense Placement */}
      <AdSlotBanner slot="header" className="mb-6" />

      {/* Mobile / Tablet Horizontal Category Strip */}
      {!showSavedOnly && (
        <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-3 mb-5 border-b border-[#E2E6EC] dark:border-[#222C3A]">
          {NEWS_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#0F2942] text-white dark:bg-white dark:text-[#0F1419]'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Full-Width Responsive 3-Column Newsroom Grid (scales cleanly up to 1600px+ monitors) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-10 items-start">
        {/* Left Sticky Sections Rail (Desktop) */}
        <aside className="hidden lg:block lg:col-span-2 sticky top-24 space-y-6">
          <div>
            <h2 className="text-xs font-semibold tracking-wider uppercase text-slate-400 dark:text-slate-500 px-3 mb-2">
              Sections
            </h2>
            <nav className="space-y-0.5" aria-label="News categories">
              {NEWS_CATEGORIES.map((cat) => {
                const active = !showSavedOnly && selectedCategory === cat;
                const catHref =
                  cat === 'Top Stories' ? '/' : `/?category=${encodeURIComponent(cat)}`;
                return (
                  <a
                    key={cat}
                    href={catHref}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                        e.preventDefault();
                        onSelectCategory(cat);
                      }
                    }}
                    className={`block w-full text-left px-3 py-2 text-sm rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'font-semibold text-[#0F2942] dark:text-white bg-white dark:bg-[#121821] shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-[#0F2942] dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    {cat}
                  </a>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 border-t border-[#E2E6EC] dark:border-[#222C3A]">
            <button
              type="button"
              onClick={onOpenVideosPage}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-[#0F2942] dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800/50 rounded-md transition-colors"
            >
              <Video className="w-4 h-4 text-[#B91C1C]" />
              Video Briefings
            </button>
          </div>
        </aside>

        {/* Center Dominant Editorial Feed */}
        <main className="lg:col-span-7 min-w-0">
          {/* Feed Toolbar: Heading & Live Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F1419] dark:text-white">
                {showSavedOnly ? 'Saved Stories' : selectedCategory}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {filteredArticles.length}{' '}
                {filteredArticles.length === 1 ? 'report' : 'reports'}
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search headlines..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-12 text-center">
              <p className="font-serif text-xl font-semibold text-[#0F1419] dark:text-white">
                {showSavedOnly ? 'No saved stories yet' : 'No matching stories found'}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                {showSavedOnly
                  ? 'Bookmark articles while reading to build your personal briefing list.'
                  : 'Try another search term or switch to Top Stories.'}
              </p>
              {!showSavedOnly && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    onSelectCategory('Top Stories');
                  }}
                  className="mt-5 px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-md hover:bg-[#173B5E]"
                >
                  View Top Stories
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              {/* Tier 1: Lead Hero Story */}
              {leadArticle && (
                <article className="group bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg overflow-hidden">
                  <a
                    href={`/?article=${encodeURIComponent(leadArticle.slug)}`}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                        e.preventDefault();
                        onSelectArticle(leadArticle);
                      }
                    }}
                    className="w-full text-left block"
                  >
                    <EditorialImage
                      src={leadArticle.coverImage}
                      alt={leadArticle.title}
                      category={leadArticle.category}
                      aspectClass="aspect-[16/9]"
                    />
                    <div className="p-5 sm:p-7">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span
                          className={
                            leadArticle.isBreaking
                              ? 'text-[#B91C1C] font-semibold'
                              : 'text-[#0F2942] dark:text-blue-400 font-semibold'
                          }
                        >
                          {leadArticle.isBreaking ? 'Breaking · ' : ''}
                          {leadArticle.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatShortDate(leadArticle.publishedAt)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{leadArticle.readTime}</span>
                      </div>

                      <h2 className="font-serif text-2xl sm:text-3xl font-bold leading-[1.2] text-[#0F1419] dark:text-white mt-2.5 group-hover:text-[#0F2942] dark:group-hover:text-blue-400 transition-colors">
                        {leadArticle.title}
                      </h2>

                      <p className="text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed mt-3 max-w-2xl">
                        {leadArticle.excerpt}
                      </p>
                    </div>
                  </a>

                  <div className="px-5 sm:px-7 py-3.5 border-t border-[#E2E6EC] dark:border-[#222C3A] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{leadArticle.author}</span>
                    <button
                      type="button"
                      onClick={() => void toggleBookmark(leadArticle.id)}
                      className="inline-flex items-center gap-1.5 hover:text-[#0F2942] dark:hover:text-white transition-colors"
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${
                          savedArticleIds.includes(leadArticle.id) ? 'fill-current text-[#0F2942] dark:text-white' : ''
                        }`}
                      />
                      {savedArticleIds.includes(leadArticle.id) ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </article>
              )}

              {/* Tier 2: Secondary Features (2-Column Balanced Grid) */}
              {secondaryFeatures.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {secondaryFeatures.map((item) => (
                    <article
                      key={item.id}
                      className="group bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg overflow-hidden flex flex-col"
                    >
                      <a
                        href={`/?article=${encodeURIComponent(item.slug)}`}
                        onClick={(e) => {
                          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                            e.preventDefault();
                            onSelectArticle(item);
                          }
                        }}
                        className="text-left flex-1 flex flex-col"
                      >
                        <EditorialImage
                          src={item.coverImage}
                          alt={item.title}
                          category={item.category}
                          aspectClass="aspect-[4/3]"
                        />
                        <div className="p-5 flex-1 flex flex-col">
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-semibold text-[#0F2942] dark:text-blue-400">
                              {item.category}
                            </span>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {formatShortDate(item.publishedAt)}
                            </span>
                          </div>
                          <h3 className="font-serif text-lg sm:text-xl font-bold leading-snug text-[#0F1419] dark:text-white mt-2 group-hover:text-[#0F2942] dark:group-hover:text-blue-400 transition-colors">
                            {item.title}
                          </h3>
                          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-2 line-clamp-2">
                            {item.excerpt}
                          </p>
                        </div>
                      </a>
                      <div className="px-5 py-3 border-t border-[#E2E6EC] dark:border-[#222C3A] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>{item.readTime}</span>
                        <button
                          type="button"
                          onClick={() => void toggleBookmark(item.id)}
                          aria-label="Save article"
                          className="hover:text-[#0F2942] dark:hover:text-white"
                        >
                          <Bookmark
                            className={`w-3.5 h-3.5 ${
                              savedArticleIds.includes(item.id) ? 'fill-current text-[#0F2942] dark:text-white' : ''
                            }`}
                          />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {/* Non-intrusive Native Banner (4:1) between feature cards and chronological wire */}
              {feedList.length > 0 && <AdSlotBanner slot="inArticle" />}

              {/* Tier 3: Latest Chronological Wire */}
              {feedList.length > 0 && (
                <section className="pt-2">
                  <h2 className="font-serif text-xl font-bold text-[#0F1419] dark:text-white pb-3 border-b border-[#0F2942] dark:border-slate-700">
                    Latest Reports
                  </h2>
                  <div className="divide-y divide-[#E2E6EC] dark:divide-[#222C3A]">
                    {feedList.map((item) => (
                      <article
                        key={item.id}
                        className="py-5 flex flex-col sm:flex-row sm:items-start gap-5 group"
                      >
                        <a
                          href={`/?article=${encodeURIComponent(item.slug)}`}
                          onClick={(e) => {
                            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                              e.preventDefault();
                              onSelectArticle(item);
                            }
                          }}
                          className="flex-1 text-left min-w-0 order-2 sm:order-1"
                        >
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-semibold text-[#0F2942] dark:text-blue-400">
                              {item.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <time dateTime={item.publishedAt} className="font-mono tabular-nums">
                              {formatShortDate(item.publishedAt)}
                            </time>
                            <span aria-hidden="true">·</span>
                            <span>{item.readTime}</span>
                          </div>
                          <h3 className="font-serif text-xl font-bold leading-snug text-[#0F1419] dark:text-white mt-1.5 group-hover:text-[#0F2942] dark:group-hover:text-blue-400 transition-colors">
                            {item.title}
                          </h3>
                          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-2 line-clamp-2">
                            {item.excerpt}
                          </p>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-2.5">
                            {item.author}
                          </div>
                        </a>

                        <a
                          href={`/?article=${encodeURIComponent(item.slug)}`}
                          onClick={(e) => {
                            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                              e.preventDefault();
                              onSelectArticle(item);
                            }
                          }}
                          className="w-full sm:w-44 shrink-0 order-1 sm:order-2 block"
                        >
                          <EditorialImage
                            src={item.coverImage}
                            alt={item.title}
                            category={item.category}
                            aspectClass="aspect-[4/3]"
                            className="rounded-md"
                          />
                        </a>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </main>

        {/* Right Sticky Rail: Trending, YouTube Briefings, Newsletter & Ad Slot */}
        <aside className="lg:col-span-3 space-y-8 lg:sticky lg:top-24">
          {/* Trending Numbered List */}
          <section>
            <h2 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white pb-2.5 border-b border-[#0F2942] dark:border-slate-700">
              Most Read in the U.S.
            </h2>
            <ol className="divide-y divide-[#E2E6EC] dark:divide-[#222C3A]">
              {trending.map((item, idx) => (
                <li key={item.id}>
                  <a
                    href={`/?article=${encodeURIComponent(item.slug)}`}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                        e.preventDefault();
                        onSelectArticle(item);
                      }
                    }}
                    className="w-full py-3.5 text-left flex items-start gap-3.5 group"
                  >
                    <span className="font-serif text-xl font-bold text-slate-300 dark:text-slate-600 tabular-nums leading-none mt-0.5">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <span className="text-xs text-slate-500 dark:text-slate-400 block">
                        {item.category}
                      </span>
                      <h3 className="font-serif text-[15px] font-semibold leading-snug text-[#0F1419] dark:text-slate-100 mt-0.5 group-hover:text-[#0F2942] dark:group-hover:text-blue-400 transition-colors">
                        {item.title}
                      </h3>
                    </div>
                  </a>
                </li>
              ))}
            </ol>
          </section>

          {/* YouTube Video Briefings Rail */}
          <section>
            <div className="flex items-center justify-between pb-2.5 border-b border-[#0F2942] dark:border-slate-700">
              <h2 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white">
                Video Briefings
              </h2>
              <button
                type="button"
                onClick={onOpenVideosPage}
                className="text-xs font-semibold text-[#0F2942] dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                View all
              </button>
            </div>
            <div className="space-y-4 mt-4">
              {videos.slice(0, 3).map((vid) => (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => onWatchVideo(vid)}
                  className="w-full text-left group block bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg overflow-hidden"
                >
                  <div className="relative aspect-video bg-slate-900 overflow-hidden">
                    <img
                      src={`https://img.youtube.com/vi/${vid.youtubeId}/hqdefault.jpg`}
                      alt={vid.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-90 group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex items-center justify-center">
                      <span className="w-11 h-11 rounded-full bg-[#B91C1C] text-white flex items-center justify-center shadow-lg">
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </span>
                    </div>
                    <span className="absolute bottom-2 right-2 text-[11px] font-mono tabular-nums text-white bg-black/75 px-1.5 py-0.5 rounded">
                      {vid.duration}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {vid.category} · {vid.channelName}
                    </div>
                    <h3 className="font-serif text-sm font-bold leading-snug text-[#0F1419] dark:text-white mt-1 group-hover:text-[#0F2942] dark:group-hover:text-blue-400">
                      {vid.title}
                    </h3>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Daily U.S. Briefing Newsletter */}
          <section className="bg-[#0F2942] text-white rounded-lg p-5">
            <h2 className="font-serif text-xl font-bold">The Morning Dispatch</h2>
            <p className="text-xs text-slate-200/90 leading-relaxed mt-1.5">
              Essential U.S. and international headlines delivered every morning at 7:00 AM EST.
            </p>
            {newsletterDone ? (
              <div className="mt-4 flex items-center gap-2 text-xs text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>You are subscribed to the Morning Dispatch.</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletter} className="mt-4 space-y-2.5">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full px-3 py-2 text-xs text-slate-900 bg-white rounded-md focus:outline-none focus:ring-2 focus:ring-red-400"
                />
                <button
                  type="submit"
                  className="w-full py-2 text-xs font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-md transition-colors"
                >
                  Subscribe Free
                </button>
              </form>
            )}
          </section>

          <AdSlotBanner slot="sidebar" />
        </aside>
      </div>
    </div>
  );
}
