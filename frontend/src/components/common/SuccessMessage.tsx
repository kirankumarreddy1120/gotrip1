interface SuccessMessageProps {
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export default function SuccessMessage({
  title = 'Everything looks good',
  message = 'Your request was completed successfully.',
  actionLabel,
  onAction,
  className = ''
}: SuccessMessageProps) {
  return (
    <div className={`rounded-[1.5rem] border border-emerald-200 bg-emerald-50/90 p-4 text-sm text-emerald-800 shadow-sm dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-200 ${className}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold">{title}</p>
          <p className="mt-1 text-emerald-700 dark:text-emerald-300">{message}</p>
        </div>
        {actionLabel && onAction ? (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center rounded-full bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500"
          >
            {actionLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}
