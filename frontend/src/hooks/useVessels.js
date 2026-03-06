import { useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../services/api.js';

export function useVessels(enabled = false, vesselType = 'all') {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    try {
      const res = await apiFetch(`/api/vessels?type=${encodeURIComponent(vesselType)}`);
      const json = await res.json();
      if (json.success) setData(json.data);
    } catch (err) {
      console.error('[useVessels]', err);
    } finally {
      setLoading(false);
    }
  }, [enabled, vesselType]);

  useEffect(() => {
    fetchData();
    if (!enabled) return;
    // Poll every 30 seconds for near-real-time updates
    const interval = setInterval(fetchData, 30 * 1000);
    return () => clearInterval(interval);
  }, [fetchData, enabled]);

  return { data, loading, refresh: fetchData };
}
