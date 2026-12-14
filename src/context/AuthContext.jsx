import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { INITIAL_USERS } from '../data/mockData';

const STORAGE_KEY = 'taskora_auth_user_v1';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return INITIAL_USERS[0];
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      localStorage.removeItem(STORAGE_KEY);
    };
    window.addEventListener('taskora:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('taskora:unauthorized', handleUnauthorized);
  }, []);

  const persistUser = useCallback((nextUser) => {
    setUser(nextUser);
    try {
      if (nextUser) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      setLoading(true);
      try {
        const res = await authService.login({ email, password });
        if (res?.token) {
          sessionStorage.setItem('taskora_access_token', res.token);
        }
        persistUser(res.user);
        return res.user;
      } finally {
        setLoading(false);
      }
    },
    [persistUser]
  );

  const register = useCallback(
    async (payload) => {
      setLoading(true);
      try {
        const res = await authService.register(payload);
        if (res?.token) {
          sessionStorage.setItem('taskora_access_token', res.token);
        }
        persistUser(res.user);
        return res.user;
      } finally {
        setLoading(false);
      }
    },
    [persistUser]
  );

  const logout = useCallback(async () => {
    await authService.logout();
    persistUser(null);
  }, [persistUser]);

  const switchDemoAccount = useCallback(
    (targetUser) => {
      if (!targetUser) return;
      sessionStorage.setItem('taskora_access_token', `demo-session-${targetUser.id}`);
      persistUser(targetUser);
    },
    [persistUser]
  );

  const updateCurrentUserProfile = useCallback(
    (updates) => {
      if (!user) return;
      persistUser({ ...user, ...updates });
    },
    [user, persistUser]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        login,
        register,
        logout,
        switchDemoAccount,
        updateCurrentUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
