interface ErrorPageProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function ErrorPage({
  title = 'We hit a snag',
  description = 'Something unexpected happened while loading this view. Please try again in a moment.',
  actionLabel,
  onAction
}: ErrorPageProps) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl rounded-[2rem] border border-rose-200 bg-rose-50/90 p-8 text-center shadow-sm dark:border-rose-900/40 dark:bg-rose-950/30">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-3xl dark:bg-rose-900/50">⚠️</div>
        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.3em] text-rose-600">Error</p>
        <h1 className="mt-3 text-3xl font-semibold text-rose-800 dark:text-rose-200">{title}</h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-rose-700 dark:text-rose-300">{description}</p>
        {actionLabel && onAction ? (
          <button
            type="button"
            onClick={onAction}
            className="mt-6 inline-flex items-center rounded-full bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500"
          >
            {actionLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}
