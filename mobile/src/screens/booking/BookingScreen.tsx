import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip, Divider, Text, useTheme } from 'react-native-paper';
import { BookingCard, EmptyState, ErrorState } from '../../components';
import { travellerService } from '../../services/travellerService';
import { bookingService } from '../../services/bookingService';
import { useAuth } from '../../hooks/useAuth';

interface BookingRecord {
  _id?: string;
  bookingId?: string;
  source?: string;
  destination?: string;
  status?: string;
  paymentStatus?: string;
  grandTotal?: number;
  travelStartDate?: string;
  createdAt?: string;
}

export function BookingScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadBookings = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const response = await travellerService.getBookings({ limit: 10, page: 1 });
      const payload = response.data?.data || response.data || [];
      setBookings(Array.isArray(payload) ? payload : []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load bookings');
    } finally {
      if (!silent) setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadBookings();
  }, []);

  const stats = useMemo(() => {
    const confirmed = bookings.filter((item) => (item.status || '').toLowerCase() === 'confirmed').length;
    const pending = bookings.filter((item) => ['pending', 'payment-pending', 'driver-assigned', 'guide-assigned'].includes((item.status || '').toLowerCase())).length;
    const cancelled = bookings.filter((item) => (item.status || '').toLowerCase() === 'cancelled').length;
    return { confirmed, pending, cancelled };
  }, [bookings]);

  const handleCancelBooking = async (bookingId: string) => {
    try {
      Alert.alert('Cancel booking', 'This will cancel the selected booking.', [
        { text: 'No' },
        { text: 'Yes', onPress: async () => {
          await bookingService.cancelBooking(bookingId);
          await loadBookings(true);
        } }
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel booking');
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}> 
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading your booking flow...</Text>
      </View>
    );
  }

  if (error) {
    return <ErrorState title="Booking unavailable" message={error} />;
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}> 
      <View style={styles.hero}> 
        <Text style={styles.eyebrow}>Bookings</Text>
        <Text style={styles.title}>Track guides, drivers, payments, and trip updates</Text>
        <Text style={styles.subtitle}>{user?.name || 'Traveller'} •Realtime updates keep your itinerary current</Text>
      </View>

      <View style={styles.chipRow}> 
        <Chip style={styles.chip}>Confirmed {stats.confirmed}</Chip>
        <Chip style={styles.chip}>Pending {stats.pending}</Chip>
        <Chip style={styles.chip}>Cancelled {stats.cancelled}</Chip>
      </View>

      <Divider style={styles.divider} />

      {bookings.length ? bookings.map((booking) => (
        <BookingCard
          key={booking._id || booking.bookingId}
          title={`${booking.source || 'Trip'} → ${booking.destination || 'Destination'}`}
          date={booking.travelStartDate || booking.createdAt}
          status={booking.status || booking.paymentStatus || 'pending'}
        />
      )) : <EmptyState title="No bookings yet" message="Your booking history and confirmation flow will appear here." />}

      <Button mode="contained" style={styles.button} onPress={() => void loadBookings(true)}>Refresh</Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, fontSize: 15 },
  hero: { borderRadius: 24, padding: 18, backgroundColor: '#0F172A', marginBottom: 12 },
  eyebrow: { color: '#5EEAD4', fontSize: 12, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase' },
  title: { color: '#fff', fontSize: 22, fontWeight: '700', marginTop: 6 },
  subtitle: { color: '#CBD5E1', fontSize: 13, marginTop: 6 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: { marginRight: 8, marginBottom: 8 },
  divider: { marginVertical: 8 },
  button: { marginTop: 12 }
});
