import React from 'react';
import { TextInput, TextInputProps } from 'react-native-paper';

export function Input(props: TextInputProps) {
  return <TextInput mode="outlined" dense autoCapitalize="none" {...props} />;
}
