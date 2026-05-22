import type { BBox } from '../sfx/types';
import type { BackgroundSample } from './backgroundSampler';

export type OcrTextCandidate = {
  rawText: string;
  bbox: BBox;
  ocrConfidence?: number;
  background?: BackgroundSample;
};

type TesseractWord = {
  text?: string;
  confidence?: number;
  bbox?: {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
  };
};

let workerPromise: Promise<unknown> | undefined;

async function getWorker(languages: string[]): Promise<unknown> {
  workerPromise ??= (async () => {
    const tesseract = await import('tesseract.js');
    const createWorker = tesseract.createWorker as unknown as (langs: string, oem?: unknown, options?: Record<string, unknown>) => Promise<unknown>;
    const worker = await createWorker(languages.join('+'), undefined, {
      workerPath: chrome.runtime.getURL('assets/tesseract/worker.min.js'),
      corePath: chrome.runtime.getURL('assets/tesseract'),
      langPath: chrome.runtime.getURL('assets/tessdata'),
      workerBlobURL: false,
    });
    const configurableWorker = worker as { setParameters?: (parameters: Record<string, string>) => Promise<void> };
    await configurableWorker.setParameters?.({ tessedit_pageseg_mode: '11' });
    return worker;
  })();

  return workerPromise;
}

export async function recognizeTextCandidates(dataUrl: string, languages: string[]): Promise<OcrTextCandidate[]> {
  try {
    const worker = (await getWorker(languages)) as {
      recognize: (image: string) => Promise<{ data?: { words?: TesseractWord[] } }>;
    };
    const result = await worker.recognize(dataUrl);
    const words = result.data?.words ?? [];

    return words
      .filter((word) => word.text && word.bbox)
      .map((word) => ({
        rawText: word.text ?? '',
        bbox: {
          x: word.bbox?.x0 ?? 0,
          y: word.bbox?.y0 ?? 0,
          width: (word.bbox?.x1 ?? 0) - (word.bbox?.x0 ?? 0),
          height: (word.bbox?.y1 ?? 0) - (word.bbox?.y0 ?? 0),
        },
        ocrConfidence: word.confidence,
      }));
  } catch {
    return [];
  }
}
