export type SfxCategory =
  | 'impact'
  | 'crash'
  | 'whoosh'
  | 'slash'
  | 'footstep'
  | 'heartbeat'
  | 'electric'
  | 'liquid'
  | 'ambient'
  | 'emphasis';

export type BBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type Viewport = {
  width: number;
  height: number;
  scrollY: number;
};

export type SfxCandidate = {
  rawText: string;
  normalizedText: string;
  bbox: BBox;
  ocrConfidence?: number;
  category?: SfxCategory;
  score: number;
  intensity: number;
  pageY: number;
  firstSeenAt: number;
};

export type SfxEvent = {
  category: SfxCategory;
  text: string;
  intensity: number;
  delayMs: number;
  dedupeKey: string;
};
