import { useState, useCallback, useEffect, React } from 'react';

interface LoadingState {
  isLoading: boolean;
  error: Error | null;
  retry: () => void;
}

/**
 * useLoading Hook
 * 
 * Manages loading state with retry capability.
 * Useful for data fetching scenarios.
 */
export function useLoading<T>(
  fetchFn: () => Promise<T>,
  immediate = true
): {
  data: T | null;
  loadingState: LoadingState;
  refetch: () => void;
} {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const execute = useCallback(() => {
    setIsLoading(true);
    setError(null);

    return fetchFn()
      .then((response) => {
        setData(response);
        setIsLoading(false);
        setError(null);
        return response;
      })
      .catch((err) => {
        setError(err as Error);
        setIsLoading(false);
        throw err;
      });
  }, [fetchFn]);

  const refetch = useCallback(() => {
    setData(null);
    execute();
  }, [execute]);

  const retry = useCallback(() => {
    if (error) {
      execute();
    }
  }, [error, execute]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return {
    data,
    loadingState: {
      isLoading,
      error,
      retry,
    },
    refetch,
  };
}
