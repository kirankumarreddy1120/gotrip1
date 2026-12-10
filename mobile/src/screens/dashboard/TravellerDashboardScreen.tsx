import React, { useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Chip, Text, useTheme } from 'react-native-paper';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { DashboardSection } from '../../components/dashboard/DashboardSection';
import { TripListItem } from '../../components/dashboard/TripListItem';
import { PlaceCard } from '../../components/dashboard/PlaceCard';
import { EmptyState, ErrorState, SearchBar } from '../../components';
import { travellerService } from '../../services/travellerService';
import { useAuth } from '../../hooks/useAuth';

interface DashboardProfileSummary {
  name?: string;
  email?: string;
  preferredLanguage?: string;
}

interface DashboardPayload {
  upcomingTrips?: TripItem[];
  recentTrips?: TripItem[];
  wishlistCount?: number;
  totalBookings?: number;
  notifications?: Array<Record<string, unknown>>;
  profileSummary?: DashboardProfileSummary;
}

interface TripItem {
  _id?: string;
  sourceLocation?: string;
  destination?: { destinationName?: string; state?: string } | string;
  createdAt?: string;
}

interface DestinationItem {
  _id?: string;
  destinationName?: string;
  state?: string;
  description?: string;
}

interface TouristPlaceItem {
  _id?: string;
  placeName?: string;
  description?: string;
  destination?: { destinationName?: string; state?: string } | string;
  rating?: number;
}

export function TravellerDashboardScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [destinations, setDestinations] = useState<DestinationItem[]>([]);
  const [touristPlaces, setTouristPlaces] = useState<TouristPlaceItem[]>([]);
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
      const [dashboardRes, destinationsRes, touristPlacesRes] = await Promise.all([
        travellerService.getDashboard(),
        travellerService.getDestinations({ limit: 4, page: 1 }),
        travellerService.getTouristPlaces({ limit: 4, page: 1 })
      ]);

      const dashboardPayload = dashboardRes.data?.data || dashboardRes.data;
      const destinationsPayload = (destinationsRes.data?.data || destinationsRes.data || []) as DestinationItem[];
      const touristPlacesPayload = (touristPlacesRes.data?.data || touristPlacesRes.data || []) as TouristPlaceItem[];

      setDashboard(dashboardPayload as DashboardPayload);
      setDestinations(destinationsPayload);
      setTouristPlaces(touristPlacesPayload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const notificationCount = useMemo(() => (dashboard?.notifications?.length ?? 0), [dashboard]);
  const upcomingTrips = dashboard?.upcomingTrips || [];
  const recentTrips = dashboard?.recentTrips || [];

  const filteredDestinations = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    if (!normalizedQuery) {
      return destinations;
    }

    return destinations.filter((destination) => {
      const haystack = `${destination.destinationName || ''} ${destination.state || ''}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [destinations, searchQuery]);

  const filteredPlaces = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    if (!normalizedQuery) {
      return touristPlaces;
    }

    return touristPlaces.filter((place) => {
      const destinationName = typeof place.destination === 'object' ? place.destination?.destinationName || '' : place.destination || '';
      const haystack = `${place.placeName || ''} ${destinationName} ${place.description || ''}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [searchQuery, touristPlaces]);

  if (loading && !refreshing) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}> 
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading your dashboard...</Text>
      </View>
    );
  }

  if (error) {
    return <ErrorState title="Unable to load dashboard" message={error} />;
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadData(true)} />}
    >
      <DashboardHeader name={user?.name || user?.fullName || 'traveller'} notificationCount={notificationCount} />

      <View style={[styles.hero, { backgroundColor: theme.colors.primary }]}> 
        <Text style={styles.heroEyebrow}>Your next adventure</Text>
        <Text style={styles.heroTitle}>Welcome back, {dashboard?.profileSummary?.name || user?.name || 'traveller'}.</Text>
        <Text style={styles.heroSubtitle}>Your personalized itinerary is ready with premium stays, guided tours, and smart trip planning.</Text>
        <View style={styles.heroActions}> 
          <Button mode="contained" buttonColor="#FFFFFF" textColor={theme.colors.primary} onPress={() => undefined}>Plan a trip</Button>
          <Button mode="outlined" textColor="#FFFFFF" onPress={() => undefined}>View bookings</Button>
        </View>
      </View>

      <DashboardSection title="Quick Actions" subtitle="The fastest ways to move through your trip plans">
        <View style={styles.chipRow}> 
          {['Plan Trip', 'Bookings', 'Wishlist', 'Alerts'].map((item) => (
            <Chip key={item} style={[styles.chip, { backgroundColor: theme.colors.surfaceVariant }]} textStyle={{ color: theme.colors.primary }}>
              {item}
            </Chip>
          ))}
        </View>
      </DashboardSection>

      <DashboardSection title="Search" subtitle="Browse destinations and experiences around you">
        <SearchBar value={searchQuery} onChangeText={setSearchQuery} placeholder="Search destinations or attractions" />
        {searchQuery ? (
          <View style={styles.searchResults}>
            <Text style={styles.searchHint}>Results for “{searchQuery}” from the connected backend.</Text>
            {filteredDestinations.length || filteredPlaces.length ? (
              <View style={styles.columnList}> 
                {filteredDestinations.slice(0, 2).map((destination) => (
                  <View key={destination._id} style={[styles.destinationRow, { backgroundColor: theme.colors.surfaceVariant }]}> 
                    <Text style={[styles.destinationTitle, { color: theme.colors.onSurface }]}>{destination.destinationName || 'Destination'}</Text>
                    <Text style={[styles.destinationSubtitle, { color: theme.colors.secondary }]}>{destination.state || 'Popular destination'}</Text>
                  </View>
                ))}
                {filteredPlaces.slice(0, 2).map((place) => (
                  <View key={place._id} style={[styles.destinationRow, { backgroundColor: theme.colors.surfaceVariant }]}> 
                    <Text style={[styles.destinationTitle, { color: theme.colors.onSurface }]}>{place.placeName || 'Place'}</Text>
                    <Text style={[styles.destinationSubtitle, { color: theme.colors.secondary }]}>{typeof place.destination === 'object' ? place.destination?.destinationName || 'Local experience' : place.destination || 'Local experience'}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <EmptyState title="No matches" message="Try a broader search term from the destination catalog." />
            )}
          </View>
        ) : (
          <Text style={styles.searchHint}>Search the latest places from the connected backend.</Text>
        )}
      </DashboardSection>

      <DashboardSection title="Upcoming Trips" subtitle="Your next confirmed travel plans">
        {upcomingTrips.length ? upcomingTrips.map((trip, index) => {
          const destination = typeof trip.destination === 'object' && trip.destination ? trip.destination : undefined;
          const title = destination?.destinationName || trip.sourceLocation || `Trip ${index + 1}`;
          const subtitle = destination?.state ? destination.state : 'Trip details synced from backend';
          const dateLabel = trip.createdAt ? new Date(trip.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) : 'Planned soon';
          return <TripListItem key={trip._id || `upcoming-${index}`} title={title} subtitle={subtitle} dateLabel={dateLabel} status="Booked" accent="#0B8F8F" />;
        }) : <EmptyState title="No upcoming trips" message="Your upcoming plans will appear here once they are created." />}
      </DashboardSection>

      <DashboardSection title="Recent Trips" subtitle="Your latest travel history">
        {recentTrips.length ? recentTrips.map((trip, index) => {
          const destination = typeof trip.destination === 'object' && trip.destination ? trip.destination : undefined;
          const title = destination?.destinationName || trip.sourceLocation || `Trip ${index + 1}`;
          const subtitle = destination?.state ? destination.state : 'Recent itinerary';
          const dateLabel = trip.createdAt ? new Date(trip.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) : 'Recently viewed';
          return <TripListItem key={trip._id || `recent-${index}`} title={title} subtitle={subtitle} dateLabel={dateLabel} status="Recent" accent="#1F4E79" />;
        }) : <EmptyState title="No recent trips" message="Past adventures will appear here after your next trip." />}
      </DashboardSection>

      <DashboardSection title="Recommended Places" subtitle="Popular experiences to explore next">
        {touristPlaces.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}> 
            {touristPlaces.map((place) => (
              <PlaceCard key={place._id} title={place.placeName || 'Place'} subtitle={typeof place.destination === 'object' ? place.destination.destinationName : place.destination || 'Local experience'} badge={`${place.rating ?? 4.5}★`} />
            ))}
          </ScrollView>
        ) : <EmptyState title="No recommendations yet" message="Recommended places will show up once the backend returns entries." />}
      </DashboardSection>

      <DashboardSection title="Popular Destinations" subtitle="Trending destinations from the backend">
        {destinations.length ? (
          <View style={styles.columnList}> 
            {destinations.map((destination) => (
              <View key={destination._id} style={[styles.destinationRow, { backgroundColor: theme.colors.surfaceVariant }]}> 
                <Text style={[styles.destinationTitle, { color: theme.colors.onSurface }]}>{destination.destinationName || 'Destination'}</Text>
                <Text style={[styles.destinationSubtitle, { color: theme.colors.secondary }]}>{destination.state || 'Popular destination'}</Text>
              </View>
            ))}
          </View>
        ) : <EmptyState title="No destinations" message="Destination data will load once the backend responds." />}
      </DashboardSection>

      <DashboardSection title="Nearby Attractions" subtitle="Places near your saved destinations">
        <View style={styles.columnList}> 
          {touristPlaces.length ? touristPlaces.map((place) => (
            <View key={place._id} style={[styles.destinationRow, { backgroundColor: theme.colors.surfaceVariant }]}> 
              <Text style={[styles.destinationTitle, { color: theme.colors.onSurface }]}>{place.placeName || 'Nearby attraction'}</Text>
              <Text style={[styles.destinationSubtitle, { color: theme.colors.secondary }]}>{place.description || 'Local experience'}</Text>
            </View>
          )) : <EmptyState title="No nearby attractions" message="These will populate as the API returns to the app." />}
        </View>
      </DashboardSection>

      <DashboardSection title="Weather Widget" subtitle="A quick overview of your travel climate">
        <View style={[styles.weatherCard, { backgroundColor: theme.colors.surfaceVariant }]}> 
          <Text style={[styles.weatherTemp, { color: theme.colors.primary }]}>24°C</Text>
          <Text style={[styles.weatherText, { color: theme.colors.secondary }]}>Pleasant weather for sightseeing and outdoor plans.</Text>
        </View>
      </DashboardSection>

      <DashboardSection title="Profile Section" subtitle="Quick summary of your traveller profile">
        <View style={[styles.profileCard, { backgroundColor: theme.colors.surfaceVariant }]}> 
          <Text style={[styles.destinationTitle, { color: theme.colors.onSurface }]}>{dashboard?.profileSummary?.name || user?.name || 'Traveller'}</Text>
          <Text style={[styles.destinationSubtitle, { color: theme.colors.secondary }]}>{dashboard?.profileSummary?.email || user?.email || 'Your details are synced from the backend.'}</Text>
          <Text style={[styles.destinationSubtitle, { color: theme.colors.secondary }]}>{dashboard?.profileSummary?.preferredLanguage || 'English'} • {dashboard?.totalBookings || 0} bookings • {dashboard?.wishlistCount || 0} wishlisted</Text>
        </View>
      </DashboardSection>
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
    fontWeight: '700',
    letterSpacing: 2.2,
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
    gap: 10,
    flexWrap: 'wrap'
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  chip: {
    marginRight: 8,
    marginBottom: 8
  },
  searchResults: {
    marginTop: 10
  },
  searchHint: {
    color: '#64748B',
    fontSize: 13
  },
  horizontalList: {
    paddingRight: 8
  },
  columnList: {
    gap: 8
  },
  destinationRow: {
    borderRadius: 14,
    padding: 12
  },
  destinationTitle: {
    fontSize: 14,
    fontWeight: '700'
  },
  destinationSubtitle: {
    marginTop: 4,
    fontSize: 12
  },
  weatherCard: {
    borderRadius: 16,
    padding: 16
  },
  weatherTemp: {
    fontSize: 28,
    fontWeight: '700'
  },
  weatherText: {
    marginTop: 6,
    fontSize: 13
  },
  profileCard: {
    borderRadius: 16,
    padding: 16
  }
});
