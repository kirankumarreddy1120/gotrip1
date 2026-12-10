import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Checkbox, Chip, Text, useTheme } from 'react-native-paper';

interface TripStopCardProps {
  name: string;
  state?: string;
  description?: string;
  distance?: string;
  time?: string;
  rating?: string;
  fee?: string;
  weather?: string;
  included?: boolean;
  onToggle?: () => void;
}

export function TripStopCard({ name, state, description, distance, time, rating, fee, weather, included = false, onToggle }: TripStopCardProps) {
  const theme = useTheme();

  return (
    <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}> 
      <Card.Content>
        <View style={styles.row}> 
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.colors.onSurface }]}>{name}</Text>
            <Text style={[styles.subtitle, { color: theme.colors.secondary }]}>{state}</Text>
            <Text style={[styles.description, { color: theme.colors.secondary }]}>{description}</Text>
          </View>
          <Checkbox status={included ? 'checked' : 'unchecked'} onPress={onToggle} />
        </View>
        <View style={styles.badgeRow}> 
          {distance ? <Chip compact style={styles.chip}>{distance}</Chip> : null}
          {time ? <Chip compact style={styles.chip}>{time}</Chip> : null}
          {rating ? <Chip compact style={styles.chip}>★ {rating}</Chip> : null}
          {fee ? <Chip compact style={styles.chip}>{fee}</Chip> : null}
          {weather ? <Chip compact style={styles.chip}>{weather}</Chip> : null}
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    marginBottom: 12
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between'
  },
  title: {
    fontSize: 16,
    fontWeight: '700'
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2
  },
  description: {
    fontSize: 12,
    marginTop: 6,
    lineHeight: 18
  },
  badgeRow: {
    marginTop: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6
  },
  chip: {
    marginRight: 6,
    marginBottom: 6
  }
});
