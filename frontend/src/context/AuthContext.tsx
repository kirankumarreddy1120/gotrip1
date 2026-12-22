import { createContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { clearAuthState, getStoredUser, setAuthState } from '../lib/authStorage';

interface AuthUser {
  id?: string;
  fullName?: string;
  email?: string;
  role?: string;
  avatar?: string;
}

interface AuthContextValue {
  isAuthenticated: boolean;
  user: AuthUser | null;
  login: (userData: AuthUser, token?: string, refreshToken?: string) => void;
  logout: () => void;
  refreshSession: () => Promise<boolean>;
}

const defaultValue: AuthContextValue = {
  isAuthenticated: false,
  user: null,
  login: () => undefined,
  logout: () => undefined,
  refreshSession: async () => false
};

export const AuthContext = createContext<AuthContextValue>(defaultValue);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser<AuthUser>());

  const persistAuth = (userData: AuthUser, token?: string, refreshToken?: string) => {
    setUser(userData);
    setAuthState(userData, token, refreshToken);
  };

  const logout = () => {
    setUser(null);
    clearAuthState();
  };

  const refreshSession = async () => {
    const storedUser = getStoredUser<AuthUser>();
    if (!storedUser) {
      logout();
      return false;
    }

    setUser(storedUser);
    return true;
  };

  useEffect(() => {
    const storedUser = getStoredUser<AuthUser>();
    if (storedUser) {
      setUser(storedUser);
    }
  }, []);

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(user),
      user,
      login: (userData: AuthUser, token?: string, refreshToken?: string) => {
        persistAuth(userData, token, refreshToken);
      },
      logout,
      refreshSession
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
