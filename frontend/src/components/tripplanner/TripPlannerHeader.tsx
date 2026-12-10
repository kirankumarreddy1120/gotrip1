interface TripPlannerHeaderProps {
  source: string;
  destination: string;
  travelDate: string;
  travellers: string;
}

export default function TripPlannerHeader({ source, destination, travelDate, travellers }: TripPlannerHeaderProps) {
  const details = [
    { label: 'Source', value: source || 'Hyderabad' },
    { label: 'Destination', value: destination || 'Visakhapatnam' },
    { label: 'Travel Date', value: travelDate || 'Flexible' },
    { label: 'Travellers', value: travellers || '2' }
  ];

  return (
    <section className="rounded-[1.75rem] border border-slate-200 bg-white/90 p-6 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.1)] sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-700">Your Journey</p>
          <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">Trip overview</h2>
        </div>
        <div className="inline-flex rounded-full border border-cyan-200 bg-cyan-50/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">
          Personalized itinerary
        </div>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {details.map((detail) => (
          <div key={detail.label} className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06)]">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">{detail.label}</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{detail.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
