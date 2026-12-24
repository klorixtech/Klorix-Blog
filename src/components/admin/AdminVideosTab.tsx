import React, { useState } from 'react';
import { Plus, Trash2, AlertCircle } from 'lucide-react';
import { useBlog } from '../../context/BlogContext';
import { extractYouTubeId } from '../../lib/seo';
import { NewsCategory } from '../../types/blog';

const CATEGORIES: Array<Exclude<NewsCategory, 'Top Stories'>> = [
  'U.S. News',
  'World',
  'Business',
  'Tech & AI',
  'Politics',
  'Science',
  'Health',
  'Entertainment',
];

export function AdminVideosTab() {
  const { videos, saveVideo, deleteVideo } = useBlog();
  const [urlInput, setUrlInput] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Exclude<NewsCategory, 'Top Stories'>>('World');
  const [duration, setDuration] = useState('08:00');
  const [channelName, setChannelName] = useState('Klorix Video Desk');
  const [error, setError] = useState<string | null>(null);

  const previewId = extractYouTubeId(urlInput);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const id = extractYouTubeId(urlInput);
    if (!id) {
      setError('Please enter a valid YouTube link or 11-character video ID.');
      return;
    }
    await saveVideo({
      youtubeId: id,
      title: title.trim(),
      description: description.trim() || 'Video dispatch from Klorix Blog.',
      category,
      duration: duration.trim() || '06:00',
      channelName: channelName.trim() || 'Klorix Video Desk',
    });
    setUrlInput('');
    setTitle('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#0F1419] dark:text-white">
          YouTube Video Briefings
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Paste any YouTube video URL to embed and promote your channel videos alongside articles.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-6 space-y-4"
      >
        {error && (
          <div className="flex items-center gap-2 p-3 rounded bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-200 border border-red-200 dark:border-red-900/60">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              YouTube Video URL or ID
            </label>
            <input
              required
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
            />
          </div>

          {previewId && (
            <div className="md:col-span-2 flex items-center gap-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A]">
              <img
                src={`https://img.youtube.com/vi/${previewId}/mqdefault.jpg`}
                alt="Video thumbnail preview"
                className="w-32 aspect-video rounded object-cover"
              />
              <div className="text-xs">
                <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                  Valid YouTube video detected
                </p>
                <p className="font-mono text-slate-500 mt-0.5">ID: {previewId}</p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Video Title
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Briefing title shown to readers"
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Section
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Exclude<NewsCategory, 'Top Stories'>)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Duration (e.g. 09:42)
            </label>
            <input
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Channel Name
            </label>
            <input
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Short Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] hover:bg-[#173B5E] rounded-md inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Add Video Briefing
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {videos.map((vid) => (
          <div
            key={vid.id}
            className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg overflow-hidden"
          >
            <img
              src={`https://img.youtube.com/vi/${vid.youtubeId}/hqdefault.jpg`}
              alt={vid.title}
              className="w-full aspect-video object-cover"
            />
            <div className="p-4 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs text-slate-500">
                  {vid.category} · {vid.duration}
                </p>
                <h3 className="font-serif text-sm font-bold text-[#0F1419] dark:text-white mt-0.5 line-clamp-2">
                  {vid.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => void deleteVideo(vid.id)}
                aria-label="Delete video"
                className="p-1.5 text-slate-400 hover:text-red-600 shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
