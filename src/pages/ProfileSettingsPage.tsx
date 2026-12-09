import { useState } from 'react';
import {
  Building2,
  Languages,
  Lock,
  LogOut,
  MapPin,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { LanguageCode, ThemeMode, UserAccount } from '../types';
import { t } from '../utils/i18n';

interface ProfileSettingsPageProps {
  currentUser: UserAccount;
  language: LanguageCode;
  theme: ThemeMode;
  onSetLanguage: (lang: LanguageCode) => void;
  onSetTheme: (theme: ThemeMode) => void;
  onResetDemoData: () => void;
  onLogout: () => void;
}

export function ProfileSettingsPage({
  currentUser,
  language,
  theme,
  onSetLanguage,
  onSetTheme,
  onResetDemoData,
  onLogout,
}: ProfileSettingsPageProps) {
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const isAuthority = currentUser.role === 'authority';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header Card */}
      <section
        className={`rounded-3xl p-6 sm:p-8 border pastel-soft-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          isAuthority
            ? 'authority-hero-gradient border-[#1F5E38]/15 dark:border-[#9BE3B6]/20'
            : 'pastel-hero-gradient border-[#393444]/10 dark:border-[#F4EFE6]/10'
        }`}
      >
        <div className="flex items-center gap-4">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border ${
              isAuthority
                ? 'bg-[#DDF3E4] dark:bg-[#1B3227] border-[#1F5E38]/20'
                : 'bg-[#E9DDFB] dark:bg-[#352C50] border-[#393444]/15'
            }`}
          >
            {isAuthority ? (
              <ShieldCheck className="w-7 h-7 text-[#174A2B] dark:text-[#9BE3B6]" />
            ) : (
              <User className="w-7 h-7 text-[#393444] dark:text-[#E9DDFB]" />
            )}
          </div>
          <div>
            <span className="text-xs font-semibold text-[#6E677B] dark:text-[#B6AFC2]">
              {isAuthority ? 'Help-Desk Authority Account' : 'Student Account'}
            </span>
            <h1 className="font-display text-2xl font-bold text-[#393444] dark:text-[#F4EFE6]">
              {currentUser.name}
            </h1>
            <p className="text-xs font-mono-tabular text-[#6E677B] dark:text-[#B6AFC2]">
              {isAuthority ? 'Staff ID' : 'Roll Number'}: {currentUser.identifier}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#FCE7EF] border border-[#8A2346]/20 cursor-pointer"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>{t(language, 'logout')}</span>
        </button>
      </section>

      {/* Campus Details */}
      <section className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-6 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-4">
        <h2 className="font-display text-base font-bold text-[#393444] dark:text-[#F4EFE6]">
          Registered Campus Location
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
          <div className="p-3.5 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10">
            <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2] flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>College / University</span>
            </p>
            <p className="mt-1 font-semibold text-[#393444] dark:text-[#F4EFE6]">
              {currentUser.college}
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10">
            <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>State / District / City</span>
            </p>
            <p className="mt-1 font-semibold text-[#393444] dark:text-[#F4EFE6]">
              {[currentUser.city, currentUser.district, currentUser.state]
                .filter(Boolean)
                .join(', ')}
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#E9DDFB]/45 dark:bg-[#2B2440]/60 border border-[#393444]/10 dark:border-[#F4EFE6]/10 flex items-start gap-2.5 text-xs text-[#393444]/85 dark:text-[#F4EFE6]/85">
          <Lock className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            Your email, roll number/staff ID, and private verification proofs are
            never displayed on public campus item cards.
          </p>
        </div>
      </section>

      {/* Preferences: Language & Theme */}
      <section className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-6 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-5">
        <h2 className="font-display text-base font-bold text-[#393444] dark:text-[#F4EFE6]">
          Preferences
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#393444] dark:text-[#F4EFE6]">
              <Languages className="w-4 h-4" aria-hidden="true" />
              <span>{t(language, 'languageLabel')}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onSetLanguage('en')}
                className={`py-2 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  language === 'en'
                    ? 'bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6]'
                    : 'bg-white dark:bg-[#1E1B28] text-[#6E677B] dark:text-[#B6AFC2]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onSetLanguage('hi')}
                className={`py-2 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  language === 'hi'
                    ? 'bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6]'
                    : 'bg-white dark:bg-[#1E1B28] text-[#6E677B] dark:text-[#B6AFC2]'
                }`}
              >
                हिन्दी (Hindi)
              </button>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#393444] dark:text-[#F4EFE6]">
              {theme === 'dark' ? (
                <Moon className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Sun className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{t(language, 'themeLabel')}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onSetTheme('light')}
                className={`py-2 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  theme === 'light'
                    ? 'bg-[#DDF3E4] text-[#174A2B]'
                    : 'bg-white dark:bg-[#1E1B28] text-[#6E677B] dark:text-[#B6AFC2]'
                }`}
              >
                {t(language, 'lightPastel')}
              </button>
              <button
                type="button"
                onClick={() => onSetTheme('dark')}
                className={`py-2 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-[#352C50] text-[#F4EFE6]'
                    : 'bg-white dark:bg-[#1E1B28] text-[#6E677B] dark:text-[#B6AFC2]'
                }`}
              >
                {t(language, 'darkMode')}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Browser Storage & Demo Reset */}
      <section className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-6 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-[#393444] dark:text-[#F4EFE6]">
            Browser Storage &amp; Demo Data
          </h2>
          <p className="mt-1 text-xs text-[#6E677B] dark:text-[#B6AFC2] max-w-xl">
            All items, compressed photos, claims, and notifications are saved in
            your browser&apos;s localStorage. Items older than 30 days are
            automatically marked Archived.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#FFE3D5] dark:bg-[#462A20] text-[#7A3514] dark:text-[#FFD6C2] border border-[#8B421A]/20 shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>{t(language, 'resetDemoData')}</span>
        </button>
      </section>

      <ConfirmDialog
        isOpen={confirmResetOpen}
        variant="reject"
        title="Restore Default Demo Data?"
        description="This will restore the default sample items, photos, claims, and notifications in browser localStorage. Custom reports added in this browser will be replaced."
        confirmLabel="Restore Demo Data"
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          setConfirmResetOpen(false);
          onResetDemoData();
        }}
      />
    </div>
  );
}
