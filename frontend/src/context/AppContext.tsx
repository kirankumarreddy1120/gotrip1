import { createContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';

export type AppTheme = 'light' | 'dark';

export interface AppUserProfile {
  id?: string;
  fullName?: string;
  email?: string;
  role?: string;
  phone?: string;
  avatar?: string;
}

export interface AppDestinationSelection {
  id?: string;
  name: string;
  state?: string;
  image?: string;
}

export interface AppPackageSelection {
  id?: string;
  name: string;
  duration?: string;
  price?: number;
  image?: string;
}

export interface AppCabSelection {
  id?: string;
  name?: string;
  driverName?: string;
  fare?: number;
  estimatedArrival?: string;
  vehicleNumber?: string;
}

export interface AppGuideSelection {
  id?: string;
  name?: string;
  experience?: string;
  pricePerDay?: number;
  rating?: number;
  language?: string;
}

export interface AppBookingState {
  id?: string;
  status: 'draft' | 'pending' | 'confirmed' | 'cancelled';
  route?: string;
  travelDate?: string;
  travelStartDate?: string;
  travelEndDate?: string;
  travellers?: string | number;
  selectedPlaces?: string[];
  totalDistance?: string;
  totalDays?: string;
  budget?: string;
  fuel?: string;
  hotelNights?: string;
  selectedCab?: AppCabSelection;
  selectedGuide?: AppGuideSelection;
  selectedLanguage?: string;
  tripDays?: number;
  totalAmount?: number;
  paymentMethod?: string;
  updatedAt?: string;
}

export interface AppNotificationState {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  createdAt: string;
  read?: boolean;
}

interface AppContextValue {
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  loggedInUser: AppUserProfile | null;
  setLoggedInUser: (user: AppUserProfile | null) => void;
  selectedDestination: AppDestinationSelection | null;
  setSelectedDestination: (destination: AppDestinationSelection | null) => void;
  selectedPackage: AppPackageSelection | null;
  setSelectedPackage: (pkg: AppPackageSelection | null) => void;
  booking: AppBookingState;
  setBooking: (booking: AppBookingState) => void;
  updateBooking: (updates: Partial<AppBookingState>) => void;
  selectedGuide: AppGuideSelection | null;
  setSelectedGuide: (guide: AppGuideSelection | null) => void;
  selectedCab: AppCabSelection | null;
  setSelectedCab: (cab: AppCabSelection | null) => void;
  notifications: AppNotificationState[];
  addNotification: (notification: Omit<AppNotificationState, 'id' | 'createdAt'> & { id?: string; createdAt?: string }) => void;
  removeNotification: (id: string) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  resetBookingFlow: () => void;
}

const defaultValue: AppContextValue = {
  theme: 'light',
  setTheme: () => undefined,
  loggedInUser: null,
  setLoggedInUser: () => undefined,
  selectedDestination: null,
  setSelectedDestination: () => undefined,
  selectedPackage: null,
  setSelectedPackage: () => undefined,
  booking: { status: 'draft' },
  setBooking: () => undefined,
  updateBooking: () => undefined,
  selectedGuide: null,
  setSelectedGuide: () => undefined,
  selectedCab: null,
  setSelectedCab: () => undefined,
  notifications: [],
  addNotification: () => undefined,
  removeNotification: () => undefined,
  markNotificationRead: () => undefined,
  clearNotifications: () => undefined,
  resetBookingFlow: () => undefined
};

function getInitialTheme(): AppTheme {
  if (typeof window === 'undefined') {
    return 'light';
  }

  const storedTheme = window.localStorage.getItem('gotrip-theme');
  if (storedTheme === 'light' || storedTheme === 'dark') {
    return storedTheme;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getInitialState() {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const storedState = window.localStorage.getItem('gotrip-app-state');
    return storedState ? JSON.parse(storedState) : null;
  } catch {
    return null;
  }
}

export const AppContext = createContext<AppContextValue>(defaultValue);

export function AppProvider({ children }: { children: ReactNode }) {
  const { user: authUser } = useAuth();
  const storedState = useMemo(() => getInitialState(), []);

  const [theme, setThemeState] = useState<AppTheme>(() => storedState?.theme ?? getInitialTheme());
  const [loggedInUser, setLoggedInUserState] = useState<AppUserProfile | null>(() => storedState?.loggedInUser ?? authUser ?? null);
  const [selectedDestination, setSelectedDestinationState] = useState<AppDestinationSelection | null>(() => storedState?.selectedDestination ?? null);
  const [selectedPackage, setSelectedPackageState] = useState<AppPackageSelection | null>(() => storedState?.selectedPackage ?? null);
  const [booking, setBookingState] = useState<AppBookingState>(() => storedState?.booking ?? { status: 'draft' });
  const [selectedGuide, setSelectedGuideState] = useState<AppGuideSelection | null>(() => storedState?.selectedGuide ?? null);
  const [selectedCab, setSelectedCabState] = useState<AppCabSelection | null>(() => storedState?.selectedCab ?? null);
  const [notifications, setNotifications] = useState<AppNotificationState[]>(() => storedState?.notifications ?? []);

  useEffect(() => {
    if (authUser) {
      setLoggedInUserState(authUser);
    }
  }, [authUser]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem('gotrip-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(
      'gotrip-app-state',
      JSON.stringify({
        theme,
        loggedInUser,
        selectedDestination,
        selectedPackage,
        booking,
        selectedGuide,
        selectedCab,
        notifications
      })
    );
  }, [theme, loggedInUser, selectedDestination, selectedPackage, booking, selectedGuide, selectedCab, notifications]);

  const setTheme = (nextTheme: AppTheme) => {
    setThemeState(nextTheme);
  };

  const setLoggedInUser = (user: AppUserProfile | null) => {
    setLoggedInUserState(user);
  };

  const setSelectedDestination = (destination: AppDestinationSelection | null) => {
    setSelectedDestinationState(destination);
  };

  const setSelectedPackage = (pkg: AppPackageSelection | null) => {
    setSelectedPackageState(pkg);
  };

  const setBooking = (nextBooking: AppBookingState) => {
    setBookingState(nextBooking);
  };

  const updateBooking = (updates: Partial<AppBookingState>) => {
    setBookingState((current) => ({
      ...current,
      ...updates,
      updatedAt: new Date().toISOString()
    }));
  };

  const setSelectedGuide = (guide: AppGuideSelection | null) => {
    setSelectedGuideState(guide);
  };

  const setSelectedCab = (cab: AppCabSelection | null) => {
    setSelectedCabState(cab);
  };

  const addNotification = (notification: Omit<AppNotificationState, 'id' | 'createdAt'> & { id?: string; createdAt?: string }) => {
    const nextNotification: AppNotificationState = {
      id: notification.id ?? `notification-${Date.now()}`,
      title: notification.title,
      message: notification.message,
      type: notification.type ?? 'info',
      createdAt: notification.createdAt ?? new Date().toISOString(),
      read: notification.read ?? false
    };

    setNotifications((current) => [nextNotification, ...current].slice(0, 8));
  };

  const removeNotification = (id: string) => {
    setNotifications((current) => current.filter((notification) => notification.id !== id));
  };

  const markNotificationRead = (id: string) => {
    setNotifications((current) => current.map((notification) => (notification.id === id ? { ...notification, read: true } : notification)));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const resetBookingFlow = () => {
    setSelectedDestination(null);
    setSelectedPackage(null);
    setBooking({ status: 'draft' });
    setSelectedGuide(null);
    setSelectedCab(null);
    clearNotifications();
  };

  const value = useMemo<AppContextValue>(
    () => ({
      theme,
      setTheme,
      loggedInUser,
      setLoggedInUser,
      selectedDestination,
      setSelectedDestination,
      selectedPackage,
      setSelectedPackage,
      booking,
      setBooking,
      updateBooking,
      selectedGuide,
      setSelectedGuide,
      selectedCab,
      setSelectedCab,
      notifications,
      addNotification,
      removeNotification,
      markNotificationRead,
      clearNotifications,
      resetBookingFlow
    }),
    [theme, loggedInUser, selectedDestination, selectedPackage, booking, selectedGuide, selectedCab, notifications]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
