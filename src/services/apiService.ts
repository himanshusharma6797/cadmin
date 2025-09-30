import { BaseRecord, ValidationData } from '@/interfaces/interface';
import { QueryClient } from '@tanstack/react-query';

// Create a single query client instance
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
    //   cacheTime: 10 * 60 * 1000, // 10 minutes
      retry: 2,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
    },
  },
});

// API endpoints
const API_BASE = import.meta.env.VITE_API_ENDPOINT;

export const apiService = {
  // CA Map Details - This prevents multiple calls
  getCAMapDetail: async (): Promise<{ data: BaseRecord[] }> => {
    const response = await fetch(`${API_BASE}/ca-map-detail`);
    if (!response.ok) {
      throw new Error('Failed to fetch CA map details');
    }
    return response.json();
  },

  // File validation
  validateFile: async (file: File, uploadType: string): Promise<ValidationData> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('uploadType', uploadType);

    const response = await fetch(`${API_BASE}/validate-file`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('File validation failed');
    }
    return response.json();
  },

  // Multiple CA validation
  validateMultipleCA: async (file: File): Promise<ValidationData> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE}/validate-multiple-ca`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Multiple CA validation failed');
    }
    return response.json();
  },
};

// Query keys for consistent caching
export const queryKeys = {
  caMapDetail: ['ca-map-detail'] as const,
  validateFile: (filename: string) => ['validate-file', filename] as const,
  validateMultipleCA: (filename: string) => ['validate-multiple-ca', filename] as const,
};