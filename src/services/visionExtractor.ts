import type { PackageBadge } from '../types/halal';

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
  | { readonly ok: true; readonly data: ExtractedVisionLabel }
  | {
      readonly ok: false;
      readonly errorCode: 'missing_api_key' | 'api_error' | 'no_ingredients_found';
      readonly message: string;
    };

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
  fetchImpl: typeof fetch = fetch
): Promise<VisionOutcome> {
  const trimmedKey = params.apiKey.trim();
  if (!trimmedKey) {
    return {
      ok: false,
      errorCode: 'missing_api_key',
      message: 'Configure your Gemini API key in Settings to extract Italian text from photos.',
    };
  }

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

    if (!response.ok) {
      return {
        ok: false,
        errorCode: 'api_error',
        message: `Vision API returned HTTP ${response.status}`,
      };
    }

    const json = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    if (!rawText) {
      return {
        ok: false,
        errorCode: 'no_ingredients_found',
        message: 'Could not read Italian ingredient text from the photo.',
      };
    }

    const extracted = parseVisionJsonPayload(rawText);
    if (!extracted.ingredientsTextIt) {
      return {
        ok: false,
        errorCode: 'no_ingredients_found',
        message: 'No Italian ingredients were detected in this image.',
      };
    }

    return { ok: true, data: extracted };
  } catch (err) {
    return {
      ok: false,
      errorCode: 'api_error',
      message: err instanceof Error ? err.message : 'Unexpected Vision API error',
    };
  }
}
