import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Card, List, Text, useTheme } from 'react-native-paper';

export function SecurityScreen() {
  const theme = useTheme();

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge">Security</Text>
          <List.Section>
            <List.Item title="Password protection" description="Change your password regularly for added security." left={(props) => <List.Icon {...props} icon="lock" />} />
            <List.Item title="Two-factor authentication" description="Add an extra layer of protection to your account." left={(props) => <List.Icon {...props} icon="shield-lock" />} />
            <List.Item title="Account activity" description="Review recent sign-ins and active sessions." left={(props) => <List.Icon {...props} icon="history" />} />
          </List.Section>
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
  }
});
