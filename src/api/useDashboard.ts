import { useEffect, useState } from 'react';
import type { Dashboard, Filters } from '../types';

export function useDashboard(filters: Filters) {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
    fetch(`/api/dashboard?${params}`, { signal: controller.signal })
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error);
        setData(body);
        setError('');
      })
      .catch((e: Error) => e.name !== 'AbortError' && setError(e.message));
    return () => controller.abort();
  }, [filters]);

  return { data, error };
}
