import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';

interface TripSummaryCardProps {
  selectedPlaces: string[];
  totalDistance: string;
  totalDays: string;
  budget: string;
  fuel: string;
  hotelNights: string;
}

export function TripSummaryCard({ selectedPlaces, totalDistance, totalDays, budget, fuel, hotelNights }: TripSummaryCardProps) {
  const theme = useTheme();

  return (
    <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}> 
      <Card.Content>
        <Text style={[styles.eyebrow, { color: theme.colors.primary }]}>Trip Summary</Text>
        <Text style={[styles.title, { color: theme.colors.onSurface }]}>Ready to save this route</Text>
        <View style={styles.metricRow}> 
          <Text style={styles.metricLabel}>Distance</Text>
          <Text style={styles.metricValue}>{totalDistance}</Text>
        </View>
        <View style={styles.metricRow}> 
          <Text style={styles.metricLabel}>Trip length</Text>
          <Text style={styles.metricValue}>{totalDays}</Text>
        </View>
        <View style={styles.metricRow}> 
          <Text style={styles.metricLabel}>Budget</Text>
          <Text style={styles.metricValue}>{budget}</Text>
        </View>
        <View style={styles.metricRow}> 
          <Text style={styles.metricLabel}>Fuel</Text>
          <Text style={styles.metricValue}>{fuel}</Text>
        </View>
        <View style={styles.metricRow}> 
          <Text style={styles.metricLabel}>Hotel nights</Text>
          <Text style={styles.metricValue}>{hotelNights}</Text>
        </View>
        <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>Selected stops</Text>
        {selectedPlaces.length ? selectedPlaces.map((place) => <Text key={place} style={[styles.place, { color: theme.colors.secondary }]}>{place}</Text>) : <Text style={[styles.place, { color: theme.colors.secondary }]}>Select stops to build your plan.</Text>}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    marginTop: 6
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2.2,
    textTransform: 'uppercase'
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 12
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6
  },
  metricLabel: {
    color: '#64748B',
    fontSize: 13
  },
  metricValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A'
  },
  sectionTitle: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: '700'
  },
  place: {
    marginTop: 4,
    fontSize: 12
  }
});
