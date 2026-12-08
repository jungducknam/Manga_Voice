import { describe, expect, it } from 'vitest';

import { classifySfxCandidate, getThreshold } from '../src/sfx/classifier';
import type { BBox } from '../src/sfx/types';

const viewport = { width: 900, height: 1200 };

function classify(rawText: string, bbox: BBox, ocrConfidence = 0.92) {
  return classifySfxCandidate({
    rawText,
    bbox,
    viewport,
    pageY: 400,
    ocrConfidence,
    background: { mostlyWhite: false },
  });
}

describe('getThreshold', () => {
  it('returns sensitivity thresholds', () => {
    expect(getThreshold('conservative')).toBe(0.74);
    expect(getThreshold('normal')).toBe(0.64);
    expect(getThreshold('hype')).toBe(0.52);
  });
});

describe('classifySfxCandidate', () => {
  it('classifies 쾅!!! as a high scoring impact', () => {
    const candidate = classify('쾅!!!', { x: 80, y: 120, width: 320, height: 130 });

    expect(candidate).not.toBeNull();
    expect(candidate?.category).toBe('impact');
    expect(candidate?.score).toBeGreaterThanOrEqual(0.74);
    expect(candidate?.intensity).toBeGreaterThan(0.7);
  });

  it('classifies elongated 콰아아앙 as impact or crash', () => {
    const candidate = classify('콰아아앙', { x: 80, y: 120, width: 360, height: 140 });

    expect(candidate).not.toBeNull();
    expect(candidate?.category).toMatch(/^(impact|crash)$/);
  });

  it('classifies 휘이이... as whoosh', () => {
    const candidate = classify('휘이이...', { x: 80, y: 120, width: 330, height: 120 });

    expect(candidate).not.toBeNull();
    expect(candidate?.category).toBe('whoosh');
  });

  it('classifies breath-like 후우우... as whoosh', () => {
    const candidate = classify('후우우...', { x: 80, y: 120, width: 330, height: 120 });

    expect(candidate).not.toBeNull();
    expect(candidate?.category).toBe('whoosh');
  });

  it('classifies large OCR-fragmented 우우 as whoosh', () => {
    const candidate = classify('우우', { x: 80, y: 120, width: 180, height: 100 }, 0.87);

    expect(candidate).not.toBeNull();
    expect(candidate?.category).toBe('whoosh');
  });

  it('classifies 두근두근 as heartbeat', () => {
    const candidate = classify('두근두근', { x: 80, y: 120, width: 260, height: 115 });

    expect(candidate).not.toBeNull();
    expect(candidate?.category).toBe('heartbeat');
  });

  it('classifies 지직 as electric', () => {
    const candidate = classify('지직', { x: 80, y: 120, width: 220, height: 110 });

    expect(candidate).not.toBeNull();
    expect(candidate?.category).toBe('electric');
  });

  it('does not classify ordinary dialog text', () => {
    const candidate = classify('안녕하세요', { x: 80, y: 120, width: 220, height: 40 });

    expect(candidate).toBeNull();
  });

  it('does not classify small high-confidence dialog-like text', () => {
    const candidate = classifySfxCandidate({
      rawText: '쾅',
      bbox: { x: 80, y: 120, width: 56, height: 22 },
      viewport,
      ocrConfidence: 0.99,
      background: { mostlyWhite: true },
    });

    expect(candidate).toBeNull();
  });
});
