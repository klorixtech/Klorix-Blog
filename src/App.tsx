/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { Moon, ShieldCheck, Sun, X } from 'lucide-react';
import { BlogProvider, useBlog } from './context/BlogContext';
import { Header, AppView } from './components/Header';
import { NEWS_CATEGORIES, NewsFeedView } from './components/NewsFeedView';
import { ArticleDetailView } from './components/ArticleDetailView';
import { VideosPageView } from './components/VideosPageView';
import { InfoPageId, InfoPagesView } from './components/InfoPagesView';
import { CookieConsent } from './components/CookieConsent';
import { AdsterraSocialBar } from './components/AdSlotBanner';
import { AdminPanel } from './components/admin/AdminPanel';
import { AuthModal } from './components/AuthModal';
import { VideoModal } from './components/VideoModal';
import { Footer } from './components/Footer';
import { applySeoMetadata } from './lib/seo';
import { Article, NewsCategory, VideoBriefing } from './types/blog';

const INFO_PAGE_IDS: InfoPageId[] = [
  'about',
  'masthead',
  'editorial',
  'corrections',
  'contact',
  'privacy',
  'terms',
  'cookies',
];

const ALL_VIEWS: AppView[] = ['news', 'videos', 'saved', 'admin', ...INFO_PAGE_IDS];

function KlorixShell() {
  const {
    articles,
    videos,
    seo,
    user,
    isAdmin,
    authReady,
    isDark,
    toggleDark,
    trackPageView,
    branding,
  } = useBlog();

  const getInitialParams = () => {
    if (typeof window === 'undefined') return new URLSearchParams();
    return new URLSearchParams(window.location.search);
  };

  const [activeView, setActiveView] = useState<AppView>(() => {
    const params = getInitialParams();
    if (params.get('article')) return 'news';
    const view = params.get('view') as AppView | null;
    return view && ALL_VIEWS.includes(view) ? view : 'news';
  });
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>(() => {
    const cat = getInitialParams().get('category') as NewsCategory | null;
    return cat && NEWS_CATEGORIES.includes(cat) ? cat : 'Top Stories';
  });
  const [selectedArticleSlug, setSelectedArticleSlug] = useState<string | null>(() => {
    return getInitialParams().get('article');
  });
  const [initialSearchQuery, setInitialSearchQuery] = useState<string>(() => {
    return getInitialParams().get('q') || '';
  });
  const [activeVideo, setActiveVideo] = useState<VideoBriefing | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const prevAdminRef = useRef<boolean>(false);
  const trackedInitialViewRef = useRef<boolean>(false);

  // Track initial public visit once (exclude admin dashboard & deep-linked articles tracked inside ArticleDetailView)
  useEffect(() => {
    if (trackedInitialViewRef.current) return;
    trackedInitialViewRef.current = true;
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('article');
    const view = params.get('view');
    if (!slug && view !== 'admin') {
      void trackPageView(window.location.pathname + window.location.search);
    }
  }, [trackPageView]);

  // Automatically open Admin Panel (Audience & Traffic inside) when an authorized admin signs in
  useEffect(() => {
    if (!authReady) return;
    if (!prevAdminRef.current && isAdmin && user) {
      // Only auto-jump if signing in from public home/auth modal flow
      if (activeView === 'news' && !selectedArticleSlug) {
        setActiveView('admin');
        window.history.replaceState({}, '', '/?view=admin');
      }
    }
    prevAdminRef.current = isAdmin;
  }, [authReady, isAdmin, user, activeView, selectedArticleSlug]);

  // Quietly return regular readers to Headlines if they visit /?view=admin
  useEffect(() => {
    if (authReady && activeView === 'admin' && !isAdmin) {
      setActiveView('news');
      window.history.replaceState({}, '', '/');
    }
  }, [authReady, activeView, isAdmin]);

  const activeArticle: Article | null = selectedArticleSlug
    ? articles.find((a) => a.slug === selectedArticleSlug) || null
    : null;

  // Keep page <title>, canonical, OpenGraph, robots, and JSON-LD synced across every view
  useEffect(() => {
    if (activeArticle) return;
    applySeoMetadata(seo, branding, null, {
      view: activeView,
      category: selectedCategory,
      videos,
      articles,
    });
  }, [seo, branding, activeView, selectedCategory, activeArticle, videos, articles]);

  const navigate = (view: AppView) => {
    if (view === 'admin' && !isAdmin) return;
    setActiveView(view);
    setSelectedArticleSlug(null);
    setMobileMenuOpen(false);
    const nextUrl = view === 'news' ? '/' : `/?view=${view}`;
    window.history.replaceState({}, '', nextUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectCategory = (cat: NewsCategory) => {
    setSelectedCategory(cat);
    setActiveView('news');
    setSelectedArticleSlug(null);
    setMobileMenuOpen(false);
    const nextUrl =
      cat === 'Top Stories' ? '/' : `/?category=${encodeURIComponent(cat)}`;
    window.history.replaceState({}, '', nextUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openArticle = (article: Article) => {
    setSelectedArticleSlug(article.slug);
    setActiveView('news');
    window.history.replaceState({}, '', `/?article=${encodeURIComponent(article.slug)}`);
  };

  const isInfoPage = INFO_PAGE_IDS.includes(activeView as InfoPageId);
  const relatedArticles = activeArticle
    ? articles.filter((a) => a.status === 'published' && a.id !== activeArticle.id)
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#0F1419] dark:bg-[#0B0F14] dark:text-[#F1F5F9]">
      <Header
        activeView={activeView}
        onNavigate={navigate}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
      />

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/50 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-72 max-w-[85vw] h-full bg-white dark:bg-[#0B0F14] border-r border-[#E2E6EC] dark:border-[#222C3A] p-5 flex flex-col overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E6EC] dark:border-[#222C3A]">
              <span className="font-serif text-xl font-bold text-[#0F2942] dark:text-white">
                {branding.siteName}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-1 border-b border-[#E2E6EC] dark:border-[#222C3A]">
              <button
                type="button"
                onClick={() => navigate('news')}
                className="w-full text-left px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Headlines
              </button>
              <button
                type="button"
                onClick={() => navigate('videos')}
                className="w-full text-left px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Videos
              </button>
              <button
                type="button"
                onClick={() => navigate('saved')}
                className="w-full text-left px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Saved Stories
              </button>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="w-full text-left px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                About Us
              </button>
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="w-full text-left px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Contact
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="w-full text-left px-3 py-2 text-sm font-medium rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin Desk
                </button>
              )}
            </div>

            <div className="py-4 space-y-0.5 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-3 mb-2">
                Sections
              </p>
              {NEWS_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => selectCategory(cat)}
                  className={`w-full text-left px-3 py-2 text-sm rounded-md ${
                    selectedCategory === cat && activeView === 'news'
                      ? 'font-semibold text-[#0F2942] dark:text-white bg-slate-100 dark:bg-slate-800'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleDark}
              className="mt-auto pt-4 border-t border-[#E2E6EC] dark:border-[#222C3A] flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 px-3 py-2"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              {isDark ? 'Light Appearance' : 'Dark Appearance'}
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 w-full">
        {activeView === 'admin' && isAdmin ? (
          <AdminPanel onOpenAuth={() => setAuthOpen(true)} />
        ) : activeView === 'videos' ? (
          <VideosPageView onWatchVideo={(v) => setActiveVideo(v)} />
        ) : isInfoPage ? (
          <InfoPagesView
            page={activeView as InfoPageId}
            onBack={() => navigate('news')}
            onNavigateInfo={(p) => navigate(p)}
          />
        ) : activeArticle ? (
          <ArticleDetailView
            article={activeArticle}
            relatedArticles={relatedArticles}
            onBack={() => navigate('news')}
            onSelectArticle={openArticle}
            onOpenAuth={() => setAuthOpen(true)}
            onNavigateInfo={(p) => navigate(p)}
          />
        ) : (
          <NewsFeedView
            selectedCategory={selectedCategory}
            onSelectCategory={selectCategory}
            onSelectArticle={openArticle}
            onWatchVideo={(v) => setActiveVideo(v)}
            onOpenVideosPage={() => navigate('videos')}
            showSavedOnly={activeView === 'saved'}
            initialSearchQuery={initialSearchQuery}
          />
        )}
      </div>

      {activeView !== 'admin' && (
        <Footer onNavigate={navigate} onSelectCategory={selectCategory} />
      )}

      {activeView !== 'admin' && (
        <CookieConsent onOpenPolicy={(p) => navigate(p)} />
      )}

      <AdsterraSocialBar disabled={activeView === 'admin'} />

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </div>
  );
}

export default function App() {
  return (
    <BlogProvider>
      <KlorixShell />
    </BlogProvider>
  );
}
