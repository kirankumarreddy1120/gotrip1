const TOKEN_KEY = 'gotrip_token';
const REFRESH_TOKEN_KEY = 'gotrip_refresh_token';
const USER_KEY = 'gotrip_user';

function isBrowser() {
  return typeof window !== 'undefined';
}

function getStorage() {
  return window.sessionStorage;
}

export function getAccessToken() {
  if (!isBrowser()) {
    return null;
  }

  return getStorage().getItem(TOKEN_KEY);
}

export function getRefreshToken() {
  if (!isBrowser()) {
    return null;
  }

  return getStorage().getItem(REFRESH_TOKEN_KEY);
}

export function getStoredUser<T = unknown>() {
  if (!isBrowser()) {
    return null;
  }

  const rawValue = getStorage().getItem(USER_KEY);
  if (!rawValue) {
    return null;
  }

  try {
    return JSON.parse(rawValue) as T;
  } catch {
    return null;
  }
}

export function setAuthState(user: unknown, accessToken?: string, refreshToken?: string) {
  if (!isBrowser()) {
    return;
  }

  const storage = getStorage();

  if (user) {
    storage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    storage.removeItem(USER_KEY);
  }

  if (accessToken) {
    storage.setItem(TOKEN_KEY, accessToken);
  } else {
    storage.removeItem(TOKEN_KEY);
  }

  if (refreshToken) {
    storage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  } else {
    storage.removeItem(REFRESH_TOKEN_KEY);
  }
}

export function clearAuthState() {
  if (!isBrowser()) {
    return;
  }

  const storage = getStorage();
  storage.removeItem(USER_KEY);
  storage.removeItem(TOKEN_KEY);
  storage.removeItem(REFRESH_TOKEN_KEY);
}
