import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Avatar, Card, Text } from 'react-native-paper';

interface GuideCardProps {
  name: string;
  specialty?: string;
  rating?: string;
}

export function GuideCard({ name, specialty, rating }: GuideCardProps) {
  return (
    <Card style={styles.card}>
      <Card.Content style={styles.content}>
        <Avatar.Text size={48} label={name.slice(0, 2).toUpperCase()} />
        <View style={styles.textWrap}>
          <Text variant="titleMedium">{name}</Text>
          {specialty ? <Text style={styles.meta}>{specialty}</Text> : null}
          {rating ? <Text style={styles.rating}>{rating}</Text> : null}
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginVertical: 8
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  textWrap: {
    marginLeft: 12
  },
  meta: {
    color: '#64748B',
    marginTop: 4
  },
  rating: {
    marginTop: 4,
    color: '#F59E0B',
    fontWeight: '700'
  }
});
