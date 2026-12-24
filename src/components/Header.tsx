import { Menu, Moon, ShieldCheck, Sun, User as UserIcon } from 'lucide-react';
import { useBlog } from '../context/BlogContext';

export type AppView =
  | 'news'
  | 'videos'
  | 'saved'
  | 'about'
  | 'masthead'
  | 'editorial'
  | 'corrections'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'cookies'
  | 'admin';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenAuth: () => void;
  onOpenMobileMenu: () => void;
}

export function Header({
  activeView,
  onNavigate,
  onOpenAuth,
  onOpenMobileMenu,
}: HeaderProps) {
  const { branding, user, profile, isAdmin, isDark, toggleDark, logout } = useBlog();

  const navItems: Array<{ id: AppView; label: string }> = [
    { id: 'news', label: 'Headlines' },
    { id: 'videos', label: 'Videos' },
    { id: 'saved', label: 'Saved' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#0B0F14]/95 backdrop-blur-md border-b border-[#E2E6EC] dark:border-[#222C3A]">
      <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand wordmark or uploaded Logo */}
        <div className="flex items-center gap-3 min-w-0 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 -ml-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('news')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2942] rounded"
          >
            {branding.logoDataUrl ? (
              <img
                src={branding.logoDataUrl}
                alt={branding.siteName}
                className="h-8 w-auto max-w-[140px] object-contain"
              />
            ) : null}
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#0F2942] dark:text-white whitespace-nowrap shrink-0">
              {branding.siteName}
            </span>
          </button>
        </div>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                  active
                    ? 'text-[#0F2942] dark:text-white border-[#B91C1C]'
                    : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-[#0F2942] dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 inline-flex items-center gap-1.5 ${
                activeView === 'admin'
                  ? 'text-[#0F2942] dark:text-white border-[#B91C1C]'
                  : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-[#0F2942] dark:hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Admin
            </button>
          )}
          <button
            type="button"
            onClick={toggleDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:text-[#0F2942] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate(isAdmin ? 'admin' : 'saved')}
                className="hidden sm:inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-[#0F2942] dark:hover:text-white whitespace-nowrap shrink-0 max-w-[160px]"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={profile?.displayName || 'Account'}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                  />
                ) : (
                  <UserIcon className="w-4 h-4" />
                )}
                <span className="truncate">{profile?.displayName || user.email}</span>
              </button>
              <button
                type="button"
                onClick={() => void logout()}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] hover:bg-[#173B5E] dark:bg-white dark:text-[#0F1419] dark:hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
