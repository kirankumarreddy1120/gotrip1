import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { travellerApi } from '../../hooks/useTravellerApi';

type SectionKey = 'Overview' | 'Manage Travellers' | 'Manage Drivers' | 'Manage Guides' | 'Manage Destinations' | 'Manage Bookings' | 'Manage Payments' | 'Reports' | 'Analytics';

type AdminListItem = {
  id?: string;
  name?: string;
  email?: string;
  region?: string;
  bookings?: number;
  status?: string;
  vehicle?: string;
  rating?: string | number;
  earnings?: string;
  specialty?: string;
  languages?: string;
  destination?: string;
  country?: string;
  visitors?: string;
  traveller?: string;
  guide?: string;
  amount?: string;
  method?: string;
  client?: string;
  paymentStatus?: string;
  createdAt?: string;
};

interface AdminApiResponse<T> {
  success?: boolean;
  data?: T;
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

interface AdminSummary {
  travellers?: number;
  drivers?: number;
  guides?: number;
  bookings?: number;
  payments?: number;
  revenue?: number;
  activeDrivers?: number;
  pendingBookings?: number;
  pendingPayments?: number;
}

interface AdminAnalytics {
  revenueSeries?: Array<{ month: string; value: number }>;
  occupancySeries?: Array<{ label: string; value: number }>;
  kpiSeries?: Array<{ label: string; value: string | number }>;
  revenue?: number;
  completedBookings?: number;
  pendingApprovals?: number;
}

function MetricCard({ title, value, subtitle, tone }: { title: string; value: string; subtitle: string; tone: 'blue' | 'emerald' | 'amber' }) {
  const toneClasses = {
    blue: 'from-cyan-600 to-sky-500 text-white',
    emerald: 'from-emerald-600 to-lime-500 text-white',
    amber: 'from-amber-500 to-orange-400 text-white'
  };

  return (
    <div className={`rounded-[1.3rem] bg-gradient-to-br ${toneClasses[tone]} p-5 shadow-sm`}>
      <p className="text-xs font-semibold uppercase tracking-[0.3em] opacity-80">{title}</p>
      <p className="mt-3 text-3xl font-semibold">{value}</p>
      <p className="mt-2 text-sm opacity-90">{subtitle}</p>
    </div>
  );
}

function BarChart({ data }: { data: Array<{ month: string; value: number }> }) {
  return (
    <div className="mt-6 flex h-44 items-end gap-3">
      {data.map((item) => (
        <div key={item.month} className="flex flex-1 flex-col items-center gap-2">
          <div className="flex h-32 w-full items-end rounded-2xl bg-slate-100 p-2">
            <div className="w-full rounded-xl bg-gradient-to-t from-cyan-600 to-sky-400" style={{ height: `${Math.max(18, item.value)}%` }} />
          </div>
          <span className="text-xs font-medium text-slate-500">{item.month}</span>
        </div>
      ))}
    </div>
  );
}

function ProgressStack({ data }: { data: Array<{ label: string; value: number }> }) {
  return (
    <div className="mt-6 space-y-4">
      {data.map((item) => (
        <div key={item.label}>
          <div className="mb-2 flex items-center justify-between text-sm text-slate-600">
            <span>{item.label}</span>
            <span className="font-semibold text-slate-900">{item.value}%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-200">
            <div className="h-2 rounded-full bg-cyan-600" style={{ width: `${item.value}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<SectionKey>('Overview');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [travellers, setTravellers] = useState<AdminListItem[]>([]);
  const [drivers, setDrivers] = useState<AdminListItem[]>([]);
  const [guides, setGuides] = useState<AdminListItem[]>([]);
  const [bookings, setBookings] = useState<AdminListItem[]>([]);
  const [payments, setPayments] = useState<AdminListItem[]>([]);
  const [summary, setSummary] = useState<AdminSummary>({});
  const [analytics, setAnalytics] = useState<AdminAnalytics>({});
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0, limit: 10 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      try {
        const [dashboardResponse, analyticsResponse] = await Promise.all([
          travellerApi.getAdminDashboard(),
          travellerApi.getAdminAnalytics()
        ]);
        const dashboardData = (dashboardResponse as AdminApiResponse<AdminSummary>).data ?? dashboardResponse;
        const analyticsData = (analyticsResponse as AdminApiResponse<AdminAnalytics>).data ?? analyticsResponse;
        setSummary(dashboardData as AdminSummary);
        setAnalytics(analyticsData as AdminAnalytics);
      } catch {
        setSummary({});
        setAnalytics({});
      } finally {
        setLoading(false);
      }
    };

    void loadDashboard();
  }, []);

  useEffect(() => {
    if (activeSection === 'Manage Travellers') {
      void loadList('travellers');
    }
    if (activeSection === 'Manage Drivers') {
      void loadList('drivers');
    }
    if (activeSection === 'Manage Guides') {
      void loadList('guides');
    }
    if (activeSection === 'Manage Bookings') {
      void loadList('bookings');
    }
    if (activeSection === 'Manage Payments') {
      void loadList('payments');
    }
  }, [activeSection, page, search, statusFilter]);

  async function loadList(type: 'travellers' | 'drivers' | 'guides' | 'bookings' | 'payments') {
    const params = { page, limit: 10, search, status: statusFilter || undefined };
    try {
      let response;
      if (type === 'travellers') {
        response = await travellerApi.getAdminTravellers(params);
        const data = ((response as AdminApiResponse<AdminListItem[]>).data ?? []) as AdminListItem[];
        setTravellers(data);
      }
      if (type === 'drivers') {
        response = await travellerApi.getAdminDrivers(params);
        const data = ((response as AdminApiResponse<AdminListItem[]>).data ?? []) as AdminListItem[];
        setDrivers(data);
      }
      if (type === 'guides') {
        response = await travellerApi.getAdminGuides(params);
        const data = ((response as AdminApiResponse<AdminListItem[]>).data ?? []) as AdminListItem[];
        setGuides(data);
      }
      if (type === 'bookings') {
        response = await travellerApi.getAdminBookings(params);
        const data = ((response as AdminApiResponse<AdminListItem[]>).data ?? []) as AdminListItem[];
        setBookings(data);
      }
      if (type === 'payments') {
        response = await travellerApi.getAdminPayments(params);
        const data = ((response as AdminApiResponse<AdminListItem[]>).data ?? []) as AdminListItem[];
        setPayments(data);
      }
      const paginationData = (response as AdminApiResponse<AdminListItem[]> | undefined)?.pagination;
      if (paginationData) {
        setPagination({ page: paginationData.page, totalPages: paginationData.totalPages, total: paginationData.total, limit: paginationData.limit });
      }
    } catch {
      if (type === 'travellers') setTravellers([]);
      if (type === 'drivers') setDrivers([]);
      if (type === 'guides') setGuides([]);
      if (type === 'bookings') setBookings([]);
      if (type === 'payments') setPayments([]);
    }
  }

  const overviewCards = useMemo(() => [
    { title: 'Revenue', value: `₹${Number(summary.revenue || 0).toLocaleString('en-IN')}`, subtitle: `${summary.pendingPayments || 0} pending payments`, tone: 'blue' as const },
    { title: 'Occupancy', value: `${summary.activeDrivers ? Math.min(100, Math.round((summary.activeDrivers / Math.max(1, Number(summary.drivers || 1))) * 100)) : 0}%`, subtitle: 'Across active drivers', tone: 'emerald' as const },
    { title: 'Customer satisfaction', value: '4.8/5', subtitle: 'Based on recent reviews', tone: 'amber' as const }
  ], [summary]);

  const stats = [
    { label: 'Travellers', value: (summary.travellers ?? 0).toLocaleString('en-IN') },
    { label: 'Active drivers', value: (summary.activeDrivers ?? 0).toLocaleString('en-IN') },
    { label: 'Guides', value: (summary.guides ?? 0).toLocaleString('en-IN') },
    { label: 'Bookings', value: (summary.bookings ?? 0).toLocaleString('en-IN') }
  ];

  const revenueSeries = analytics.revenueSeries ?? [];
  const occupancySeries = analytics.occupancySeries ?? [];
  const kpiSeries = analytics.kpiSeries ?? [];

  function renderPagination() {
    return (
      <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4 text-sm text-slate-600">
        <span>Showing page {pagination.page} of {pagination.totalPages}</span>
        <div className="flex gap-2">
          <button disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-full border border-slate-200 px-3 py-1 disabled:opacity-50">Prev</button>
          <button disabled={page >= pagination.totalPages} onClick={() => setPage((current) => current + 1)} className="rounded-full border border-slate-200 px-3 py-1 disabled:opacity-50">Next</button>
        </div>
      </div>
    );
  }

  function renderContent() {
    switch (activeSection) {
      case 'Manage Travellers':
        return (
          <div className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-6">
              <h3 className="text-xl font-semibold text-slate-900">Manage Travellers</h3>
              <p className="mt-2 text-sm text-slate-600">Track active travelers, booking trends, and account status.</p>
            </div>
            <div className="border-b border-slate-200 p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search travellers" className="rounded-full border border-slate-200 px-4 py-2 text-sm" />
                <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} className="rounded-full border border-slate-200 px-4 py-2 text-sm">
                  <option value="">All statuses</option>
                  <option value="active">Active</option>
                </select>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-6 py-3">Name</th>
                    <th className="px-6 py-3">Email</th>
                    <th className="px-6 py-3">Region</th>
                    <th className="px-6 py-3">Bookings</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {travellers.map((person) => (
                    <tr key={person.id || person.email} className="border-t border-slate-200">
                      <td className="px-6 py-4 font-semibold text-slate-900">{person.name}</td>
                      <td className="px-6 py-4 text-slate-600">{person.email}</td>
                      <td className="px-6 py-4 text-slate-600">{person.region}</td>
                      <td className="px-6 py-4 text-slate-600">{person.bookings ?? 0}</td>
                      <td className="px-6 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${person.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                          {person.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {renderPagination()}
          </div>
        );
      case 'Manage Drivers':
        return (
          <div className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-6">
              <h3 className="text-xl font-semibold text-slate-900">Manage Drivers</h3>
              <p className="mt-2 text-sm text-slate-600">Monitor driver availability, ratings, and payouts.</p>
            </div>
            <div className="border-b border-slate-200 p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search drivers" className="rounded-full border border-slate-200 px-4 py-2 text-sm" />
                <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} className="rounded-full border border-slate-200 px-4 py-2 text-sm">
                  <option value="">All statuses</option>
                  <option value="available">Available</option>
                  <option value="busy">Busy</option>
                </select>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-6 py-3">Name</th>
                    <th className="px-6 py-3">Vehicle</th>
                    <th className="px-6 py-3">Rating</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Earnings</th>
                  </tr>
                </thead>
                <tbody>
                  {drivers.map((driver) => (
                    <tr key={driver.id || driver.name} className="border-t border-slate-200">
                      <td className="px-6 py-4 font-semibold text-slate-900">{driver.name}</td>
                      <td className="px-6 py-4 text-slate-600">{driver.vehicle}</td>
                      <td className="px-6 py-4 text-slate-600">★ {driver.rating}</td>
                      <td className="px-6 py-4 text-slate-600">{driver.status}</td>
                      <td className="px-6 py-4 font-semibold text-slate-900">{driver.earnings}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {renderPagination()}
          </div>
        );
      case 'Manage Guides':
        return (
          <div className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-6">
              <h3 className="text-xl font-semibold text-slate-900">Manage Guides</h3>
              <p className="mt-2 text-sm text-slate-600">Review guide expertise, language specialties, and availability.</p>
            </div>
            <div className="border-b border-slate-200 p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search guides" className="rounded-full border border-slate-200 px-4 py-2 text-sm" />
                <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} className="rounded-full border border-slate-200 px-4 py-2 text-sm">
                  <option value="">All statuses</option>
                  <option value="available">Available</option>
                  <option value="booked">Booked</option>
                </select>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-6 py-3">Name</th>
                    <th className="px-6 py-3">Specialty</th>
                    <th className="px-6 py-3">Languages</th>
                    <th className="px-6 py-3">Rating</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {guides.map((guide) => (
                    <tr key={guide.id || guide.name} className="border-t border-slate-200">
                      <td className="px-6 py-4 font-semibold text-slate-900">{guide.name}</td>
                      <td className="px-6 py-4 text-slate-600">{guide.specialty}</td>
                      <td className="px-6 py-4 text-slate-600">{guide.languages}</td>
                      <td className="px-6 py-4 text-slate-600">★ {guide.rating}</td>
                      <td className="px-6 py-4 text-slate-600">{guide.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {renderPagination()}
          </div>
        );
      case 'Manage Destinations':
        return (
          <div className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-6">
              <h3 className="text-xl font-semibold text-slate-900">Manage Destinations</h3>
              <p className="mt-2 text-sm text-slate-600">Review featured destinations and visitor momentum.</p>
            </div>
            <div className="p-4">
              <p className="text-sm text-slate-600">Destination management is currently handled through the traveller destination APIs and remains available in the broader admin workflow.</p>
            </div>
          </div>
        );
      case 'Manage Bookings':
        return (
          <div className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-6">
              <h3 className="text-xl font-semibold text-slate-900">Manage Bookings</h3>
              <p className="mt-2 text-sm text-slate-600">Inspect bookings, travellers, and assigned guides.</p>
            </div>
            <div className="border-b border-slate-200 p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search bookings" className="rounded-full border border-slate-200 px-4 py-2 text-sm" />
                <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} className="rounded-full border border-slate-200 px-4 py-2 text-sm">
                  <option value="">All statuses</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-6 py-3">Booking ID</th>
                    <th className="px-6 py-3">Traveller</th>
                    <th className="px-6 py-3">Destination</th>
                    <th className="px-6 py-3">Guide</th>
                    <th className="px-6 py-3">Amount</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="border-t border-slate-200">
                      <td className="px-6 py-4 font-semibold text-slate-900">{booking.id}</td>
                      <td className="px-6 py-4 text-slate-600">{booking.traveller}</td>
                      <td className="px-6 py-4 text-slate-600">{booking.destination}</td>
                      <td className="px-6 py-4 text-slate-600">{booking.guide}</td>
                      <td className="px-6 py-4 font-semibold text-slate-900">{booking.amount}</td>
                      <td className="px-6 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${booking.status === 'confirmed' || booking.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {renderPagination()}
          </div>
        );
      case 'Manage Payments':
        return (
          <div className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-6">
              <h3 className="text-xl font-semibold text-slate-900">Manage Payments</h3>
              <p className="mt-2 text-sm text-slate-600">Review payment status, methods, and refunds.</p>
            </div>
            <div className="border-b border-slate-200 p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search payments" className="rounded-full border border-slate-200 px-4 py-2 text-sm" />
                <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} className="rounded-full border border-slate-200 px-4 py-2 text-sm">
                  <option value="">All statuses</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-6 py-3">Payment ID</th>
                    <th className="px-6 py-3">Client</th>
                    <th className="px-6 py-3">Method</th>
                    <th className="px-6 py-3">Amount</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id} className="border-t border-slate-200">
                      <td className="px-6 py-4 font-semibold text-slate-900">{payment.id}</td>
                      <td className="px-6 py-4 text-slate-600">{payment.client}</td>
                      <td className="px-6 py-4 text-slate-600">{payment.method}</td>
                      <td className="px-6 py-4 font-semibold text-slate-900">{payment.amount}</td>
                      <td className="px-6 py-4 text-slate-600">{payment.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {renderPagination()}
          </div>
        );
      case 'Reports':
        return (
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-xl font-semibold text-slate-900">Monthly report</h3>
              <p className="mt-2 text-sm text-slate-600">Snapshot of growth, support, and operational health.</p>
              <BarChart data={revenueSeries.length > 0 ? revenueSeries : [{ month: 'N/A', value: 0 }] } />
            </div>
            <div className="space-y-4">
              <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">Key KPIs</p>
                <div className="mt-4 space-y-3">
                  {(kpiSeries.length > 0 ? kpiSeries : [{ label: 'Completed bookings', value: 0 }, { label: 'Pending approvals', value: 0 }, { label: 'Average response time', value: '6 min' }]).map((item) => (
                    <div key={item.label} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                      <span className="text-sm text-slate-600">{item.label}</span>
                      <span className="font-semibold text-slate-900">{typeof item.value === 'number' ? item.value : item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">Support summary</p>
                <p className="mt-4 text-sm text-slate-600">No critical outages. Refund requests are down by 8% month over month.</p>
              </div>
            </div>
          </div>
        );
      case 'Analytics':
        return (
          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-xl font-semibold text-slate-900">Performance analytics</h3>
              <p className="mt-2 text-sm text-slate-600">Quick view of service capacity and booking conversion.</p>
              <ProgressStack data={occupancySeries.length > 0 ? occupancySeries : [{ label: 'Cab', value: 0 }, { label: 'Guide', value: 0 }, { label: 'Hotel', value: 0 }]} />
            </div>
            <div className="space-y-4">
              {overviewCards.map((card) => (
                <MetricCard key={card.title} title={card.title} value={card.value} subtitle={card.subtitle} tone={card.tone} />
              ))}
            </div>
          </div>
        );
      default:
        return (
          <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-[1.5rem] border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-700 p-6 text-white shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-200">Admin control center</p>
              <h3 className="mt-3 text-3xl font-semibold">Welcome back, {user?.fullName || 'admin'}.</h3>
              <p className="mt-3 text-sm leading-7 text-slate-200">Monitor the platform, manage partners, and keep the travel experience running smoothly.</p>
            </div>
            <div className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">Live stats</p>
              <div className="mt-4 space-y-3">
                {stats.map((item) => (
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
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.16),_transparent_40%),linear-gradient(135deg,_#f8fafc_0%,_#ffffff_100%)] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto flex max-w-7xl flex-col overflow-hidden rounded-[2rem] border border-slate-200 bg-white/90 shadow-[0_25px_80px_-30px_rgba(37,99,235,0.4)] backdrop-blur xl:flex-row">
        <aside className="w-full border-b border-slate-200 bg-slate-950 px-4 py-5 text-white xl:w-72 xl:border-b-0 xl:border-r xl:px-6 xl:py-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-300">GoTrip</p>
            <h2 className="mt-3 text-2xl font-semibold">Admin Dashboard</h2>
            <p className="mt-2 text-sm text-slate-400">Manage travel operations from one polished control center.</p>
          </div>

          <nav className="mt-8 flex flex-wrap gap-2 xl:flex-col xl:gap-2">
            {(['Overview', 'Manage Travellers', 'Manage Drivers', 'Manage Guides', 'Manage Destinations', 'Manage Bookings', 'Manage Payments', 'Reports', 'Analytics'] as SectionKey[]).map((item) => (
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
            <p className="text-sm text-slate-400">Platform health</p>
            <p className="mt-2 text-lg font-semibold text-white">All systems operational</p>
          </div>
        </aside>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-600">{activeSection}</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Hello, {user?.fullName || 'admin'}.</h1>
            </div>
            <div className="flex gap-2">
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
