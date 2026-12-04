import { NextResponse } from 'next/server';
import { Type } from '@google/genai';
import { CORRIDOR_MAP } from '@/data/puneCorridors';
import { generateJsonWithGeminiFallback } from '@/lib/gemini';
import { fallbackClassifyHazard, stripPiiFromText } from '@/lib/piiSanitizer';
import type {
  CorridorId,
  HazardSeverity,
  SanitizedHazardResponse,
} from '@/types/safety';

interface GeminiHazardPayload {
  hazardType: string;
  location: string;
  severity: HazardSeverity;
  sanitizedSummary: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      reportText?: string;
      corridorId?: string;
    };

    const rawText = body?.reportText?.trim();
    if (!rawText) {
      return NextResponse.json(
        { error: 'Please enter or speak a hazard description.' },
        { status: 400 }
      );
    }

    const corridorId: CorridorId =
      body?.corridorId && body.corridorId in CORRIDOR_MAP
        ? (body.corridorId as CorridorId)
        : 'pashan-fc-road';

    const corridor = CORRIDOR_MAP[corridorId];
    const preSanitized = stripPiiFromText(rawText);

    const prompt = [
      `Active Pune Corridor: ${corridor.label}.`,
      `User hazard report (may be Marathi, Hindi, or English): "${preSanitized.cleaned}"`,
      'Extract structured hazard fields in clear English while preserving Pune place names.',
      'CRITICAL PRIVACY RULE: Strip or omit ANY personal names, phone numbers, emails, or identifying details from every output field.',
    ].join('\n');

    const aiResult = await generateJsonWithGeminiFallback<GeminiHazardPayload>({
      prompt,
      systemInstruction:
        'You process multilingual (Marathi, Hindi, English) night-safety hazard reports for women in Pune. Output concise structured JSON and strictly strip all personal names or phone numbers.',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          hazardType: {
            type: Type.STRING,
            description:
              'Short category like "Streetlight Outage", "Unlit Alley", "Deserted Bus Stop", or "Blocked Sidewalk".',
          },
          location: {
            type: Type.STRING,
            description: 'Pune road, chowk, or landmark mentioned, or corridor name if unspecified.',
          },
          severity: {
            type: Type.STRING,
            enum: ['low', 'medium', 'high'],
            description: 'Night safety risk level.',
          },
          sanitizedSummary: {
            type: Type.STRING,
            description:
              'Clear, PII-free 1-sentence English safety summary for the map marker popup.',
          },
        },
        required: ['hazardType', 'location', 'severity', 'sanitizedSummary'],
      },
    });

    if (aiResult) {
      const summaryCheck = stripPiiFromText(aiResult.data.sanitizedSummary);
      const locCheck = stripPiiFromText(aiResult.data.location);
      const validSeverity: HazardSeverity =
        aiResult.data.severity === 'low' ||
        aiResult.data.severity === 'medium' ||
        aiResult.data.severity === 'high'
          ? aiResult.data.severity
          : 'medium';

      const payload: SanitizedHazardResponse = {
        hazardType: aiResult.data.hazardType || 'Street Hazard',
        location: locCheck.cleaned || corridor.label,
        severity: validSeverity,
        sanitizedSummary: summaryCheck.cleaned,
        source: aiResult.modelUsed,
        piiStripped:
          preSanitized.piiDetected ||
          summaryCheck.piiDetected ||
          locCheck.piiDetected,
      };
      return NextResponse.json(payload);
    }

    const fallback = fallbackClassifyHazard(rawText, corridorId);
    const payload: SanitizedHazardResponse = {
      ...fallback,
      source: 'offline-sanitizer',
    };
    return NextResponse.json(payload);
  } catch {
    return NextResponse.json(
      { error: 'Unable to process hazard report right now.' },
      { status: 500 }
    );
  }
}
