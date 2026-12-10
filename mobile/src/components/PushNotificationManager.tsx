import { useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { usePreferences } from '../hooks/usePreferences';
import { registerForPushNotificationsAsync, savePushToken } from '../services/pushNotificationService';

export function PushNotificationManager() {
  const { user } = useAuth();
  const { notificationPreferences } = usePreferences();

  useEffect(() => {
    async function registerToken() {
      if (!user || !notificationPreferences.push) {
        return;
      }

      try {
        const token = await registerForPushNotificationsAsync();
        if (token) {
          await savePushToken(token);
        }
      } catch {
        // ignore failures for now
      }
    }

    void registerToken();
  }, [notificationPreferences.push, user]);

  return null;
}
