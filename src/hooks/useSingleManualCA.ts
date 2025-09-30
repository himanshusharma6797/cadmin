import { useSingleManualCAStore } from '../stores/singleManualCAStore';
import { useCAMapDetails } from './useCAMapDetails';
import { useEffect } from 'react';

export const useSingleManualCA = () => {
  const store = useSingleManualCAStore();
  const { data: mapData, isLoading, error } = useCAMapDetails();

  // Sync React Query data with Zustand store
  useEffect(() => {
    if (mapData && store.mapDetails.length === 0) {
      store.mapDetails = mapData.data;
    }
  }, [mapData, store]);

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