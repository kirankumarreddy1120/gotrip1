interface ErrorStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export default function ErrorState({
  title = 'Something went wrong',
  description = 'We could not load this section. Please try again in a moment.',
  actionLabel,
  onAction,
  className = ''
}: ErrorStateProps) {
  return (
    <div className={`rounded-[1.75rem] border border-rose-200 bg-rose-50/90 p-8 text-center shadow-sm dark:border-rose-900/40 dark:bg-rose-950/30 ${className}`}>
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-2xl dark:bg-rose-900/50">
        ⚠️
      </div>
      <h3 className="mt-4 text-lg font-semibold text-rose-800 dark:text-rose-200">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-rose-700 dark:text-rose-300">{description}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex items-center rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
