import { motion } from 'framer-motion';

interface LoadingSpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'h-8 w-8 border-[2px]',
  md: 'h-12 w-12 border-[3px]',
  lg: 'h-16 w-16 border-[3.5px]'
};

export default function LoadingSpinner({
  label = 'Loading...',
  size = 'md',
  className = ''
}: LoadingSpinnerProps) {
  return (
    <div className={`flex items-center gap-3 text-slate-600 dark:text-slate-300 ${className}`} role="status" aria-live="polite">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
        className={`relative rounded-full border-slate-200 border-t-cyan-500 dark:border-slate-700 dark:border-t-cyan-400 ${sizeClasses[size]}`}
      />
      <span className="text-sm font-medium tracking-wide">{label}</span>
    </div>
  );
}
