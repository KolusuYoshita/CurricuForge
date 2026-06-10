import { useState, useCallback } from 'react';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export const useAsync = <T,>(initialData: T | null = null) => {
  const [state, setState] = useState<AsyncState<T>>({ data: initialData, loading: false, error: null });

  const execute = useCallback(async (asyncFn: () => Promise<T>, successMsg?: string) => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const result = await asyncFn();
      setState({ data: result, loading: false, error: null });
      if (successMsg) toast.success(successMsg);
      return result;
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      const message = error.response?.data?.message || error.message || 'Something went wrong';
      setState((s) => ({ ...s, loading: false, error: message }));
      toast.error(message);
      throw err;
    }
  }, []);

  return { ...state, execute };
};
