import React from 'react';
import { StyleProp, StyleSheet, Text, TextStyle, ViewStyle } from 'react-native';
import { Button as PaperButton } from 'react-native-paper';

interface PrimaryButtonProps {
  label: string;
  onPress?: () => void;
  loading?: boolean;
  disabled?: boolean;
  mode?: 'contained' | 'outlined' | 'text';
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
}

export function Button({ label, onPress, loading, disabled, mode = 'contained', style, labelStyle }: PrimaryButtonProps) {
  return (
    <PaperButton
      mode={mode}
      loading={loading}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, style]}
      labelStyle={[styles.label, labelStyle]}
    >
      {label}
    </PaperButton>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    minHeight: 48
  },
  label: {
    fontWeight: '600'
  }
});
