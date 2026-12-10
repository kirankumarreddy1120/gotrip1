export function getRoleRedirectPath(role?: string) {
  const normalizedRole = role?.toLowerCase();

  switch (normalizedRole) {
    case 'driver':
      return '/driver';
    case 'guide':
      return '/guide';
    case 'admin':
      return '/admin';
    case 'traveller':
    default:
      return '/traveller';
  }
}
