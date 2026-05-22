const OCR_NOISE_RE = /[|()[\]{}"'“”‘’「」『』〈〉《》]/g;

export function normalizeSfxText(input: string): string {
  return input
    .normalize('NFKC')
    .replace(/\s+/g, '')
    .replace(OCR_NOISE_RE, '')
    .replace(/[。]/g, '.')
    .toUpperCase();
}
