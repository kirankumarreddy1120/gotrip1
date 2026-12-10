import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AuthContext } from '../context/AuthContext';
import { LoadingScreen } from '../components';
import { AuthNavigator } from './AuthNavigator';
import { DriverDashboardScreen, GuideDashboardScreen, TravellerDashboardScreen } from '../screens/dashboard';
import { TripPlannerScreen } from '../screens/tripPlanner';
import { BookingScreen, BookingFlowScreen } from '../screens/booking';
import { NotificationsScreen } from '../screens/notifications';
import { AIHubScreen } from '../screens/ai';
import {
  SettingsScreen,
  EditProfileScreen,
  HelpCenterScreen,
  FAQScreen,
  SupportScreen,
  SecurityScreen,
  PrivacyPolicyScreen,
  AboutScreen
} from '../screens/settings';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const ProfileStack = createNativeStackNavigator();

function ProfileStackScreen() {
  return (
    <ProfileStack.Navigator screenOptions={{ headerShown: false }}>
      <ProfileStack.Screen name="SettingsMain" component={SettingsScreen} />
      <ProfileStack.Screen name="EditProfile" component={EditProfileScreen} />
      <ProfileStack.Screen name="HelpCenter" component={HelpCenterScreen} />
      <ProfileStack.Screen name="FAQ" component={FAQScreen} />
      <ProfileStack.Screen name="Support" component={SupportScreen} />
      <ProfileStack.Screen name="Security" component={SecurityScreen} />
      <ProfileStack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
      <ProfileStack.Screen name="About" component={AboutScreen} />
    </ProfileStack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Home" component={TravellerDashboardScreen} />
      <Tab.Screen name="Trips" component={TripPlannerScreen} />
      <Tab.Screen name="AI" component={AIHubScreen} />
      <Tab.Screen name="Bookings" component={BookingScreen} />
      <Tab.Screen name="Driver" component={DriverDashboardScreen} />
      <Tab.Screen name="Guide" component={GuideDashboardScreen} />
      <Tab.Screen name="Notifications" component={NotificationsScreen} />
      <Tab.Screen name="Profile" component={ProfileStackScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { isReady, isAuthenticated } = useContext(AuthContext);

  if (!isReady) {
    return <LoadingScreen message="Initializing GoTrip..." />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <>
            <Stack.Screen name="AppTabs" component={MainTabs} />
            <Stack.Screen name="BookingFlow" component={BookingFlowScreen} />
          </>
        ) : (
          <Stack.Screen name="AuthStack">
            {() => <AuthNavigator onAuthenticated={() => {}} />}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
