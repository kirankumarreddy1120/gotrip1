import { motion } from 'framer-motion';
import LoadingSpinner from './LoadingSpinner';

export default function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(6,182,212,0.2),_transparent_35%),linear-gradient(135deg,_#020617_0%,_#0f172a_55%,_#111827_100%)] px-4 text-white" role="status" aria-live="polite">
      <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-white/10 p-8 text-center shadow-[0_30px_80px_-25px_rgba(2,6,23,0.75)] backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0, scale: [0.96, 1, 1.01] }}
          transition={{ duration: 0.45 }}
          className="flex items-center justify-center"
        >
          <motion.div
            animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.03, 1] }}
            transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-sky-700 text-2xl font-bold shadow-[0_12px_40px_-14px_rgba(6,182,212,0.8)]"
          >
            G
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.45 }}
          className="mt-6 text-2xl font-semibold tracking-tight"
        >
          GoTrip
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14, duration: 0.45 }}
          className="mt-4 flex items-center justify-center"
        >
          <motion.div
            animate={{ x: [0, 26, 0], y: [0, -8, 0], rotate: [0, -8, 0] }}
            transition={{ duration: 1.35, repeat: Infinity, ease: 'easeInOut' }}
            className="text-4xl"
            aria-label="airplane"
          >
            ✈️
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.35 }}
          className="mt-6 text-sm font-medium uppercase tracking-[0.3em] text-cyan-200"
        >
          Planning your journey...
        </motion.div>

        <div className="mt-6 flex justify-center">
          <LoadingSpinner label="Curating your trip" size="md" className="text-cyan-100" />
        </div>

        <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 1.2, ease: 'easeInOut' }}
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-500 to-cyan-300"
          />
        </div>
      </div>
    </div>
  );
}
