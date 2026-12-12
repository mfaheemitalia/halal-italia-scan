import type { AppLanguage, ScanResult } from '../types/halal';

export interface KeyValueAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

const HISTORY_KEY = 'halal_italia_scan_history_v1';
const LANG_KEY = 'halal_italia_scan_lang_v1';
const API_KEY_STORAGE = 'halal_italia_gemini_key_v1';
const MAX_HISTORY_ITEMS = 25;

export interface HistoryStore {
  loadHistory(): Promise<ScanResult[]>;
  saveScan(scan: ScanResult): Promise<ScanResult[]>;
  findByBarcode(barcode: string): Promise<ScanResult | undefined>;
  loadLanguage(): Promise<AppLanguage | null>;
  saveLanguage(lang: AppLanguage): Promise<void>;
  loadGeminiKey(): Promise<string>;
  saveGeminiKey(apiKey: string): Promise<void>;
}

export function createHistoryStore(adapter: KeyValueAdapter): HistoryStore {
  return {
    async loadHistory(): Promise<ScanResult[]> {
      try {
        const raw = await adapter.getItem(HISTORY_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as unknown;
        return Array.isArray(parsed) ? (parsed as ScanResult[]) : [];
      } catch {
        return [];
      }
    },

    async saveScan(scan: ScanResult): Promise<ScanResult[]> {
      const existing = await this.loadHistory();
      const filtered = existing.filter((item) => {
        if (scan.barcode && item.barcode === scan.barcode) return false;
        return item.id !== scan.id;
      });
      const updated = [scan, ...filtered].slice(0, MAX_HISTORY_ITEMS);
      await adapter.setItem(HISTORY_KEY, JSON.stringify(updated));
      return updated;
    },

    async findByBarcode(barcode: string): Promise<ScanResult | undefined> {
      const clean = barcode.trim();
      if (!clean) return undefined;
      const existing = await this.loadHistory();
      return existing.find((item) => item.barcode === clean);
    },

    async loadLanguage(): Promise<AppLanguage | null> {
      const val = await adapter.getItem(LANG_KEY);
      if (val === 'en' || val === 'it' || val === 'ar' || val === 'ur') {
        return val;
      }
      return null;
    },

    async saveLanguage(lang: AppLanguage): Promise<void> {
      await adapter.setItem(LANG_KEY, lang);
    },

    async loadGeminiKey(): Promise<string> {
      return (await adapter.getItem(API_KEY_STORAGE)) ?? '';
    },

    async saveGeminiKey(apiKey: string): Promise<void> {
      await adapter.setItem(API_KEY_STORAGE, apiKey.trim());
    },
  };
}
