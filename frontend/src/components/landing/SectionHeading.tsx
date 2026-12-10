import { motion } from 'framer-motion';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description: string;
}

export default function SectionHeading({ eyebrow, title, description }: SectionHeadingProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35 }}
      className="max-w-2xl"
    >
      <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200/70 bg-cyan-50/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-cyan-700 shadow-sm dark:border-cyan-800/60 dark:bg-cyan-950/40 dark:text-cyan-300">
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
        {eyebrow}
      </div>
      <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl dark:text-slate-100">{title}</h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:mt-4 sm:text-base lg:text-lg dark:text-slate-400">{description}</p>
    </motion.div>
  );
}
