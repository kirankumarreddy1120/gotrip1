import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';
import AppLayout from '../layouts/AppLayout';
import ProtectedRoute from '../components/common/ProtectedRoute';
import RoleRoute from '../components/common/RoleRoute';
import PageTransition from '../components/common/PageTransition';
import DashboardRoute from '../components/common/DashboardRoute';
import NotFoundPage from '../components/common/NotFoundPage';

const HomePage = lazy(() => import('../pages/Home'));
const LoginPage = lazy(() => import('../pages/Login'));
const LoginSelectionPage = lazy(() => import('../pages/LoginSelection'));
const RegisterPage = lazy(() => import('../pages/Register'));
const RegisterSelectionPage = lazy(() => import('../pages/RegisterSelection'));
const RegisterTravellerPage = lazy(() => import('../pages/RegisterTraveller'));
const RegisterDriverPage = lazy(() => import('../pages/RegisterDriver'));
const RegisterGuidePage = lazy(() => import('../pages/RegisterGuide'));
const TravellerDashboardPage = lazy(() => import('../pages/TravellerDashboard'));
const DriverDashboardPage = lazy(() => import('../pages/DriverDashboard'));
const GuideDashboardPage = lazy(() => import('../pages/GuideDashboard'));
const AdminDashboardPage = lazy(() => import('../pages/AdminDashboard'));
const TripPlannerPage = lazy(() => import('../pages/TripPlanner'));
const CabBookingPage = lazy(() => import('../pages/CabBooking'));
const GuideBookingPage = lazy(() => import('../pages/GuideBooking'));
const BookingSummaryPage = lazy(() => import('../pages/BookingSummary'));
const PaymentPage = lazy(() => import('../pages/Payment'));
const BookingSuccessPage = lazy(() => import('../pages/BookingSuccess'));

const withPageTransition = (element: JSX.Element) => <PageTransition>{element}</PageTransition>;

export const routeConfig: RouteObject[] = [
  {
    path: '/',
    element: withPageTransition(<HomePage />)
  },
  {
    path: '/select-role',
    element: withPageTransition(<LoginSelectionPage />)
  },
  {
    path: '/login',
    element: withPageTransition(<LoginPage />)
  },
  {
    path: '/register',
    element: withPageTransition(<RegisterPage />)
  },
  {
    path: '/register-selection',
    element: withPageTransition(<RegisterSelectionPage />)
  },
  {
    path: '/register/traveller',
    element: withPageTransition(<RegisterTravellerPage />)
  },
  {
    path: '/register/driver',
    element: withPageTransition(<RegisterDriverPage />)
  },
  {
    path: '/register/guide',
    element: withPageTransition(<RegisterGuidePage />)
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/dashboard',
        element: withPageTransition(<DashboardRoute />)
      },
      {
        element: <RoleRoute roles={['traveller']} />,
        children: [
          { path: '/trip-planner', element: withPageTransition(<TripPlannerPage />) },
          { path: '/cab-booking', element: withPageTransition(<CabBookingPage />) },
          { path: '/guide-booking', element: withPageTransition(<GuideBookingPage />) },
          { path: '/booking-summary', element: withPageTransition(<BookingSummaryPage />) },
          { path: '/payment', element: withPageTransition(<PaymentPage />) },
          { path: '/booking-success', element: withPageTransition(<BookingSuccessPage />) },
          { path: '/traveller', element: withPageTransition(<TravellerDashboardPage />) }
        ]
      },
      {
        element: <RoleRoute roles={['driver']} />,
        children: [{ path: '/driver', element: withPageTransition(<DriverDashboardPage />) }]
      },
      {
        element: <RoleRoute roles={['guide']} />,
        children: [{ path: '/guide', element: withPageTransition(<GuideDashboardPage />) }]
      },
      {
        element: <RoleRoute roles={['admin']} />,
        children: [{ path: '/admin', element: withPageTransition(<AdminDashboardPage />) }]
      }
    ]
  },
  {
    path: '/unauthorized',
    element: withPageTransition(<AppLayout><div className="p-6">Unauthorized</div></AppLayout>)
  },
  {
    path: '*',
    element: withPageTransition(<AppLayout><NotFoundPage /></AppLayout>)
  }
];
