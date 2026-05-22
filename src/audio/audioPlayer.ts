import { playProceduralSfx } from './proceduralSynth';
import { loadSoundBuffer } from './soundLibrary';
import type { Settings } from '../shared/settings';
import type { SfxEvent } from '../sfx/types';

const MAX_SIMULTANEOUS_SOUNDS = 3;

export class AudioPlayer {
  private context?: AudioContext;
  private activeSounds = 0;
  private buffers = new Map<string, AudioBuffer | null>();

  async play(event: SfxEvent, settings: Settings): Promise<void> {
    if (settings.muted || settings.volume <= 0 || this.activeSounds >= MAX_SIMULTANEOUS_SOUNDS) {
      return;
    }

    const context = this.getContext();
    if (context.state === 'suspended') {
      await context.resume();
    }

    window.setTimeout(() => {
      void this.playNow(context, event, settings);
    }, Math.max(0, event.delayMs));
  }

  private getContext(): AudioContext {
    this.context ??= new AudioContext();
    return this.context;
  }

  private async playNow(context: AudioContext, event: SfxEvent, settings: Settings): Promise<void> {
    this.activeSounds += 1;

    try {
      const cacheKey = event.category;
      if (!this.buffers.has(cacheKey)) {
        this.buffers.set(cacheKey, await loadSoundBuffer(context, event.category));
      }

      const buffer = this.buffers.get(cacheKey);
      if (!buffer) {
        playProceduralSfx(context, event.category, event.intensity, settings.volume);
        return;
      }

      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = buffer;
      source.playbackRate.value = 0.94 + Math.random() * 0.12;
      gain.gain.value = settings.volume * (0.45 + event.intensity * 0.55);
      source.connect(gain);
      gain.connect(context.destination);
      source.start();
      source.onended = () => {
        this.activeSounds = Math.max(0, this.activeSounds - 1);
      };
    } finally {
      window.setTimeout(() => {
        this.activeSounds = Math.max(0, this.activeSounds - 1);
      }, 1800);
    }
  }
}
