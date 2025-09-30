import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { subscribeWithSelector } from 'zustand/middleware';
import { AuthState } from '@/interfaces/auth';
import { LEVEL_1, LEVEL_2, LEVEL_3 } from '@/constants/constants';
import { CognitoService } from '@/services/cognitoService';

interface AuthError {
  error: string;
  code?: string;
}

interface EnhancedAuthState extends AuthState {
  // Additional state for your login component
  authError: AuthError | null;
  isSpinning: boolean; // For form submission loading
}

interface AuthActions {
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  checkAuthStatus: () => Promise<void>;
  
  // Additional actions for your login component
  resetError: () => void;
  setSpinning: (spinning: boolean) => void;
  setAuthError: (error: AuthError | null) => void;
}

export const useAuthStore = create<EnhancedAuthState & AuthActions>()(
  subscribeWithSelector(
    immer((set, get) => ({
      // Initial state
      user: null,
      token: null,
      loading: false,
      error: null,
      isAdmin: false,
      isQA: false,
      isAnalyst: false,
      
      // Additional state for login component
      authError: null,
      isSpinning: false,

      // Login action
      login: async (email: string, password: string) => {
        set((state) => {
          state.loading = true;
          state.isSpinning = true;
          state.error = null;
          state.authError = null;
        });

        try {
          const result = await CognitoService.login({ email, password }) as any;
          const token = result.accessToken.jwtToken;
          const profile = result.idToken.payload.profile;

          // Store in localStorage
          localStorage.setItem('role', profile);
          localStorage.setItem('email', email);
          localStorage.setItem('Name', result.idToken.payload.name);
          localStorage.setItem('AccessToken', token);

          if (!profile) {
            throw new Error('You are not authorized for access.');
          }

          set((state) => {
            state.user = result;
            state.token = token;
            state.isAdmin = profile === LEVEL_2;
            state.isQA = profile === LEVEL_1;
            state.isAnalyst = profile === LEVEL_3;
            state.loading = false;
            state.isSpinning = false;
            state.error = null;
            state.authError = null;
          });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Login failed';
          set((state) => {
            state.loading = false;
            state.isSpinning = false;
            state.error = errorMessage;
            state.authError = {
              error: errorMessage,
              code: 'LOGIN_ERROR'
            };
          });
          throw error;
        }
      },

      // Logout action
      logout: async () => {
        try {
          await CognitoService.logout();
          localStorage.clear();
          
          set((state) => {
            state.user = null;
            state.token = null;
            state.loading = false;
            state.isSpinning = false;
            state.error = null;
            state.authError = null;
            state.isAdmin = false;
            state.isQA = false;
            state.isAnalyst = false;
          });
        } catch (error) {
          console.error('Logout error:', error);
        }
      },

      // Clear error (existing)
      clearError: () => {
        set((state) => {
          state.error = null;
        });
      },

      // Reset error (for login component)
      resetError: () => {
        set((state) => {
          state.authError = null;
          state.error = null;
        });
      },

      // Set spinning state
      setSpinning: (spinning: boolean) => {
        set((state) => {
          state.isSpinning = spinning;
        });
      },

      // Set auth error
      setAuthError: (error: AuthError | null) => {
        set((state) => {
          state.authError = error;
        });
      },

      // Check auth status
      checkAuthStatus: async () => {
        try {
          const isAuth = await CognitoService.isAuthenticated();
          if (!isAuth) {
            get().logout();
          }
        } catch (error) {
          get().logout();
        }
      },
    }))
  )
);