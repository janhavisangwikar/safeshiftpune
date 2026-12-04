'use client';

import dynamic from 'next/dynamic';
import type { CorridorData, StreetHazard } from '@/types/safety';

const DynamicPuneSafetyMap = dynamic(() => import('./PuneSafetyMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[380px] w-full flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/70 text-center sm:h-[460px]">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-emerald-400 border-t-transparent" />
      <p className="mt-3 text-sm font-medium text-slate-200">
        Loading Pune Night-Safety Map…
      </p>
      <p className="mt-1 text-xs text-slate-400">
        Fetching OpenStreetMap dark tiles &amp; 24/7 Safe Havens
      </p>
    </div>
  ),
});

interface MapLoaderProps {
  corridor: CorridorData;
  hazards: StreetHazard[];
  showFastestRoute: boolean;
  showCommunityDots: boolean;
  focusCoords: [number, number] | null;
}

export function MapLoader(props: MapLoaderProps) {
  return <DynamicPuneSafetyMap {...props} />;
}
