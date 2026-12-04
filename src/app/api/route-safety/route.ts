import { NextResponse } from 'next/server';
import { Type } from '@google/genai';
import { CORRIDOR_MAP, getCachedRouteSafety } from '@/data/puneCorridors';
import { generateJsonWithGeminiFallback } from '@/lib/gemini';
import type { CorridorId, RouteSafetyAnalysis } from '@/types/safety';

interface GeminiRouteSafetyPayload {
  headline: string;
  whySafer: string;
  lightingAndCrowd: string;
  nearbySafeHavensSummary: string[];
  safetyScoreSafe: number;
  safetyScoreFastest: number;
}

export async function POST(request: Request) {
  let corridorId: CorridorId = 'pashan-fc-road';

  try {
    const body = (await request.json()) as {
      corridorId?: string;
      activeHazardsCount?: number;
    };

    if (body?.corridorId && body.corridorId in CORRIDOR_MAP) {
      corridorId = body.corridorId as CorridorId;
    }

    const corridor = CORRIDOR_MAP[corridorId];
    const cached = getCachedRouteSafety(corridorId);

    const prompt = [
      `Corridor: ${corridor.label} (Pune, India, late-night travel safety).`,
      `SafeShift Safe Route: ${corridor.distanceSafeKm}, ~${corridor.etaSafeMins} mins.`,
      `Fastest Route (Unlit stretches): ${corridor.distanceFastestKm}, ~${corridor.etaFastestMins} mins. Risk note: ${corridor.unlitStretchNote}`,
      `Verified 24/7 Safe Havens nearby: ${corridor.safeHavens
        .map((h) => `${h.name} [${h.categoryLabel}] - ${h.hours}`)
        .join('; ')}.`,
      `Active crowd hazards reported: ${
        body?.activeHazardsCount ?? corridor.initialHazards.length
      } (${corridor.initialHazards.map((hz) => `${hz.hazardType} at ${hz.location}`).join('; ')}).`,
      'Provide a concise night-safety comparison explaining why the SafeShift route is safer than the fastest route, citing nearby open Safe Havens and street lighting/crowd conditions in Pune.',
    ].join('\n');

    const aiResult = await generateJsonWithGeminiFallback<GeminiRouteSafetyPayload>({
      prompt,
      systemInstruction:
        'You are SafeShift AI, a women night-safety routing assistant in Pune, India. Keep explanations concise, actionable, high-trust, and grounded strictly in the provided Pune corridor details.',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: {
            type: Type.STRING,
            description: 'One-line safety recommendation headline under 100 chars.',
          },
          whySafer: {
            type: Type.STRING,
            description: '2 sentences explaining why the SafeShift route is safer than the fastest unlit route.',
          },
          lightingAndCrowd: {
            type: Type.STRING,
            description: '1-2 sentences describing street lighting, CCTV, and crowd activity conditions.',
          },
          nearbySafeHavensSummary: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 to 4 concise bullets listing nearby open 24/7 Safe Havens.',
          },
          safetyScoreSafe: {
            type: Type.INTEGER,
            description: 'Safety score from 0 to 100 for SafeShift Safe Route.',
          },
          safetyScoreFastest: {
            type: Type.INTEGER,
            description: 'Safety score from 0 to 100 for Fastest Unlit Route.',
          },
        },
        required: [
          'headline',
          'whySafer',
          'lightingAndCrowd',
          'nearbySafeHavensSummary',
          'safetyScoreSafe',
          'safetyScoreFastest',
        ],
      },
    });

    if (aiResult) {
      const result: RouteSafetyAnalysis = {
        corridorId,
        source: aiResult.modelUsed,
        headline: aiResult.data.headline || cached.headline,
        whySafer: aiResult.data.whySafer || cached.whySafer,
        lightingAndCrowd:
          aiResult.data.lightingAndCrowd || cached.lightingAndCrowd,
        nearbySafeHavensSummary:
          aiResult.data.nearbySafeHavensSummary?.length > 0
            ? aiResult.data.nearbySafeHavensSummary
            : cached.nearbySafeHavensSummary,
        safetyScoreSafe: Math.min(
          99,
          Math.max(70, aiResult.data.safetyScoreSafe || cached.safetyScoreSafe)
        ),
        safetyScoreFastest: Math.min(
          69,
          Math.max(25, aiResult.data.safetyScoreFastest || cached.safetyScoreFastest)
        ),
        extraMinutes: cached.extraMinutes,
        generatedAt: new Date().toISOString(),
      };
      return NextResponse.json(result);
    }

    return NextResponse.json(cached);
  } catch {
    return NextResponse.json(getCachedRouteSafety(corridorId));
  }
}
