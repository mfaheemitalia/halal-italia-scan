import { describe, it, expect, vi } from 'vitest';
import { fetchItalianProductByBarcode, mapOffProductToAnalyzeInput } from '../src/services/openFoodFacts';

describe('Open Food Facts Italy barcode client', () => {
  it('maps Italian ingredient text, brand, and vegan/halal tags from Open Food Facts payload', () => {
    const mapped = mapOffProductToAnalyzeInput('8000500037560', {
      status: 1,
      product: {
        product_name_it: 'Crema Spalmabile alle Nocciole',
        brands: 'Ferrero, Nutella',
        ingredients_text_it:
          'Zucchero, olio di palma, nocciole 13%, latte scremato in polvere, cacao magro, emulsionanti: lecitine (soia), vanillina.',
        labels_tags: ['en:gluten-free', 'en:vegetarian'],
        ingredients_analysis_tags: ['en:palm-oil', 'en:non-vegan', 'en:vegetarian'],
      },
    });

    expect(mapped).not.toBeNull();
    expect(mapped?.productName).toBe('Crema Spalmabile alle Nocciole');
    expect(mapped?.brand).toContain('Ferrero');
    expect(mapped?.badges).toContain('vegetarian');
    expect(mapped?.ingredientsTextIt).toContain('lecitine (soia)');
  });

  it('detects vegan and halal certification badges from Open Food Facts tags', () => {
    const mapped = mapOffProductToAnalyzeInput('8001234567890', {
      status: 1,
      product: {
        product_name: 'Croissant Vegetale',
        ingredients_text: 'Farina di frumento, acqua, E471.',
        labels_tags: ['en:vegan', 'en:halal'],
        ingredients_analysis_tags: ['en:vegan'],
      },
    });

    expect(mapped?.badges).toContain('vegan');
    expect(mapped?.badges).toContain('halal_certified');
  });

  it('returns null cleanly when Open Food Facts reports status 0 (product not found)', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ status: 0 }),
    });

    const res = await fetchItalianProductByBarcode('00000000', mockFetch as unknown as typeof fetch);
    expect(res).toBeNull();
  });
});
