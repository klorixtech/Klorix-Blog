import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ExternalLink,
  MessageSquare,
  Share2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { Article } from '../types/blog';
import { useBlog } from '../context/BlogContext';
import { applySeoMetadata } from '../lib/seo';
import { EditorialImage } from './EditorialImage';
import { AdSlotBanner } from './AdSlotBanner';

interface ArticleDetailViewProps {
  article: Article;
  relatedArticles: Article[];
  onBack: () => void;
  onSelectArticle: (article: Article) => void;
  onOpenAuth: () => void;
  onNavigateInfo?: (page: 'masthead' | 'editorial' | 'corrections') => void;
}

function extractSourceDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'official source';
  }
}

export function ArticleDetailView({
  article,
  relatedArticles,
  onBack,
  onSelectArticle,
  onOpenAuth,
  onNavigateInfo,
}: ArticleDetailViewProps) {
  const {
    seo,
    branding,
    user,
    isAdmin,
    savedArticleIds,
    toggleBookmark,
    recordArticleView,
    trackPageView,
    comments,
    loadCommentsForArticle,
    addComment,
    deleteComment,
  } = useBlog();

  const [copied, setCopied] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  const isSaved = savedArticleIds.includes(article.id);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    applySeoMetadata(seo, branding, article);
    void recordArticleView(article);
    void trackPageView(`/?article=${article.slug}`, article.title);
    void loadCommentsForArticle(article.id);

    return () => {
      applySeoMetadata(seo, branding, null);
    };
  }, [article.id]);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/?article=${encodeURIComponent(article.slug)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }
    if (!commentText.trim()) return;
    setPostingComment(true);
    try {
      await addComment(article.id, commentText);
      setCommentText('');
    } finally {
      setPostingComment(false);
    }
  };

  const formattedDate = new Date(article.publishedAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  });

  // Render clean structured paragraphs, ## subheadings, and lists safely (no dangerouslySetInnerHTML)
  const blocks = article.content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <article className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Return & Actions Strip */}
      <div className="flex items-center justify-between gap-4 pb-6 mb-8 border-b border-[#E2E6EC] dark:border-[#222C3A]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#0F2942] dark:hover:text-white transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Headlines
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void toggleBookmark(article.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
              isSaved
                ? 'bg-[#0F2942] text-white border-[#0F2942]'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-[#E2E6EC] dark:border-[#222C3A] hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
            {isSaved ? 'Saved' : 'Save'}
          </button>
          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-[#E2E6EC] dark:border-[#222C3A] hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
            {copied ? 'Link Copied' : 'Share'}
          </button>
        </div>
      </div>

      {/* Semantic Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="mb-5 text-xs text-slate-500 dark:text-slate-400">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <a
              href="/"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                  e.preventDefault();
                  onBack();
                }
              }}
              className="hover:text-[#0F2942] dark:hover:text-white hover:underline"
            >
              Home
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-slate-700 dark:text-slate-200">{article.category}</li>
          <li aria-hidden="true">/</li>
          <li className="truncate max-w-[260px] sm:max-w-md" aria-current="page">
            {article.title}
          </li>
        </ol>
      </nav>

      {/* 2-Column Asymmetric Broadsheet Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14 items-start">
        {/* Main Editorial Reading Column */}
        <div className="lg:col-span-8">
          <header className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className={article.isBreaking ? 'text-[#B91C1C] font-semibold' : 'text-[#0F2942] dark:text-blue-400 font-semibold'}>
                {article.isBreaking ? 'Breaking · ' : ''}
                {article.category}
              </span>
              <span aria-hidden="true">·</span>
              <time dateTime={article.publishedAt} className="font-mono tabular-nums">
                {formattedDate}
              </time>
              <span aria-hidden="true">·</span>
              <span>{article.readTime}</span>
              {article.isAiGenerated && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>AI-Assisted Briefing</span>
                </>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.15] text-[#0F1419] dark:text-white mt-3">
              {article.title}
            </h1>

            <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 leading-relaxed mt-4">
              {article.excerpt}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 mt-5 pt-4 border-t border-[#E2E6EC] dark:border-[#222C3A]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>
                  By{' '}
                  <a
                    href="/?view=masthead"
                    onClick={(e) => {
                      if (onNavigateInfo && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                        e.preventDefault();
                        onNavigateInfo('masthead');
                      }
                    }}
                    className="text-slate-800 dark:text-slate-200 font-semibold hover:underline"
                  >
                    {article.author}
                  </a>
                </span>
                <span aria-hidden="true">·</span>
                <a
                  href="/?view=editorial"
                  onClick={(e) => {
                    if (onNavigateInfo && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                      e.preventDefault();
                      onNavigateInfo('editorial');
                    }
                  }}
                  className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium hover:underline"
                >
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  Editorial Standards
                </a>
                {article.sources && article.sources.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{article.sources.length} primary {article.sources.length === 1 ? 'source' : 'sources'} cited</span>
                  </>
                )}
              </div>
              <span className="font-mono tabular-nums">
                {(article.views || 0).toLocaleString()} views
              </span>
            </div>
          </header>

          {/* Hero Photo */}
          <figure className="mt-7">
            <EditorialImage
              src={article.coverImage}
              alt={article.title}
              category={article.category}
              aspectClass="aspect-[16/9]"
              className="rounded-lg"
            />
            {article.coverCaption && (
              <figcaption className="text-xs font-serif italic text-slate-500 dark:text-slate-400 mt-2.5">
                {article.coverCaption}
              </figcaption>
            )}
          </figure>

          {/* Article Body Prose (65-75ch measure) */}
          <div className="max-w-[68ch] mt-8 space-y-5 text-[17px] leading-[1.8] text-slate-800 dark:text-slate-200">
            {blocks.map((block, idx) => {
              if (block.startsWith('## ')) {
                return (
                  <h2
                    key={idx}
                    className="font-serif text-2xl font-bold text-[#0F1419] dark:text-white pt-4"
                  >
                    {block.replace(/^##\s+/, '')}
                  </h2>
                );
              }
              if (block.startsWith('### ')) {
                return (
                  <h3
                    key={idx}
                    className="font-serif text-xl font-semibold text-[#0F1419] dark:text-white pt-2"
                  >
                    {block.replace(/^###\s+/, '')}
                  </h3>
                );
              }

              const isFirstParagraph = idx === 0;
              return (
                <React.Fragment key={idx}>
                  <p className={isFirstParagraph ? 'article-dropcap' : ''}>{block}</p>
                  {idx === 1 && article.pullQuote && (
                    <blockquote className="my-8 py-6 border-y border-[#E2E6EC] dark:border-[#222C3A] text-center">
                      <p className="font-serif italic text-xl sm:text-2xl text-[#0F2942] dark:text-slate-100 leading-snug">
                        “{article.pullQuote}”
                      </p>
                    </blockquote>
                  )}
                  {idx === 2 && (
                    <div className="py-3">
                      <AdSlotBanner slot="inArticle" />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Grounded Sources & Primary References */}
          {article.sources && article.sources.length > 0 && (
            <section className="max-w-[68ch] mt-10 pt-6 border-t border-[#E2E6EC] dark:border-[#222C3A]">
              <h3 className="text-xs font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400 mb-3">
                Primary Sources &amp; Official References
              </h3>
              <ul className="space-y-2.5">
                {article.sources.map((src) => (
                  <li key={src.url} className="flex flex-wrap items-center gap-2 text-sm">
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-[#0F2942] dark:text-blue-400 hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      {src.title}
                    </a>
                    <span className="text-xs font-mono text-slate-400">
                      ({extractSourceDomain(src.url)})
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Editorial Accountability & Corrections Note (E-E-A-T Trust Signal) */}
          <aside className="max-w-[68ch] mt-8 rounded-lg border border-[#E2E6EC] dark:border-[#222C3A] bg-white dark:bg-[#121821] p-4 sm:p-5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-2">
            <div className="flex items-center gap-2 font-semibold text-[#0F1419] dark:text-white">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>Why Readers Trust Klorix Blog</span>
            </div>
            <p>
              This briefing was reviewed by the <strong>{article.author}</strong> using publicly verifiable primary records and official agency references.
              {(article.category === 'Health' || article.category === 'Business' || article.category === 'U.S. News') &&
                ' Content is provided for informational reporting purposes and does not substitute for licensed medical, tax, or legal advice.'}
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
              <a
                href="/?view=editorial"
                onClick={(e) => {
                  if (onNavigateInfo && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                    e.preventDefault();
                    onNavigateInfo('editorial');
                  }
                }}
                className="font-semibold text-[#0F2942] dark:text-blue-400 hover:underline"
              >
                Editorial Policy
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="/?view=masthead"
                onClick={(e) => {
                  if (onNavigateInfo && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                    e.preventDefault();
                    onNavigateInfo('masthead');
                  }
                }}
                className="font-semibold text-[#0F2942] dark:text-blue-400 hover:underline"
              >
                Masthead &amp; Team
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="/?view=corrections"
                onClick={(e) => {
                  if (onNavigateInfo && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                    e.preventDefault();
                    onNavigateInfo('corrections');
                  }
                }}
                className="font-semibold text-[#0F2942] dark:text-blue-400 hover:underline"
              >
                Report a Correction
              </a>
            </div>
          </aside>

          {/* Unboxed Topic Tags */}
          {article.tags.length > 0 && (
            <div className="max-w-[68ch] mt-8 pt-6 border-t border-[#E2E6EC] dark:border-[#222C3A] flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Topics:</span>
              {article.tags.map((tag, i) => (
                <React.Fragment key={tag}>
                  <span>{tag}</span>
                  {i < article.tags.length - 1 && <span aria-hidden="true">·</span>}
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Reader Discussion / Comments */}
          <section className="max-w-[68ch] mt-12 pt-8 border-t border-[#E2E6EC] dark:border-[#222C3A]">
            <div className="flex items-center gap-2 mb-5">
              <MessageSquare className="w-4 h-4 text-[#0F2942] dark:text-blue-400" />
              <h2 className="font-serif text-xl font-bold text-[#0F1419] dark:text-white">
                Reader Discussion ({comments.length})
              </h2>
            </div>

            <form onSubmit={handleCommentSubmit} className="space-y-3 mb-8">
              <textarea
                rows={3}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={
                  user
                    ? 'Share a thoughtful perspective on this story...'
                    : 'Sign in with Google or Email to join the discussion.'
                }
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
              <div className="flex items-center justify-end">
                <button
                  type="submit"
                  disabled={postingComment}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] hover:bg-[#173B5E] rounded-md transition-colors disabled:opacity-60"
                >
                  {user ? (postingComment ? 'Posting...' : 'Post Comment') : 'Sign In to Comment'}
                </button>
              </div>
            </form>

            {comments.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No comments yet. Be the first reader to respond.
              </p>
            ) : (
              <div className="divide-y divide-[#E2E6EC] dark:divide-[#222C3A]">
                {comments.map((c) => (
                  <div key={c.id} className="py-4 flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <strong className="text-slate-800 dark:text-slate-200 font-semibold">
                          {c.authorName}
                        </strong>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {new Date(c.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 mt-1.5 leading-relaxed">
                        {c.text}
                      </p>
                    </div>
                    {(isAdmin || (user && user.uid === c.userId)) && (
                      <button
                        type="button"
                        onClick={() => void deleteComment(c.id)}
                        aria-label="Delete comment"
                        className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Margin Rail */}
        <aside className="lg:col-span-4 space-y-8 lg:sticky lg:top-24">
          <AdSlotBanner slot="sidebar" />

          <div>
            <h2 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white pb-3 border-b border-[#0F2942] dark:border-slate-700">
              More from Klorix Blog
            </h2>
            <div className="divide-y divide-[#E2E6EC] dark:divide-[#222C3A]">
              {relatedArticles.slice(0, 5).map((item) => (
                <a
                  key={item.id}
                  href={`/?article=${encodeURIComponent(item.slug)}`}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                      e.preventDefault();
                      onSelectArticle(item);
                    }
                  }}
                  className="w-full py-4 text-left group flex items-start gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {item.category} · {item.readTime}
                    </div>
                    <h3 className="font-serif text-base font-semibold leading-snug text-[#0F1419] dark:text-white mt-1 group-hover:text-[#0F2942] dark:group-hover:text-blue-400 transition-colors">
                      {item.title}
                    </h3>
                  </div>
                  <div className="w-20 shrink-0">
                    <EditorialImage
                      src={item.coverImage}
                      alt={item.title}
                      category={item.category}
                      aspectClass="aspect-[4/3]"
                      className="rounded"
                    />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
}
