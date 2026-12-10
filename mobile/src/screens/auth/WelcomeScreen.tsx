import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { Button } from '../../components';

interface WelcomeScreenProps {
  onLogin: () => void;
  onRegister: () => void;
}

export function WelcomeScreen({ onLogin, onRegister }: WelcomeScreenProps) {
  return (
    <View style={styles.container}>
      <Image source={require('../../../assets/adaptive-icon.png')} style={styles.image} />
      <Text variant="headlineMedium" style={styles.heading}>Welcome to GoTrip</Text>
      <Text style={styles.subtitle}>Plan rides, trips, and unforgettable journeys with trusted local drivers and guides.</Text>

      <View style={styles.actions}>
        <Button label="Login" onPress={onLogin} />
        <Button label="Create account" mode="outlined" onPress={onRegister} style={styles.secondaryButton} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#f4f7fb'
  },
  image: {
    width: 180,
    height: 180,
    borderRadius: 24,
    marginBottom: 20
  },
  heading: {
    textAlign: 'center',
    fontWeight: '800',
    color: '#0f172a'
  },
  subtitle: {
    textAlign: 'center',
    marginTop: 10,
    color: '#64748b',
    lineHeight: 22
  },
  actions: {
    width: '100%',
    marginTop: 28,
    gap: 12
  },
  secondaryButton: {
    marginTop: 8
  }
});
