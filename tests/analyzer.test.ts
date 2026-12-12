import { describe, it, expect } from 'vitest';
import { analyzeItalianProduct } from '../src/engine/analyzer';

describe('analyzeItalianProduct — 3-Layer Italian Halal & Plant/Animal Engine', () => {
  it('marks explicit pork ingredients (strutto) and insect dye (E120 carminio) as haram with animal/insect origin', () => {
    const result = analyzeItalianProduct({
      productName: 'Piadina Tradizionale',
      ingredientsTextIt: 'Ingredienti: farina di grano tenero, acqua, strutto, sale, colorante: E120.',
      source: 'manual',
    });

    expect(result.overallStatus).toBe('haram');
    const strutto = result.ingredients.find((i) => i.rawItalianText.includes('strutto'));
    const e120 = result.ingredients.find((i) => i.rawItalianText.includes('E120'));
    expect(strutto?.status).toBe('haram');
    expect(strutto?.origin).toBe('animal');
    expect(e120?.status).toBe('haram');
    expect(e120?.origin).toBe('insect');
  });

  it('flags Italian packaged bread treated with surface ethyl alcohol as haram (alcohol)', () => {
    const result = analyzeItalianProduct({
      productName: 'Pan Bauletto Bianco',
      brand: 'Mulino Bianco',
      ingredientsTextIt:
        "Ingredienti: farina di grano tenero 66,5%, acqua, olio di girasole, lievito, sale. Trattato con alcol etilico in superficie.",
      source: 'photo',
    });

    expect(result.overallStatus).toBe('haram');
    const alcoholItem = result.ingredients.find((i) => i.origin === 'alcohol');
    expect(alcoholItem).toBeDefined();
    expect(alcoholItem?.status).toBe('haram');
  });

  it('marks unmarked E471 as unconfirmed when no plant qualifier, vegan badge, or brand rule exists', () => {
    const result = analyzeItalianProduct({
      productName: 'Cornetto Classico',
      brand: 'Marca Sconosciuta',
      ingredientsTextIt:
        'Ingredienti: farina di frumento, zucchero, margarina, emulsionanti: mono- e digliceridi degli acidi grassi (E471).',
      source: 'photo',
    });

    expect(result.overallStatus).toBe('unconfirmed');
    const e471 = result.ingredients.find((i) => i.eNumber === 'E471');
    expect(e471?.status).toBe('unconfirmed');
    expect(e471?.origin).toBe('unconfirmed');
  });

  it('resolves E471 to plant (halal) when parenthetical Italian text states vegetable origin', () => {
    const result = analyzeItalianProduct({
      productName: 'Biscotti Dorati',
      ingredientsTextIt:
        'Ingredienti: farina di frumento, zucchero, emulsionanti: mono- e digliceridi degli acidi grassi (di origine vegetale).',
      source: 'photo',
    });

    expect(result.overallStatus).toBe('halal');
    const e471 = result.ingredients.find((i) => i.eNumber === 'E471');
    expect(e471?.status).toBe('halal');
    expect(e471?.origin).toBe('plant');
    expect(e471?.resolvedBy).toBe('label_qualifier');
  });

  it('resolves E471 and E422 to plant (halal) when package carries a Vegan badge (and no alcohol)', () => {
    const result = analyzeItalianProduct({
      productName: 'Croissant Vegano',
      ingredientsTextIt:
        'Ingredienti: farina di grano, acqua, umettante: glicerolo (E422), emulsionante: E471.',
      badges: ['vegan'],
      source: 'barcode',
    });

    expect(result.overallStatus).toBe('halal');
    const e471 = result.ingredients.find((i) => i.eNumber === 'E471');
    const e422 = result.ingredients.find((i) => i.eNumber === 'E422');
    expect(e471?.origin).toBe('plant');
    expect(e471?.resolvedBy).toBe('vegan_badge');
    expect(e422?.origin).toBe('plant');
  });

  it('applies Italian DOP consortium law to Parmigiano Reggiano DOP even when label only prints "caglio"', () => {
    const result = analyzeItalianProduct({
      productName: 'Parmigiano Reggiano DOP',
      ingredientsTextIt: 'Ingredienti: latte, sale, caglio.',
      badges: ['dop'],
      source: 'photo',
    });

    expect(result.dopNotice).toBeDefined();
    const caglio = result.ingredients.find((i) => i.normalizedToken.includes('caglio'));
    expect(caglio?.origin).toBe('animal');
    expect(caglio?.resolvedBy).toBe('dop_law');
    expect(result.overallStatus).toBe('haram');
  });

  it('resolves microbial rennet (caglio microbico) as plant/microbial halal', () => {
    const result = analyzeItalianProduct({
      productName: 'Mozzarella Fresca',
      ingredientsTextIt: 'Ingredienti: latte pastorizzato, sale, caglio microbico, correttore di acidità: acido citrico.',
      source: 'photo',
    });

    expect(result.overallStatus).toBe('halal');
    const caglio = result.ingredients.find((i) => i.normalizedToken.includes('caglio'));
    expect(caglio?.status).toBe('halal');
    expect(caglio?.origin).toBe('plant');
  });

  it('recognizes confusingly named plant/fermentation ingredients (burro di cacao, acido lattico, cremor tartaro) as halal', () => {
    const result = analyzeItalianProduct({
      productName: 'Cioccolato Fondente Extra',
      ingredientsTextIt:
        'Ingredienti: pasta di cacao, zucchero, burro di cacao, emulsionante: lecitina di soia, acido lattico, cremor tartaro.',
      source: 'photo',
    });

    expect(result.overallStatus).toBe('halal');
    const burroCacao = result.ingredients.find((i) => i.normalizedToken.includes('burro di cacao'));
    expect(burroCacao?.status).toBe('halal');
    expect(burroCacao?.origin).toBe('plant');
  });

  it('treats plain "gelatina alimentare" as haram animal unless fish/plant or Halal certified', () => {
    const plainGelatin = analyzeItalianProduct({
      productName: 'Caramelle Gommose',
      ingredientsTextIt: 'Ingredienti: sciroppo di glucosio, zucchero, gelatina alimentare, acido citrico.',
      source: 'photo',
    });
    expect(plainGelatin.overallStatus).toBe('haram');

    const fishGelatin = analyzeItalianProduct({
      productName: 'Caramelle Gommose Pesce',
      ingredientsTextIt: 'Ingredienti: sciroppo di glucosio, zucchero, gelatina di pesce, acido citrico.',
      source: 'photo',
    });
    expect(fishGelatin.overallStatus).toBe('halal');
    expect(fishGelatin.ingredients.find((i) => i.normalizedToken.includes('gelatina'))?.origin).toBe('fish');
  });

  it('rejects pasted or OCR-extracted source code as not_applicable instead of marking it halal', () => {
    const codeResult = analyzeItalianProduct({
      productName: 'Prodotto Scansionato',
      ingredientsTextIt: `import React from 'react';
const total = items.map((x) => x.price).reduce((a, b) => a + b, 0);
export function renderWidget() { return <div>Hello World</div>; }`,
      source: 'photo',
    });

    expect(codeResult.overallStatus).toBe('not_applicable');
    expect(codeResult.ingredients).toHaveLength(0);
  });

  it('rejects random non-food/non-cosmetic text (e.g. store receipt or prose) as not_applicable', () => {
    const receiptResult = analyzeItalianProduct({
      productName: 'Scontrino',
      ingredientsTextIt:
        'Documento commerciale di vendita o prestazione. Pagamento carta di credito Euro 42,50. Grazie e arrivederci.',
      source: 'photo',
    });

    expect(receiptResult.overallStatus).toBe('not_applicable');
  });

  it('accepts valid cosmetic INCI labels and flags CI 75470 (carmine) or Sodium Tallowate while allowing plant emollients', () => {
    const cleanCream = analyzeItalianProduct({
      productName: 'Crema Idratante Viso',
      ingredientsTextIt:
        'Ingredients: Aqua, Glycerin, Cetearyl Alcohol, Butyrospermum Parkii Butter, Tocopherol, Citric Acid.',
      badges: ['vegan'],
      source: 'photo',
    });
    expect(cleanCream.overallStatus).toBe('halal');

    const carmineLipstick = analyzeItalianProduct({
      productName: 'Rossetto Rosso',
      ingredientsTextIt:
        'Ingredients: Ricinus Communis Seed Oil, Cera Alba, Tocopherol, CI 75470, Parfum.',
      source: 'photo',
    });
    expect(carmineLipstick.overallStatus).toBe('haram');
  });
});
