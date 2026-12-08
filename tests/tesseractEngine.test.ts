import { describe, expect, it, vi } from 'vitest';

vi.mock('tesseract.js', () => ({
  createWorker: vi.fn(async () => ({
    recognize: vi.fn(async () => ({
      data: {
        blocks: [
          {
            paragraphs: [
              {
                lines: [
                  {
                    words: [
                      {
                        text: '후우',
                        confidence: 87,
                        bbox: { x0: 120, y0: 240, x1: 210, y1: 310 },
                      },
                      {
                        text: '',
                        confidence: 91,
                        bbox: { x0: 220, y0: 240, x1: 230, y1: 310 },
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    })),
    setParameters: vi.fn(),
  })),
}));

import { recognizeTextCandidates } from '../src/vision/tesseractEngine';

describe('recognizeTextCandidates', () => {
  it('extracts word candidates from Tesseract v6 block output', async () => {
    vi.stubGlobal('chrome', {
      runtime: {
        getURL: (path: string) => `chrome-extension://test/${path}`,
      },
    });

    const candidates = await recognizeTextCandidates('data:image/png;base64,test', ['kor', 'eng']);

    expect(candidates).toEqual([
      {
        rawText: '후우',
        bbox: { x: 120, y: 240, width: 90, height: 70 },
        ocrConfidence: 0.87,
      },
    ]);
  });
});
