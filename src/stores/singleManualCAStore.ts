import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { persist } from 'zustand/middleware';
import { SingleManualCAState } from '../interfaces/singleManualCA';
import { apiService } from '../services/apiService';

interface SingleManualCAActions {
  fetchMapDetails: () => Promise<void>;
  setSelectedType: (caType: string) => void;
  setViewRecordId: (recordId: string) => void;
  setSelectedRecord: (record: any) => void;
  setFormFields: (formData: { Data: string[]; Optional: string[] }) => void;
  validate: () => Promise<void>;
  reset: () => void;
  clearError: () => void;
}

const initialState: Omit<SingleManualCAState, keyof SingleManualCAActions> = {
  success: false,
  loading: false,
  mapDetails: [],
  formFields: null,
  optionalFields: [],
  viewRecordId: null,
  selectedRecord: null,
  selectedType: null,
  error: null,
};

export const useSingleManualCAStore = create<SingleManualCAState & SingleManualCAActions>()(
  persist(
    immer((set, get) => ({
      ...initialState,

      fetchMapDetails: async () => {
        // Prevent multiple calls
        const currentState = get();
        if (currentState.loading || currentState.mapDetails.length > 0) {
          return;
        }

        set((state) => {
          state.loading = true;
          state.error = null;
        });

        try {
          const result = await apiService.getCAMapDetail();
          
          set((state) => {
            state.mapDetails = result.data;
            state.loading = false;
          });
        } catch (error) {
          set((state) => {
            state.loading = false;
            state.error = error instanceof Error ? error.message : 'Failed to fetch map details';
          });
        }
      },

      setSelectedType: (caType: string) => {
        set((state) => {
          state.selectedType = caType;
        });
      },

      setViewRecordId: (recordId: string) => {
        set((state) => {
          state.viewRecordId = recordId;
        });
      },

      setSelectedRecord: (record: any) => {
        set((state) => {
          state.selectedRecord = record;
        });
      },

      setFormFields: ({ Data, Optional }) => {
        set((state) => {
          state.formFields = ['Effective_Date', ...Data];
          state.optionalFields = Optional;
        });
      },

      validate: async () => {
        set((state) => {
          state.loading = true;
          state.error = null;
        });

        try {
          // Simulate validation
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          set((state) => {
            state.success = true;
            state.loading = false;
            state.viewRecordId = null;
            state.selectedRecord = null;
          });
        } catch (error) {
          set((state) => {
            state.loading = false;
            state.error = error instanceof Error ? error.message : 'Validation failed';
          });
        }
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
      name: 'single-manual-ca-store',
      partialize: (state) => ({
        selectedType: state.selectedType,
        formFields: state.formFields,
        optionalFields: state.optionalFields,
      }),
    }
  )
);
