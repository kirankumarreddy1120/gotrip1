import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

interface EmptyStateProps {
  title?: string;
  message?: string;
}

export function EmptyState({ title = 'No data found', message = 'There is nothing here yet.' }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Text variant="titleMedium">{title}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F4F7FB'
  },
  message: {
    marginTop: 8,
    textAlign: 'center',
    color: '#64748B'
  }
});
