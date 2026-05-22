import { describe, expect, it } from 'vitest';
import { createDedupeKey, SfxDedupeStore } from '../src/sfx/dedupe';
import type { SfxCandidate } from '../src/sfx/types';

function candidate(overrides: Partial<SfxCandidate> = {}): SfxCandidate {
  return {
    rawText: 'BOOM',
    normalizedText: 'boom',
    bbox: { x: 0, y: 0, width: 40, height: 40 },
    category: 'impact',
    score: 0.9,
    intensity: 0.8,
    pageY: 443,
    firstSeenAt: 0,
    ...overrides,
  };
}

describe('createDedupeKey', () => {
  it('combines category, normalized text, and rounded 80px page band', () => {
    expect(createDedupeKey(candidate())).toBe('impact:boom:6');
  });
});

describe('SfxDedupeStore', () => {
  it('blocks the same dedupe key for 20 seconds', () => {
    const store = new SfxDedupeStore();
    const boom = candidate();

    store.markPlayed(boom, 1_000);

    expect(store.canPlay(boom, 20_999)).toBe(false);
    expect(store.canPlay(boom, 21_000)).toBe(true);
  });

  it('blocks the same category for 600ms even with a different key', () => {
    const store = new SfxDedupeStore();

    store.markPlayed(candidate({ category: 'whoosh', normalizedText: 'boom', pageY: 100 }), 1_000);

    expect(store.canPlay(candidate({ category: 'whoosh', normalizedText: 'bam', pageY: 600 }), 1_599)).toBe(false);
    expect(store.canPlay(candidate({ category: 'whoosh', normalizedText: 'bam', pageY: 600 }), 1_600)).toBe(true);
  });

  it('blocks heavy impact and crash sounds for 900ms as one shared cooldown', () => {
    const store = new SfxDedupeStore();

    store.markPlayed(candidate({ category: 'impact', intensity: 0.9, pageY: 80 }), 1_000);

    expect(store.canPlay(candidate({ category: 'crash', intensity: 0.8, pageY: 900 }), 1_899)).toBe(false);
    expect(store.canPlay(candidate({ category: 'crash', intensity: 0.8, pageY: 900 }), 1_900)).toBe(true);
  });
});
