import { sampleBackground } from './backgroundSampler';
import { dataUrlToImageData } from './preprocess';
import { recognizeTextCandidates, type OcrTextCandidate } from './tesseractEngine';
import type { Settings } from '../shared/settings';

export async function extractTextCandidatesFromScreenshot(dataUrl: string, settings: Settings): Promise<OcrTextCandidate[]> {
  const candidates = await recognizeTextCandidates(dataUrl, settings.languages);

  try {
    const imageData = await dataUrlToImageData(dataUrl);
    return candidates.map((candidate) => ({
      ...candidate,
      background: sampleBackground(imageData, candidate.bbox),
    }));
  } catch {
    return candidates;
  }
}
