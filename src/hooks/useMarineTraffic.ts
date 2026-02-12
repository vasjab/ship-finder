import { useState, useCallback, useRef, useEffect } from 'react';
import type { Vessel, BoundingBox, AppSettings } from '../types/vessel';
import { fetchVessels } from '../services/marineTrafficApi';
import { recordSighting } from '../services/interestingDetector';

export function useMarineTraffic(
  bbox: BoundingBox | null,
  settings: AppSettings,
  boatDetected: boolean
) {
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFetch, setLastFetch] = useState<number | null>(null);
  const fetchingRef = useRef(false);
  const cooldownRef = useRef<number>(0);

  const pollVessels = useCallback(async () => {
    if (!bbox || fetchingRef.current) return;

    // Cooldown: don't fetch more than once every 30 seconds
    const now = Date.now();
    if (now - cooldownRef.current < 30000) return;

    fetchingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      const result = await fetchVessels(bbox, settings.apiKey, settings.useMockData);
      setVessels(result);
      setLastFetch(now);
      cooldownRef.current = now;

      // Record sightings for all vessels
      result.forEach((v) => recordSighting(v));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch vessels';
      setError(msg);
    } finally {
      fetchingRef.current = false;
      setLoading(false);
    }
  }, [bbox, settings.apiKey, settings.useMockData]);

  // Poll when a boat is detected in camera
  useEffect(() => {
    if (boatDetected) {
      pollVessels();
    }
  }, [boatDetected, pollVessels]);

  // Also poll periodically in mock mode for demo purposes
  useEffect(() => {
    if (settings.useMockData && bbox) {
      pollVessels();
      const timer = setInterval(pollVessels, 60000);
      return () => clearInterval(timer);
    }
  }, [settings.useMockData, bbox, pollVessels]);

  return {
    vessels,
    loading,
    error,
    lastFetch,
    pollVessels,
  };
}
