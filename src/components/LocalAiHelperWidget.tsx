import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  ChevronDown,
  ChevronUp,
  Wand2,
} from 'lucide-react';
import type { AppPage, ItemCategory, ItemLocation } from '../types';
import {
  analyzeDescriptionLocal,
  detectSensitivePrivacyInfo,
} from '../utils/aiMockHelper';

interface LocalAiHelperWidgetProps {
  activePage: AppPage;
  descriptionDraft: string;
  onDescriptionDraftChange: (text: string) => void;
  onApplySuggestions: (
    category: ItemCategory,
    location: ItemLocation | null
  ) => void;
}

export function LocalAiHelperWidget({
  activePage,
  descriptionDraft,
  onDescriptionDraftChange,
  onApplySuggestions,
}: LocalAiHelperWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);

  const analysis = useMemo(
    () => analyzeDescriptionLocal(descriptionDraft),
    [descriptionDraft]
  );

  const privacyScan = useMemo(
    () => detectSensitivePrivacyInfo(descriptionDraft),
    [descriptionDraft]
  );

  const hasText = descriptionDraft.trim().length > 0;

  return (
    <aside
      aria-label="Local suggestion helper"
      className="fixed bottom-20 lg:bottom-5 right-4 z-30 max-w-sm w-[calc(100vw-2rem)] sm:w-88"
    >
      {!isOpen ? (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-semibold bg-[#E9DDFB] dark:bg-[#32294A] text-[#393444] dark:text-[#F4EFE6] border border-[#393444]/15 dark:border-[#F4EFE6]/15 pastel-soft-shadow hover:bg-[#dccbfa] dark:hover:bg-[#3D3359] transition-colors cursor-pointer"
          >
            <Bot className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Local Keyword Helper</span>
            <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="bg-[#FFF9EF] dark:bg-[#1E1B28] border border-[#393444]/15 dark:border-[#F4EFE6]/15 rounded-3xl p-4 pastel-soft-shadow space-y-3">
          {/* Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#E9DDFB] dark:bg-[#32294A] flex items-center justify-center shrink-0">
                <Bot
                  className="w-4 h-4 text-[#393444] dark:text-[#F4EFE6]"
                  aria-hidden="true"
                />
              </div>
              <div>
                <h2 className="text-xs font-bold text-[#393444] dark:text-[#F4EFE6] leading-snug">
                  AI-Assisted Suggestion (Labelled Local Mock)
                </h2>
                <p className="text-[11px] text-[#6E677B] dark:text-[#B6AFC2] leading-snug mt-0.5">
                  Local keyword matching only · No external AI or API calls
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Minimize local suggestion helper"
              className="p-1.5 rounded-xl text-[#6E677B] dark:text-[#B6AFC2] hover:bg-[#393444]/10 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* Description Input */}
          <div>
            <label
              htmlFor="local-helper-text"
              className="block text-[11px] font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1"
            >
              {activePage === 'report'
                ? 'Synced with Report Description'
                : 'Test or draft item description'}
            </label>
            <textarea
              id="local-helper-text"
              rows={2}
              value={descriptionDraft}
              onChange={(e) => onDescriptionDraftChange(e.target.value)}
              placeholder="Try: 'Found a stainless steel water bottle near the canteen'"
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-xs text-[#393444] dark:text-[#F4EFE6] placeholder:text-[#6E677B]/60 dark:placeholder:text-[#B6AFC2]/60 focus:outline-none focus:ring-2 focus:ring-[#393444]/30"
            />
          </div>

          {privacyScan.hasWarning && (
            <div
              role="alert"
              className="p-2.5 rounded-xl bg-[#FFE3D5] dark:bg-[#462A20] border border-[#8B421A]/20 text-[11px] text-[#7A3514] dark:text-[#FFD6C2] flex items-start gap-2"
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{privacyScan.warningMessage}</span>
            </div>
          )}

          {/* Suggestions Preview */}
          <div className="p-3 rounded-2xl bg-white dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10 space-y-2">
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="text-[#6E677B] dark:text-[#B6AFC2]">
                Suggested Category:
              </span>
              <span className="font-semibold text-[#393444] dark:text-[#F4EFE6] bg-[#E9DDFB]/60 dark:bg-[#352C50] px-2 py-0.5 rounded-md">
                {hasText ? analysis.suggestedCategory : 'Enter text above'}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs gap-2">
              <span className="text-[#6E677B] dark:text-[#B6AFC2]">
                Suggested Location:
              </span>
              <span className="font-semibold text-[#393444] dark:text-[#F4EFE6] bg-[#DDF3E4]/70 dark:bg-[#1D3B2C] px-2 py-0.5 rounded-md">
                {hasText
                  ? analysis.suggestedLocation || 'No keyword matched'
                  : 'Enter text above'}
              </span>
            </div>

            {hasText &&
              (analysis.matchedCategoryKeywords.length > 0 ||
                analysis.matchedLocationKeywords.length > 0) && (
                <p className="text-[11px] text-[#6E677B] dark:text-[#B6AFC2] pt-1 border-t border-[#393444]/10 dark:border-[#F4EFE6]/10">
                  Matched:{' '}
                  {[
                    ...analysis.matchedCategoryKeywords,
                    ...analysis.matchedLocationKeywords,
                  ].join(', ')}
                </p>
              )}
          </div>

          <button
            type="button"
            disabled={!hasText}
            onClick={() =>
              onApplySuggestions(
                analysis.suggestedCategory,
                analysis.suggestedLocation
              )
            }
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-[#393444] dark:bg-[#E9DDFB] text-[#FFF9EF] dark:text-[#1E1B28] hover:bg-[#4d465b] dark:hover:bg-[#dccbfa] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {activePage === 'report' ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Apply Suggestions</span>
              </>
            ) : (
              <>
                <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Apply Suggestions &amp; Open Report</span>
              </>
            )}
          </button>
        </div>
      )}
    </aside>
  );
}
