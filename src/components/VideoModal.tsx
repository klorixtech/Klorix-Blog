import { X, ExternalLink } from 'lucide-react';
import { VideoBriefing } from '../types/blog';

interface VideoModalProps {
  video: VideoBriefing | null;
  onClose: () => void;
}

export function VideoModal({ video, onClose }: VideoModalProps) {
  if (!video) return null;
  const safeId = /^[a-zA-Z0-9_-]{11}$/.test(video.youtubeId) ? video.youtubeId : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#E2E6EC] dark:border-[#222C3A]">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{video.category}</span>
              <span aria-hidden="true">·</span>
              <span>{video.channelName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{video.duration}</span>
            </div>
            <h2
              id="video-modal-title"
              className="font-serif text-lg sm:text-xl font-bold text-[#0F1419] dark:text-white mt-0.5"
            >
              {video.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="p-2 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="aspect-video w-full bg-black">
          {safeId ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${safeId}?autoplay=1&rel=0`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white/70 text-sm">
              Invalid YouTube video ID.
            </div>
          )}
        </div>

        <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900/60">
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {video.description}
          </p>
          {safeId && (
            <a
              href={`https://www.youtube.com/watch?v=${safeId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2942] dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              Watch on YouTube
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
