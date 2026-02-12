export interface Vessel {
  mmsi: string;
  imo: string;
  shipName: string;
  shipType: number;
  typeName: string;
  latitude: number;
  longitude: number;
  speed: number;
  heading: number;
  course: number;
  flag: string;
  length: number;
  width: number;
  yearBuilt: number;
  destination: string;
  status: string;
  draught: number;
  timestamp: string;
}

export interface VesselSighting {
  vessel: Vessel;
  firstSeen: number;
  lastSeen: number;
  timesSpotted: number;
}

export interface InterestScore {
  score: number;
  reasons: string[];
  level: 'boring' | 'normal' | 'interesting' | 'very_interesting';
}

export interface BoundingBox {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
}

export interface DetectionResult {
  class: string;
  score: number;
  bbox: [number, number, number, number]; // [x, y, width, height]
}

export interface AppSettings {
  apiKey: string;
  useMockData: boolean;
  geofenceRadiusKm: number;
  detectionInterval: number; // ms between detection frames
  confidenceThreshold: number;
  interestThreshold: number;
  notificationsEnabled: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  apiKey: '',
  useMockData: true,
  geofenceRadiusKm: 5,
  detectionInterval: 2000,
  confidenceThreshold: 0.5,
  interestThreshold: 20,
  notificationsEnabled: true,
};
