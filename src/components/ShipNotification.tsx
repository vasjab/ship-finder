import { useEffect, useState, useCallback } from 'react';
import type { Vessel, InterestScore } from '../types/vessel';
import { scoreVessel } from '../services/interestingDetector';

interface Notification {
  id: string;
  vessel: Vessel;
  interest: InterestScore;
  timestamp: number;
}

interface Props {
  vessels: Vessel[];
  interestThreshold: number;
  enabled: boolean;
}

export function ShipNotification({ vessels, interestThreshold, enabled }: Props) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notifiedMmsis, setNotifiedMmsis] = useState<Set<string>>(new Set());

  // Check for interesting vessels
  useEffect(() => {
    if (!enabled) return;

    vessels.forEach((vessel) => {
      if (notifiedMmsis.has(vessel.mmsi)) return;

      const interest = scoreVessel(vessel);
      if (interest.score >= interestThreshold) {
        const notification: Notification = {
          id: `${vessel.mmsi}-${Date.now()}`,
          vessel,
          interest,
          timestamp: Date.now(),
        };

        setNotifications((prev) => [notification, ...prev]);
        setNotifiedMmsis((prev) => new Set(prev).add(vessel.mmsi));

        // Also try browser notification
        if (Notification.permission === 'granted') {
          new window.Notification(`Ship Spotted: ${vessel.shipName}`, {
            body: interest.reasons.join(', '),
            icon: '/vite.svg',
          });
        }
      }
    });
  }, [vessels, interestThreshold, enabled, notifiedMmsis]);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    setNotifications([]);
  }, []);

  if (notifications.length === 0) return null;

  return (
    <div className="notifications-container">
      {notifications.length > 1 && (
        <button className="dismiss-all-btn" onClick={dismissAll}>
          Dismiss all
        </button>
      )}
      {notifications.map((notif) => (
        <div
          key={notif.id}
          className={`notification notification-${notif.interest.level}`}
        >
          <button
            className="notification-close"
            onClick={() => dismissNotification(notif.id)}
          >
            ×
          </button>
          <div className="notification-header">
            <span className="notification-icon">
              {notif.interest.level === 'very_interesting' ? '🚨' : '⚓'}
            </span>
            <h3>{notif.vessel.shipName}</h3>
          </div>
          <p className="notification-type">{notif.vessel.typeName}</p>
          <div className="notification-reasons">
            {notif.interest.reasons
              .filter((r) => !r.startsWith('Regular') && !r.startsWith('Very frequent'))
              .map((reason, i) => (
                <span key={i} className="reason-tag">
                  {reason}
                </span>
              ))}
          </div>
          <div className="notification-details">
            <span>{notif.vessel.speed.toFixed(1)} kn</span>
            <span>{notif.vessel.length}m</span>
            {notif.vessel.flag && <span>Flag: {notif.vessel.flag}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
