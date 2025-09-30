import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { persist } from 'zustand/middleware';
import { IdentifierState } from '../interfaces/identifier';
import { apiService } from '../services/apiService';

interface IdentifierActions {
  validateFile: (file: File, uploadType: string) => Promise<void>;
  setViewRecord: (record: any) => void;
  reset: () => void;
  clearError: () => void;
}

const initialState: IdentifierState = {
  validData: [],
  invalidData: [],
  filename: null,
  success: false,
  loading: false,
  viewRecord: null,
  uploadForValue: null,
  error: null,
};

export const useIdentifierStore = create<IdentifierState & IdentifierActions>()(
  persist(
    // immer((set, get) => ({
    immer((set) => ({
      ...initialState,

      validateFile: async (file: File, uploadType: string) => {
        set((state) => {
          state.loading = true;
          state.error = null;
        });

        try {
          const result = await apiService.validateFile(file, uploadType);
          
          set((state) => {
            state.validData = result.validData;
            state.invalidData = result.invalidData;
            state.filename = result.filename || file.name;
            state.uploadForValue = uploadType;
            state.success = true;
            state.loading = false;
            state.viewRecord = null;
          });
        } catch (error) {
          set((state) => {
            state.loading = false;
            state.error = error instanceof Error ? error.message : 'Validation failed';
            state.success = false;
          });
          throw error;
        }
      },

      setViewRecord: (record: any) => {
        set((state) => {
          state.viewRecord = record;
        });
      },

      reset: () => {
        set((state) => {
          Object.assign(state, initialState);
        });
      },

      clearError: () => {
        set((state) => {
          state.error = null;
        });
      },
    })),
    {
      name: 'identifier-store',
      partialize: (state) => ({
        validData: state.validData,
        invalidData: state.invalidData,
        filename: state.filename,
        uploadForValue: state.uploadForValue,
      }),
    }
  )
);
