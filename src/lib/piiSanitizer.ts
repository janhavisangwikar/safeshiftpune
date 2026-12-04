import type { CorridorId, HazardSeverity } from '@/types/safety';

/**
 * Defense-in-depth PII sanitizer: strips Indian/global phone numbers,
 * email addresses, and common self-identifying name phrases across
 * English, Hindi, and Marathi before returning or storing hazard text.
 */
export function stripPiiFromText(input: string): {
  cleaned: string;
  piiDetected: boolean;
} {
  let cleaned = input;
  let piiDetected = false;

  const patterns: Array<[RegExp, string]> = [
    // Phone numbers (e.g. +91 9876543210, 98765-43210, 020-12345678, 10-digit mobile)
    [
      /(?:\+?91[\s.-]?)?(?:0[\s.-]?)?[6-9]\d{2}[\s.-]?\d{3}[\s.-]?\d{4}\b/g,
      '[redacted-phone]',
    ],
    [/(?:\+?\d[\d\s.-]{7,13}\d)/g, '[redacted-number]'],
    // Email addresses
    [/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[redacted-email]'],
    // English self-identification
    [
      /\b(?:my name is|i am|this is|call me|contact)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?/gi,
      '[redacted-name]',
    ],
    // Hindi self-identification (मेरा नाम ... / मैं ... हूँ)
    [
      /(?:मेरा\s+नाम|मैं)\s+[^\s,।.]+(?:\s+[^\s,।.]+)?(?=\s*(?:हूँ|है|,|।|\.|$))/g,
      '[redacted-name]',
    ],
    // Marathi self-identification (माझं नाव / माझे नाव ... / मी ...)
    [
      /(?:माझ[ंे]\s+नाव|मी)\s+[^\s,।.]+(?:\s+[^\s,।.]+)?(?=\s*(?:आहे|बोलते|,|।|\.|$))/g,
      '[redacted-name]',
    ],
  ];

  for (const [regex, replacement] of patterns) {
    if (regex.test(cleaned)) {
      piiDetected = true;
      cleaned = cleaned.replace(regex, replacement);
    }
  }

  cleaned = cleaned.replace(/\s{2,}/g, ' ').trim();
  return { cleaned, piiDetected };
}

export function fallbackClassifyHazard(
  rawReport: string,
  corridorId: CorridorId
): {
  hazardType: string;
  location: string;
  severity: HazardSeverity;
  sanitizedSummary: string;
  piiStripped: boolean;
} {
  const { cleaned, piiDetected } = stripPiiFromText(rawReport);
  const lower = cleaned.toLowerCase();

  const defaultLocationByCorridor: Record<CorridorId, string> = {
    'pashan-fc-road': 'Pashan Road Corridor',
    'hinjawadi-balewadi': 'Hinjawadi–Balewadi Corridor',
    'viman-nagar-kp': 'Viman Nagar–Koregaon Park Corridor',
  };

  // Specific multilingual pattern matching (Marathi, Hindi, English)
  if (
    cleaned.includes('पाषाण') ||
    cleaned.includes('स्ट्रीटलाईट') ||
    lower.includes('pashan') ||
    lower.includes('streetlight') ||
    lower.includes('street light') ||
    lower.includes('light')
  ) {
    const isPashan = cleaned.includes('पाषाण') || lower.includes('pashan');
    return {
      hazardType: 'Streetlight Outage',
      location: isPashan
        ? 'Pashan Road Stretch'
        : defaultLocationByCorridor[corridorId],
      severity: 'high',
      sanitizedSummary: isPashan
        ? 'Streetlights reported non-functional along Pashan Road; low night visibility—stick to lit main carriageway.'
        : `Streetlight outage reported (${cleaned.slice(0, 120)}). Avoid dark stretches and stay on lit arterial lanes.`,
      piiStripped: piiDetected,
    };
  }

  if (
    cleaned.includes('अंधेरी गली') ||
    cleaned.includes('दुकान खुली नहीं') ||
    lower.includes('alley') ||
    lower.includes('no shops') ||
    lower.includes('closed')
  ) {
    return {
      hazardType: 'Unlit Alley & Closed Shops',
      location:
        corridorId === 'pashan-fc-road'
          ? 'Range Hills / Model Colony Side Lane'
          : defaultLocationByCorridor[corridorId],
      severity: 'high',
      sanitizedSummary:
        'Dark side lane with all shops shuttered and low pedestrian activity; reroute via active 24/7 SafeShift corridor.',
      piiStripped: piiDetected,
    };
  }

  if (
    lower.includes('underpass') ||
    lower.includes('bus stop') ||
    lower.includes('deserted') ||
    lower.includes('highway')
  ) {
    return {
      hazardType: 'Deserted Transit Point',
      location:
        corridorId === 'hinjawadi-balewadi'
          ? 'NH-48 Highway Underpass Bus Stop'
          : 'Highway Underpass Bus Bay',
      severity: 'high',
      sanitizedSummary:
        'Isolated bus stop near highway underpass with sparse night crowd; wait only at well-lit Safe Havens or Metro bays.',
      piiStripped: piiDetected,
    };
  }

  const isHigh =
    lower.includes('dark') ||
    lower.includes('unsafe') ||
    lower.includes('harass') ||
    lower.includes('follow') ||
    cleaned.includes('अंधेर') ||
    cleaned.includes('बंद');

  return {
    hazardType: isHigh ? 'Low-Visibility Hazard' : 'Crowd-Flagged Caution',
    location: defaultLocationByCorridor[corridorId],
    severity: isHigh ? 'high' : 'medium',
    sanitizedSummary: `Community alert: ${cleaned.slice(0, 150)}${cleaned.length > 150 ? '…' : ''}`,
    piiStripped: piiDetected,
  };
}
