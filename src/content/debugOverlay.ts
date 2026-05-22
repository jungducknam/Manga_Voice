import type { SfxCandidate } from '../sfx/types';

const OVERLAY_ID = 'comic-sfx-player-debug-overlay';

export function renderDebugOverlay(candidates: SfxCandidate[]): void {
  let overlay = document.getElementById(OVERLAY_ID);
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = OVERLAY_ID;
    overlay.style.position = 'fixed';
    overlay.style.inset = '0';
    overlay.style.zIndex = '2147483647';
    overlay.style.pointerEvents = 'none';
    document.documentElement.appendChild(overlay);
  }

  overlay.replaceChildren(
    ...candidates.map((candidate) => {
      const box = document.createElement('div');
      box.style.position = 'absolute';
      box.style.left = `${candidate.bbox.x}px`;
      box.style.top = `${candidate.bbox.y}px`;
      box.style.width = `${candidate.bbox.width}px`;
      box.style.height = `${candidate.bbox.height}px`;
      box.style.border = '2px solid #f97316';
      box.style.background = 'rgba(249, 115, 22, 0.14)';
      box.style.color = '#111827';
      box.style.font = '12px system-ui, sans-serif';
      box.textContent = `${candidate.category ?? 'unknown'} ${candidate.score.toFixed(2)}`;
      return box;
    }),
  );
}

export function clearDebugOverlay(): void {
  document.getElementById(OVERLAY_ID)?.remove();
}
