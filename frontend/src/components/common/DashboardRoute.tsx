import { lazy, Suspense } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const TravellerDashboardPage = lazy(() => import('../../pages/TravellerDashboard'));
const DriverDashboardPage = lazy(() => import('../../pages/DriverDashboard'));
const GuideDashboardPage = lazy(() => import('../../pages/GuideDashboard'));
const AdminDashboardPage = lazy(() => import('../../pages/AdminDashboard'));

export default function DashboardRoute() {
  const { user } = useAuth();
  const role = user?.role?.toLowerCase();

  const dashboardElement = (() => {
    switch (role) {
      case 'driver':
        return <DriverDashboardPage />;
      case 'guide':
        return <GuideDashboardPage />;
      case 'admin':
        return <AdminDashboardPage />;
      case 'traveller':
      default:
        return <TravellerDashboardPage />;
    }
  })();

  return <Suspense fallback={<div className="p-6 text-slate-600">Loading dashboard…</div>}>{dashboardElement}</Suspense>;
}
