import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { ItemImage } from './ItemImage';
import type {
  ItemPhoto,
  LanguageCode,
  LostFoundItem,
  MatchCandidate,
  UserRole,
} from '../types';
import { t } from '../utils/i18n';

interface PossibleMatchesSectionProps {
  sourceItem: LostFoundItem;
  matches: MatchCandidate[];
  photos: ItemPhoto[];
  userRole: UserRole;
  language: LanguageCode;
  onViewSuggestedItem: (itemId: string) => void;
  onConfirmMatch: (lostItemId: string, foundItemId: string, score: number) => void;
  onDismissMatch: (lostItemId: string, foundItemId: string, score: number) => void;
}

export function PossibleMatchesSection({
  sourceItem,
  matches,
  photos,
  userRole,
  language,
  onViewSuggestedItem,
  onConfirmMatch,
  onDismissMatch,
}: PossibleMatchesSectionProps) {
  const photoMap = new Map(photos.map((p) => [p.item_id, p.storage_path]));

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
    <section
      aria-label={t(language, 'possibleMatches')}
      className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-6 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#393444]/10 dark:border-[#F4EFE6]/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles
              className="w-4 h-4 text-[#6B4FA8] dark:text-[#D5C3FA]"
              aria-hidden="true"
            />
            <h2 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
              {t(language, 'possibleMatches')} ({matches.length})
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
            Matched locally by title, category, colour, brand, description keywords,
            campus zone, and report date. Suggestions are not confirmed matches
            until verified by the Help-Desk.
          </p>
        </div>
      </div>

      {matches.length === 0 ? (
        <div className="p-5 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10 text-center">
          <p className="text-sm font-semibold text-[#393444] dark:text-[#F4EFE6]">
            No similar {sourceItem.type === 'Lost' ? 'Found' : 'Lost'} reports
            matched yet
          </p>
          <p className="mt-1 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
            As new campus reports arrive for {sourceItem.college || 'your campus'},
            matching candidates will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {matches.map((match) => {
            const candidate = match.matchedItem;
            const photoUrl = photoMap.get(candidate.id);
            const isConfirmed = match.decisionStatus === 'confirmed';

            return (
              <article
                key={candidate.id}
                className={`rounded-2xl p-4 border transition-colors flex flex-col justify-between gap-3 ${
                  isConfirmed
                    ? 'bg-[#DDF3E4]/45 dark:bg-[#1B3227]/65 border-[#1F5E38]/30 dark:border-[#9BE3B6]/30'
                    : 'bg-[#FFF9EF] dark:bg-[#252132] border-[#393444]/12 dark:border-[#F4EFE6]/12'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-[#393444]/10">
                    <ItemImage
                      src={photoUrl}
                      alt={candidate.title}
                      category={candidate.category}
                      title={candidate.title}
                      className="w-16 h-16 object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`text-xs font-semibold ${
                          isConfirmed
                            ? 'text-[#174A2B] dark:text-[#9BE3B6]'
                            : match.isStrongMatch
                            ? 'text-[#7A3514] dark:text-[#FFD6C2]'
                            : 'text-[#6B4FA8] dark:text-[#D5C3FA]'
                        }`}
                      >
                        {isConfirmed
                          ? 'Help-Desk Confirmed Match'
                          : match.isStrongMatch
                          ? 'Strong Suggested Match'
                          : 'Possible Suggestion'}
                      </span>
                      <span className="font-mono-tabular text-sm font-bold text-[#393444] dark:text-[#F4EFE6]">
                        {match.score}% match
                      </span>
                    </div>

                    <h3 className="font-display text-base font-bold text-[#393444] dark:text-[#F4EFE6] truncate">
                      {candidate.title}
                    </h3>

                    <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span>{candidate.type}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" aria-hidden="true" />
                        <span>{candidate.location}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {formatDate(candidate.created_at)}
                      </span>
                    </p>

                    <p className="text-[11px] text-[#393444]/80 dark:text-[#F4EFE6]/80 pt-0.5 leading-relaxed">
                      {match.reasons.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[#393444]/10 dark:border-[#F4EFE6]/10 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onViewSuggestedItem(candidate.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] hover:opacity-90 cursor-pointer"
                  >
                    <span>View Suggested Item</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  {userRole === 'authority' && match.decisionStatus === 'pending' && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onDismissMatch(
                            match.lostItemId,
                            match.foundItemId,
                            match.score
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB] cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Dismiss</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onConfirmMatch(
                            match.lostItemId,
                            match.foundItemId,
                            match.score
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#1F5E38] text-white hover:bg-[#174A2B] cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Confirm Match</span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
