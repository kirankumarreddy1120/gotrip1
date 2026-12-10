import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Chip, Text, useTheme } from 'react-native-paper';

interface TripListItemProps {
  title: string;
  subtitle: string;
  dateLabel: string;
  status?: string;
  accent?: string;
}

export function TripListItem({ title, subtitle, dateLabel, status = 'Confirmed', accent }: TripListItemProps) {
  const theme = useTheme();

  return (
    <View style={[styles.card, { borderColor: theme.colors.surfaceVariant }]}> 
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, { color: theme.colors.onSurface }]}>{title}</Text>
        <Text style={[styles.subtitle, { color: theme.colors.secondary }]}>{subtitle}</Text>
        <Text style={[styles.date, { color: theme.colors.secondary }]}>{dateLabel}</Text>
      </View>
      <Chip compact style={[styles.chip, { backgroundColor: accent || theme.colors.primary }]} textStyle={styles.chipText}>
        {status}
      </Chip>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    marginBottom: 10
  },
  title: {
    fontSize: 15,
    fontWeight: '700'
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2
  },
  date: {
    fontSize: 11,
    marginTop: 4
  },
  chip: {
    marginLeft: 8
  },
  chipText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700'
  }
});
