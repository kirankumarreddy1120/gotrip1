import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Avatar, IconButton, Text, useTheme } from 'react-native-paper';

interface DashboardHeaderProps {
  name?: string;
  notificationCount?: number;
  onNotificationPress?: () => void;
}

export function DashboardHeader({ name = 'Traveller', notificationCount = 0, onNotificationPress }: DashboardHeaderProps) {
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}> 
      <View>
        <Text style={[styles.eyebrow, { color: theme.colors.primary }]}>GoTrip</Text>
        <Text style={[styles.title, { color: theme.colors.onSurface }]}>Hello, {name}</Text>
        <Text style={[styles.subtitle, { color: theme.colors.secondary }]}>Everything for your next journey in one place.</Text>
      </View>
      <View style={styles.actions}> 
        <IconButton
          icon="bell-outline"
          size={22}
          mode="contained-tonal"
          onPress={onNotificationPress}
          containerColor={theme.colors.surfaceVariant}
          iconColor={theme.colors.primary}
        />
        {notificationCount > 0 ? (
          <View style={[styles.badge, { backgroundColor: theme.colors.primary }]}> 
            <Text style={styles.badgeText}>{notificationCount}</Text>
          </View>
        ) : null}
        <Avatar.Icon size={42} icon="account" style={[styles.avatar, { backgroundColor: theme.colors.primary }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2.5,
    textTransform: 'uppercase'
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 4
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative'
  },
  badge: {
    position: 'absolute',
    right: 6,
    top: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700'
  },
  avatar: {
    marginLeft: 4
  }
});
