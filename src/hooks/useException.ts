import { useEffect } from 'react';
import { useExceptionStore } from '../stores/exceptionStore';

export const useException = () => {
  const store = useExceptionStore();

  useEffect(() => {
    // Auto-fetch on mount if no records
    if (store.records.length === 0 && !store.loading) {
      store.fetchRecords();
    }
  }, []);

  return store;
};