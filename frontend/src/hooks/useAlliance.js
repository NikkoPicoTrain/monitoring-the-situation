import { useState, useEffect, useCallback, useRef } from 'react';
import { apiFetch } from '../services/api.js';

export function useAlliance(enabled = false) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const retryRef = useRef(null);
  const dataRef = useRef(null);

  const fetchData = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    try {
      const res = await apiFetch('/api/alliance');
      const json = await res.json();
      if (json.success && json.data) { setData(json.data); dataRef.current = json.data; }
    } catch (err) {
      console.error('[useAlliance]', err);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    // Stagger initial fetch to avoid flooding the backend news queue
    const startDelay = setTimeout(fetchData, 6000);
    // Auto-retry after 8s if initial load returned no data
    retryRef.current = setTimeout(() => { if (!dataRef.current) fetchData(); }, 6000 + 8000);
    const interval = setInterval(fetchData, 60 * 60 * 1000);
    return () => { clearTimeout(startDelay); clearInterval(interval); clearTimeout(retryRef.current); };
  }, [fetchData, enabled]);

  return { data, loading, refresh: fetchData };
}
