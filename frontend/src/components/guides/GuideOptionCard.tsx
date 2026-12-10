import type { GuideOptionData } from '../../data/mockGuides';

interface GuideOptionCardProps {
  guide: GuideOptionData;
  isSelected: boolean;
  onSelect: (guideId: number) => void;
}

export default function GuideOptionCard({ guide, isSelected, onSelect }: GuideOptionCardProps) {
  return (
    <article className={`rounded-[1.6rem] border p-4 shadow-sm transition ${isSelected ? 'border-cyan-400 bg-cyan-50/70' : 'border-slate-200 bg-white'}`}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <div className="flex items-start gap-4">
          <img src={guide.photo} alt={guide.name} className="h-16 w-16 rounded-full object-cover ring-2 ring-cyan-100" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-semibold text-slate-900">{guide.name}</h3>
              {guide.verified ? (
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
                  Verified
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm font-medium text-cyan-700">{guide.experience} experience</p>
            <p className="mt-2 text-sm text-slate-600">{guide.specialty}</p>
          </div>
        </div>

        <div className="flex-1">
          <div className="flex flex-wrap gap-2">
            {guide.languages.map((language) => (
              <span key={language} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-700">
                {language}
              </span>
            ))}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Rating</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">★ {guide.rating}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Tours</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">{guide.completedTours}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Daily charge</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">₹{guide.pricePerDay.toLocaleString('en-IN')}</p>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={() => onSelect(guide.id)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${isSelected ? 'bg-cyan-600 text-white hover:bg-cyan-500' : 'border border-slate-200 bg-white text-slate-700 hover:border-cyan-200 hover:bg-cyan-50'}`}
            >
              {isSelected ? 'Selected guide' : 'Book Guide'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
