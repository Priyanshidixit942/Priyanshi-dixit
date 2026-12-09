import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, ShieldAlert, X } from 'lucide-react';

export interface BlockStudentTarget {
  userId: string;
  name: string;
  identifier?: string;
  email?: string;
  contextLabel: string;
}

interface BlockStudentModalProps {
  target: BlockStudentTarget | null;
  onConfirmBlock: (target: BlockStudentTarget, reason: string) => void;
  onCancel: () => void;
}

const PRESET_REASONS = [
  'Spamming fake claims',
  'Abusive language',
  'Repeated false sighting reports',
  'Attempting to share private contact details',
];

export function BlockStudentModal({
  target,
  onConfirmBlock,
  onCancel,
}: BlockStudentModalProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!target) return;
    setReason('');
    setError('');
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [target, onCancel]);

  if (!target) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = reason.trim();
    if (trimmed.length < 5) {
      setError('Please enter a short moderation reason (at least 5 characters).');
      return;
    }
    onConfirmBlock(target, trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#393444]/45 dark:bg-black/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="block-student-modal-title"
    >
      <div className="bg-[#FFF9EF] dark:bg-[#1E1B28] border border-[#8A2346]/25 dark:border-[#F8B6CB]/20 rounded-3xl max-w-md w-full p-6 pastel-soft-shadow space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F9E1EB] dark:bg-[#3A2230] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5 text-[#8A2346] dark:text-[#F8B6CB]" />
            </div>
            <div>
              <h3
                id="block-student-modal-title"
                className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]"
              >
                Report &amp; Block Student
              </h3>
              <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                {target.contextLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close moderation modal"
            className="p-1.5 rounded-xl text-[#6E677B] dark:text-[#B6AFC2] hover:bg-[#393444]/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#252132] border border-[#393444]/10 dark:border-[#F4EFE6]/10 text-xs space-y-1">
          <p className="font-bold text-[#393444] dark:text-[#F4EFE6]">
            {target.name}
          </p>
          <p className="text-[#6E677B] dark:text-[#B6AFC2] font-mono-tabular">
            ID: {target.identifier || target.userId}
            {target.email ? ` · ${target.email}` : ''}
          </p>
          <p className="text-[11px] text-[#7D1E3F] dark:text-[#F8B6CB] pt-1">
            Blocking adds this student to blocked_users and restricts login,
            claims, sightings, and Help-Desk messaging.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[#F9E1EB] dark:bg-[#442331] border border-[#8A2346]/25 text-xs text-[#7D1E3F] dark:text-[#F8B6CB] flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <span className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5">
              Quick Reason Presets
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_REASONS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setError('');
                    setReason(preset);
                  }}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[#F9E1EB]/75 dark:bg-[#3A2230] text-[#7D1E3F] dark:text-[#F8B6CB] border border-[#8A2346]/15 hover:opacity-90 cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="block-reason-input"
              className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
            >
              Reason for Restriction
            </label>
            <textarea
              id="block-reason-input"
              rows={2}
              value={reason}
              onChange={(e) => {
                setError('');
                setReason(e.target.value);
              }}
              placeholder="e.g., Spamming fake claims or abusive language"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6]"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#2A2538] text-[#393444] dark:text-[#F4EFE6] border border-[#393444]/15 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#8A2346] text-white hover:bg-[#701B38] cursor-pointer"
            >
              Report &amp; Block Student
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
