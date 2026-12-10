import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';

interface PlaceCardProps {
  title: string;
  subtitle?: string;
  badge?: string;
  onPress?: () => void;
}

export function PlaceCard({ title, subtitle, badge, onPress }: PlaceCardProps) {
  const theme = useTheme();

  return (
    <Card style={[styles.card, { backgroundColor: theme.colors.surfaceVariant }]} onPress={onPress}>
      <Card.Content>
        <View style={styles.header}> 
          <Text style={[styles.title, { color: theme.colors.onSurface }]}>{title}</Text>
          {badge ? <Text style={[styles.badge, { color: theme.colors.primary }]}>{badge}</Text> : null}
        </View>
        {subtitle ? <Text style={[styles.subtitle, { color: theme.colors.secondary }]}>{subtitle}</Text> : null}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    marginRight: 12,
    width: 220,
    marginBottom: 4
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1
  },
  badge: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 8
  },
  subtitle: {
    fontSize: 12,
    marginTop: 6
  }
});
