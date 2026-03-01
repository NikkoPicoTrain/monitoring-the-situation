/**
 * useConflictData — fetches live Russia-Ukraine war data from backend
 *
 * Provides:
 *   - losses: latest Russian equipment/personnel losses (daily UA MOD report)
 *   - news: latest war-related news articles
 *   - frontline: live frontline polygons, unit positions, attack directions from DeepStateMap
 *   - hotspots: live satellite thermal anomaly data from NASA FIRMS (fires, explosions)
 *   - uaTroops: dynamic Ukrainian troop positions (from backend JSON file)
 *   - loading / error states
 *   - lastUpdated timestamp
 *
 * Falls back gracefully to null values if the backend is unreachable,
 * so the static data in conflictData.js remains the baseline.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';

const REFRESH_INTERVAL = 10 * 60 * 1000; // 10 minutes

export default function useConflictData(enabled = true) {
  const [losses, setLosses] = useState(null);
  const [news, setNews] = useState([]);
  const [frontline, setFrontline] = useState(null);
  const [hotspots, setHotspots] = useState(null);
  const [uaTroops, setUaTroops] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const intervalRef = useRef(null);

  const fetchData = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError(null);

    try {
      // Fetch losses/news, frontline, satellite hotspots, and UA troop positions in parallel
      const [liveRes, frontlineRes, hotspotsRes, uaTroopsRes] = await Promise.allSettled([
        api.getConflictLive(),
        api.getConflictFrontline(),
        api.getConflictHotspots(),
        api.getConflictUATroops(),
      ]);

      if (liveRes.status === 'fulfilled' && liveRes.value?.success) {
        setLosses(liveRes.value.data.losses || null);
        setNews(liveRes.value.data.news || []);
        setLastUpdated(liveRes.value.data.fetchedAt || new Date().toISOString());
      }

      if (frontlineRes.status === 'fulfilled' && frontlineRes.value?.success) {
        setFrontline(frontlineRes.value.data);
      }

      if (hotspotsRes.status === 'fulfilled' && hotspotsRes.value?.success) {
        setHotspots(hotspotsRes.value.data);
      }

      if (uaTroopsRes.status === 'fulfilled' && uaTroopsRes.value?.success) {
        setUaTroops(uaTroopsRes.value.data);
      }
    } catch (err) {
      console.warn('[useConflictData] Failed to fetch live data:', err.message);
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
    losses,
    news,
    frontline,
    hotspots,
    uaTroops,
    loading,
    error,
    lastUpdated,
    refetch: fetchData,
  };
}
