import { describe, expect, it, vi } from 'vitest';

import { logDebugRecognition } from '../src/content/debugLogging';
import type { SfxCandidate } from '../src/sfx/types';
import type { OcrTextCandidate } from '../src/vision/tesseractEngine';

describe('logDebugRecognition', () => {
  it('logs OCR text and classified SFX candidates', () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const ocrCandidates: OcrTextCandidate[] = [
      {
        rawText: '후우',
        bbox: { x: 120, y: 240, width: 90, height: 70 },
        ocrConfidence: 0.8734,
        background: { mostlyWhite: true, whiteRatio: 0.91 },
      },
    ];
    const sfxCandidates: SfxCandidate[] = [
      {
        rawText: '후우',
        normalizedText: '후우',
        bbox: { x: 120, y: 240, width: 90, height: 70 },
        ocrConfidence: 0.8734,
        category: 'whoosh',
        score: 0.8123,
        intensity: 0.72,
        pageY: 920,
        firstSeenAt: 1000,
      },
    ];

    logDebugRecognition(ocrCandidates, sfxCandidates);

    expect(info).toHaveBeenCalledWith('[Comic SFX Player] OCR text candidates', [
      {
        text: '후우',
        confidence: 0.87,
        bbox: { x: 120, y: 240, width: 90, height: 70 },
        background: { mostlyWhite: true, whiteRatio: 0.91 },
      },
    ]);
    expect(info).toHaveBeenCalledWith('[Comic SFX Player] Classified SFX candidates', [
      {
        text: '후우',
        normalizedText: '후우',
        category: 'whoosh',
        score: 0.81,
        intensity: 0.72,
        bbox: { x: 120, y: 240, width: 90, height: 70 },
      },
    ]);
  });
});
