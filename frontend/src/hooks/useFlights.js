import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../services/api.js';

export function useFlights(enabled = false) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchFlights = useCallback(async () => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch('/api/flights');
      const json = await res.json();
      if (json.success) {
        setData(json.data);
        setError(null);
      }
    } catch (err) {
      setError(err);
      console.error('[useFlights]', err);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    fetchFlights();
    if (!enabled) return;
    const interval = setInterval(fetchFlights, 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchFlights, enabled]);

  // Backward compat: expose flights array directly too
  const flights = data?.flights || [];

  return { data, flights, loading, error, refresh: fetchFlights };
}

export default useFlights;
