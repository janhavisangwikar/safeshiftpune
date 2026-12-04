'use client';

import { ShieldAlert, ShieldCheck, MapPin } from 'lucide-react';
import { CORRIDOR_LIST } from '@/data/puneCorridors';
import type { CorridorId } from '@/types/safety';

interface TopNavBarProps {
  selectedCorridorId: CorridorId;
  onSelectCorridor: (id: CorridorId) => void;
  onOpenSos: () => void;
  vehiclePlate: string;
}

export function TopNavBar({
  selectedCorridorId,
  onSelectCorridor,
  onOpenSos,
  vehiclePlate,
}: TopNavBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-slate-950/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-2.5 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        {/* Top Row: Brand + Prominent Red SOS / Pre-Trip Shield button */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 shadow-[0_0_16px_rgba(16,185,129,0.28)]">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
                  SafeShift
                </h1>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                  Pune Night
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                AI Night-Safety Companion
              </p>
            </div>
          </div>

          {/* Mobile SOS Button */}
          <button
            type="button"
            onClick={onOpenSos}
            aria-label="Open Pre-Trip Shield and Emergency SOS"
            className="flex items-center gap-1.5 rounded-xl bg-red-600 px-3 py-2 text-xs font-bold uppercase tracking-wide text-white shadow-[0_0_18px_rgba(220,38,38,0.45)] transition hover:bg-red-500 active:scale-[0.98] sm:hidden"
          >
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>SOS Shield</span>
          </button>
        </div>

        {/* Corridor Selector + Desktop SOS Button */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex flex-1 items-center sm:min-w-[270px]">
            <MapPin className="pointer-events-none absolute left-3 h-4 w-4 text-emerald-400" />
            <select
              aria-label="Select Pune Night Corridor"
              value={selectedCorridorId}
              onChange={(e) => onSelectCorridor(e.target.value as CorridorId)}
              className="w-full appearance-none rounded-xl border border-slate-700/90 bg-slate-900 py-2 pl-9 pr-8 text-xs font-medium text-slate-100 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/25 sm:text-sm"
            >
              {CORRIDOR_LIST.map((corridor) => (
                <option key={corridor.id} value={corridor.id}>
                  {corridor.label}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 text-[10px] text-slate-400">
              ▼
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenSos}
            className="hidden items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white shadow-[0_0_20px_rgba(220,38,38,0.45)] transition hover:bg-red-500 active:scale-[0.98] sm:flex"
          >
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>
              {vehiclePlate
                ? `SOS • ${vehiclePlate}`
                : 'SOS / Pre-Trip Shield'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
