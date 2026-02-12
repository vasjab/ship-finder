import type { Vessel, BoundingBox } from '../types/vessel';
import { getMockVessels } from './mockData';

const PROXY_BASE = 'http://localhost:3001';

interface MarineTrafficVessel {
  MMSI: string;
  IMO: string;
  SHIPNAME: string;
  SHIP_ID: string;
  LAT: string;
  LON: string;
  SPEED: string;
  HEADING: string;
  COURSE: string;
  STATUS: string;
  SHIPTYPE: string;
  TYPE_NAME: string;
  FLAG: string;
  LENGTH: string;
  WIDTH: string;
  YEAR_BUILT: string;
  DESTINATION: string;
  DRAUGHT: string;
  TIMESTAMP: string;
}

function parseVessel(raw: MarineTrafficVessel): Vessel {
  return {
    mmsi: raw.MMSI || '',
    imo: raw.IMO || '',
    shipName: raw.SHIPNAME || 'Unknown',
    shipType: parseInt(raw.SHIPTYPE) || 0,
    typeName: raw.TYPE_NAME || 'Unknown',
    latitude: parseFloat(raw.LAT) || 0,
    longitude: parseFloat(raw.LON) || 0,
    speed: parseFloat(raw.SPEED) / 10 || 0, // MarineTraffic returns speed in 1/10 knot
    heading: parseInt(raw.HEADING) || 0,
    course: parseFloat(raw.COURSE) || 0,
    flag: raw.FLAG || '',
    length: parseInt(raw.LENGTH) || 0,
    width: parseInt(raw.WIDTH) || 0,
    yearBuilt: parseInt(raw.YEAR_BUILT) || 0,
    destination: raw.DESTINATION || '',
    status: raw.STATUS || '',
    draught: parseFloat(raw.DRAUGHT) || 0,
    timestamp: raw.TIMESTAMP || new Date().toISOString(),
  };
}

export async function fetchVesselsInArea(
  bbox: BoundingBox,
  apiKey: string
): Promise<Vessel[]> {
  const params = new URLSearchParams({
    api_key: apiKey,
    min_lat: bbox.minLat.toString(),
    max_lat: bbox.maxLat.toString(),
    min_lon: bbox.minLon.toString(),
    max_lon: bbox.maxLon.toString(),
  });

  const response = await fetch(`${PROXY_BASE}/api/vessels?${params}`);
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const data = await response.json();

  if (Array.isArray(data)) {
    return data.map(parseVessel);
  }

  return [];
}

export async function fetchVessels(
  bbox: BoundingBox,
  apiKey: string,
  useMock: boolean
): Promise<Vessel[]> {
  if (useMock || !apiKey) {
    const centerLat = (bbox.minLat + bbox.maxLat) / 2;
    const centerLon = (bbox.minLon + bbox.maxLon) / 2;
    return getMockVessels(centerLat, centerLon);
  }

  return fetchVesselsInArea(bbox, apiKey);
}
