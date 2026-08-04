import { useState, useCallback } from 'react';
import type { AxiosError } from 'axios';

interface UseApiState<T> {
  data: T | null;
  isLoading: boolean;
  error: string;
}

interface UseApiReturn<T> extends UseApiState<T> {
  execute: (...args: unknown[]) => Promise<T | null>;
  setData: React.Dispatch<React.SetStateAction<T | null>>;
  clearError: () => void;
}

/**
 * Generic hook for managing async API call state (loading, error, data).
 *
 * Usage:
 *   const { data, isLoading, error, execute } = useApi(subjectService.getAllSubjects);
 *   useEffect(() => { execute(); }, []);
 */
function useApi<T>(
  apiFunction: (...args: unknown[]) => Promise<{ data: T }>,
  initialData: T | null = null
): UseApiReturn<T> {
  const [data, setData] = useState<T | null>(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const execute = useCallback(
    async (...args: unknown[]): Promise<T | null> => {
      try {
        setIsLoading(true);
        setError('');
        const response = await apiFunction(...args);
        setData(response.data);
        return response.data;
      } catch (err: unknown) {
        const axiosError = err as AxiosError<{ message?: string }>;
        const message =
          axiosError.response?.data?.message ||
          (err instanceof Error ? err.message : 'An unexpected error occurred');
        setError(message);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [apiFunction]
  );

  const clearError = useCallback(() => setError(''), []);

  return { data, isLoading, error, execute, setData, clearError };
}

export default useApi;
