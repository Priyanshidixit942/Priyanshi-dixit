import { useState } from 'react';
import {
  Archive,
  ArrowRight,
  Bell,
  CheckCheck,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  Eye,
  Lock,
  MessageSquare,
  PackageCheck,
  PackageSearch,
  PlusCircle,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { BlockStudentTarget } from '../components/BlockStudentModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ItemImage } from '../components/ItemImage';
import type {
  AppNotification,
  AppPage,
  BlockedUserRecord,
  HelpDeskMessage,
  ItemClaim,
  ItemPhoto,
  ItemSighting,
  LanguageCode,
  LostFoundItem,
  MatchDecisionRecord,
  UserAccount,
} from '../types';
import { exportClaimsToCsv, exportItemsToCsv } from '../utils/csvExport';
import { t } from '../utils/i18n';
import { findAllStrongPendingMatches } from '../utils/smartMatchEngine';
import { findBlockedRecord } from '../utils/storage';

interface AuthorityDashboardPageProps {
  currentUser: UserAccount;
  items: LostFoundItem[];
  photos: ItemPhoto[];
  claims: ItemClaim[];
  sightings: ItemSighting[];
  messages: HelpDeskMessage[];
  users: UserAccount[];
  blockedUsers: BlockedUserRecord[];
  notifications: AppNotification[];
  matchDecisions: MatchDecisionRecord[];
  language: LanguageCode;
  onNavigate: (page: AppPage) => void;
  onViewDetails: (itemId: string) => void;
  onApproveClaim: (claimId: string) => void;
  onRejectClaim: (claimId: string) => void;
  onConfirmReturn: (itemId: string) => void;
  onConfirmMatch: (lostItemId: string, foundItemId: string, score: number) => void;
  onDismissMatch: (lostItemId: string, foundItemId: string, score: number) => void;
  onArchiveItem: (itemId: string) => void;
  onRequestBlockStudent: (target: BlockStudentTarget) => void;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
}

export function AuthorityDashboardPage({
  currentUser,
  items,
  photos,
  claims,
  sightings,
  messages,
  users,
  blockedUsers,
  notifications,
  matchDecisions,
  language,
  onNavigate,
  onViewDetails,
  onApproveClaim,
  onRejectClaim,
  onConfirmReturn,
  onConfirmMatch,
  onDismissMatch,
  onArchiveItem,
  onRequestBlockStudent,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
}: AuthorityDashboardPageProps) {
  const [confirmAction, setConfirmAction] = useState<{
    claimId: string;
    itemTitle: string;
    action: 'approve' | 'reject';
  } | null>(null);

  const itemMap = new Map(items.map((i) => [i.id, i]));
  const photoMap = new Map(photos.map((p) => [p.item_id, p.storage_path]));
  const userMap = new Map(users.map((u) => [u.id, u]));

  const totalLost = items.filter((i) => i.type === 'Lost' && i.status !== 'Archived').length;
  const totalFound = items.filter((i) => i.type === 'Found' && i.status !== 'Archived').length;
  const totalResolved = items.filter((i) => i.status === 'Resolved').length;
  const totalArchived = items.filter((i) => i.status === 'Archived').length;

  const pendingClaims = claims
    .filter((c) => c.status === 'Pending')
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const approvedClaims = claims.filter((c) => c.status === 'Approved');
  const awaitingHandover = approvedClaims.filter((c) => {
    const it = itemMap.get(c.item_id);
    return it && it.status !== 'Resolved';
  });
  const rejectedClaims = claims.filter((c) => c.status === 'Rejected');
  const recentDecisions = claims
    .filter((c) => c.status !== 'Pending')
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 4);

  const strongMatchPairs = findAllStrongPendingMatches(items, matchDecisions);

  const pendingSightingsCount = sightings.filter(
    (s) => s.status === 'Pending'
  ).length;
  const openMessagesCount = messages.filter((m) => m.status === 'Open').length;

  const newReports = items
    .filter((i) => i.status === 'Active')
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 5);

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
      {/* Authority Hero Header */}
      <section className="authority-hero-gradient rounded-3xl p-6 sm:p-7 border border-[#1F5E38]/15 dark:border-[#9BE3B6]/20 pastel-soft-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174A2B] dark:text-[#9BE3B6] bg-white/85 dark:bg-[#1E2F26] px-3 py-1 rounded-lg border border-[#1F5E38]/20">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Help-Desk Operations · {currentUser.college}</span>
          </div>
          <h1 className="mt-2.5 font-display text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            {t(language, 'welcomeBack')}, {currentUser.name}
          </h1>
          <p className="mt-1 text-sm text-[#393444]/80 dark:text-[#F4EFE6]/80 max-w-2xl">
            Verify Found item claims, match Lost item sightings, answer student
            Help-Desk messages, and export sanitized registry CSVs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('messages')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white/90 dark:bg-[#22342A] text-[#174A2B] dark:text-[#E7F9EE] border border-[#1F5E38]/20 hover:bg-white transition-colors cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Help-Desk Inbox{openMessagesCount > 0 ? ` (${openMessagesCount})` : ''}
            </span>
          </button>
          <button
            type="button"
            onClick={() => exportItemsToCsv(items)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white/90 dark:bg-[#22342A] text-[#174A2B] dark:text-[#E7F9EE] border border-[#1F5E38]/20 hover:bg-white transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t(language, 'exportItemsCsv')}</span>
          </button>
          <button
            type="button"
            onClick={() => exportClaimsToCsv(claims, items, users)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white/90 dark:bg-[#22342A] text-[#174A2B] dark:text-[#E7F9EE] border border-[#1F5E38]/20 hover:bg-white transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t(language, 'exportClaimsCsv')}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('collegemap')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white/90 dark:bg-[#22342A] text-[#174A2B] dark:text-[#E7F9EE] border border-[#1F5E38]/20 hover:bg-white transition-colors cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t(language, 'navCollegeMap')}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#1F5E38] text-white hover:bg-[#174A2B] transition-colors cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Log Desk Item</span>
          </button>
        </div>
      </section>

      {/* 4 Dynamic Stat Cards */}
      <section
        aria-label="Help-Desk summary statistics"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4"
      >
        <div className="rounded-3xl p-4 sm:p-5 bg-[#FFE3D5]/70 dark:bg-[#38231D] border border-[#8B421A]/15 dark:border-[#F4EFE6]/10 pastel-soft-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#7A3514] dark:text-[#FFD6C2]">
              {t(language, 'statTotalLost')}
            </span>
            <PackageSearch className="w-4 h-4 text-[#7A3514] dark:text-[#FFD6C2]" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            {totalLost}
          </p>
        </div>

        <div className="rounded-3xl p-4 sm:p-5 bg-[#DDF3E4]/85 dark:bg-[#1A3327] border border-[#1F5E38]/15 dark:border-[#9BE3B6]/15 pastel-soft-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#174A2B] dark:text-[#9BE3B6]">
              {t(language, 'statTotalFound')}
            </span>
            <Search className="w-4 h-4 text-[#174A2B] dark:text-[#9BE3B6]" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            {totalFound}
          </p>
        </div>

        <div className="rounded-3xl p-4 sm:p-5 bg-[#E9DDFB]/80 dark:bg-[#2B2440] border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#393444] dark:text-[#E9DDFB]">
              {t(language, 'statResolved')}
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#1F5E38] dark:text-[#9BE3B6]" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            {totalResolved}
          </p>
        </div>

        <div className="rounded-3xl p-4 sm:p-5 bg-[#FEF3C7]/85 dark:bg-[#3B3014] border border-[#F59E0B]/25 pastel-soft-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#854D0E] dark:text-[#FCD34D]">
              {t(language, 'statPendingClaims')}
            </span>
            <Clock className="w-4 h-4 text-[#854D0E] dark:text-[#FCD34D]" />
          </div>
          <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            {pendingClaims.length}
          </p>
        </div>
      </section>

      {/* Pending Lost Item Sightings Banner */}
      {pendingSightingsCount > 0 && (
        <section className="rounded-3xl p-5 bg-[#E9DDFB]/75 dark:bg-[#2B2440] border border-[#393444]/15 dark:border-[#E9DDFB]/20 pastel-soft-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white dark:bg-[#1E1B28] flex items-center justify-center shrink-0">
              <Eye className="w-5 h-5 text-[#5B3E96] dark:text-[#D5C3FA]" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#393444] dark:text-[#F4EFE6]">
                {pendingSightingsCount} Lost Item Sighting
                {pendingSightingsCount > 1 ? 's' : ''} Awaiting Handover Instructions
              </h2>
              <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2] mt-0.5">
                Students spotted or secured Lost items. Verify matches and send
                drop-off &amp; pickup instructions in Claims Queue.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('claims')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#393444] dark:bg-[#E9DDFB] text-[#FFF9EF] dark:text-[#1E1B28] shrink-0 cursor-pointer"
          >
            <span>Open Lost Item Sightings &amp; Matches</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* Pending Claims Verification Queue */}
      <section className="bg-[#F8FCF9] dark:bg-[#19241E] rounded-3xl p-5 sm:p-6 border border-[#1F5E38]/20 dark:border-[#9BE3B6]/20 pastel-soft-shadow space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
              Pending Claims Queue ({pendingClaims.length})
            </h2>
            <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
              Quick-verify confidential Private Proof directly from your dashboard
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('claims')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174A2B] dark:text-[#9BE3B6] hover:underline cursor-pointer"
          >
            <span>Open Full Claims Workbench</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {pendingClaims.length === 0 ? (
          <div className="p-6 rounded-2xl bg-white/80 dark:bg-[#223229] text-center text-sm text-[#6E677B] dark:text-[#B6AFC2]">
            All submitted claims have been reviewed.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingClaims.slice(0, 4).map((claim) => {
              const item = itemMap.get(claim.item_id);
              const claimant = userMap.get(claim.claimant_id);
              const isClaimantBlocked = claimant
                ? Boolean(findBlockedRecord(claimant, blockedUsers))
                : Boolean(
                    findBlockedRecord(
                      {
                        id: claim.claimant_id,
                        email: '',
                        identifier: claim.claimant_id,
                        role: 'student',
                      },
                      blockedUsers
                    )
                  );
              return (
                <article
                  key={claim.id}
                  className="bg-white dark:bg-[#212E27] rounded-2xl p-4 border border-[#1F5E38]/15 dark:border-[#9BE3B6]/15 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-3">
                      {item && (
                        <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-[#393444]/10">
                          <ItemImage
                            src={photoMap.get(item.id)}
                            alt={item.title}
                            category={item.category}
                            title={item.title}
                            className="w-12 h-12 object-cover"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-sm font-bold text-[#393444] dark:text-[#F4EFE6] truncate">
                          {item?.title || 'Reported Item'}
                        </h3>
                        <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2] truncate">
                          Claimant: {claimant?.name || 'Registered Student'} ({claimant?.identifier || claim.claimant_id})
                        </p>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#F8FCF9] dark:bg-[#17211B] border border-[#1F5E38]/15">
                      <p className="text-[11px] font-semibold text-[#174A2B] dark:text-[#9BE3B6] flex items-center gap-1">
                        <Lock className="w-3 h-3" aria-hidden="true" />
                        <span>Private Proof</span>
                      </p>
                      <p className="mt-1 text-xs text-[#393444] dark:text-[#F4EFE6] leading-relaxed">
                        {claim.private_proof}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#393444]/10 dark:border-[#F4EFE6]/10">
                    {!isClaimantBlocked ? (
                      <button
                        type="button"
                        onClick={() =>
                          onRequestBlockStudent({
                            userId: claim.claimant_id,
                            name: claimant?.name || 'Registered Student',
                            identifier: claimant?.identifier || claim.claimant_id,
                            email: claimant?.email || '',
                            contextLabel: 'Moderation from Dashboard Claim Queue',
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB] cursor-pointer"
                      >
                        <ShieldAlert className="w-3 h-3" aria-hidden="true" />
                        <span>Report &amp; Block</span>
                      </button>
                    ) : (
                      <span className="text-[11px] font-bold text-[#7D1E3F] dark:text-[#F8B6CB]">
                        Blocked
                      </span>
                    )}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            claimId: claim.id,
                            itemTitle: item?.title || 'this item',
                            action: 'reject',
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB] cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Reject</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            claimId: claim.id,
                            itemTitle: item?.title || 'this item',
                            action: 'approve',
                          })
                        }
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#1F5E38] text-white hover:bg-[#174A2B] cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Approve</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Approved Claims Awaiting Physical Handover */}
      {awaitingHandover.length > 0 && (
        <section className="bg-[#DDF3E4]/55 dark:bg-[#192A22] rounded-3xl p-5 border border-[#1F5E38]/25 dark:border-[#9BE3B6]/25 pastel-soft-shadow space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#174A2B] dark:text-[#9BE3B6] flex items-center gap-2">
              <PackageCheck className="w-4 h-4" aria-hidden="true" />
              <span>Awaiting Physical Handover ({awaitingHandover.length})</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {awaitingHandover.map((claim) => {
              const item = itemMap.get(claim.item_id);
              const claimant = userMap.get(claim.claimant_id);
              if (!item) return null;
              return (
                <div
                  key={claim.id}
                  className="p-3.5 rounded-2xl bg-white dark:bg-[#212E27] border border-[#1F5E38]/20 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#393444] dark:text-[#F4EFE6] truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2] truncate">
                      Approved for {claimant?.name || 'Registered Student'} · {item.location}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onConfirmReturn(item.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#1F5E38] text-white hover:bg-[#174A2B] cursor-pointer shrink-0"
                  >
                    <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t(language, 'confirmReturn')}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Strong Smart Match Alerts */}
      {strongMatchPairs.length > 0 && (
        <section className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-5 sm:p-6 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#6B4FA8] dark:text-[#D5C3FA]" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-[#393444] dark:text-[#F4EFE6]">
                Strong Smart Match Suggestions ({strongMatchPairs.length})
              </h2>
            </div>
            <span className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
              Confirm or dismiss suggested Lost ↔ Found pairs
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {strongMatchPairs.slice(0, 4).map((pair) => (
              <div
                key={`${pair.lostItem.id}_${pair.foundItem.id}`}
                className="p-4 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#6B4FA8] dark:text-[#D5C3FA]">
                    Potential Match
                  </span>
                  <span className="font-mono-tabular text-xs font-bold text-[#393444] dark:text-[#F4EFE6]">
                    {pair.score}% match
                  </span>
                </div>
                <div className="text-xs space-y-1">
                  <p className="font-semibold text-[#393444] dark:text-[#F4EFE6]">
                    Lost: {pair.lostItem.title} ({pair.lostItem.location})
                  </p>
                  <p className="font-semibold text-[#174A2B] dark:text-[#9BE3B6]">
                    Found: {pair.foundItem.title} ({pair.foundItem.location})
                  </p>
                  <p className="text-[11px] text-[#6E677B] dark:text-[#B6AFC2]">
                    {pair.reasons.join(' · ')}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#393444]/10 dark:border-[#F4EFE6]/10">
                  <button
                    type="button"
                    onClick={() => onViewDetails(pair.lostItem.id)}
                    className="text-xs font-semibold text-[#393444] dark:text-[#E9DDFB] hover:underline cursor-pointer"
                  >
                    Inspect Items
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onDismissMatch(
                          pair.lostItem.id,
                          pair.foundItem.id,
                          pair.score
                        )
                      }
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB] cursor-pointer"
                    >
                      Dismiss
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onConfirmMatch(
                          pair.lostItem.id,
                          pair.foundItem.id,
                          pair.score
                        )
                      }
                      className="px-3 py-1 rounded-lg text-xs font-semibold bg-[#1F5E38] text-white cursor-pointer"
                    >
                      Confirm Match
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Live Authority Notifications & Incoming Item Alerts */}
      <section className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-5 sm:p-6 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#174A2B] dark:text-[#9BE3B6]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[#393444] dark:text-[#F4EFE6]">
              {t(language, 'notifications')} &amp; Incoming Reports
            </h2>
            {notifications.filter((n) => !n.read).length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold font-mono-tabular bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2]">
                {notifications.filter((n) => !n.read).length} Unread
              </span>
            )}
          </div>

          {notifications.some((n) => !n.read) && (
            <button
              type="button"
              onClick={onMarkAllNotificationsRead}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#174A2B] dark:text-[#9BE3B6] hover:underline cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(language, 'markAllRead')}</span>
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
            {t(language, 'noNotifications')}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {notifications.slice(0, 6).map((notif) => (
              <button
                key={notif.id}
                type="button"
                onClick={() => {
                  if (!notif.read) onMarkNotificationRead(notif.id);
                  if (notif.item_id) {
                    onViewDetails(notif.item_id);
                  } else if (notif.claim_id) {
                    onNavigate('claims');
                  }
                }}
                className={`p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${
                  notif.read
                    ? 'bg-[#FFF9EF] dark:bg-[#252132] border-[#393444]/10 dark:border-[#F4EFE6]/10'
                    : 'bg-[#DDF3E4]/65 dark:bg-[#1E3529] border-[#1F5E38]/25 dark:border-[#9BE3B6]/30'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold text-[#393444] dark:text-[#F4EFE6]">
                    {notif.title}
                  </p>
                  {!notif.read && (
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full bg-[#1F5E38] dark:bg-[#9BE3B6] shrink-0 mt-1"
                    />
                  )}
                </div>
                <p className="mt-1 text-xs text-[#6E677B] dark:text-[#B6AFC2] leading-relaxed">
                  {notif.message}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Bottom 2-Column Grid: New Item Reports & Claim Decisions + Archive Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-5 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#393444] dark:text-[#F4EFE6]">
              New Item Reports &amp; Quick Archive
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('browse')}
              className="text-xs font-semibold text-[#174A2B] dark:text-[#9BE3B6] hover:underline cursor-pointer"
            >
              Manage Registry ({totalArchived} Archived)
            </button>
          </div>

          <div className="space-y-2.5">
            {newReports.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0">
                    <ItemImage
                      src={photoMap.get(item.id)}
                      alt={item.title}
                      category={item.category}
                      title={item.title}
                      className="w-11 h-11 object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-semibold text-[#393444] dark:text-[#F4EFE6] truncate">
                        {item.title}
                      </p>
                      {item.urgent && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2]">
                          {t(language, 'urgentBadge')}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2] truncate">
                      {item.type} · {item.category} · {item.location} · {formatDate(item.created_at)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onArchiveItem(item.id)}
                    title="Archive Item"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-[#E9DDFB]/75 dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t(language, 'archiveItem')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onViewDetails(item.id)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6] cursor-pointer"
                  >
                    {t(language, 'viewDetails')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-5 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-4">
          <h2 className="font-display text-base font-bold text-[#393444] dark:text-[#F4EFE6]">
            {t(language, 'claimStatusOverview')}
          </h2>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-2xl bg-[#FEF3C7]/75 dark:bg-[#3B3014] text-center">
              <p className="font-mono-tabular text-xl font-bold text-[#393444] dark:text-[#F4EFE6]">
                {pendingClaims.length}
              </p>
              <p className="text-[11px] font-medium text-[#854D0E] dark:text-[#FCD34D]">
                {t(language, 'pending')}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-[#DDF3E4]/80 dark:bg-[#1B3227] text-center">
              <p className="font-mono-tabular text-xl font-bold text-[#393444] dark:text-[#F4EFE6]">
                {approvedClaims.length}
              </p>
              <p className="text-[11px] font-medium text-[#174A2B] dark:text-[#9BE3B6]">
                {t(language, 'approved')}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-[#F9E1EB]/80 dark:bg-[#3A2230] text-center">
              <p className="font-mono-tabular text-xl font-bold text-[#393444] dark:text-[#F4EFE6]">
                {rejectedClaims.length}
              </p>
              <p className="text-[11px] font-medium text-[#7D1E3F] dark:text-[#F8B6CB]">
                {t(language, 'rejected')}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[#6E677B] dark:text-[#B6AFC2] mb-2">
              Recently Approved / Rejected Claims
            </h3>
            {recentDecisions.length === 0 ? (
              <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                No reviewed claims recorded yet.
              </p>
            ) : (
              <div className="space-y-2">
                {recentDecisions.map((claim) => {
                  const item = itemMap.get(claim.item_id);
                  return (
                    <div
                      key={claim.id}
                      className="p-2.5 rounded-xl bg-[#FFF9EF] dark:bg-[#252132] flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-medium text-[#393444] dark:text-[#F4EFE6] truncate">
                        {item?.title || 'Reported Item'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md font-semibold shrink-0 ${
                          claim.status === 'Approved'
                            ? 'bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6]'
                            : 'bg-[#F9E1EB] dark:bg-[#3A2230] text-[#7D1E3F] dark:text-[#F8B6CB]'
                        }`}
                      >
                        {claim.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      <ConfirmDialog
        isOpen={confirmAction !== null}
        variant={confirmAction?.action === 'approve' ? 'approve' : 'reject'}
        title={
          confirmAction?.action === 'approve'
            ? 'Approve Claim for Handover?'
            : 'Reject Claim?'
        }
        description={
          confirmAction?.action === 'approve'
            ? `Approving this claim verifies ownership for "${confirmAction.itemTitle}" and notifies the student. Confirm physical return once handed over.`
            : `Rejecting this claim will keep "${confirmAction?.itemTitle}" Active and notify the student.`
        }
        confirmLabel={
          confirmAction?.action === 'approve' ? 'Approve Claim' : 'Reject Claim'
        }
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          if (!confirmAction) return;
          if (confirmAction.action === 'approve') {
            onApproveClaim(confirmAction.claimId);
          } else {
            onRejectClaim(confirmAction.claimId);
          }
          setConfirmAction(null);
        }}
      />
    </div>
  );
}
