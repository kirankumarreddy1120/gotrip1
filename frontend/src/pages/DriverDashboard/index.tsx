import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ProfilePanel from '../../components/common/ProfilePanel';
import DashboardRoleSwitcher from '../../components/common/DashboardRoleSwitcher';
import { getErrorMessage } from '../../lib/apiClient';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../hooks/useAuth';
import apiService from '../../services/apiService';

type SectionKey = 'Dashboard Overview' | 'Ride Requests' | 'Active Trips' | 'Completed Trips' | 'Earnings' | 'Vehicle Details' | 'Availability Toggle' | 'Notifications' | 'Profile' | 'Settings';

interface RideRequest {
  id: string | number;
  travellerName: string;
  travellerPhone: string;
  pickup: string;
  destination: string;
  travelDate: string;
  passengers: number;
  estimatedDistance: string;
  estimatedEarnings: string;
  tripCost?: number;
}

interface TripItem {
  id: string | number;
  travellerName: string;
  route: string;
  date: string;
  earnings: string;
  eta: string;
}

interface DriverProfilePayload {
  name?: string;
  email?: string;
  phone?: string;
  vehicleModel?: string;
  vehicleType?: string;
  vehicleNumber?: string;
  licenseNumber?: string;
  availability?: boolean;
}

interface DriverDashboardPayload {
  todaysTrips?: number;
  upcomingTrips?: number;
  completedTrips?: number;
  cancelledTrips?: number;
  totalEarnings?: number;
  averageRating?: number;
  availabilityStatus?: string;
  recentNotifications?: Array<{ id?: string; title?: string; message?: string; isRead?: boolean }>;
}

interface DriverEarningsPayload {
  summary?: {
    dailyEarnings?: number;
    weeklyEarnings?: number;
    monthlyEarnings?: number;
    completedTrips?: number;
    pendingPayments?: number;
    totalEarnings?: number;
  };
}

const liveMapStops = [
  { label: 'Pickup', position: 'left-[18%] top-[24%]' },
  { label: 'En route', position: 'left-[48%] top-[54%]' },
  { label: 'Destination', position: 'right-[14%] bottom-[18%]' }
];

function formatCurrency(value?: number | string | null) {
  const amount = Number(value || 0);
  return `₹${amount.toLocaleString('en-IN')}`;
}

function normalizeRideRequest(request: Record<string, unknown>): RideRequest {
  return {
    id: (request.id as string | number | undefined) || (request._id as string | number | undefined) || (request.bookingId as string | number | undefined) || '',
    travellerName: (request.travellerName as string | undefined) || ((request.traveller as { name?: string } | undefined)?.name) || 'Traveller',
    travellerPhone: (request.travellerPhone as string | undefined) || ((request.traveller as { phone?: string } | undefined)?.phone) || '',
    pickup: (request.pickup as string | undefined) || (request.source as string | undefined) || 'N/A',
    destination: (request.destination as string | undefined) || 'N/A',
    travelDate: (request.travelDate as string | undefined) || (request.travelDates as string | undefined) || 'TBD',
    passengers: Number((request.passengers as number | string | undefined) || 1),
    estimatedDistance: (request.estimatedDistance as string | undefined) || 'N/A',
    estimatedEarnings: (request.estimatedEarnings as string | undefined) || formatCurrency((request.tripCost as number | string | undefined) || 0),
    tripCost: Number((request.tripCost as number | string | undefined) || 0)
  };
}

export default function DriverDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeSection, setActiveSection] = useState<SectionKey>(() => {
    const requestedSection = (location.state as { dashboardSection?: string } | null)?.dashboardSection;
    return ['Dashboard Overview', 'Ride Requests', 'Active Trips', 'Completed Trips', 'Earnings', 'Vehicle Details', 'Availability Toggle', 'Notifications', 'Profile', 'Settings'].includes(requestedSection || '')
      ? requestedSection as SectionKey
      : 'Dashboard Overview';
  });
  const [requests, setRequests] = useState<RideRequest[]>([]);
  const [activeTrips, setActiveTrips] = useState<TripItem[]>([]);
  const [completedTrips, setCompletedTrips] = useState<TripItem[]>([]);
  const [isAvailable, setIsAvailable] = useState(true);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data: dashboardData, loading: dashboardLoading, error: dashboardError } = useApi<{ success: boolean; data?: DriverDashboardPayload }>({
    request: () => apiService.get('/driver/dashboard')
  });
  const { data: profileData, loading: profileLoading, error: profileError } = useApi<{ success: boolean; data?: DriverProfilePayload }>({
    request: () => apiService.get('/driver/profile')
  });
  const { data: rideRequestsData, loading: rideRequestsLoading, error: rideRequestsError } = useApi<{ success: boolean; data?: Array<Record<string, unknown>> }>({
    request: () => apiService.get('/driver/ride-requests')
  });
  const { data: notificationsData, loading: notificationsLoading, error: notificationsError } = useApi<{ success: boolean; data?: Array<{ id?: string; title?: string; message?: string; isRead?: boolean }> }>({
    request: () => apiService.get('/driver/notifications')
  });
  const { data: earningsData, loading: earningsLoading, error: earningsError } = useApi<{ success: boolean; data?: DriverEarningsPayload }>({
    request: () => apiService.get('/driver/earnings')
  });

  const dashboard = dashboardData?.data;
  const profile = profileData?.data;
  const notifications = notificationsData?.data ?? [];
  const earnings = earningsData?.data;

  useEffect(() => {
    if (rideRequestsData?.data) {
      setRequests((current) => (current.length > 0 ? current : rideRequestsData.data!.map((request) => normalizeRideRequest(request))));
    }
  }, [rideRequestsData]);

  useEffect(() => {
    if (profile?.availability !== undefined) {
      setIsAvailable(profile.availability);
    } else if (dashboard?.availabilityStatus) {
      setIsAvailable(dashboard.availabilityStatus === 'online');
    }
  }, [dashboard, profile]);

  const stats = useMemo(() => {
    const todayTrips = dashboard?.todaysTrips ?? earnings?.summary?.completedTrips ?? requests.length;
    const todayEarnings = Number(earnings?.summary?.dailyEarnings || dashboard?.totalEarnings || 0);
    const rating = Number(dashboard?.averageRating || 0);
    const completion = dashboard?.completedTrips && dashboard?.todaysTrips
      ? `${Math.round((dashboard.completedTrips / Math.max(dashboard.todaysTrips, 1)) * 100)}%`
      : '0%';

    return {
      todayTrips,
      todayEarnings: formatCurrency(todayEarnings),
      rating: rating > 0 ? rating.toFixed(1) : '0.0',
      completion
    };
  }, [dashboard, earnings, requests.length]);

  const handleDecision = async (request: RideRequest, decision: 'accept' | 'reject') => {
    setActionError(null);

    try {
      if (decision === 'accept') {
        await apiService.put(`/driver/ride/${request.id}/accept`);
        await apiService.put(`/driver/trip/${request.id}/start`);
        setRequests((current) => current.filter((item) => item.id !== request.id));
        setActiveTrips((current) => [
          ...current,
          {
            id: request.id,
            travellerName: request.travellerName,
            route: `${request.pickup} → ${request.destination}`,
            date: request.travelDate || 'Today',
            earnings: request.estimatedEarnings || formatCurrency(request.tripCost),
            eta: 'Ready'
          }
        ]);
      } else {
        await apiService.put(`/driver/ride/${request.id}/reject`);
        setRequests((current) => current.filter((item) => item.id !== request.id));
      }
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  };

  const handleAvailabilityToggle = async () => {
    setAvailabilityError(null);
    setAvailabilityLoading(true);

    try {
      const nextValue = !isAvailable;
      await apiService.put('/driver/availability', { availability: nextValue });
      setIsAvailable(nextValue);
    } catch (error) {
      setAvailabilityError(getErrorMessage(error));
    } finally {
      setAvailabilityLoading(false);
    }
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'Dashboard Overview':
        if (dashboardLoading || profileLoading || earningsLoading) {
          return <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading your dashboard…</div>;
        }

        if (dashboardError || profileError || earningsError) {
          return <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-sm text-red-600">{dashboardError || profileError || earningsError}</div>;
        }

        return (
          <div className="space-y-8">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {[
                { label: 'Today trips', value: stats.todayTrips },
                { label: 'Today earnings', value: stats.todayEarnings },
                { label: 'Rating', value: stats.rating },
                { label: 'Completion', value: stats.completion }
              ].map((item) => (
                <div key={item.label} className="rounded-[1.25rem] border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-5 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.08)] hover:shadow-[0_8px_24px_-6px_rgba(15,23,42,0.12)] transition">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">{item.label}</p>
                  <p className="mt-3 text-2xl font-bold text-slate-900">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-[1.5rem] border border-cyan-200/40 bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-700 p-6 shadow-[0_8px_32px_-8px_rgba(6,182,212,0.3)] text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-200">Driver status</p>
              <h3 className="mt-3 text-2xl font-bold">{isAvailable ? 'Online and ready for the next ride' : 'Currently offline and taking a pause'}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">Maintain your reputation with fast response times and excellent service ratings.</p>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-[1.5rem] border border-slate-700 bg-slate-950 p-6 shadow-[0_8px_32px_-8px_rgba(15,23,42,0.4)] text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">Current route</p>
                    <h3 className="mt-3 text-xl font-bold">{activeTrips[0]?.route || 'Hyderabad → Srisailam'}</h3>
                  </div>
                  <span className="rounded-full bg-emerald-500/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-semibold text-emerald-300">Live • {activeTrips[0] ? 'In progress' : 'Ready'}</span>
                </div>

                <div className="relative mt-5 h-72 overflow-hidden rounded-[1.25rem] border border-slate-800 bg-[radial-gradient(circle_at_20%_20%,rgba(34,211,238,0.25),transparent_18%),radial-gradient(circle_at_80%_20%,rgba(14,165,233,0.2),transparent_16%),linear-gradient(135deg,_#020617_0%,_#0f172a_45%,_#111827_100%)]">
                  <div className="absolute inset-0 opacity-40">
                    <div className="absolute left-0 top-0 h-full w-full bg-[linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:36px_36px]" />
                  </div>
                  <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full">
                    <path d="M40 80 C110 70, 130 130, 180 150 S270 220, 330 240" stroke="#38bdf8" strokeWidth="4" fill="none" strokeDasharray="8 8" />
                    <path d="M40 80 C110 70, 130 130, 180 150 S270 220, 330 240" stroke="#e0f2fe" strokeWidth="1.2" fill="none" opacity="0.7" />
                  </svg>

                  {liveMapStops.map((stop) => (
                    <div key={stop.label} className={`absolute ${stop.position}`}>
                      <div className="flex flex-col items-center">
                        <div className="h-3.5 w-3.5 rounded-full border-2 border-white bg-cyan-400 shadow-[0_0_0_6px_rgba(34,211,238,0.15)]" />
                        <div className="mt-2 rounded-full bg-slate-900/90 px-3 py-1 text-[11px] font-semibold text-cyan-100 shadow-lg">
                          {stop.label}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">Trip pulse</p>
                <div className="mt-4 space-y-3">
                  {[
                    { label: 'ETA', value: activeTrips[0] ? 'In progress' : 'Pending' },
                    { label: 'Passengers', value: requests[0] ? `${requests[0].passengers} traveller${requests[0].passengers > 1 ? 's' : ''}` : 'No active booking' },
                    { label: 'Comfort', value: 'Premium cabin' },
                    { label: 'Route status', value: isAvailable ? 'Smooth traffic' : 'Paused' }
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                      <span className="text-sm text-slate-600">{item.label}</span>
                      <span className="font-semibold text-slate-900">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'Ride Requests':
        if (rideRequestsLoading) {
          return <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading ride requests…</div>;
        }

        if (rideRequestsError) {
          return <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-sm text-red-600">{rideRequestsError}</div>;
        }

        return (
          <div className="space-y-4">
            {actionError ? <div className="rounded-[1rem] border border-red-200 bg-red-50 p-3 text-sm text-red-700">{actionError}</div> : null}
            {requests.length === 0 ? (
              <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-600">
                No ride requests right now. You are all caught up.
              </div>
            ) : (
              requests.map((request) => (
                <div key={request.id} className="rounded-[1.5rem] border border-slate-200 bg-slate-50/70 p-5 shadow-sm">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Traveller name</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.travellerName}</p>
                        {request.travellerPhone ? <p className="mt-1 text-sm text-slate-600">{request.travellerPhone}</p> : null}
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Pickup</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.pickup}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Destination</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.destination}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Travel dates</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.travelDate}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Passengers</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.passengers}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Estimated distance</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.estimatedDistance}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Estimated earnings</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.estimatedEarnings}</p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                      <button type="button" onClick={() => void handleDecision(request, 'accept')} className="rounded-full bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-500">
                        Accept
                      </button>
                      <button type="button" onClick={() => void handleDecision(request, 'reject')} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50">
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        );

      case 'Active Trips':
        return (
          <div className="space-y-4">
            {activeTrips.length === 0 ? (
              <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-600">
                No active trips yet. Accept a ride request to start one.
              </div>
            ) : activeTrips.map((trip) => (
              <div key={trip.id} className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{trip.travellerName}</h3>
                    <p className="mt-1 text-sm text-slate-600">{trip.route}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-cyan-50 px-3 py-1 text-sm font-semibold text-cyan-700">{trip.date}</span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-800">{trip.earnings}</span>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">ETA {trip.eta}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );

      case 'Completed Trips':
        return (
          <div className="space-y-4">
            {completedTrips.length === 0 ? (
              <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-600">
                Completed trips will appear here after a ride is finished.
              </div>
            ) : completedTrips.map((trip) => (
              <div key={trip.id} className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{trip.travellerName}</h3>
                    <p className="mt-1 text-sm text-slate-600">{trip.route}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">{trip.date}</span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-800">{trip.earnings}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );

      case 'Earnings':
        if (earningsLoading) {
          return <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading earnings…</div>;
        }

        if (earningsError) {
          return <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-sm text-red-600">{earningsError}</div>;
        }

        return (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[1.5rem] border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-700 p-6 text-white shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-200">Today’s earnings</p>
              <h3 className="mt-3 text-3xl font-semibold">{stats.todayEarnings}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-200">Steady ride volume and premium bookings keep your earning momentum strong.</p>
            </div>
            <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">Weekly snapshot</p>
              <div className="mt-4 space-y-3">
                {[
                  { label: 'Trips', value: earnings?.summary?.completedTrips ?? stats.todayTrips },
                  { label: 'Rating', value: stats.rating },
                  { label: 'Completion', value: stats.completion }
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                    <span className="text-sm text-slate-600">{item.label}</span>
                    <span className="font-semibold text-slate-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'Vehicle Details':
        if (profileLoading) {
          return <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading vehicle details…</div>;
        }

        if (profileError) {
          return <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-sm text-red-600">{profileError}</div>;
        }

        return (
          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-2xl font-semibold text-slate-900">Vehicle details</h3>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                { label: 'Model', value: profile?.vehicleModel || profile?.vehicleType || 'Toyota Etios' },
                { label: 'Registration', value: profile?.vehicleNumber || profile?.licenseNumber || 'TS 04 AB 1234' },
                { label: 'Mileage', value: '18 km/l' },
                { label: 'Fuel level', value: '72%' },
                { label: 'Service status', value: 'Next service in 8 days' }
              ].map((item) => (
                <div key={item.label} className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <p className="mt-1 font-semibold text-slate-900">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'Availability Toggle':
        return (
          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-2xl font-semibold text-slate-900">Availability</h3>
            <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Status</p>
                  <p className="mt-1 text-sm text-slate-600">{isAvailable ? 'Online and ready for bookings' : 'Offline for now'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleAvailabilityToggle()}
                  disabled={availabilityLoading}
                  className={`relative inline-flex h-7 w-14 items-center rounded-full transition ${isAvailable ? 'bg-cyan-600' : 'bg-slate-300'}`}
                >
                  <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${isAvailable ? 'translate-x-7' : 'translate-x-1'}`} />
                </button>
              </div>
              {availabilityError ? <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{availabilityError}</div> : null}
              <div className="rounded-2xl border border-cyan-200 bg-cyan-50 p-4 text-sm text-cyan-800">
                {isAvailable ? 'You will receive new ride request alerts instantly.' : 'You will not receive new ride alerts until you come online again.'}
              </div>
            </div>
          </div>
        );

      case 'Notifications':
        if (notificationsLoading) {
          return <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-sm text-slate-600">Loading notifications…</div>;
        }

        if (notificationsError) {
          return <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-sm text-red-600">{notificationsError}</div>;
        }

        return (
          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-2xl font-semibold text-slate-900">Notifications</h3>
            <div className="mt-6 space-y-3">
              {notifications.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">No notifications right now.</div>
              ) : notifications.map((item) => (
                <div key={item.id || item.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.title || 'Notification'}</p>
                      <p className="mt-1 text-sm text-slate-600">{item.message || 'You have a new update.'}</p>
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{item.isRead ? 'Read' : 'New'}</span>
                  </div>
                </div>
              ))}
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

        return (
          <ProfilePanel
            title="Driver profile"
            subtitle="Manage your ride profile, service area, vehicle details, and communication preferences from one place."
            roleLabel="Driver"
            initialValues={{
              fullName: profile?.name || user?.fullName || 'Raghav Menon',
              email: profile?.email || user?.email || 'raghav.menon@example.com',
              phone: profile?.phone || '+91 99887 66554',
              roleDetail: `${profile?.vehicleModel || 'Toyota Etios'} • ${profile?.vehicleNumber || profile?.licenseNumber || 'TS 04 AB 1234'}`
            }}
            accountInfo={[
              { label: 'Vehicle', value: profile?.vehicleModel || 'Toyota Etios' },
              { label: 'License status', value: 'Active' },
              { label: 'Service radius', value: '40 km' }
            ]}
            preferences={['New ride alerts', 'Route recommendations', 'Advance trip reminders']}
          />
        );

      case 'Settings':
        return (
          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-2xl font-semibold text-slate-900">Settings</h3>
            <div className="mt-6 space-y-3">
              {[
                'Notifications for new ride requests',
                'Automatic route suggestions',
                'Preferred service radius',
                'Payment preferences'
              ].map((setting) => (
                <div key={setting} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <span className="text-sm text-slate-700">{setting}</span>
                  <span className="rounded-full bg-cyan-50 px-3 py-1 text-sm font-semibold text-cyan-700">On</span>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-4">
            {requests.length === 0 ? (
              <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-600">
                No ride requests right now. You are all caught up.
              </div>
            ) : (
              requests.map((request) => (
                <div key={request.id} className="rounded-[1.5rem] border border-slate-200 bg-slate-50/70 p-5 shadow-sm">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Traveller name</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.travellerName}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Pickup</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.pickup}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Destination</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.destination}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Travel dates</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.travelDate}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Passengers</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.passengers}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Estimated distance</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.estimatedDistance}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Estimated earnings</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.estimatedEarnings}</p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                      <button type="button" onClick={() => void handleDecision(request, 'accept')} className="rounded-full bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-500">
                        Accept
                      </button>
                      <button type="button" onClick={() => void handleDecision(request, 'reject')} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50">
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(6,182,212,0.12),_transparent_35%),linear-gradient(135deg,_#f8fafc_0%,_#ffffff_100%)] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto flex max-w-7xl flex-col overflow-hidden rounded-[2rem] border border-slate-200 bg-white/90 shadow-[0_25px_80px_-30px_rgba(2,6,23,0.3)] backdrop-blur xl:flex-row">
        <aside className="w-full border-b border-slate-200 bg-slate-950 px-4 py-5 text-white xl:w-72 xl:border-b-0 xl:border-r xl:px-6 xl:py-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-300">GoTrip</p>
            <h2 className="mt-3 text-2xl font-semibold">Cab Driver Dashboard</h2>
            <p className="mt-2 text-sm text-slate-400">Manage rides, earnings, vehicle details, and availability in one place.</p>
          </div>

          <nav className="mt-8 flex flex-wrap gap-2 xl:flex-col xl:gap-2">
            {(['Dashboard Overview', 'Ride Requests', 'Active Trips', 'Completed Trips', 'Earnings', 'Vehicle Details', 'Availability Toggle', 'Notifications', 'Profile', 'Settings'] as SectionKey[]).map((item) => (
              <button
                key={item}
                onClick={() => setActiveSection(item)}
                className={`rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${activeSection === item ? 'bg-cyan-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                {item}
              </button>
            ))}
          </nav>

          <div className="mt-8 rounded-[1.25rem] border border-slate-800 bg-slate-900/80 p-4">
            <p className="text-sm text-slate-400">Availability</p>
            <p className="mt-2 text-lg font-semibold text-white">{isAvailable ? 'Online • Ready for rides' : 'Offline • Paused'}</p>
          </div>
        </aside>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">{activeSection}</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Hello, {user?.fullName || 'driver'}.</h1>
            </div>
            <div className="flex gap-2">
              <DashboardRoleSwitcher />
              <button type="button" onClick={() => logout()} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                Logout
              </button>
              <button type="button" onClick={() => navigate('/dashboard')} className="rounded-full bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-500">
                Back to home
              </button>
            </div>
          </div>

          <div className="mt-8">{renderContent()}</div>
        </main>
      </div>
    </div>
  );
}
