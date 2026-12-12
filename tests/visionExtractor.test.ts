import { describe, it, expect, vi } from 'vitest';
import {
  parseVisionJsonPayload,
  cleanRawOcrItalianText,
  extractLabelFromImage,
} from '../src/services/visionExtractor';

describe('Italian Vision & Keyless Local OCR Extractor', () => {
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

  it('isolates the Italian Ingredienti block from noisy package OCR and preserves package badges', () => {
    const noisyBackOfPack = `
      BISCOTTI GOLOSI
      Prodotto 100% vegetale - Adatto ai vegani
      INGREDIENTI: farina di frumento, zucchero, olio di girasole, emulsionante: E471, sale.
      Conservare in luogo fresco e asciutto. Peso netto 250 g. Valori nutrizionali medi per 100g.
    `;

    const cleaned = cleanRawOcrItalianText(noisyBackOfPack);

    expect(cleaned.ingredientsTextIt).toContain('farina di frumento');
    expect(cleaned.ingredientsTextIt).toContain('E471');
    expect(cleaned.ingredientsTextIt).not.toContain('Peso netto');
    expect(cleaned.badges).toContain('vegan');
  });

  it('automatically falls back to free keyless Italian OCR when no Gemini API key is set', async () => {
    const fakeLocalOcr = vi
      .fn()
      .mockResolvedValue('Ingredienti: farina di grano tenero, acqua, strutto, sale.');

    const outcome = await extractLabelFromImage(
      {
        base64Image: 'ZmFrZQ==',
        mimeType: 'image/jpeg',
        apiKey: '',
      },
      fetch,
      fakeLocalOcr
    );

    expect(fakeLocalOcr).toHaveBeenCalledOnce();
    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      expect(outcome.data.ingredientsTextIt).toContain('strutto');
      expect(outcome.engine).toBe('local_ocr');
    }
  });

  it('uses Gemini Vision API when an API key is provided', async () => {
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
      expect(outcome.engine).toBe('gemini_vision');
    }
  });
});
