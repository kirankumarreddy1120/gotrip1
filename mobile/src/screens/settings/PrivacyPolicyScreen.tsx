import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';

export function PrivacyPolicyScreen() {
  const theme = useTheme();

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge">Privacy Policy</Text>
          <Text style={styles.paragraph}>
            GoTrip respects your privacy and is committed to protecting your personal data.
          </Text>
          <Text style={styles.paragraph}>
            We collect information only to improve your experience and keep your travel plans secure.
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
