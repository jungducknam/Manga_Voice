import { describe, expect, it } from 'vitest';

import { createEmphasisBubbleCandidate } from '../src/content/emphasisBubble';
import type { OcrTextCandidate } from '../src/vision/tesseractEngine';

const viewport = { width: 900, height: 1200, scrollY: 270 };

describe('createEmphasisBubbleCandidate', () => {
  it('creates an emphasis candidate for large text on a mostly white bubble background', () => {
    const candidates: OcrTextCandidate[] = [
      {
        rawText: '어마어마한',
        bbox: { x: 180, y: 650, width: 310, height: 76 },
        ocrConfidence: 0.91,
        background: { mostlyWhite: true, whiteRatio: 0.88 },
      },
      {
        rawText: '작은대사',
        bbox: { x: 180, y: 760, width: 100, height: 24 },
        ocrConfidence: 0.96,
        background: { mostlyWhite: true, whiteRatio: 0.93 },
      },
    ];

    const candidate = createEmphasisBubbleCandidate(candidates, viewport, 1000);

    expect(candidate).toMatchObject({
      rawText: '어마어마한',
      normalizedText: '어마어마한',
      category: 'emphasis',
      bbox: { x: 180, y: 650, width: 310, height: 76 },
      pageY: 920,
    });
    expect(candidate?.score).toBeGreaterThanOrEqual(0.8);
  });

  it('ignores small text and non-bubble text', () => {
    const candidates: OcrTextCandidate[] = [
      {
        rawText: '보통대사',
        bbox: { x: 120, y: 600, width: 120, height: 28 },
        background: { mostlyWhite: true, whiteRatio: 0.9 },
      },
      {
        rawText: '어두운배경',
        bbox: { x: 120, y: 680, width: 260, height: 72 },
        background: { mostlyWhite: false, whiteRatio: 0.2 },
      },
    ];

    expect(createEmphasisBubbleCandidate(candidates, viewport, 1000)).toBeNull();
  });

  it('accepts large bold bubble text when white ratio is high but below mostly-white threshold', () => {
    const candidates: OcrTextCandidate[] = [
      {
        rawText: '고금제일검이라',
        bbox: { x: 260, y: 210, width: 390, height: 68 },
        ocrConfidence: 0.88,
        background: { mostlyWhite: false, whiteRatio: 0.64 },
      },
    ];

    expect(createEmphasisBubbleCandidate(candidates, viewport, 1000)?.rawText).toBe('고금제일검이라');
  });
});
