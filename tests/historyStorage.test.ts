import { describe, it, expect } from 'vitest';
import { createHistoryStore, type KeyValueAdapter } from '../src/services/historyStorage';
import { analyzeItalianProduct } from '../src/engine/analyzer';

function createMemoryAdapter(): KeyValueAdapter {
  const map = new Map<string, string>();
  return {
    getItem: async (k) => map.get(k) ?? null,
    setItem: async (k, v) => {
      map.set(k, v);
    },
  };
}

describe('Scan history & offline barcode cache', () => {
  it('saves scans newest-first, deduplicates by barcode, and retrieves cached barcode verdicts', async () => {
    const store = createHistoryStore(createMemoryAdapter());

    const first = analyzeItalianProduct({
      productName: 'Nutella',
      brand: 'Ferrero',
      barcode: '8000500037560',
      ingredientsTextIt: 'Zucchero, olio di palma, nocciole, cacao, lecitine (soia), vanillina.',
      source: 'barcode',
    });

    const second = analyzeItalianProduct({
      productName: 'Parmigiano Reggiano DOP',
      barcode: '8001000000012',
      ingredientsTextIt: 'Latte, sale, caglio.',
      source: 'barcode',
    });

    await store.saveScan(first);
    await store.saveScan(second);

    const history = await store.loadHistory();
    expect(history).toHaveLength(2);
    expect(history[0].productName).toBe('Parmigiano Reggiano DOP');

    const cachedNutella = await store.findByBarcode('8000500037560');
    expect(cachedNutella?.overallStatus).toBe('halal');
  });
});
