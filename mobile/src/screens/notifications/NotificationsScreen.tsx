import React, { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Text, useTheme } from 'react-native-paper';
import { NotificationCard } from '../../components/ui/NotificationCard';
import { EmptyState, ErrorState } from '../../components';
import { useAuth } from '../../hooks/useAuth';
import { travellerService } from '../../services/travellerService';
import { driverService } from '../../services/driverService';
import { guideService } from '../../services/guideService';

interface NotificationItem {
  _id?: string;
  id?: string;
  title?: string;
  message?: string;
  isRead?: boolean;
  createdAt?: string;
}

export function NotificationsScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = async () => {
    setError(null);
    setLoading(true);

    try {
      let response;

      if (user?.role === 'driver') {
        response = await driverService.getNotifications();
      } else if (user?.role === 'guide') {
        response = await guideService.getNotifications();
      } else {
        response = await travellerService.getNotifications();
      }

      const payload = response.data?.data || response.data || [];
      setNotifications(payload as NotificationItem[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load notifications');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void fetchNotifications();
  }, [user?.role]);

  const refreshNotifications = async () => {
    setRefreshing(true);
    await fetchNotifications();
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}> 
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading notifications...</Text>
      </View>
    );
  }

  if (error) {
    return <ErrorState title="Notification error" message={error} />;
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshNotifications} />}
    >
      <Text variant="titleLarge" style={styles.header}>Notifications</Text>
      {notifications.length ? (
        notifications.map((notification) => (
          <NotificationCard
            key={notification._id || notification.id || Math.random().toString()}
            title={notification.title || 'Notification'}
            message={notification.message}
            time={notification.createdAt ? new Date(notification.createdAt).toLocaleString('en-IN') : ''}
          />
        ))
      ) : (
        <EmptyState title="No notifications" message="You will see booking, trip, payment, and guide notifications here." />
      )}

      <Button mode="contained" style={styles.refreshButton} onPress={refreshNotifications}>
        Refresh notifications
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  content: {
    padding: 16,
    paddingBottom: 40
  },
  header: {
    marginBottom: 12
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15
  },
  refreshButton: {
    marginTop: 16,
    borderRadius: 12
  }
});
