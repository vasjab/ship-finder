import { useState } from 'react';
import type { AppSettings } from '../types/vessel';
import { DEFAULT_SETTINGS } from '../types/vessel';

interface Props {
  settings: AppSettings;
  onSettingsChange: (settings: AppSettings) => void;
  onClose: () => void;
}

export function Settings({ settings, onSettingsChange, onClose }: Props) {
  const [draft, setDraft] = useState<AppSettings>({ ...settings });

  const handleSave = () => {
    onSettingsChange(draft);
    onClose();
  };

  const handleReset = () => {
    setDraft({ ...DEFAULT_SETTINGS });
  };

  return (
    <div className="settings-modal-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="settings-header">
          <h2>Settings</h2>
          <button className="btn-icon" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="settings-body">
          <div className="setting-group">
            <h3>API Configuration</h3>
            <label className="setting-field">
              <span>MarineTraffic API Key</span>
              <input
                type="password"
                value={draft.apiKey}
                onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
                placeholder="Enter your API key..."
              />
            </label>
            <label className="setting-field setting-checkbox">
              <input
                type="checkbox"
                checked={draft.useMockData}
                onChange={(e) =>
                  setDraft({ ...draft, useMockData: e.target.checked })
                }
              />
              <span>Use mock data (for testing without API key)</span>
            </label>
          </div>

          <div className="setting-group">
            <h3>Detection</h3>
            <label className="setting-field">
              <span>
                Detection interval: {(draft.detectionInterval / 1000).toFixed(1)}s
              </span>
              <input
                type="range"
                min={500}
                max={5000}
                step={250}
                value={draft.detectionInterval}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    detectionInterval: parseInt(e.target.value),
                  })
                }
              />
            </label>
            <label className="setting-field">
              <span>
                Confidence threshold: {(draft.confidenceThreshold * 100).toFixed(0)}%
              </span>
              <input
                type="range"
                min={0.1}
                max={0.95}
                step={0.05}
                value={draft.confidenceThreshold}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    confidenceThreshold: parseFloat(e.target.value),
                  })
                }
              />
            </label>
          </div>

          <div className="setting-group">
            <h3>Geofence</h3>
            <label className="setting-field">
              <span>Search radius: {draft.geofenceRadiusKm} km</span>
              <input
                type="range"
                min={1}
                max={50}
                step={1}
                value={draft.geofenceRadiusKm}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    geofenceRadiusKm: parseInt(e.target.value),
                  })
                }
              />
            </label>
          </div>

          <div className="setting-group">
            <h3>Notifications</h3>
            <label className="setting-field setting-checkbox">
              <input
                type="checkbox"
                checked={draft.notificationsEnabled}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    notificationsEnabled: e.target.checked,
                  })
                }
              />
              <span>Enable pop-up notifications</span>
            </label>
            <label className="setting-field">
              <span>Interest threshold: {draft.interestThreshold}</span>
              <input
                type="range"
                min={0}
                max={60}
                step={5}
                value={draft.interestThreshold}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    interestThreshold: parseInt(e.target.value),
                  })
                }
              />
            </label>
          </div>
        </div>

        <div className="settings-footer">
          <button className="btn btn-secondary" onClick={handleReset}>
            Reset Defaults
          </button>
          <div className="settings-footer-right">
            <button className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSave}>
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
