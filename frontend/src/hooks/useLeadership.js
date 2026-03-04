import { useState, useEffect, useCallback, useRef } from 'react';
import { apiFetch } from '../services/api.js';

export function useLeadership(enabled = false) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const retryRef = useRef(null);
  const dataRef = useRef(null);

  const fetchData = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    try {
      const res = await apiFetch('/api/leadership');
      const json = await res.json();
      if (json.success && json.data) { setData(json.data); dataRef.current = json.data; }
    } catch (err) {
      console.error('[useLeadership]', err);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    fetchData();
    // Auto-retry with increasing delays if initial load returned no data
    const retries = [8000, 20000, 45000];
    const timers = retries.map((delay) =>
      setTimeout(() => { if (!dataRef.current) fetchData(); }, delay)
    );
    const interval = setInterval(fetchData, 60 * 60 * 1000);
    return () => { clearInterval(interval); timers.forEach(clearTimeout); };
  }, [fetchData, enabled]);

  return { data, loading, refresh: fetchData };
}
