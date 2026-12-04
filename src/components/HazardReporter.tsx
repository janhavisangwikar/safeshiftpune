'use client';

import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Mic,
  MicOff,
  Send,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import type { CorridorId, SanitizedHazardResponse } from '@/types/safety';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechCtor = new () => SpeechRecognitionLike;

interface HazardReporterProps {
  corridorId: CorridorId;
  onHazardAdded: (
    result: SanitizedHazardResponse,
    originalLangHint?: string
  ) => void;
}

const DEMO_SAMPLES: Array<{
  lang: string;
  speechCode: 'mr-IN' | 'hi-IN' | 'en-IN';
  text: string;
}> = [
  {
    lang: 'Marathi',
    speechCode: 'mr-IN',
    text: 'पाषाण रोडवर स्ट्रीटलाईट बंद आहे',
  },
  {
    lang: 'Hindi',
    speechCode: 'hi-IN',
    text: 'अंधेरी गली, कोई दुकान खुली नहीं है',
  },
  {
    lang: 'English',
    speechCode: 'en-IN',
    text: 'Deserted bus stop near highway underpass',
  },
];

export function HazardReporter({
  corridorId,
  onHazardAdded,
}: HazardReporterProps) {
  const [reportText, setReportText] = useState('');
  const [speechLang, setSpeechLang] = useState<'mr-IN' | 'hi-IN' | 'en-IN'>(
    'mr-IN'
  );
  const [isListening, setIsListening] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<SanitizedHazardResponse | null>(
    null
  );
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  async function submitHazardText(textToSend: string, langHint?: string) {
    const trimmed = textToSend.trim();
    if (!trimmed) {
      setErrorMsg('Please type or speak a street hazard before submitting.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/report-hazard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportText: trimmed,
          corridorId,
        }),
      });

      const data = (await res.json()) as SanitizedHazardResponse & {
        error?: string;
      };

      if (!res.ok) {
        setErrorMsg(data.error || 'Could not classify hazard.');
        return;
      }

      setLastResult(data);
      onHazardAdded(data, langHint);
      setReportText('');
    } catch {
      setErrorMsg('Network issue while reporting hazard. Please retry.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleVoiceInput() {
    setSpeechNotice(null);
    setErrorMsg(null);

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechCtor;
      webkitSpeechRecognition?: SpeechCtor;
    };
    const Recognition = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!Recognition) {
      setSpeechNotice(
        'Voice input is unavailable in this browser. Type below or tap a Marathi/Hindi/English demo sample.'
      );
      return;
    }

    try {
      const recognition = new Recognition();
      recognition.lang = speechLang;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        if (transcript) {
          setReportText((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
        setSpeechNotice(
          'Could not capture voice audio. Check mic permissions or type/use a demo button.'
        );
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setSpeechNotice('Voice recognition could not start on this device.');
    }
  }

  return (
    <section className="rounded-2xl border border-amber-500/30 bg-slate-900/85 p-4 shadow-xl sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/15 text-amber-300">
            <AlertTriangle className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-white sm:text-base">
              Report Street Hazard (Marathi / Hindi / English)
            </h2>
            <p className="text-[11px] text-slate-400">
              AI strips personal names &amp; phone numbers and pins an amber
              alert onto the live map
            </p>
          </div>
        </div>

        <select
          aria-label="Voice recognition language"
          value={speechLang}
          onChange={(e) =>
            setSpeechLang(e.target.value as 'mr-IN' | 'hi-IN' | 'en-IN')
          }
          className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-medium text-slate-200 outline-none focus:border-amber-400"
        >
          <option value="mr-IN">Voice: मराठी (Marathi)</option>
          <option value="hi-IN">Voice: हिन्दी (Hindi)</option>
          <option value="en-IN">Voice: English (India)</option>
        </select>
      </div>

      {/* 3 One-Click Multilingual Demo Sample Buttons */}
      <div className="mt-3">
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300/90">
          1-Click Multilingual Demo Samples
        </p>
        <div className="flex flex-wrap gap-2">
          {DEMO_SAMPLES.map((sample) => (
            <button
              key={sample.text}
              type="button"
              disabled={submitting}
              onClick={() => {
                setSpeechLang(sample.speechCode);
                setReportText(sample.text);
                void submitHazardText(sample.text, sample.lang);
              }}
              className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-left text-xs font-medium text-amber-100 transition hover:border-amber-400 hover:bg-amber-500/20 disabled:opacity-50"
            >
              <span className="mr-1.5 rounded bg-amber-500/25 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-300">
                {sample.lang}
              </span>
              <span>{sample.text}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Textarea + Voice Mic + Submit */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submitHazardText(reportText);
        }}
        className="mt-3.5 space-y-2.5"
      >
        <div className="relative">
          <textarea
            rows={2}
            value={reportText}
            onChange={(e) => setReportText(e.target.value)}
            placeholder="Describe dark stretch, closed shops, or unsafe stop in Marathi, Hindi, or English…"
            className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950/90 p-3 pr-12 text-xs text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 sm:text-sm"
          />
          <button
            type="button"
            onClick={handleVoiceInput}
            aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
            className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-lg border transition ${
              isListening
                ? 'border-red-400 bg-red-500/25 text-red-300 animate-pulse'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-400 hover:text-amber-300'
            }`}
          >
            {isListening ? (
              <MicOff className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-slate-400">
            {isListening
              ? 'Listening via Web Speech API… speak now'
              : 'Auto-sanitizes names & phone numbers before posting'}
          </span>
          <button
            type="submit"
            disabled={submitting || !reportText.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Analyzing &amp; Pinning…</span>
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                <span>Pin Hazard on Map</span>
              </>
            )}
          </button>
        </div>
      </form>

      {speechNotice && (
        <p className="mt-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300">
          {speechNotice}
        </p>
      )}

      {errorMsg && (
        <p className="mt-2 rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs text-red-300">
          {errorMsg}
        </p>
      )}

      {/* Structured JSON Output Preview */}
      {lastResult && (
        <div className="mt-3.5 rounded-xl border border-amber-500/35 bg-slate-950/90 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-300">
                Pinned to Live Map
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                PII Stripped
              </span>
            </div>
            <span className="font-mono text-[10px] text-slate-400">
              {lastResult.source}
            </span>
          </div>
          <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-900/90 p-2.5 font-mono text-[11px] leading-relaxed text-amber-100">
            {JSON.stringify(
              {
                hazardType: lastResult.hazardType,
                location: lastResult.location,
                severity: lastResult.severity,
                sanitizedSummary: lastResult.sanitizedSummary,
              },
              null,
              2
            )}
          </pre>
        </div>
      )}
    </section>
  );
}
