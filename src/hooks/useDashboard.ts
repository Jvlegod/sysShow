import { useCallback, useEffect, useRef, useState } from 'react';
import { loadDashboard } from '../api/client';
import type { DashboardData } from '../types/sysDetector';
import { emptyDashboard } from '../utils/transformers';

const DEFAULT_REFRESH_INTERVAL_MS = 3000;
const MIN_REFRESH_INTERVAL_MS = 1000;

function getRefreshInterval() {
  const value = Number(import.meta.env.VITE_SYSDETECTOR_REFRESH_MS ?? DEFAULT_REFRESH_INTERVAL_MS);
  if (!Number.isFinite(value)) return DEFAULT_REFRESH_INTERVAL_MS;
  return Math.max(value, MIN_REFRESH_INTERVAL_MS);
}

export function useDashboard() {
  const [data, setData] = useState<DashboardData>(emptyDashboard);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('Never');
  const mountedRef = useRef(true);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const nextData = await loadDashboard();
      if (!mountedRef.current) return;
      setData(nextData);
      setLastUpdated(new Date().toLocaleTimeString());
      setError(null);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(err instanceof Error ? err.message : 'Failed to load sysDetector API');
    } finally {
      if (!mountedRef.current) return;
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    refresh();
    const interval = window.setInterval(refresh, getRefreshInterval());

    return () => {
      mountedRef.current = false;
      window.clearInterval(interval);
    };
  }, [refresh]);

  return { data, loading, refreshing, error, lastUpdated, refresh, refreshIntervalMs: getRefreshInterval() };
}
