import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import { useApp } from '../../hooks/useApp';
import { travellerApi } from '../../hooks/useTravellerApi';

interface BookingSuccessState {
  route?: string;
  selectedCab?: {
    name?: string;
    driverName?: string;
  };
  selectedGuide?: {
    name?: string;
  };
  selectedLanguage?: string;
  totalAmount?: number;
  paymentMethod?: string;
  bookingId?: string;
  paymentId?: string;
  paymentStatus?: string;
}

export default function BookingSuccessPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addNotification, openDrawer } = useNotifications();
  const { updateBooking, booking } = useApp();
  const state = (location.state as BookingSuccessState | undefined) ?? {};

  const bookingId = state.bookingId || 'GT-' + Math.floor(100000 + Math.random() * 900000);

  const handleDownloadInvoice = async () => {
    if (!state.paymentId) {
      addNotification('Invoice unavailable', 'Payment details were not received yet.');
      return;
    }

    try {
      const blob = await travellerApi.downloadInvoice(state.paymentId);
      const url = window.URL.createObjectURL(blob as unknown as Blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${state.paymentId}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
      addNotification('Invoice downloaded', 'Your invoice has been downloaded successfully.');
    } catch {
      addNotification('Invoice download failed', 'We could not download the invoice right now.');
    }
  };

  useEffect(() => {
    updateBooking({
      id: bookingId,
      status: 'pending',
      route: state.route ?? booking.route,
      selectedCab: state.selectedCab ?? booking.selectedCab,
      selectedGuide: state.selectedGuide ?? booking.selectedGuide,
      selectedLanguage: state.selectedLanguage ?? booking.selectedLanguage,
      totalAmount: state.totalAmount ?? booking.totalAmount,
      paymentMethod: state.paymentMethod ?? booking.paymentMethod,
      travelDate: booking.travelDate,
      travellers: booking.travellers,
      selectedPlaces: booking.selectedPlaces,
      totalDistance: booking.totalDistance,
      totalDays: booking.totalDays,
      budget: booking.budget,
      fuel: booking.fuel,
      hotelNights: booking.hotelNights,
      updatedAt: new Date().toISOString()
    });
    addNotification('Booking confirmed', 'Your trip has been confirmed and the itinerary is ready.');
    addNotification('Payment successful', 'Your payment was processed successfully.');
    addNotification('Trip reminder', 'A reminder has been scheduled for your upcoming travel day.');
  }, [addNotification, booking.budget, booking.fuel, booking.hotelNights, booking.paymentMethod, booking.route, booking.selectedCab, booking.selectedGuide, booking.selectedLanguage, booking.totalAmount, booking.totalDays, booking.totalDistance, booking.travelDate, booking.travellers, booking.selectedPlaces, bookingId, state.paymentMethod, state.route, state.selectedCab, state.selectedGuide, state.selectedLanguage, state.totalAmount, updateBooking]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(6,182,212,0.12),_transparent_35%),linear-gradient(135deg,_#f8fafc_0%,_#ffffff_100%)] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[80vh] max-w-6xl items-center justify-center">
        <div className="w-full overflow-hidden rounded-[2rem] border border-cyan-200 bg-white shadow-[0_30px_80px_-35px_rgba(6,182,212,0.45)]">
          <div className="bg-gradient-to-r from-cyan-600 via-sky-600 to-cyan-500 px-6 py-8 text-white sm:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-100">Booking confirmed</p>
                <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Your journey is now locked in</h1>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-cyan-50">
                  Everything is set for your trip. Keep this confirmation handy for pickup, guide arrival, and travel checkpoints.
                </p>
              </div>
              <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/40 bg-white/15 text-4xl shadow-[0_0_0_12px_rgba(255,255,255,0.12)]">
                <div className="absolute inset-0 animate-ping rounded-full bg-white/20" />
                <span className="relative text-4xl font-semibold">✓</span>
              </div>
            </div>
          </div>

          <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-4">
              <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Booking ID</p>
                    <p className="mt-2 text-xl font-semibold text-slate-900">{bookingId}</p>
                  </div>
                  <div className="rounded-full border border-cyan-200 bg-cyan-100 px-3 py-1 text-sm font-semibold text-cyan-800">
                    {state.paymentMethod ?? 'Paid'}
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[1.25rem] border border-slate-200 bg-white p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Route</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{state.route ?? 'Hyderabad → Visakhapatnam'}</p>
                </div>
                <div className="rounded-[1.25rem] border border-slate-200 bg-white p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Amount paid</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">₹{(state.totalAmount ?? 0).toLocaleString('en-IN')}</p>
                </div>
                <div className="rounded-[1.25rem] border border-slate-200 bg-white p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Cab</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{state.selectedCab?.name ?? 'Sedan'} • {state.selectedCab?.driverName ?? 'Meera Rao'}</p>
                </div>
                <div className="rounded-[1.25rem] border border-slate-200 bg-white p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Guide</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">{state.selectedGuide?.name ?? 'Sowmya Reddy'} • {state.selectedLanguage ?? 'English'}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button className="rounded-full bg-cyan-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-500">
                  Download Ticket
                </button>
                <button
                  onClick={handleDownloadInvoice}
                  className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-cyan-200 hover:bg-cyan-50"
                >
                  Download Invoice
                </button>
                <button className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-cyan-200 hover:bg-cyan-50">
                  Share Trip
                </button>
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Travel pass</p>
                  <h2 className="mt-2 text-xl font-semibold text-slate-900">Scan to access trip details</h2>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-center rounded-[1.5rem] border border-dashed border-slate-300 bg-white p-6">
                <div className="flex h-40 w-40 items-center justify-center rounded-[1.25rem] border border-slate-200 bg-[radial-gradient(circle,_rgba(6,182,212,0.18),_transparent_70%)] text-center text-sm font-semibold text-slate-700">
                  QR Code
                  <br />
                  Placeholder
                </div>
              </div>

              <div className="mt-6">
                <button
                  onClick={() => openDrawer()}
                  className="mb-3 w-full rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-cyan-200 hover:bg-cyan-50"
                >
                  Open notifications
                </button>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="w-full rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
