import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthFlow } from '../screens';

const Stack = createNativeStackNavigator();

export function AuthNavigator({ onAuthenticated }: { onAuthenticated: () => void }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AuthFlow">
        {() => <AuthFlow onAuthenticated={onAuthenticated} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
