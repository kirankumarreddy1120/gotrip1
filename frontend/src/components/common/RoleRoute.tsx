import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

interface RoleRouteProps {
  roles: string[];
  redirectTo?: string;
}

export default function RoleRoute({ roles, redirectTo = '/unauthorized' }: RoleRouteProps) {
  const { user } = useAuth();
  const role = user?.role?.toLowerCase();

  if (!role || !roles.includes(role)) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}
