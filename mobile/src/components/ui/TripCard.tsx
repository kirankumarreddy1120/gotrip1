import React from 'react';
import { StyleSheet } from 'react-native';
import { Card, Text } from 'react-native-paper';

interface TripCardProps {
  title: string;
  subtitle?: string;
  price?: string;
}

export function TripCard({ title, subtitle, price }: TripCardProps) {
  return (
    <Card style={styles.card}>
      <Card.Content>
        <Text variant="titleMedium">{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        {price ? <Text style={styles.price}>{price}</Text> : null}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginVertical: 8
  },
  subtitle: {
    color: '#64748B',
    marginTop: 6
  },
  price: {
    marginTop: 8,
    fontWeight: '700',
    color: '#0B8F8F'
  }
});
