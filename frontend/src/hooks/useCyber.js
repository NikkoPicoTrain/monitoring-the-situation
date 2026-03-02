import { useState, useEffect, useCallback, useRef } from 'react';

export function useCyber(enabled = false) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const retryRef = useRef(null);
  const dataRef = useRef(null);

  const fetchData = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    try {
      const res = await fetch('/api/cyber');
      const json = await res.json();
      if (json.success) {
        setData(json.data);
        dataRef.current = json.data;
      }
    } catch (err) {
      console.error('[useCyber]', err);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    fetchData();
    if (!enabled) return;
    // Auto-retry after 5s if initial load returns no data
    retryRef.current = setTimeout(() => {
      if (!dataRef.current) fetchData();
    }, 5000);
    const interval = setInterval(fetchData, 10 * 60 * 1000);
    return () => { clearInterval(interval); clearTimeout(retryRef.current); };
  }, [fetchData, enabled]);

  return { data, loading, refresh: fetchData };
}
