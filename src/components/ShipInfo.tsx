import type { Vessel, InterestScore } from '../types/vessel';
import { scoreVessel } from '../services/interestingDetector';

interface Props {
  vessels: Vessel[];
  loading: boolean;
  lastFetch: number | null;
}

function getInterestBadge(interest: InterestScore) {
  switch (interest.level) {
    case 'very_interesting':
      return { className: 'badge-very-interesting', label: 'NOTABLE' };
    case 'interesting':
      return { className: 'badge-interesting', label: 'Interesting' };
    case 'normal':
      return { className: 'badge-normal', label: 'Normal' };
    case 'boring':
      return { className: 'badge-boring', label: 'Regular' };
  }
}

function getFlagEmoji(countryCode: string): string {
  if (!countryCode || countryCode.length !== 2) return '🏳️';
  const offset = 127397;
  return String.fromCodePoint(
    ...countryCode
      .toUpperCase()
      .split('')
      .map((c) => c.charCodeAt(0) + offset)
  );
}

function VesselCard({ vessel }: { vessel: Vessel }) {
  const interest = scoreVessel(vessel);
  const badge = getInterestBadge(interest);

  return (
    <div className={`vessel-card ${interest.level}`}>
      <div className="vessel-header">
        <h3 className="vessel-name">
          {getFlagEmoji(vessel.flag)} {vessel.shipName}
        </h3>
        <span className={`badge ${badge.className}`}>{badge.label}</span>
      </div>

      <div className="vessel-details">
        <div className="detail-row">
          <span className="detail-label">Type</span>
          <span className="detail-value">{vessel.typeName}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Speed</span>
          <span className="detail-value">{vessel.speed.toFixed(1)} knots</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Size</span>
          <span className="detail-value">
            {vessel.length}m × {vessel.width}m
          </span>
        </div>
        {vessel.yearBuilt > 0 && (
          <div className="detail-row">
            <span className="detail-label">Built</span>
            <span className="detail-value">{vessel.yearBuilt}</span>
          </div>
        )}
        {vessel.destination && (
          <div className="detail-row">
            <span className="detail-label">Dest.</span>
            <span className="detail-value">{vessel.destination}</span>
          </div>
        )}
        <div className="detail-row">
          <span className="detail-label">MMSI</span>
          <span className="detail-value detail-mono">{vessel.mmsi}</span>
        </div>
      </div>

      {interest.reasons.length > 0 && (
        <div className="vessel-reasons">
          {interest.reasons.map((reason, i) => (
            <span key={i} className="reason-tag">
              {reason}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function ShipInfo({ vessels, loading, lastFetch }: Props) {
  // Sort by interest score descending
  const sorted = [...vessels].sort((a, b) => {
    return scoreVessel(b).score - scoreVessel(a).score;
  });

  return (
    <div className="ship-info-panel">
      <div className="panel-header">
        <h2>Nearby Vessels</h2>
        <div className="panel-meta">
          {loading && <span className="spinner-small" />}
          <span className="vessel-count">{vessels.length} vessel{vessels.length !== 1 ? 's' : ''}</span>
          {lastFetch && (
            <span className="last-update">
              Updated {new Date(lastFetch).toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      <div className="vessel-list">
        {sorted.length === 0 && !loading && (
          <div className="empty-state">
            <p>No vessels detected nearby.</p>
            <p className="empty-hint">
              Point camera at a waterway or wait for ships to pass.
            </p>
          </div>
        )}
        {sorted.map((vessel) => (
          <VesselCard key={vessel.mmsi} vessel={vessel} />
        ))}
      </div>
    </div>
  );
}
