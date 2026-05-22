import type { BBox } from '../sfx/types';

export type BackgroundSample = {
  mostlyWhite: boolean;
  whiteRatio: number;
};

type ImageDataLike = Pick<ImageData, 'data' | 'width' | 'height'>;

export function sampleBackground(imageData: ImageDataLike, bbox: BBox, padding = 4): BackgroundSample {
  const startX = Math.max(0, Math.floor(bbox.x - padding));
  const startY = Math.max(0, Math.floor(bbox.y - padding));
  const endX = Math.min(imageData.width, Math.ceil(bbox.x + bbox.width + padding));
  const endY = Math.min(imageData.height, Math.ceil(bbox.y + bbox.height + padding));

  let total = 0;
  let white = 0;

  for (let y = startY; y < endY; y += 1) {
    for (let x = startX; x < endX; x += 1) {
      const offset = (y * imageData.width + x) * 4;
      const red = imageData.data[offset] ?? 0;
      const green = imageData.data[offset + 1] ?? 0;
      const blue = imageData.data[offset + 2] ?? 0;
      const alpha = imageData.data[offset + 3] ?? 255;
      total += 1;

      if (alpha > 16 && red >= 235 && green >= 235 && blue >= 230) {
        white += 1;
      }
    }
  }

  const whiteRatio = total === 0 ? 0 : white / total;
  return {
    mostlyWhite: whiteRatio >= 0.72,
    whiteRatio,
  };
}
