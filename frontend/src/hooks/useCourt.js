import { useState, useEffect, useCallback, useRef } from 'react';
import { apiFetch } from '../services/api.js';

export function useCourt(enabled = false) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const retryRef = useRef(null);

  const fetchData = useCallback(async (isRetry = false) => {
    if (!enabled) return;
    if (!isRetry) setLoading(true);
    setError(null);
    try {
      const res = await apiFetch('/api/court');
      const json = await res.json();
      if (json.success) {
        setData(json.data);
        // If partial data, auto-retry once after 3s for full results
        if (json.data?.partial && !isRetry) {
          retryRef.current = setTimeout(() => fetchData(true), 3000);
        }
      } else {
        setError(json.error || 'Failed to fetch court data');
      }
    } catch (err) {
      console.error('[useCourt]', err);
      setError(err.message);
    } finally {
      if (!isRetry) setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    fetchData();
    if (!enabled) return;
    const interval = setInterval(fetchData, 15 * 60 * 1000);
    return () => {
      clearInterval(interval);
      if (retryRef.current) clearTimeout(retryRef.current);
    };
  }, [fetchData, enabled]);

  return { data, loading, error, refresh: fetchData };
}
