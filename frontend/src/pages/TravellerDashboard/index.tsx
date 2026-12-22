import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/common/DashboardLayout';
import ProfilePanel from '../../components/common/ProfilePanel';
import { useAuth } from '../../hooks/useAuth';
import { useTravellerApi, travellerApi } from '../../hooks/useTravellerApi';
import TripPlannerPage from '../TripPlanner';

type SectionKey = 'Dashboard' | 'Plan Trip' | 'Booking History' | 'Payments' | 'Profile' | 'Settings' | 'Logout';

interface TravellerBooking {
  _id?: string;
  bookingId?: string;
  source?: string;
  destination?: string;
  status?: string;
  tripStatus?: string;
  travelStartDate?: string;
  travelEndDate?: string;
  totalDays?: number;
  grandTotal?: number;
  createdAt?: string;
}

const navigationItems: Array<{ label: SectionKey; icon: string }> = [
  { label: 'Dashboard', icon: '⌂' },
  { label: 'Plan Trip', icon: '🗺️' },
  { label: 'Booking History', icon: '🧾' },
  { label: 'Payments', icon: '💳' },
  { label: 'Profile', icon: '👤' },
  { label: 'Settings', icon: '⚙️' },
  { label: 'Logout', icon: '↩' }
];

export default function TravellerDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeSection, setActiveSection] = useState<SectionKey>(() => {
    const requestedSection = (location.state as { dashboardSection?: string } | null)?.dashboardSection;
    return navigationItems.some((item) => item.label === requestedSection) ? requestedSection as SectionKey : 'Dashboard';
  });
  const [bookings, setBookings] = useState<TravellerBooking[]>([]);
  const [cancellingBookingId, setCancellingBookingId] = useState<string | null>(null);
  const { data: dashboardData, loading: dashboardLoading, error: dashboardError } = useTravellerApi({ request: travellerApi.getDashboard, dependencies: [] });
  const { data: profileData, loading: profileLoading, error: profileError } = useTravellerApi({ request: travellerApi.getProfile, dependencies: [] });
  const { data: notificationsData, loading: notificationsLoading, error: notificationsError } = useTravellerApi({ request: travellerApi.getNotifications, dependencies: [] });
  const { data: bookingsData, loading: bookingsLoading, error: bookingsError } = useTravellerApi({ request: () => travellerApi.getBookings({ limit: 6, page: 1 }), dependencies: [] });

  useEffect(() => {
    const nextBookings = (((bookingsData as { success?: boolean; data?: TravellerBooking[] } | undefined)?.data ?? (bookingsData as unknown as TravellerBooking[] | undefined) ?? [])) as TravellerBooking[];
    setBookings(nextBookings);
  }, [bookingsData]);

  function handleNavigate(section: string) {
    if (section === 'Logout') {
      logout();
      navigate('/login');
      return;
    }

    setActiveSection(section as SectionKey);
  }

  async function handleCancelBooking(bookingId: string) {
    if (!bookingId) {
      return;
    }

    setCancellingBookingId(bookingId);

    try {
      await travellerApi.cancelBooking(bookingId);
      setBookings((current) => current.map((booking) => ((booking.bookingId === bookingId || booking._id === bookingId) ? { ...booking, status: 'cancelled' } : booking)));
    } catch (err) {
      console.error(err);
    } finally {
      setCancellingBookingId(null);
    }
  }

  function renderContent() {
    switch (activeSection) {
      case 'Plan Trip':
        return <TripPlannerPage />;
      case 'Booking History':
        if (bookingsLoading) {
          return <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading your booking history…</div>;
        }

        if (bookingsError) {
          return <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-sm text-red-600">{bookingsError}</div>;
        }

        if (!bookings.length) {
          return <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-sm text-slate-600">No bookings yet. Your upcoming trips will appear here once you confirm one.</div>;
        }

        return (
          <div className="space-y-4">
            <div className="rounded-[1.25rem] border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              Realtime updates placeholder: booking confirmations, cancellations, and service assignments will appear here as they sync with the backend.
            </div>
            {bookings.map((booking) => {
              const bookingId = booking.bookingId || booking._id || '';
              const title = booking.destination || booking.source || 'Trip booking';
              const routeLabel = booking.source && booking.destination ? `${booking.source} → ${booking.destination}` : 'Route details will be shared shortly';
              const dateLabel = booking.travelStartDate ? new Date(booking.travelStartDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : new Date(booking.createdAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
              const statusValue = (booking.status || 'pending').toString();
              const statusLabel = statusValue.replace(/-/g, ' ');
              const badgeClasses = statusValue === 'cancelled' ? 'bg-rose-50 text-rose-700' : statusValue === 'confirmed' || statusValue === 'payment-successful' ? 'bg-emerald-50 text-emerald-700' : 'bg-cyan-50 text-cyan-700';

              return (
                <div key={bookingId} className="flex flex-col rounded-[1.25rem] border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{routeLabel}</p>
                    <p className="mt-2 text-sm text-slate-500">{dateLabel}{booking.totalDays ? ` • ${booking.totalDays} day${booking.totalDays > 1 ? 's' : ''}` : ''}</p>
                    {booking.grandTotal ? <p className="mt-2 text-sm font-medium text-slate-700">₹{booking.grandTotal.toLocaleString('en-IN')}</p> : null}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-3 sm:mt-0">
                    <span className={`inline-flex w-fit rounded-full px-3 py-1 text-sm font-medium capitalize ${badgeClasses}`}>
                      {statusLabel}
                    </span>
                    {statusValue !== 'cancelled' ? (
                      <button
                        onClick={() => handleCancelBooking(bookingId)}
                        disabled={cancellingBookingId === bookingId}
                        className="rounded-full border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {cancellingBookingId === bookingId ? 'Cancelling…' : 'Cancel'}
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        );
      case 'Payments':
        return (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">Wallet</p>
              <h3 className="mt-3 text-2xl font-semibold text-slate-900">₹24,800 available</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">Spend securely with instant refunds and flexible payment options.</p>
            </div>
            <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">Recent activity</p>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li className="flex items-center justify-between rounded-2xl bg-white px-4 py-3">Ride advance <span>₹2,400</span></li>
                <li className="flex items-center justify-between rounded-2xl bg-white px-4 py-3">Guide booking <span>₹3,600</span></li>
              </ul>
            </div>
          </div>
        );
      case 'Profile':
        if (profileLoading) {
          return <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading your profile…</div>;
        }

        if (profileError) {
          return <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-sm text-red-600">{profileError}</div>;
        }

        const profile = (profileData as { success?: boolean; data?: { name?: string; email?: string; phone?: string; preferredLanguage?: string; bio?: string } } | undefined)?.data ?? (profileData as { name?: string; email?: string; phone?: string; preferredLanguage?: string; bio?: string } | null | undefined);

        return (
          <ProfilePanel
            title="Traveller profile"
            subtitle="Keep your travel preferences, contact details, and account access up to date before your next getaway."
            roleLabel="Traveller"
            initialValues={{
              fullName: profile?.name || user?.fullName || 'Ava Kumar',
              email: profile?.email || user?.email || 'ava.kumar@example.com',
              phone: profile?.phone || '+91 98765 43210',
              location: profile?.preferredLanguage || 'Bengaluru, India',
              roleDetail: profile?.bio || 'Prefers premium stays and scenic routes'
            }}
            accountInfo={[
              { label: 'Account status', value: 'Verified' },
              { label: 'Membership tier', value: 'Gold' },
              { label: 'Preferred region', value: profile?.preferredLanguage || 'Kerala & Himachal' }
            ]}
            preferences={['Trip reminders', 'Destination alerts', 'Shared itinerary access']}
          />
        );
      case 'Settings':
        return (
          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-2xl font-semibold text-slate-900">Preferences</h3>
            <div className="mt-6 space-y-4">
              {['Push notifications', 'Email updates', 'Location sharing'].map((item) => (
                <div key={item} className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3">
                  <span className="text-sm font-medium text-slate-700">{item}</span>
                  <span className="rounded-full bg-cyan-50 px-3 py-1 text-sm font-semibold text-cyan-700">On</span>
                </div>
              ))}
            </div>
          </div>
        );
      default:
        if (dashboardLoading) {
          return <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading your dashboard…</div>;
        }

        if (dashboardError) {
          return <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-sm text-red-600">{dashboardError}</div>;
        }

        const dashboard = (dashboardData as { success?: boolean; data?: { profileSummary?: { name?: string }; wishlistCount?: number; totalBookings?: number; notifications?: Array<{ title?: string }> } } | undefined)?.data ?? (dashboardData as { profileSummary?: { name?: string }; wishlistCount?: number; totalBookings?: number; notifications?: Array<{ title?: string }> } | null | undefined);
        const notifications = (((notificationsData as { success?: boolean; data?: Array<{ title?: string; message?: string }> } | undefined)?.data ?? (notificationsData as unknown as Array<{ title?: string; message?: string }> | undefined) ?? [])) as Array<{ title?: string; message?: string }>;

        return (
          <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-[1.5rem] border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-700 p-6 text-white">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-200">Your next adventure</p>
              <h3 className="mt-3 text-3xl font-semibold">Welcome back, {dashboard?.profileSummary?.name || user?.fullName || 'traveller'}.</h3>
              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-200">
                Your curated itinerary is ready with premium stays, guided tours, and a smooth ride experience.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900"
                >
                  Plan a trip
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('Booking History')}
                  className="rounded-full border border-white/40 px-4 py-2 text-sm font-semibold text-white"
                >
                  View bookings
                </button>
              </div>
            </div>
            <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">Today at a glance</p>
              <div className="mt-4 space-y-3">
                {([
                  { label: 'Wishlist items', value: dashboard?.wishlistCount?.toString() ?? '0' },
                  { label: 'Active bookings', value: dashboard?.totalBookings?.toString() ?? '0' },
                  { label: 'Notifications', value: notifications.length > 0 ? notifications.length.toString() : '0' }
                ]).map((item) => (
                  <div key={item.label} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                    <span className="text-sm text-slate-600">{item.label}</span>
                    <span className="font-semibold text-slate-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
    }
  }

  return (
    <DashboardLayout
      brandTitle="GoTrip"
      brandSubtitle="Everything for your next journey in one place."
      navigationItems={navigationItems}
      activeSection={activeSection}
      onNavigate={handleNavigate}
      headerEyebrow={activeSection}
      headerTitle={`Hello, ${user?.fullName || 'traveller'}.`}
      headerBadge="Premium traveller plan"
    >
      {renderContent()}
    </DashboardLayout>
  );
}
