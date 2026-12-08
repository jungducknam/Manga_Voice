import { describe, expect, it } from 'vitest';

import { getSoundFilesForCategory } from '../src/audio/soundLibrary';

describe('getSoundFilesForCategory', () => {
  it('maps local sound files to matching SFX categories', () => {
    expect(getSoundFilesForCategory('impact')).toEqual([
      'assets/sounds/punch-sound-effect-meme.mp3',
      'assets/sounds/vine-boom.mp3',
    ]);
    expect(getSoundFilesForCategory('slash')).toEqual([
      'assets/sounds/katana-schwing.mp3',
      'assets/sounds/katana-sound-gmod-source.mp3',
    ]);
    expect(getSoundFilesForCategory('whoosh')).toEqual([
      'assets/sounds/faaah.mp3',
      'assets/sounds/1-wind-blowing-crow-cawing-creaky-tree-sound.mp3',
    ]);
    expect(getSoundFilesForCategory('ambient')).toEqual([
      'assets/sounds/faaah.mp3',
      'assets/sounds/1-wind-blowing-crow-cawing-creaky-tree-sound.mp3',
    ]);
    expect(getSoundFilesForCategory('emphasis')).toEqual(['assets/sounds/faaah.mp3']);
  });
});
