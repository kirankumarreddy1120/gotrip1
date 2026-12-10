import type { CabOptionData } from '../../data/mockCabs';

interface CabOptionCardProps {
  cab: CabOptionData;
  isSelected: boolean;
  onSelect: (cabId: number) => void;
  onBook: (cabId: number) => void;
  isBooked: boolean;
}

export default function CabOptionCard({ cab, isSelected, onSelect, onBook, isBooked }: CabOptionCardProps) {
  return (
    <article className={`rounded-[1.7rem] border p-4 shadow-sm transition ${isSelected ? 'border-cyan-400 bg-cyan-50/70 shadow-[0_20px_60px_-30px_rgba(6,182,212,0.6)]' : 'border-slate-200 bg-white'}`}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <div className="w-full lg:w-72">
          <div className="relative overflow-hidden rounded-[1.2rem]">
            <img src={cab.image} alt={`${cab.name} cab`} className="h-48 w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
            <div className="absolute left-3 top-3 rounded-full border border-white/70 bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-700 backdrop-blur">
              {cab.badge}
            </div>
          </div>
        </div>

        <div className="flex-1">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">{cab.name}</h2>
              <p className="mt-1 text-sm font-medium text-cyan-700">{cab.vehicleType}</p>
            </div>
            <div className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
              ★ {cab.rating}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/90 px-3 py-2">
              <img src={cab.driverPhoto} alt={cab.driverName} className="h-11 w-11 rounded-full object-cover" />
              <div>
                <p className="text-sm font-semibold text-slate-900">{cab.driverName}</p>
                <p className="text-xs text-slate-500">{cab.vehicleNumber}</p>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white/90 px-3 py-2 text-sm text-slate-600">
              {cab.airConditioned ? 'Air Conditioned' : 'Non AC'}
            </div>
          </div>

          <p className="mt-4 text-sm leading-7 text-slate-600">{cab.description}</p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: 'Fare', value: `₹${cab.fare.toLocaleString('en-IN')}` },
              { label: 'Seats', value: `${cab.seats} seats` },
              { label: 'Luggage', value: cab.luggageCapacity },
              { label: 'ETA', value: cab.estimatedArrival }
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">{item.label}</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="rounded-2xl border border-cyan-100 bg-cyan-50 px-3 py-2 text-sm font-semibold text-cyan-800">
              Perfect for premium transfers and comfort-first travel.
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => onSelect(cab.id)}
                className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Select cab
              </button>
              <button
                type="button"
                onClick={() => onBook(cab.id)}
                className={`rounded-full border px-5 py-3 text-sm font-semibold transition ${isBooked ? 'border-cyan-500 bg-cyan-600 text-white hover:bg-cyan-700' : 'border-slate-300 bg-white text-slate-700 hover:border-cyan-400 hover:bg-slate-50'}`}
              >
                {isBooked ? 'Booked' : 'Book Cab'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
