import { motion } from 'framer-motion';

interface StepItemProps {
  number: string;
  title: string;
  description: string;
  icon: string;
  index?: number;
}

export default function StepItem({ number, title, description, icon, index = 0 }: StepItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      whileHover={{ y: -8, scale: 1.01 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="group relative overflow-hidden rounded-[1.85rem] border border-slate-200/80 bg-white/95 p-6 shadow-[0_16px_45px_-18px_rgba(15,23,42,0.24)] backdrop-blur-xl transition hover:-translate-y-1 sm:p-8 dark:border-slate-700/70 dark:bg-slate-900/95"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.16),_transparent_55%)] opacity-80 transition duration-500 group-hover:opacity-100" />

      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 via-sky-500 to-cyan-600 text-xl text-white shadow-[0_12px_30px_-10px_rgba(6,182,212,0.55)] sm:h-14 sm:w-14 sm:text-2xl">
              {icon}
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-cyan-700 dark:text-cyan-400">Step {number}</p>
              <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100 sm:text-xl">{title}</h3>
            </div>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cyan-200 bg-cyan-50 text-sm font-semibold text-cyan-700 shadow-sm dark:border-cyan-700/60 dark:bg-cyan-950/40 dark:text-cyan-300">
            {number}
          </div>
        </div>

        <p className="mt-5 text-sm leading-7 text-slate-600 dark:text-slate-400">{description}</p>

        <div className="mt-6 flex items-center gap-3">
          <div className="h-1.5 flex-1 rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="h-1.5 w-0 rounded-full bg-gradient-to-r from-cyan-500 via-sky-500 to-cyan-600 transition-all duration-500 group-hover:w-full" />
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">Next</span>
        </div>
      </div>
    </motion.div>
  );
}
