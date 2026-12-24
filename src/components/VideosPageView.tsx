import { Play, ExternalLink } from 'lucide-react';
import { VideoBriefing } from '../types/blog';
import { useBlog } from '../context/BlogContext';

interface VideosPageViewProps {
  onWatchVideo: (video: VideoBriefing) => void;
}

export function VideosPageView({ onWatchVideo }: VideosPageViewProps) {
  const { videos, branding } = useBlog();
  const featured = videos[0];

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2E6EC] dark:border-[#222C3A]">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0F1419] dark:text-white">
            Video Briefings
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
            Watch field reports, market explainers, and YouTube dispatches from {branding.siteName}.
          </p>
        </div>
        {branding.youtubeChannelUrl && (
          <a
            href={branding.youtubeChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Subscribe on YouTube
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {videos.length === 0 ? (
        <div className="mt-10 bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-12 text-center">
          <p className="font-serif text-xl font-bold text-[#0F1419] dark:text-white">
            No videos published yet
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Add YouTube links from Admin Panel → Videos to feature them here.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {featured && (
            <button
              type="button"
              onClick={() => onWatchVideo(featured)}
              className="w-full text-left group grid grid-cols-1 lg:grid-cols-12 gap-0 bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg overflow-hidden items-stretch"
            >
              <div className="lg:col-span-7 relative aspect-video lg:aspect-auto bg-slate-900 overflow-hidden">
                <img
                  src={`https://img.youtube.com/vi/${featured.youtubeId}/hqdefault.jpg`}
                  alt={featured.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-center justify-center">
                  <span className="w-16 h-16 rounded-full bg-[#B91C1C] text-white flex items-center justify-center shadow-xl">
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </span>
                </div>
              </div>
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-[#B91C1C]">Featured Briefing</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{featured.category}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{featured.duration}</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F1419] dark:text-white mt-3 group-hover:text-[#0F2942] dark:group-hover:text-blue-400 transition-colors">
                  {featured.title}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mt-3">
                  {featured.description}
                </p>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-5">
                  {featured.channelName} ·{' '}
                  <span className="font-mono tabular-nums">
                    {featured.views.toLocaleString()} views
                  </span>
                </div>
              </div>
            </button>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.slice(1).map((vid) => (
              <button
                key={vid.id}
                type="button"
                onClick={() => onWatchVideo(vid)}
                className="text-left group bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg overflow-hidden"
              >
                <div className="relative aspect-video bg-slate-900 overflow-hidden">
                  <img
                    src={`https://img.youtube.com/vi/${vid.youtubeId}/hqdefault.jpg`}
                    alt={vid.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex items-center justify-center">
                    <span className="w-12 h-12 rounded-full bg-[#B91C1C] text-white flex items-center justify-center">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </span>
                  </div>
                  <span className="absolute bottom-2 right-2 text-[11px] font-mono tabular-nums text-white bg-black/75 px-1.5 py-0.5 rounded">
                    {vid.duration}
                  </span>
                </div>
                <div className="p-5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {vid.category} · {vid.channelName}
                  </div>
                  <h3 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white mt-1.5 group-hover:text-[#0F2942] dark:group-hover:text-blue-400">
                    {vid.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">
                    {vid.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
