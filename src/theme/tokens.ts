import type { OriginSource, VerdictStatus } from '../types/halal';

export const COLORS = {
  background: '#F6F7F4',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F5F9',
  border: '#E2E8F0',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  brandPrimary: '#14532D',
  brandPrimaryHover: '#166534',
  brandLight: '#DCFCE7',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export const VERDICT_THEME: Record<
  VerdictStatus,
  {
    readonly bg: string;
    readonly border: string;
    readonly badgeBg: string;
    readonly text: string;
    readonly symbol: string;
  }
> = {
  halal: {
    bg: '#F0FDF4',
    border: '#86EFAC',
    badgeBg: '#15803D',
    text: '#14532D',
    symbol: '✓',
  },
  haram: {
    bg: '#FEF2F2',
    border: '#FCA5A5',
    badgeBg: '#B91C1C',
    text: '#7F1D1D',
    symbol: '✕',
  },
  unconfirmed: {
    bg: '#FFFBEB',
    border: '#FCD34D',
    badgeBg: '#B45309',
    text: '#78350F',
    symbol: '!',
  },
  not_applicable: {
    bg: '#F1F5F9',
    border: '#94A3B8',
    badgeBg: '#334155',
    text: '#0F172A',
    symbol: '⊘',
  },
};

export const ORIGIN_BADGE_STYLE: Record<
  OriginSource,
  { readonly bg: string; readonly text: string; readonly icon: string }
> = {
  plant: { bg: '#DCFCE7', text: '#166534', icon: '🌿' },
  animal: { bg: '#FEE2E2', text: '#991B1B', icon: '🥩' },
  insect: { bg: '#FCE7F3', text: '#9D174D', icon: '🪲' },
  alcohol: { bg: '#FFE4E6', text: '#9F1239', icon: '🍷' },
  synthetic_mineral: { bg: '#E0F2FE', text: '#075985', icon: '⚗️' },
  dairy_egg: { bg: '#FEF9C3', text: '#854D0E', icon: '🥛' },
  fish: { bg: '#CCFBF1', text: '#115E59', icon: '🐟' },
  unconfirmed: { bg: '#FEF3C7', text: '#92400E', icon: '❓' },
};
