import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { persist } from 'zustand/middleware';
import { MultipleCAState } from '../interfaces/multipleCA';
import { apiService } from '../services/apiService';

interface MultipleCAActions {
  fetchCAMapDetails: () => Promise<void>;
  setEditingRecord: (record: { key: string; CA_Type: string; Name: string }) => void;
  reset: () => void;
  clearError: () => void;
}

const initialState: Omit<MultipleCAState, keyof MultipleCAActions> = {
  loading: false,
  caMapDetails: [],
  editingId: null,
  selectedCAType: null,
  selectedName: null,
  error: null,
};

export const useMultipleCAStore = create<MultipleCAState & MultipleCAActions>()(
  persist(
    immer((set, get) => ({
      ...initialState,

      fetchCAMapDetails: async () => {
        // Prevent multiple calls if already loading or data exists
        const currentState = get();
        if (currentState.loading || currentState.caMapDetails.length > 0) {
          return;
        }

        set((state) => {
          state.loading = true;
          state.error = null;
        });

        try {
          const result = await apiService.getCAMapDetail();
          
          set((state) => {
            state.caMapDetails = result.data;
            state.loading = false;
          });
        } catch (error) {
          set((state) => {
            state.loading = false;
            state.error = error instanceof Error ? error.message : 'Failed to fetch CA details';
          });
          throw error;
        }
      },

      setEditingRecord: (record) => {
        set((state) => {
          state.editingId = record.key;
          state.selectedCAType = record.CA_Type;
          state.selectedName = record.Name;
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
      name: 'multiple-ca-store',
      partialize: (state) => ({
        caMapDetails: state.caMapDetails,
        editingId: state.editingId,
        selectedCAType: state.selectedCAType,
        selectedName: state.selectedName,
      }),
    }
  )
);
