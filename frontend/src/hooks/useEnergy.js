import { useState, useEffect, useCallback, useRef } from 'react';
import { apiFetch } from '../services/api.js';

export function useEnergy(enabled = false) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const dataRef = useRef(null);

  const fetchData = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    try {
      const res = await apiFetch('/api/energy');
      const json = await res.json();
      if (json.success && json.data) { setData(json.data); dataRef.current = json.data; }
    } catch (err) {
      console.error('[useEnergy]', err);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    fetchData();
    // Auto-retry with increasing delays if initial load returned no data
    const retries = [10000, 30000, 60000];
    const timers = retries.map((delay) =>
      setTimeout(() => { if (!dataRef.current) fetchData(); }, delay)
    );
    const interval = setInterval(fetchData, 30 * 60 * 1000);
    return () => { clearInterval(interval); timers.forEach(clearTimeout); };
  }, [fetchData, enabled]);

  return { data, loading, refresh: fetchData };
}
