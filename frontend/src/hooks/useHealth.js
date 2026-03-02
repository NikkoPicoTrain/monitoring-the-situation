import { useState, useEffect, useCallback, useRef } from 'react';
import { apiFetch } from '../services/api.js';

export function useHealth(enabled = false) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const retryRef = useRef(null);
  const dataRef = useRef(null);

  const fetchData = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    try {
      const res = await apiFetch('/api/health-data');
      const json = await res.json();
      if (json.success && json.data) { setData(json.data); dataRef.current = json.data; }
    } catch (err) {
      console.error('[useHealth]', err);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    const startDelay = setTimeout(fetchData, 500);
    retryRef.current = setTimeout(() => { if (!dataRef.current) fetchData(); }, 8500);
    const interval = setInterval(fetchData, 30 * 60 * 1000);
    return () => { clearTimeout(startDelay); clearInterval(interval); clearTimeout(retryRef.current); };
  }, [fetchData, enabled]);

  return { data, loading, refresh: fetchData };
}
