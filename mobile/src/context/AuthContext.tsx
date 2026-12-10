import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { User } from '../types';
import { clearAuthStorage, getAccessToken, getRefreshToken, getUser, saveAccessToken, saveRefreshToken, saveUser } from '../utils/storage';

interface AuthContextValue {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isReady: boolean;
  signIn: (user: User, accessToken: string, refreshToken?: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateUser: (nextUser: User) => Promise<void>;
  hydrate: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isReady: false,
  signIn: async () => undefined,
  signOut: async () => undefined,
  updateUser: async () => undefined,
  hydrate: async () => undefined
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  const hydrate = useCallback(async () => {
    const [storedUser, storedAccessToken, storedRefreshToken] = await Promise.all([
      getUser(),
      getAccessToken(),
      getRefreshToken()
    ]);

    setUser(storedUser ?? null);
    setAccessToken(storedAccessToken ?? null);
    setRefreshToken(storedRefreshToken ?? null);
    setIsReady(true);
  }, []);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const signIn = useCallback(async (nextUser: User, nextAccessToken: string, nextRefreshToken?: string) => {
    setUser(nextUser);
    setAccessToken(nextAccessToken);
    setRefreshToken(nextRefreshToken ?? null);

    await Promise.all([
      saveUser(nextUser),
      saveAccessToken(nextAccessToken),
      ...(nextRefreshToken ? [saveRefreshToken(nextRefreshToken)] : [])
    ]);
  }, []);

  const updateUser = useCallback(async (nextUser: User) => {
    setUser(nextUser);
    await saveUser(nextUser);
  }, []);

  const signOut = useCallback(async () => {
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    await clearAuthStorage();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken,
      refreshToken,
      isAuthenticated: Boolean(accessToken && user),
      isReady,
      signIn,
      signOut,
      updateUser,
      hydrate
    }),
    [accessToken, hydrate, isReady, refreshToken, signIn, signOut, updateUser, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
