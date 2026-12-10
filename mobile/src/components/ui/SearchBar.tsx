import React from 'react';
import { StyleSheet } from 'react-native';
import { Searchbar } from 'react-native-paper';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export function SearchBar({ value, onChangeText, placeholder = 'Search' }: SearchBarProps) {
  return <Searchbar value={value} onChangeText={onChangeText} placeholder={placeholder} style={styles.search} />;
}

const styles = StyleSheet.create({
  search: {
    borderRadius: 14,
    elevation: 0,
    backgroundColor: '#F3F6FB'
  }
});
