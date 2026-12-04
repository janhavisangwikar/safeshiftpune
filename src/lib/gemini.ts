import { GoogleGenAI, type Schema } from '@google/genai';

export const PRIMARY_MODEL = 'gemini-4-hydrogen';
export const FALLBACK_MODEL = 'gemini-3.8-flash';

export type GeminiModelUsed = typeof PRIMARY_MODEL | typeof FALLBACK_MODEL;

export function getConfiguredApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'placeholder' || key.startsWith('your_')) {
    return null;
  }
  return key;
}

export async function generateJsonWithGeminiFallback<T>(params: {
  prompt: string;
  systemInstruction: string;
  responseSchema: Schema;
}): Promise<{ data: T; modelUsed: GeminiModelUsed } | null> {
  const apiKey = getConfiguredApiKey();
  if (!apiKey) {
    return null;
  }

  const ai = new GoogleGenAI({ apiKey });
  const models: GeminiModelUsed[] = [PRIMARY_MODEL, FALLBACK_MODEL];

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: params.prompt,
        config: {
          systemInstruction: params.systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: params.responseSchema,
          temperature: 0.2,
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        continue;
      }

      const parsed = JSON.parse(rawText) as T;
      return { data: parsed, modelUsed: model };
    } catch {
      // Try the fallback model or let caller use cached/offline fallback
      continue;
    }
  }

  return null;
}
