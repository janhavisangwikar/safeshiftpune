'use client';

import {
  Sparkles,
  RefreshCw,
  ShieldCheck,
  Lightbulb,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import type { CorridorData, RouteSafetyAnalysis } from '@/types/safety';

interface RouteSafetyBriefingProps {
  corridor: CorridorData;
  analysis: RouteSafetyAnalysis | null;
  loading: boolean;
  onRefresh: () => void;
}

export function RouteSafetyBriefing({
  corridor,
  analysis,
  loading,
  onRefresh,
}: RouteSafetyBriefingProps) {
  const sourceLabel =
    analysis?.source === 'gemini-4-hydrogen'
      ? 'Gemini 4 Hydrogen'
      : analysis?.source === 'gemini-3.8-flash'
        ? 'Gemini 3.8 Flash'
        : 'Cached Pune Safety Intel';

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-xl sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
              <Sparkles className="h-3 w-3" />
              AI Route Safety Comparison
            </span>
            {analysis && (
              <span className="rounded-full border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                {sourceLabel}
              </span>
            )}
          </div>
          <h2 className="mt-2 text-base font-bold text-white sm:text-lg">
            {loading
              ? `Analyzing ${corridor.label}…`
              : analysis?.headline ?? `${corridor.label} Safety Briefing`}
          </h2>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/90 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-emerald-500/50 hover:text-emerald-300 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Re-evaluate</span>
        </button>
      </div>

      {/* Route Score Comparison Strip */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/35 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-emerald-300">
              SafeShift Safe Route
            </span>
            <span className="font-mono font-bold text-emerald-200">
              {analysis?.safetyScoreSafe ?? 90}/100
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-500"
              style={{ width: `${analysis?.safetyScoreSafe ?? 90}%` }}
            />
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-300">
            <Clock className="h-3.5 w-3.5 text-emerald-400" />
            <span>
              {corridor.distanceSafeKm} • ~{corridor.etaSafeMins} mins (+
              {analysis?.extraMinutes ??
                Math.max(1, corridor.etaSafeMins - corridor.etaFastestMins)}{' '}
              min for lit spine)
            </span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-700/80 bg-slate-950/70 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300">
              Fastest Route (Unlit stretches)
            </span>
            <span className="font-mono font-bold text-amber-300">
              {analysis?.safetyScoreFastest ?? 52}/100
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-amber-400 transition-all duration-500"
              style={{ width: `${analysis?.safetyScoreFastest ?? 52}%` }}
            />
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-300/90">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>
              {corridor.distanceFastestKm} • ~{corridor.etaFastestMins} mins
              (dark shortcut)
            </span>
          </p>
        </div>
      </div>

      {/* Narrative Details */}
      {loading ? (
        <div className="mt-4 space-y-2.5 animate-pulse">
          <div className="h-4 w-full rounded bg-slate-800" />
          <div className="h-4 w-5/6 rounded bg-slate-800" />
          <div className="h-4 w-4/6 rounded bg-slate-800" />
        </div>
      ) : analysis ? (
        <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-300 sm:text-sm">
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div>
              <p className="font-semibold text-slate-100">Why SafeShift is safer</p>
              <p className="mt-0.5 text-slate-300">{analysis.whySafer}</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div>
              <p className="font-semibold text-slate-100">
                Street Lighting &amp; Crowd Conditions
              </p>
              <p className="mt-0.5 text-slate-300">
                {analysis.lightingAndCrowd}
              </p>
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
              Open 24/7 Safe Havens Along Corridor
            </p>
            <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {analysis.nearbySafeHavensSummary.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-950/20 px-2.5 py-1.5 text-xs text-emerald-100"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </section>
  );
}
