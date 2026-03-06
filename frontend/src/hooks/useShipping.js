import { useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../services/api.js';

export function useShipping(enabled = false) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    try {
      const res = await apiFetch('/api/shipping');
      const json = await res.json();
      if (json.success) setData(json.data);
    } catch (err) {
      console.error('[useShipping]', err);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    fetchData();
    if (!enabled) return;
    // Poll every 10 minutes to match faster backend cache TTL
    const interval = setInterval(fetchData, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchData, enabled]);

  return { data, loading, refresh: fetchData };
}
