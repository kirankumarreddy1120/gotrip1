export type MockRole = 'traveller' | 'guide' | 'driver' | 'admin';

export interface MockAuthUser {
  id: string;
  fullName: string;
  email: string;
  role: MockRole;
}

export const mockUsers: MockAuthUser[] = [
  {
    id: 'traveller-demo',
    fullName: 'Aarohi Sharma',
    email: 'traveller@example.com',
    role: 'traveller'
  },
  {
    id: 'guide-demo',
    fullName: 'Sowmya Reddy',
    email: 'guide@example.com',
    role: 'guide'
  },
  {
    id: 'driver-demo',
    fullName: 'Meera Rao',
    email: 'driver@example.com',
    role: 'driver'
  },
  {
    id: 'admin-demo',
    fullName: 'Nikhil Verma',
    email: 'admin@example.com',
    role: 'admin'
  }
];

export function authenticateMockUser(email: string, password: string): MockAuthUser | null {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPassword = password.trim();

  if (!normalizedEmail || !normalizedPassword) {
    return null;
  }

  const user = mockUsers.find((candidate) => candidate.email === normalizedEmail);
  if (!user) {
    return null;
  }

  if (normalizedPassword === 'password123') {
    return user;
  }

  return null;
}
