import type { SfxCategory } from '../sfx/types';

function createGain(context: AudioContext, volume: number): GainNode {
  const gain = context.createGain();
  gain.gain.value = volume;
  gain.connect(context.destination);
  return gain;
}

function playNoise(context: AudioContext, duration: number, gain: GainNode, filterType: BiquadFilterType, frequency: number): void {
  const sampleCount = Math.max(1, Math.floor(context.sampleRate * duration));
  const buffer = context.createBuffer(1, sampleCount, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < sampleCount; index += 1) {
    data[index] = Math.random() * 2 - 1;
  }

  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = frequency;
  source.buffer = buffer;
  source.connect(filter);
  filter.connect(gain);
  source.start();
  source.stop(context.currentTime + duration);
}

function playTone(context: AudioContext, frequency: number, duration: number, gain: GainNode, type: OscillatorType = 'sine'): void {
  const oscillator = context.createOscillator();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  oscillator.connect(gain);
  oscillator.start();
  oscillator.stop(context.currentTime + duration);
}

export function playProceduralSfx(context: AudioContext, category: SfxCategory, intensity: number, volume: number): void {
  const output = createGain(context, Math.min(1, volume * (0.35 + intensity * 0.65)));
  const now = context.currentTime;
  output.gain.setValueAtTime(0.0001, now);
  output.gain.exponentialRampToValueAtTime(Math.max(0.02, volume), now + 0.02);
  output.gain.exponentialRampToValueAtTime(0.0001, now + 0.2 + intensity * 0.6);

  if (category === 'impact' || category === 'crash') {
    playTone(context, 70 + intensity * 45, 0.22 + intensity * 0.25, output);
    playNoise(context, 0.16 + intensity * 0.18, output, 'lowpass', 900 + intensity * 800);
    return;
  }

  if (category === 'whoosh' || category === 'slash' || category === 'emphasis') {
    playNoise(context, 0.28 + intensity * 0.55, output, 'highpass', category === 'slash' ? 1400 : 600);
    return;
  }

  if (category === 'heartbeat') {
    playTone(context, 82, 0.12, output);
    setTimeout(() => playTone(context, 70, 0.16, output), 170);
    return;
  }

  if (category === 'electric') {
    playTone(context, 130 + Math.random() * 70, 0.12 + intensity * 0.15, output, 'sawtooth');
    playNoise(context, 0.16 + intensity * 0.2, output, 'bandpass', 2400);
    return;
  }

  if (category === 'liquid') {
    playNoise(context, 0.22 + intensity * 0.25, output, 'lowpass', 500);
    return;
  }

  playTone(context, 110, 0.22 + intensity * 0.3, output, 'triangle');
}
