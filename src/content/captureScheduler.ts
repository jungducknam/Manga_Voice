export type CaptureSchedulerState = {
  enabled: boolean;
  visible: boolean;
  ocrRunning: boolean;
  now: number;
  scrollIdleForMs: number;
  viewportCenterY: number;
};

type CaptureSchedulerOptions = {
  minCaptureIntervalMs?: number;
  minScrollIdleMs?: number;
  minViewportMovePx?: number;
};

export class CaptureScheduler {
  private readonly minCaptureIntervalMs: number;
  private readonly minScrollIdleMs: number;
  private readonly minViewportMovePx: number;
  private lastCapturedAt = Number.NEGATIVE_INFINITY;
  private lastCapturedViewportCenterY: number | undefined;
  private captureQueued = false;

  constructor(options: CaptureSchedulerOptions = {}) {
    this.minCaptureIntervalMs = options.minCaptureIntervalMs ?? 800;
    this.minScrollIdleMs = options.minScrollIdleMs ?? 180;
    this.minViewportMovePx = options.minViewportMovePx ?? 300;
  }

  shouldCapture(state: CaptureSchedulerState): boolean {
    if (!state.enabled || !state.visible || state.ocrRunning || this.captureQueued) {
      return false;
    }

    if (state.now - this.lastCapturedAt < this.minCaptureIntervalMs) {
      return false;
    }

    const isIdle = state.scrollIdleForMs >= this.minScrollIdleMs;
    const movedEnough =
      this.lastCapturedViewportCenterY === undefined ||
      Math.abs(state.viewportCenterY - this.lastCapturedViewportCenterY) >= this.minViewportMovePx;

    if (!isIdle && !movedEnough) {
      return false;
    }

    this.captureQueued = true;
    return true;
  }

  markCaptured(now: number, viewportCenterY: number): void {
    this.lastCapturedAt = now;
    this.lastCapturedViewportCenterY = viewportCenterY;
    this.captureQueued = false;
  }
}
