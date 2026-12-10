import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

interface RoleSelectorProps {
  title: string;
  description: string;
  selected?: boolean;
  onPress: () => void;
}

export function RoleSelector({ title, description, selected = false, onPress }: RoleSelectorProps) {
  return (
    <Pressable onPress={onPress} style={[styles.card, selected && styles.selectedCard]}>
      <Text variant="titleMedium" style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: '#dfeaf3',
    borderRadius: 14,
    padding: 14,
    backgroundColor: '#f8fbff',
    marginBottom: 12
  },
  selectedCard: {
    borderColor: '#0b8f8f',
    backgroundColor: '#ecfeff'
  },
  title: {
    fontWeight: '700',
    color: '#0f172a'
  },
  description: {
    marginTop: 4,
    color: '#64748b',
    fontSize: 12
  }
});
