import { describe, expect, it } from 'vitest';
import { CaptureScheduler, type CaptureSchedulerState } from '../src/content/captureScheduler';

function state(overrides: Partial<CaptureSchedulerState> = {}): CaptureSchedulerState {
  return {
    enabled: true,
    visible: true,
    ocrRunning: false,
    now: 1_000,
    scrollIdleForMs: 180,
    viewportCenterY: 500,
    ...overrides,
  };
}

describe('CaptureScheduler', () => {
  it('requests capture when enabled, visible, idle, and outside the minimum interval', () => {
    const scheduler = new CaptureScheduler();

    expect(scheduler.shouldCapture(state())).toBe(true);
  });

  it('does not request capture when disabled, hidden, or OCR is running', () => {
    expect(new CaptureScheduler().shouldCapture(state({ enabled: false }))).toBe(false);
    expect(new CaptureScheduler().shouldCapture(state({ visible: false }))).toBe(false);
    expect(new CaptureScheduler().shouldCapture(state({ ocrRunning: true }))).toBe(false);
  });

  it('enforces at least 800ms between captures', () => {
    const scheduler = new CaptureScheduler();

    scheduler.markCaptured(1_000, 500);

    expect(scheduler.shouldCapture(state({ now: 1_799, viewportCenterY: 900 }))).toBe(false);
    expect(scheduler.shouldCapture(state({ now: 1_800, viewportCenterY: 900 }))).toBe(true);
  });

  it('allows capture during scrolling only after the viewport center moves by 300px', () => {
    const scheduler = new CaptureScheduler();

    scheduler.markCaptured(1_000, 500);

    expect(scheduler.shouldCapture(state({ now: 1_800, scrollIdleForMs: 80, viewportCenterY: 799 }))).toBe(false);
    expect(scheduler.shouldCapture(state({ now: 1_800, scrollIdleForMs: 80, viewportCenterY: 800 }))).toBe(true);
  });

  it('keeps at most one capture request queued until it is marked captured or OCR starts', () => {
    const scheduler = new CaptureScheduler();

    expect(scheduler.shouldCapture(state())).toBe(true);
    expect(scheduler.shouldCapture(state({ now: 1_100 }))).toBe(false);
    expect(scheduler.shouldCapture(state({ now: 1_100, ocrRunning: true }))).toBe(false);

    scheduler.markCaptured(1_100, 500);

    expect(scheduler.shouldCapture(state({ now: 1_900, viewportCenterY: 900 }))).toBe(true);
  });
});
