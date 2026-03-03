/**
 * useIranConflictData — fetches live Iran conflict data from backend
 *
 * Provides:
 *   - events: GDELT conflict events for Iran/Middle East region
 *   - hotspots: live satellite thermal anomaly data (NASA FIRMS) for Iran
 *   - news: latest Iran war news articles
 *   - status: dynamic conflict status (timeline updates from live sources)
 *   - emerging: emerging news watches (military buildup, naval tensions, internal crisis)
 *   - shipping: Strait of Hormuz & Red Sea disruption data
 *   - sanctions: Iran sanctions news
 *   - oilPrices: Brent, WTI, natural gas prices
 *   - loading / error states
 *   - lastUpdated timestamp
 *
 * Falls back gracefully to null values if the backend is unreachable,
 * so the static data in iranIsraelData.js remains the baseline.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';

const REFRESH_INTERVAL = 10 * 60 * 1000; // 10 minutes

export default function useIranConflictData(enabled = true) {
  const [events, setEvents] = useState(null);
  const [hotspots, setHotspots] = useState(null);
  const [news, setNews] = useState([]);
  const [status, setStatus] = useState(null);
  const [emerging, setEmerging] = useState(null);
  const [shipping, setShipping] = useState(null);
  const [sanctions, setSanctions] = useState(null);
  const [oilPrices, setOilPrices] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const intervalRef = useRef(null);

  const fetchData = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError(null);

    try {
      const [combinedRes, hotspotsRes] = await Promise.allSettled([
        api.getIranConflictLive(),
        api.getIranConflictHotspots(),
      ]);

      if (combinedRes.status === 'fulfilled' && combinedRes.value?.success) {
        const d = combinedRes.value.data;
        setEvents(d.events || null);
        setNews(d.news || []);
        setStatus(d.status || null);
        setEmerging(d.emerging || null);
        setShipping(d.shipping || null);
        setSanctions(d.sanctions || null);
        setOilPrices(d.oilPrices || null);
        setLastUpdated(d.fetchedAt || new Date().toISOString());
      }

      if (hotspotsRes.status === 'fulfilled' && hotspotsRes.value?.success) {
        setHotspots(hotspotsRes.value.data);
      }
    } catch (err) {
      console.warn('[useIranConflictData] Failed to fetch live data:', err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;

    // Initial fetch
    fetchData();

    // Periodic refresh
    intervalRef.current = setInterval(fetchData, REFRESH_INTERVAL);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [enabled, fetchData]);

  return {
    events,
    hotspots,
    news,
    status,
    emerging,
    shipping,
    sanctions,
    oilPrices,
    loading,
    error,
    lastUpdated,
    refetch: fetchData,
  };
}
