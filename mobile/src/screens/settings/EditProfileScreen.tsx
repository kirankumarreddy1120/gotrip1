import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ActivityIndicator, Avatar, Button, Card, Text, TextInput, useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../hooks/useAuth';
import { profileService, getUploadUrl } from '../../services/profileService';
import { Input } from '../../components/ui/Input';

export function EditProfileScreen() {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('English');
  const [bio, setBio] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [languages, setLanguages] = useState('');
  const [experience, setExperience] = useState('');
  const [governmentId, setGovernmentId] = useState('');
  const [photoPath, setPhotoPath] = useState('');
  const [photoPreview, setPhotoPreview] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfile() {
      if (!user?.role) {
        setLoading(false);
        return;
      }

      try {
        const response = await profileService.getProfile(user.role);
        const data = response.data?.data || response.data;
        setProfile(data);
        setFullName((data?.name as string) || user.name || user.fullName || '');
        setPhoneNumber((data?.phone as string) || '');
        setEmail((data?.email as string) || user.email || '');

        if (user.role === 'traveller') {
          setPreferredLanguage((data?.preferredLanguage as string) || 'English');
          setBio((data?.bio as string) || '');
        }

        if (user.role === 'driver') {
          setLicenseNumber((data?.licenseNumber as string) || '');
          setVehicleNumber((data?.vehicleNumber as string) || '');
          setVehicleType((data?.vehicleType as string) || '');
        }

        if (user.role === 'guide') {
          setLanguages(Array.isArray(data?.languages) ? (data?.languages as string[]).join(', ') : (data?.languages as string) || '');
          setExperience(String(data?.experience ?? ''));
          setGovernmentId((data?.governmentId as string) || '');
          setBio((data?.bio as string) || '');
        }

        setPhotoPath((data?.profilePhoto as string) || (data?.profileImage as string) || (data?.profilePicture as string) || '');
        setPhotoPreview(getUploadUrl((data?.profilePhoto as string) || (data?.profileImage as string) || (data?.profilePicture as string) || ''));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load profile');
      } finally {
        setLoading(false);
      }
    }

    void loadProfile();
  }, [user]);

  const handleChoosePhoto = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission required', 'Please allow access to your photo library to upload a profile picture.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
        aspect: [1, 1]
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const asset = result.assets[0];
      if (!asset?.uri) {
        return;
      }

      const uri = asset.uri;
      const name = asset.fileName || uri.split('/').pop() || `photo-${Date.now()}.jpg`;
      const mimeType = asset.type ? `${asset.type}/${name.split('.').pop()}` : 'image/jpeg';
      const formData = new FormData();
      formData.append('file', { uri, name, type: mimeType } as any);

      setSaving(true);
      const uploadResponse = await profileService.uploadProfileImage(formData);
      const uploadedPath = uploadResponse.data?.data?.path;
      if (uploadedPath) {
        setPhotoPath(uploadedPath);
        setPhotoPreview(getUploadUrl(uploadedPath));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload image');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    if (!user?.role) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const payload: Record<string, unknown> = {
        fullName,
        phoneNumber,
        photoPath
      };

      if (user.role === 'traveller') {
        payload.preferredLanguage = preferredLanguage;
        payload.bio = bio;
      }

      if (user.role === 'driver') {
        payload.licenseNumber = licenseNumber;
        payload.vehicleNumber = vehicleNumber;
        payload.vehicleType = vehicleType;
      }

      if (user.role === 'guide') {
        payload.languages = languages.split(',').map((item) => item.trim()).filter(Boolean);
        payload.experience = experience ? Number(experience) : undefined;
        payload.governmentId = governmentId;
        payload.bio = bio;
      }

      const response = await profileService.updateProfile(user.role, payload);
      const updatedProfile = response.data?.data || response.data;
      if (updatedProfile) {
        updateUser?.({ ...user, ...updatedProfile });
      }

      navigation.goBack();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile updates');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}> 
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}> 
        <Text>No authenticated user available.</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.wrapper} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <Card.Content style={styles.photoSection}>
            {photoPreview ? (
              <Avatar.Image size={88} source={{ uri: photoPreview }} />
            ) : (
              <Avatar.Text size={88} label={(fullName || user?.name || 'U').slice(0, 2).toUpperCase()} />
            )}
            <View style={styles.photoActions}>
              <Button mode="outlined" onPress={handleChoosePhoto} loading={saving}>
                Change photo
              </Button>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>Profile details</Text>
            <Input label="Full name" value={fullName} onChangeText={setFullName} />
            <Input label="Phone number" value={phoneNumber} onChangeText={setPhoneNumber} keyboardType="phone-pad" />
            <Input label="Email" value={email} disabled />

            {user.role === 'traveller' ? (
              <>
                <Input label="Preferred language" value={preferredLanguage} onChangeText={setPreferredLanguage} />
                <TextInput label="Bio" value={bio} onChangeText={setBio} multiline numberOfLines={3} style={styles.bioInput} />
              </>
            ) : null}

            {user.role === 'driver' ? (
              <>
                <Input label="License number" value={licenseNumber} onChangeText={setLicenseNumber} />
                <Input label="Vehicle number" value={vehicleNumber} onChangeText={setVehicleNumber} />
                <Input label="Vehicle type" value={vehicleType} onChangeText={setVehicleType} />
              </>
            ) : null}

            {user.role === 'guide' ? (
              <>
                <Input label="Languages" value={languages} onChangeText={setLanguages} placeholder="English, Hindi" />
                <Input label="Experience (years)" value={experience} onChangeText={setExperience} keyboardType="numeric" />
                <Input label="Government ID" value={governmentId} onChangeText={setGovernmentId} />
                <TextInput label="Bio" value={bio} onChangeText={setBio} multiline numberOfLines={3} style={styles.bioInput} />
              </>
            ) : null}

            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </Card.Content>
        </Card>

        <Button mode="contained" onPress={handleSave} loading={saving} disabled={saving} style={styles.saveButton}>
          Save changes
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1
  },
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
  photoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  photoActions: {
    flex: 1,
    marginLeft: 14
  },
  sectionTitle: {
    marginBottom: 16
  },
  bioInput: {
    marginTop: 12,
    backgroundColor: 'transparent'
  },
  saveButton: {
    borderRadius: 12,
    paddingVertical: 10
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15
  },
  errorText: {
    color: '#DC2626',
    marginTop: 12
  }
});
