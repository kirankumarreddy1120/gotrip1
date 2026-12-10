interface FAQItemProps {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}

export default function FAQItem({ question, answer, isOpen, onToggle }: FAQItemProps) {
  return (
    <div className="overflow-hidden rounded-[1.4rem] border border-slate-200/80 bg-white/95 shadow-[0_10px_24px_-12px_rgba(15,23,42,0.16)] transition duration-300 hover:shadow-[0_14px_30px_-10px_rgba(15,23,42,0.2)] dark:border-slate-700 dark:bg-slate-900/95">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-slate-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:hover:bg-slate-800/50 dark:focus-visible:ring-offset-slate-950 sm:px-6 sm:py-5"
        aria-expanded={isOpen}
        aria-controls={`faq-panel-${question.replace(/\s+/g, '-').toLowerCase()}`}
      >
        <span className="text-sm font-semibold text-slate-900 sm:text-base dark:text-slate-100">{question}</span>
        <span className={`shrink-0 rounded-full bg-cyan-100 px-2 py-1.5 text-base font-semibold text-cyan-700 transition-transform duration-300 dark:bg-cyan-900/40 dark:text-cyan-400 ${isOpen ? 'rotate-45' : 'rotate-0'}`}>
          +
        </span>
      </button>
      <div id={`faq-panel-${question.replace(/\s+/g, '-').toLowerCase()}`} className={`grid transition-all duration-300 ${isOpen ? 'grid-rows-[1fr] px-5 pb-4 sm:px-6 sm:pb-5' : 'grid-rows-[0fr] px-5 pb-0 sm:px-6 sm:pb-0'}`}>
        <div className="overflow-hidden border-t border-slate-100 pt-4 dark:border-slate-700/50">
          <p className="text-sm leading-6 text-slate-600 dark:text-slate-400">{answer}</p>
        </div>
      </div>
    </div>
  );
}
