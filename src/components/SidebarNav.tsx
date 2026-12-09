import {
  ClipboardList,
  Compass,
  LayoutDashboard,
  MessageSquare,
  PlusCircle,
  Search,
  ShieldCheck,
  Trophy,
  UserCog,
} from 'lucide-react';
import type { AppPage, LanguageCode, UserAccount } from '../types';
import { t } from '../utils/i18n';

interface SidebarNavProps {
  currentUser: UserAccount;
  activePage: AppPage;
  language: LanguageCode;
  pendingClaimsCount: number;
  openMessagesCount?: number;
  urgentLostCount: number;
  onNavigate: (page: AppPage) => void;
}

export function SidebarNav({
  currentUser,
  activePage,
  language,
  pendingClaimsCount,
  openMessagesCount = 0,
  urgentLostCount,
  onNavigate,
}: SidebarNavProps) {
  const isAuthority = currentUser.role === 'authority';

  const navItems: Array<{
    id: AppPage;
    label: string;
    Icon: typeof LayoutDashboard;
    badge?: number;
  }> = isAuthority
    ? [
        {
          id: 'dashboard',
          label: t(language, 'navDashboard'),
          Icon: LayoutDashboard,
        },
        {
          id: 'browse',
          label: t(language, 'navBrowse'),
          Icon: Search,
        },
        {
          id: 'collegemap',
          label: t(language, 'navCollegeMap'),
          Icon: Compass,
        },
        {
          id: 'claims',
          label: t(language, 'navClaimsAuthority'),
          Icon: ShieldCheck,
          badge: pendingClaimsCount > 0 ? pendingClaimsCount : undefined,
        },
        {
          id: 'messages',
          label: t(language, 'navMessages'),
          Icon: MessageSquare,
          badge: openMessagesCount > 0 ? openMessagesCount : undefined,
        },
        {
          id: 'report',
          label: t(language, 'navReport'),
          Icon: PlusCircle,
        },
        {
          id: 'leaderboard',
          label: t(language, 'navLeaderboard'),
          Icon: Trophy,
        },
        {
          id: 'profile',
          label: t(language, 'navProfile'),
          Icon: UserCog,
        },
      ]
    : [
        {
          id: 'dashboard',
          label: t(language, 'navHome'),
          Icon: LayoutDashboard,
        },
        {
          id: 'browse',
          label: t(language, 'navBrowse'),
          Icon: Search,
        },
        {
          id: 'collegemap',
          label: t(language, 'navCollegeMap'),
          Icon: Compass,
        },
        {
          id: 'report',
          label: t(language, 'navReport'),
          Icon: PlusCircle,
        },
        {
          id: 'claims',
          label: t(language, 'navClaims'),
          Icon: ClipboardList,
        },
        {
          id: 'messages',
          label: t(language, 'navMessages'),
          Icon: MessageSquare,
        },
        {
          id: 'leaderboard',
          label: t(language, 'navLeaderboard'),
          Icon: Trophy,
        },
        {
          id: 'profile',
          label: t(language, 'navProfile'),
          Icon: UserCog,
        },
      ];

  return (
    <aside
      aria-label="Desktop Sidebar Navigation"
      className={`hidden lg:flex lg:flex-col lg:w-64 shrink-0 border-r min-h-[calc(100vh-4rem)] p-4 justify-between ${
        isAuthority
          ? 'bg-[#EEF8F1]/80 dark:bg-[#17261F]/90 border-[#1F5E38]/15 dark:border-[#9BE3B6]/15'
          : 'bg-[#FFF9EF] dark:bg-[#191622] border-[#393444]/10 dark:border-[#F4EFE6]/10'
      }`}
    >
      <div className="space-y-5">
        {/* Campus Context Card */}
        <div
          className={`p-3.5 rounded-2xl border ${
            isAuthority
              ? 'bg-white/90 dark:bg-[#1E2F26] border-[#1F5E38]/15 dark:border-[#9BE3B6]/20'
              : 'bg-white/90 dark:bg-[#221E2F] border-[#393444]/10 dark:border-[#F4EFE6]/10'
          }`}
        >
          <p
            className={`text-[11px] font-semibold ${
              isAuthority
                ? 'text-[#1F5E38] dark:text-[#9BE3B6]'
                : 'text-[#6E677B] dark:text-[#B6AFC2]'
            }`}
          >
            {isAuthority ? 'Help-Desk Console' : 'Student Portal'}
          </p>
          <p className="mt-1 text-xs font-bold text-[#393444] dark:text-[#F4EFE6] line-clamp-2">
            {currentUser.college}
          </p>
          <p className="mt-0.5 text-[11px] text-[#6E677B] dark:text-[#B6AFC2] truncate">
            {currentUser.city}, {currentUser.state}
          </p>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            const Icon = item.Icon;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`group w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer ${
                  isActive
                    ? isAuthority
                      ? 'bg-[#DDF3E4] dark:bg-[#234333] text-[#174A2B] dark:text-[#E7F9EE] font-semibold'
                      : 'bg-[#E9DDFB] dark:bg-[#342B4F] text-[#393444] dark:text-[#F4EFE6] font-semibold'
                    : 'text-[#6E677B] dark:text-[#B6AFC2] hover:bg-white/75 dark:hover:bg-[#252132] hover:text-[#393444] dark:hover:text-[#F4EFE6] hover:translate-x-0.5'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="font-mono-tabular text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Notice */}
      <div className="p-3.5 rounded-2xl bg-[#FFE3D5]/45 dark:bg-[#2E2220] border border-[#8B421A]/15 dark:border-[#F4EFE6]/10 text-[11px] text-[#393444]/85 dark:text-[#E5DCE0]">
        <p className="font-semibold">
          {urgentLostCount} {t(language, 'urgentBadge')} Reports
        </p>
        <p className="mt-0.5 text-[#6E677B] dark:text-[#B6AFC2] leading-snug">
          Items older than 30 days automatically move to Archived status.
        </p>
      </div>
    </aside>
  );
}
