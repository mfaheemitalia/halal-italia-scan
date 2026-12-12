import { describe, it, expect, vi } from 'vitest';
import { parseVisionJsonPayload, extractLabelFromImage } from '../src/services/visionExtractor';

describe('Gemini Vision Italian label extractor', () => {
  it('parses structured JSON wrapped in markdown fences and filters valid badges', () => {
    const rawModelText = `\`\`\`json
{
  "productName": "Frollini al Cacao",
  "brand": "Conad",
  "ingredientsTextIt": "Ingredienti: farina di frumento, zucchero, burro, emulsionante: E471.",
  "badges": ["vegan", "unknown_badge"]
}
\`\`\``;

    const parsed = parseVisionJsonPayload(rawModelText);

    expect(parsed.productName).toBe('Frollini al Cacao');
    expect(parsed.brand).toBe('Conad');
    expect(parsed.ingredientsTextIt).toContain('E471');
    expect(parsed.badges).toEqual(['vegan']);
  });

  it('returns a clear missing_api_key error when no Gemini API key is configured', async () => {
    const outcome = await extractLabelFromImage({
      base64Image: 'ZmFrZQ==',
      mimeType: 'image/jpeg',
      apiKey: '',
    });

    expect(outcome.ok).toBe(false);
    if (!outcome.ok) {
      expect(outcome.errorCode).toBe('missing_api_key');
    }
  });

  it('extracts Italian ingredients from Gemini Vision API response', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    productName: 'Taralli Pugliesi',
                    brand: 'Forno Italia',
                    ingredientsTextIt: 'Farina di grano tenero, vino bianco, olio di oliva, sale.',
                    badges: [],
                  }),
                },
              ],
            },
          },
        ],
      }),
    });

    const outcome = await extractLabelFromImage(
      {
        base64Image: 'ZmFrZQ==',
        mimeType: 'image/jpeg',
        apiKey: 'test-key-123',
      },
      mockFetch as unknown as typeof fetch
    );

    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      expect(outcome.data.productName).toBe('Taralli Pugliesi');
      expect(outcome.data.ingredientsTextIt).toContain('vino bianco');
    }
  });
});
