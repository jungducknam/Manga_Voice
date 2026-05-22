import type { ScrollState } from '../sfx/timing';

export class ViewportTracker {
  private lastScrollY = window.scrollY;
  private lastSampleAt = performance.now();
  private lastScrollAt = performance.now();
  private velocityPxPerMs = 0;

  sample(now = performance.now()): void {
    const currentY = window.scrollY;
    const elapsed = Math.max(1, now - this.lastSampleAt);
    this.velocityPxPerMs = Math.abs(currentY - this.lastScrollY) / elapsed;

    if (currentY !== this.lastScrollY) {
      this.lastScrollAt = now;
    }

    this.lastScrollY = currentY;
    this.lastSampleAt = now;
  }

  getViewportCenterY(): number {
    return window.scrollY + window.innerHeight / 2;
  }

  getScrollState(now = performance.now()): ScrollState {
    return {
      velocityPxPerMs: this.velocityPxPerMs,
      idleForMs: now - this.lastScrollAt,
    };
  }
}
