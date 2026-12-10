import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';

export function HelpCenterScreen() {
  const theme = useTheme();

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge">Help Center</Text>
          <Text style={styles.paragraph}>
            Find quick answers for bookings, profile updates, payment issues, and app navigation.
          </Text>
          <Text style={styles.paragraph}>
            Need more help? Use the contact support option in settings to reach our team directly.
          </Text>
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
