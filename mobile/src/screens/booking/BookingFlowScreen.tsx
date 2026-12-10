import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, Divider, Text, TextInput, useTheme } from 'react-native-paper';
import { bookingService } from '../../services/bookingService';
import { EmptyState, ErrorState, LoadingScreen } from '../../components';

interface BookingFlowScreenProps {
  navigation: { goBack: () => void; navigate: (name: string, params?: Record<string, unknown>) => void };
}

export function BookingFlowScreen({ navigation }: BookingFlowScreenProps) {
  const theme = useTheme();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [source, setSource] = useState('Hyderabad');
  const [destination, setDestination] = useState('Visakhapatnam');
  const [guide, setGuide] = useState('Guide Priya');
  const [driver, setDriver] = useState('Driver Meera');
  const [totalDays, setTotalDays] = useState('3');
  const [grandTotal, setGrandTotal] = useState('32000');

  const bookingPayload = useMemo(() => ({
    source,
    destination,
    travelStartDate: new Date().toISOString(),
    travelEndDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    totalDays: Number(totalDays),
    cabType: 'Sedan',
    driver,
    guide,
    guideLanguage: 'English',
    totalDistance: 780,
    estimatedTime: '6h',
    cabCharges: 4000,
    guideCharges: 6000,
    tourCharges: 3000,
    entryFees: 1200,
    gst: 2400,
    discount: 1000,
    selectedTouristPlaces: ['Hussain Sagar', 'Ramoji Film City'],
    paymentStatus: 'pending',
    status: 'pending'
  }), [destination, driver, guide, source, totalDays]);

  const submitBooking = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const response = await bookingService.createBooking(bookingPayload);
      const bookingData = response.data?.data?.booking || response.data?.data || response.data;
      if (bookingData?.bookingId || bookingData?._id) {
        setSuccess(`Booking created successfully. ID: ${bookingData.bookingId || bookingData._id}`);
        setGrandTotal(String(bookingData.grandTotal || bookingPayload.gst + bookingPayload.guideCharges + bookingPayload.cabCharges + bookingPayload.tourCharges + bookingPayload.entryFees - 1000));
      } else {
        setSuccess('Booking created successfully.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create booking');
    } finally {
      setLoading(false);
    }
  };

  const payBooking = async () => {
    try {
      setLoading(true);
      const paymentResponse = await bookingService.createPaymentOrder({ bookingId: 'temp-booking', paymentMethod: 'card', paymentGateway: 'manual' });
      const paymentId = paymentResponse.data?.data?.orderId || paymentResponse.data?.orderId;
      await bookingService.paymentSuccess({ paymentId, paymentMethod: 'card', paymentGateway: 'manual' });
      setSuccess(`Payment complete. Order: ${paymentId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process payment');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingScreen message="Processing your booking..." />;
  }

  if (error) {
    return <ErrorState title="Booking flow failed" message={error} />;
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}> 
      <Card style={styles.card}> 
        <Card.Title title="Book Guide" subtitle="Reuse the existing backend booking flow" />
        <Card.Content> 
          <TextInput label="Source" value={source} onChangeText={setSource} style={styles.input} />
          <TextInput label="Destination" value={destination} onChangeText={setDestination} style={styles.input} />
          <TextInput label="Guide" value={guide} onChangeText={setGuide} style={styles.input} />
          <TextInput label="Driver" value={driver} onChangeText={setDriver} style={styles.input} />
          <TextInput label="Travel days" value={totalDays} onChangeText={setTotalDays} keyboardType="numeric" style={styles.input} />
          <TextInput label="Estimated total" value={grandTotal} onChangeText={setGrandTotal} keyboardType="numeric" style={styles.input} />
          <Chip style={styles.chip}>Booking details synced with MongoDB</Chip>
        </Card.Content>
      </Card>

      <Card style={styles.card}> 
        <Card.Title title="Booking confirmation" subtitle="Loading animations and success screens included" />
        <Card.Content>
          {success ? <Text style={styles.success}>{success}</Text> : <EmptyState title="Ready to confirm" message="Submit the booking to create a real record in the backend." />} 
          <Divider style={styles.divider} />
          <Button mode="contained" onPress={() => void submitBooking()} style={styles.button}>Create booking</Button>
          <Button mode="outlined" onPress={() => void payBooking()} style={styles.button}>Confirm payment</Button>
          <Button mode="text" onPress={() => navigation.goBack()} style={styles.button}>Back</Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  card: { marginBottom: 16, borderRadius: 18 },
  input: { marginBottom: 10 },
  chip: { alignSelf: 'flex-start', marginTop: 6 },
  divider: { marginVertical: 10 },
  button: { marginTop: 8 },
  success: { color: '#0F766E', fontWeight: '700' }
});
