import React from 'react';
import { StyleSheet } from 'react-native';
import { Card, Text } from 'react-native-paper';

interface NotificationCardProps {
  title: string;
  message?: string;
  time?: string;
}

export function NotificationCard({ title, message, time }: NotificationCardProps) {
  return (
    <Card style={styles.card}>
      <Card.Content>
        <Text variant="titleSmall">{title}</Text>
        {message ? <Text style={styles.message}>{message}</Text> : null}
        {time ? <Text style={styles.time}>{time}</Text> : null}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginVertical: 8
  },
  message: {
    color: '#64748B',
    marginTop: 6
  },
  time: {
    marginTop: 8,
    color: '#0B8F8F',
    fontWeight: '700'
  }
});
