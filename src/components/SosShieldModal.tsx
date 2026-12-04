'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  X,
  ShieldAlert,
  CarFront,
  MapPin,
  MessageCircle,
  WifiOff,
  Copy,
  Check,
  LocateFixed,
} from 'lucide-react';
import type { CorridorData, SafeHaven } from '@/types/safety';

interface SosShieldModalProps {
  open: boolean;
  onClose: () => void;
  corridor: CorridorData;
  vehiclePlate: string;
  onChangeVehiclePlate: (plate: string) => void;
}

const OFFLINE_HAVEN_STORAGE_KEY = 'safeshift_offline_nearest_haven';

export function SosShieldModal({
  open,
  onClose,
  corridor,
  vehiclePlate,
  onChangeVehiclePlate,
}: SosShieldModalProps) {
  const [liveCoords, setLiveCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [locating, setLocating] = useState(false);
  const [copied, setCopied] = useState(false);

  // Persist nearest Safe Haven in localStorage for offline resilience
  const nearestHaven: SafeHaven = corridor.safeHavens[0];

  useEffect(() => {
    const payload = {
      corridorLabel: corridor.label,
      haven: nearestHaven,
      cachedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(OFFLINE_HAVEN_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage write errors
    }
  }, [corridor.label, nearestHaven]);

  const activeCoords = useMemo(() => {
    if (liveCoords) {
      return {
        lat: liveCoords.lat.toFixed(5),
        lng: liveCoords.lng.toFixed(5),
        source: 'Live GPS',
      };
    }
    return {
      lat: corridor.defaultSosCoords.lat.toFixed(5),
      lng: corridor.defaultSosCoords.lng.toFixed(5),
      source: corridor.defaultSosCoords.landmark,
    };
  }, [liveCoords, corridor.defaultSosCoords]);

  const displayHaven = nearestHaven;

  const sosMessage = useMemo(() => {
    const plateText = vehiclePlate.trim() || 'Not entered (Walking / Transit)';
    const mapsLink = `https://maps.google.com/?q=${activeCoords.lat},${activeCoords.lng}`;
    return [
      '🚨 SAFESHIFT EMERGENCY SOS (PUNE)',
      `Corridor: ${corridor.label}`,
      `Auto/Cab Plate: ${plateText}`,
      `Coordinates: ${activeCoords.lat}, ${activeCoords.lng} (${activeCoords.source})`,
      `Nearest 24/7 Safe Haven: ${displayHaven.name} — ${displayHaven.address}`,
      `Live Map: ${mapsLink}`,
    ].join('\n');
  }, [vehiclePlate, corridor.label, activeCoords, displayHaven]);

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(sosMessage)}`;

  function handleLocateGps() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLiveCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocating(false);
      },
      () => {
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  }

  async function handleCopySos() {
    try {
      await navigator.clipboard.writeText(sosMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in some non-HTTPS previews; ignore silently
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-shield-title"
    >
      <div className="w-full max-w-lg rounded-t-3xl border border-red-500/40 bg-slate-950 p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-500/50 bg-red-600/20 text-red-400">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="sos-shield-title"
                className="text-base font-bold text-white sm:text-lg"
              >
                Pre-Trip Shield &amp; One-Tap SOS
              </h2>
              <p className="text-xs text-slate-400">
                Active Corridor:{' '}
                <span className="font-semibold text-slate-200">
                  {corridor.label}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close SOS Shield drawer"
            className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-400 transition hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Auto / Cab Number Plate Input */}
        <div className="mt-4">
          <label
            htmlFor="vehicle-plate-input"
            className="flex items-center justify-between text-xs font-semibold text-slate-200"
          >
            <span className="flex items-center gap-1.5">
              <CarFront className="h-4 w-4 text-emerald-400" />
              Auto / Cab Number Plate
            </span>
            <button
              type="button"
              onClick={() => onChangeVehiclePlate('MH 12 AB 1234')}
              className="text-[11px] font-medium text-emerald-400 hover:underline"
            >
              Fill sample: MH 12 AB 1234
            </button>
          </label>
          <input
            id="vehicle-plate-input"
            type="text"
            value={vehiclePlate}
            onChange={(e) => onChangeVehiclePlate(e.target.value.toUpperCase())}
            placeholder="e.g., MH 12 AB 1234"
            className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 font-mono text-sm font-bold tracking-wider text-white placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-500 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/25"
          />
        </div>

        {/* Cached Offline-Ready Nearest Safe Haven Card */}
        <div className="mt-4 rounded-2xl border border-emerald-500/40 bg-emerald-950/30 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              Nearest 24/7 Safe Haven
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
              <WifiOff className="h-3 w-3" />
              Cached Offline-Ready
            </span>
          </div>
          <p className="mt-1.5 text-sm font-bold text-white">
            {displayHaven.name}
          </p>
          <p className="mt-0.5 text-xs text-slate-300">{displayHaven.address}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-emerald-200">
            <span className="rounded bg-emerald-500/20 px-2 py-0.5">
              {displayHaven.hours}
            </span>
            <span className="rounded bg-slate-900/80 px-2 py-0.5 text-slate-300">
              {displayHaven.distanceHint}
            </span>
          </div>
        </div>

        {/* Emergency Coordinates Strip */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/75 px-3 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-slate-200">
            <MapPin className="h-4 w-4 shrink-0 text-red-400" />
            <div>
              <p className="font-mono text-[11px] font-semibold text-white">
                {activeCoords.lat}, {activeCoords.lng}
              </p>
              <p className="text-[10px] text-slate-400">{activeCoords.source}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLocateGps}
            disabled={locating}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-emerald-500/50 hover:text-emerald-300"
          >
            <LocateFixed
              className={`h-3.5 w-3.5 ${locating ? 'animate-spin' : ''}`}
            />
            <span>{locating ? 'Locating…' : 'Use Live GPS'}</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white shadow-[0_0_24px_rgba(220,38,38,0.5)] transition hover:bg-red-500 active:scale-[0.99]"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span>Send WhatsApp SOS</span>
          </a>

          <button
            type="button"
            onClick={() => void handleCopySos()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy SOS</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
