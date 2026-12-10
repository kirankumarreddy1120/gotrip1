import { useState } from 'react';
import { motion } from 'framer-motion';
import ImagePlaceholder from '../common/ImagePlaceholder';

interface DestinationCardProps {
  title: string;
  description: string;
  image: string;
  tag: string;
  state: string;
  rating: string;
  reviews: string;
  days: string;
  price: string;
  season: string;
}

export default function DestinationCard({
  title,
  description,
  image,
  tag,
  state,
  rating,
  reviews,
  days,
  price,
  season
}: DestinationCardProps) {
  const [favorite, setFavorite] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      whileHover={{ y: -6, scale: 1.01 }}
      transition={{ duration: 0.25 }}
      className="group relative overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white/95 shadow-[0_18px_45px_-18px_rgba(15,23,42,0.24)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_-20px_rgba(15,23,42,0.3)] dark:border-slate-700 dark:bg-slate-900/95"
    >
      <div className="relative overflow-hidden">
        {!imageLoaded && (
          <div className="h-44 w-full sm:h-60">
            <ImagePlaceholder title="Loading destination preview" subtitle="A premium visual is being prepared for this trip." icon="🏝️" className="h-full min-h-0 rounded-none border-0 shadow-none" />
          </div>
        )}
        <img
          src={image}
          alt={title}
          className={`h-44 w-full object-cover transition duration-700 group-hover:scale-110 sm:h-60 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
          loading="lazy"
          decoding="async"
          onLoad={() => setImageLoaded(true)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-slate-950/10 to-transparent" />

        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => setFavorite((value) => !value)}
          className="absolute right-4 top-4 rounded-full border border-white/80 bg-white/95 p-2 text-slate-700 shadow-lg backdrop-blur transition hover:scale-110 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
        >
          <motion.svg
            animate={{ scale: favorite ? [1, 1.2, 1] : 1, fill: favorite ? '#ef4444' : 'none' }}
            transition={{ duration: 0.2 }}
            viewBox="0 0 24 24"
            className="h-5 w-5 stroke-current stroke-[1.8]"
          >
            <path d="M12 20s-6.5-4.35-8.2-8.1C2.7 8.9 4.2 6 7 6c1.8 0 2.9.9 3.5 1.8A4.6 4.6 0 0 1 14 6c2.8 0 4.3 2.9 3.2 5.9C18.5 15.65 12 20 12 20Z" />
          </motion.svg>
        </motion.button>

        <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700 shadow-sm backdrop-blur">
            {tag}
          </span>
          <span className="rounded-full border border-white/40 bg-slate-950/40 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            {state}
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-slate-900 sm:text-lg">{title}</h3>
            <p className="mt-1 text-sm font-medium text-cyan-700">{days}</p>
          </div>
          <div className="shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-sm font-semibold text-amber-700 shadow-sm">
            ★ {rating}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-500 sm:gap-3">
          <span>{reviews} reviews</span>
          <span className="h-1 w-1 rounded-full bg-slate-300" />
          <span>{days}</span>
        </div>

        <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>

        <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-slate-400 sm:text-xs">Estimated budget</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{price}</p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-[11px] uppercase tracking-[0.2em] text-slate-400 sm:text-xs">Best season</p>
            <p className="mt-1 text-sm font-medium text-slate-700">{season}</p>
          </div>
        </div>

        <motion.a
          href="#packages"
          whileHover={{ y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="mt-6 inline-flex items-center rounded-full bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(8,145,178,0.8)] transition hover:bg-cyan-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
        >
          Explore
        </motion.a>
      </div>
    </motion.article>
  );
}
