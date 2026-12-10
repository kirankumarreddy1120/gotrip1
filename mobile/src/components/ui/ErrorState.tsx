import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

interface ErrorStateProps {
  title?: string;
  message?: string;
}

export function ErrorState({ title = 'Something went wrong', message = 'Please try again later.' }: ErrorStateProps) {
  return (
    <View style={styles.container}>
      <Text variant="titleMedium" style={styles.title}>{title}</Text>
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
  title: {
    color: '#DC2626',
    marginBottom: 8
  },
  message: {
    textAlign: 'center',
    color: '#64748B'
  }
});
