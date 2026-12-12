import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import type { AppLanguage, ScanResult } from '../types/halal';
import { isRtlLanguage, t } from '../i18n/translations';
import { COLORS, SPACING, VERDICT_THEME } from '../theme/tokens';

export interface ScanHistoryListProps {
  readonly history: readonly ScanResult[];
  readonly language: AppLanguage;
  readonly onSelectScan: (scan: ScanResult) => void;
}

export function ScanHistoryList({ history, language, onSelectScan }: ScanHistoryListProps) {
  if (history.length === 0) return null;
  const rtl = isRtlLanguage(language);

  return (
    <View style={styles.container}>
      <Text style={[styles.heading, rtl && styles.textRtl]}>
        {t(language, 'section.recent_scans')}
      </Text>
      <View style={styles.list}>
        {history.slice(0, 6).map((scan) => {
          const theme = VERDICT_THEME[scan.overallStatus];
          return (
            <Pressable
              key={scan.id}
              accessibilityRole="button"
              onPress={() => onSelectScan(scan)}
              style={[styles.row, rtl && styles.rowRtl]}
            >
              <View style={styles.info}>
                <Text style={styles.name} numberOfLines={1}>
                  {scan.productName}
                  {scan.brand ? ` · ${scan.brand}` : ''}
                </Text>
                <Text style={styles.meta}>
                  {scan.ingredients.length} ingredients
                  {scan.barcode ? ` · EAN ${scan.barcode}` : ''}
                </Text>
              </View>
              <View style={[styles.pill, { backgroundColor: theme.badgeBg }]}>
                <Text style={styles.pillText}>{theme.symbol} {scan.overallStatus.toUpperCase()}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.sm,
  },
  heading: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  textRtl: {
    textAlign: 'right',
  },
  list: {
    gap: SPACING.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    gap: SPACING.sm,
  },
  rowRtl: {
    flexDirection: 'row-reverse',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  meta: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  pillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
});
