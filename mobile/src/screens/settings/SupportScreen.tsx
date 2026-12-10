import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Text, useTheme } from 'react-native-paper';

export function SupportScreen() {
  const theme = useTheme();

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge">Support</Text>
          <Text style={styles.paragraph}>
            For urgent issues, call the GoTrip support team or send us an email. Our team is available 24/7 for travel support.
          </Text>
          <View style={styles.actions}>
            <Button mode="contained" style={styles.button} onPress={() => {}}>
              Call support
            </Button>
            <Button mode="outlined" style={styles.button} onPress={() => {}}>
              Email support
            </Button>
          </View>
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
  },
  actions: {
    marginTop: 18,
    gap: 12
  },
  button: {
    borderRadius: 12
  }
});
