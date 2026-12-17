interface TripStopCardProps {
  name: string;
  state: string;
  description: string;
  distance: string;
  time: string;
  rating: string;
  fee: string;
  season: string;
  hours: string;
  stay: string;
  crowdLevel: string;
  difficulty: string;
  recommendedDuration: string;
  foodAvailability: string;
  parkingAvailability: string;
  included: boolean;
  onToggle: () => void;
}

export default function TripStopCard({
  name,
  state,
  description,
  distance,
  time,
  rating,
  fee,
  season,
  hours,
  stay,
  crowdLevel,
  difficulty,
  recommendedDuration,
  foodAvailability,
  parkingAvailability,
  included,
  onToggle
}: TripStopCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-[1.6rem] border border-slate-200 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_-24px_rgba(15,23,42,0.28)] sm:p-5">
      <div className="flex flex-col gap-4">
        <div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="text-xl font-semibold text-slate-900">{name}</h3>
              <p className="mt-1 text-sm font-medium text-cyan-700">{state}</p>
            </div>
            <label className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-cyan-200 hover:bg-cyan-50">
              <input type="checkbox" checked={included} onChange={onToggle} className="h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500" />
              Include in my trip
            </label>
          </div>

          <p className="mt-3 text-sm leading-7 text-slate-600">{description}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { label: 'Crowd level', value: crowdLevel },
              { label: 'Difficulty', value: difficulty },
              { label: 'Recommended', value: recommendedDuration }
            ].map((item) => (
              <span key={item.label} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm font-medium text-slate-700">
                {item.label}: {item.value}
              </span>
            ))}
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {[
              { label: 'Distance', value: distance },
              { label: 'Time required', value: time },
              { label: 'Rating', value: `${rating} ★` },
              { label: 'Entry fee', value: fee },
              { label: 'Best season', value: season },
              { label: 'Opening hours', value: hours }
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-3 transition duration-200 hover:border-cyan-200 hover:bg-cyan-50/50">
                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">{item.label}</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              { label: 'Food', value: foodAvailability },
              { label: 'Parking', value: parkingAvailability },
              { label: 'Stay', value: stay }
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-cyan-100 bg-cyan-50/70 px-3 py-3 text-sm font-medium text-cyan-800">
                <p className="text-[11px] uppercase tracking-[0.25em] text-cyan-600">{item.label}</p>
                <p className="mt-1">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
