export interface ItalianBrandRule {
  readonly id: string;
  readonly brandDisplayName: string;
  readonly brandPatterns: readonly string[];
  readonly productPatterns?: readonly string[];
  readonly excludedProductPatterns?: readonly string[];
  readonly plantOriginAdditives: readonly string[];
  readonly explanationKey: string;
}

/**
 * Curated public disclosures from major Italian supermarket manufacturers
 * regarding plant-derived emulsifiers (E471, lecithins) when alcohol is absent.
 */
export const ITALIAN_BRAND_RULES: readonly ItalianBrandRule[] = [
  {
    id: 'brand_ferrero_nutella_kinder',
    brandDisplayName: 'Ferrero / Kinder / Nutella',
    brandPatterns: ['ferrero', 'nutella', 'kinder'],
    excludedProductPatterns: ['fiesta', 'mon cheri', 'mon chéri', 'pocket coffee al liquore'],
    plantOriginAdditives: ['E471', 'E322', 'E422'],
    explanationKey: 'rule.brand_ferrero_plant',
  },
  {
    id: 'brand_loacker',
    brandDisplayName: 'Loacker',
    brandPatterns: ['loacker'],
    plantOriginAdditives: ['E322', 'E471'],
    explanationKey: 'rule.brand_loacker_plant',
  },
  {
    id: 'brand_barilla_pasta',
    brandDisplayName: 'Barilla (Linea Classica / Semola)',
    brandPatterns: ['barilla'],
    excludedProductPatterns: ['tortellini', 'ragu', 'ragù'],
    plantOriginAdditives: ['E471', 'E322'],
    explanationKey: 'rule.brand_barilla_plant',
  },
];

export function findMatchingBrandRule(
  brand?: string,
  productName?: string
): ItalianBrandRule | undefined {
  const combined = `${brand ?? ''} ${productName ?? ''}`.toLowerCase().trim();
  if (!combined) return undefined;

  return ITALIAN_BRAND_RULES.find((rule) => {
    const matchesBrand = rule.brandPatterns.some((bp) => combined.includes(bp));
    if (!matchesBrand) return false;

    if (
      rule.excludedProductPatterns &&
      rule.excludedProductPatterns.some((ex) => combined.includes(ex))
    ) {
      return false;
    }

    if (
      rule.productPatterns &&
      !rule.productPatterns.some((pp) => combined.includes(pp))
    ) {
      return false;
    }

    return true;
  });
}
