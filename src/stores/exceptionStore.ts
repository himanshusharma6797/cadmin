import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { persist } from 'zustand/middleware';
import { ExceptionState } from '../interfaces/exception';
import { getCAMapDetail } from '@/api/ExceptionalHandling';

interface ExceptionActions {
  fetchRecords: () => Promise<void>;
  setEditingId: (id: string | null) => void;
  updateFilters: (filters: Partial<ExceptionState['filters']>) => void;
  updatePagination: (pagination: Partial<ExceptionState['pagination']>) => void;
  updateSorting: (sorting: Partial<ExceptionState['sorting']>) => void;
  clearError: () => void;
  reset: () => void;
}

const initialState: Omit<ExceptionState, keyof ExceptionActions> = {
  loading: false,
  records: [],
  editingId: null,
  filters: {
    fromDate: null,
    toDate: null,
    columnFilter: 'All',
    searchText: null,
    caTypeFilter: null,
    auditStatus: [],
    ruleStatus: [],
    nameStatus: [],
  },
  pagination: {
    current: 1,
    pageSize: 10,
    total: 0,
  },
  sorting: {
    field: null,
    order: null,
  },
  error: null,
};

export const useExceptionStore = create<ExceptionState & ExceptionActions>()(
  persist(
    immer((set) => ({
      ...initialState,

      fetchRecords: async () => {
        set((state) => {
          state.loading = true;
          state.error = null;
        });

        try {
          const response = await getCAMapDetail();
          set((state) => {
            state.records = response.data;
            state.loading = false;
          });
        } catch (error) {
          set((state) => {
            state.loading = false;
            state.error = error instanceof Error ? error.message : 'Failed to fetch records';
          });
        }
      },

      setEditingId: (id: string | null) => {
        set((state) => {
          state.editingId = id;
        });
      },

      updateFilters: (filters) => {
        set((state) => {
          Object.assign(state.filters, filters);
        });
      },

      updatePagination: (pagination) => {
        set((state) => {
          Object.assign(state.pagination, pagination);
        });
      },

      updateSorting: (sorting) => {
        set((state) => {
          Object.assign(state.sorting, sorting);
        });
      },

      clearError: () => {
        set((state) => {
          state.error = null;
        });
      },

      reset: () => {
        set((state) => {
          Object.assign(state, initialState);
        });
      },
    })),
    {
      name: 'exception-store',
      partialize: (state) => ({
        filters: state.filters,
        pagination: state.pagination,
        sorting: state.sorting,
      }),
    }
  )
);