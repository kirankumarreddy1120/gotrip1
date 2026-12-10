import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Modal as PaperModal, Portal, Text } from 'react-native-paper';

interface AppModalProps {
  visible: boolean;
  onDismiss: () => void;
  title?: string;
  children: React.ReactNode;
}

export function Modal({ visible, onDismiss, title, children }: AppModalProps) {
  return (
    <Portal>
      <PaperModal visible={visible} onDismiss={onDismiss} contentContainerStyle={styles.container}>
        {title ? <Text variant="titleMedium" style={styles.title}>{title}</Text> : null}
        {children}
      </PaperModal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    margin: 20,
    borderRadius: 16
  },
  title: {
    marginBottom: 12
  }
});
