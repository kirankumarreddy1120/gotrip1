import type { ReactNode } from 'react';

interface SectionStateProps {
  type: 'loading' | 'error' | 'empty';
  title?: string;
  message: string;
  action?: ReactNode;
}

export default function SectionState({ type, title, message, action }: SectionStateProps) {
  const styles = {
    loading: 'border-slate-200 bg-white text-slate-600',
    error: 'border-red-200 bg-red-50 text-red-700',
    empty: 'border-dashed border-slate-300 bg-slate-50 text-slate-600'
  }[type];

  const icon = {
    loading: '⏳',
    error: '⚠️',
    empty: '•'
  }[type];

  return (
    <div className={`rounded-[1.5rem] border p-8 text-center shadow-sm ${styles}`}>
      <div className="text-2xl">{icon}</div>
      {title ? <h3 className="mt-3 text-lg font-semibold">{title}</h3> : null}
      <p className="mt-2 text-sm leading-7">{message}</p>
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}
