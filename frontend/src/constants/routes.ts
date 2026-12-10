export const publicRoutes = [
  { path: '/', label: 'Home' },
  { path: '/login', label: 'Login' },
  { path: '/register', label: 'Register' }
] as const;

export const protectedRoutes = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/traveller', label: 'Traveller' },
  { path: '/driver', label: 'Driver' },
  { path: '/guide', label: 'Guide' },
  { path: '/admin', label: 'Admin' }
] as const;
