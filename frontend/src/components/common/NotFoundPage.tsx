import { useNavigate } from 'react-router-dom';

interface NotFoundPageProps {
  title?: string;
  description?: string;
  actionLabel?: string;
}

export default function NotFoundPage({
  title = 'Page not found',
  description = 'The page you are looking for has moved, been removed, or never existed.',
  actionLabel = 'Back home'
}: NotFoundPageProps) {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl rounded-[2rem] border border-slate-200 bg-white/90 p-8 text-center shadow-[0_20px_70px_-30px_rgba(2,6,23,0.25)] dark:border-slate-700 dark:bg-slate-900/80">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-cyan-100 text-3xl dark:bg-cyan-950/60">🧭</div>
        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">404</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-900 dark:text-slate-100">{title}</h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-400">{description}</p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-6 inline-flex items-center rounded-full bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-500"
        >
          {actionLabel}
        </button>
      </div>
    </div>
  );
}
