import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';
import { PaperProvider } from 'react-native-paper';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from '../context/AuthContext';
import { PreferencesProvider, PreferencesContext } from '../context/PreferencesContext';
import { queryClient } from '../services';
import { PushNotificationManager } from '../components/PushNotificationManager';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PreferencesProvider>
          <PreferencesContext.Consumer>
            {(preferences) => (
              <PaperProvider theme={preferences?.theme}>
                <QueryClientProvider client={queryClient}>
                  <AuthProvider>
                    <PushNotificationManager />
                    {children}
                  </AuthProvider>
                </QueryClientProvider>
              </PaperProvider>
            )}
          </PreferencesContext.Consumer>
        </PreferencesProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
