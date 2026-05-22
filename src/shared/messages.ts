import type { SfxCandidate, SfxEvent } from '../sfx/types';
import type { Settings } from './settings';

export type ExtensionMessage =
  | { type: 'GET_POPUP_STATE' }
  | { type: 'ENABLE_ON_TAB' }
  | { type: 'DISABLE_ON_TAB' }
  | { type: 'CAPTURE_VIEWPORT' }
  | { type: 'CAPTURE_RESULT'; dataUrl: string; capturedAt: number }
  | { type: 'PLAY_SFX'; event: SfxEvent }
  | { type: 'OFFSCREEN_PLAY_SFX'; event: SfxEvent; settings: Settings }
  | { type: 'SETTINGS_UPDATED'; settings: Settings }
  | { type: 'DEBUG_CANDIDATES'; candidates: SfxCandidate[] };

export type MessageResponse<T = unknown> = {
  ok: boolean;
  data?: T;
  error?: string;
};

export function isExtensionMessage(value: unknown): value is ExtensionMessage {
  return typeof value === 'object' && value !== null && 'type' in value;
}
