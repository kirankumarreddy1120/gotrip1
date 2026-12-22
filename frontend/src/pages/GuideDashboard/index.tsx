import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ProfilePanel from '../../components/common/ProfilePanel';
import SectionState from '../../components/common/SectionState';
import DashboardRoleSwitcher from '../../components/common/DashboardRoleSwitcher';
import { getErrorMessage } from '../../lib/apiClient';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../hooks/useAuth';
import apiService from '../../services/apiService';

type SectionKey = 'Dashboard Overview' | 'Tour Requests' | 'Upcoming Tours' | 'Completed Tours' | 'Earnings' | 'Reviews' | 'Availability Toggle' | 'Notifications' | 'Profile' | 'Settings';

interface TourRequest {
  id: string | number;
  travellerName: string;
  travellerPhone: string;
  language: string;
  destination: string;
  tourDays: string;
  expectedEarnings: string;
  time: string;
}

interface GuideProfilePayload {
  _id?: string;
  name?: string;
  email?: string;
  phone?: string;
  currentLocation?: string;
  languages?: string[];
  experience?: number;
  rating?: number;
  availability?: boolean;
  profileImage?: string;
  completedTours?: number;
  bio?: string;
}

interface GuideDashboardPayload {
  todaysTours?: number;
  upcomingTours?: number;
  completedTours?: number;
  cancelledTours?: number;
  averageRating?: number;
  totalEarnings?: number;
  availableLanguages?: string[];
  availabilityStatus?: string;
  recentNotifications?: Array<{ id?: string; title?: string; message?: string; isRead?: boolean }>;
}

interface GuideEarningsPayload {
  summary?: {
    dailyEarnings?: number;
    weeklyEarnings?: number;
    monthlyEarnings?: number;
    completedTours?: number;
    pendingPayments?: number;
    totalEarnings?: number;
  };
}

function formatCurrency(value?: number | string | null) {
  const amount = Number(value || 0);
  return `₹${amount.toLocaleString('en-IN')}`;
}

function normalizeTourRequest(request: Record<string, unknown>): TourRequest {
  const languages = Array.isArray(request.languagesRequired)
    ? request.languagesRequired.join(', ')
    : typeof request.language === 'string'
      ? request.language
      : 'English';

  return {
    id: (request.id as string | number | undefined) || (request._id as string | number | undefined) || '',
    travellerName: (request.travellerName as string | undefined) || 'Traveller',
    travellerPhone: (request.travellerPhone as string | undefined) || '',
    language: languages,
    destination: (request.destination as string | undefined) || 'N/A',
    tourDays: (request.tripDuration as string | undefined) || 'N/A',
    expectedEarnings: (request.expectedEarnings as string | undefined) || formatCurrency((request.tripCost as number | string | undefined) || 0),
    time: 'New'
  };
}

export default function GuideDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeSection, setActiveSection] = useState<SectionKey>(() => {
    const requestedSection = (location.state as { dashboardSection?: string } | null)?.dashboardSection;
    return ['Dashboard Overview', 'Tour Requests', 'Upcoming Tours', 'Completed Tours', 'Earnings', 'Reviews', 'Availability Toggle', 'Notifications', 'Profile', 'Settings'].includes(requestedSection || '')
      ? requestedSection as SectionKey
      : 'Dashboard Overview';
  });
  const [requests, setRequests] = useState<TourRequest[]>([]);
  const [isAvailable, setIsAvailable] = useState(true);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data: dashboardData, loading: dashboardLoading, error: dashboardError } = useApi<{ success: boolean; data?: GuideDashboardPayload }>({
    request: () => apiService.get('/guide/dashboard')
  });
  const { data: profileData, loading: profileLoading, error: profileError } = useApi<{ success: boolean; data?: GuideProfilePayload }>({
    request: () => apiService.get('/guide/profile')
  });
  const { data: rideRequestsData, loading: rideRequestsLoading, error: rideRequestsError } = useApi<{ success: boolean; data?: Array<Record<string, unknown>> }>({
    request: () => apiService.get('/guide/tour-requests')
  });
  const { data: earningsData, loading: earningsLoading, error: earningsError } = useApi<{ success: boolean; data?: GuideEarningsPayload }>({
    request: () => apiService.get('/guide/earnings')
  });
  const { data: notificationsData, loading: notificationsLoading, error: notificationsError } = useApi<{ success: boolean; data?: Array<{ id?: string; title?: string; message?: string; isRead?: boolean }> }>({
    request: () => apiService.get('/guide/notifications')
  });

  const dashboard = dashboardData?.data;
  const profile = profileData?.data;
  const notifications = notificationsData?.data ?? [];
  const earnings = earningsData?.data;

  useEffect(() => {
    if (rideRequestsData?.data) {
      setRequests(rideRequestsData.data.map((request) => normalizeTourRequest(request)));
    }
  }, [rideRequestsData]);

  useEffect(() => {
    if (profile?.availability !== undefined) {
      setIsAvailable(profile.availability);
    } else if (dashboard?.availabilityStatus) {
      setIsAvailable(dashboard.availabilityStatus === 'available');
    }
  }, [dashboard, profile]);

  const stats = useMemo(() => ({
    todayTours: dashboard?.todaysTours ?? 0,
    weeklyEarnings: formatCurrency(earnings?.summary?.weeklyEarnings ?? dashboard?.totalEarnings),
    rating: profile?.rating ? profile.rating.toFixed(1) : '0.0',
    availability: isAvailable ? 'Open' : 'Paused'
  }), [dashboard, earnings, isAvailable, profile?.rating]);

  const handleDecision = async (request: TourRequest, decision: 'accept' | 'reject') => {
    setActionError(null);

    try {
      if (decision === 'accept') {
        await apiService.put(`/guide/request/${request.id}/accept`);
      } else {
        await apiService.put(`/guide/request/${request.id}/reject`);
      }

      setRequests((current) => current.filter((item) => item.id !== request.id));
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  };

  const handleAvailabilityToggle = async () => {
    setAvailabilityError(null);
    setAvailabilityLoading(true);

    try {
      const nextValue = !isAvailable;
      await apiService.put('/guide/availability', { availability: nextValue });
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
          return <SectionState type="loading" message="Loading your guide dashboard…" />;
        }

        if (dashboardError || profileError || earningsError) {
          return <SectionState type="error" title="Unable to load dashboard" message={dashboardError || profileError || earningsError || 'Please try again in a moment.'} />;
        }

        return (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {[
                { label: 'Tours today', value: stats.todayTours },
                { label: 'Weekly earning', value: stats.weeklyEarnings },
                { label: 'Rating', value: stats.rating },
                { label: 'Availability', value: stats.availability }
              ].map((item) => (
                <div key={item.label} className="rounded-[1.25rem] border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-5 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.08)]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">{item.label}</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-[1.5rem] border border-cyan-200/40 bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-700 p-6 text-white shadow-[0_8px_32px_-8px_rgba(6,182,212,0.3)]">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-200">Guide status</p>
              <h3 className="mt-3 text-2xl font-semibold">{isAvailable ? 'You are available and ready for the next premium tour.' : 'You are currently paused and not accepting new tours.'}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-200">Your schedule is filling quickly with travellers looking for exceptional local experiences.</p>
            </div>
          </div>
        );

      case 'Tour Requests':
        if (rideRequestsLoading) {
          return <SectionState type="loading" message="Loading tour requests…" />;
        }

        if (rideRequestsError) {
          return <SectionState type="error" title="Unable to load requests" message={rideRequestsError} />;
        }

        return (
          <div className="space-y-4">
            {actionError ? <div className="rounded-[1rem] border border-red-200 bg-red-50 p-3 text-sm text-red-700">{actionError}</div> : null}
            {requests.length === 0 ? (
              <SectionState type="empty" title="No tour requests" message="There are no pending requests right now." />
            ) : (
              requests.map((request) => (
                <div key={request.id} className="rounded-[1.5rem] border border-slate-200 bg-slate-50/70 p-5 shadow-sm">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Traveller</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.travellerName}</p>
                        {request.travellerPhone ? <p className="mt-1 text-sm text-slate-600">{request.travellerPhone}</p> : null}
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Language</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.language}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Destination</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.destination}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Tour Days</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.tourDays}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Expected Earnings</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{request.expectedEarnings}</p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                      <span className="rounded-full bg-cyan-50 px-3 py-2 text-sm font-semibold text-cyan-700">{request.time}</span>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => void handleDecision(request, 'accept')} className="rounded-full bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-500">
                          Accept
                        </button>
                        <button type="button" onClick={() => void handleDecision(request, 'reject')} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50">
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        );

      case 'Upcoming Tours':
        return (
          <SectionState
            type="empty"
            title="Upcoming tours"
            message={dashboard?.upcomingTours ? `You have ${dashboard.upcomingTours} upcoming tour${dashboard.upcomingTours === 1 ? '' : 's'} scheduled.` : 'No upcoming tours have been fetched yet.'}
          />
        );

      case 'Completed Tours':
        return (
          <SectionState
            type="empty"
            title="Completed tours"
            message={dashboard?.completedTours ? `You have completed ${dashboard.completedTours} tour${dashboard.completedTours === 1 ? '' : 's'}.` : 'Completed tours will appear here after a tour is marked complete.'}
          />
        );

      case 'Earnings':
        if (earningsLoading) {
          return <SectionState type="loading" message="Loading earnings…" />;
        }

        if (earningsError) {
          return <SectionState type="error" title="Unable to load earnings" message={earningsError} />;
        }

        return (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[1.5rem] border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-700 p-6 text-white shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-200">This week</p>
              <h3 className="mt-3 text-3xl font-semibold">{stats.weeklyEarnings}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-200">Your premium tours continue to deliver strong returns with excellent traveller satisfaction.</p>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Today', value: formatCurrency(earnings?.summary?.dailyEarnings) },
                { label: 'This month', value: formatCurrency(earnings?.summary?.monthlyEarnings) },
                { label: 'Pending payout', value: formatCurrency(earnings?.summary?.pendingPayments) }
              ].map((item) => (
                <div key={item.label} className="rounded-[1.25rem] border border-slate-200 bg-white p-4 shadow-sm">
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <p className="mt-2 text-xl font-semibold text-slate-900">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'Reviews':
        return <SectionState type="empty" title="Reviews" message="Review history will appear here once traveller feedback is available." />;

      case 'Availability Toggle':
        return (
          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-2xl font-semibold text-slate-900">Availability</h3>
            <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Status</p>
                  <p className="mt-1 text-sm text-slate-600">{isAvailable ? 'Online and accepting tours' : 'Offline for now'}</p>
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
                {isAvailable ? 'New tour requests will appear instantly for you.' : 'You will pause new tour requests until you come online again.'}
              </div>
            </div>
          </div>
        );

      case 'Notifications':
        if (notificationsLoading) {
          return <SectionState type="loading" message="Loading notifications…" />;
        }

        if (notificationsError) {
          return <SectionState type="error" title="Unable to load notifications" message={notificationsError} />;
        }

        return (
          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-2xl font-semibold text-slate-900">Notifications</h3>
            <div className="mt-6 space-y-3">
              {notifications.length === 0 ? (
                <SectionState type="empty" message="No notifications right now." />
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
          return <SectionState type="loading" message="Loading your profile…" />;
        }

        if (profileError) {
          return <SectionState type="error" title="Unable to load profile" message={profileError} />;
        }

        return (
          <ProfilePanel
            title="Guide profile"
            subtitle="Showcase your expertise, manage tour availability, and keep traveller-facing details polished and current."
            roleLabel="Guide"
            initialValues={{
              fullName: profile?.name || user?.fullName || 'Nikita Rao',
              email: profile?.email || user?.email || 'nikita.rao@example.com',
              phone: profile?.phone || '+91 90909 12121',
              location: profile?.currentLocation || 'Mysuru, Karnataka',
              roleDetail: `${profile?.languages?.join(', ') || 'Heritage & Food Tours'} • ${profile?.experience ? `${profile.experience} years` : 'Experienced guide'}`
            }}
            accountInfo={[
              { label: 'Speciality', value: profile?.bio || 'Heritage & Food Tours' },
              { label: 'Experience', value: profile?.experience ? `${profile.experience} years` : '8 years' },
              { label: 'Languages', value: profile?.languages?.join(', ') || 'English, Hindi' }
            ]}
            preferences={['Tour request alerts', 'Review invitations', 'Availability updates']}
          />
        );

      case 'Settings':
        return (
          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-2xl font-semibold text-slate-900">Settings</h3>
            <div className="mt-6 space-y-3">
              {[
                'New tour request alerts',
                'Automatic scheduling suggestions',
                'Preferred travel radius',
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
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.16),_transparent_40%),linear-gradient(135deg,_#f8fafc_0%,_#ffffff_100%)] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto flex max-w-7xl flex-col overflow-hidden rounded-[2rem] border border-slate-200 bg-white/90 shadow-[0_25px_80px_-30px_rgba(6,182,212,0.4)] backdrop-blur xl:flex-row">
        <aside className="w-full border-b border-slate-200 bg-slate-950 px-4 py-5 text-white xl:w-72 xl:border-b-0 xl:border-r xl:px-6 xl:py-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-300">GoTrip</p>
            <h2 className="mt-3 text-2xl font-semibold">Guide Dashboard</h2>
            <p className="mt-2 text-sm text-slate-400">Manage tours, earnings, reviews, and your availability from one place.</p>
          </div>

          <nav className="mt-8 flex flex-wrap gap-2 xl:flex-col xl:gap-2">
            {(['Dashboard Overview', 'Tour Requests', 'Upcoming Tours', 'Completed Tours', 'Earnings', 'Reviews', 'Availability Toggle', 'Notifications', 'Profile', 'Settings'] as SectionKey[]).map((item) => (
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
            <p className="mt-2 text-lg font-semibold text-white">{isAvailable ? 'Online • Accepting tours' : 'Offline • Paused'}</p>
          </div>
        </aside>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">{activeSection}</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Hello, {user?.fullName || 'guide'}.</h1>
            </div>
            <div className="flex gap-2">
              <DashboardRoleSwitcher />
              <button type="button" onClick={() => logout()} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                Logout
              </button>
              <button type="button" onClick={() => navigate('/dashboard')} className="rounded-full bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-700">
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
