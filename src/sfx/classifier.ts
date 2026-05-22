import type { Sensitivity } from '../shared/settings';
import { normalizeSfxText } from './normalize';
import { matchSfxRule } from './rules';
import type { BBox, SfxCandidate } from './types';

export type ClassifierInput = {
  rawText: string;
  bbox: BBox;
  viewport: { width: number; height: number };
  pageY?: number;
  ocrConfidence?: number;
  background?: { mostlyWhite: boolean };
};

export type ClassifierOptions = {
  sensitivity?: Sensitivity;
  now?: number;
};

const THRESHOLDS: Record<Sensitivity, number> = {
  conservative: 0.74,
  normal: 0.64,
  hype: 0.52,
};

export function getThreshold(sensitivity: Sensitivity): number {
  return THRESHOLDS[sensitivity];
}

export function classifySfxCandidate(input: ClassifierInput, options: ClassifierOptions = {}): SfxCandidate | null {
  const normalizedText = normalizeSfxText(input.rawText);
  const rule = matchSfxRule(normalizedText);

  if (!rule) {
    return null;
  }

  const textPatternScore = getTextPatternScore(normalizedText);
  const visualSizeScore = getVisualSizeScore(input.bbox, input.viewport);
  const punctuationScore = getPunctuationScore(normalizedText);
  const nonDialogScore = getNonDialogScore(input);
  const ocrConfidenceScore = getOcrConfidenceScore(input.ocrConfidence);

  const score =
    textPatternScore * 0.35 +
    visualSizeScore * 0.25 +
    punctuationScore * 0.15 +
    nonDialogScore * 0.15 +
    ocrConfidenceScore * 0.1;

  const sensitivity = options.sensitivity ?? 'normal';
  if (score < getThreshold(sensitivity)) {
    return null;
  }

  return {
    rawText: input.rawText,
    normalizedText,
    bbox: input.bbox,
    ocrConfidence: input.ocrConfidence,
    category: rule.category,
    score,
    intensity: getIntensity(score, punctuationScore, visualSizeScore),
    pageY: input.pageY ?? input.bbox.y,
    firstSeenAt: options.now ?? Date.now(),
  };
}

function getTextPatternScore(text: string): number {
  if (text.length <= 1) {
    return 0.75;
  }

  return /[!~.]|([A-Z가-힣])\1|[아어오우으이]{2,}/.test(text) ? 1 : 0.9;
}

function getVisualSizeScore(bbox: BBox, viewport: ClassifierInput['viewport']): number {
  const heightRatio = bbox.height / Math.max(1, viewport.height);
  const widthRatio = bbox.width / Math.max(1, viewport.width);

  if (heightRatio >= 0.08 || widthRatio >= 0.28) {
    return 1;
  }

  if (heightRatio >= 0.055 || widthRatio >= 0.2) {
    return 0.75;
  }

  if (heightRatio >= 0.035 || widthRatio >= 0.12) {
    return 0.45;
  }

  return 0.15;
}

function getPunctuationScore(text: string): number {
  if (/[!]{2,}|[.]{2,}|~/.test(text)) {
    return 1;
  }

  if (/[!.]/.test(text)) {
    return 0.65;
  }

  return /([A-Z가-힣])\1|[아어오우으이]{2,}/.test(text) ? 0.45 : 0.2;
}

function getNonDialogScore(input: ClassifierInput): number {
  const heightRatio = input.bbox.height / Math.max(1, input.viewport.height);

  if (input.background?.mostlyWhite && heightRatio < 0.04) {
    return 0.15;
  }

  if (input.background?.mostlyWhite) {
    return 0.55;
  }

  return heightRatio >= 0.055 ? 1 : 0.65;
}

function getOcrConfidenceScore(confidence: number | undefined): number {
  if (confidence === undefined) {
    return 0.65;
  }

  return Math.max(0, Math.min(1, confidence));
}

function getIntensity(score: number, punctuationScore: number, visualSizeScore: number): number {
  return Math.max(0.1, Math.min(1, score * 0.65 + punctuationScore * 0.2 + visualSizeScore * 0.15));
}
