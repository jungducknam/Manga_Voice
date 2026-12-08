import type { SfxCandidate, Viewport } from './types';

export type ScrollState = {
  velocityPxPerMs: number;
  idleForMs: number;
};

export type PlaybackDecision = {
  shouldPlay: boolean;
  delayMs: number;
  reason?: string;
};

const MIN_CENTER_RATIO = 0.42;
const MAX_CENTER_RATIO = 0.82;
const EMPHASIS_MIN_CENTER_RATIO = 0.12;
const EMPHASIS_MAX_CENTER_RATIO = 0.9;
const LOWER_VIEWPORT_DELAY_RATIO = 0.72;
const LOWER_VIEWPORT_DELAY_MS = 120;
const FAST_SCROLL_VELOCITY_PX_PER_MS = 1;
const SCROLL_IDLE_GRACE_MS = 180;

export function shouldPlayCandidate(
  candidate: SfxCandidate,
  viewport: Viewport,
  scrollState: ScrollState,
): PlaybackDecision {
  if (
    scrollState.velocityPxPerMs > FAST_SCROLL_VELOCITY_PX_PER_MS &&
    scrollState.idleForMs < SCROLL_IDLE_GRACE_MS
  ) {
    return { shouldPlay: false, delayMs: 0, reason: 'scrolling' };
  }

  const candidateCenterY = candidate.pageY + candidate.bbox.height / 2;
  const centerRatio = (candidateCenterY - viewport.scrollY) / viewport.height;
  const minCenterRatio = candidate.category === 'emphasis' ? EMPHASIS_MIN_CENTER_RATIO : MIN_CENTER_RATIO;
  const maxCenterRatio = candidate.category === 'emphasis' ? EMPHASIS_MAX_CENTER_RATIO : MAX_CENTER_RATIO;

  if (centerRatio < minCenterRatio || centerRatio > maxCenterRatio) {
    return { shouldPlay: false, delayMs: 0, reason: 'viewport' };
  }

  return {
    shouldPlay: true,
    delayMs: centerRatio >= LOWER_VIEWPORT_DELAY_RATIO ? LOWER_VIEWPORT_DELAY_MS : 0,
  };
}
