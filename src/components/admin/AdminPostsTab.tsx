import React, { useState } from 'react';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { useBlog } from '../../context/BlogContext';
import { Article, NewsCategory } from '../../types/blog';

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

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 80);
}

function readCompressedImage(file: File, maxWidth = 1000): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

export function AdminPostsTab() {
  const { articles, saveArticle, deleteArticle } = useBlog();
  const [editing, setEditing] = useState<Partial<Article> | null>(null);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditing({
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      pullQuote: '',
      category: 'U.S. News',
      author: 'Clorix Editorial Desk',
      readTime: '4 min read',
      coverImage: '/src/assets/images/hero_us_economy_1798134244201.jpg',
      coverCaption: '',
      tags: [],
      status: 'published',
      isFeatured: false,
      isBreaking: false,
      seoTitle: '',
      seoDescription: '',
      seoKeywords: '',
    });
  };

  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    try {
      const dataUrl = await readCompressedImage(file, 960);
      setEditing({ ...editing, coverImage: dataUrl });
    } catch {
      // Ignore invalid image
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title || !editing.excerpt || !editing.content) return;
    setSaving(true);
    try {
      await saveArticle({
        id: editing.id,
        title: editing.title.trim(),
        slug: (editing.slug || slugify(editing.title)).trim(),
        excerpt: editing.excerpt.trim(),
        content: editing.content.trim(),
        pullQuote: editing.pullQuote?.trim() || '',
        category: (editing.category || 'U.S. News') as Exclude<NewsCategory, 'Top Stories'>,
        author: editing.author?.trim() || 'Clorix Editorial Desk',
        readTime: editing.readTime?.trim() || '4 min read',
        coverImage: editing.coverImage?.trim() || '',
        coverCaption: editing.coverCaption?.trim() || '',
        tags:
          typeof editing.tags === 'string'
            ? (editing.tags as string).split(',').map((s) => s.trim()).filter(Boolean)
            : editing.tags || [],
        status: editing.status || 'published',
        isFeatured: Boolean(editing.isFeatured),
        isBreaking: Boolean(editing.isBreaking),
        seoTitle: editing.seoTitle?.trim() || editing.title.trim().slice(0, 60),
        seoDescription: editing.seoDescription?.trim() || editing.excerpt.trim().slice(0, 158),
        seoKeywords: editing.seoKeywords?.trim() || '',
        views: editing.views ?? 0,
        publishedAt: editing.publishedAt || new Date().toISOString(),
        sources: editing.sources,
      });
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#0F1419] dark:text-white">
            Articles &amp; Posts
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {articles.length} total stories · {articles.filter((a) => a.status === 'published').length} published
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] hover:bg-[#173B5E] rounded-md whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New Article
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-6 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E6EC] dark:border-[#222C3A]">
            <h3 className="font-serif text-lg font-bold text-[#0F1419] dark:text-white">
              {editing.id ? 'Edit Article' : 'Create Article'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Headline
              </label>
              <input
                required
                value={editing.title || ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    title: e.target.value,
                    slug: editing.id ? editing.slug : slugify(e.target.value),
                  })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Section
              </label>
              <select
                value={editing.category || 'U.S. News'}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value as Exclude<NewsCategory, 'Top Stories'> })
                }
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
                Status
              </label>
              <select
                value={editing.status || 'published'}
                onChange={(e) =>
                  setEditing({ ...editing, status: e.target.value as 'published' | 'draft' })
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Deck / Summary (also used as Meta Description)
              </label>
              <textarea
                rows={2}
                required
                value={editing.excerpt || ''}
                onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Article Body (separate paragraphs with blank lines, prefix subheadings with ## )
              </label>
              <textarea
                rows={8}
                required
                value={editing.content || ''}
                onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md font-sans"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Cover Image URL or Upload
              </label>
              <div className="flex gap-2">
                <input
                  value={editing.coverImage || ''}
                  onChange={(e) => setEditing({ ...editing, coverImage: e.target.value })}
                  placeholder="https://... or upload"
                  className="flex-1 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
                />
                <label className="px-3 py-2 text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5" />
                  Upload
                  <input type="file" accept="image/*" className="sr-only" onChange={handleUploadCover} />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Author Desk
              </label>
              <input
                value={editing.author || ''}
                onChange={(e) => setEditing({ ...editing, author: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                SEO Title (under 60 chars)
              </label>
              <input
                value={editing.seoTitle || ''}
                onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                SEO Keywords (comma-separated)
              </label>
              <input
                value={editing.seoKeywords || ''}
                onChange={(e) => setEditing({ ...editing, seoKeywords: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-[#E2E6EC] dark:border-[#222C3A] rounded-md"
              />
            </div>

            <div className="md:col-span-2 flex flex-wrap items-center gap-6 pt-1 text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editing.isFeatured)}
                  onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                />
                Feature as Lead Story
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editing.isBreaking)}
                  onChange={(e) => setEditing({ ...editing, isBreaking: e.target.checked })}
                />
                Mark as Breaking Dispatch
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-[#E2E6EC] dark:border-[#222C3A]">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#0F2942] hover:bg-[#173B5E] rounded-md disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Article'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#E2E6EC] dark:border-[#222C3A] text-slate-500 bg-slate-50/70 dark:bg-slate-900/40">
                <th className="text-left px-4 py-3 font-medium">Headline</th>
                <th className="text-left px-4 py-3 font-medium">Section</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-right px-4 py-3 font-medium">Views</th>
                <th className="text-right px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC] dark:divide-[#222C3A]">
              {articles.map((art) => (
                <tr key={art.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                  <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-100 max-w-sm truncate">
                    {art.title}
                  </td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {art.category}
                  </td>
                  <td className="px-4 py-3 capitalize text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {art.status}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                    {(art.views || 0).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing(art)}
                        aria-label="Edit article"
                        className="p-1.5 text-slate-500 hover:text-[#0F2942] dark:hover:text-white"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteArticle(art.id)}
                        aria-label="Delete article"
                        className="p-1.5 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
