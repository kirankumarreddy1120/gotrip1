import { motion } from 'framer-motion';

interface ServiceCardProps {
  title: string;
  description: string;
  accent: string;
}

const icons: Record<string, string> = {
  'Stay Booking': '🏡',
  'Ride Services': '🚗',
  'Guided Tours': '🧭'
};

export default function ServiceCard({ title, description, accent }: ServiceCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      whileHover={{ y: -8, scale: 1.01 }}
      transition={{ duration: 0.25 }}
      className="group relative overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-gradient-to-br from-white/90 via-white to-slate-50/80 p-5 shadow-[0_16px_45px_-18px_rgba(15,23,42,0.24)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_-20px_rgba(15,23,42,0.3)] sm:p-8 dark:border-slate-700/60 dark:from-slate-900/80 dark:via-slate-900 dark:to-slate-900/70"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.6),_transparent_45%)] opacity-80" />
      <div className="relative">
        <motion.div
          whileHover={{ rotate: [0, -6, 6, 0], scale: 1.05 }}
          transition={{ duration: 0.25 }}
          className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 via-sky-500 to-cyan-600 text-2xl text-white shadow-[0_14px_30px_-12px_rgba(6,182,212,0.6)]"
        >
          {icons[title] ?? '✦'}
        </motion.div>

        <div className={`mt-5 inline-flex rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] sm:text-sm ${accent}`}>{title}</div>
        <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-400">{description}</p>

        <div className="mt-6 flex items-center justify-between border-t border-slate-200/80 pt-4 dark:border-slate-700/60">
          <span className="text-sm font-semibold text-cyan-700 dark:text-cyan-400">Learn More</span>
          <motion.span whileHover={{ x: 4 }} className="text-lg text-cyan-600 dark:text-cyan-500">→</motion.span>
        </div>
      </div>
    </motion.div>
  );
}
