import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  DollarSign,
  FileText,
  Globe,
  Image as ImageIcon,
  Lock,
  Rocket,
  Users,
  Video,
  Wand2,
} from 'lucide-react';
import { useBlog } from '../../context/BlogContext';
import { ADMIN_EMAIL } from '../../lib/firebase';
import { AdminAnalyticsTab } from './AdminAnalyticsTab';
import { AdminAiDeskTab } from './AdminAiDeskTab';
import { AdminPostsTab } from './AdminPostsTab';
import { AdminVideosTab } from './AdminVideosTab';
import {
  AdminAdsTab,
  AdminBrandingTab,
  AdminSeoTab,
  AdminUsersAndDeployTab,
} from './AdminSettingsTabs';

type AdminTab =
  | 'analytics'
  | 'ai'
  | 'posts'
  | 'videos'
  | 'branding'
  | 'seo'
  | 'ads'
  | 'users'
  | 'deploy';

interface AdminPanelProps {
  onOpenAuth: () => void;
}

export function AdminPanel({ onOpenAuth }: AdminPanelProps) {
  const { user, isAdmin, cloudStatus } = useBlog();
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');

  if (!user || !isAdmin) {
    return (
      <div className="w-full max-w-xl mx-auto px-4 py-20 text-center">
        <div className="bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-xl p-8 sm:p-10">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-[#0F2942] dark:text-white mx-auto flex items-center justify-center mb-4">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#0F1419] dark:text-white">
            Admin Console Restricted
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
            Sign in with the authorized administrator account (
            <strong className="font-mono text-xs">{ADMIN_EMAIL}</strong>) to manage articles, AI auto-posting, logo branding, SEO metadata, YouTube videos, and traffic analytics.
          </p>
          {user && !isAdmin && (
            <p className="text-xs text-[#B91C1C] mt-3">
              Currently signed in as <strong>{user.email}</strong>, which does not have admin privileges.
            </p>
          )}
          <button
            type="button"
            onClick={onOpenAuth}
            className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F2942] hover:bg-[#173B5E] rounded-md transition-colors"
          >
            {user ? 'Switch Account' : 'Sign In as Admin'}
          </button>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'analytics', label: 'Traffic & Areas', icon: BarChart3 },
    { id: 'ai', label: 'AI Auto-Post', icon: Wand2 },
    { id: 'posts', label: 'Articles & Posts', icon: FileText },
    { id: 'videos', label: 'YouTube Videos', icon: Video },
    { id: 'branding', label: 'Logo & Branding', icon: ImageIcon },
    { id: 'seo', label: 'SEO & Search Console', icon: Globe },
    { id: 'ads', label: 'Monetization', icon: DollarSign },
    { id: 'users', label: 'Users & Subscribers', icon: Users },
    { id: 'deploy', label: 'Deploy & Rules', icon: Rocket },
  ];

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {cloudStatus === 'needs-rules' && (
        <div className="mb-6 flex items-start gap-3 p-4 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <strong>Cloud sync setup pending:</strong> Changes currently save in your browser preview. To sync permanently to your <strong>klorix-blog</strong> Firebase project, create Firestore Database and publish the <code className="font-mono">firebase.rules</code> file from the project root (see <strong>Deploy &amp; Rules</strong>).
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Sidebar Navigation (240px on Desktop) */}
        <aside className="w-full lg:w-60 shrink-0 lg:sticky lg:top-24 bg-white dark:bg-[#121821] border border-[#E2E6EC] dark:border-[#222C3A] rounded-lg p-3">
          <div className="px-3 py-2 mb-2 border-b border-[#E2E6EC] dark:border-[#222C3A]">
            <p className="font-serif text-base font-bold text-[#0F1419] dark:text-white">
              Admin Desk
            </p>
            <p className="text-[11px] font-mono text-slate-500 truncate">{user.email}</p>
          </div>
          <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar" aria-label="Admin sections">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 text-left ${
                    active
                      ? 'bg-[#0F2942] text-white dark:bg-white dark:text-[#0F1419]'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 w-full">
          {activeTab === 'analytics' && <AdminAnalyticsTab />}
          {activeTab === 'ai' && <AdminAiDeskTab />}
          {activeTab === 'posts' && <AdminPostsTab />}
          {activeTab === 'videos' && <AdminVideosTab />}
          {activeTab === 'branding' && <AdminBrandingTab />}
          {activeTab === 'seo' && <AdminSeoTab />}
          {activeTab === 'ads' && <AdminAdsTab />}
          {activeTab === 'users' && <AdminUsersAndDeployTab mode="users" />}
          {activeTab === 'deploy' && <AdminUsersAndDeployTab mode="deploy" />}
        </div>
      </div>
    </div>
  );
}
