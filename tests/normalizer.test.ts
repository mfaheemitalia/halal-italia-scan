import { describe, it, expect } from 'vitest';
import { parseItalianLabel } from '../src/engine/normalizer';

describe('parseItalianLabel', () => {
  it('strips "Ingredienti:" prefix, preserves parenthetical commas, and separates "Può contenere"', () => {
    const label =
      'Ingredienti: zucchero, olio di palma, emulsionanti: lecitine (soia, girasole), aromi. Può contenere tracce di arachidi, latte.';

    const parsed = parseItalianLabel(label);

    expect(parsed.clauses.map((c) => c.raw)).toEqual([
      'zucchero',
      'olio di palma',
      'lecitine (soia, girasole)',
      'aromi',
    ]);
    expect(parsed.clauses[2].qualifier).toBe('soia, girasole');
    expect(parsed.mayContainText).toContain('arachidi');
  });

  it('captures Italian surface alcohol treatment sentences after a period', () => {
    const panBauletto =
      "Ingredienti: farina di grano tenero tipo '0' 66,5%, acqua, lievito, sale. Trattato con alcol etilico in superficie. Può contenere soia.";

    const parsed = parseItalianLabel(panBauletto);

    const surfaceClause = parsed.clauses.find((c) =>
      c.normalizedMain.includes('trattato con alcol etilico')
    );
    expect(surfaceClause).toBeDefined();
    expect(surfaceClause?.isSurfaceTreatment).toBe(true);
  });

  it('detects explicit Italian vegan claims printed in the label text', () => {
    const label =
      'Ingredienti: farina di frumento, emulsionante: E471. Prodotto 100% vegetale, adatto ai vegani.';

    const parsed = parseItalianLabel(label);

    expect(parsed.detectedBadges).toContain('vegan');
  });
});
