require('dotenv').config();

module.exports = ({ config }) => {
  const appName = process.env.APP_NAME || 'GoTrip';
  const slug = process.env.EXPO_SLUG || 'gotrip-mobile';
  const version = process.env.EXPO_APP_VERSION || '1.0.0';
  const env = process.env.EXPO_PUBLIC_ENV || 'development';
  const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';
  const enableLogs = process.env.EXPO_PUBLIC_ENABLE_LOGS === 'true';
  const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY || '';
  const androidPackage = process.env.ANDROID_PACKAGE || 'com.gotrip.mobile';
  const androidVersionCode = parseInt(process.env.ANDROID_VERSION_CODE || '1', 10);
  const iosBundleIdentifier = process.env.IOS_BUNDLE_IDENTIFIER || 'com.gotrip.mobile';

  return {
    ...config,
    name: appName,
    slug,
    version,
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'automatic',
    splash: {
      image: './assets/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff'
    },
    assetBundlePatterns: ['**/*'],
    updates: {
      fallbackToCacheTimeout: 0
    },
    runtimeVersion: {
      policy: 'sdkVersion'
    },
    extra: {
      env,
      apiUrl,
      enableLogs
    },
    android: {
      package: androidPackage,
      versionCode: androidVersionCode,
      adaptiveIcon: {
        backgroundColor: '#E6F4FE',
        foregroundImage: './assets/android-icon-foreground.png',
        backgroundImage: './assets/android-icon-background.png'
      },
      permissions: [
        'ACCESS_FINE_LOCATION',
        'ACCESS_COARSE_LOCATION',
        'CAMERA',
        'READ_EXTERNAL_STORAGE',
        'WRITE_EXTERNAL_STORAGE',
        'INTERNET'
      ],
      useNextNotificationsApi: true,
      config: {
        googleMaps: {
          apiKey: googleMapsApiKey
        }
      }
    },
    ios: {
      bundleIdentifier: iosBundleIdentifier,
      supportsTablet: true,
      infoPlist: {
        NSLocationWhenInUseUsageDescription: 'GoTrip uses your location to show nearby destinations and live maps.',
        NSCameraUsageDescription: 'GoTrip uses the camera to attach photos to your profile and bookings.',
        NSPhotoLibraryUsageDescription: 'GoTrip uses the photo library to let you upload profile and booking images.'
      }
    },
    web: {
      favicon: './assets/favicon.png'
    }
  };
};
