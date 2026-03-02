/**
 * useIranConflictData — fetches live Iran conflict data from backend
 *
 * Provides:
 *   - events: GDELT conflict events for Iran/Middle East region
 *   - hotspots: live satellite thermal anomaly data (NASA FIRMS) for Iran
 *   - news: latest Iran war news articles
 *   - status: dynamic conflict status (timeline updates from live sources)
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
        setEvents(combinedRes.value.data.events || null);
        setNews(combinedRes.value.data.news || []);
        setStatus(combinedRes.value.data.status || null);
        setLastUpdated(combinedRes.value.data.fetchedAt || new Date().toISOString());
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
    loading,
    error,
    lastUpdated,
    refetch: fetchData,
  };
}
