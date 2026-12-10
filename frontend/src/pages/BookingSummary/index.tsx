import { useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../hooks/useApp';

interface CabSummaryState {
  name?: string;
  driverName?: string;
  fare?: number;
  estimatedArrival?: string;
  vehicleNumber?: string;
}

interface GuideSummaryState {
  name?: string;
  experience?: string;
  pricePerDay?: number;
  rating?: number;
}

interface BookingSummaryState {
  selectedPlaces?: string[];
  totalDistance?: string;
  totalDays?: string;
  budget?: string;
  fuel?: string;
  hotelNights?: string;
  route?: string;
  selectedCab?: CabSummaryState;
  selectedGuide?: GuideSummaryState;
  selectedLanguage?: string;
  tripDays?: number;
  travellerName?: string;
  travellerEmail?: string;
  travellerPhone?: string;
}

export default function BookingSummaryPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as BookingSummaryState | undefined) ?? {};
  const { booking, updateBooking, loggedInUser, selectedCab, selectedGuide } = useApp();

  const travelDays = useMemo(() => {
    const parsed = Number((state.tripDays ?? state.totalDays ?? '1 day').toString().match(/\d+/)?.[0] || '1');
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  }, [state.tripDays, state.totalDays]);

  const cabCost = Number(state.selectedCab?.fare ?? 0);
  const guideCost = Number(state.selectedGuide?.pricePerDay ?? 0) * travelDays;
  const hotelEstimate = 12000 + travelDays * 1800;
  const subtotal = cabCost + guideCost + hotelEstimate;
  const taxes = Math.round(subtotal * 0.12);
  const grandTotal = subtotal + taxes;
  const selectedAttractions = (state.selectedPlaces && state.selectedPlaces.length > 0)
    ? state.selectedPlaces
    : ['Hyderabad', 'Srisailam', 'Nagarjuna Sagar', 'Vijayawada', 'Visakhapatnam'];

  useEffect(() => {
    const nextBooking = {
      route: state.route ?? booking.route,
      selectedPlaces: state.selectedPlaces ?? booking.selectedPlaces,
      totalDistance: state.totalDistance ?? booking.totalDistance,
      totalDays: state.totalDays ?? booking.totalDays,
      selectedCab: state.selectedCab ?? selectedCab ?? booking.selectedCab,
      selectedGuide: state.selectedGuide ?? selectedGuide ?? booking.selectedGuide,
      selectedLanguage: state.selectedLanguage ?? booking.selectedLanguage,
      tripDays: travelDays,
      totalAmount: grandTotal,
      status: 'draft' as const
    };

    updateBooking(nextBooking);
  }, [booking.route, booking.selectedCab, booking.selectedGuide, booking.selectedLanguage, booking.selectedPlaces, booking.totalDays, booking.totalDistance, grandTotal, selectedCab, selectedGuide, state.route, state.selectedCab, state.selectedGuide, state.selectedLanguage, state.selectedPlaces, state.totalDays, state.totalDistance, travelDays, updateBooking]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(6,182,212,0.12),_transparent_35%),linear-gradient(135deg,_#f8fafc_0%,_#ffffff_100%)] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="rounded-[1.75rem] border border-slate-200 bg-white/90 p-6 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.1)]">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-700">Step 3: Review & Confirm</p>
          <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">Booking summary</h1>
          <p className="mt-2 text-sm text-slate-600">Review your traveller profile, route, selected services, and the final estimate before checkout.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <section className="rounded-[1.6rem] border border-slate-200 bg-white p-6 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.08)]">
              <h2 className="text-xl font-bold text-slate-900">Traveller details</h2>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06)]">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">Traveller name</p>
                  <p className="mt-3 text-base font-semibold text-slate-900">{state.travellerName ?? loggedInUser?.fullName ?? 'Aarohi Sharma'}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06)]">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">Email</p>
                  <p className="mt-3 text-base font-semibold text-slate-900">{state.travellerEmail ?? loggedInUser?.email ?? 'aarohi@example.com'}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06)] md:col-span-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">Contact number</p>
                  <p className="mt-3 text-base font-semibold text-slate-900">{state.travellerPhone ?? loggedInUser?.phone ?? '+91 98765 43210'}</p>
                </div>
              </div>
            </section>

            <section className="rounded-[1.6rem] border border-slate-200 bg-white p-6 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.08)]">
              <h2 className="text-xl font-bold text-slate-900">Selected route</h2>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06)]">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">Route</p>
                  <p className="mt-3 text-base font-semibold text-slate-900">{state.route ?? 'Hyderabad → Visakhapatnam'}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06)]">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">Estimated travel days</p>
                  <p className="mt-3 text-base font-semibold text-slate-900">{travelDays} day{travelDays > 1 ? 's' : ''}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.06)] md:col-span-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">Selected attractions</p>
                  <p className="mt-3 text-base font-semibold text-slate-900">{selectedAttractions.join(' • ')}</p>
                </div>
              </div>
            </section>

            <section className="rounded-[1.6rem] border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-semibold text-slate-900">Selected services</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Selected cab</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{state.selectedCab?.name ?? 'Sedan'} • {state.selectedCab?.driverName ?? 'Meera Rao'}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Selected guide</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{state.selectedGuide?.name ?? 'Sowmya Reddy'} • {state.selectedLanguage ?? 'English'}</p>
                </div>
              </div>
            </section>
          </div>

          <aside className="rounded-[1.75rem] border border-slate-200 bg-slate-950 p-5 text-white shadow-[0_20px_70px_-28px_rgba(2,6,23,0.7)] lg:sticky lg:top-6">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Cost breakdown</p>
            <h3 className="mt-2 text-2xl font-semibold">Estimated charges</h3>

            <div className="mt-6 space-y-3">
              <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Cab cost</span>
                  <span>₹{cabCost.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Guide cost</span>
                  <span>₹{guideCost.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Hotel estimate</span>
                  <span>₹{hotelEstimate.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Taxes</span>
                  <span>₹{taxes.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <div className="rounded-2xl border border-cyan-400/30 bg-cyan-500/15 p-3">
                <div className="flex items-center justify-between text-lg font-semibold">
                  <span>Grand total</span>
                  <span>₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <button
                onClick={() => navigate(-1)}
                className="rounded-full border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Edit Booking
              </button>
              <button
                onClick={() => {
                  updateBooking({
                    route: state.route ?? booking.route,
                    selectedPlaces: state.selectedPlaces ?? booking.selectedPlaces,
                    totalDistance: state.totalDistance ?? booking.totalDistance,
                    totalDays: state.totalDays ?? booking.totalDays,
                    selectedCab: state.selectedCab ?? selectedCab ?? booking.selectedCab,
                    selectedGuide: state.selectedGuide ?? selectedGuide ?? booking.selectedGuide,
                    selectedLanguage: state.selectedLanguage ?? booking.selectedLanguage,
                    tripDays: travelDays,
                    totalAmount: grandTotal,
                    status: 'pending'
                  });
                  navigate('/payment', { state });
                }}
                className="rounded-full bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
              >
                Proceed to Payment
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
