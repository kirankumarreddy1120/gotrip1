interface ImagePlaceholderProps {
  title?: string;
  subtitle?: string;
  className?: string;
  icon?: string;
  showSpinner?: boolean;
}

export default function ImagePlaceholder({
  title = 'Image coming soon',
  subtitle = 'We are preparing a polished preview for this experience.',
  className = '',
  icon = '🗺️',
  showSpinner = false
}: ImagePlaceholderProps) {
  return (
    <div className={`flex h-full min-h-[220px] flex-col items-center justify-center rounded-[1.4rem] border border-dashed border-slate-300 bg-gradient-to-br from-slate-50 via-white to-slate-100 px-6 py-8 text-center text-slate-600 shadow-inner dark:border-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 dark:text-slate-300 ${className}`}>
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/80 text-2xl shadow-sm dark:bg-slate-800/80">
        {icon}
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
      <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500 dark:text-slate-400">{subtitle}</p>
      {showSpinner && (
        <div className="mt-4 h-2.5 w-28 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div className="h-full animate-pulse rounded-full bg-cyan-500" />
        </div>
      )}
    </div>
  );
}
