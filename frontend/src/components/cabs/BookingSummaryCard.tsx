interface BookingSummaryCardProps {
  route: string;
  selectedCab: {
    name: string;
    driverName: string;
    fare: number;
    estimatedArrival: string;
    vehicleNumber: string;
  };
  distanceFee: number;
  serviceFee: number;
  totalPrice: number;
  onConfirm: () => void;
  isConfirmed: boolean;
}

export default function BookingSummaryCard({ route, selectedCab, distanceFee, serviceFee, totalPrice, onConfirm, isConfirmed }: BookingSummaryCardProps) {
  return (
    <aside className="rounded-[1.75rem] border border-slate-200 bg-slate-950 p-5 text-white shadow-[0_20px_70px_-28px_rgba(2,6,23,0.7)] lg:sticky lg:top-6">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Booking summary</p>
      <h3 className="mt-2 text-2xl font-semibold">Your selected ride</h3>

      <div className="mt-6 space-y-3">
        <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">Route</p>
          <p className="mt-2 text-sm leading-6 text-slate-100">{route}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">Selected cab</p>
          <p className="mt-2 text-sm leading-6 text-slate-100">{selectedCab.name} • {selectedCab.driverName}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">Cab fare</p>
          <p className="mt-2 text-sm leading-6 text-slate-100">₹{selectedCab.fare.toLocaleString('en-IN')}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">Distance fee</p>
          <p className="mt-2 text-sm leading-6 text-slate-100">₹{distanceFee.toLocaleString('en-IN')}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">Service fee</p>
          <p className="mt-2 text-sm leading-6 text-slate-100">₹{serviceFee.toLocaleString('en-IN')}</p>
        </div>
        <div className="rounded-2xl border border-cyan-400/30 bg-cyan-500/15 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-cyan-300">Total</p>
          <p className="mt-2 text-2xl font-semibold text-white">₹{totalPrice.toLocaleString('en-IN')}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onConfirm}
        disabled={isConfirmed}
        className={`mt-6 w-full rounded-full px-4 py-3 text-sm font-semibold transition ${isConfirmed ? 'bg-cyan-600 text-white' : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'}`}
      >
        {isConfirmed ? 'Booking confirmed' : 'Continue to guide booking'}
      </button>

      <div className="mt-4 rounded-2xl border border-white/10 bg-white/10 p-3 text-sm text-slate-300">
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">Pickup preview</p>
        <p className="mt-2">{selectedCab.vehicleNumber} • ETA {selectedCab.estimatedArrival}</p>
      </div>
    </aside>
  );
}
