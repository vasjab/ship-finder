import { useState, useEffect, useCallback } from 'react';
import type { AppSettings } from './types/vessel';
import { DEFAULT_SETTINGS } from './types/vessel';
import { useCamera } from './hooks/useCamera';
import { useBoatDetection } from './hooks/useBoatDetection';
import { useGeolocation, getBoundingBox } from './hooks/useGeolocation';
import { useMarineTraffic } from './hooks/useMarineTraffic';
import { CameraFeed } from './components/CameraFeed';
import { ShipInfo } from './components/ShipInfo';
import { ShipNotification } from './components/ShipNotification';
import { StatusBar } from './components/StatusBar';
import { Settings } from './components/Settings';
import './App.css';

const SETTINGS_KEY = 'ship-finder-settings';

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function saveSettings(settings: AppSettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function App() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [showSettings, setShowSettings] = useState(false);

  // Request browser notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Camera
  const { videoRef, isActive: cameraActive, error: cameraError, startCamera, stopCamera } = useCamera();

  // Boat detection via TF.js
  const {
    detections,
    boatDetected,
    modelLoading,
    modelLoaded,
    modelError,
  } = useBoatDetection(
    videoRef,
    cameraActive,
    settings.detectionInterval,
    settings.confidenceThreshold
  );

  // Geolocation
  const { latitude, longitude, error: locationError } = useGeolocation();

  // Build bounding box from location
  const bbox =
    latitude && longitude
      ? getBoundingBox(latitude, longitude, settings.geofenceRadiusKm)
      : null;

  // MarineTraffic vessel data
  const {
    vessels,
    loading: vesselsLoading,
    lastFetch,
    pollVessels,
  } = useMarineTraffic(bbox, settings, boatDetected);

  const handleSettingsChange = useCallback((newSettings: AppSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">
          <span className="app-icon">🚢</span> Ship Finder
        </h1>
        <div className="header-actions">
          <button
            className="btn btn-ghost"
            onClick={pollVessels}
            title="Refresh vessels"
          >
            ↻
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => setShowSettings(true)}
            title="Settings"
          >
            ⚙
          </button>
        </div>
      </header>

      <StatusBar
        cameraActive={cameraActive}
        cameraError={cameraError}
        locationLat={latitude}
        locationLon={longitude}
        locationError={locationError}
        modelLoaded={modelLoaded}
        modelLoading={modelLoading}
        modelError={modelError}
        vesselCount={vessels.length}
        boatDetected={boatDetected}
        useMockData={settings.useMockData}
      />

      <main className="app-main">
        <div className="main-camera">
          <CameraFeed
            videoRef={videoRef}
            detections={detections}
            isActive={cameraActive}
            modelLoading={modelLoading}
            modelLoaded={modelLoaded}
            onStart={startCamera}
            onStop={stopCamera}
          />
        </div>

        <div className="main-sidebar">
          <ShipInfo
            vessels={vessels}
            loading={vesselsLoading}
            lastFetch={lastFetch}
          />
        </div>
      </main>

      <ShipNotification
        vessels={vessels}
        interestThreshold={settings.interestThreshold}
        enabled={settings.notificationsEnabled}
      />

      {showSettings && (
        <Settings
          settings={settings}
          onSettingsChange={handleSettingsChange}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}

export default App;
