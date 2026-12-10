import { useNavigate } from 'react-router-dom';

interface TripSummaryCardProps {
  selectedPlaces: string[];
  totalDistance: string;
  totalDays: string;
  budget: string;
  fuel: string;
  hotelNights: string;
}

export default function TripSummaryCard({
  selectedPlaces,
  totalDistance,
  totalDays,
  budget,
  fuel,
  hotelNights
}: TripSummaryCardProps) {
  const navigate = useNavigate();
  const summaryItems = [
    { label: 'Selected places', value: selectedPlaces.length > 0 ? selectedPlaces.join(' • ') : 'No stops selected yet' },
    { label: 'Total distance', value: totalDistance },
    { label: 'Total travelling days', value: totalDays },
    { label: 'Estimated budget', value: budget },
    { label: 'Estimated fuel', value: fuel },
    { label: 'Estimated hotel nights', value: hotelNights }
  ];

  return (
    <aside className="rounded-[1.75rem] border border-slate-200 bg-slate-950 p-5 text-white shadow-[0_20px_70px_-28px_rgba(2,6,23,0.7)] lg:sticky lg:top-6">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Trip summary</p>
      <h3 className="mt-2 text-2xl font-semibold">Your curated route</h3>

      <div className="mt-6 space-y-3">
        {summaryItems.map((item) => (
          <div key={item.label} className="rounded-2xl border border-white/10 bg-white/10 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">{item.label}</p>
            <p className="mt-2 text-sm leading-6 text-slate-100">{item.value}</p>
          </div>
        ))}
      </div>

      <button
        onClick={() => navigate('/cab-booking', {
          state: {
            selectedPlaces,
            totalDistance,
            totalDays,
            budget,
            fuel,
            hotelNights,
            route: 'Hyderabad → Visakhapatnam'
          }
        })}
        className="mt-6 w-full rounded-full bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
      >
        Continue to Cab Booking
      </button>
    </aside>
  );
}
