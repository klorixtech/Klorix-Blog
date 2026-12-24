import { useBlog } from '../context/BlogContext';
import { AppView } from './Header';
import { NewsCategory } from '../types/blog';
import { AdSlotBanner } from './AdSlotBanner';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onSelectCategory: (cat: NewsCategory) => void;
}

export function Footer({ onNavigate, onSelectCategory }: FooterProps) {
  const { branding } = useBlog();

  return (
    <footer className="mt-16 border-t border-[#E2E6EC] dark:border-[#222C3A] bg-white dark:bg-[#0B0F14]">
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <AdSlotBanner slot="footer" className="mb-10" />

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8 pb-8 border-b border-[#E2E6EC] dark:border-[#222C3A]">
          <div className="sm:col-span-2 md:col-span-2">
            <div className="flex items-center gap-2.5">
              {branding.logoDataUrl && (
                <img
                  src={branding.logoDataUrl}
                  alt={branding.siteName}
                  className="h-7 w-auto max-w-[130px] object-contain"
                />
              )}
              <span className="font-serif text-2xl font-bold text-[#0F2942] dark:text-white">
                {branding.siteName}
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-3 max-w-md leading-relaxed">
              {branding.tagline}. Independent reporting, economic context, and video analysis edited for readers across the United States, UK, and Europe.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400 mb-3">
              Sections
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              {(['U.S. News', 'World', 'Business', 'Tech & AI', 'Politics', 'Science'] as NewsCategory[]).map(
                (cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('news');
                        onSelectCategory(cat);
                      }}
                      className="hover:text-[#0F2942] dark:hover:text-white hover:underline"
                    >
                      {cat}
                    </button>
                  </li>
                )
              )}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400 mb-3">
              Newsroom
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('videos')}
                  className="hover:text-[#0F2942] dark:hover:text-white hover:underline"
                >
                  Video Briefings
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#0F2942] dark:hover:text-white hover:underline"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('masthead')}
                  className="hover:text-[#0F2942] dark:hover:text-white hover:underline"
                >
                  Masthead
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('editorial')}
                  className="hover:text-[#0F2942] dark:hover:text-white hover:underline"
                >
                  Editorial Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('corrections')}
                  className="hover:text-[#0F2942] dark:hover:text-white hover:underline"
                >
                  Corrections
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#0F2942] dark:hover:text-white hover:underline"
                >
                  Contact &amp; Tips
                </button>
              </li>
              {branding.contactEmail && (
                <li>
                  <a
                    href={`mailto:${branding.contactEmail}`}
                    className="hover:text-[#0F2942] dark:hover:text-white hover:underline text-xs"
                  >
                    {branding.contactEmail}
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400 mb-3">
              Legal &amp; Feeds
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className="hover:text-[#0F2942] dark:hover:text-white hover:underline"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('terms')}
                  className="hover:text-[#0F2942] dark:hover:text-white hover:underline"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('cookies')}
                  className="hover:text-[#0F2942] dark:hover:text-white hover:underline"
                >
                  Cookie Policy
                </button>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#0F2942] dark:hover:text-white hover:underline"
                >
                  XML Sitemap
                </a>
              </li>
              <li>
                <a
                  href="/news-sitemap.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#0F2942] dark:hover:text-white hover:underline"
                >
                  Google News Sitemap
                </a>
              </li>
              <li>
                <a
                  href="/rss.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#0F2942] dark:hover:text-white hover:underline"
                >
                  RSS Feed
                </a>
              </li>
              <li>
                <a
                  href="/robots.txt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#0F2942] dark:hover:text-white hover:underline"
                >
                  Robots.txt
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p>{branding.footerCopyright}</p>
          <p>
            A <strong className="font-semibold text-slate-700 dark:text-slate-200">{branding.agencyName || 'Klorix Tech'}</strong> Publication · U.S. &amp; Europe Edition
          </p>
        </div>
      </div>
    </footer>
  );
}
