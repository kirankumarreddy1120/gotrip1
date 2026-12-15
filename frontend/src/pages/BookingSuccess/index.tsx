import { useEffect, useRef, useState } from 'react';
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
  selectedPlaces?: string[];
  travelDate?: string;
  travellers?: string | number;
  totalDistance?: string;
  totalDays?: string;
}

export default function BookingSuccessPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addNotification, openDrawer } = useNotifications();
  const { updateBooking, booking } = useApp();
  const state = (location.state as BookingSuccessState | undefined) ?? {};
  const [isTripReminderOpen, setIsTripReminderOpen] = useState(false);
  const reminderShownRef = useRef(false);

  const [bookingId] = useState(() => state.bookingId || 'GT-' + Math.floor(100000 + Math.random() * 900000));

  const tripDetails = {
    bookingId,
    route: state.route ?? booking.route ?? 'Hyderabad → Visakhapatnam',
    travelDate: state.travelDate ?? booking.travelDate ?? 'To be confirmed',
    travellers: state.travellers ?? booking.travellers ?? '1',
    cab: state.selectedCab?.name ?? booking.selectedCab?.name ?? 'Sedan',
    driver: state.selectedCab?.driverName ?? booking.selectedCab?.driverName ?? 'Meera Rao',
    guide: state.selectedGuide?.name ?? booking.selectedGuide?.name ?? 'Sowmya Reddy',
    language: state.selectedLanguage ?? booking.selectedLanguage ?? 'English',
    places: state.selectedPlaces ?? booking.selectedPlaces ?? [],
    totalDays: state.totalDays ?? booking.totalDays ?? `${booking.tripDays ?? 1} day`,
    totalDistance: state.totalDistance ?? booking.totalDistance ?? '0',
    amount: state.totalAmount ?? booking.totalAmount ?? 0,
    paymentMethod: state.paymentMethod ?? booking.paymentMethod ?? 'Paid',
    paymentId: state.paymentId ?? ''
  };

  const downloadTextPdf = (filename: string, title: string, lines: string[]) => {
    const escapePdfText = (value: string) => value.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
    const stream = `BT
/F1 12 Tf
48 790 Td
16 TL
(${escapePdfText(title)}) Tj
0 -30 Td
` + lines.map((line) => `(${escapePdfText(line)}) Tj
0 -20 Td
`).join('');

    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
      '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
      `5 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}ET\nendstream\nendobj\n`
    ];

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    objects.forEach((object) => {
      offsets.push(pdf.length);
      pdf += object;
    });
    const xrefOffset = pdf.length;
    pdf += `xref\n0 6\n0000000000 65535 f \n`;
    for (let index = 1; index <= 5; index += 1) {
      pdf += `${offsets[index].toString().padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

    const blob = new Blob([pdf], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadTicket = () => {
    downloadTextPdf(
      `ticket-${tripDetails.bookingId}.pdf`,
      'GoTrip Travel Ticket',
      [
        `Booking ID: ${tripDetails.bookingId}`,
        `Route: ${tripDetails.route}`,
        `Travel Date: ${tripDetails.travelDate}`,
        `Duration: ${tripDetails.totalDays}`,
        `Travellers: ${tripDetails.travellers}`,
        `Cab: ${tripDetails.cab}`,
        `Driver: ${tripDetails.driver}`,
        `Guide: ${tripDetails.guide}`,
        `Guide Language: ${tripDetails.language}`,
        `Places: ${tripDetails.places.length > 0 ? tripDetails.places.join(', ') : 'As per itinerary'}`,
        `Distance: ${tripDetails.totalDistance}`,
        `Payment Method: ${tripDetails.paymentMethod}`,
        `Amount Paid: INR ${tripDetails.amount.toLocaleString('en-IN')}`,
        `Payment ID: ${tripDetails.paymentId || 'Paid'}`
      ]
    );
    addNotification('Ticket downloaded', 'Your travel ticket with all trip details was downloaded.');
  };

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
    if (!reminderShownRef.current) {
      reminderShownRef.current = true;
      addNotification('Booking confirmed', 'Your trip has been confirmed and the itinerary is ready.');
      addNotification('Payment successful', 'Your payment was processed successfully.');
      setIsTripReminderOpen(true);
    }
  }, []);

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
                <button
                  type="button"
                  onClick={handleDownloadTicket}
                  className="rounded-full bg-cyan-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-500"
                >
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
                <img
                  src="/trip-qr.png"
                  alt="Trip QR code"
                  className="h-40 w-40 rounded-[1.25rem] border border-slate-200 bg-white object-contain p-2"
                />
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
      {isTripReminderOpen ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Trip reminder">
          <div className="w-full max-w-sm rounded-[1.75rem] border border-cyan-200 bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-cyan-100 text-2xl">🔔</div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-700">Trip reminder</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">One reminder is set</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              We will remind you about your upcoming trip and final itinerary.
            </p>
            <button
              type="button"
              onClick={() => setIsTripReminderOpen(false)}
              className="mt-6 w-full rounded-full bg-cyan-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-500"
            >
              Got it
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
