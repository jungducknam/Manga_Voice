import { describe, expect, it } from 'vitest';
import { shouldPlayCandidate, type ScrollState } from '../src/sfx/timing';
import type { SfxCandidate, Viewport } from '../src/sfx/types';

const viewport: Viewport = {
  width: 390,
  height: 1000,
  scrollY: 1000,
};

function candidateAt(pageY: number): SfxCandidate {
  return {
    rawText: 'BOOM',
    normalizedText: 'boom',
    bbox: { x: 10, y: pageY - viewport.scrollY, width: 80, height: 40 },
    category: 'impact',
    score: 0.91,
    intensity: 0.8,
    pageY,
    firstSeenAt: 0,
  };
}

function emphasisCandidateAt(pageY: number): SfxCandidate {
  return {
    ...candidateAt(pageY),
    rawText: '고금제일검이라',
    normalizedText: '고금제일검이라',
    category: 'emphasis',
  };
}

function scroll(overrides: Partial<ScrollState> = {}): ScrollState {
  return {
    velocityPxPerMs: 0,
    idleForMs: 240,
    ...overrides,
  };
}

describe('shouldPlayCandidate', () => {
  it('plays candidates whose center is inside the active viewport band', () => {
    expect(shouldPlayCandidate(candidateAt(1500), viewport, scroll())).toEqual({
      shouldPlay: true,
      delayMs: 0,
    });
  });

  it('rejects candidates above or below the active viewport band', () => {
    expect(shouldPlayCandidate(candidateAt(1360), viewport, scroll()).shouldPlay).toBe(false);
    expect(shouldPlayCandidate(candidateAt(1825), viewport, scroll()).shouldPlay).toBe(false);
  });

  it('plays emphasis candidates in the upper reading area', () => {
    expect(shouldPlayCandidate(emphasisCandidateAt(1200), viewport, scroll())).toEqual({
      shouldPlay: true,
      delayMs: 0,
    });
  });

  it('rejects fast scrolling until the page has become idle', () => {
    expect(shouldPlayCandidate(candidateAt(1500), viewport, scroll({ velocityPxPerMs: 1.3, idleForMs: 80 }))).toEqual({
      shouldPlay: false,
      delayMs: 0,
      reason: 'scrolling',
    });

    expect(shouldPlayCandidate(candidateAt(1500), viewport, scroll({ velocityPxPerMs: 1.3, idleForMs: 220 }))).toEqual({
      shouldPlay: true,
      delayMs: 0,
    });
  });

  it('adds a short delay for candidates near the lower viewport', () => {
    expect(shouldPlayCandidate(candidateAt(1760), viewport, scroll())).toEqual({
      shouldPlay: true,
      delayMs: 120,
    });
  });
});
