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

type TesseractLine = {
  words?: TesseractWord[];
};

type TesseractParagraph = {
  lines?: TesseractLine[];
};

type TesseractBlock = {
  paragraphs?: TesseractParagraph[];
};

type TesseractData = {
  words?: TesseractWord[];
  blocks?: TesseractBlock[];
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
      workerBlobURL: true,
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
      recognize: (
        image: string,
        options?: Record<string, unknown>,
        output?: Record<string, boolean>,
      ) => Promise<{ data?: TesseractData }>;
    };
    const result = await worker.recognize(dataUrl, {}, { text: true, blocks: true });
    const words = extractWords(result.data);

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
        ocrConfidence: normalizeConfidence(word.confidence),
      }));
  } catch (error) {
    console.warn('[Comic SFX Player] OCR recognition failed', error);
    return [];
  }
}

function extractWords(data: TesseractData | undefined): TesseractWord[] {
  if (data?.words?.length) {
    return data.words;
  }

  return (
    data?.blocks?.flatMap((block) =>
      block.paragraphs?.flatMap((paragraph) => paragraph.lines?.flatMap((line) => line.words ?? []) ?? []) ?? [],
    ) ?? []
  );
}

function normalizeConfidence(confidence: number | undefined): number | undefined {
  if (confidence === undefined) {
    return undefined;
  }

  const normalized = confidence > 1 ? confidence / 100 : confidence;
  return Math.max(0, Math.min(1, normalized));
}
