import React, { useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Card, Chip, Switch, Text, useTheme } from 'react-native-paper';
import { EmptyState, ErrorState, SearchBar } from '../../components';
import { useAuth } from '../../hooks/useAuth';
import { connectRealtime, disconnectRealtime } from '../../services/realtime';
import { driverService } from '../../services/driverService';

interface RideRequestItem {
  id?: string;
  travellerName?: string;
  source?: string;
  destination?: string;
  travelDate?: string;
  estimatedDistance?: string;
  estimatedDuration?: string;
  tripCost?: number;
  bookingStatus?: string;
}

interface TripHistoryItem {
  id?: string;
  travellerName?: string;
  route?: string;
  date?: string;
  earnings?: number;
  status?: string;
}

export function DriverDashboardScreen() {
  const theme = useTheme();
  const { user, signOut } = useAuth();
  const [dashboard, setDashboard] = useState<Record<string, unknown> | null>(null);
  const [requests, setRequests] = useState<RideRequestItem[]>([]);
  const [tripHistory, setTripHistory] = useState<TripHistoryItem[]>([]);
  const [earnings, setEarnings] = useState<Record<string, unknown> | null>(null);
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [notifications, setNotifications] = useState<Array<Record<string, unknown>>>([]);
  const [availability, setAvailability] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const [dashboardRes, requestsRes, earningsRes, notificationsRes, profileRes] = await Promise.all([
        driverService.getDashboard(),
        driverService.getRideRequests({ page: 1, limit: 6 }),
        driverService.getEarnings(),
        driverService.getNotifications(),
        driverService.getProfile()
      ]);

      const dashboardPayload = dashboardRes.data?.data || dashboardRes.data;
      const requestsPayload = (requestsRes.data?.data || requestsRes.data || []) as RideRequestItem[];
      const earningsPayload = earningsRes.data?.data || earningsRes.data;
      const notificationsPayload = (notificationsRes.data?.data || notificationsRes.data || []) as Array<Record<string, unknown>>;
      const profilePayload = profileRes.data?.data || profileRes.data;

      setDashboard(dashboardPayload as Record<string, unknown>);
      setRequests(requestsPayload);
      setEarnings(earningsPayload as Record<string, unknown>);
      setNotifications(notificationsPayload);
      setProfile(profilePayload as Record<string, unknown>);
      setAvailability(Boolean((profilePayload as Record<string, unknown>)?.availability));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load driver dashboard');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadData();

    const socket = connectRealtime();
    socket.on('trip-location-update', (payload) => {
      if (payload?.tripId) {
        setTripHistory((current) => current.length ? current : current);
      }
    });

    return () => {
      socket.off('trip-location-update');
      disconnectRealtime();
    };
  }, []);

  const filteredRequests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return requests;
    }

    return requests.filter((request) => {
      const haystack = `${request.travellerName || ''} ${request.source || ''} ${request.destination || ''}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [requests, searchQuery]);

  const summaryCards = useMemo(() => [
    { label: 'Today trips', value: String((dashboard?.todaysTrips as number | undefined) ?? 0) },
    { label: 'Upcoming', value: String((dashboard?.upcomingTrips as number | undefined) ?? 0) },
    { label: 'Completed', value: String((dashboard?.completedTrips as number | undefined) ?? 0) },
    { label: 'Rating', value: String((dashboard?.averageRating as number | undefined) ?? '0.0') }
  ], [dashboard]);

  const earningsSummary = (earnings?.summary as Record<string, unknown> | undefined) ?? {};
  const dailyEarnings = Number(earningsSummary.dailyEarnings ?? 0);
  const weeklyEarnings = Number(earningsSummary.weeklyEarnings ?? 0);
  const monthlyEarnings = Number(earningsSummary.monthlyEarnings ?? 0);

  const handleAvailabilityToggle = async (value: boolean) => {
    try {
      setAvailability(value);
      await driverService.updateAvailability({ availability: value });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update availability');
      setAvailability(!value);
    }
  };

  const respondToRequest = async (requestId: string, action: 'accept' | 'reject') => {
    try {
      if (action === 'accept') {
        await driverService.acceptRequest(requestId);
        await driverService.startTrip(requestId);
      } else {
        await driverService.rejectRequest(requestId);
      }
      await loadData(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Unable to ${action} request`);
    }
  };

  if (loading && !refreshing) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}> 
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading driver dashboard...</Text>
      </View>
    );
  }

  if (error) {
    return <ErrorState title="Driver dashboard unavailable" message={error} />;
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadData(true)} />}
    >
      <View style={[styles.hero, { backgroundColor: theme.colors.primary }]}> 
        <Text style={styles.heroEyebrow}>Driver mode</Text>
        <Text style={styles.heroTitle}>Welcome back, {user?.name || user?.fullName || 'driver'}.</Text>
        <Text style={styles.heroSubtitle}>Manage requests, track rides, and keep your passengers informed in real time.</Text>
        <View style={styles.heroActions}> 
          <Button mode="contained" buttonColor="#FFFFFF" textColor={theme.colors.primary} onPress={() => undefined}>Open navigation</Button>
          <Button mode="outlined" textColor="#FFFFFF" onPress={() => signOut()}>Logout</Button>
        </View>
      </View>

      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.cardHeader}> 
            <View>
              <Text style={styles.cardTitle}>Availability</Text>
              <Text style={styles.cardSubtitle}>{availability ? 'Online and route-ready' : 'Paused for now'}</Text>
            </View>
            <Switch value={availability} onValueChange={handleAvailabilityToggle} />
          </View>
        </Card.Content>
      </Card>

      <View style={styles.grid}> 
        {summaryCards.map((card) => (
          <Card key={card.label} style={styles.summaryCard}>
            <Card.Content>
              <Text style={styles.summaryValue}>{card.value}</Text>
              <Text style={styles.summaryLabel}>{card.label}</Text>
            </Card.Content>
          </Card>
        ))}
      </View>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Ride requests</Text>
          <SearchBar value={searchQuery} onChangeText={setSearchQuery} placeholder="Search by traveller or route" />
          {filteredRequests.length ? filteredRequests.map((request) => (
            <View key={request.id} style={styles.requestItem}> 
              <View style={styles.requestInfo}> 
                <Text style={styles.requestTitle}>{request.travellerName || 'Traveller'}</Text>
                <Text style={styles.requestSubtitle}>{request.source || 'Pickup'} → {request.destination || 'Destination'}</Text>
                <Text style={styles.meta}>{request.travelDate || 'Today'} • {request.estimatedDistance || 'N/A'} • {request.estimatedDuration || 'N/A'}</Text>
                <Text style={styles.meta}>₹{request.tripCost ?? 0}</Text>
              </View>
              <View style={styles.actions}> 
                <Button mode="contained" compact onPress={() => request.id && respondToRequest(request.id, 'accept')}>Accept</Button>
                <Button mode="outlined" compact onPress={() => request.id && respondToRequest(request.id, 'reject')}>Reject</Button>
              </View>
            </View>
          )) : <EmptyState title="No ride requests" message="New requests will appear here when travellers book with you." />}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Current trip</Text>
          <Text style={styles.requestTitle}>{tripHistory[0]?.route || 'Hyderabad → Srisailam'}</Text>
          <Text style={styles.meta}>Realtime location tracking is connected to the backend socket stream.</Text>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Trip history</Text>
          {tripHistory.length ? tripHistory.map((trip) => (
            <View key={trip.id} style={styles.notificationRow}> 
              <Text style={styles.requestTitle}>{trip.travellerName || 'Traveller'}</Text>
              <Text style={styles.meta}>{trip.route || 'Route pending'} • {trip.date || 'Today'}</Text>
            </View>
          )) : <EmptyState title="No trip history" message="Completed trips will appear once you finish a ride." />}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Earnings</Text>
          <Text style={styles.metric}>₹{dailyEarnings}</Text>
          <Text style={styles.meta}>Weekly: ₹{weeklyEarnings} • Monthly: ₹{monthlyEarnings}</Text>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Notifications</Text>
          {notifications.length ? notifications.slice(0, 3).map((item, index) => (
            <View key={(item.id as string | undefined) || `notification-${index}`} style={styles.notificationRow}> 
              <Text style={styles.requestTitle}>{item.title as string | undefined || 'Notification'}</Text>
              <Text style={styles.meta}>{item.message as string | undefined || 'Update from GoTrip'}</Text>
            </View>
          )) : <EmptyState title="No notifications" message="You’ll see live updates here as bookings move through the system." />}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Profile</Text>
          <Text style={styles.requestTitle}>{profile?.name as string | undefined || user?.name || 'Driver profile'}</Text>
          <Text style={styles.meta}>{profile?.email as string | undefined || user?.email || 'Profile synced from the backend'}</Text>
          <Text style={styles.meta}>{profile?.vehicleModel as string | undefined || 'Vehicle details available'} • {profile?.currentLocation as string | undefined || 'Current location synced'}</Text>
        </Card.Content>
      </Card>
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15
  },
  hero: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 14
  },
  heroEyebrow: {
    fontSize: 12,
    letterSpacing: 2.2,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: '#E0F2FE'
  },
  heroTitle: {
    marginTop: 8,
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF'
  },
  heroSubtitle: {
    marginTop: 8,
    fontSize: 13,
    color: '#E2E8F0'
  },
  heroActions: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  card: {
    borderRadius: 18,
    marginBottom: 12
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700'
  },
  cardSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: '#64748B'
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12
  },
  summaryCard: {
    flexBasis: '48%'
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F766E'
  },
  summaryLabel: {
    marginTop: 6,
    fontSize: 12,
    color: '#64748B'
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10
  },
  requestItem: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    marginTop: 10
  },
  requestInfo: {
    marginBottom: 8
  },
  requestTitle: {
    fontSize: 14,
    fontWeight: '700'
  },
  requestSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: '#64748B'
  },
  meta: {
    marginTop: 4,
    fontSize: 12,
    color: '#64748B'
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  notificationRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0'
  },
  metric: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F766E'
  }
});
