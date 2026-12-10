import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

interface TripPlannerHeaderProps {
  source?: string;
  destination?: string;
  travelDate?: string;
  travellers?: string | number;
}

export function TripPlannerHeader({ source = 'Hyderabad', destination = 'Visakhapatnam', travelDate = 'Flexible', travellers = '2' }: TripPlannerHeaderProps) {
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}> 
      <Text style={[styles.eyebrow, { color: theme.colors.primary }]}>Trip Planner</Text>
      <Text style={[styles.title, { color: theme.colors.onSurface }]}>{source} → {destination}</Text>
      <Text style={[styles.subtitle, { color: theme.colors.secondary }]}>Travel date: {travelDate} • Travellers: {travellers}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 14
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2.2,
    textTransform: 'uppercase'
  },
  title: {
    marginTop: 6,
    fontSize: 20,
    fontWeight: '700'
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13
  }
});
