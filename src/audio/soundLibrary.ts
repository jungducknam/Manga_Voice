import type { SfxCategory } from '../sfx/types';

const SOUND_FILES: Partial<Record<SfxCategory, string>> = {
  impact: 'assets/sounds/impact_01.webm',
  crash: 'assets/sounds/crash_01.webm',
  whoosh: 'assets/sounds/whoosh_01.webm',
  slash: 'assets/sounds/slash_01.webm',
  heartbeat: 'assets/sounds/heartbeat_01.webm',
};

export async function loadSoundBuffer(
  context: AudioContext,
  category: SfxCategory,
): Promise<AudioBuffer | null> {
  const file = SOUND_FILES[category];
  if (!file) {
    return null;
  }

  try {
    const response = await fetch(chrome.runtime.getURL(file));
    if (!response.ok) {
      return null;
    }
    const arrayBuffer = await response.arrayBuffer();
    return context.decodeAudioData(arrayBuffer);
  } catch {
    return null;
  }
}
