import { describe, expect, it } from 'vitest';

import { normalizeSfxText } from '../src/sfx/normalize';

describe('normalizeSfxText', () => {
  it('normalizes width, removes OCR wrapper noise, strips whitespace, and uppercases English', () => {
    expect(normalizeSfxText(' 「 ｂｏｏｍ！ 」 | ')).toBe('BOOM!');
  });

  it('keeps expressive punctuation and repeated vowel-like characters', () => {
    expect(normalizeSfxText(' 콰아아앙 ～ ．．． ')).toBe('콰아아앙~...');
  });
});
