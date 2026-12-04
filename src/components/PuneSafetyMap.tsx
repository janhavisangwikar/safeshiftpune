'use client';

import { useEffect, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Circle,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet';
import type {
  CorridorData,
  SafeHavenCategory,
  StreetHazard,
} from '@/types/safety';

interface PuneSafetyMapProps {
  corridor: CorridorData;
  hazards: StreetHazard[];
  showFastestRoute: boolean;
  showCommunityDots: boolean;
  focusCoords: [number, number] | null;
}

const HAVEN_ICON_META: Record<
  SafeHavenCategory,
  { symbol: string; shortTag: string }
> = {
  pharmacy: { symbol: '✚', shortTag: '24/7 Rx' },
  metro: { symbol: 'M', shortTag: 'Metro' },
  eatery: { symbol: '☕', shortTag: '24/7 Cafe' },
  washroom: { symbol: '♀', shortTag: 'Pad/WC' },
};

function createSafeHavenIcon(category: SafeHavenCategory): L.DivIcon {
  const meta = HAVEN_ICON_META[category];
  return L.divIcon({
    className: 'safeshift-haven-marker',
    html: `
      <div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:#064e3b;border:2px solid #34d399;color:#ecfdf5;font-weight:700;font-size:13px;box-shadow:0 0 14px rgba(16,185,129,0.6);">
        ${meta.symbol}
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -14],
  });
}

function createHazardIcon(isLive?: boolean): L.DivIcon {
  return L.divIcon({
    className: 'safeshift-hazard-marker',
    html: `
      <div style="position:relative;display:flex;align-items:center;justify-content:center;width:28px;height:28px;">
        ${
          isLive
            ? '<span class="safeshift-hazard-pulse" style="position:absolute;inset:-4px;border-radius:9999px;background:rgba(245,158,11,0.35);border:1.5px solid #fbbf24;"></span>'
            : ''
        }
        <div style="position:relative;display:flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:8px;background:#78350f;border:2px solid #fbbf24;color:#fef3c7;font-weight:800;font-size:13px;box-shadow:0 0 12px rgba(245,158,11,0.55);">
          !
        </div>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

function createPinkDotIcon(): L.DivIcon {
  return L.divIcon({
    className: 'safeshift-pink-dot',
    html: `
      <div style="position:relative;display:flex;align-items:center;justify-content:center;width:20px;height:20px;">
        <span class="safeshift-pink-pulse" style="position:absolute;inset:0;border-radius:9999px;background:rgba(244,114,182,0.4);"></span>
        <span style="position:relative;width:10px;height:10px;border-radius:9999px;background:#f472b6;border:2px solid #fdf2f8;box-shadow:0 0 10px rgba(244,114,182,0.85);"></span>
      </div>
    `,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    popupAnchor: [0, -10],
  });
}

function createEndpointIcon(label: string, color: string): L.DivIcon {
  return L.divIcon({
    className: 'safeshift-endpoint-marker',
    html: `
      <div style="padding:2px 7px;border-radius:9999px;background:#0f172a;border:1.5px solid ${color};color:#f8fafc;font-size:10px;font-weight:700;white-space:nowrap;box-shadow:0 4px 10px rgba(0,0,0,0.6);">
        ${label}
      </div>
    `,
    iconSize: [52, 22],
    iconAnchor: [26, 11],
  });
}

function MapViewportSync({
  corridor,
  focusCoords,
}: {
  corridor: CorridorData;
  focusCoords: [number, number] | null;
}) {
  const map = useMap();

  useEffect(() => {
    const allPoints = [
      ...corridor.safeRouteCoords,
      ...corridor.fastestRouteCoords,
    ];
    const bounds = L.latLngBounds(allPoints);
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14, animate: true });
  }, [corridor, map]);

  useEffect(() => {
    if (focusCoords) {
      map.flyTo(focusCoords, 15, { duration: 0.8 });
    }
  }, [focusCoords, map]);

  return null;
}

export default function PuneSafetyMap({
  corridor,
  hazards,
  showFastestRoute,
  showCommunityDots,
  focusCoords,
}: PuneSafetyMapProps) {
  const startCoord = corridor.safeRouteCoords[0];
  const endCoord =
    corridor.safeRouteCoords[corridor.safeRouteCoords.length - 1];

  const startIcon = useMemo(() => createEndpointIcon('START', '#34d399'), []);
  const endIcon = useMemo(() => createEndpointIcon('END', '#34d399'), []);
  const pinkDotIcon = useMemo(() => createPinkDotIcon(), []);

  return (
    <div className="relative h-[380px] w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl sm:h-[460px]">
      <MapContainer
        center={corridor.center}
        zoom={corridor.zoom}
        scrollWheelZoom={true}
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        <MapViewportSync corridor={corridor} focusCoords={focusCoords} />

        {/* Fastest Route (Unlit stretches) - Dashed Gray Polyline */}
        {showFastestRoute && (
          <Polyline
            positions={corridor.fastestRouteCoords}
            pathOptions={{
              color: '#94a3b8',
              weight: 4,
              opacity: 0.78,
              dashArray: '8, 9',
            }}
          >
            <Popup>
              <div className="text-xs leading-relaxed">
                <p className="font-bold text-slate-200">
                  Fastest Route ({corridor.distanceFastestKm} •{' '}
                  {corridor.etaFastestMins}m)
                </p>
                <p className="mt-1 text-amber-300">
                  ⚠ {corridor.unlitStretchNote}
                </p>
              </div>
            </Popup>
          </Polyline>
        )}

        {/* SafeShift Safe Route - Glowing Emerald Polyline */}
        <Polyline
          positions={corridor.safeRouteCoords}
          pathOptions={{
            color: '#10b981',
            weight: 13,
            opacity: 0.24,
            lineCap: 'round',
            lineJoin: 'round',
          }}
        />
        <Polyline
          positions={corridor.safeRouteCoords}
          pathOptions={{
            color: '#34d399',
            weight: 5,
            opacity: 0.96,
            lineCap: 'round',
            lineJoin: 'round',
          }}
        >
          <Popup>
            <div className="text-xs leading-relaxed">
              <p className="font-bold text-emerald-300">
                SafeShift Safe Route ({corridor.distanceSafeKm} •{' '}
                {corridor.etaSafeMins}m)
              </p>
              <p className="mt-1 text-slate-300">
                Well-lit arterial spine with 24/7 Safe Havens &amp; active patrol
                coverage.
              </p>
            </div>
          </Popup>
        </Polyline>

        {/* Start & End Corridor Badges */}
        <Marker position={startCoord} icon={startIcon} interactive={false} />
        <Marker position={endCoord} icon={endIcon} interactive={false} />

        {/* 24/7 Safe Havens (Emerald Markers) */}
        {corridor.safeHavens.map((haven) => (
          <Marker
            key={haven.id}
            position={[haven.lat, haven.lng]}
            icon={createSafeHavenIcon(haven.category)}
          >
            <Popup>
              <div className="max-w-[230px] text-xs leading-relaxed">
                <span className="inline-block rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  {haven.categoryLabel}
                </span>
                <p className="mt-1 font-bold text-white">{haven.name}</p>
                <p className="mt-0.5 text-slate-300">{haven.address}</p>
                <p className="mt-1 font-medium text-emerald-300">
                  {haven.hours}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {haven.verifiedAmenities.join(' • ')}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Crowd-Flagged & Live User-Reported Hazards (Amber Markers) */}
        {hazards.map((hazard) => (
          <Marker
            key={hazard.id}
            position={[hazard.lat, hazard.lng]}
            icon={createHazardIcon(hazard.isLiveUserReport)}
          >
            <Popup>
              <div className="max-w-[230px] text-xs leading-relaxed">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-300">
                    {hazard.hazardType}
                  </span>
                  <span className="text-[10px] uppercase text-amber-400">
                    {hazard.severity} risk
                  </span>
                </div>
                <p className="mt-1 font-bold text-white">{hazard.location}</p>
                <p className="mt-1 text-slate-200">{hazard.sanitizedSummary}</p>
                <p className="mt-1 text-[10px] text-slate-400">
                  Reported {hazard.reportedAt}
                  {hazard.isLiveUserReport ? ' • Live PII-sanitized report' : ''}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Anonymized Grid-Jittered Pink Dots (Community Presence) */}
        {showCommunityDots &&
          corridor.communityDots.map((dot) => (
            <div key={dot.id}>
              <Circle
                center={[dot.lat, dot.lng]}
                radius={190}
                pathOptions={{
                  color: '#f472b6',
                  weight: 1,
                  opacity: 0.35,
                  fillColor: '#f472b6',
                  fillOpacity: 0.08,
                }}
              />
              <Marker position={[dot.lat, dot.lng]} icon={pinkDotIcon}>
                <Popup>
                  <div className="max-w-[210px] text-xs leading-relaxed">
                    <span className="inline-block rounded-full bg-pink-500/20 px-2 py-0.5 text-[10px] font-semibold text-pink-300">
                      Anonymized Presence
                    </span>
                    <p className="mt-1 font-semibold text-white">
                      {dot.verifiedBadge} nearby
                    </p>
                    <p className="mt-0.5 text-slate-300">
                      Grid-jittered {dot.zoneLabel} • Active {dot.activeAgo}.
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      Exact coordinates &amp; identity are never shared.
                    </p>
                  </div>
                </Popup>
              </Marker>
            </div>
          ))}
      </MapContainer>
    </div>
  );
}
