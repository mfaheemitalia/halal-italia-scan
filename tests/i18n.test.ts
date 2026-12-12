import { describe, it, expect } from 'vitest';
import { t, isRtlLanguage, SUPPORTED_LANGUAGES } from '../src/i18n/translations';
import { ITALIAN_INGREDIENT_RULES } from '../src/data/italianIngredients';
import { ITALIAN_DOP_RULES } from '../src/data/italianDopRules';
import { ITALIAN_BRAND_RULES } from '../src/data/italianBrands';

describe('Multilingual i18n (EN, IT, AR, UR)', () => {
  it('marks Arabic and Urdu as RTL and English and Italian as LTR', () => {
    expect(isRtlLanguage('ar')).toBe(true);
    expect(isRtlLanguage('ur')).toBe(true);
    expect(isRtlLanguage('en')).toBe(false);
    expect(isRtlLanguage('it')).toBe(false);
  });

  it('provides non-empty translations for every rule, DOP law, brand rule, and summary across all 4 languages', () => {
    const requiredKeys = new Set<string>([
      'app.title',
      'app.subtitle',
      'verdict.halal',
      'verdict.haram',
      'verdict.unconfirmed',
      'origin.plant',
      'origin.animal',
      'origin.insect',
      'origin.alcohol',
      'origin.synthetic_mineral',
      'origin.dairy_egg',
      'origin.fish',
      'origin.unconfirmed',
      'summary.halal_permissible',
      'summary.halal_vegan_verified',
      'summary.halal_certified',
      'summary.haram_alcohol',
      'summary.haram_dop_rennet',
      'summary.haram_animal',
      'summary.unconfirmed_origin',
      'rule.default_safe',
      'rule.resolved_by_vegan',
      'rule.resolved_by_vegetarian',
      'rule.resolved_by_halal_cert',
      'rule.resolved_plant_qualifier',
      ...ITALIAN_INGREDIENT_RULES.map((r) => r.explanationKey),
      ...ITALIAN_DOP_RULES.map((r) => r.explanationKey),
      ...ITALIAN_BRAND_RULES.map((r) => r.explanationKey),
    ]);

    for (const lang of SUPPORTED_LANGUAGES) {
      for (const key of requiredKeys) {
        const translated = t(lang.code, key);
        expect(translated, `Missing key "${key}" for lang "${lang.code}"`).toBeTruthy();
        expect(translated).not.toBe(key);
      }
    }
  });
});
