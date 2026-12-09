import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: 'approve' | 'reject';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  variant = 'approve',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const isApprove = variant === 'approve';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#393444]/45 dark:bg-black/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="bg-[#FFF9EF] dark:bg-[#1E1B28] border border-[#393444]/15 dark:border-[#F4EFE6]/15 rounded-3xl max-w-md w-full p-6 pastel-soft-shadow">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                isApprove
                  ? 'bg-[#DDF3E4] dark:bg-[#1B3227]'
                  : 'bg-[#F9E1EB] dark:bg-[#3A2230]'
              }`}
            >
              {isApprove ? (
                <CheckCircle2 className="w-5 h-5 text-[#1F5E38] dark:text-[#9BE3B6]" />
              ) : (
                <AlertCircle className="w-5 h-5 text-[#8A2346] dark:text-[#F4A6BE]" />
              )}
            </div>
            <h3
              id="confirm-dialog-title"
              className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]"
            >
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="p-1.5 rounded-xl text-[#6E677B] dark:text-[#B6AFC2] hover:bg-[#393444]/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-4 text-sm text-[#393444]/85 dark:text-[#F4EFE6]/85 leading-relaxed">
          {description}
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#393444] dark:text-[#F4EFE6] bg-white dark:bg-[#2A2538] border border-[#393444]/15 dark:border-[#F4EFE6]/15 hover:bg-[#E9DDFB]/40 dark:hover:bg-[#352F47] transition-colors cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              isApprove
                ? 'bg-[#DDF3E4] dark:bg-[#1F5E38] text-[#174A2B] dark:text-white border border-[#1F5E38]/25 hover:bg-[#c8ebd3] dark:hover:bg-[#174A2B]'
                : 'bg-[#F9E1EB] dark:bg-[#8A2346] text-[#7D1E3F] dark:text-white border border-[#8A2346]/25 hover:bg-[#f4cddc] dark:hover:bg-[#701B38]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
