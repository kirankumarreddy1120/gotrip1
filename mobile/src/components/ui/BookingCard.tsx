import React from 'react';
import { StyleSheet } from 'react-native';
import { Card, Text } from 'react-native-paper';

interface BookingCardProps {
  title: string;
  date?: string;
  status?: string;
}

export function BookingCard({ title, date, status }: BookingCardProps) {
  return (
    <Card style={styles.card}>
      <Card.Content>
        <Text variant="titleMedium">{title}</Text>
        {date ? <Text style={styles.meta}>{date}</Text> : null}
        {status ? <Text style={styles.status}>{status}</Text> : null}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginVertical: 8
  },
  meta: {
    color: '#64748B',
    marginTop: 6
  },
  status: {
    marginTop: 8,
    color: '#0B8F8F',
    fontWeight: '700'
  }
});
