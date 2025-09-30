import React, { useEffect, ReactNode } from 'react';
import { useAuthStore } from '../stores/authStore';
import { IdleTimer } from '../utils/idleTimer';

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const { token, logout } = useAuthStore();

  useEffect(() => {
    let idleTimer: IdleTimer | null = null;

    if (token) {
      idleTimer = new IdleTimer({
        timeout: 3600, // 60 minutes
        onTimeout: logout,
        onExpired: logout,
      });
    }

    return () => {
      idleTimer?.cleanup();
    };
  }, [token, logout]);

  return <>{children}</>;
};