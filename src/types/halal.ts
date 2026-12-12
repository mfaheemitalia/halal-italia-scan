export type AppLanguage = 'en' | 'it' | 'ar' | 'ur';

export type VerdictStatus = 'halal' | 'haram' | 'unconfirmed' | 'not_applicable';

export type OriginSource =
  | 'plant'
  | 'animal'
  | 'insect'
  | 'alcohol'
  | 'synthetic_mineral'
  | 'dairy_egg'
  | 'fish'
  | 'unconfirmed';

export type PackageBadge =
  | 'vegan'
  | 'vegetarian'
  | 'halal_certified'
  | 'kosher'
  | 'dop'
  | 'igp';

export type ResolutionMethod =
  | 'label_qualifier'
  | 'vegan_badge'
  | 'vegetarian_badge'
  | 'halal_badge'
  | 'kosher_badge'
  | 'dop_law'
  | 'brand_rule'
  | 'ingredient_rule'
  | 'default_safe';

export interface AnalyzedIngredient {
  readonly rawItalianText: string;
  readonly normalizedToken: string;
  readonly matchedRuleId?: string;
  readonly eNumber?: string;
  readonly status: VerdictStatus;
  readonly origin: OriginSource;
  readonly resolvedBy: ResolutionMethod;
  readonly explanationKey: string;
}

export interface AnalyzeInput {
  readonly productName?: string;
  readonly brand?: string;
  readonly barcode?: string;
  readonly ingredientsTextIt: string;
  readonly badges?: readonly PackageBadge[];
  readonly source: 'photo' | 'barcode' | 'manual' | 'sample';
}

export interface ScanResult {
  readonly id: string;
  readonly scannedAtIso: string;
  readonly productName: string;
  readonly brand?: string;
  readonly barcode?: string;
  readonly source: 'photo' | 'barcode' | 'manual' | 'sample';
  readonly overallStatus: VerdictStatus;
  readonly summaryReasonKey: string;
  readonly badges: readonly PackageBadge[];
  readonly rawIngredientsIt: string;
  readonly ingredients: readonly AnalyzedIngredient[];
  readonly dopNotice?: {
    readonly consortiumName: string;
    readonly explanationKey: string;
  };
  readonly brandNotice?: {
    readonly brandName: string;
    readonly explanationKey: string;
  };
}
