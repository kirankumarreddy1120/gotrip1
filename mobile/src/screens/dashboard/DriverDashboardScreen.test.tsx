import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { Provider as PaperProvider } from 'react-native-paper';
import { AuthContext } from '../../context/AuthContext';
import { DriverDashboardScreen } from './DriverDashboardScreen';

jest.mock('../../services/driverService', () => ({
  driverService: {
    getDashboard: jest.fn(() => Promise.resolve({ data: { data: { todaysTrips: 1, upcomingTrips: 2, completedTrips: 3, averageRating: 4.5 } } })),
    getRideRequests: jest.fn(() => Promise.resolve({ data: { data: [] } })),
    getEarnings: jest.fn(() => Promise.resolve({ data: { data: { summary: { dailyEarnings: 100, weeklyEarnings: 300, monthlyEarnings: 1200 } } } })),
    getNotifications: jest.fn(() => Promise.resolve({ data: { data: [] } })),
    getProfile: jest.fn(() => Promise.resolve({ data: { data: { name: 'Test Driver', email: 'driver@example.com', availability: true } } }))
  }
}));

jest.mock('../../services/realtime', () => ({
  connectRealtime: jest.fn(() => ({ on: jest.fn(), off: jest.fn() })),
  disconnectRealtime: jest.fn()
}));

const authValue = {
  user: { name: 'Test Driver', role: 'driver' },
  accessToken: 'fake-token',
  refreshToken: 'fake-refresh',
  isAuthenticated: true,
  isReady: true,
  signIn: jest.fn(),
  signOut: jest.fn(),
  hydrate: jest.fn()
};

describe('DriverDashboardScreen', () => {
  it('renders driver dashboard content', async () => {
    let screen: ReturnType<typeof render> | null = null;
    try {
      screen = render(
        <AuthContext.Provider value={authValue as any}>
          <PaperProvider>
            <DriverDashboardScreen />
          </PaperProvider>
        </AuthContext.Provider>
      );
    } catch (renderError) {
      // eslint-disable-next-line no-console
      console.error('Render error:', renderError);
      throw renderError;
    }

    await waitFor(
      () => {
        expect(screen?.queryByText('Loading driver dashboard...')).toBeNull();
      },
      { timeout: 5000 }
    );

    expect(screen?.getByText('Driver mode')).toBeTruthy();
    expect(screen?.getByText('Availability')).toBeTruthy();
    expect(screen?.getByText('Ride requests')).toBeTruthy();
    expect(screen?.queryByText(/current location/i)).toBeNull();
    expect(screen?.queryByText(/location tracking/i)).toBeNull();
  });
});
