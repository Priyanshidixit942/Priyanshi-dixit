import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  Eye,
  Lock,
  MapPin,
  PackageCheck,
  Send,
  ShieldAlert,
  ShieldCheck,
  Tag,
  TicketCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type { BlockStudentTarget } from '../components/BlockStudentModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ItemImage } from '../components/ItemImage';
import type {
  AppPage,
  BlockedUserRecord,
  ClaimStatus,
  ItemClaim,
  ItemPhoto,
  ItemSighting,
  LanguageCode,
  LostFoundItem,
  UserAccount,
} from '../types';
import { exportClaimsToCsv } from '../utils/csvExport';
import { t } from '../utils/i18n';
import { findBlockedRecord } from '../utils/storage';

interface MyClaimsPageProps {
  currentUser: UserAccount;
  items: LostFoundItem[];
  photos: ItemPhoto[];
  claims: ItemClaim[];
  sightings: ItemSighting[];
  users: UserAccount[];
  blockedUsers: BlockedUserRecord[];
  language: LanguageCode;
  onApproveClaim: (claimId: string) => void;
  onRejectClaim: (claimId: string) => void;
  onVerifySightingMatch: (
    sightingId: string,
    dropoffInstructions: string,
    pickupInstructions: string
  ) => { ok: boolean; error?: string };
  onDismissSighting: (sightingId: string) => void;
  onResolveLostHandover: (itemId: string) => void;
  onConfirmReturn: (itemId: string) => void;
  onRequestBlockStudent: (target: BlockStudentTarget) => void;
  onViewItemDetails: (itemId: string) => void;
  onNavigate: (page: AppPage) => void;
}

export function MyClaimsPage({
  currentUser,
  items,
  photos,
  claims,
  sightings,
  users,
  blockedUsers,
  language,
  onApproveClaim,
  onRejectClaim,
  onVerifySightingMatch,
  onDismissSighting,
  onResolveLostHandover,
  onConfirmReturn,
  onRequestBlockStudent,
  onViewItemDetails,
  onNavigate,
}: MyClaimsPageProps) {
  const [authorityFilter, setAuthorityFilter] = useState<
    'pending' | 'sightings' | 'reviewed' | 'reports'
  >('pending');
  const [confirmAction, setConfirmAction] = useState<{
    claimId: string;
    itemTitle: string;
    action: 'approve' | 'reject';
  } | null>(null);

  // Per-sighting dual instruction form drafts for Authority
  const [dropoffDrafts, setDropoffDrafts] = useState<Record<string, string>>({});
  const [pickupDrafts, setPickupDrafts] = useState<Record<string, string>>({});
  const [sightingFormErrors, setSightingFormErrors] = useState<
    Record<string, string>
  >({});

  const itemMap = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const photoMap = useMemo(
    () => new Map(photos.map((p) => [p.item_id, p.storage_path])),
    [photos]
  );
  const userMap = useMemo(() => new Map(users.map((u) => [u.id, u])), [users]);

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return iso;
    }
  };

  const renderStatusBadge = (status: ClaimStatus) => {
    if (status === 'Pending') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#FEF3C7] dark:bg-[#3B3014] text-[#854D0E] dark:text-[#FCD34D] border border-[#F59E0B]/30">
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t(language, 'pending')}</span>
        </span>
      );
    }
    if (status === 'Approved') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6] border border-[#1F5E38]/25">
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t(language, 'approved')}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#F9E1EB] dark:bg-[#3A2230] text-[#7D1E3F] dark:text-[#F8B6CB] border border-[#8A2346]/25">
        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{t(language, 'rejected')}</span>
      </span>
    );
  };

  if (currentUser.role === 'student') {
    const myClaims = claims
      .filter((c) => c.claimant_id === currentUser.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));

    // Verified sightings where this student is the OWNER of the Lost item (receives pickup_instructions)
    const myOwnerVerifiedSightings = sightings
      .filter((s) => {
        if (s.status !== 'Verified') return false;
        const lostItem = itemMap.get(s.lost_item_id);
        return Boolean(lostItem && lostItem.reporter_id === currentUser.id);
      })
      .sort((a, b) =>
        (b.verified_at || b.created_at).localeCompare(
          a.verified_at || a.created_at
        )
      );

    // Sightings submitted BY this student as SPOTTER/FINDER (receives dropoff_instructions when Verified)
    const mySubmittedSightings = sightings
      .filter((s) => s.spotter_id === currentUser.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));

    const hasAnyUpdate =
      myClaims.length > 0 ||
      myOwnerVerifiedSightings.length > 0 ||
      mySubmittedSightings.length > 0;

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <section className="pastel-hero-gradient rounded-3xl p-6 sm:p-8 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#6E677B] dark:text-[#B6AFC2]">
              Student Recovery Updates · {currentUser.name}
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
              My Claims &amp; Updates
            </h1>
            <p className="mt-1.5 text-sm text-[#393444]/80 dark:text-[#F4EFE6]/80">
              Track Found item verification passes as well as Help-Desk drop-off
              and pickup instructions for Lost item sightings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('browse')}
            className="px-4 py-2.5 rounded-2xl text-xs font-semibold bg-[#393444] dark:bg-[#E9DDFB] text-[#FFF9EF] dark:text-[#1E1B28] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(language, 'browseItems')}
          </button>
        </section>

        {!hasAnyUpdate ? (
          <section className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-10 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E9DDFB] dark:bg-[#352C50] flex items-center justify-center mb-4">
              <ClipboardList className="w-6 h-6 text-[#393444] dark:text-[#F4EFE6]" aria-hidden="true" />
            </div>
            <h2 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
              No claims or handover updates yet
            </h2>
            <p className="mt-1.5 text-sm text-[#6E677B] dark:text-[#B6AFC2] max-w-md mx-auto">
              Submit Private Proof on Found items or report sightings on Lost items
              from Browse Items. Verified handover instructions will appear here.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('browse')}
              className="mt-5 px-5 py-2.5 rounded-2xl text-sm font-semibold bg-[#393444] dark:bg-[#E9DDFB] text-[#FFF9EF] dark:text-[#1E1B28] cursor-pointer"
            >
              {t(language, 'browseItems')}
            </button>
          </section>
        ) : (
          <>
            {/* Verified Lost Item Handover Notifications (Owner Pickup & Spotter Drop-off) */}
            {(myOwnerVerifiedSightings.length > 0 ||
              mySubmittedSightings.length > 0) && (
              <section
                className="space-y-4"
                aria-label="Lost item sighting and handover updates"
              >
                <h2 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
                  Lost Item Sightings &amp; Help-Desk Handover Schedule
                </h2>

                {/* Owner Pickup Notification Cards */}
                {myOwnerVerifiedSightings.map((sighting) => {
                  const lostItem = itemMap.get(sighting.lost_item_id);
                  const photoUrl = lostItem ? photoMap.get(lostItem.id) : undefined;
                  return (
                    <article
                      key={`owner_${sighting.id}`}
                      className="rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-[#DDF3E4]/90 via-[#FFF9EF] to-[#E9DDFB]/75 dark:from-[#1A3327] dark:via-[#221E2F] dark:to-[#2B2440] border border-[#1F5E38]/25 dark:border-[#9BE3B6]/25 pastel-soft-shadow space-y-3.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0">
                          {lostItem && (
                            <div className="w-14 h-14 rounded-2xl overflow-hidden border border-[#1F5E38]/20 shrink-0">
                              <ItemImage
                                src={photoUrl}
                                alt={lostItem.title}
                                category={lostItem.category}
                                title={lostItem.title}
                                className="w-14 h-14 object-cover"
                              />
                            </div>
                          )}
                          <div className="min-w-0">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-[#1F5E38] text-white">
                              <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                              <span>Lost Item Located · Pickup Scheduled</span>
                            </span>
                            <h3 className="mt-1 font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6] truncate">
                              {lostItem?.title || 'Your Reported Lost Item'}
                            </h3>
                            <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                              Status:{' '}
                              <strong className="text-[#174A2B] dark:text-[#9BE3B6]">
                                {lostItem?.status || 'Matched / Handover Scheduled'}
                              </strong>
                            </p>
                          </div>
                        </div>

                        {lostItem && (
                          <button
                            type="button"
                            onClick={() => onViewItemDetails(lostItem.id)}
                            className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/90 dark:bg-[#252132] text-[#393444] dark:text-[#F4EFE6] border border-[#393444]/15 shrink-0 cursor-pointer"
                          >
                            {t(language, 'viewDetails')}
                          </button>
                        )}
                      </div>

                      <div className="p-4 rounded-2xl bg-white/90 dark:bg-[#1E1B28] border border-[#1F5E38]/20 space-y-1.5">
                        <p className="text-xs font-bold text-[#174A2B] dark:text-[#9BE3B6]">
                          Official Pickup Instructions from Campus Help-Desk
                        </p>
                        <p className="text-sm text-[#393444] dark:text-[#F4EFE6] leading-relaxed">
                          {sighting.pickup_instructions}
                        </p>
                      </div>

                      <p className="text-[11px] text-[#6E677B] dark:text-[#B6AFC2] inline-flex items-center gap-1.5">
                        <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>
                          Privacy Protected: The finder&apos;s identity and contact
                          details are hidden. Handover takes place strictly at
                          Campus Help-Desk.
                        </span>
                      </p>
                    </article>
                  );
                })}

                {/* Spotter Drop-off Notification Cards */}
                {mySubmittedSightings.map((sighting) => {
                  const lostItem = itemMap.get(sighting.lost_item_id);
                  const photoUrl = lostItem ? photoMap.get(lostItem.id) : undefined;
                  const isVerified = sighting.status === 'Verified';
                  const isDismissed = sighting.status === 'Dismissed';

                  return (
                    <article
                      key={`spotter_${sighting.id}`}
                      className={`rounded-3xl p-5 sm:p-6 border pastel-soft-shadow space-y-3.5 ${
                        isVerified
                          ? 'bg-gradient-to-r from-[#E9DDFB]/85 via-[#FFF9EF] to-[#FFE3D5]/75 dark:from-[#2B2440] dark:via-[#221E2F] dark:to-[#38231D] border-[#393444]/20 dark:border-[#E9DDFB]/25'
                          : 'bg-white/95 dark:bg-[#1E1B28] border-[#393444]/10 dark:border-[#F4EFE6]/10'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0">
                          {lostItem && (
                            <div className="w-14 h-14 rounded-2xl overflow-hidden border border-[#393444]/10 shrink-0">
                              <ItemImage
                                src={photoUrl}
                                alt={lostItem.title}
                                category={lostItem.category}
                                title={lostItem.title}
                                className="w-14 h-14 object-cover"
                              />
                            </div>
                          )}
                          <div className="min-w-0">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${
                                isVerified
                                  ? 'bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6]'
                                  : isDismissed
                                  ? 'bg-[#F9E1EB] dark:bg-[#3A2230] text-[#7D1E3F] dark:text-[#F8B6CB]'
                                  : 'bg-[#FEF3C7] dark:bg-[#3B3014] text-[#854D0E] dark:text-[#FCD34D]'
                              }`}
                            >
                              <Eye className="w-3 h-3" aria-hidden="true" />
                              <span>
                                {isVerified
                                  ? 'Sighting Verified · Drop-Off Scheduled'
                                  : isDismissed
                                  ? 'Sighting Dismissed'
                                  : 'Sighting Pending Help-Desk Review'}
                              </span>
                            </span>
                            <h3 className="mt-1 font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6] truncate">
                              {lostItem?.title || 'Reported Lost Item'}
                            </h3>
                            <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                              Your report: {sighting.sighting_type} · Spotted at{' '}
                              {sighting.location_spotted}
                            </p>
                          </div>
                        </div>

                        {lostItem && (
                          <button
                            type="button"
                            onClick={() => onViewItemDetails(lostItem.id)}
                            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] shrink-0 cursor-pointer"
                          >
                            {t(language, 'viewDetails')}
                          </button>
                        )}
                      </div>

                      {isVerified ? (
                        <div className="p-4 rounded-2xl bg-white/90 dark:bg-[#1E1B28] border border-[#393444]/15 space-y-1.5">
                          <p className="text-xs font-bold text-[#393444] dark:text-[#E9DDFB]">
                            Official Drop-off Instructions from Campus Help-Desk
                          </p>
                          <p className="text-sm text-[#393444] dark:text-[#F4EFE6] leading-relaxed">
                            {sighting.dropoff_instructions}
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                          Note submitted: &ldquo;{sighting.note}&rdquo; · Submitted{' '}
                          {formatDate(sighting.created_at)}
                        </p>
                      )}

                      <p className="text-[11px] text-[#6E677B] dark:text-[#B6AFC2] inline-flex items-center gap-1.5">
                        <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>
                          Privacy Protected: The owner&apos;s identity and contact
                          details remain hidden.
                        </span>
                      </p>
                    </article>
                  );
                })}
              </section>
            )}

            {/* Existing Found Item Claims + Digital Pickup Pass */}
            {myClaims.length > 0 && (
              <section className="space-y-4" aria-label="Submitted Found item claims list">
                <h2 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
                  Found Item Ownership Claims ({myClaims.length})
                </h2>

                {myClaims.map((claim) => {
                  const item = itemMap.get(claim.item_id);
                  const photoUrl = item ? photoMap.get(item.id) : undefined;
                  const fallbackDigits = String(
                    (Math.abs(
                      claim.id
                        .split('')
                        .reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7)
                    ) %
                      900000) +
                      100000
                  );
                  const displayPickupCode =
                    claim.pickup_code || `#GLA-${fallbackDigits}`;

                  return (
                    <article
                      key={claim.id}
                      className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-5 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                          {item && (
                            <div className="w-16 h-16 rounded-2xl overflow-hidden border border-[#393444]/10 shrink-0">
                              <ItemImage
                                src={photoUrl}
                                alt={item.title}
                                category={item.category}
                                title={item.title}
                                className="w-16 h-16 object-cover"
                              />
                            </div>
                          )}
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h3 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
                                {item ? item.title : 'Reported Campus Item'}
                              </h3>
                              {renderStatusBadge(claim.status)}
                            </div>

                            {item && (
                              <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                                {item.category} · {item.location} · Item status:{' '}
                                <span className="font-medium text-[#393444] dark:text-[#F4EFE6]">
                                  {claim.status === 'Approved' &&
                                  item.status !== 'Resolved'
                                    ? 'Approved — Ready for Help-Desk Handover'
                                    : item.status}
                                </span>
                              </p>
                            )}

                            <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2] font-mono-tabular inline-flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Submitted on {formatDate(claim.created_at)}</span>
                            </p>
                          </div>
                        </div>

                        {item && (
                          <button
                            type="button"
                            onClick={() => onViewItemDetails(item.id)}
                            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] whitespace-nowrap cursor-pointer shrink-0"
                          >
                            {t(language, 'viewDetails')}
                          </button>
                        )}
                      </div>

                      {claim.status === 'Approved' && (
                        <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-[#DDF3E4]/85 via-[#FFF9EF] to-[#E9DDFB]/75 dark:from-[#1A3327] dark:via-[#221E2F] dark:to-[#2B2440] border border-[#1F5E38]/25 dark:border-[#9BE3B6]/25 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-xl bg-[#1F5E38] text-white flex items-center justify-center shrink-0">
                                <TicketCheck className="w-4 h-4" aria-hidden="true" />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-[#174A2B] dark:text-[#9BE3B6]">
                                  Verified Digital Pickup Pass
                                </p>
                                <p className="text-[11px] text-[#6E677B] dark:text-[#B6AFC2]">
                                  {item?.college || currentUser.college}
                                </p>
                              </div>
                            </div>

                            <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#14121B] border border-[#1F5E38]/25 dark:border-[#9BE3B6]/30 text-right">
                              <p className="text-[10px] uppercase tracking-wider font-semibold text-[#6E677B] dark:text-[#B6AFC2]">
                                6-Digit Pickup Code
                              </p>
                              <p className="font-mono-tabular text-base sm:text-lg font-extrabold text-[#174A2B] dark:text-[#9BE3B6]">
                                {displayPickupCode}
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs bg-white/70 dark:bg-black/20 rounded-xl p-3 border border-[#393444]/10 dark:border-[#F4EFE6]/10">
                            <div>
                              <span className="text-[#6E677B] dark:text-[#B6AFC2]">
                                Item:
                              </span>{' '}
                              <strong className="text-[#393444] dark:text-[#F4EFE6]">
                                {item?.title || 'Verified Item'}
                              </strong>
                            </div>
                            <div>
                              <span className="text-[#6E677B] dark:text-[#B6AFC2]">
                                Category:
                              </span>{' '}
                              <strong className="text-[#393444] dark:text-[#F4EFE6]">
                                {item?.category || 'Campus Item'}
                              </strong>
                            </div>
                            <div>
                              <span className="text-[#6E677B] dark:text-[#B6AFC2]">
                                Location Found:
                              </span>{' '}
                              <strong className="text-[#393444] dark:text-[#F4EFE6]">
                                {item?.location || 'Campus'}
                              </strong>
                            </div>
                          </div>

                          <p className="text-xs text-[#393444]/90 dark:text-[#F4EFE6]/90 leading-relaxed">
                            <strong>Pickup Instructions:</strong> Please visit the{' '}
                            <strong>Campus Help-Desk</strong> with your{' '}
                            <strong>College ID Card</strong> and show pickup code{' '}
                            <span className="font-mono-tabular font-bold">
                              {displayPickupCode}
                            </span>{' '}
                            to collect your item.
                          </p>
                        </div>
                      )}
                    </article>
                  );
                })}
              </section>
            )}
          </>
        )}
      </div>
    );
  }

  // AUTHORITY VIEW
  const pendingClaims = claims
    .filter((c) => c.status === 'Pending')
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const reviewedClaims = claims
    .filter((c) => c.status !== 'Pending')
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const resolvedItemsCount = items.filter((i) => i.status === 'Resolved').length;

  const sortedSightings = [...sightings].sort((a, b) => {
    if (a.status === 'Pending' && b.status !== 'Pending') return -1;
    if (b.status === 'Pending' && a.status !== 'Pending') return 1;
    return b.created_at.localeCompare(a.created_at);
  });
  const pendingSightingsCount = sightings.filter(
    (s) => s.status === 'Pending'
  ).length;

  const recentActiveReports = items
    .filter(
      (i) => i.status === 'Active' || i.status === 'Matched / Handover Scheduled'
    )
    .sort((a, b) => b.created_at.localeCompare(a.created_at));

  const displayedClaims =
    authorityFilter === 'pending' ? pendingClaims : reviewedClaims;

  const handleSightingVerificationSubmit = (
    e: FormEvent,
    sightingId: string
  ) => {
    e.preventDefault();
    const dropoff = (dropoffDrafts[sightingId] || '').trim();
    const pickup = (pickupDrafts[sightingId] || '').trim();

    if (dropoff.length < 8) {
      setSightingFormErrors((prev) => ({
        ...prev,
        [sightingId]:
          'Please enter drop-off instructions (location & time) for the student who spotted/found the item.',
      }));
      return;
    }
    if (pickup.length < 8) {
      setSightingFormErrors((prev) => ({
        ...prev,
        [sightingId]:
          'Please enter pickup instructions (location & time) for the student who lost the item.',
      }));
      return;
    }

    const res = onVerifySightingMatch(sightingId, dropoff, pickup);
    if (!res.ok) {
      setSightingFormErrors((prev) => ({
        ...prev,
        [sightingId]: res.error || 'Could not verify sighting match.',
      }));
      return;
    }

    setSightingFormErrors((prev) => ({ ...prev, [sightingId]: '' }));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <section className="authority-hero-gradient rounded-3xl p-6 sm:p-8 border border-[#1F5E38]/15 dark:border-[#9BE3B6]/20 pastel-soft-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#174A2B] dark:text-[#9BE3B6] bg-white/85 dark:bg-[#1E2F26] px-3 py-1 rounded-lg border border-[#1F5E38]/20">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Help-Desk Verification Workbench</span>
          </div>
          <h1 className="mt-2.5 font-display text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            Claims &amp; Lost Sightings Queue
          </h1>
          <p className="mt-1.5 text-sm text-[#393444]/80 dark:text-[#F4EFE6]/80 max-w-2xl">
            Verify Found item Private Proof claims, coordinate Lost item
            sightings with dual handover instructions, and moderate policy
            violations.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0">
          <div className="bg-white/90 dark:bg-[#22342A] rounded-2xl px-4 py-3 border border-[#1F5E38]/15 text-center">
            <p className="font-mono-tabular text-xl font-bold text-[#7A3514] dark:text-[#FFD6C2]">
              {pendingClaims.length}
            </p>
            <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
              Found Claims
            </p>
          </div>
          <div className="bg-white/90 dark:bg-[#22342A] rounded-2xl px-4 py-3 border border-[#1F5E38]/15 text-center">
            <p className="font-mono-tabular text-xl font-bold text-[#5B3E96] dark:text-[#D5C3FA]">
              {pendingSightingsCount}
            </p>
            <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
              Sightings
            </p>
          </div>
          <div className="bg-white/90 dark:bg-[#22342A] rounded-2xl px-4 py-3 border border-[#1F5E38]/15 text-center">
            <p className="font-mono-tabular text-xl font-bold text-[#174A2B] dark:text-[#9BE3B6]">
              {resolvedItemsCount}
            </p>
            <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
              {t(language, 'resolved')}
            </p>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Help-Desk verification tabs"
          className="inline-flex flex-wrap p-1 rounded-2xl bg-[#F8FCF9] dark:bg-[#19241E] border border-[#1F5E38]/15 dark:border-[#9BE3B6]/20 pastel-soft-shadow"
        >
          <button
            type="button"
            role="tab"
            aria-selected={authorityFilter === 'pending'}
            onClick={() => setAuthorityFilter('pending')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              authorityFilter === 'pending'
                ? 'bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2]'
                : 'text-[#6E677B] dark:text-[#B6AFC2]'
            }`}
          >
            Found Item Claims ({pendingClaims.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={authorityFilter === 'sightings'}
            onClick={() => setAuthorityFilter('sightings')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              authorityFilter === 'sightings'
                ? 'bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6]'
                : 'text-[#6E677B] dark:text-[#B6AFC2]'
            }`}
          >
            Lost Item Sightings &amp; Matches ({pendingSightingsCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={authorityFilter === 'reviewed'}
            onClick={() => setAuthorityFilter('reviewed')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              authorityFilter === 'reviewed'
                ? 'bg-[#DDF3E4] dark:bg-[#224132] text-[#174A2B] dark:text-[#9BE3B6]'
                : 'text-[#6E677B] dark:text-[#B6AFC2]'
            }`}
          >
            Reviewed ({reviewedClaims.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={authorityFilter === 'reports'}
            onClick={() => setAuthorityFilter('reports')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              authorityFilter === 'reports'
                ? 'bg-[#DDF3E4] dark:bg-[#224132] text-[#174A2B] dark:text-[#9BE3B6]'
                : 'text-[#6E677B] dark:text-[#B6AFC2]'
            }`}
          >
            Active Reports ({recentActiveReports.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportClaimsToCsv(claims, items, users)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#22342A] text-[#174A2B] dark:text-[#E7F9EE] border border-[#1F5E38]/20 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t(language, 'exportClaimsCsv')}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('browse')}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6] cursor-pointer"
          >
            View Item Registry
          </button>
        </div>
      </div>

      {authorityFilter === 'sightings' ? (
        sortedSightings.length === 0 ? (
          <section className="bg-[#F8FCF9] dark:bg-[#19241E] rounded-3xl p-10 border border-[#1F5E38]/15 dark:border-[#9BE3B6]/20 pastel-soft-shadow text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E9DDFB] dark:bg-[#352C50] flex items-center justify-center mb-4">
              <Eye className="w-6 h-6 text-[#393444] dark:text-[#F4EFE6]" aria-hidden="true" />
            </div>
            <h2 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
              No Lost item sightings submitted yet
            </h2>
            <p className="mt-1.5 text-sm text-[#6E677B] dark:text-[#B6AFC2] max-w-md mx-auto">
              When a student clicks &ldquo;I Spotted / Found This Item&rdquo; on
              a Lost item, their Sighting report will pair here for verification.
            </p>
          </section>
        ) : (
          <section className="space-y-5" aria-label="Lost item sightings and matches">
            {sortedSightings.map((sighting) => {
              const lostItem = itemMap.get(sighting.lost_item_id);
              const photoUrl = lostItem ? photoMap.get(lostItem.id) : undefined;
              const owner = lostItem ? userMap.get(lostItem.reporter_id) : undefined;
              const spotter = userMap.get(sighting.spotter_id);
              const spotterName = spotter?.name || 'Registered Student';
              const spotterRoll = spotter?.identifier || sighting.spotter_id;
              const isSpotterBlocked = spotter
                ? Boolean(findBlockedRecord(spotter, blockedUsers))
                : Boolean(
                    findBlockedRecord(
                      {
                        id: sighting.spotter_id,
                        email: '',
                        identifier: sighting.spotter_id,
                        role: 'student',
                      },
                      blockedUsers
                    )
                  );

              return (
                <article
                  key={sighting.id}
                  className="bg-[#F8FCF9] dark:bg-[#19241E] rounded-3xl border border-[#1F5E38]/20 dark:border-[#9BE3B6]/20 pastel-soft-shadow overflow-hidden"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    {/* Left: Paired Lost Item */}
                    <div className="lg:col-span-4 bg-white/80 dark:bg-[#223028] p-5 border-b lg:border-b-0 lg:border-r border-[#1F5E38]/15 dark:border-[#9BE3B6]/15 flex flex-col justify-between gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2]">
                            Lost Item Report
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold ${
                              sighting.status === 'Verified'
                                ? 'bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6]'
                                : sighting.status === 'Dismissed'
                                ? 'bg-[#F9E1EB] dark:bg-[#3A2230] text-[#7D1E3F] dark:text-[#F8B6CB]'
                                : 'bg-[#FEF3C7] dark:bg-[#3B3014] text-[#854D0E] dark:text-[#FCD34D]'
                            }`}
                          >
                            {sighting.status}
                          </span>
                        </div>

                        {lostItem && (
                          <div className="rounded-2xl overflow-hidden border border-[#393444]/10">
                            <ItemImage
                              src={photoUrl}
                              alt={lostItem.title}
                              category={lostItem.category}
                              title={lostItem.title}
                              className="w-full h-36 object-cover"
                            />
                          </div>
                        )}

                        <div>
                          <h2 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
                            {lostItem?.title || 'Reported Lost Item'}
                          </h2>
                          {lostItem && (
                            <p className="mt-1 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                              {lostItem.category} · Lost at {lostItem.location} ·
                              Status: <strong>{lostItem.status}</strong>
                            </p>
                          )}
                          {owner && (
                            <p className="mt-1 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                              Owner (Lost it): <strong>{owner.name}</strong> (
                              {owner.identifier})
                            </p>
                          )}
                        </div>
                      </div>

                      {lostItem && (
                        <button
                          type="button"
                          onClick={() => onViewItemDetails(lostItem.id)}
                          className="w-full px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FFF9EF] dark:bg-[#19241E] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-[#393444] dark:text-[#F4EFE6] cursor-pointer"
                        >
                          Inspect Lost Item Details
                        </button>
                      )}
                    </div>

                    {/* Right: Sighting Report & Verify Match Form */}
                    <div className="lg:col-span-8 p-5 sm:p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#393444]/10 dark:border-[#F4EFE6]/10">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-bold text-[#393444] dark:text-[#F4EFE6]">
                              Spotter / Finder: {spotterName}
                            </p>
                            <span className="text-xs font-mono-tabular text-[#6E677B] dark:text-[#B6AFC2]">
                              ({spotterRoll})
                            </span>
                            {isSpotterBlocked && (
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB]">
                                Blocked
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2] mt-0.5">
                            Submitted {formatDate(sighting.created_at)}
                          </p>
                        </div>

                        {!isSpotterBlocked && (
                          <button
                            type="button"
                            onClick={() =>
                              onRequestBlockStudent({
                                userId: sighting.spotter_id,
                                name: spotterName,
                                identifier: spotterRoll,
                                email: spotter?.email || '',
                                contextLabel: 'Moderation from Lost Item Sighting',
                              })
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB] border border-[#8A2346]/20 cursor-pointer"
                          >
                            <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Report &amp; Block Student</span>
                          </button>
                        )}
                      </div>

                      <div className="p-4 rounded-2xl bg-white dark:bg-[#223028] border border-[#1F5E38]/15 space-y-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-md font-semibold bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#E9DDFB]">
                            {sighting.sighting_type}
                          </span>
                          <span className="text-[#6E677B] dark:text-[#B6AFC2]">
                            Location &amp; Time Spotted:{' '}
                            <strong className="text-[#393444] dark:text-[#F4EFE6]">
                              {sighting.location_spotted}
                            </strong>
                          </span>
                        </div>
                        <p className="text-sm text-[#393444] dark:text-[#F4EFE6] leading-relaxed">
                          {sighting.note}
                        </p>
                      </div>

                      {sighting.status === 'Pending' ? (
                        <form
                          onSubmit={(e) =>
                            handleSightingVerificationSubmit(e, sighting.id)
                          }
                          className="p-4 rounded-2xl bg-[#FFF9EF] dark:bg-[#223028] border border-[#1F5E38]/20 space-y-3"
                          noValidate
                        >
                          <h3 className="font-display text-sm font-bold text-[#174A2B] dark:text-[#9BE3B6]">
                            Verify Match &amp; Send Handover Instructions
                          </h3>

                          {sightingFormErrors[sighting.id] && (
                            <div
                              role="alert"
                              className="p-2.5 rounded-xl bg-[#F9E1EB] dark:bg-[#442331] text-xs text-[#7D1E3F] dark:text-[#F8B6CB] flex items-center gap-2"
                            >
                              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>{sightingFormErrors[sighting.id]}</span>
                            </div>
                          )}

                          <div>
                            <label
                              htmlFor={`dropoff-${sighting.id}`}
                              className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1"
                            >
                              For Student who FOUND / SPOTTED it (Drop-off
                              Instructions)
                            </label>
                            <textarea
                              id={`dropoff-${sighting.id}`}
                              rows={2}
                              value={dropoffDrafts[sighting.id] || ''}
                              onChange={(e) => {
                                setSightingFormErrors((prev) => ({
                                  ...prev,
                                  [sighting.id]: '',
                                }));
                                setDropoffDrafts((prev) => ({
                                  ...prev,
                                  [sighting.id]: e.target.value,
                                }));
                              }}
                              placeholder="Please submit the item at Main Help-Desk Counter 2 between 10:00 AM and 4:00 PM today"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#19241E] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-xs sm:text-sm text-[#393444] dark:text-[#F4EFE6]"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={`pickup-${sighting.id}`}
                              className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1"
                            >
                              For Student who LOST it (Pickup Instructions)
                            </label>
                            <textarea
                              id={`pickup-${sighting.id}`}
                              rows={2}
                              value={pickupDrafts[sighting.id] || ''}
                              onChange={(e) => {
                                setSightingFormErrors((prev) => ({
                                  ...prev,
                                  [sighting.id]: '',
                                }));
                                setPickupDrafts((prev) => ({
                                  ...prev,
                                  [sighting.id]: e.target.value,
                                }));
                              }}
                              placeholder="Your item has been located! Collect it from Main Help-Desk Counter 2 after 4:30 PM with your College ID"
                              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#19241E] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-xs sm:text-sm text-[#393444] dark:text-[#F4EFE6]"
                            />
                          </div>

                          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={() => onDismissSighting(sighting.id)}
                              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB] cursor-pointer"
                            >
                              Dismiss Sighting
                            </button>
                            <button
                              type="submit"
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#1F5E38] text-white hover:bg-[#174A2B] cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Verify &amp; Notify Both</span>
                            </button>
                          </div>
                        </form>
                      ) : sighting.status === 'Verified' ? (
                        <div className="p-4 rounded-2xl bg-[#DDF3E4]/65 dark:bg-[#1B3227] border border-[#1F5E38]/20 space-y-2.5 text-xs">
                          <p className="font-bold text-[#174A2B] dark:text-[#9BE3B6]">
                            Verified &amp; Both Students Notified
                          </p>
                          <p className="text-[#393444] dark:text-[#E7F9EE]">
                            <strong>Drop-off (Finder):</strong>{' '}
                            {sighting.dropoff_instructions}
                          </p>
                          <p className="text-[#393444] dark:text-[#E7F9EE]">
                            <strong>Pickup (Owner):</strong>{' '}
                            {sighting.pickup_instructions}
                          </p>
                          {lostItem && lostItem.status !== 'Resolved' && (
                            <div className="pt-1 flex justify-end">
                              <button
                                type="button"
                                onClick={() => onResolveLostHandover(lostItem.id)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#1F5E38] text-white hover:bg-[#174A2B] cursor-pointer"
                              >
                                <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Mark Handover Completed &amp; Resolved</span>
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-[#7D1E3F] dark:text-[#F8B6CB]">
                          This sighting was dismissed by the Help-Desk.
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )
      ) : authorityFilter === 'reports' ? (
        <section className="space-y-3" aria-label="Active lost and found reports">
          {recentActiveReports.map((item) => {
            const itemClaimCount = claims.filter((c) => c.item_id === item.id).length;
            return (
              <article
                key={item.id}
                className="bg-[#F8FCF9] dark:bg-[#19241E] rounded-3xl p-4 sm:p-5 border border-[#1F5E38]/20 dark:border-[#9BE3B6]/20 pastel-soft-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-14 h-14 rounded-2xl overflow-hidden border border-[#393444]/10 shrink-0">
                    <ItemImage
                      src={photoMap.get(item.id)}
                      alt={item.title}
                      category={item.category}
                      title={item.title}
                      className="w-14 h-14 object-cover"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          item.type === 'Found'
                            ? 'bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6]'
                            : 'bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2]'
                        }`}
                      >
                        {item.type}
                      </span>
                      <h2 className="font-display text-base font-bold text-[#393444] dark:text-[#F4EFE6] truncate">
                        {item.title}
                      </h2>
                      {item.urgent && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB]">
                          {t(language, 'urgentBadge')}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2] truncate">
                      {item.category} · {item.location} · {formatDate(item.created_at)} ·{' '}
                      {item.status} · {itemClaimCount} claim(s)
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onViewItemDetails(item.id)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6] shrink-0 cursor-pointer"
                >
                  {t(language, 'viewDetails')}
                </button>
              </article>
            );
          })}
        </section>
      ) : displayedClaims.length === 0 ? (
        <section className="bg-[#F8FCF9] dark:bg-[#19241E] rounded-3xl p-10 border border-[#1F5E38]/15 dark:border-[#9BE3B6]/20 pastel-soft-shadow text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#DDF3E4] dark:bg-[#1B3227] flex items-center justify-center mb-4">
            <ShieldCheck className="w-6 h-6 text-[#174A2B] dark:text-[#9BE3B6]" aria-hidden="true" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
            {authorityFilter === 'pending'
              ? 'No pending Found item claims awaiting verification'
              : 'No reviewed claims yet'}
          </h2>
          <p className="mt-1.5 text-sm text-[#6E677B] dark:text-[#B6AFC2] max-w-md mx-auto">
            {authorityFilter === 'pending'
              ? 'All student ownership claims have been reviewed.'
              : 'Approved and rejected claims will appear here.'}
          </p>
        </section>
      ) : (
        <section className="space-y-5" aria-label="Help-Desk verification cards">
          {displayedClaims.map((claim) => {
            const item = itemMap.get(claim.item_id);
            const photoUrl = item ? photoMap.get(item.id) : undefined;
            const claimant = userMap.get(claim.claimant_id);
            const claimantName = claimant?.name || 'Registered Student';
            const claimantRoll = claimant?.identifier || claim.claimant_id;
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
                className="bg-[#F8FCF9] dark:bg-[#19241E] rounded-3xl border border-[#1F5E38]/20 dark:border-[#9BE3B6]/20 pastel-soft-shadow overflow-hidden"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="lg:col-span-4 bg-white/80 dark:bg-[#223028] p-5 border-b lg:border-b-0 lg:border-r border-[#1F5E38]/15 dark:border-[#9BE3B6]/15 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#174A2B] dark:text-[#9BE3B6]">
                          Found Item Claim
                        </span>
                        {renderStatusBadge(claim.status)}
                      </div>

                      {item && (
                        <div className="rounded-2xl overflow-hidden border border-[#393444]/10">
                          <ItemImage
                            src={photoUrl}
                            alt={item.title}
                            category={item.category}
                            title={item.title}
                            className="w-full h-36 object-cover"
                          />
                        </div>
                      )}

                      <div>
                        <h2 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
                          {item ? item.title : 'Reported Item'}
                        </h2>
                        {item && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                            <span className="inline-flex items-center gap-1">
                              <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{item.category}</span>
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{item.location}</span>
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {item && (
                      <button
                        type="button"
                        onClick={() => onViewItemDetails(item.id)}
                        className="w-full px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FFF9EF] dark:bg-[#19241E] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-[#393444] dark:text-[#F4EFE6] cursor-pointer"
                      >
                        Inspect Full Item Record
                      </button>
                    )}
                  </div>

                  <div className="lg:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-5">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#393444]/10 dark:border-[#F4EFE6]/10">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#DDF3E4] dark:bg-[#1B3227] border border-[#1F5E38]/20 flex items-center justify-center shrink-0">
                            <UserCheck className="w-5 h-5 text-[#174A2B] dark:text-[#9BE3B6]" />
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-bold text-[#393444] dark:text-[#F4EFE6]">
                                {claimantName}
                              </p>
                              {isClaimantBlocked && (
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB]">
                                  Blocked
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2] font-mono-tabular">
                              Claimant ID: {claimantRoll}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs text-[#6E677B] dark:text-[#B6AFC2] font-mono-tabular">
                            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Submitted {formatDate(claim.created_at)}</span>
                          </span>
                          {!isClaimantBlocked && (
                            <button
                              type="button"
                              onClick={() =>
                                onRequestBlockStudent({
                                  userId: claim.claimant_id,
                                  name: claimantName,
                                  identifier: claimantRoll,
                                  email: claimant?.email || '',
                                  contextLabel: 'Moderation from Found Item Claim',
                                })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB] border border-[#8A2346]/20 cursor-pointer"
                            >
                              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Report &amp; Block Student</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-white dark:bg-[#223028] border border-[#1F5E38]/15 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#174A2B] dark:text-[#9BE3B6]">
                          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Private Proof (Help-Desk Verification Only)</span>
                        </div>
                        <p className="text-sm text-[#393444] dark:text-[#F4EFE6] leading-relaxed">
                          {claim.private_proof}
                        </p>
                      </div>
                    </div>

                    {claim.status === 'Pending' ? (
                      <div className="pt-3 border-t border-[#393444]/10 dark:border-[#F4EFE6]/10 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                          Verify ownership details before handing over the item.
                        </p>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                claimId: claim.id,
                                itemTitle: item?.title || 'this item',
                                action: 'reject',
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB] border border-[#8A2346]/20 cursor-pointer"
                          >
                            <XCircle className="w-4 h-4" aria-hidden="true" />
                            <span>Reject Claim</span>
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
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#1F5E38] text-white hover:bg-[#174A2B] cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            <span>Approve Claim</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="pt-3 border-t border-[#393444]/10 dark:border-[#F4EFE6]/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                        <span className="flex flex-wrap items-center gap-2">
                          <span>
                            Decision recorded:{' '}
                            <strong className="text-[#393444] dark:text-[#F4EFE6]">
                              {claim.status}
                            </strong>
                            {item && (
                              <>
                                {' · '}Item Status:{' '}
                                <strong className="text-[#393444] dark:text-[#F4EFE6]">
                                  {item.status}
                                </strong>
                              </>
                            )}
                          </span>
                          {claim.status === 'Approved' && claim.pickup_code && (
                            <span className="px-2 py-0.5 rounded-md font-mono-tabular font-bold bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6]">
                              Pass: {claim.pickup_code}
                            </span>
                          )}
                        </span>

                        {claim.status === 'Approved' &&
                          item &&
                          item.status !== 'Resolved' && (
                            <button
                              type="button"
                              onClick={() => onConfirmReturn(item.id)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#1F5E38] text-white hover:bg-[#174A2B] cursor-pointer"
                            >
                              <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{t(language, 'confirmReturn')}</span>
                            </button>
                          )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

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
            : `Rejecting this claim will notify the student as Rejected while keeping "${confirmAction?.itemTitle}" Active.`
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
