module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testPathIgnorePatterns: ['/node_modules/', '/android/', '/ios/'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native|react-clone-referenced-element|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg))'
  ],
  moduleNameMapper: {
    '^react-native/Libraries/Animated/NativeAnimatedHelper$': '<rootDir>/node_modules/react-native/src/private/animated/NativeAnimatedHelper.js',
    '^react-native-vector-icons/(.*)$': '<rootDir>/node_modules/react-native-vector-icons/$1',
    '^@expo/vector-icons/(.*)$': '<rootDir>/node_modules/react-native-vector-icons/$1'
  }
};
