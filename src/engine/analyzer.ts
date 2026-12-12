import type {
  AnalyzeInput,
  AnalyzedIngredient,
  OriginSource,
  PackageBadge,
  ResolutionMethod,
  ScanResult,
  VerdictStatus,
} from '../types/halal';
import { ITALIAN_INGREDIENT_RULES, type IngredientRule } from '../data/italianIngredients';
import { findMatchingDopRule, type ItalianDopRule } from '../data/italianDopRules';
import { findMatchingBrandRule, type ItalianBrandRule } from '../data/italianBrands';
import { parseItalianLabel, type ParsedClause } from './normalizer';
import { isLikelyFoodOrCosmeticLabel } from './labelValidator';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function matchesItalianPattern(text: string, pattern: string): boolean {
  const escaped = escapeRegex(pattern.toLowerCase());
  const regex = new RegExp(`(?:^|[^a-z0-9àèéìòù])${escaped}(?:$|[^a-z0-9àèéìòù])`, 'i');
  return regex.test(text);
}

function inferBasicSafeOrigin(normalizedFull: string): OriginSource {
  if (
    /\b(?:latte|burro|panna|yogurt|lattosio|siero di latte|caseina|mascarpone|ricotta|uova|uovo|albume|tuorlo|lisozima)\b/.test(
      normalizedFull
    )
  ) {
    return 'dairy_egg';
  }

  if (/\b(?:tonno|salmone|merluzzo|acciughe|alici|sgombro|pesce|gamberi|calamari)\b/.test(normalizedFull)) {
    return 'fish';
  }

  if (
    /\b(?:acqua|sale|sale marino|bicarbonato|carbonati di sodio|carbonati di ammonio|acido citrico|acido ascorbico|difosfati)\b/.test(
      normalizedFull
    )
  ) {
    return 'synthetic_mineral';
  }

  return 'plant';
}

function extractENumber(text: string, fallback?: string): string | undefined {
  const match = text.match(/\b(e\s*\d{3,4}[a-f]?)\b/i);
  if (match) {
    return match[1].replace(/\s+/g, '').toUpperCase();
  }
  return fallback;
}

const PLANT_QUALIFIER_PATTERNS = [
  'origine vegetale',
  'vegetale',
  'vegetali',
  'soia',
  'girasole',
  'colza',
  'palma',
  'mais',
  'cocco',
  'oliva',
  'pisello',
];

const ANIMAL_QUALIFIER_PATTERNS = [
  'origine animale',
  'suino',
  'suina',
  'maiale',
  'bovino',
  'bovina',
  'vitello',
  'agnello',
  'sego',
  'strutto',
];

function evaluateClause(
  clause: ParsedClause,
  badges: readonly PackageBadge[],
  dopRule?: ItalianDopRule,
  brandRule?: ItalianBrandRule
): AnalyzedIngredient {
  const rule: IngredientRule | undefined = ITALIAN_INGREDIENT_RULES.find(
    (r) =>
      r.patterns.some((p) => matchesItalianPattern(clause.normalizedFull, p)) ||
      r.patterns.some((p) => matchesItalianPattern(clause.normalizedMain, p))
  );

  if (!rule) {
    return {
      rawItalianText: clause.raw,
      normalizedToken: clause.normalizedMain || clause.normalizedFull,
      eNumber: extractENumber(clause.raw),
      status: 'halal',
      origin: inferBasicSafeOrigin(clause.normalizedFull),
      resolvedBy: 'default_safe',
      explanationKey: 'rule.default_safe',
    };
  }

  const eNumber = extractENumber(clause.raw, rule.eNumber);
  const qualifierLower = (clause.qualifier ?? '').toLowerCase();
  const hasHalalCert = badges.includes('halal_certified');
  const hasVegan = badges.includes('vegan');
  const hasVegetarian = badges.includes('vegetarian');
  const hasKosher = badges.includes('kosher');

  switch (rule.behavior) {
    case 'always_haram':
      return {
        rawItalianText: clause.raw,
        normalizedToken: clause.normalizedMain || clause.normalizedFull,
        matchedRuleId: rule.id,
        eNumber,
        status: 'haram',
        origin: rule.defaultOrigin,
        resolvedBy: 'ingredient_rule',
        explanationKey: rule.explanationKey,
      };

    case 'always_halal':
      return {
        rawItalianText: clause.raw,
        normalizedToken: clause.normalizedMain || clause.normalizedFull,
        matchedRuleId: rule.id,
        eNumber,
        status: 'halal',
        origin: rule.defaultOrigin,
        resolvedBy: 'ingredient_rule',
        explanationKey: rule.explanationKey,
      };

    case 'haram_unless_halal_certified':
      if (hasHalalCert) {
        return {
          rawItalianText: clause.raw,
          normalizedToken: clause.normalizedMain || clause.normalizedFull,
          matchedRuleId: rule.id,
          eNumber,
          status: 'halal',
          origin: rule.defaultOrigin,
          resolvedBy: 'halal_badge',
          explanationKey: 'rule.resolved_by_halal_cert',
        };
      }
      return {
        rawItalianText: clause.raw,
        normalizedToken: clause.normalizedMain || clause.normalizedFull,
        matchedRuleId: rule.id,
        eNumber,
        status: 'haram',
        origin: rule.defaultOrigin,
        resolvedBy: 'ingredient_rule',
        explanationKey: rule.explanationKey,
      };

    case 'gelatin_check': {
      if (qualifierLower.includes('vegetal')) {
        return {
          rawItalianText: clause.raw,
          normalizedToken: clause.normalizedMain || clause.normalizedFull,
          matchedRuleId: rule.id,
          eNumber,
          status: 'halal',
          origin: 'plant',
          resolvedBy: 'label_qualifier',
          explanationKey: 'rule.plant_gelling',
        };
      }
      if (qualifierLower.includes('pesce')) {
        return {
          rawItalianText: clause.raw,
          normalizedToken: clause.normalizedMain || clause.normalizedFull,
          matchedRuleId: rule.id,
          eNumber,
          status: 'halal',
          origin: 'fish',
          resolvedBy: 'label_qualifier',
          explanationKey: 'rule.gelatina_pesce',
        };
      }
      if (hasVegan) {
        return {
          rawItalianText: clause.raw,
          normalizedToken: clause.normalizedMain || clause.normalizedFull,
          matchedRuleId: rule.id,
          eNumber,
          status: 'halal',
          origin: 'plant',
          resolvedBy: 'vegan_badge',
          explanationKey: 'rule.resolved_by_vegan',
        };
      }
      if (hasHalalCert) {
        return {
          rawItalianText: clause.raw,
          normalizedToken: clause.normalizedMain || clause.normalizedFull,
          matchedRuleId: rule.id,
          eNumber,
          status: 'halal',
          origin: 'animal',
          resolvedBy: 'halal_badge',
          explanationKey: 'rule.resolved_by_halal_cert',
        };
      }
      return {
        rawItalianText: clause.raw,
        normalizedToken: clause.normalizedMain || clause.normalizedFull,
        matchedRuleId: rule.id,
        eNumber,
        status: 'haram',
        origin: 'animal',
        resolvedBy: 'ingredient_rule',
        explanationKey: rule.explanationKey,
      };
    }

    case 'rennet_check': {
      if (
        qualifierLower.includes('microbic') ||
        qualifierLower.includes('vegetal') ||
        qualifierLower.includes('cardo')
      ) {
        return {
          rawItalianText: clause.raw,
          normalizedToken: clause.normalizedMain || clause.normalizedFull,
          matchedRuleId: rule.id,
          eNumber,
          status: 'halal',
          origin: 'plant',
          resolvedBy: 'label_qualifier',
          explanationKey: 'rule.caglio_microbico',
        };
      }
      if (hasHalalCert) {
        return {
          rawItalianText: clause.raw,
          normalizedToken: clause.normalizedMain || clause.normalizedFull,
          matchedRuleId: rule.id,
          eNumber,
          status: 'halal',
          origin: 'animal',
          resolvedBy: 'halal_badge',
          explanationKey: 'rule.resolved_by_halal_cert',
        };
      }
      if (dopRule?.mandatesAnimalRennet) {
        return {
          rawItalianText: clause.raw,
          normalizedToken: clause.normalizedMain || clause.normalizedFull,
          matchedRuleId: dopRule.id,
          eNumber,
          status: 'haram',
          origin: 'animal',
          resolvedBy: 'dop_law',
          explanationKey: dopRule.explanationKey,
        };
      }
      if (hasVegan) {
        return {
          rawItalianText: clause.raw,
          normalizedToken: clause.normalizedMain || clause.normalizedFull,
          matchedRuleId: rule.id,
          eNumber,
          status: 'halal',
          origin: 'plant',
          resolvedBy: 'vegan_badge',
          explanationKey: 'rule.resolved_by_vegan',
        };
      }
      if (hasVegetarian || hasKosher) {
        return {
          rawItalianText: clause.raw,
          normalizedToken: clause.normalizedMain || clause.normalizedFull,
          matchedRuleId: rule.id,
          eNumber,
          status: 'halal',
          origin: 'plant',
          resolvedBy: hasVegetarian ? 'vegetarian_badge' : 'kosher_badge',
          explanationKey: 'rule.resolved_by_vegetarian',
        };
      }
      return {
        rawItalianText: clause.raw,
        normalizedToken: clause.normalizedMain || clause.normalizedFull,
        matchedRuleId: rule.id,
        eNumber,
        status: 'unconfirmed',
        origin: 'unconfirmed',
        resolvedBy: 'ingredient_rule',
        explanationKey: rule.explanationKey,
      };
    }

    case 'ambiguous_fat_or_plant': {
      const searchQual = `${qualifierLower} ${clause.normalizedFull}`;
      if (ANIMAL_QUALIFIER_PATTERNS.some((p) => matchesItalianPattern(searchQual, p))) {
        return {
          rawItalianText: clause.raw,
          normalizedToken: clause.normalizedMain || clause.normalizedFull,
          matchedRuleId: rule.id,
          eNumber,
          status: hasHalalCert ? 'halal' : 'haram',
          origin: 'animal',
          resolvedBy: hasHalalCert ? 'halal_badge' : 'label_qualifier',
          explanationKey: hasHalalCert ? 'rule.resolved_by_halal_cert' : 'rule.non_halal_meat',
        };
      }

      if (PLANT_QUALIFIER_PATTERNS.some((p) => matchesItalianPattern(searchQual, p))) {
        return {
          rawItalianText: clause.raw,
          normalizedToken: clause.normalizedMain || clause.normalizedFull,
          matchedRuleId: rule.id,
          eNumber,
          status: 'halal',
          origin: 'plant',
          resolvedBy: 'label_qualifier',
          explanationKey: 'rule.resolved_plant_qualifier',
        };
      }

      if (hasVegan) {
        return {
          rawItalianText: clause.raw,
          normalizedToken: clause.normalizedMain || clause.normalizedFull,
          matchedRuleId: rule.id,
          eNumber,
          status: 'halal',
          origin: 'plant',
          resolvedBy: 'vegan_badge',
          explanationKey: 'rule.resolved_by_vegan',
        };
      }

      if (hasHalalCert) {
        return {
          rawItalianText: clause.raw,
          normalizedToken: clause.normalizedMain || clause.normalizedFull,
          matchedRuleId: rule.id,
          eNumber,
          status: 'halal',
          origin: rule.defaultOrigin === 'insect' ? 'insect' : 'plant',
          resolvedBy: 'halal_badge',
          explanationKey: 'rule.resolved_by_halal_cert',
        };
      }

      if ((hasVegetarian || hasKosher) && rule.defaultOrigin !== 'insect') {
        const method: ResolutionMethod = hasVegetarian ? 'vegetarian_badge' : 'kosher_badge';
        return {
          rawItalianText: clause.raw,
          normalizedToken: clause.normalizedMain || clause.normalizedFull,
          matchedRuleId: rule.id,
          eNumber,
          status: 'halal',
          origin: 'plant',
          resolvedBy: method,
          explanationKey: 'rule.resolved_by_vegetarian',
        };
      }

      if (brandRule && eNumber && brandRule.plantOriginAdditives.includes(eNumber)) {
        return {
          rawItalianText: clause.raw,
          normalizedToken: clause.normalizedMain || clause.normalizedFull,
          matchedRuleId: brandRule.id,
          eNumber,
          status: 'halal',
          origin: 'plant',
          resolvedBy: 'brand_rule',
          explanationKey: brandRule.explanationKey,
        };
      }

      return {
        rawItalianText: clause.raw,
        normalizedToken: clause.normalizedMain || clause.normalizedFull,
        matchedRuleId: rule.id,
        eNumber,
        status: rule.defaultStatus,
        origin: rule.defaultOrigin,
        resolvedBy: 'ingredient_rule',
        explanationKey: rule.explanationKey,
      };
    }
  }
}

function computeSummaryReasonKey(
  overallStatus: VerdictStatus,
  ingredients: readonly AnalyzedIngredient[],
  badges: readonly PackageBadge[]
): string {
  if (overallStatus === 'haram') {
    if (ingredients.some((i) => i.origin === 'alcohol' && i.status === 'haram')) {
      return 'summary.haram_alcohol';
    }
    if (ingredients.some((i) => i.resolvedBy === 'dop_law' && i.status === 'haram')) {
      return 'summary.haram_dop_rennet';
    }
    return 'summary.haram_animal';
  }

  if (overallStatus === 'unconfirmed') {
    return 'summary.unconfirmed_origin';
  }

  if (badges.includes('halal_certified')) {
    return 'summary.halal_certified';
  }
  if (badges.includes('vegan')) {
    return 'summary.halal_vegan_verified';
  }
  return 'summary.halal_permissible';
}

export function analyzeItalianProduct(input: AnalyzeInput): ScanResult {
  const parsed = parseItalianLabel(input.ingredientsTextIt);

  if (!isLikelyFoodOrCosmeticLabel(input.ingredientsTextIt, parsed.clauses)) {
    return {
      id: `scan_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      scannedAtIso: new Date().toISOString(),
      productName: input.productName?.trim() || 'Elemento Non Riconosciuto',
      brand: input.brand?.trim() || undefined,
      barcode: input.barcode?.trim() || undefined,
      source: input.source,
      overallStatus: 'not_applicable',
      summaryReasonKey: 'summary.not_applicable',
      badges: [],
      rawIngredientsIt: input.ingredientsTextIt.trim(),
      ingredients: [],
    };
  }

  const dopRule = findMatchingDopRule(input.productName, input.ingredientsTextIt);
  const brandRule = findMatchingBrandRule(input.brand, input.productName);

  const badgeSet = new Set<PackageBadge>([
    ...(input.badges ?? []),
    ...parsed.detectedBadges,
  ]);
  if (dopRule) {
    badgeSet.add('dop');
  }
  const badges = Array.from(badgeSet);

  const ingredients = parsed.clauses.map((clause) =>
    evaluateClause(clause, badges, dopRule, brandRule)
  );

  let overallStatus: VerdictStatus = 'halal';
  if (ingredients.some((i) => i.status === 'haram')) {
    overallStatus = 'haram';
  } else if (ingredients.some((i) => i.status === 'unconfirmed')) {
    overallStatus = 'unconfirmed';
  } else if (ingredients.length === 0) {
    overallStatus = 'unconfirmed';
  }

  const summaryReasonKey = computeSummaryReasonKey(overallStatus, ingredients, badges);
  const usedBrandRule = ingredients.some((i) => i.resolvedBy === 'brand_rule');

  return {
    id: `scan_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    scannedAtIso: new Date().toISOString(),
    productName: input.productName?.trim() || 'Prodotto Alimentare',
    brand: input.brand?.trim() || undefined,
    barcode: input.barcode?.trim() || undefined,
    source: input.source,
    overallStatus,
    summaryReasonKey,
    badges,
    rawIngredientsIt: input.ingredientsTextIt.trim(),
    ingredients,
    dopNotice: dopRule
      ? {
          consortiumName: dopRule.consortiumName,
          explanationKey: dopRule.explanationKey,
        }
      : undefined,
    brandNotice:
      brandRule && usedBrandRule
        ? {
            brandName: brandRule.brandDisplayName,
            explanationKey: brandRule.explanationKey,
          }
        : undefined,
  };
}
