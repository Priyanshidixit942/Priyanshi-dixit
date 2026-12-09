import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  MapPin,
  MessageSquare,
  PackageSearch,
  PlusCircle,
  Search,
  ShieldAlert,
  Trophy,
  XCircle,
} from 'lucide-react';
import { BLOCKED_ACCOUNT_WARNING } from '../utils/storage';
import { ItemImage } from '../components/ItemImage';
import type {
  AppNotification,
  AppPage,
  ItemClaim,
  ItemPhoto,
  ItemType,
  LanguageCode,
  LostFoundItem,
  UserAccount,
} from '../types';
import { t } from '../utils/i18n';
import { getSamaritanMilestone } from '../utils/samaritanPoints';

interface StudentDashboardPageProps {
  currentUser: UserAccount;
  isCurrentUserBlocked: boolean;
  items: LostFoundItem[];
  photos: ItemPhoto[];
  claims: ItemClaim[];
  notifications: AppNotification[];
  samaritanPoints: number;
  myRank: number | null;
  language: LanguageCode;
  onNavigate: (page: AppPage, presetReportType?: ItemType) => void;
  onViewDetails: (itemId: string) => void;
}

export function StudentDashboardPage({
  currentUser,
  isCurrentUserBlocked,
  items,
  photos,
  claims,
  notifications,
  samaritanPoints,
  myRank,
  language,
  onNavigate,
  onViewDetails,
}: StudentDashboardPageProps) {
  const photoMap = new Map(photos.map((p) => [p.item_id, p.storage_path]));

  const totalLost = items.filter((i) => i.type === 'Lost' && i.status !== 'Archived').length;
  const totalFound = items.filter((i) => i.type === 'Found' && i.status !== 'Archived').length;
  const totalResolved = items.filter((i) => i.status === 'Resolved').length;

  const myClaims = claims.filter((c) => c.claimant_id === currentUser.id);
  const myPendingClaims = myClaims.filter((c) => c.status === 'Pending').length;
  const myApprovedClaims = myClaims.filter((c) => c.status === 'Approved').length;
  const myRejectedClaims = myClaims.filter((c) => c.status === 'Rejected').length;

  const urgentItems = items
    .filter((i) => i.urgent && i.status === 'Active')
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 4);

  const recentlyAdded = items
    .filter((i) => i.status !== 'Archived')
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 6);

  const myReportedItems = items
    .filter((i) => i.reporter_id === currentUser.id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 4);

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {isCurrentUserBlocked && (
        <section
          role="alert"
          className="rounded-3xl p-4 sm:p-5 bg-[#F9E1EB] dark:bg-[#442331] border border-[#8A2346]/30 pastel-soft-shadow flex items-start gap-3"
        >
          <ShieldAlert
            className="w-5 h-5 text-[#7D1E3F] dark:text-[#F8B6CB] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-sm font-semibold text-[#7D1E3F] dark:text-[#F8B6CB]">
            {BLOCKED_ACCOUNT_WARNING}
          </p>
        </section>
      )}
      {/* Hero Banner */}
      <section className="pastel-hero-gradient rounded-3xl p-6 sm:p-7 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <p className="text-xs font-semibold text-[#6E677B] dark:text-[#B6AFC2]">
            {currentUser.college} · {currentUser.city}, {currentUser.state}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            {t(language, 'welcomeBack')}, {currentUser.name}
          </h1>
          <p className="mt-1.5 text-sm text-[#393444]/80 dark:text-[#F4EFE6]/80 max-w-2xl">
            {t(language, 'tagline')} Track campus recoveries, urgent lost reports,
            and your Help-Desk claim updates at a glance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('report', 'Lost')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2] border border-[#8B421A]/20 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            <span>{t(language, 'reportLostItem')}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('report', 'Found')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold bg-[#393444] dark:bg-[#E9DDFB] text-[#FFF9EF] dark:text-[#1E1B28] hover:opacity-90 transition-opacity cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            <span>{t(language, 'reportFoundItem')}</span>
          </button>
        </div>
      </section>

      {/* 4 Dynamic Stat Cards */}
      <section
        aria-label="Campus statistics"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4"
      >
        <div className="rounded-3xl p-4 sm:p-5 bg-[#FFE3D5]/70 dark:bg-[#38231D] border border-[#8B421A]/15 dark:border-[#F4EFE6]/10 pastel-soft-shadow">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#7A3514] dark:text-[#FFD6C2]">
              {t(language, 'statTotalLost')}
            </span>
            <PackageSearch className="w-4 h-4 text-[#7A3514] dark:text-[#FFD6C2]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            {totalLost}
          </p>
        </div>

        <div className="rounded-3xl p-4 sm:p-5 bg-[#DDF3E4]/80 dark:bg-[#1A3327] border border-[#1F5E38]/15 dark:border-[#9BE3B6]/15 pastel-soft-shadow">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#174A2B] dark:text-[#9BE3B6]">
              {t(language, 'statTotalFound')}
            </span>
            <Search className="w-4 h-4 text-[#174A2B] dark:text-[#9BE3B6]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            {totalFound}
          </p>
        </div>

        <div className="rounded-3xl p-4 sm:p-5 bg-[#E9DDFB]/80 dark:bg-[#2B2440] border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#393444] dark:text-[#E9DDFB]">
              {t(language, 'statResolved')}
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#1F5E38] dark:text-[#9BE3B6]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            {totalResolved}
          </p>
        </div>

        <div className="rounded-3xl p-4 sm:p-5 bg-[#F9E1EB]/80 dark:bg-[#3A2230] border border-[#8A2346]/15 dark:border-[#F4EFE6]/10 pastel-soft-shadow">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#7D1E3F] dark:text-[#F8B6CB]">
              {t(language, 'statPendingClaims')}
            </span>
            <Clock className="w-4 h-4 text-[#7D1E3F] dark:text-[#F8B6CB]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            {myPendingClaims}
          </p>
        </div>
      </section>

      {/* Quick Actions + Claim Status Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-5 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow">
          <h2 className="font-display text-base font-bold text-[#393444] dark:text-[#F4EFE6]">
            {t(language, 'quickActions')}
          </h2>
          <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('report', 'Lost')}
              className="p-3.5 rounded-2xl bg-[#FFE3D5]/60 dark:bg-[#3B2620] hover:bg-[#FFE3D5] dark:hover:bg-[#4A2F27] text-left transition-colors cursor-pointer"
            >
              <AlertTriangle className="w-5 h-5 text-[#7A3514] dark:text-[#FFD6C2]" aria-hidden="true" />
              <p className="mt-2 text-xs font-semibold text-[#393444] dark:text-[#F4EFE6]">
                {t(language, 'reportLostItem')}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('report', 'Found')}
              className="p-3.5 rounded-2xl bg-[#DDF3E4]/65 dark:bg-[#1B3227] hover:bg-[#DDF3E4] dark:hover:bg-[#234133] text-left transition-colors cursor-pointer"
            >
              <PlusCircle className="w-5 h-5 text-[#174A2B] dark:text-[#9BE3B6]" aria-hidden="true" />
              <p className="mt-2 text-xs font-semibold text-[#393444] dark:text-[#F4EFE6]">
                {t(language, 'reportFoundItem')}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('browse')}
              className="p-3.5 rounded-2xl bg-[#E9DDFB]/65 dark:bg-[#2B2440] hover:bg-[#E9DDFB] dark:hover:bg-[#382F54] text-left transition-colors cursor-pointer"
            >
              <Search className="w-5 h-5 text-[#393444] dark:text-[#E9DDFB]" aria-hidden="true" />
              <p className="mt-2 text-xs font-semibold text-[#393444] dark:text-[#F4EFE6]">
                {t(language, 'browseItems')}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('collegemap')}
              className="p-3.5 rounded-2xl bg-[#DDF3E4]/50 dark:bg-[#1B3227]/80 hover:bg-[#DDF3E4] dark:hover:bg-[#234133] text-left transition-colors cursor-pointer"
            >
              <Compass className="w-5 h-5 text-[#174A2B] dark:text-[#9BE3B6]" aria-hidden="true" />
              <p className="mt-2 text-xs font-semibold text-[#393444] dark:text-[#F4EFE6]">
                {t(language, 'navCollegeMap')}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('claims')}
              className="p-3.5 rounded-2xl bg-[#F9E1EB]/65 dark:bg-[#3A2230] hover:bg-[#F9E1EB] dark:hover:bg-[#4B2B3D] text-left transition-colors cursor-pointer"
            >
              <ClipboardList className="w-5 h-5 text-[#7D1E3F] dark:text-[#F8B6CB]" aria-hidden="true" />
              <p className="mt-2 text-xs font-semibold text-[#393444] dark:text-[#F4EFE6]">
                {t(language, 'navClaims')}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('messages')}
              className="p-3.5 rounded-2xl bg-[#E9DDFB]/65 dark:bg-[#2B2440] hover:bg-[#E9DDFB] dark:hover:bg-[#382F54] text-left transition-colors cursor-pointer"
            >
              <MessageSquare className="w-5 h-5 text-[#393444] dark:text-[#E9DDFB]" aria-hidden="true" />
              <p className="mt-2 text-xs font-semibold text-[#393444] dark:text-[#F4EFE6]">
                {t(language, 'navMessages')}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('leaderboard')}
              className="p-3.5 rounded-2xl bg-[#FEF3C7]/70 dark:bg-[#3B3014] hover:bg-[#FEF3C7] dark:hover:bg-[#4A3B19] text-left transition-colors cursor-pointer col-span-2 sm:col-span-3"
            >
              <Trophy className="w-5 h-5 text-[#854D0E] dark:text-[#FCD34D]" aria-hidden="true" />
              <p className="mt-2 text-xs font-semibold text-[#393444] dark:text-[#F4EFE6]">
                Good Samaritan Rewards: {samaritanPoints} pts · {getSamaritanMilestone(samaritanPoints)}
                {myRank ? ` (#${myRank})` : ''}
              </p>
            </button>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-5 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#393444] dark:text-[#F4EFE6]">
              {t(language, 'claimStatusOverview')}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('claims')}
              className="text-xs font-semibold text-[#393444] dark:text-[#E9DDFB] hover:underline cursor-pointer"
            >
              {t(language, 'viewAll')}
            </button>
          </div>

          <div className="mt-3.5 grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-2xl bg-[#FEF3C7]/75 dark:bg-[#3B3014] text-center">
              <Clock className="w-4 h-4 mx-auto text-[#854D0E] dark:text-[#FCD34D]" aria-hidden="true" />
              <p className="mt-1 font-mono-tabular text-xl font-bold text-[#393444] dark:text-[#F4EFE6]">
                {myPendingClaims}
              </p>
              <p className="text-[11px] font-medium text-[#854D0E] dark:text-[#FCD34D]">
                {t(language, 'pending')}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-[#DDF3E4]/80 dark:bg-[#1B3227] text-center">
              <CheckCircle2 className="w-4 h-4 mx-auto text-[#174A2B] dark:text-[#9BE3B6]" aria-hidden="true" />
              <p className="mt-1 font-mono-tabular text-xl font-bold text-[#393444] dark:text-[#F4EFE6]">
                {myApprovedClaims}
              </p>
              <p className="text-[11px] font-medium text-[#174A2B] dark:text-[#9BE3B6]">
                {t(language, 'approved')}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-[#F9E1EB]/80 dark:bg-[#3A2230] text-center">
              <XCircle className="w-4 h-4 mx-auto text-[#7D1E3F] dark:text-[#F8B6CB]" aria-hidden="true" />
              <p className="mt-1 font-mono-tabular text-xl font-bold text-[#393444] dark:text-[#F4EFE6]">
                {myRejectedClaims}
              </p>
              <p className="text-[11px] font-medium text-[#7D1E3F] dark:text-[#F8B6CB]">
                {t(language, 'rejected')}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Urgent Lost Reports */}
      {urgentItems.length > 0 && (
        <section className="bg-[#FFE3D5]/45 dark:bg-[#2F1E1A] rounded-3xl p-5 border border-[#8B421A]/20 dark:border-[#E88462]/25 pastel-soft-shadow">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[#7A3514] dark:text-[#FFB394]" aria-hidden="true" />
              <h2 className="font-display text-base sm:text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
                {t(language, 'urgentReports')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('browse')}
              className="text-xs font-semibold text-[#7A3514] dark:text-[#FFB394] hover:underline cursor-pointer"
            >
              {t(language, 'viewAll')}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {urgentItems.map((item) => (
              <article
                key={item.id}
                className="bg-white/95 dark:bg-[#1E1B28] rounded-2xl p-3.5 border border-[#8B421A]/15 dark:border-[#F4EFE6]/10 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2]">
                      {t(language, 'urgentBadge')}
                    </span>
                    <span className="text-[11px] font-mono-tabular text-[#6E677B] dark:text-[#B6AFC2]">
                      {formatDate(item.created_at)}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-sm font-bold text-[#393444] dark:text-[#F4EFE6] line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#6E677B] dark:text-[#B6AFC2] flex items-center gap-1">
                    <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.location}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onViewDetails(item.id)}
                  className="w-full py-1.5 px-3 rounded-xl text-xs font-semibold bg-[#E9DDFB]/75 dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] hover:bg-[#E9DDFB] transition-colors cursor-pointer"
                >
                  {t(language, 'viewDetails')}
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Recently Added Items (4-6 cards with images) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
            {t(language, 'recentlyAdded')}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('browse')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#393444] dark:text-[#E9DDFB] hover:underline cursor-pointer"
          >
            <span>{t(language, 'browseItems')}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentlyAdded.map((item) => (
            <article
              key={item.id}
              className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow pastel-card-hover overflow-hidden flex flex-col"
            >
              <ItemImage
                src={photoMap.get(item.id)}
                alt={item.title}
                category={item.category}
                title={item.title}
                className="w-full h-40 object-cover"
              />
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          item.type === 'Found'
                            ? 'bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6]'
                            : 'bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2]'
                        }`}
                      >
                        {item.type}
                      </span>
                      {item.urgent && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB]">
                          {t(language, 'urgentBadge')}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-mono-tabular text-[#6E677B] dark:text-[#B6AFC2]">
                      {formatDate(item.created_at)}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-base font-bold text-[#393444] dark:text-[#F4EFE6] line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#6E677B] dark:text-[#B6AFC2] truncate">
                    {item.category} · {item.location}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onViewDetails(item.id)}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] hover:bg-[#dccbfa] dark:hover:bg-[#433763] transition-colors cursor-pointer"
                >
                  <span>{t(language, 'viewDetails')}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Personal Reports & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-6 bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-5 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow">
          <h2 className="font-display text-base font-bold text-[#393444] dark:text-[#F4EFE6]">
            Your Reported Items
          </h2>
          {myReportedItems.length === 0 ? (
            <p className="mt-3 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
              You haven&apos;t reported any lost or found items yet.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {myReportedItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#393444] dark:text-[#F4EFE6] truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                      {item.type} · {item.location} · {item.status}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onViewDetails(item.id)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] shrink-0 cursor-pointer"
                  >
                    {t(language, 'viewDetails')}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-6 bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-5 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#393444] dark:text-[#E9DDFB]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[#393444] dark:text-[#F4EFE6]">
              {t(language, 'recentActivity')}
            </h2>
          </div>

          {notifications.length === 0 ? (
            <p className="mt-3 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
              {t(language, 'noNotifications')}
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {notifications.slice(0, 4).map((n) => (
                <div
                  key={n.id}
                  className="p-3 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10"
                >
                  <p className="text-xs font-semibold text-[#393444] dark:text-[#F4EFE6]">
                    {n.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6E677B] dark:text-[#B6AFC2]">
                    {n.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
