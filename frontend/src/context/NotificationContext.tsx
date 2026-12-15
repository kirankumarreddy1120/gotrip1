import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppContext, type AppNotificationState } from './AppContext';
import notificationService from '../api/notificationService';
import { getAccessToken } from '../lib/authStorage';

export type NotificationType = 'Booking confirmed' | 'Driver assigned' | 'Guide assigned' | 'Payment successful' | 'Trip reminder' | 'Profile updated' | 'Booking update failed' | 'Payment update failed' | 'Invoice unavailable' | 'Invoice downloaded' | 'Invoice download failed' | 'Ticket downloaded';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
}

interface NotificationContextValue {
  notifications: NotificationItem[];
  unreadCount: number;
  refreshNotifications: () => Promise<void>;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addNotification: (type: NotificationType, message?: string) => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

const defaultMessages: Record<NotificationType, string> = {
  'Booking confirmed': 'Your booking has been confirmed and the itinerary is ready.',
  'Driver assigned': 'A driver has been matched to your trip and is ready to assist.',
  'Guide assigned': 'A local guide has been assigned to your tour experience.',
  'Payment successful': 'Your payment was completed successfully and a receipt has been sent.',
  'Trip reminder': 'Your upcoming trip starts soon. Please review the final itinerary.',
  'Profile updated': 'Your profile was updated successfully.',
  'Booking update failed': 'We could not create your booking yet. Please try again.',
  'Payment update failed': 'We could not complete your payment yet. Please try again.',
  'Invoice unavailable': 'Payment details were not received yet.',
  'Invoice downloaded': 'Your invoice has been downloaded successfully.',
  'Invoice download failed': 'We could not download the invoice right now.',
  'Ticket downloaded': 'Your travel ticket was downloaded successfully.'
};

function createNotification(type: NotificationType, customMessage?: string): NotificationItem {
  return {
    id: `${type.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
    type,
    title: type,
    message: customMessage ?? defaultMessages[type],
    createdAt: 'Just now'
  };
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { notifications: appNotifications, addNotification: addAppNotification, removeNotification: removeAppNotification, clearNotifications: clearAppNotifications } = useContext(AppContext);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [notificationItems, setNotificationItems] = useState<NotificationItem[]>([]);

  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => setIsDrawerOpen(false);
  const toggleDrawer = () => setIsDrawerOpen((value) => !value);

  const notifications: NotificationItem[] = useMemo(() => {
    const combined = [...notificationItems, ...appNotifications.map((item) => ({
      id: item.id,
      type: (item.title as NotificationType) ?? 'Booking confirmed',
      title: item.title,
      message: item.message,
      createdAt: item.createdAt
    }))];

    return combined.filter((item, index, arr) => arr.findIndex((candidate) => candidate.id === item.id) === index);
  }, [appNotifications, notificationItems]);

  const refreshNotifications = async () => {
    try {
      const response = await notificationService.getNotifications();
      const items = (response?.data ?? []) as Array<{ _id?: string; id?: string; title: string; message: string; createdAt?: string }>;
      setNotificationItems(
        items.map((item) => ({
          id: item._id ?? item.id ?? `${item.title}-${Date.now()}`,
          type: (item.title as NotificationType) ?? 'Booking confirmed',
          title: item.title,
          message: item.message,
          createdAt: item.createdAt ?? new Date().toISOString()
        }))
      );
    } catch {
      setNotificationItems([]);
    }
  };

  const addNotification = (type: NotificationType, message?: string) => {
    addAppNotification({
      title: type,
      message: message ?? defaultMessages[type],
      type: 'info'
    });
  };

  const removeNotification = async (id: string) => {
    try {
      await notificationService.dismissNotification(id);
    } catch {
      // fall back to local state when the API call fails
    }

    removeAppNotification(id);
    setNotificationItems((current) => current.filter((item) => item.id !== id));
  };

  const clearAll = () => clearAppNotifications();

  const value = useMemo<NotificationContextValue>(
    () => ({
      notifications,
      unreadCount: notifications.length,
      refreshNotifications,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addNotification,
      removeNotification,
      clearAll
    }),
    [notifications, isDrawerOpen]
  );

  useEffect(() => {
    if (getAccessToken()) {
      void refreshNotifications();
    }
  }, []);

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error('useNotifications must be used inside a NotificationProvider');
  }

  return context;
}
