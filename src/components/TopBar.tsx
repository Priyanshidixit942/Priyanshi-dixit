import { Award, Languages, LogOut, Moon, Sun, User } from 'lucide-react';
import { Logo } from './Logo';
import { NotificationCenter } from './NotificationCenter';
import type {
  AppNotification,
  AppPage,
  LanguageCode,
  ThemeMode,
  UserAccount,
} from '../types';
import { t } from '../utils/i18n';

interface TopBarProps {
  currentUser: UserAccount;
  campusKarmaCount?: number;
  language: LanguageCode;
  theme: ThemeMode;
  notifications: AppNotification[];
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onSelectNotification: (notif: AppNotification) => void;
  onNavigate: (page: AppPage) => void;
  onLogout: () => void;
}

export function TopBar({
  currentUser,
  campusKarmaCount = 0,
  language,
  theme,
  notifications,
  onToggleLanguage,
  onToggleTheme,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onSelectNotification,
  onNavigate,
  onLogout,
}: TopBarProps) {
  const isAuthority = currentUser.role === 'authority';
  const todayLabel = new Date().toLocaleDateString(
    language === 'hi' ? 'hi-IN' : 'en-IN',
    {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }
  );

  return (
    <header
      className={`sticky top-0 z-30 h-16 backdrop-blur-md border-b transition-colors ${
        isAuthority
          ? 'bg-[#EEF8F1]/95 dark:bg-[#17261F]/95 border-[#1F5E38]/15 dark:border-[#9BE3B6]/15'
          : 'bg-[#FFF9EF]/95 dark:bg-[#191622]/95 border-[#393444]/10 dark:border-[#F4EFE6]/10'
      }`}
    >
      <div className="h-full max-w-[1440px] mx-auto px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Logo + Welcome + Date */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2.5 text-left rounded-xl py-1 shrink-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#393444]/30"
          >
            <Logo size={32} />
            <span className="font-display text-sm sm:text-base font-bold tracking-tight text-[#393444] dark:text-[#F4EFE6] whitespace-nowrap">
              {t(language, 'appName')}
            </span>
          </button>

          <div className="hidden md:flex items-center gap-2 pl-3 border-l border-[#393444]/15 dark:border-[#F4EFE6]/15 min-w-0">
            <span className="text-xs font-medium text-[#393444] dark:text-[#F4EFE6] truncate max-w-[180px]">
              {t(language, 'welcomeBack')}, {currentUser.name}
            </span>
            <span
              aria-hidden="true"
              className="text-xs text-[#6E677B] dark:text-[#B6AFC2]"
            >
              ·
            </span>
            <span className="text-xs font-mono-tabular text-[#6E677B] dark:text-[#B6AFC2] whitespace-nowrap">
              {todayLabel}
            </span>
          </div>
        </div>

        {/* Right Controls: Campus Karma, Language, Theme, Notifications, Profile, Logout */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {!isAuthority && (
            <button
              type="button"
              onClick={() => onNavigate('leaderboard')}
              title="Found items you reported that were successfully returned"
              className="inline-flex items-center gap-1.5 px-2.5 h-9 rounded-xl text-xs font-semibold bg-[#DDF3E4]/85 dark:bg-[#1B3227] border border-[#1F5E38]/20 dark:border-[#9BE3B6]/20 text-[#174A2B] dark:text-[#9BE3B6] whitespace-nowrap cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden lg:inline">
                Campus Karma:{' '}
                <strong className="font-mono-tabular">{campusKarmaCount}</strong>{' '}
                {campusKarmaCount === 1 ? 'Item' : 'Items'} Returned
              </span>
              <span className="lg:hidden font-mono-tabular">
                Karma: {campusKarmaCount}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label="Toggle language between English and Hindi"
            className="inline-flex items-center gap-1 px-2.5 h-9 rounded-xl text-xs font-semibold bg-white/85 dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-[#393444] dark:text-[#F4EFE6] hover:bg-[#E9DDFB]/60 dark:hover:bg-[#322C44] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Languages className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{language === 'en' ? 'EN' : 'हिं'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light pastel mode' : 'Switch to dark mode'
            }
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/85 dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-[#393444] dark:text-[#F4EFE6] hover:bg-[#E9DDFB]/60 dark:hover:bg-[#322C44] transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#F8D07A]" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <NotificationCenter
            notifications={notifications}
            language={language}
            onMarkRead={onMarkNotificationRead}
            onMarkAllRead={onMarkAllNotificationsRead}
            onSelectNotification={onSelectNotification}
          />

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            aria-label={t(language, 'navProfile')}
            className="hidden sm:inline-flex items-center gap-2 px-2.5 h-9 rounded-xl bg-white/85 dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] hover:bg-[#E9DDFB]/60 dark:hover:bg-[#322C44] transition-colors whitespace-nowrap cursor-pointer"
          >
            <User className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="max-w-[110px] truncate">{currentUser.name}</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            aria-label={t(language, 'logout')}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 h-9 rounded-xl text-xs font-semibold bg-[#F9E1EB] dark:bg-[#492836] text-[#393444] dark:text-[#FCE7EF] hover:bg-[#FFE3D5] dark:hover:bg-[#5E3223] border border-[#393444]/10 dark:border-[#F4EFE6]/15 transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{t(language, 'logout')}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
