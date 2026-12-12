import { describe, it, expect } from 'vitest';
import type { VerdictStatus, OriginSource } from '../src/types/halal';

describe('Halal domain contracts', () => {
  it('supports three-state verdicts and explicit origin sources', () => {
    const statuses: VerdictStatus[] = ['halal', 'haram', 'unconfirmed'];
    const origins: OriginSource[] = [
      'plant',
      'animal',
      'insect',
      'alcohol',
      'synthetic_mineral',
      'dairy_egg',
      'fish',
      'unconfirmed',
    ];

    expect(statuses).toHaveLength(3);
    expect(origins).toContain('plant');
    expect(origins).toContain('animal');
  });
});
