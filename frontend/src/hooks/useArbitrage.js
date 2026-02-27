import { useState, useEffect, useCallback } from 'react';
import { API_BASE } from '../services/apiBase';

export function useArbitrage(enabled = false) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/arbitrage`);
      const json = await res.json();
      if (json.success) setData(json.data);
    } catch (err) {
      console.error('[useArbitrage]', err);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    fetchData();
    if (!enabled) return;
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchData, enabled]);

  return { data, loading, refresh: fetchData };
}
