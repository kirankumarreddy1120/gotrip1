import { type FormEvent, type ReactNode } from 'react';

interface AuthFormCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  submitLabel: string;
  error?: string;
  isSubmitting?: boolean;
  submittingLabel?: string;
}

export default function AuthFormCard({
  title,
  subtitle,
  children,
  onSubmit,
  submitLabel,
  error,
  isSubmitting = false,
  submittingLabel
}: AuthFormCardProps) {
  return (
    <div className="mx-auto w-full max-w-2xl rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">Create account</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{title}</h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">{subtitle}</p>
      </div>

      <form className="space-y-4" onSubmit={onSubmit}>
        {children}
        {error ? <p className="text-sm text-rose-600">{error}</p> : null}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full bg-cyan-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? submittingLabel ?? 'Creating account...' : submitLabel}
        </button>
      </form>
    </div>
  );
}
