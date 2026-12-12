import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { AppLanguage, ScanResult } from '../types/halal';
import { isRtlLanguage, t } from '../i18n/translations';
import { COLORS, SPACING, VERDICT_THEME } from '../theme/tokens';

export interface VerdictCardProps {
  readonly result: ScanResult;
  readonly language: AppLanguage;
}

export function VerdictCard({ result, language }: VerdictCardProps) {
  const theme = VERDICT_THEME[result.overallStatus];
  const rtl = isRtlLanguage(language);

  const attentionCount = result.ingredients.filter((i) => i.status !== 'halal').length;
  const plantCount = result.ingredients.filter((i) => i.origin === 'plant').length;

  return (
    <View
      style={[styles.card, { backgroundColor: theme.bg, borderColor: theme.border }]}
      accessibilityRole="summary"
    >
      <View style={[styles.headerRow, rtl && styles.rowRtl]}>
        <View style={[styles.verdictBadge, { backgroundColor: theme.badgeBg }]}>
          <Text style={styles.verdictSymbol}>{theme.symbol}</Text>
          <Text style={styles.verdictLabel}>{t(language, `verdict.${result.overallStatus}`)}</Text>
        </View>
        {result.barcode ? <Text style={styles.barcodeTag}>EAN {result.barcode}</Text> : null}
      </View>

      <Text style={[styles.productTitle, { color: theme.text }, rtl && styles.textRtl]}>
        {result.productName}
        {result.brand ? ` · ${result.brand}` : ''}
      </Text>

      <Text style={[styles.summaryText, { color: theme.text }, rtl && styles.textRtl]}>
        {t(language, result.summaryReasonKey)}
      </Text>

      {result.badges.length > 0 ? (
        <View style={[styles.badgeRow, rtl && styles.rowRtl]}>
          {result.badges.map((badge) => (
            <View key={badge} style={styles.packageChip}>
              <Text style={styles.packageChipText}>{t(language, `badge.${badge}`)}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {result.dopNotice ? (
        <View style={styles.noticeBox}>
          <Text style={styles.noticeTitle}>🇮🇹 {result.dopNotice.consortiumName}</Text>
          <Text style={[styles.noticeBody, rtl && styles.textRtl]}>
            {t(language, result.dopNotice.explanationKey)}
          </Text>
        </View>
      ) : null}

      {result.brandNotice ? (
        <View style={styles.brandBox}>
          <Text style={styles.brandTitle}>✓ {result.brandNotice.brandName}</Text>
          <Text style={[styles.noticeBody, rtl && styles.textRtl]}>
            {t(language, result.brandNotice.explanationKey)}
          </Text>
        </View>
      ) : null}

      <View style={[styles.statsRow, rtl && styles.rowRtl]}>
        <Text style={styles.statItem}>
          {result.ingredients.length} ingredients · {plantCount} plant · {attentionCount} flagged
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  headerRow: {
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
  verdictBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: 8,
  },
  verdictSymbol: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  verdictLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  barcodeTag: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    backgroundColor: '#FFFFFFB3',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  productTitle: {
    fontSize: 19,
    fontWeight: '800',
    marginTop: 2,
  },
  summaryText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  packageChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  packageChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  noticeBox: {
    backgroundColor: '#FFFFFFE6',
    borderRadius: 8,
    padding: SPACING.md,
    borderLeftWidth: 3,
    borderLeftColor: '#B91C1C',
    gap: 4,
  },
  brandBox: {
    backgroundColor: '#FFFFFFE6',
    borderRadius: 8,
    padding: SPACING.md,
    borderLeftWidth: 3,
    borderLeftColor: '#15803D',
    gap: 4,
  },
  noticeTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#7F1D1D',
  },
  brandTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#14532D',
  },
  noticeBody: {
    fontSize: 13,
    color: COLORS.textPrimary,
    lineHeight: 18,
  },
  statsRow: {
    flexDirection: 'row',
    paddingTop: 4,
  },
  statItem: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
});
