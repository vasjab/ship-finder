import type { Vessel, InterestScore, VesselSighting } from '../types/vessel';

const SIGHTING_STORAGE_KEY = 'ship-finder-sightings';

export function loadSightings(): Record<string, VesselSighting> {
  try {
    const raw = localStorage.getItem(SIGHTING_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveSightings(sightings: Record<string, VesselSighting>): void {
  localStorage.setItem(SIGHTING_STORAGE_KEY, JSON.stringify(sightings));
}

export function recordSighting(vessel: Vessel): VesselSighting {
  const sightings = loadSightings();
  const existing = sightings[vessel.mmsi];
  const now = Date.now();

  if (existing) {
    existing.lastSeen = now;
    existing.timesSpotted += 1;
    existing.vessel = vessel;
    sightings[vessel.mmsi] = existing;
  } else {
    sightings[vessel.mmsi] = {
      vessel,
      firstSeen: now,
      lastSeen: now,
      timesSpotted: 1,
    };
  }

  saveSightings(sightings);
  return sightings[vessel.mmsi];
}

export function scoreVessel(vessel: Vessel): InterestScore {
  let score = 0;
  const reasons: string[] = [];
  const sightings = loadSightings();
  const sighting = sightings[vessel.mmsi];
  const timesSpotted = sighting?.timesSpotted ?? 0;

  // Military / naval vessel
  if (vessel.shipType === 35 || vessel.typeName.toLowerCase().includes('military')) {
    score += 50;
    reasons.push('Military/naval vessel');
  }

  // Very old vessel
  if (vessel.yearBuilt > 0 && vessel.yearBuilt < 1970) {
    score += 40;
    reasons.push(`Historic vessel (built ${vessel.yearBuilt})`);
  } else if (vessel.yearBuilt > 0 && vessel.yearBuilt < 1990) {
    score += 15;
    reasons.push(`Older vessel (built ${vessel.yearBuilt})`);
  }

  // Very large vessel
  if (vessel.length > 300) {
    score += 35;
    reasons.push(`Very large vessel (${vessel.length}m)`);
  } else if (vessel.length > 200) {
    score += 20;
    reasons.push(`Large vessel (${vessel.length}m)`);
  }

  // Very fast
  if (vessel.speed > 30) {
    score += 30;
    reasons.push(`Very fast (${vessel.speed.toFixed(1)} knots)`);
  } else if (vessel.speed > 25) {
    score += 20;
    reasons.push(`Fast vessel (${vessel.speed.toFixed(1)} knots)`);
  }

  // Unusual vessel types
  const unusualTypes = [36, 37, 51, 52, 53, 54, 55];
  if (unusualTypes.includes(vessel.shipType)) {
    score += 20;
    reasons.push(`Unusual type: ${vessel.typeName}`);
  }

  // High speed craft
  if (vessel.shipType >= 40 && vessel.shipType <= 49) {
    score += 15;
    reasons.push('High speed craft');
  }

  // Research vessel
  if (vessel.typeName.toLowerCase().includes('research')) {
    score += 25;
    reasons.push('Research vessel');
  }

  // First time seeing this vessel
  if (timesSpotted <= 1) {
    score += 10;
    reasons.push('First sighting');
  }

  // Penalty for regular passenger ferries
  if ((vessel.shipType >= 60 && vessel.shipType <= 69) && timesSpotted > 3) {
    score -= 50;
    reasons.push(`Regular ferry (seen ${timesSpotted} times)`);
  }

  // Penalty for frequently seen vessels
  if (timesSpotted > 10) {
    score -= 30;
    reasons.push(`Very frequent visitor (seen ${timesSpotted} times)`);
  } else if (timesSpotted > 5) {
    score -= 15;
    reasons.push(`Regular visitor (seen ${timesSpotted} times)`);
  }

  let level: InterestScore['level'];
  if (score >= 40) level = 'very_interesting';
  else if (score >= 20) level = 'interesting';
  else if (score >= 0) level = 'normal';
  else level = 'boring';

  return { score, reasons, level };
}
