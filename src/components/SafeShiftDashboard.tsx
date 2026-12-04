'use client';

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  Users,
  Route,
  Building2,
  TrainFront,
  Utensils,
  Sparkles,
  Navigation,
} from 'lucide-react';
import { CORRIDOR_MAP, getCachedRouteSafety } from '@/data/puneCorridors';
import type {
  CorridorId,
  RouteSafetyAnalysis,
  SafeHavenCategory,
  SanitizedHazardResponse,
  StreetHazard,
} from '@/types/safety';
import { TopNavBar } from './TopNavBar';
import { MapLoader } from './MapLoader';
import { RouteSafetyBriefing } from './RouteSafetyBriefing';
import { HazardReporter } from './HazardReporter';
import { SosShieldModal } from './SosShieldModal';

const PLATE_STORAGE_KEY = 'safeshift_vehicle_plate';

function subscribeStorage(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('safeshift-plate-change', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('safeshift-plate-change', callback);
  };
}

function getPlateSnapshot(): string {
  try {
    return localStorage.getItem(PLATE_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

function getPlateServerSnapshot(): string {
  return '';
}

function getHavenCategoryIcon(category: SafeHavenCategory) {
  switch (category) {
    case 'pharmacy':
      return <Building2 className="h-4 w-4 text-emerald-400" />;
    case 'metro':
      return <TrainFront className="h-4 w-4 text-emerald-400" />;
    case 'eatery':
      return <Utensils className="h-4 w-4 text-emerald-400" />;
    case 'washroom':
      return <Sparkles className="h-4 w-4 text-emerald-400" />;
  }
}

export function SafeShiftDashboard() {
  const [selectedCorridorId, setSelectedCorridorId] =
    useState<CorridorId>('pashan-fc-road');
  const [showFastestRoute, setShowFastestRoute] = useState(true);
  const [showCommunityDots, setShowCommunityDots] = useState(true);
  const [sosOpen, setSosOpen] = useState(false);
  const vehiclePlate = useSyncExternalStore(
    subscribeStorage,
    getPlateSnapshot,
    getPlateServerSnapshot
  );
  const [focusCoords, setFocusCoords] = useState<[number, number] | null>(null);

  // User-submitted live hazards keyed per corridor so switching corridors preserves state
  const [liveHazardsByCorridor, setLiveHazardsByCorridor] = useState<
    Record<CorridorId, StreetHazard[]>
  >({
    'pashan-fc-road': [],
    'hinjawadi-balewadi': [],
    'viman-nagar-kp': [],
  });

  const [safetyAnalysis, setSafetyAnalysis] =
    useState<RouteSafetyAnalysis | null>(() =>
      getCachedRouteSafety('pashan-fc-road')
    );
  const [analysisLoading, setAnalysisLoading] = useState(false);

  const corridor = CORRIDOR_MAP[selectedCorridorId];

  const allHazards = useMemo(() => {
    const live = liveHazardsByCorridor[selectedCorridorId] ?? [];
    return [...live, ...corridor.initialHazards];
  }, [corridor.initialHazards, liveHazardsByCorridor, selectedCorridorId]);

  function handleVehiclePlateChange(nextPlate: string) {
    try {
      localStorage.setItem(PLATE_STORAGE_KEY, nextPlate);
      window.dispatchEvent(new Event('safeshift-plate-change'));
    } catch {
      // Ignore storage access errors
    }
  }

  const fetchRouteSafety = useCallback(
    async (corridorId: CorridorId, hazardsCount: number, showSpinner = true) => {
      if (showSpinner) {
        setAnalysisLoading(true);
      }
      try {
        const res = await fetch('/api/route-safety', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            corridorId,
            activeHazardsCount: hazardsCount,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as RouteSafetyAnalysis;
          setSafetyAnalysis(data);
        } else {
          setSafetyAnalysis(getCachedRouteSafety(corridorId));
        }
      } catch {
        setSafetyAnalysis(getCachedRouteSafety(corridorId));
      } finally {
        setAnalysisLoading(false);
      }
    },
    []
  );

  function handleSelectCorridor(id: CorridorId) {
    setSelectedCorridorId(id);
    setFocusCoords(null);
    const nextCorridor = CORRIDOR_MAP[id];
    const count =
      nextCorridor.initialHazards.length +
      (liveHazardsByCorridor[id]?.length ?? 0);
    void fetchRouteSafety(id, count, true);
  }

  useEffect(() => {
    let active = true;
    const initialCorridor = CORRIDOR_MAP['pashan-fc-road'];
    fetch('/api/route-safety', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        corridorId: 'pashan-fc-road',
        activeHazardsCount: initialCorridor.initialHazards.length,
      }),
    })
      .then((res) => (res.ok ? (res.json() as Promise<RouteSafetyAnalysis>) : null))
      .then((data) => {
        if (active && data) {
          setSafetyAnalysis(data);
        }
      })
      .catch(() => {
        // Cached fallback is already displayed
      });
    return () => {
      active = false;
    };
  }, []);

  function handleHazardAdded(
    result: SanitizedHazardResponse,
    langHint?: string
  ) {
    // Place the new amber marker near a relevant segment of the selected corridor
    const existingLiveCount =
      liveHazardsByCorridor[selectedCorridorId]?.length ?? 0;
    const anchorPoints = corridor.fastestRouteCoords;
    const anchor =
      anchorPoints[(existingLiveCount + 1) % anchorPoints.length] ??
      corridor.center;

    // Slight deterministic offset so multiple live reports don't stack on identical pixels
    const offsetLat = ((existingLiveCount % 3) - 1) * 0.0014;
    const offsetLng = (((existingLiveCount + 1) % 3) - 1) * 0.0016;
    const newLat = Number((anchor[0] + offsetLat).toFixed(5));
    const newLng = Number((anchor[1] + offsetLng).toFixed(5));

    const newHazard: StreetHazard = {
      id: `live-hz-${Date.now()}`,
      hazardType: result.hazardType,
      location: result.location,
      severity: result.severity,
      sanitizedSummary: result.sanitizedSummary,
      lat: newLat,
      lng: newLng,
      reportedAt: 'Just now',
      isLiveUserReport: true,
      languageHint: langHint,
    };

    setLiveHazardsByCorridor((prev) => ({
      ...prev,
      [selectedCorridorId]: [newHazard, ...(prev[selectedCorridorId] ?? [])],
    }));

    setFocusCoords([newLat, newLng]);
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-10">
      <TopNavBar
        selectedCorridorId={selectedCorridorId}
        onSelectCorridor={handleSelectCorridor}
        onOpenSos={() => setSosOpen(true)}
        vehiclePlate={vehiclePlate}
      />

      <main className="mx-auto max-w-6xl space-y-4 px-3 pt-3 sm:space-y-5 sm:px-5 sm:pt-5">
        {/* Map Layer Legend & Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800/90 bg-slate-900/75 px-3 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-300">
              <span className="h-2.5 w-5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
              SafeShift Safe Route
            </span>
            <span className="inline-flex items-center gap-1.5 text-emerald-200">
              <span className="h-2.5 w-2.5 rounded-full border border-emerald-300 bg-emerald-700" />
              24/7 Safe Havens ({corridor.safeHavens.length})
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <span className="h-2.5 w-2.5 rounded-sm border border-amber-300 bg-amber-700" />
              Hazards ({allHazards.length})
            </span>
            <span className="inline-flex items-center gap-1.5 text-pink-300">
              <span className="h-2.5 w-2.5 rounded-full bg-pink-400 shadow-[0_0_8px_rgba(244,114,182,0.85)]" />
              Verified Women Grid ({corridor.communityDots.length})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFastestRoute((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                showFastestRoute
                  ? 'border-slate-500 bg-slate-800 text-slate-100'
                  : 'border-slate-800 bg-slate-950 text-slate-400'
              }`}
            >
              <Route className="h-3.5 w-3.5 text-slate-400" />
              <span>Fastest (Unlit)</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCommunityDots((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                showCommunityDots
                  ? 'border-pink-500/50 bg-pink-500/15 text-pink-200'
                  : 'border-slate-800 bg-slate-950 text-slate-400'
              }`}
            >
              <Users className="h-3.5 w-3.5 text-pink-400" />
              <span>Pink Dots</span>
            </button>
          </div>
        </div>

        {/* Interactive Leaflet Map + Desktop Side Rail */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <MapLoader
              corridor={corridor}
              hazards={allHazards}
              showFastestRoute={showFastestRoute}
              showCommunityDots={showCommunityDots}
              focusCoords={focusCoords}
            />
          </div>

          {/* Safe Havens & Live Hazards Quick Directory */}
          <aside className="flex flex-col gap-3 lg:col-span-4">
            <div className="rounded-2xl border border-emerald-500/25 bg-slate-900/80 p-3.5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                  24/7 Safe Havens
                </h2>
                <span className="text-[11px] text-slate-400">
                  Tap to locate
                </span>
              </div>
              <div className="mt-2.5 space-y-2">
                {corridor.safeHavens.map((haven) => (
                  <button
                    key={haven.id}
                    type="button"
                    onClick={() => setFocusCoords([haven.lat, haven.lng])}
                    className="flex w-full items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-2.5 text-left transition hover:border-emerald-500/50 hover:bg-emerald-950/20"
                  >
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10">
                      {getHavenCategoryIcon(haven.category)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-white">
                        {haven.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-400">
                        {haven.categoryLabel} • {haven.distanceHint}
                      </p>
                    </div>
                    <Navigation className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-400/70" />
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-amber-500/25 bg-slate-900/80 p-3.5">
              <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                <AlertTriangle className="h-4 w-4" />
                Active Street Hazards ({allHazards.length})
              </h2>
              <div className="mt-2.5 max-h-[168px] space-y-2 overflow-y-auto pr-1">
                {allHazards.map((hz) => (
                  <button
                    key={hz.id}
                    type="button"
                    onClick={() => setFocusCoords([hz.lat, hz.lng])}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950/80 p-2.5 text-left transition hover:border-amber-500/50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-amber-200">
                        {hz.hazardType}
                      </span>
                      <span className="shrink-0 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-300">
                        {hz.isLiveUserReport ? 'NEW' : hz.severity}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-300">
                      {hz.location} • {hz.reportedAt}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* AI Safety Comparison + Multilingual Hazard Reporter */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <RouteSafetyBriefing
            corridor={corridor}
            analysis={safetyAnalysis}
            loading={analysisLoading}
            onRefresh={() =>
              void fetchRouteSafety(selectedCorridorId, allHazards.length)
            }
          />
          <HazardReporter
            corridorId={selectedCorridorId}
            onHazardAdded={handleHazardAdded}
          />
        </div>
      </main>

      <SosShieldModal
        open={sosOpen}
        onClose={() => setSosOpen(false)}
        corridor={corridor}
        vehiclePlate={vehiclePlate}
        onChangeVehiclePlate={handleVehiclePlateChange}
      />
    </div>
  );
}
