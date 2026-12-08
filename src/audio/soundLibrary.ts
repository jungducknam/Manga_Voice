import type { SfxCategory } from '../sfx/types';

const SOUND_FILES: Partial<Record<SfxCategory, readonly string[]>> = {
  impact: ['assets/sounds/punch-sound-effect-meme.mp3', 'assets/sounds/vine-boom.mp3'],
  crash: ['assets/sounds/vine-boom.mp3'],
  whoosh: ['assets/sounds/faaah.mp3', 'assets/sounds/1-wind-blowing-crow-cawing-creaky-tree-sound.mp3'],
  slash: ['assets/sounds/katana-schwing.mp3', 'assets/sounds/katana-sound-gmod-source.mp3'],
  ambient: ['assets/sounds/faaah.mp3', 'assets/sounds/1-wind-blowing-crow-cawing-creaky-tree-sound.mp3'],
  emphasis: ['assets/sounds/faaah.mp3'],
};

export function getSoundFilesForCategory(category: SfxCategory): readonly string[] {
  return SOUND_FILES[category] ?? [];
}

export async function loadSoundBuffer(
  context: AudioContext,
  category: SfxCategory,
): Promise<AudioBuffer | null> {
  const files = getSoundFilesForCategory(category);
  const file = files[Math.floor(Math.random() * files.length)];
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
