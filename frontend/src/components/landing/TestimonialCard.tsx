interface TestimonialCardProps {
  quote: string;
  name: string;
  role: string;
  location: string;
  image: string;
  rating: string;
  travelDate: string;
  destination: string;
}

export default function TestimonialCard({ quote, name, role, location, image, rating, travelDate, destination }: TestimonialCardProps) {
  return (
    <div className="group h-full rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-[0_4px_16px_-4px_rgba(15,23,42,0.1)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_40px_-8px_rgba(15,23,42,0.2)] sm:p-8 dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center gap-3">
        <img src={image} alt={name} className="h-12 w-12 rounded-full object-cover ring-2 ring-cyan-100 sm:h-14 sm:w-14" loading="lazy" decoding="async" />
        <div className="min-w-0">
          <p className="font-semibold text-slate-900">{name}</p>
          <p className="text-sm text-slate-500">{location}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2 text-sm text-amber-600 sm:flex-row sm:items-center sm:justify-between">
        <span className="font-semibold">{rating} ★</span>
        <span className="text-slate-500">Travel date: {travelDate}</span>
      </div>

      <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">“{quote}”</p>

      <div className="mt-5 rounded-2xl bg-slate-50 p-3">
        <p className="text-[11px] uppercase tracking-[0.2em] text-slate-400 sm:text-xs">Visited destination</p>
        <p className="mt-1 font-semibold text-slate-800">{destination}</p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-sm font-medium text-cyan-700">{role}</span>
        <span className="text-sm text-slate-400 transition group-hover:translate-x-1">→</span>
      </div>
    </div>
  );
}
