import { ReactNode } from 'react';

interface PageShellProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
}

export default function PageShell({ title, subtitle, children }: PageShellProps) {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-7xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {(title || subtitle) && (
          <header className="mb-8">
            {title && <h1 className="text-3xl font-semibold tracking-tight text-slate-900">{title}</h1>}
            {subtitle && <p className="mt-2 text-sm text-slate-600">{subtitle}</p>}
          </header>
        )}
        {children}
      </section>
    </main>
  );
}
