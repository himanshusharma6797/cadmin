import { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { IdleTimer } from '../utils/idleTimer';

export const useAuth = () => {
  const authStore = useAuthStore();

  useEffect(() => {
    let idleTimer: IdleTimer | null = null;

    if (authStore.token) {
      idleTimer = new IdleTimer({
        timeout: 3600, // 60 minutes
        onTimeout: () => {
          authStore.logout();
        },
        onExpired: () => {
          authStore.logout();
        },
      });
    }

    return () => {
      idleTimer?.cleanup();
    };
  }, [authStore.token, authStore.logout]);

  // Return all the store properties and methods
  // This maintains your existing functionality while adding new properties
  return {
    // Existing properties
    user: authStore.user,
    token: authStore.token,
    loading: authStore.loading,
    error: authStore.error,
    isAdmin: authStore.isAdmin,
    isQA: authStore.isQA,
    isAnalyst: authStore.isAnalyst,

    // New properties for login component
    authError: authStore.authError,
    isSpinning: authStore.isSpinning,

    // All actions
    login: authStore.login,
    logout: authStore.logout,
    clearError: authStore.clearError,
    checkAuthStatus: authStore.checkAuthStatus,
    resetError: authStore.resetError,
    setSpinning: authStore.setSpinning,
    setAuthError: authStore.setAuthError,
  };
};