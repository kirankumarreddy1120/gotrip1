interface ApiErrorBannerProps {
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export default function ApiErrorBanner({
  title = 'We could not refresh the latest data',
  message = 'Please check your connection and try again.',
  actionLabel,
  onAction,
  className = ''
}: ApiErrorBannerProps) {
  return (
    <div className={`rounded-[1.5rem] border border-rose-200 bg-rose-50/90 p-4 text-sm text-rose-800 shadow-sm dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-200 ${className}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold">{title}</p>
          <p className="mt-1 text-rose-700 dark:text-rose-300">{message}</p>
        </div>
        {actionLabel && onAction ? (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center rounded-full bg-rose-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-rose-500"
          >
            {actionLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}
