import { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck, Clock } from 'lucide-react';
import type { AppNotification, LanguageCode } from '../types';
import { t } from '../utils/i18n';

interface NotificationCenterProps {
  notifications: AppNotification[];
  language: LanguageCode;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onSelectNotification: (notif: AppNotification) => void;
}

export function NotificationCenter({
  notifications,
  language,
  onMarkRead,
  onMarkAllRead,
  onSelectNotification,
}: NotificationCenterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen]);

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      });
    } catch {
      return '';
    }
  };

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={`${t(language, 'notifications')} (${unreadCount} unread)`}
        aria-expanded={isOpen}
        className="group relative inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/85 dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-[#393444] dark:text-[#F4EFE6] hover:bg-[#E9DDFB]/60 dark:hover:bg-[#322C44] transition-colors cursor-pointer"
      >
        <Bell
          className={`w-4 h-4 ${unreadCount > 0 ? 'bell-chime' : ''}`}
          aria-hidden="true"
        />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FFE3D5] dark:bg-[#E88462] text-[#7A3514] dark:text-[#1D120E] border border-[#8B421A]/25 text-[10px] font-bold font-mono-tabular flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="region"
          aria-label={t(language, 'notifications')}
          className="popover-enter absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-[#FFF9EF] dark:bg-[#1E1B28] border border-[#393444]/15 dark:border-[#F4EFE6]/15 pastel-soft-shadow z-50 overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-[#393444]/10 dark:border-[#F4EFE6]/10 flex items-center justify-between gap-2 bg-white/70 dark:bg-[#252132]">
            <h2 className="text-xs font-bold text-[#393444] dark:text-[#F4EFE6]">
              {t(language, 'notifications')}
            </h2>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1F5E38] dark:text-[#9BE3B6] hover:underline cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t(language, 'markAllRead')}</span>
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-[#393444]/10 dark:divide-[#F4EFE6]/10">
            {notifications.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                {t(language, 'noNotifications')}
              </p>
            ) : (
              notifications.slice(0, 12).map((notif) => (
                <button
                  key={notif.id}
                  type="button"
                  onClick={() => {
                    if (!notif.read) onMarkRead(notif.id);
                    onSelectNotification(notif);
                    setIsOpen(false);
                  }}
                  className={`w-full px-4 py-3 text-left transition-colors cursor-pointer ${
                    notif.read
                      ? 'bg-transparent hover:bg-white/60 dark:hover:bg-[#252132]'
                      : 'bg-[#E9DDFB]/40 dark:bg-[#2E2744]/80 hover:bg-[#E9DDFB]/65 dark:hover:bg-[#383052]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] leading-snug">
                      {notif.title}
                    </p>
                    {!notif.read && (
                      <span
                        aria-hidden="true"
                        className="w-2 h-2 rounded-full bg-[#7A3514] dark:bg-[#E88462] shrink-0 mt-1"
                      />
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-[#6E677B] dark:text-[#B6AFC2] leading-relaxed">
                    {notif.message}
                  </p>
                  <p className="mt-1.5 text-[10px] text-[#6E677B]/85 dark:text-[#B6AFC2]/85 font-mono-tabular inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" aria-hidden="true" />
                    <span>{formatTime(notif.created_at)}</span>
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
