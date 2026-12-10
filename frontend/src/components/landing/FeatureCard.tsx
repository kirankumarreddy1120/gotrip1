import { motion } from 'framer-motion';

interface FeatureCardProps {
  title: string;
  description: string;
  icon: string;
  stat?: string;
  accent?: string;
}

export default function FeatureCard({ title, description, icon, stat, accent = 'from-cyan-500 to-sky-600' }: FeatureCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      whileHover={{ y: -8, scale: 1.01 }}
      transition={{ duration: 0.25 }}
      className="group rounded-[1.75rem] border border-slate-200/80 bg-white/95 p-5 shadow-[0_16px_45px_-18px_rgba(15,23,42,0.24)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_-20px_rgba(15,23,42,0.3)] sm:p-8 dark:border-slate-700 dark:bg-slate-900/95"
    >
      <motion.div
        whileHover={{ rotate: [0, -8, 8, 0], scale: 1.06 }}
        transition={{ duration: 0.25 }}
        className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${accent} text-2xl text-white shadow-[0_16px_34px_-12px_rgba(2,6,23,0.42)] sm:h-16 sm:w-16 sm:text-3xl`}
      >
        {icon}
      </motion.div>

      <div className="mt-6 flex items-start justify-between gap-3">
        <h3 className="text-base font-semibold text-slate-900 sm:text-xl dark:text-slate-100">{title}</h3>
        {stat ? (
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="rounded-full bg-cyan-100 px-3 py-1.5 text-xs font-semibold text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-400"
          >
            {stat}
          </motion.span>
        ) : null}
      </div>

      <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">{description}</p>

      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-700/50">
        <span className="text-sm font-semibold text-cyan-700 dark:text-cyan-400">Explore</span>
        <motion.span
          whileHover={{ x: 4 }}
          className="text-lg text-cyan-600 transition duration-200 dark:text-cyan-500"
        >
          →
        </motion.span>
      </div>
    </motion.div>
  );
}
