export type CorridorId =
  | 'pashan-fc-road'
  | 'hinjawadi-balewadi'
  | 'viman-nagar-kp';

export type SafeHavenCategory =
  | 'pharmacy'
  | 'metro'
  | 'eatery'
  | 'washroom';

export type HazardSeverity = 'low' | 'medium' | 'high';

export interface SafeHaven {
  id: string;
  name: string;
  category: SafeHavenCategory;
  categoryLabel: string;
  lat: number;
  lng: number;
  address: string;
  hours: string;
  verifiedAmenities: string[];
  distanceHint: string;
}

export interface StreetHazard {
  id: string;
  hazardType: string;
  location: string;
  severity: HazardSeverity;
  sanitizedSummary: string;
  lat: number;
  lng: number;
  reportedAt: string;
  isLiveUserReport?: boolean;
  languageHint?: string;
}

export interface CommunityPresenceDot {
  id: string;
  zoneLabel: string;
  /** Grid-jittered center (~250m privacy cell), never exact user coordinates */
  lat: number;
  lng: number;
  activeAgo: string;
  verifiedBadge: string;
}

export interface CorridorData {
  id: CorridorId;
  label: string;
  shortLabel: string;
  center: [number, number];
  zoom: number;
  distanceSafeKm: string;
  distanceFastestKm: string;
  etaSafeMins: number;
  etaFastestMins: number;
  fastestRouteCoords: [number, number][];
  safeRouteCoords: [number, number][];
  unlitStretchNote: string;
  safeHavens: SafeHaven[];
  initialHazards: StreetHazard[];
  communityDots: CommunityPresenceDot[];
  defaultSosCoords: { lat: number; lng: number; landmark: string };
}

export interface RouteSafetyAnalysis {
  corridorId: CorridorId;
  source: 'gemini-4-hydrogen' | 'gemini-3.8-flash' | 'cached-offline';
  headline: string;
  whySafer: string;
  lightingAndCrowd: string;
  nearbySafeHavensSummary: string[];
  safetyScoreSafe: number;
  safetyScoreFastest: number;
  extraMinutes: number;
  generatedAt: string;
}

export interface SanitizedHazardResponse {
  hazardType: string;
  location: string;
  severity: HazardSeverity;
  sanitizedSummary: string;
  source: 'gemini-4-hydrogen' | 'gemini-3.8-flash' | 'offline-sanitizer';
  piiStripped: boolean;
}
