import {
  ClipboardList,
  Compass,
  Home,
  LayoutDashboard,
  MessageSquare,
  PlusCircle,
  Search,
  ShieldCheck,
  User,
} from 'lucide-react';
import type { AppPage, LanguageCode, UserRole } from '../types';
import { t } from '../utils/i18n';

interface BottomNavProps {
  role: UserRole;
  activePage: AppPage;
  language: LanguageCode;
  pendingClaimsCount: number;
  openMessagesCount?: number;
  onNavigate: (page: AppPage) => void;
}

export function BottomNav({
  role,
  activePage,
  language,
  pendingClaimsCount,
  openMessagesCount = 0,
  onNavigate,
}: BottomNavProps) {
  const isAuthority = role === 'authority';

  const items: Array<{
    id: AppPage;
    label: string;
    Icon: typeof Home;
    badge?: number;
  }> = isAuthority
    ? [
        { id: 'dashboard', label: t(language, 'navDashboard'), Icon: LayoutDashboard },
        { id: 'browse', label: t(language, 'navBrowseShort'), Icon: Search },
        { id: 'collegemap', label: t(language, 'navCollegeMapShort'), Icon: Compass },
        {
          id: 'claims',
          label: t(language, 'navClaimsShort'),
          Icon: ShieldCheck,
          badge: pendingClaimsCount > 0 ? pendingClaimsCount : undefined,
        },
        {
          id: 'messages',
          label: t(language, 'navMessagesShort'),
          Icon: MessageSquare,
          badge: openMessagesCount > 0 ? openMessagesCount : undefined,
        },
        { id: 'report', label: t(language, 'navReportsShort'), Icon: PlusCircle },
        { id: 'profile', label: t(language, 'navProfileShort'), Icon: User },
      ]
    : [
        { id: 'dashboard', label: t(language, 'navHome'), Icon: Home },
        { id: 'browse', label: t(language, 'navBrowseShort'), Icon: Search },
        { id: 'collegemap', label: t(language, 'navCollegeMapShort'), Icon: Compass },
        { id: 'report', label: t(language, 'navReportShort'), Icon: PlusCircle },
        { id: 'claims', label: t(language, 'navClaimsShort'), Icon: ClipboardList },
        { id: 'messages', label: t(language, 'navMessagesShort'), Icon: MessageSquare },
        { id: 'profile', label: t(language, 'navProfileShort'), Icon: User },
      ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 border-t backdrop-blur-md grid grid-cols-7 ${
        isAuthority
          ? 'bg-[#EEF8F1]/95 dark:bg-[#17261F]/95 border-[#1F5E38]/15 dark:border-[#9BE3B6]/15'
          : 'bg-[#FFF9EF]/95 dark:bg-[#191622]/95 border-[#393444]/10 dark:border-[#F4EFE6]/10'
      }`}
    >
      {items.map((item) => {
        const isActive = activePage === item.id;
        const Icon = item.Icon;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`relative flex flex-col items-center justify-center gap-0.5 px-1 transition-colors cursor-pointer ${
              isActive
                ? isAuthority
                  ? 'text-[#174A2B] dark:text-[#9BE3B6] font-semibold'
                  : 'text-[#393444] dark:text-[#E9DDFB] font-semibold'
                : 'text-[#6E677B] dark:text-[#B6AFC2]'
            }`}
          >
            <div className="relative">
              <Icon className="w-5 h-5" aria-hidden="true" />
              {item.badge !== undefined && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FFE3D5] dark:bg-[#E88462] text-[#7A3514] dark:text-[#1D120E] text-[9px] font-bold font-mono-tabular flex items-center justify-center">
                  {item.badge > 9 ? '9+' : item.badge}
                </span>
              )}
            </div>
            <span className="text-[10px] leading-tight truncate max-w-full">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
