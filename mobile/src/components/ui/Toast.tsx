import React from 'react';
import { Snackbar } from 'react-native-paper';

interface ToastProps {
  visible: boolean;
  message: string;
  onDismiss: () => void;
  actionLabel?: string;
  onActionPress?: () => void;
  duration?: number;
}

export function Toast({ visible, message, onDismiss, actionLabel, onActionPress, duration = 3000 }: ToastProps) {
  return (
    <Snackbar
      visible={visible}
      onDismiss={onDismiss}
      duration={duration}
      action={
        actionLabel && onActionPress
          ? {
              label: actionLabel,
              onPress: onActionPress
            }
          : undefined
      }
    >
      {message}
    </Snackbar>
  );
}
