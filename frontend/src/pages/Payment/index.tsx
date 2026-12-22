import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import QRCode from 'qrcode';
import { useNotifications } from '../../context/NotificationContext';
import { useApp } from '../../hooks/useApp';
import { useTravellerApi, travellerApi } from '../../hooks/useTravellerApi';
import { calculatePaymentBreakdown } from '../../utils/paymentFlow';
import { createUpiPaymentUri } from '../../utils/upiPayment';

interface PaymentSummaryState {
  selectedPlaces?: string[];
  route?: string;
  travelDate?: string;
  travelStartDate?: string;
  travelEndDate?: string;
  travellers?: string | number;
  selectedCab?: {
    name?: string;
    driverName?: string;
    fare?: number;
  };
  selectedGuide?: {
    name?: string;
    pricePerDay?: number;
  };
  selectedLanguage?: string;
  totalDays?: string;
  totalDistance?: string | number;
  tripDays?: number;
}

export default function PaymentPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addNotification } = useNotifications();
  const { booking, updateBooking, selectedCab, selectedGuide } = useApp();
  const state = (location.state as PaymentSummaryState | undefined) ?? {};
  const { data: touristPlacesData } = useTravellerApi({ request: () => travellerApi.getTouristPlaces({ limit: 5, page: 1 }), dependencies: [] });

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardName, setCardName] = useState('Aarohi Sharma');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [expiry, setExpiry] = useState('12/28');
  const [cvv, setCvv] = useState('123');
  const [upiQrDataUrl, setUpiQrDataUrl] = useState('');
  const [upiQrError, setUpiQrError] = useState('');

  const travelDays = useMemo(() => {
    const parsed = Number((state.tripDays ?? state.totalDays ?? '1 day').toString().match(/\d+/)?.[0] || '1');
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  }, [state.tripDays, state.totalDays]);

  const cabCost = Number(booking.selectedCab?.fare ?? state.selectedCab?.fare ?? selectedCab?.fare ?? 0);
  const guideCost = Number(booking.selectedGuide?.pricePerDay ?? state.selectedGuide?.pricePerDay ?? selectedGuide?.pricePerDay ?? 0) * travelDays;
  const hotelEstimate = 12000 + travelDays * 1800;
  const paymentBreakdown = useMemo(() => calculatePaymentBreakdown({ cabCost, guideCost, hotelEstimate }), [cabCost, guideCost, hotelEstimate]);
  const gst = paymentBreakdown.gst;
  const grandTotal = paymentBreakdown.grandTotal;
  const upiPaymentUri = useMemo(() => createUpiPaymentUri(grandTotal), [grandTotal]);
  const touristPlaceIds = useMemo(() => {
    const normalized = (((touristPlacesData as { success?: boolean; data?: Array<{ _id?: string }> } | undefined)?.data ?? (touristPlacesData as unknown as Array<{ _id?: string }> | undefined) ?? [])) as Array<{ _id?: string }>;
    const ids = normalized.map((place) => place._id).filter(Boolean) as string[];
    return ids.length > 0 ? ids : ['507f1f77bcf86cd799439011'];
  }, [touristPlacesData]);

  const routeSegments = useMemo(() => {
    const routeText = state.route ?? booking.route ?? 'Route unavailable';
    return routeText.split('→').map((segment) => segment.trim()).filter(Boolean);
  }, [booking.route, state.route]);

  const source = routeSegments[0] ?? 'Hyderabad';
  const destination = routeSegments[routeSegments.length - 1] ?? 'Visakhapatnam';

  useEffect(() => {
    let isCurrent = true;
    setUpiQrError('');
    QRCode.toDataURL(upiPaymentUri, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 224,
      color: { dark: '#0f172a', light: '#ffffff' }
    })
      .then((dataUrl) => {
        if (isCurrent) setUpiQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (isCurrent) setUpiQrError('Unable to generate the UPI QR code.');
      });

    return () => {
      isCurrent = false;
    };
  }, [upiPaymentUri]);

  const openCheckout = () => {
    setCheckoutError('');
    setIsCheckoutOpen(true);
  };

  const handleConfirmPayment = async () => {
    if ((paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card') &&
      (!cardName.trim() || cardNumber.replace(/\s/g, '').length < 12 || expiry.trim().length < 4 || cvv.length < 3)) {
      setCheckoutError('Enter complete cardholder, card, expiry, and CVV details.');
      return;
    }

    setIsProcessing(true);

    try {
      const bookingPayload = {
        source,
        destination,
        driverName: booking.selectedCab?.driverName ?? state.selectedCab?.driverName ?? selectedCab?.driverName,
        guideName: booking.selectedGuide?.name ?? state.selectedGuide?.name ?? selectedGuide?.name,
        travelStartDate: state.travelStartDate ?? booking.travelStartDate ?? new Date().toISOString(),
        travelEndDate: state.travelEndDate ?? booking.travelEndDate ?? new Date(Date.now() + travelDays * 24 * 60 * 60 * 1000).toISOString(),
        totalDays: travelDays,
        cabType: booking.selectedCab?.name ?? state.selectedCab?.name ?? selectedCab?.name ?? 'Sedan',
        guideLanguage: state.selectedLanguage ?? booking.selectedLanguage ?? 'English',
        selectedTouristPlaces: touristPlaceIds,
        totalDistance: Number((booking.totalDistance ?? state.totalDistance ?? '0').toString().replace(/[^\d.]/g, '') || '0'),
        estimatedTime: `${Math.max(1, travelDays * 4)}h`,
        cabCharges: cabCost,
        guideCharges: guideCost,
        tourCharges: hotelEstimate,
        gst
      };

      const bookingResponse = await travellerApi.createBooking(bookingPayload as Record<string, unknown>);
      const createdBooking = ((bookingResponse as { success?: boolean; data?: { booking?: Record<string, unknown>; summary?: Record<string, unknown> } } | undefined)?.data?.booking ?? bookingResponse) as Record<string, unknown> | undefined;
      const createdBookingId = (createdBooking?.bookingId as string | undefined) || (createdBooking?._id as string | undefined) || '';

      if (!createdBookingId) {
        throw new Error('Booking was not created successfully.');
      }

      const paymentOrderResponse = await travellerApi.createPaymentOrder({
        bookingId: createdBookingId,
        paymentMethod,
        paymentGateway: 'manual'
      });
      const paymentOrder = ((paymentOrderResponse as { success?: boolean; data?: Record<string, unknown> } | undefined)?.data ?? paymentOrderResponse) as Record<string, unknown> | undefined;
      const paymentId = (paymentOrder?.orderId as string | undefined) || (paymentOrder?.paymentId as string | undefined) || '';

      if (!paymentId) {
        throw new Error('Payment order could not be created.');
      }

      const paymentSuccessResponse = await travellerApi.confirmPayment({
        paymentId,
        transactionId: `${paymentId}-txn`,
        paymentMethod,
        paymentGateway: 'manual'
      });
      const confirmation = ((paymentSuccessResponse as { success?: boolean; data?: Record<string, unknown> } | undefined)?.data ?? paymentSuccessResponse) as Record<string, unknown> | undefined;

      updateBooking({
        id: createdBookingId,
        status: 'pending',
        route: state.route ?? booking.route,
        selectedCab: booking.selectedCab ?? state.selectedCab ?? selectedCab ?? undefined,
        selectedGuide: booking.selectedGuide ?? state.selectedGuide ?? selectedGuide ?? undefined,
        selectedLanguage: state.selectedLanguage ?? booking.selectedLanguage,
        totalAmount: grandTotal,
        paymentMethod,
        tripDays: travelDays,
        travelDate: booking.travelDate,
        travellers: booking.travellers,
        selectedPlaces: booking.selectedPlaces,
        totalDistance: booking.totalDistance,
        totalDays: booking.totalDays,
        budget: booking.budget,
        fuel: booking.fuel,
        hotelNights: booking.hotelNights
      });

      addNotification('Payment successful', 'Your payment was completed successfully.');
      addNotification('Driver assigned', `Driver ${booking.selectedCab?.driverName ?? state.selectedCab?.driverName ?? selectedCab?.driverName ?? 'Meera Rao'} is ready for your pickup.`);
      addNotification('Guide assigned', `Guide ${booking.selectedGuide?.name ?? state.selectedGuide?.name ?? selectedGuide?.name ?? 'Sowmya Reddy'} is assigned to your trip.`);
      addNotification('Trip reminder', 'One trip reminder is set for your upcoming travel day.');
      setIsCheckoutOpen(false);
      navigate('/booking-success', {
        state: {
          route: state.route ?? booking.route,
          selectedCab: booking.selectedCab ?? state.selectedCab ?? selectedCab ?? undefined,
          selectedGuide: booking.selectedGuide ?? state.selectedGuide ?? selectedGuide ?? undefined,
          selectedLanguage: state.selectedLanguage ?? booking.selectedLanguage,
          totalAmount: grandTotal,
          paymentMethod,
          bookingId: createdBookingId,
          paymentId,
          selectedPlaces: booking.selectedPlaces,
          travelDate: booking.travelDate,
          travellers: booking.travellers,
          totalDistance: booking.totalDistance,
          totalDays: booking.totalDays,
          paymentStatus: (confirmation?.paymentStatus as string | undefined) || 'paid'
        }
      });
    } catch (err) {
      addNotification('Payment update failed', 'We could not complete your payment yet. Please try again.');
      setIsProcessing(false);
    }
  };

  const paymentOptions = ['UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Wallet'];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(6,182,212,0.12),_transparent_35%),linear-gradient(135deg,_#f8fafc_0%,_#ffffff_100%)] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-[1.75rem] border border-slate-200 bg-white/90 p-6 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.1)]">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-700">Premium payment</p>
          <h1 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">Secure checkout for your trip</h1>
          <p className="mt-2 text-sm text-slate-600">Choose a payment method, review your booking, and confirm your premium itinerary in seconds.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-4">
            <section className="rounded-[1.6rem] border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-semibold text-slate-900">Payment methods</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {paymentOptions.map((method) => (
                  <button
                    key={method}
                    onClick={() => {
                      setPaymentMethod(method);
                      setCheckoutError('');
                      if (method === 'UPI') {
                        setIsCheckoutOpen(true);
                      }
                    }}
                    className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition ${paymentMethod === method ? 'border-cyan-400 bg-cyan-50 text-cyan-800' : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-200 hover:bg-cyan-50'}`}
                  >
                    {method}
                  </button>
                ))}
              </div>

              <div className="mt-5 rounded-[1.25rem] border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-900">{paymentMethod} selected</p>
                <p className="mt-2 text-sm text-slate-600">Your booking will be secured instantly and you’ll receive a confirmation on your phone.</p>
              </div>

              {(paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card') ? (
                <div className="mt-5 rounded-[1.5rem] border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 p-5 text-white shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-slate-400">Premium card</p>
                      <p className="mt-2 text-lg font-semibold">{paymentMethod}</p>
                    </div>
                    <div className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]">GoTrip</div>
                  </div>

                  <div className="mt-6 space-y-4">
                    <label className="block text-sm">
                      <span className="mb-2 block text-slate-400">Cardholder name</span>
                      <input
                        value={cardName}
                        onChange={(event) => setCardName(event.target.value)}
                        className="w-full rounded-2xl border border-white/10 bg-white/10 px-3 py-3 text-white outline-none placeholder:text-slate-400"
                        placeholder="Cardholder name"
                      />
                    </label>

                    <label className="block text-sm">
                      <span className="mb-2 block text-slate-400">Card number</span>
                      <input
                        value={cardNumber}
                        onChange={(event) => setCardNumber(event.target.value)}
                        className="w-full rounded-2xl border border-white/10 bg-white/10 px-3 py-3 text-white outline-none placeholder:text-slate-400"
                        placeholder="1234 5678 9012 3456"
                      />
                    </label>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block text-sm">
                        <span className="mb-2 block text-slate-400">Expiry</span>
                        <input
                          value={expiry}
                          onChange={(event) => setExpiry(event.target.value)}
                          className="w-full rounded-2xl border border-white/10 bg-white/10 px-3 py-3 text-white outline-none placeholder:text-slate-400"
                          placeholder="MM/YY"
                        />
                      </label>
                      <label className="block text-sm">
                        <span className="mb-2 block text-slate-400">CVV</span>
                        <input
                          value={cvv}
                          onChange={(event) => setCvv(event.target.value)}
                          className="w-full rounded-2xl border border-white/10 bg-white/10 px-3 py-3 text-white outline-none placeholder:text-slate-400"
                          placeholder="123"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              ) : null}
            </section>

            <section className="rounded-[1.6rem] border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-semibold text-slate-900">Booking details</h2>
              <div className="mt-4 space-y-3 text-sm text-slate-700">
                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3">
                  <span>Route</span>
                  <span className="font-semibold text-slate-900">{state.route ?? booking.route ?? 'Route unavailable'}</span>
                </div>
                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3">
                  <span>Selected cab</span>
                  <span className="font-semibold text-slate-900">{state.selectedCab?.name ?? 'Sedan'}</span>
                </div>
                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3">
                  <span>Selected guide</span>
                  <span className="font-semibold text-slate-900">{state.selectedGuide?.name ?? 'Sowmya Reddy'}</span>
                </div>
                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3">
                  <span>Language</span>
                  <span className="font-semibold text-slate-900">{state.selectedLanguage ?? 'English'}</span>
                </div>
              </div>
            </section>
          </div>

          <aside className="rounded-[1.75rem] border border-slate-200 bg-slate-950 p-5 text-white shadow-[0_20px_70px_-28px_rgba(2,6,23,0.7)] lg:sticky lg:top-6">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Final amount</p>
            <h3 className="mt-2 text-2xl font-semibold">Pay securely</h3>

            <div className="mt-6 space-y-3">
              <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Cab</span>
                  <span>₹{cabCost.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Guide</span>
                  <span>₹{guideCost.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Hotel</span>
                  <span>₹{hotelEstimate.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">GST</span>
                  <span>₹{gst.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <div className="rounded-2xl border border-cyan-400/30 bg-cyan-500/15 p-3">
                <div className="flex items-center justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span>₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => navigate('/booking-summary', { state })}
              className="mt-6 w-full rounded-full border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Back to summary
            </button>
            <button
              onClick={openCheckout}
              disabled={isProcessing}
              className={`mt-3 w-full rounded-full px-4 py-3 text-sm font-semibold transition ${isProcessing ? 'bg-cyan-700 text-white' : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'}`}
            >
              {isProcessing ? 'Processing payment…' : 'Pay Now'}
            </button>

            {isProcessing ? (
              <div className="mt-4 flex items-center justify-center gap-3 rounded-2xl border border-cyan-200 bg-cyan-50 px-4 py-4 text-sm font-semibold text-cyan-800">
                <span className="h-3 w-3 animate-bounce rounded-full bg-cyan-500" />
                <span className="h-3 w-3 animate-bounce rounded-full bg-cyan-500 [animation-delay:120ms]" />
                <span className="h-3 w-3 animate-bounce rounded-full bg-cyan-500 [animation-delay:240ms]" />
                <span className="ml-2">Securing your booking</span>
              </div>
            ) : null}
          </aside>
        </div>
      </div>

      {isCheckoutOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Payment checkout">
          <div className="w-full max-w-md rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-700">Secure checkout</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">Pay ₹{grandTotal.toLocaleString('en-IN')}</h2>
              </div>
              <button type="button" onClick={() => !isProcessing && setIsCheckoutOpen(false)} className="rounded-full border border-slate-200 px-3 py-1.5 text-slate-500 hover:bg-slate-100" aria-label="Close checkout">×</button>
            </div>

            {paymentMethod === 'UPI' ? (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
                <p className="text-sm font-semibold text-slate-800">Scan with any UPI app</p>
                {upiQrDataUrl ? (
                  <img
                    src={upiQrDataUrl}
                    alt={`UPI payment QR code for ₹${grandTotal.toLocaleString('en-IN')}`}
                    className="mx-auto mt-4 h-56 w-56 rounded-xl border border-slate-200 bg-white p-2"
                  />
                ) : <p className="mx-auto mt-4 flex h-56 w-56 items-center justify-center rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">{upiQrError || 'Generating payment QR…'}</p>}
                <p className="mt-3 text-xs text-slate-500">Amount: ₹{grandTotal.toLocaleString('en-IN')}</p>
                <a href={upiPaymentUri} className="mt-3 inline-flex rounded-full bg-cyan-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-800">
                  Open UPI app
                </a>
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                Complete this {paymentMethod} payment using the secure details entered on the checkout page.
              </div>
            )}

            {checkoutError ? <p className="mt-4 text-sm font-medium text-red-600" role="alert">{checkoutError}</p> : null}

            <button type="button" onClick={handleConfirmPayment} disabled={isProcessing} className="mt-6 w-full rounded-full bg-cyan-600 px-5 py-3 text-sm font-semibold text-white hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-70">
              {isProcessing ? 'Processing payment…' : `Confirm ₹${grandTotal.toLocaleString('en-IN')}`}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
