import { useState, useCallback } from "react";
import { AxiosError } from "axios";

interface UseAsyncState<T> {
  data: T | null;
  loading: boolean;
  error: AxiosError | null;
}

/**
 * Hook customizado para lidar com operações assíncronas
 */
export const useAsync = <T>(
  asyncFunction: () => Promise<T>,
  immediate = true,
) => {
  const [state, setState] = useState<UseAsyncState<T>>({
    data: null,
    loading: immediate,
    error: null,
  });

  const execute = useCallback(async () => {
    setState({ data: null, loading: true, error: null });
    try {
      const response = await asyncFunction();
      setState({ data: response, loading: false, error: null });
      return response;
    } catch (error) {
      setState({
        data: null,
        loading: false,
        error:
          error instanceof AxiosError ? error : new AxiosError(String(error)),
      });
      throw error;
    }
  }, [asyncFunction]);

  return { execute, ...state };
};
