import { useEffect, useState } from 'react';
import { getErrorMessage } from '../lib/apiClient';

interface UseApiOptions<T> {
  request: () => Promise<T>;
  dependencies?: unknown[];
}

export function useApi<T>({ request, dependencies = [] }: UseApiOptions<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const result = await request();
        if (isMounted) {
          setData(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      isMounted = false;
    };
  }, dependencies);

  return { data, loading, error };
}
