import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import CabOptionCard from '../../components/cabs/CabOptionCard';
import BookingSummaryCard from '../../components/cabs/BookingSummaryCard';
import { mockCabOptions } from '../../data/mockCabs';
import { useApp } from '../../hooks/useApp';

interface TripSummaryState {
  selectedPlaces?: string[];
  totalDistance?: string;
  totalDays?: string;
  budget?: string;
  fuel?: string;
  hotelNights?: string;
  route?: string;
}

export default function CabBookingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const tripSummary = (location.state as TripSummaryState | undefined) ?? {};
  const { selectedCab: selectedCabFromContext, setSelectedCab, updateBooking } = useApp();
  const [selectedCabId, setSelectedCabId] = useState<number>(selectedCabFromContext ? Number(selectedCabFromContext.id ?? 2) : 2);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [confirmedCabId, setConfirmedCabId] = useState<number | null>(null);

  const selectedCabOption = mockCabOptions.find((cab) => cab.id === selectedCabId) ?? mockCabOptions[1];

  const totalPrice = useMemo(() => {
    const distanceValue = Number((tripSummary.totalDistance ?? '0').replace(/[^\d.]/g, '') || '0');
    const distanceFee = Math.round(distanceValue * 0.02);
    return selectedCabOption.fare + distanceFee + 250;
  }, [selectedCabOption.fare, tripSummary.totalDistance]);

  useEffect(() => {
    if (selectedCabFromContext?.id) {
      setSelectedCabId(Number(selectedCabFromContext.id));
    }
  }, [selectedCabFromContext?.id]);

  const handleBookCab = (cabId: number) => {
    const chosenCab = mockCabOptions.find((cab) => cab.id === cabId) ?? mockCabOptions[1];
    setSelectedCabId(cabId);
    setConfirmedCabId(cabId);
    setIsConfirmed(true);
    setSelectedCab({
      id: chosenCab.id.toString(),
      name: chosenCab.name,
      driverName: chosenCab.driverName,
      fare: chosenCab.fare,
      estimatedArrival: chosenCab.estimatedArrival,
      vehicleNumber: chosenCab.vehicleNumber
    });
    updateBooking({
      status: 'pending',
      route: tripSummary.route ?? 'Hyderabad → Visakhapatnam',
      totalDistance: tripSummary.totalDistance,
      totalDays: tripSummary.totalDays,
      budget: tripSummary.budget,
      fuel: tripSummary.fuel,
      hotelNights: tripSummary.hotelNights,
      selectedCab: {
        id: chosenCab.id.toString(),
        name: chosenCab.name,
        driverName: chosenCab.driverName,
        fare: chosenCab.fare,
        estimatedArrival: chosenCab.estimatedArrival,
        vehicleNumber: chosenCab.vehicleNumber
      }
    });
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(6,182,212,0.12),_transparent_35%),linear-gradient(135deg,_#f8fafc_0%,_#ffffff_100%)] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col gap-4 rounded-[1.75rem] border border-slate-200 bg-white/90 p-6 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.1)] sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-700">Step 1: Cab selection</p>
            <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">Choose your ride</h1>
            <p className="mt-2 text-sm text-slate-600">Premium transfers with live pricing and instant confirmation.</p>
          </div>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center rounded-full border border-slate-300 bg-white/60 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-white hover:border-cyan-400"
          >
            ← Back
          </button>
        </div>

        {isConfirmed ? (
          <div className="rounded-[1.5rem] border border-emerald-200 bg-emerald-50/80 p-4 shadow-[0_4px_12px_-4px_rgba(16,185,129,0.2)]">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.3em]">Booking confirmed</p>
                <h2 className="mt-1 text-xl font-semibold">Your {selectedCabOption.name} cab is ready for pickup</h2>
                <p className="mt-1 text-sm text-cyan-800">Driver {selectedCabOption.driverName} will arrive in {selectedCabOption.estimatedArrival} and your total is ₹{totalPrice.toLocaleString('en-IN')}.</p>
              </div>
              <div className="rounded-full bg-white px-3 py-2 text-sm font-semibold text-cyan-800">
                {selectedCabOption.vehicleNumber}
              </div>
            </div>
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-4">
            {mockCabOptions.map((cab) => {
              const isSelected = selectedCabId === cab.id;
              const isBooked = isConfirmed && confirmedCabId === cab.id;

              return (
                <CabOptionCard
                  key={cab.id}
                  cab={cab}
                  isSelected={isSelected}
                  onSelect={setSelectedCabId}
                  onBook={handleBookCab}
                  isBooked={isBooked}
                />
              );
            })}
          </div>

          <BookingSummaryCard
            route={tripSummary.route ?? 'Hyderabad → Visakhapatnam'}
            selectedCab={{
              name: selectedCabOption.name,
              driverName: selectedCabOption.driverName,
              fare: selectedCabOption.fare,
              estimatedArrival: selectedCabOption.estimatedArrival,
              vehicleNumber: selectedCabOption.vehicleNumber
            }}
            distanceFee={Math.round(Number((tripSummary.totalDistance ?? '0').replace(/[^\d.]/g, '') || '0') * 0.02)}
            serviceFee={250}
            totalPrice={totalPrice}
            onConfirm={() => {
              handleBookCab(selectedCabId);
              navigate('/guide-booking', {
                state: {
                  ...tripSummary,
                  selectedCab: {
                    name: selectedCabOption.name,
                    driverName: selectedCabOption.driverName,
                    fare: selectedCabOption.fare,
                    estimatedArrival: selectedCabOption.estimatedArrival,
                    vehicleNumber: selectedCabOption.vehicleNumber
                  }
                }
              });
            }}
            isConfirmed={isConfirmed}
          />
        </div>
      </div>
    </div>
  );
}
