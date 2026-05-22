import { describe, expect, it } from 'vitest';
import { sampleBackground } from '../src/vision/backgroundSampler';

function imageData(width: number, height: number, fill: [number, number, number, number]): ImageData {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let index = 0; index < data.length; index += 4) {
    data[index] = fill[0];
    data[index + 1] = fill[1];
    data[index + 2] = fill[2];
    data[index + 3] = fill[3];
  }
  return { data, width, height, colorSpace: 'srgb' } as ImageData;
}

describe('sampleBackground', () => {
  it('marks mostly white bubble-like regions', () => {
    const sample = sampleBackground(imageData(12, 12, [248, 248, 246, 255]), {
      x: 2,
      y: 2,
      width: 6,
      height: 6,
    });

    expect(sample.mostlyWhite).toBe(true);
    expect(sample.whiteRatio).toBe(1);
  });

  it('does not mark dark or illustrated regions as mostly white', () => {
    const sample = sampleBackground(imageData(12, 12, [80, 75, 70, 255]), {
      x: 2,
      y: 2,
      width: 6,
      height: 6,
    });

    expect(sample.mostlyWhite).toBe(false);
    expect(sample.whiteRatio).toBe(0);
  });
});
