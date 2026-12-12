import { createWorker } from 'tesseract.js';
import type { PackageBadge } from '../types/halal';
import { parseItalianLabel } from '../engine/normalizer';
import { isLikelyFoodOrCosmeticLabel } from '../engine/labelValidator';

const VALID_BADGES = new Set<PackageBadge>([
  'vegan',
  'vegetarian',
  'halal_certified',
  'kosher',
  'dop',
  'igp',
]);

export interface ExtractedVisionLabel {
  readonly isFoodOrCosmetic?: boolean;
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
      readonly errorCode: 'ocr_failed' | 'no_ingredients_found' | 'not_food_or_cosmetic';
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
    isFoodOrCosmetic?: unknown;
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
    isFoodOrCosmetic:
      typeof parsed.isFoodOrCosmetic === 'boolean' ? parsed.isFoodOrCosmetic : undefined,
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
  const ingMatch = collapsed.match(/(?:ingredienti|ingredients|inci)\s*[:\-]?\s*(.+)$/i);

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

const VISION_PROMPT = `You are inspecting a photo to check food or cosmetic (INCI) ingredients.
First check if this image is actually a food or cosmetic product/ingredient label. If it is computer code, a screenshot, electronics, a receipt, a person, or random non-food/non-cosmetic object, set "isFoodOrCosmetic": false and "ingredientsTextIt": "".
Return ONLY valid JSON with this exact shape:
{
  "isFoodOrCosmetic": true,
  "productName": "product name if visible or empty string",
  "brand": "brand name if visible or empty string",
  "ingredientsTextIt": "exact Italian or INCI ingredient list",
  "badges": ["vegan", "vegetarian", "halal_certified", "kosher", "dop", "igp"]
}`;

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
          if (extracted.isFoodOrCosmetic === false) {
            return {
              ok: false,
              errorCode: 'not_food_or_cosmetic',
              message: 'This image does not appear to be a food or cosmetic ingredient label.',
            };
          }
          if (extracted.ingredientsTextIt) {
            const parsed = parseItalianLabel(extracted.ingredientsTextIt);
            if (!isLikelyFoodOrCosmeticLabel(extracted.ingredientsTextIt, parsed.clauses)) {
              return {
                ok: false,
                errorCode: 'not_food_or_cosmetic',
                message: 'This image does not contain a food or cosmetic ingredient list.',
              };
            }
            return { ok: true, engine: 'gemini_vision', data: extracted };
          }
        }
      }
    } catch {
      // Fall through to local OCR
    }
  }

  try {
    const rawOcrText = await localOcrImpl(params.base64Image, params.mimeType);
    const cleaned = cleanRawOcrItalianText(rawOcrText);
    if (!cleaned.ingredientsTextIt || cleaned.ingredientsTextIt.length < 4) {
      return {
        ok: false,
        errorCode: 'no_ingredients_found',
        message:
          'Could not detect readable ingredient text. Please upload a clear photo of a food or cosmetic label.',
      };
    }

    const parsed = parseItalianLabel(cleaned.ingredientsTextIt);
    if (!isLikelyFoodOrCosmeticLabel(cleaned.ingredientsTextIt, parsed.clauses)) {
      return {
        ok: false,
        errorCode: 'not_food_or_cosmetic',
        message:
          'Not a food or cosmetic item — no valid Italian food or INCI cosmetic ingredients were detected in this image.',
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
      message: err instanceof Error ? err.message : 'Could not run OCR on this image.',
    };
  }
}
