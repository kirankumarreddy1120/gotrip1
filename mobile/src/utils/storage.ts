import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'gotrip_access_token';
const REFRESH_TOKEN_KEY = 'gotrip_refresh_token';
const USER_KEY = 'gotrip_user';
const REMEMBER_ME_KEY = 'gotrip_remember_me';

export async function saveAccessToken(token: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function getAccessToken() {
  return SecureStore.getItem(TOKEN_KEY);
}

export async function removeAccessToken() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export async function saveRefreshToken(token: string) {
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
}

export async function getRefreshToken() {
  return SecureStore.getItem(REFRESH_TOKEN_KEY);
}

export async function removeRefreshToken() {
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}

export async function saveUser(user: object) {
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function getUser() {
  const value = await AsyncStorage.getItem(USER_KEY);
  return value ? JSON.parse(value) : null;
}

export async function removeUser() {
  await AsyncStorage.removeItem(USER_KEY);
}

export async function saveRememberMe(value: boolean) {
  await AsyncStorage.setItem(REMEMBER_ME_KEY, JSON.stringify(value));
}

export async function getRememberMe() {
  const value = await AsyncStorage.getItem(REMEMBER_ME_KEY);
  return value ? JSON.parse(value) : true;
}

export async function clearAuthStorage() {
  await Promise.all([removeAccessToken(), removeRefreshToken(), removeUser(), AsyncStorage.removeItem(REMEMBER_ME_KEY)]);
}
