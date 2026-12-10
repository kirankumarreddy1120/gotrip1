import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Avatar, Button, Card, List, RadioButton, Switch, Text, useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../hooks/useAuth';
import { usePreferences } from '../../hooks/usePreferences';

export function SettingsScreen() {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const { user, signOut } = useAuth();
  const { themeMode, toggleTheme, language, setLanguage, notificationPreferences, setNotificationPreferences, isReady } = usePreferences();

  if (!isReady) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}> 
        <Text>Loading settings...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Card.Content style={styles.profileHeader}>
          {user?.avatar ? (
            <Avatar.Image size={68} source={{ uri: user.avatar }} />
          ) : (
            <Avatar.Text size={68} label={(user?.name || user?.fullName || 'U').slice(0, 2).toUpperCase()} />
          )}
          <View style={styles.profileText}>
            <Text variant="titleLarge">{user?.name || user?.fullName || 'GoTrip user'}</Text>
            <Text style={styles.subtitle}>{user?.email || 'No email available'}</Text>
            <Text style={styles.subtitle}>{user?.role?.charAt(0).toUpperCase() + (user?.role?.slice(1) || '')}</Text>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.sectionTitle}>Account</Text>
          <List.Item
            title="Edit profile"
            description="Update your account details and profile photo"
            left={(props) => <List.Icon {...props} icon="account-edit" />}
            onPress={() => navigation.navigate('EditProfile')}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.sectionTitle}>Preferences</Text>
          <List.Item
            title="Dark mode"
            description={themeMode === 'dark' ? 'Enabled' : 'Disabled'}
            left={(props) => <List.Icon {...props} icon="theme-light-dark" />}
            right={() => <Switch value={themeMode === 'dark'} onValueChange={toggleTheme} />}
          />

          <View style={styles.languageSection}>
            <Text variant="titleSmall" style={styles.sectionSubtitle}>Language</Text>
            <RadioButton.Group onValueChange={(value) => setLanguage(value as any)} value={language}>
              <RadioButton.Item label="English" value="English" />
              <RadioButton.Item label="Hindi" value="Hindi" />
              <RadioButton.Item label="Spanish" value="Spanish" />
            </RadioButton.Group>
          </View>

          <Text variant="titleSmall" style={styles.sectionSubtitle}>Notifications</Text>
          <List.Item
            title="Push notifications"
            description="Receive trip and account alerts"
            left={(props) => <List.Icon {...props} icon="bell-ring" />}
            right={() => (
              <Switch
                value={notificationPreferences.push}
                onValueChange={(value) => setNotificationPreferences({ push: value })}
              />
            )}
          />
          <List.Item
            title="Email notifications"
            description="Receive offers and updates by email"
            left={(props) => <List.Icon {...props} icon="email" />}
            right={() => (
              <Switch
                value={notificationPreferences.email}
                onValueChange={(value) => setNotificationPreferences({ email: value })}
              />
            )}
          />
          <List.Item
            title="Product updates"
            description="Receive feature and safety announcements"
            left={(props) => <List.Icon {...props} icon="update" />}
            right={() => (
              <Switch
                value={notificationPreferences.updates}
                onValueChange={(value) => setNotificationPreferences({ updates: value })}
              />
            )}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.sectionTitle}>Support</Text>
          <List.Item
            title="Help Center"
            description="Find answers and troubleshooting guidance"
            left={(props) => <List.Icon {...props} icon="help-circle" />}
            onPress={() => navigation.navigate('HelpCenter')}
          />
          <List.Item
            title="FAQ"
            description="Frequently asked questions"
            left={(props) => <List.Icon {...props} icon="book-open-page-variant" />}
            onPress={() => navigation.navigate('FAQ')}
          />
          <List.Item
            title="Contact support"
            description="Start a conversation with our team"
            left={(props) => <List.Icon {...props} icon="phone" />}
            onPress={() => navigation.navigate('Support')}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.sectionTitle}>Security & privacy</Text>
          <List.Item
            title="Security"
            description="Review account protection settings"
            left={(props) => <List.Icon {...props} icon="shield-lock" />}
            onPress={() => navigation.navigate('Security')}
          />
          <List.Item
            title="Privacy policy"
            description="See how your data is protected"
            left={(props) => <List.Icon {...props} icon="shield-account" />}
            onPress={() => navigation.navigate('PrivacyPolicy')}
          />
          <List.Item
            title="About GoTrip"
            description="Version, terms and release notes"
            left={(props) => <List.Icon {...props} icon="information" />}
            onPress={() => navigation.navigate('About')}
          />
        </Card.Content>
      </Card>

      <Button mode="contained" buttonColor={theme.colors.primary} style={styles.logoutButton} onPress={() => signOut()}>
        Logout
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  content: {
    padding: 16,
    paddingBottom: 40
  },
  card: {
    marginBottom: 16,
    borderRadius: 16
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14
  },
  profileText: {
    marginLeft: 12,
    flex: 1
  },
  subtitle: {
    color: '#64748B',
    marginTop: 4
  },
  sectionTitle: {
    marginBottom: 8
  },
  sectionSubtitle: {
    marginTop: 12,
    marginBottom: 8,
    color: '#475569'
  },
  languageSection: {
    marginTop: 12
  },
  logoutButton: {
    borderRadius: 12,
    paddingVertical: 10
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  }
});
