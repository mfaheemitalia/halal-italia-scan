import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { AnalyzedIngredient, AppLanguage } from '../types/halal';
import { isRtlLanguage, t } from '../i18n/translations';
import { COLORS, ORIGIN_BADGE_STYLE, SPACING, VERDICT_THEME } from '../theme/tokens';

export interface IngredientBreakdownProps {
  readonly ingredients: readonly AnalyzedIngredient[];
  readonly language: AppLanguage;
}

const STATUS_PRIORITY = {
  haram: 0,
  unconfirmed: 1,
  halal: 2,
  not_applicable: 3,
} as const;

export function IngredientBreakdown({ ingredients, language }: IngredientBreakdownProps) {
  if (ingredients.length === 0) {
    return null;
  }
  const rtl = isRtlLanguage(language);

  const sorted = [...ingredients].sort(
    (a, b) => STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status]
  );

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, rtl && styles.textRtl]}>
        {t(language, 'section.ingredients_breakdown')}
      </Text>

      <View style={styles.list}>
        {sorted.map((item, idx) => {
          const statusStyle = VERDICT_THEME[item.status];
          const originStyle = ORIGIN_BADGE_STYLE[item.origin];

          return (
            <View
              key={`${item.rawItalianText}_${idx}`}
              style={[
                styles.itemCard,
                item.status !== 'halal' && {
                  borderColor: statusStyle.border,
                  backgroundColor: statusStyle.bg,
                },
              ]}
            >
              <View style={[styles.topRow, rtl && styles.rowRtl]}>
                <View style={styles.italianTermRow}>
                  <View style={[styles.statusDot, { backgroundColor: statusStyle.badgeBg }]}>
                    <Text style={styles.statusDotText}>{statusStyle.symbol}</Text>
                  </View>
                  <Text style={styles.italianTermText}>{item.rawItalianText}</Text>
                </View>

                <View style={[styles.originBadge, { backgroundColor: originStyle.bg }]}>
                  <Text style={[styles.originBadgeText, { color: originStyle.text }]}>
                    {originStyle.icon} {t(language, `origin.${item.origin}`)}
                  </Text>
                </View>
              </View>

              <Text style={[styles.explanation, rtl && styles.textRtl]}>
                {t(language, item.explanationKey)}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: SPACING.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  list: {
    gap: SPACING.sm,
  },
  itemCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: SPACING.md,
    gap: 6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  rowRtl: {
    flexDirection: 'row-reverse',
  },
  textRtl: {
    textAlign: 'right',
  },
  italianTermRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  statusDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusDotText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  italianTermText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    flexShrink: 1,
  },
  originBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  originBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  explanation: {
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
});
