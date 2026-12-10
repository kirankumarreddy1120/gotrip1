import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  useEffect(() => {
    const timeout = setTimeout(() => {
      onFinish();
    }, 1400);

    return () => clearTimeout(timeout);
  }, [onFinish]);

  return (
    <View style={styles.container}>
      <Text variant="displaySmall" style={styles.logo}>GoTrip</Text>
      <Text style={styles.tagline}>Travel smarter. Ride better.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b8f8f',
    justifyContent: 'center',
    alignItems: 'center'
  },
  logo: {
    color: '#ffffff',
    fontWeight: '800'
  },
  tagline: {
    marginTop: 8,
    color: '#dffaf8',
    fontSize: 16
  }
});
