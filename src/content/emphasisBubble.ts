import { normalizeSfxText } from '../sfx/normalize';
import type { SfxCandidate, Viewport } from '../sfx/types';
import type { OcrTextCandidate } from '../vision/tesseractEngine';

const MIN_TEXT_LENGTH = 2;
const MIN_HEIGHT_RATIO = 0.045;
const MIN_WIDTH_RATIO = 0.16;
const MIN_AREA_RATIO = 0.003;
const MIN_BUBBLE_WHITE_RATIO = 0.55;

export function createEmphasisBubbleCandidate(
  candidates: OcrTextCandidate[],
  viewport: Viewport,
  now = Date.now(),
): SfxCandidate | null {
  const prominentCandidates = candidates.filter((candidate) => isProminentBubbleText(candidate, viewport));
  const largest = prominentCandidates.sort((a, b) => getArea(b) - getArea(a))[0];
  if (!largest) {
    return null;
  }

  return {
    rawText: largest.rawText,
    normalizedText: normalizeSfxText(largest.rawText),
    bbox: largest.bbox,
    ocrConfidence: largest.ocrConfidence,
    category: 'emphasis',
    score: 0.85,
    intensity: 0.7,
    pageY: viewport.scrollY + largest.bbox.y,
    firstSeenAt: now,
  };
}

function isProminentBubbleText(candidate: OcrTextCandidate, viewport: Pick<Viewport, 'width' | 'height'>): boolean {
  const normalizedText = normalizeSfxText(candidate.rawText);
  if (normalizedText.length < MIN_TEXT_LENGTH || !/[A-Z가-힣]/.test(normalizedText)) {
    return false;
  }

  if (!candidate.background || (!candidate.background.mostlyWhite && candidate.background.whiteRatio < MIN_BUBBLE_WHITE_RATIO)) {
    return false;
  }

  const heightRatio = candidate.bbox.height / Math.max(1, viewport.height);
  const widthRatio = candidate.bbox.width / Math.max(1, viewport.width);
  const areaRatio = getArea(candidate) / Math.max(1, viewport.width * viewport.height);

  return heightRatio >= MIN_HEIGHT_RATIO && (widthRatio >= MIN_WIDTH_RATIO || areaRatio >= MIN_AREA_RATIO);
}

function getArea(candidate: Pick<OcrTextCandidate, 'bbox'>): number {
  return candidate.bbox.width * candidate.bbox.height;
}
