import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { Button, Chip, Text, useTheme } from 'react-native-paper';
import { TripPlannerHeader } from '../../components/tripPlanner/TripPlannerHeader';
import { TripStopCard } from '../../components/tripPlanner/TripStopCard';
import { TripSummaryCard } from '../../components/tripPlanner/TripSummaryCard';
import { EmptyState, ErrorState } from '../../components';
import { travellerService } from '../../services/travellerService';
import { tripPlannerService } from '../../services/tripPlannerService';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface DestinationItem {
  _id?: string;
  name?: string;
  destinationName?: string;
  state?: string;
  description?: string;
}

interface TouristPlaceItem {
  _id?: string;
  name?: string;
  placeName?: string;
  state?: string;
  description?: string;
}

interface TripStop {
  id: string;
  name: string;
  state: string;
  description: string;
  distance: string;
  time: string;
  rating: string;
  fee: string;
  weather: string;
  included: boolean;
}

export function TripPlannerScreen() {
  const theme = useTheme();
  const [destinations, setDestinations] = useState<DestinationItem[]>([]);
  const [touristPlaces, setTouristPlaces] = useState<TouristPlaceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [savedTrips, setSavedTrips] = useState<Array<{ _id?: string; sourceLocation?: string; destination?: { destinationName?: string } | string; estimatedDays?: number; totalDistance?: number }>>([]);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        const [destinationsRes, touristPlacesRes] = await Promise.all([
          travellerService.getDestinations({ limit: 6, page: 1 }),
          travellerService.getTouristPlaces({ limit: 6, page: 1 })
        ]);

        const destinationPayload = (destinationsRes.data?.data || destinationsRes.data || []) as DestinationItem[];
        const touristPayload = (touristPlacesRes.data?.data || touristPlacesRes.data || []) as TouristPlaceItem[];

        if (isMounted) {
          setDestinations(destinationPayload);
          setTouristPlaces(touristPayload);
          const initialIds = [...destinationPayload.slice(0, 3).map((item) => item._id || item.destinationName || 'dest'), ...touristPayload.slice(0, 2).map((item) => item._id || item.placeName || 'place')];
          setSelectedIds(initialIds);
         }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Unable to load itinerary data');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    const loadLocation = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        return;
      }
      const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setLocation(current);
    };

    const loadCachedTrips = async () => {
      const cached = await AsyncStorage.getItem('gotrip_saved_trips');
      if (cached) {
        setSavedTrips(JSON.parse(cached));
      }
    };

    void loadData();
    void loadLocation();
    void loadCachedTrips();

    return () => {
      isMounted = false;
    };
  }, []);

  const stops = useMemo<TripStop[]>(() => {
    const mappedDestinations = destinations.slice(0, 4).map((item, index) => ({
      id: item._id || `destination-${index}`,
      name: item.name || item.destinationName || 'Destination',
      state: item.state || 'India',
      description: item.description || 'Curated stop from the backend.',
      distance: index === 0 ? 'Start' : `${(index + 1) * 95} km`,
      time: `${(index + 1) * 1.5} hrs`,
      rating: '4.7',
      fee: '₹0',
      weather: '24°C',
      included: selectedIds.includes(item._id || `destination-${index}`)
    }));

    const mappedPlaces = touristPlaces.slice(0, 3).map((item, index) => ({
      id: item._id || `place-${index}`,
      name: item.name || item.placeName || 'Tourist place',
      state: item.state || 'India',
      description: item.description || 'Suggested attraction.',
      distance: `${(index + 2) * 70} km`,
      time: `${(index + 1) * 1.2} hrs`,
      rating: '4.8',
      fee: '₹50',
      weather: '28°C',
      included: selectedIds.includes(item._id || `place-${index}`)
    }));

    return [...mappedDestinations, ...mappedPlaces];
  }, [destinations, selectedIds, touristPlaces]);

  const selectedStops = useMemo(() => stops.filter((stop) => selectedIds.includes(stop.id)), [selectedIds, stops]);

  const totalDistance = useMemo(() => `${selectedStops.reduce((sum, stop) => sum + Number((stop.distance || '0').replace(/\D/g, '') || 0), 0)} km`, [selectedStops]);
  const totalDays = useMemo(() => `${Math.max(1, Math.ceil(selectedStops.length / 2))} day${Math.max(1, Math.ceil(selectedStops.length / 2)) > 1 ? 's' : ''}`, [selectedStops]);
  const budget = useMemo(() => `₹${(18000 + selectedStops.length * 2500).toLocaleString('en-IN')}`, [selectedStops]);
  const fuel = useMemo(() => `₹${Math.round(Number(totalDistance.replace(/\D/g, '') || 0) * 0.08).toLocaleString('en-IN')}`, [totalDistance]);
  const hotelNights = useMemo(() => `${Math.max(1, Math.ceil(selectedStops.length / 2))} night${Math.max(1, Math.ceil(selectedStops.length / 2)) > 1 ? 's' : ''}`, [selectedStops]);

  const toggleSelection = (id: string) => {
    setSelectedIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  };

  const saveTrip = async () => {
    if (!selectedStops.length) {
      return;
    }

    try {
      const payload = {
        sourceLocation: 'Current location',
        destinationId: destinations[0]?._id || 'unknown',
        selectedTouristPlaces: selectedStops.map((stop) => stop.id)
      };

      const response = await tripPlannerService.createTripPlan(payload);
      const trip = response.data?.data || response.data;
      const nextTrips = [trip, ...savedTrips].slice(0, 6);
      setSavedTrips(nextTrips);
      await AsyncStorage.setItem('gotrip_saved_trips', JSON.stringify(nextTrips));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}> 
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Preparing your trip planner...</Text>
      </View>
    );
  }

  if (error) {
    return <ErrorState title="Unable to load planner" message={error} />;
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}> 
      <TripPlannerHeader source="Current location" destination={destinations[0]?.destinationName || 'Destination'} travelDate="Flexible" travellers="2" />
      <View style={styles.mapCard}> 
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: location?.coords.latitude || 17.3850,
            longitude: location?.coords.longitude || 78.4867,
            latitudeDelta: 1.2,
            longitudeDelta: 1.2
          }}
          showsUserLocation
          showsCompass
          showsScale
        >
          {location ? <Marker coordinate={{ latitude: location.coords.latitude, longitude: location.coords.longitude }} title="Current location" /> : null}
          {selectedStops.map((stop, index) => (
            <Marker key={`${stop.id}-${index}`} coordinate={{ latitude: 17.3850 + index * 0.08, longitude: 78.4867 + index * 0.08 }} title={stop.name} />
          ))}
          <Polyline coordinates={selectedStops.map((stop, index) => ({ latitude: 17.3850 + index * 0.08, longitude: 78.4867 + index * 0.08 }))} strokeColor="#0B8F8F" strokeWidth={3} />
        </MapView>
      </View>

      <View style={styles.chipRow}> 
        <Chip style={styles.chip}>Destination Search</Chip>
        <Chip style={styles.chip}>Date Selection</Chip>
        <Chip style={styles.chip}>Budget Planner</Chip>
        <Chip style={styles.chip}>Live Tracking</Chip>
      </View>

      <View style={styles.section}> 
        {stops.map((stop) => (
          <TripStopCard key={stop.id} name={stop.name} state={stop.state} description={stop.description} distance={stop.distance} time={stop.time} rating={stop.rating} fee={stop.fee} weather={stop.weather} included={stop.included} onToggle={() => toggleSelection(stop.id)} />
        ))}
      </View>

      <TripSummaryCard selectedPlaces={selectedStops.map((stop) => stop.name)} totalDistance={totalDistance} totalDays={totalDays} budget={budget} fuel={fuel} hotelNights={hotelNights} />

      <View style={styles.actions}> 
        <Button mode="contained" onPress={saveTrip}>Save trip</Button>
      </View>

      <View style={styles.section}> 
        <Text style={styles.sectionTitle}>Saved trips</Text>
        {savedTrips.length ? savedTrips.map((trip) => (
          <View key={trip._id || `${trip.sourceLocation}-${trip.destination}`} style={styles.savedTrip}> 
            <Text style={styles.savedTripTitle}>{typeof trip.destination === 'object' ? trip.destination?.destinationName || 'Destination' : trip.destination || 'Destination'}</Text>
            <Text style={styles.savedTripSubtitle}>{trip.sourceLocation || 'Current location'} • {trip.estimatedDays || 1} days</Text>
          </View>
        )) : <EmptyState title="No saved trips yet" message="Save a planner route to keep it offline and revisit it later." />}
      </View>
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
  mapCard: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 12
  },
  map: {
    height: 220,
    borderRadius: 20
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12
  },
  chip: {
    marginRight: 8,
    marginBottom: 8
  },
  section: {
    marginTop: 10
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8
  },
  actions: {
    marginTop: 12
  },
  savedTrip: {
    borderRadius: 14,
    padding: 12,
    backgroundColor: '#F8FAFC',
    marginBottom: 8
  },
  savedTripTitle: {
    fontSize: 14,
    fontWeight: '700'
  },
  savedTripSubtitle: {
    marginTop: 4,
    fontSize: 12,
    color: '#64748B'
  }
});
