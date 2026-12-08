import type { SfxCandidate } from '../sfx/types';
import type { OcrTextCandidate } from '../vision/tesseractEngine';

const PREFIX = '[Comic SFX Player]';

export function logDebugRecognition(
  ocrCandidates: OcrTextCandidate[],
  sfxCandidates: SfxCandidate[],
): void {
  console.info(
    `${PREFIX} OCR text candidates`,
    ocrCandidates.map((candidate) => ({
      text: candidate.rawText,
      confidence: round(candidate.ocrConfidence),
      bbox: candidate.bbox,
      background: candidate.background
        ? {
            mostlyWhite: candidate.background.mostlyWhite,
            whiteRatio: round(candidate.background.whiteRatio),
          }
        : undefined,
    })),
  );

  console.info(
    `${PREFIX} Classified SFX candidates`,
    sfxCandidates.map((candidate) => ({
      text: candidate.rawText,
      normalizedText: candidate.normalizedText,
      category: candidate.category,
      score: round(candidate.score),
      intensity: round(candidate.intensity),
      bbox: candidate.bbox,
    })),
  );
}

function round(value: number | undefined): number | undefined {
  return value === undefined ? undefined : Math.round(value * 100) / 100;
}
