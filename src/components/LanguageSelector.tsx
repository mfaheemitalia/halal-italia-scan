import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import type { AppLanguage } from '../types/halal';
import { SUPPORTED_LANGUAGES, t } from '../i18n/translations';
import { COLORS, SPACING } from '../theme/tokens';

export interface LanguageSelectorProps {
  readonly activeLanguage: AppLanguage;
  readonly onSelectLanguage: (lang: AppLanguage) => void;
  readonly hasApiKey: boolean;
  readonly onOpenSettings: () => void;
}

export function LanguageSelector({
  activeLanguage,
  onSelectLanguage,
  hasApiKey,
  onOpenSettings,
}: LanguageSelectorProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.pillGroup} accessibilityRole="tablist">
        {SUPPORTED_LANGUAGES.map((lang) => {
          const isSelected = lang.code === activeLanguage;
          return (
            <Pressable
              key={lang.code}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Switch language to ${lang.label}`}
              onPress={() => onSelectLanguage(lang.code)}
              style={[styles.langPill, isSelected && styles.langPillActive]}
            >
              <Text style={[styles.langText, isSelected && styles.langTextActive]}>
                {lang.nativeLabel}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(activeLanguage, 'action.settings')}
        onPress={onOpenSettings}
        style={[styles.keyBtn, hasApiKey && styles.keyBtnActive]}
      >
        <Text style={[styles.keyBtnText, hasApiKey && styles.keyBtnTextActive]}>
          {hasApiKey ? '● AI Ready' : '⚙ AI Key'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  pillGroup: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 8,
    padding: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  langPill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: 6,
  },
  langPillActive: {
    backgroundColor: COLORS.brandPrimary,
  },
  langText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  langTextActive: {
    color: '#FFFFFF',
  },
  keyBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  keyBtnActive: {
    borderColor: '#86EFAC',
    backgroundColor: '#F0FDF4',
  },
  keyBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  keyBtnTextActive: {
    color: COLORS.brandPrimary,
  },
});
