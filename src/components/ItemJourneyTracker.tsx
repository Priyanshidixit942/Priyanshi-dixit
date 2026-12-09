import {
  CheckCircle2,
  Circle,
  Clock,
  PackageCheck,
  XCircle,
} from 'lucide-react';
import type {
  ItemClaim,
  LanguageCode,
  LostFoundItem,
  MatchCandidate,
  UserRole,
} from '../types';
import { t } from '../utils/i18n';
import { buildItemJourneySteps, type JourneyStepView } from '../utils/itemJourney';

interface ItemJourneyTrackerProps {
  item: LostFoundItem;
  claimsForItem: ItemClaim[];
  matchesForItem: MatchCandidate[];
  userRole?: UserRole;
  language: LanguageCode;
  onConfirmReturn?: (itemId: string) => void;
  compact?: boolean;
}

export function ItemJourneyTracker({
  item,
  claimsForItem,
  matchesForItem,
  userRole,
  language,
  onConfirmReturn,
  compact = false,
}: ItemJourneyTrackerProps) {
  const steps = buildItemJourneySteps(item, claimsForItem, matchesForItem);
  const completedCount = steps.filter((s) => s.state === 'completed').length;
  const approvedClaim = claimsForItem.find((c) => c.status === 'Approved');
  const awaitingReturnConfirmation = Boolean(
    approvedClaim && item.status !== 'Resolved' && !item.handover_confirmed_at
  );

  const formatTimestamp = (iso?: string) => {
    if (!iso) return 'Pending';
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

  const renderIcon = (step: JourneyStepView) => {
    if (step.state === 'completed') {
      return (
        <div className="w-8 h-8 rounded-full bg-[#DDF3E4] dark:bg-[#1B3227] border border-[#1F5E38]/30 dark:border-[#9BE3B6]/35 flex items-center justify-center shrink-0">
          <CheckCircle2
            className="w-4 h-4 text-[#174A2B] dark:text-[#9BE3B6]"
            aria-hidden="true"
          />
        </div>
      );
    }
    if (step.state === 'rejected') {
      return (
        <div className="w-8 h-8 rounded-full bg-[#F9E1EB] dark:bg-[#492836] border border-[#8A2346]/30 flex items-center justify-center shrink-0">
          <XCircle
            className="w-4 h-4 text-[#7D1E3F] dark:text-[#F8B6CB]"
            aria-hidden="true"
          />
        </div>
      );
    }
    if (step.state === 'current') {
      return (
        <div className="w-8 h-8 rounded-full bg-[#FFE3D5] dark:bg-[#5E3223] border-2 border-[#8B421A] dark:border-[#FFB394] flex items-center justify-center shrink-0">
          <Clock
            className="w-4 h-4 text-[#7A3514] dark:text-[#FFD6C2]"
            aria-hidden="true"
          />
        </div>
      );
    }
    return (
      <div className="w-8 h-8 rounded-full bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/20 dark:border-[#F4EFE6]/20 flex items-center justify-center shrink-0">
        <Circle
          className="w-3.5 h-3.5 text-[#6E677B] dark:text-[#B6AFC2]"
          aria-hidden="true"
        />
      </div>
    );
  };

  return (
    <section
      aria-label={t(language, 'itemJourney')}
      className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-5 sm:p-6 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#393444]/10 dark:border-[#F4EFE6]/10 pb-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
            {t(language, 'itemJourney')}
          </h2>
          <p className="mt-0.5 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
            Stage-by-stage public lifecycle tracker ·{' '}
            <span className="font-mono-tabular font-semibold text-[#393444] dark:text-[#F4EFE6]">
              {completedCount}/8
            </span>{' '}
            stages completed
          </p>
        </div>

        {userRole === 'authority' &&
          awaitingReturnConfirmation &&
          onConfirmReturn && (
            <button
              type="button"
              onClick={() => onConfirmReturn(item.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#1F5E38] text-white hover:bg-[#174A2B] transition-colors cursor-pointer whitespace-nowrap"
            >
              <PackageCheck className="w-4 h-4" aria-hidden="true" />
              <span>{t(language, 'confirmReturn')}</span>
            </button>
          )}
      </div>

      {/* Desktop Horizontal Timeline */}
      {!compact && (
        <div className="hidden lg:grid lg:grid-cols-8 gap-2.5 items-start">
          {steps.map((step, index) => (
            <div key={step.id} className="relative flex flex-col">
              <div className="flex items-center gap-1.5">
                {renderIcon(step)}
                {index < steps.length - 1 && (
                  <div
                    aria-hidden="true"
                    className={`h-0.5 flex-1 rounded-full ${
                      step.state === 'completed'
                        ? 'bg-[#1F5E38]/40 dark:bg-[#9BE3B6]/45'
                        : 'bg-[#393444]/15 dark:bg-[#F4EFE6]/15'
                    }`}
                  />
                )}
              </div>

              <div className="mt-3 pr-1 space-y-1">
                <p className="font-mono-tabular text-[10px] font-semibold text-[#6E677B] dark:text-[#B6AFC2]">
                  Stage {step.stepNumber} · {formatTimestamp(step.timestamp)}
                </p>
                <h3
                  className={`text-xs font-bold leading-snug ${
                    step.state === 'current'
                      ? 'text-[#7A3514] dark:text-[#FFD6C2]'
                      : step.state === 'rejected'
                      ? 'text-[#7D1E3F] dark:text-[#F8B6CB]'
                      : step.state === 'completed'
                      ? 'text-[#174A2B] dark:text-[#9BE3B6]'
                      : 'text-[#393444] dark:text-[#F4EFE6]'
                  }`}
                >
                  {step.title}
                </h3>
                <p className="text-[11px] text-[#6E677B] dark:text-[#B6AFC2] leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Mobile / Compact Vertical Timeline */}
      <ol
        className={`${
          compact ? 'space-y-3' : 'lg:hidden space-y-3.5'
        } relative`}
      >
        {steps.map((step) => (
          <li
            key={step.id}
            className={`flex items-start gap-3 p-3 rounded-2xl border ${
              step.state === 'current'
                ? 'bg-[#FFE3D5]/45 dark:bg-[#38231D]/70 border-[#8B421A]/25'
                : step.state === 'rejected'
                ? 'bg-[#F9E1EB]/55 dark:bg-[#3A2230]/75 border-[#8A2346]/25'
                : step.state === 'completed'
                ? 'bg-[#DDF3E4]/35 dark:bg-[#1B3227]/45 border-[#1F5E38]/20'
                : 'bg-[#FFF9EF] dark:bg-[#252132] border-[#393444]/10 dark:border-[#F4EFE6]/10'
            }`}
          >
            {renderIcon(step)}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-bold text-[#393444] dark:text-[#F4EFE6]">
                  {step.stepNumber}. {step.title}
                </h3>
                <span className="font-mono-tabular text-[11px] text-[#6E677B] dark:text-[#B6AFC2]">
                  {formatTimestamp(step.timestamp)}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#6E677B] dark:text-[#B6AFC2] leading-relaxed">
                {step.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
