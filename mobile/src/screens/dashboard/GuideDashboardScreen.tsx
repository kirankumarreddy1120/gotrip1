import React, { useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Card, Chip, Text, Switch, useTheme } from 'react-native-paper';
import { EmptyState, ErrorState, SearchBar } from '../../components';
import { useAuth } from '../../hooks/useAuth';
import { guideService } from '../../services/guideService';

interface TourRequestItem {
  id?: string;
  travellerName?: string;
  travellerPhone?: string;
  destination?: string;
  travelDates?: string;
  tripDuration?: string;
  bookingStatus?: string;
  selectedTouristPlaces?: string[];
  languagesRequired?: string[];
}

export function GuideDashboardScreen() {
  const theme = useTheme();
  const { user, signOut } = useAuth();
  const [dashboard, setDashboard] = useState<Record<string, unknown> | null>(null);
  const [requests, setRequests] = useState<TourRequestItem[]>([]);
  const [earnings, setEarnings] = useState<Record<string, unknown> | null>(null);
  const [notifications, setNotifications] = useState<Array<Record<string, unknown>>>([]);
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [isAvailable, setIsAvailable] = useState(false);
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
        guideService.getDashboard(),
        guideService.getTourRequests({ page: 1, limit: 6 }),
        guideService.getEarnings(),
        guideService.getNotifications(),
        guideService.getProfile()
      ]);

      const dashboardPayload = dashboardRes.data?.data || dashboardRes.data;
      const requestsPayload = (requestsRes.data?.data || requestsRes.data || []) as TourRequestItem[];
      const earningsPayload = earningsRes.data?.data || earningsRes.data;
      const notificationsPayload = (notificationsRes.data?.data || notificationsRes.data || []) as Array<Record<string, unknown>>;
      const profilePayload = profileRes.data?.data || profileRes.data;

      setDashboard(dashboardPayload as Record<string, unknown>);
      setRequests(requestsPayload);
      setEarnings(earningsPayload as Record<string, unknown>);
      setNotifications(notificationsPayload);
      setProfile(profilePayload as Record<string, unknown>);
      setIsAvailable(Boolean((profilePayload as Record<string, unknown>)?.availability));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load guide dashboard');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const filteredRequests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return requests;
    }

    return requests.filter((request) => {
      const haystack = `${request.travellerName || ''} ${request.destination || ''} ${request.travelDates || ''}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [requests, searchQuery]);

  const summaryCards = useMemo(() => [
    { label: 'Today', value: String((dashboard?.todaysTours as number | undefined) ?? 0) },
    { label: 'Upcoming', value: String((dashboard?.upcomingTours as number | undefined) ?? 0) },
    { label: 'Completed', value: String((dashboard?.completedTours as number | undefined) ?? 0) },
    { label: 'Rating', value: String((dashboard?.averageRating as number | undefined) ?? 0) }
  ], [dashboard]);

  const earningsSummary = (earnings?.summary as Record<string, unknown> | undefined) ?? {};
  const weeklyEarnings = Number(earningsSummary.weeklyEarnings ?? 0);
  const monthlyEarnings = Number(earningsSummary.monthlyEarnings ?? 0);
  const dailyEarnings = Number(earningsSummary.dailyEarnings ?? 0);

  const handleAvailabilityToggle = async (value: boolean) => {
    try {
      setIsAvailable(value);
      await guideService.updateAvailability({ availability: value });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update availability');
      setIsAvailable(!value);
    }
  };

  const respondToRequest = async (requestId: string, action: 'accept' | 'reject') => {
    try {
      if (action === 'accept') {
        await guideService.acceptRequest(requestId);
      } else {
        await guideService.rejectRequest(requestId);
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
        <Text style={styles.loadingText}>Loading guide dashboard...</Text>
      </View>
    );
  }

  if (error) {
    return <ErrorState title="Guide dashboard unavailable" message={error} />;
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadData(true)} />}
    >
      <View style={[styles.hero, { backgroundColor: theme.colors.primary }]}> 
        <Text style={styles.heroEyebrow}>Guide mode</Text>
        <Text style={styles.heroTitle}>Welcome back, {user?.name || user?.fullName || 'guide'}.</Text>
        <Text style={styles.heroSubtitle}>Manage requests, stay available for tours, and keep your travellers informed.</Text>
        <View style={styles.heroActions}> 
          <Button mode="contained" buttonColor="#FFFFFF" textColor={theme.colors.primary} onPress={() => undefined}>View requests</Button>
          <Button mode="outlined" textColor="#FFFFFF" onPress={() => signOut()}>Logout</Button>
        </View>
      </View>

      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.cardHeader}> 
            <View>
              <Text style={styles.cardTitle}>Availability</Text>
              <Text style={styles.cardSubtitle}>{isAvailable ? 'Accepting new tours' : 'Paused for now'}</Text>
            </View>
            <Switch value={isAvailable} onValueChange={handleAvailabilityToggle} />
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
          <Text style={styles.sectionTitle}>Tour requests</Text>
          <SearchBar value={searchQuery} onChangeText={setSearchQuery} placeholder="Search requests by traveller or destination" />
          {filteredRequests.length ? filteredRequests.map((request) => (
            <View key={request.id} style={styles.requestItem}> 
              <View style={styles.requestInfo}> 
                <Text style={styles.requestTitle}>{request.travellerName || 'Traveller'}</Text>
                {request.travellerPhone ? <Text style={styles.meta}>{request.travellerPhone}</Text> : null}
                <Text style={styles.requestSubtitle}>{request.destination || 'Destination pending'}</Text>
                <Text style={styles.meta}>{request.travelDates || 'Dates pending'} • {request.tripDuration || 'Duration pending'}</Text>
                {request.selectedTouristPlaces?.length ? (
                  <Text style={styles.meta}>{request.selectedTouristPlaces.join(', ')}</Text>
                ) : null}
                <View style={styles.chipRow}> 
                  {request.languagesRequired?.map((language) => (
                    <Chip key={`${request.id}-${language}`} compact style={styles.chip}>{language}</Chip>
                  ))}
                </View>
              </View>
              <View style={styles.actions}> 
                <Button mode="contained" compact onPress={() => request.id && respondToRequest(request.id, 'accept')}>Accept</Button>
                <Button mode="outlined" compact onPress={() => request.id && respondToRequest(request.id, 'reject')}>Reject</Button>
              </View>
            </View>
          )) : <EmptyState title="No requests yet" message="New guide requests will appear here once travellers book with you." />}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Earnings</Text>
          <Text style={styles.metric}>{dailyEarnings > 0 ? `₹${dailyEarnings}` : 'No earnings yet'}</Text>
          <Text style={styles.meta}>Weekly: ₹{weeklyEarnings} • Monthly: ₹{monthlyEarnings}</Text>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Notifications</Text>
          {notifications.length ? notifications.slice(0, 3).map((item, index) => (
            <View key={(item.id as string | undefined) || `notification-${index}`} style={styles.notificationRow}> 
              <Text style={styles.requestTitle}>{item.title as string | undefined || 'Notification'}</Text>
              <Text style={styles.meta}>{item.message as string | undefined || 'Update from the backend'}</Text>
            </View>
          )) : <EmptyState title="No notifications" message="You will see updates here as they arrive." />}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Profile</Text>
          <Text style={styles.requestTitle}>{profile?.name as string | undefined || user?.name || 'Guide profile'}</Text>
          <Text style={styles.meta}>{profile?.email as string | undefined || user?.email || 'Profile synced from backend'}</Text>
          <Text style={styles.meta}>{profile?.languages ? (profile.languages as string[]).join(', ') : 'Languages available'}</Text>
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
    marginBottom: 12,
    gap: 10
  },
  summaryCard: {
    flexBasis: '48%',
    borderRadius: 16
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
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8
  },
  chip: {
    marginRight: 6,
    marginBottom: 6
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap'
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
