import { useState, useEffect, useCallback } from 'react';
import type { BoundingBox } from '../types/vessel';

interface GeolocationState {
  latitude: number | null;
  longitude: number | null;
  error: string | null;
  loading: boolean;
}

// Convert km to degrees (approximate)
function kmToDegrees(km: number): number {
  return km / 111.32;
}

export function getBoundingBox(
  lat: number,
  lon: number,
  radiusKm: number
): BoundingBox {
  const delta = kmToDegrees(radiusKm);
  return {
    minLat: lat - delta,
    maxLat: lat + delta,
    minLon: lon - delta,
    maxLon: lon + delta,
  };
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    latitude: null,
    longitude: null,
    error: null,
    loading: true,
  });

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setState((prev) => ({
        ...prev,
        error: 'Geolocation not supported',
        loading: false,
      }));
      return;
    }

    setState((prev) => ({ ...prev, loading: true }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          error: null,
          loading: false,
        });
      },
      (error) => {
        setState({
          latitude: null,
          longitude: null,
          error: error.message,
          loading: false,
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, []);

  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  return { ...state, requestLocation };
}
