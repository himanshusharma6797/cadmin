import { useQuery } from '@tanstack/react-query';
import { apiService, queryKeys } from '../services/apiService';

export const useCAMapDetails = () => {
  return useQuery({
    queryKey: queryKeys.caMapDetail,
    queryFn: apiService.getCAMapDetail,
    staleTime: 5 * 60 * 1000, // 5 minutes
    // cacheTime: 10 * 60 * 1000, // 10 minutes
  });
};

// hooks/useIdentifier.ts
import { useIdentifierStore } from '../stores/identifierStore';
import { useCallback } from 'react';

export const useIdentifier = () => {
  const store = useIdentifierStore();

  const validateFile = useCallback(async (file: File, uploadType: string) => {
    try {
      await store.validateFile(file, uploadType);
    } catch (error) {
      console.error('File validation failed:', error);
    }
  }, [store.validateFile]);

  return {
    ...store,
    validateFile,
  };
};
