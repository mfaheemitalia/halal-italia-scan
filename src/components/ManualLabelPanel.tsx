import React from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import type { AppLanguage, PackageBadge } from '../types/halal';
import { SAMPLE_ITALIAN_PRODUCTS, type SampleItalianProduct } from '../data/sampleProducts';
import { isRtlLanguage, t } from '../i18n/translations';
import { COLORS, SPACING } from '../theme/tokens';

const TOGGLE_BADGES: readonly PackageBadge[] = ['vegan', 'halal_certified', 'vegetarian', 'dop'];

export interface ManualLabelPanelProps {
  readonly language: AppLanguage;
  readonly activeSampleId: string | null;
  readonly productName: string;
  readonly ingredientsText: string;
  readonly activeBadges: readonly PackageBadge[];
  readonly onSelectSample: (sample: SampleItalianProduct) => void;
  readonly onChangeProductName: (value: string) => void;
  readonly onChangeIngredientsText: (value: string) => void;
  readonly onToggleBadge: (badge: PackageBadge) => void;
  readonly onRunManualCheck: () => void;
}

export function ManualLabelPanel({
  language,
  activeSampleId,
  productName,
  ingredientsText,
  activeBadges,
  onSelectSample,
  onChangeProductName,
  onChangeIngredientsText,
  onToggleBadge,
  onRunManualCheck,
}: ManualLabelPanelProps) {
  const rtl = isRtlLanguage(language);

  return (
    <View style={styles.card}>
      <Text style={[styles.sectionTitle, rtl && styles.textRtl]}>
        {t(language, 'section.quick_samples')}
      </Text>

      <View style={[styles.sampleGrid, rtl && styles.rowRtl]}>
        {SAMPLE_ITALIAN_PRODUCTS.map((sample) => {
          const isSelected = sample.id === activeSampleId;
          return (
            <Pressable
              key={sample.id}
              accessibilityRole="button"
              onPress={() => onSelectSample(sample)}
              style={[styles.sampleChip, isSelected && styles.sampleChipSelected]}
            >
              <Text style={[styles.sampleChipTitle, isSelected && styles.sampleChipTitleSelected]}>
                {sample.shortLabel}
              </Text>
              <Text style={[styles.sampleChipSub, isSelected && styles.sampleChipSubSelected]}>
                {sample.storeCategory}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.divider} />

      <Text style={[styles.sectionTitle, rtl && styles.textRtl]}>
        {t(language, 'section.paste_label')}
      </Text>

      <TextInput
        value={productName}
        onChangeText={onChangeProductName}
        placeholder="Nome prodotto (es. Parmigiano Reggiano DOP, Biscotti...)"
        style={styles.nameInput}
        accessibilityLabel="Italian product name"
      />

      <TextInput
        value={ingredientsText}
        onChangeText={onChangeIngredientsText}
        multiline
        numberOfLines={3}
        placeholder="Ingredienti: farina di frumento, zucchero, emulsionante: E471..."
        style={styles.textArea}
        accessibilityLabel="Italian ingredients text"
      />

      <View style={[styles.badgeRow, rtl && styles.rowRtl]}>
        {TOGGLE_BADGES.map((badge) => {
          const active = activeBadges.includes(badge);
          return (
            <Pressable
              key={badge}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: active }}
              onPress={() => onToggleBadge(badge)}
              style={[styles.badgeToggle, active && styles.badgeToggleActive]}
            >
              <Text style={[styles.badgeToggleText, active && styles.badgeToggleTextActive]}>
                {active ? '✓ ' : '+ '}
                {t(language, `badge.${badge}`)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onRunManualCheck}
        style={styles.checkBtn}
      >
        <Text style={styles.checkBtnText}>{t(language, 'action.analyze_text')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  textRtl: {
    textAlign: 'right',
  },
  rowRtl: {
    flexDirection: 'row-reverse',
  },
  sampleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  sampleChip: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceMuted,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: 8,
  },
  sampleChipSelected: {
    backgroundColor: COLORS.brandPrimary,
    borderColor: COLORS.brandPrimary,
  },
  sampleChipTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  sampleChipTitleSelected: {
    color: '#FFFFFF',
  },
  sampleChipSub: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  sampleChipSubSelected: {
    color: '#DCFCE7',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  nameInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: 9,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: '#FAFAFA',
  },
  textArea: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    fontSize: 14,
    minHeight: 76,
    textAlignVertical: 'top',
    color: COLORS.textPrimary,
    backgroundColor: '#FAFAFA',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  badgeToggle: {
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: COLORS.surface,
  },
  badgeToggleActive: {
    borderColor: COLORS.brandPrimary,
    backgroundColor: COLORS.brandLight,
  },
  badgeToggleText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  badgeToggleTextActive: {
    color: COLORS.brandPrimary,
  },
  checkBtn: {
    backgroundColor: COLORS.brandPrimary,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  checkBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
