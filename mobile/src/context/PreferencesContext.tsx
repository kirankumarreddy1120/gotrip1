import React, { createContext, ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { darkTheme, lightTheme } from '../theme';

export type ThemeMode = 'light' | 'dark';
export type LanguagePreference = 'English' | 'Hindi' | 'Spanish';

export interface NotificationPreference {
  push: boolean;
  email: boolean;
  updates: boolean;
}

interface PreferencesContextValue {
  themeMode: ThemeMode;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  language: LanguagePreference;
  setLanguage: (language: LanguagePreference) => void;
  notificationPreferences: NotificationPreference;
  setNotificationPreferences: (preferences: Partial<NotificationPreference>) => void;
  theme: typeof lightTheme;
  isReady: boolean;
}

const PreferencesContext = createContext<PreferencesContextValue>({
  themeMode: 'light',
  toggleTheme: async () => undefined,
  setThemeMode: async () => undefined,
  language: 'English',
  setLanguage: async () => undefined,
  notificationPreferences: { push: true, email: true, updates: true },
  setNotificationPreferences: async () => undefined,
  theme: lightTheme,
  isReady: false
});

const THEME_KEY = 'gotrip_theme_mode';
const LANGUAGE_KEY = 'gotrip_language';
const NOTIFICATIONS_KEY = 'gotrip_notification_preferences';

const defaultNotifications: NotificationPreference = {
  push: true,
  email: true,
  updates: true
};

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [themeMode, setThemeModeState] = useState<ThemeMode>('light');
  const [language, setLanguageState] = useState<LanguagePreference>('English');
  const [notificationPreferences, setNotificationPreferencesState] = useState<NotificationPreference>(defaultNotifications);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function loadPreferences() {
      try {
        const [storedTheme, storedLanguage, storedNotifications] = await Promise.all([
          AsyncStorage.getItem(THEME_KEY),
          AsyncStorage.getItem(LANGUAGE_KEY),
          AsyncStorage.getItem(NOTIFICATIONS_KEY)
        ]);

        if (storedTheme === 'dark' || storedTheme === 'light') {
          setThemeModeState(storedTheme);
        }

        if (storedLanguage === 'English' || storedLanguage === 'Hindi' || storedLanguage === 'Spanish') {
          setLanguageState(storedLanguage);
        }

        if (storedNotifications) {
          const parsed = JSON.parse(storedNotifications) as NotificationPreference;
          setNotificationPreferencesState({
            ...defaultNotifications,
            ...parsed
          });
        }
      } catch {
        // Ignore storage failures and continue with defaults.
      } finally {
        setIsReady(true);
      }
    }

    void loadPreferences();
  }, []);

  const setThemeMode = useCallback(async (mode: ThemeMode) => {
    setThemeModeState(mode);
    await AsyncStorage.setItem(THEME_KEY, mode);
  }, []);

  const toggleTheme = useCallback(async () => {
    setThemeModeState((current) => {
      const next = current === 'light' ? 'dark' : 'light';
      AsyncStorage.setItem(THEME_KEY, next).catch(() => undefined);
      return next;
    });
  }, []);

  const setLanguage = useCallback(async (nextLanguage: LanguagePreference) => {
    setLanguageState(nextLanguage);
    await AsyncStorage.setItem(LANGUAGE_KEY, nextLanguage);
  }, []);

  const setNotificationPreferences = useCallback(async (preferences: Partial<NotificationPreference>) => {
    setNotificationPreferencesState((current) => {
      const next = { ...current, ...preferences };
      AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      themeMode,
      toggleTheme,
      setThemeMode,
      language,
      setLanguage,
      notificationPreferences,
      setNotificationPreferences,
      theme: themeMode === 'dark' ? darkTheme : lightTheme,
      isReady
    }),
    [language, notificationPreferences, isReady, setLanguage, setNotificationPreferences, setThemeMode, themeMode, toggleTheme]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export { PreferencesContext };
