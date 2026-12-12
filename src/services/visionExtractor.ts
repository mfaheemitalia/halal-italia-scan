import { createWorker } from 'tesseract.js';
import type { PackageBadge } from '../types/halal';
import { parseItalianLabel } from '../engine/normalizer';

const VALID_BADGES = new Set<PackageBadge>([
  'vegan',
  'vegetarian',
  'halal_certified',
  'kosher',
  'dop',
  'igp',
]);

export interface ExtractedVisionLabel {
  readonly productName?: string;
  readonly brand?: string;
  readonly ingredientsTextIt: string;
  readonly badges: readonly PackageBadge[];
}

export type VisionOutcome =
  | {
      readonly ok: true;
      readonly engine: 'gemini_vision' | 'local_ocr';
      readonly data: ExtractedVisionLabel;
    }
  | {
      readonly ok: false;
      readonly errorCode: 'ocr_failed' | 'no_ingredients_found';
      readonly message: string;
    };

export type LocalOcrRunner = (base64Image: string, mimeType: string) => Promise<string>;

export function parseVisionJsonPayload(rawText: string): ExtractedVisionLabel {
  const stripped = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  const parsed = JSON.parse(stripped) as {
    productName?: unknown;
    brand?: unknown;
    ingredientsTextIt?: unknown;
    badges?: unknown;
  };

  const badges: PackageBadge[] = Array.isArray(parsed.badges)
    ? parsed.badges.filter(
        (b): b is PackageBadge => typeof b === 'string' && VALID_BADGES.has(b as PackageBadge)
      )
    : [];

  return {
    productName: typeof parsed.productName === 'string' ? parsed.productName.trim() : undefined,
    brand: typeof parsed.brand === 'string' ? parsed.brand.trim() : undefined,
    ingredientsTextIt:
      typeof parsed.ingredientsTextIt === 'string' ? parsed.ingredientsTextIt.trim() : '',
    badges,
  };
}

const END_OF_INGREDIENTS_MARKERS =
  /\b(?:conservare\s+in|da\s+consumarsi|valori\s+nutrizionali|informazioni\s+nutrizionali|peso\s+netto|prodotto\s+e\s+confezionato|nello\s+stabilimento)\b/i;

export function cleanRawOcrItalianText(rawOcr: string): ExtractedVisionLabel {
  const fullNormalized = rawOcr.replace(/\r\n/g, '\n').trim();
  const fullParsedForBadges = parseItalianLabel(fullNormalized);

  const collapsed = fullNormalized.replace(/\s+/g, ' ').trim();
  const ingMatch = collapsed.match(/ingredienti\s*[:\-]?\s*(.+)$/i);

  let slice = ingMatch ? `Ingredienti: ${ingMatch[1]}` : collapsed;
  const endMarkerMatch = slice.match(END_OF_INGREDIENTS_MARKERS);
  if (endMarkerMatch && typeof endMarkerMatch.index === 'number' && endMarkerMatch.index > 12) {
    slice = slice.slice(0, endMarkerMatch.index).trim();
  }

  return {
    ingredientsTextIt: slice,
    badges: fullParsedForBadges.detectedBadges,
  };
}

async function defaultLocalItalianOcr(base64Image: string, mimeType: string): Promise<string> {
  const worker = await createWorker('ita');
  try {
    const dataUrl = `data:${mimeType || 'image/jpeg'};base64,${base64Image}`;
    const result = await worker.recognize(dataUrl);
    return result.data.text ?? '';
  } finally {
    await worker.terminate();
  }
}

const VISION_PROMPT = `You are reading an Italian food product package or ingredient label photo.
Return ONLY valid JSON with this exact shape:
{
  "productName": "product name if visible or empty string",
  "brand": "brand name if visible or empty string",
  "ingredientsTextIt": "exact Italian ingredient list including surface treatments like 'Trattato con alcol etilico in superficie'",
  "badges": ["vegan", "vegetarian", "halal_certified", "kosher", "dop", "igp"]
}
Only include badges that are clearly visible on the packaging (e.g., V-Label/Vegano/100% Vegetale -> "vegan", Halal Italia/WHA -> "halal_certified", DOP -> "dop").`;

export async function extractLabelFromImage(
  params: {
    readonly base64Image: string;
    readonly mimeType: string;
    readonly apiKey: string;
  },
  fetchImpl: typeof fetch = fetch,
  localOcrImpl: LocalOcrRunner = defaultLocalItalianOcr
): Promise<VisionOutcome> {
  const trimmedKey = params.apiKey.trim();

  if (trimmedKey) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      trimmedKey
    )}`;

    try {
      const response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: VISION_PROMPT },
                {
                  inlineData: {
                    mimeType: params.mimeType || 'image/jpeg',
                    data: params.base64Image,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json',
          },
        }),
      });

      if (response.ok) {
        const json = (await response.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
          }>;
        };

        const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
        if (rawText) {
          const extracted = parseVisionJsonPayload(rawText);
          if (extracted.ingredientsTextIt) {
            return { ok: true, engine: 'gemini_vision', data: extracted };
          }
        }
      }
    } catch {
      // Fall through to free local Italian OCR if Gemini fails
    }
  }

  // Free built-in Italian OCR (zero API key needed)
  try {
    const rawOcrText = await localOcrImpl(params.base64Image, params.mimeType);
    const cleaned = cleanRawOcrItalianText(rawOcrText);
    if (!cleaned.ingredientsTextIt || cleaned.ingredientsTextIt.length < 4) {
      return {
        ok: false,
        errorCode: 'no_ingredients_found',
        message:
          'Could not detect readable Italian text in this photo. Try cropping closer to the Ingredienti list.',
      };
    }
    return {
      ok: true,
      engine: 'local_ocr',
      data: cleaned,
    };
  } catch (err) {
    return {
      ok: false,
      errorCode: 'ocr_failed',
      message: err instanceof Error ? err.message : 'Could not run Italian OCR on this image.',
    };
  }
}
