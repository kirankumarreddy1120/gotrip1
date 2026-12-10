import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';

export function AboutScreen() {
  const theme = useTheme();

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge">About GoTrip</Text>
          <Text style={styles.paragraph}>
            GoTrip helps travellers, drivers, and guides coordinate safe, seamless journeys with real-time booking and support.
          </Text>
          <Text style={styles.paragraph}>Version 1.0.0</Text>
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
  card: {
    borderRadius: 16
  },
  paragraph: {
    marginTop: 12,
    color: '#64748B',
    lineHeight: 20
  }
});
