import { useMultipleCAStore } from '../stores/multipleCAStore';
import { useCAMapDetails } from './useCAMapDetails';
import { useEffect } from 'react';

export const useMultipleCA = () => {
  const store = useMultipleCAStore();
  const { data: caMapData, isLoading, error } = useCAMapDetails();

  // Sync React Query data with Zustand store
  useEffect(() => {
    if (caMapData && !store.loading) {
      // Only update if store doesn't have data
      if (store.caMapDetails.length === 0) {
        store.caMapDetails = caMapData.data;
      }
    }
  }, [caMapData, store]);

  useEffect(() => {
    if (error && !store.error) {
      store.error = error instanceof Error ? error.message : 'Failed to fetch data';
    }
  }, [error, store]);

  return {
    ...store,
    loading: isLoading || store.loading,
  };
};
