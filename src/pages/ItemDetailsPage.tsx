import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Eye,
  Lock,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { ItemGpsLocationCard } from '../components/ItemGpsLocationCard';
import { ItemImage } from '../components/ItemImage';
import { ItemJourneyTracker } from '../components/ItemJourneyTracker';
import { PossibleMatchesSection } from '../components/PossibleMatchesSection';
import type {
  AppPage,
  ItemClaim,
  ItemPhoto,
  ItemSighting,
  LanguageCode,
  LostFoundItem,
  MatchDecisionRecord,
  SightingType,
  UserAccount,
} from '../types';
import { detectSensitivePrivacyInfo } from '../utils/aiMockHelper';
import { t } from '../utils/i18n';
import { findSmartMatchesForItem } from '../utils/smartMatchEngine';
import { BLOCKED_ACCOUNT_WARNING } from '../utils/storage';

interface ItemDetailsPageProps {
  item: LostFoundItem | null;
  allItems: LostFoundItem[];
  photos: ItemPhoto[];
  photo?: ItemPhoto;
  currentUser: UserAccount;
  isCurrentUserBlocked: boolean;
  existingClaimsForItem: ItemClaim[];
  existingSightingsForItem: ItemSighting[];
  matchDecisions: MatchDecisionRecord[];
  language: LanguageCode;
  onBackToBrowse: () => void;
  onNavigate: (page: AppPage) => void;
  onViewSuggestedItem: (itemId: string) => void;
  onSubmitClaim: (
    itemId: string,
    privateProof: string
  ) => { ok: boolean; error?: string };
  onSubmitSighting: (
    lostItemId: string,
    sightingType: SightingType,
    locationSpotted: string,
    note: string
  ) => { ok: boolean; error?: string };
  onConfirmMatch: (lostItemId: string, foundItemId: string, score: number) => void;
  onDismissMatch: (lostItemId: string, foundItemId: string, score: number) => void;
  onConfirmReturn: (itemId: string) => void;
  onArchiveItem: (itemId: string) => void;
  onRestoreItem: (itemId: string) => void;
}

export function ItemDetailsPage({
  item,
  allItems,
  photos,
  photo,
  currentUser,
  isCurrentUserBlocked,
  existingClaimsForItem,
  existingSightingsForItem,
  matchDecisions,
  language,
  onBackToBrowse,
  onNavigate,
  onViewSuggestedItem,
  onSubmitClaim,
  onSubmitSighting,
  onConfirmMatch,
  onDismissMatch,
  onConfirmReturn,
  onArchiveItem,
  onRestoreItem,
}: ItemDetailsPageProps) {
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [privateProof, setPrivateProof] = useState('');
  const [claimError, setClaimError] = useState('');
  const [claimSubmittedJustNow, setClaimSubmittedJustNow] = useState(false);

  const [showSightingForm, setShowSightingForm] = useState(false);
  const [sightingType, setSightingType] = useState<SightingType>(
    'Saw it at a location'
  );
  const [locationSpotted, setLocationSpotted] = useState('');
  const [sightingNote, setSightingNote] = useState('');
  const [sightingError, setSightingError] = useState('');
  const [sightingSubmittedJustNow, setSightingSubmittedJustNow] = useState(false);

  if (!item) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-8 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow text-center">
          <h1 className="font-display text-xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            No Item Selected
          </h1>
          <p className="mt-2 text-sm text-[#6E677B] dark:text-[#B6AFC2]">
            Choose an item from Browse Items to view its photograph, description,
            and recovery actions.
          </p>
          <button
            type="button"
            onClick={onBackToBrowse}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold bg-[#393444] dark:bg-[#E9DDFB] text-[#FFF9EF] dark:text-[#1E1B28] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Browse Items</span>
          </button>
        </div>
      </div>
    );
  }

  const isResolved = item.status === 'Resolved';
  const isArchived = item.status === 'Archived';
  const isMatchedHandover = item.status === 'Matched / Handover Scheduled';
  const isFound = item.type === 'Found';

  const myActiveOrApprovedClaim = existingClaimsForItem.find(
    (c) =>
      c.claimant_id === currentUser.id &&
      (c.status === 'Pending' || c.status === 'Approved')
  );

  const myExistingSighting = existingSightingsForItem.find(
    (s) =>
      s.spotter_id === currentUser.id &&
      (s.status === 'Pending' || s.status === 'Verified')
  );

  const claimPrivacyScan = detectSensitivePrivacyInfo(privateProof);
  const sightingPrivacyScan = detectSensitivePrivacyInfo(
    `${locationSpotted} ${sightingNote}`
  );

  const formattedDate = (() => {
    try {
      return new Date(item.created_at).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return item.created_at;
    }
  })();

  const handleClaimSubmit = (e: FormEvent) => {
    e.preventDefault();
    setClaimError('');

    if (isCurrentUserBlocked) {
      setClaimError(BLOCKED_ACCOUNT_WARNING);
      return;
    }

    if (!privateProof.trim()) {
      setClaimError(
        'Please enter Private Proof so the Help-Desk can verify your ownership.'
      );
      return;
    }
    if (privateProof.trim().length < 8) {
      setClaimError(
        'Please provide at least 8 characters describing a specific detail.'
      );
      return;
    }

    const res = onSubmitClaim(item.id, privateProof.trim());
    if (!res.ok) {
      setClaimError(res.error || 'Could not submit your claim.');
      return;
    }

    setPrivateProof('');
    setShowClaimForm(false);
    setClaimSubmittedJustNow(true);
  };

  const handleSightingSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSightingError('');

    if (isCurrentUserBlocked) {
      setSightingError(BLOCKED_ACCOUNT_WARNING);
      return;
    }

    if (!locationSpotted.trim()) {
      setSightingError(
        'Please enter the campus location and approximate time where you spotted/found this item.'
      );
      return;
    }
    if (sightingNote.trim().length < 5) {
      setSightingError(
        'Please enter a short note (at least 5 characters) without phone numbers or emails.'
      );
      return;
    }

    const res = onSubmitSighting(
      item.id,
      sightingType,
      locationSpotted.trim(),
      sightingNote.trim()
    );
    if (!res.ok) {
      setSightingError(res.error || 'Could not submit your sighting report.');
      return;
    }

    setLocationSpotted('');
    setSightingNote('');
    setShowSightingForm(false);
    setSightingSubmittedJustNow(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div>
        <button
          type="button"
          onClick={onBackToBrowse}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white/90 dark:bg-[#252132] text-[#393444] dark:text-[#F4EFE6] border border-[#393444]/15 dark:border-[#F4EFE6]/15 hover:bg-[#E9DDFB]/40 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Browse Items</span>
        </button>
      </div>

      <article className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 bg-[#FFF9EF] dark:bg-[#14121B] flex items-center justify-center border-b lg:border-b-0 lg:border-r border-[#393444]/10 dark:border-[#F4EFE6]/10">
            <ItemImage
              src={photo?.storage_path}
              alt={`${item.title} photograph`}
              category={item.category}
              title={item.title}
              className="w-full h-72 sm:h-96 lg:h-full lg:min-h-[420px] object-cover"
            />
          </div>

          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold border ${
                      isFound
                        ? 'bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6] border-[#1F5E38]/20'
                        : 'bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2] border-[#8B421A]/20'
                    }`}
                  >
                    {item.type}
                  </span>
                  {item.urgent && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB]">
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t(language, 'urgentBadge')}</span>
                    </span>
                  )}
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border ${
                    isResolved
                      ? 'bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6] border-[#1F5E38]/20'
                      : isMatchedHandover
                      ? 'bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#E9DDFB] border-[#393444]/20'
                      : isArchived
                      ? 'bg-[#F9E1EB] dark:bg-[#3A2230] text-[#7D1E3F] dark:text-[#F8B6CB] border-[#8A2346]/20'
                      : 'bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] border-[#393444]/15'
                  }`}
                >
                  {isResolved && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                  <span>Status: {item.status}</span>
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
                {item.title}
              </h1>

              {item.college && (
                <p className="text-xs font-medium text-[#6E677B] dark:text-[#B6AFC2]">
                  {item.college}
                  {item.city ? ` · ${item.city}` : ''}
                  {item.state ? `, ${item.state}` : ''}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="p-3 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10">
                  <div className="flex items-center gap-1.5 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                    <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Category</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#393444] dark:text-[#F4EFE6]">
                    {item.category}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10">
                  <div className="flex items-center gap-1.5 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Location</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#393444] dark:text-[#F4EFE6]">
                    {item.location}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10">
                  <div className="flex items-center gap-1.5 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Date Reported</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#393444] dark:text-[#F4EFE6] font-mono-tabular">
                    {formattedDate}
                  </p>
                </div>
              </div>

              {(item.color || item.brand) && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                  {item.color && (
                    <span>
                      Colour:{' '}
                      <strong className="text-[#393444] dark:text-[#F4EFE6]">
                        {item.color}
                      </strong>
                    </span>
                  )}
                  {item.brand && (
                    <span>
                      Brand:{' '}
                      <strong className="text-[#393444] dark:text-[#F4EFE6]">
                        {item.brand}
                      </strong>
                    </span>
                  )}
                </div>
              )}

              <div className="pt-2">
                <h2 className="text-xs font-semibold text-[#6E677B] dark:text-[#B6AFC2] mb-1.5">
                  Complete Description
                </h2>
                <p className="text-sm sm:text-base text-[#393444] dark:text-[#F4EFE6] leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#E9DDFB]/45 dark:bg-[#2B2440]/65 border border-[#393444]/10 dark:border-[#F4EFE6]/10 flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-[#393444] dark:text-[#E9DDFB] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs text-[#393444]/85 dark:text-[#F4EFE6]/85 leading-relaxed">
                  Reporter identity and contact details are hidden for privacy. All
                  claims, sightings, and handovers are coordinated solely by the
                  Campus Help-Desk.
                </p>
              </div>
            </div>

            {/* Action Area */}
            <div className="pt-4 border-t border-[#393444]/10 dark:border-[#F4EFE6]/10">
              {currentUser.role === 'authority' ? (
                <div className="p-4 rounded-2xl bg-[#DDF3E4]/65 dark:bg-[#1B3227] border border-[#1F5E38]/20 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-[#174A2B] dark:text-[#9BE3B6] shrink-0 mt-0.5" />
                    <div className="text-xs text-[#174A2B] dark:text-[#E7F9EE]">
                      <p className="font-semibold">Help-Desk Authority Controls</p>
                      <p className="mt-0.5">
                        Review pending claims or Lost item sightings in the
                        Help-Desk workbench.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isArchived ? (
                      <button
                        type="button"
                        onClick={() => onRestoreItem(item.id)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#252132] text-[#393444] dark:text-[#F4EFE6] cursor-pointer"
                      >
                        <ArchiveRestore className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t(language, 'restoreItem')}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onArchiveItem(item.id)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#252132] text-[#393444] dark:text-[#F4EFE6] cursor-pointer"
                      >
                        <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t(language, 'archiveItem')}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onNavigate('claims')}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#1F5E38] text-white cursor-pointer"
                    >
                      Open Claims &amp; Sightings Queue
                    </button>
                  </div>
                </div>
              ) : isResolved ? (
                <div className="p-4 rounded-2xl bg-[#DDF3E4]/65 dark:bg-[#1B3227] border border-[#1F5E38]/20 text-sm text-[#174A2B] dark:text-[#E7F9EE] flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>
                    This item has been marked <strong>Resolved</strong> after
                    Help-Desk verification and is closed for new submissions.
                  </span>
                </div>
              ) : isArchived ? (
                <div className="p-4 rounded-2xl bg-[#F9E1EB]/75 dark:bg-[#3A2230] border border-[#8A2346]/20 text-sm text-[#7D1E3F] dark:text-[#F8B6CB] flex items-center gap-2.5">
                  <Archive className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>
                    This item has been <strong>Archived</strong> and is closed for new
                    actions. Contact the Campus Help-Desk for assistance.
                  </span>
                </div>
              ) : isCurrentUserBlocked ? (
                <div
                  role="alert"
                  className="p-4 rounded-2xl bg-[#F9E1EB] dark:bg-[#442331] border border-[#8A2346]/25 text-xs sm:text-sm font-medium text-[#7D1E3F] dark:text-[#F8B6CB] flex items-start gap-2.5"
                >
                  <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{BLOCKED_ACCOUNT_WARNING}</span>
                </div>
              ) : isFound ? (
                /* FOUND ITEM WORKFLOW ONLY: "Claim This Item" with confidential Private Proof */
                myActiveOrApprovedClaim ? (
                  <div className="p-4 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#393444] dark:text-[#F4EFE6]">
                        {claimSubmittedJustNow
                          ? 'Your claim has been submitted!'
                          : 'You already have an active claim on this item'}
                      </p>
                      <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2] mt-0.5">
                        Current status:{' '}
                        <span className="font-semibold text-[#393444] dark:text-[#F4EFE6]">
                          {myActiveOrApprovedClaim.status}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('claims')}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] whitespace-nowrap cursor-pointer"
                    >
                      Track in My Claims &amp; Updates
                    </button>
                  </div>
                ) : !showClaimForm ? (
                  <button
                    type="button"
                    onClick={() => setShowClaimForm(true)}
                    className="w-full py-3.5 px-6 rounded-2xl text-sm font-semibold bg-[#393444] dark:bg-[#E9DDFB] text-[#FFF9EF] dark:text-[#1E1B28] hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Claim This Item
                  </button>
                ) : (
                  <form
                    onSubmit={handleClaimSubmit}
                    className="p-5 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 space-y-4"
                    noValidate
                  >
                    <div>
                      <h2 className="font-display text-base font-bold text-[#393444] dark:text-[#F4EFE6]">
                        Submit Ownership Verification
                      </h2>
                      <p className="mt-1 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                        Describe a private detail that helps the Help-Desk verify this
                        item belongs to you.
                      </p>
                    </div>

                    {claimError && (
                      <div
                        role="alert"
                        className="p-3 rounded-xl bg-[#F9E1EB] dark:bg-[#442331] border border-[#8A2346]/20 text-xs text-[#7D1E3F] dark:text-[#F8B6CB] flex items-center gap-2"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{claimError}</span>
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="private-proof-input"
                        className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
                      >
                        Private Proof
                      </label>
                      <textarea
                        id="private-proof-input"
                        rows={3}
                        value={privateProof}
                        onChange={(e) => {
                          setClaimError('');
                          setPrivateProof(e.target.value);
                        }}
                        placeholder="e.g., Sticker on back cover, initials inside lid, or specific contents..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#1E1B28] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6]"
                      />

                      {claimPrivacyScan.hasWarning && (
                        <div
                          role="alert"
                          className="mt-2 p-3 rounded-xl bg-[#FFE3D5] dark:bg-[#462A20] border border-[#8B421A]/20 text-xs text-[#7A3514] dark:text-[#FFD6C2] flex items-center gap-2"
                        >
                          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{claimPrivacyScan.warningMessage}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setShowClaimForm(false);
                          setClaimError('');
                        }}
                        className="px-4 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#1E1B28] text-[#393444] dark:text-[#F4EFE6] border border-[#393444]/15 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl text-xs font-semibold bg-[#393444] dark:bg-[#E9DDFB] text-[#FFF9EF] dark:text-[#1E1B28] cursor-pointer"
                      >
                        Submit Claim
                      </button>
                    </div>
                  </form>
                )
              ) : isMatchedHandover ? (
                <div className="p-4 rounded-2xl bg-[#DDF3E4]/75 dark:bg-[#1B3227] border border-[#1F5E38]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#174A2B] dark:text-[#9BE3B6]">
                      Matched / Handover Scheduled
                    </p>
                    <p className="text-xs text-[#393444]/85 dark:text-[#E7F9EE]/85 mt-0.5">
                      Campus Help-Desk has verified a sighting and sent private
                      handover instructions to both students.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('claims')}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#1F5E38] text-white whitespace-nowrap cursor-pointer"
                  >
                    Open My Claims &amp; Updates
                  </button>
                </div>
              ) : myExistingSighting ? (
                <div className="p-4 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#393444] dark:text-[#F4EFE6]">
                      {sightingSubmittedJustNow
                        ? 'Your sighting report has been submitted!'
                        : 'You already submitted a sighting report for this Lost item'}
                    </p>
                    <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2] mt-0.5">
                      Status:{' '}
                      <span className="font-semibold text-[#393444] dark:text-[#F4EFE6]">
                        {myExistingSighting.status}
                      </span>{' '}
                      · {myExistingSighting.sighting_type}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('claims')}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] whitespace-nowrap cursor-pointer"
                  >
                    Check Updates
                  </button>
                </div>
              ) : !showSightingForm ? (
                /* LOST ITEM WORKFLOW ONLY: "I Spotted / Found This Item" (Claim button completely removed) */
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setShowSightingForm(true)}
                    className="w-full py-3.5 px-6 rounded-2xl text-sm font-semibold bg-[#DDF3E4] dark:bg-[#1F5E38] text-[#174A2B] dark:text-white border border-[#1F5E38]/25 hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" aria-hidden="true" />
                    <span>I Spotted / Found This Item</span>
                  </button>
                  <p className="text-[11px] text-center text-[#6E677B] dark:text-[#B6AFC2]">
                    {item.reporter_id === currentUser.id
                      ? 'You reported this Lost item. If someone spots it, Help-Desk will post pickup instructions in My Claims & Updates.'
                      : 'Saw this misplaced item or keeping it safe? Send a private sighting report to the Campus Help-Desk.'}
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleSightingSubmit}
                  className="p-5 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#1F5E38]/20 dark:border-[#9BE3B6]/20 space-y-4"
                  noValidate
                >
                  <div>
                    <h2 className="font-display text-base font-bold text-[#393444] dark:text-[#F4EFE6]">
                      Submit Sighting / Found Report
                    </h2>
                    <p className="mt-1 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                      Your personal phone number and email stay hidden. Campus
                      Help-Desk will coordinate drop-off &amp; owner pickup.
                    </p>
                  </div>

                  {sightingError && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-[#F9E1EB] dark:bg-[#442331] border border-[#8A2346]/20 text-xs text-[#7D1E3F] dark:text-[#F8B6CB] flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{sightingError}</span>
                    </div>
                  )}

                  <div>
                    <span className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5">
                      Sighting Status
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {(
                        [
                          'Saw it at a location',
                          'Have it safely with me',
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSightingType(opt)}
                          className={`p-3 rounded-xl text-left text-xs font-semibold border transition-colors cursor-pointer ${
                            sightingType === opt
                              ? 'bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6] border-[#1F5E38]/35'
                              : 'bg-white dark:bg-[#1E1B28] text-[#393444] dark:text-[#F4EFE6] border-[#393444]/15 dark:border-[#F4EFE6]/15'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="sighting-location-input"
                      className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
                    >
                      Campus Location &amp; Time Spotted
                    </label>
                    <input
                      id="sighting-location-input"
                      type="text"
                      value={locationSpotted}
                      onChange={(e) => {
                        setSightingError('');
                        setLocationSpotted(e.target.value);
                      }}
                      placeholder="e.g., Central Library 2nd Floor Reading Desk at 2:30 PM"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#1E1B28] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="sighting-note-input"
                      className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
                    >
                      Short Note for Help-Desk (No Phone/Email)
                    </label>
                    <textarea
                      id="sighting-note-input"
                      rows={3}
                      value={sightingNote}
                      onChange={(e) => {
                        setSightingError('');
                        setSightingNote(e.target.value);
                      }}
                      placeholder="e.g., Kept on the front desk rack or I can drop it at Help-Desk Counter 2 after my 3 PM lab."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#1E1B28] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6]"
                    />

                    {sightingPrivacyScan.hasWarning && (
                      <div
                        role="alert"
                        className="mt-2 p-3 rounded-xl bg-[#FFE3D5] dark:bg-[#462A20] border border-[#8B421A]/20 text-xs text-[#7A3514] dark:text-[#FFD6C2] flex items-center gap-2"
                      >
                        <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{sightingPrivacyScan.warningMessage}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShowSightingForm(false);
                        setSightingError('');
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#1E1B28] text-[#393444] dark:text-[#F4EFE6] border border-[#393444]/15 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl text-xs font-semibold bg-[#1F5E38] text-white hover:bg-[#174A2B] cursor-pointer"
                    >
                      Submit Sighting Report
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </article>

      {/* Item Journey & Progress Tracker */}
      <ItemJourneyTracker
        item={item}
        claimsForItem={existingClaimsForItem}
        matchesForItem={findSmartMatchesForItem(item, allItems, matchDecisions)}
        userRole={currentUser.role}
        language={language}
        onConfirmReturn={onConfirmReturn}
      />

      {/* Smart Match Engine: Possible Matches */}
      <PossibleMatchesSection
        sourceItem={item}
        matches={findSmartMatchesForItem(item, allItems, matchDecisions)}
        photos={photos}
        userRole={currentUser.role}
        language={language}
        onViewSuggestedItem={onViewSuggestedItem}
        onConfirmMatch={onConfirmMatch}
        onDismissMatch={onDismissMatch}
      />

      {/* Real GPS & Campus Location Map */}
      <ItemGpsLocationCard item={item} language={language} />
    </div>
  );
}
