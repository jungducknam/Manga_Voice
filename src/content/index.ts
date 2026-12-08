import { CaptureScheduler } from './captureScheduler';
import { clearDebugOverlay, renderDebugOverlay } from './debugOverlay';
import { logDebugRecognition } from './debugLogging';
import { createEmphasisBubbleCandidate } from './emphasisBubble';
import { ViewportTracker } from './viewportTracker';
import { extractTextCandidatesFromScreenshot } from '../vision/candidateExtractor';
import { classifySfxCandidate } from '../sfx/classifier';
import { SfxDedupeStore, createDedupeKey } from '../sfx/dedupe';
import { shouldPlayCandidate } from '../sfx/timing';
import type { ExtensionMessage, MessageResponse } from '../shared/messages';
import { isExtensionMessage } from '../shared/messages';
import { DEFAULT_SETTINGS, sanitizeSettings, type Settings } from '../shared/settings';
import type { SfxCandidate, SfxEvent, Viewport } from '../sfx/types';

const scheduler = new CaptureScheduler();
const tracker = new ViewportTracker();
const dedupeStore = new SfxDedupeStore();

let settings: Settings = DEFAULT_SETTINGS;
let ocrRunning = false;
let initialized = false;

function viewport(): Viewport {
  return {
    width: window.innerWidth,
    height: window.innerHeight,
    scrollY: window.scrollY,
  };
}

async function sendMessage<T>(message: ExtensionMessage): Promise<MessageResponse<T>> {
  return chrome.runtime.sendMessage(message);
}

async function captureAndAnalyze(): Promise<void> {
  if (!settings.enabled || ocrRunning) {
    return;
  }

  ocrRunning = true;
  try {
    const response = await sendMessage<ExtensionMessage>({ type: 'CAPTURE_VIEWPORT' });
    if (!response.ok || !response.data || response.data.type !== 'CAPTURE_RESULT') {
      return;
    }

    const textCandidates = await extractTextCandidatesFromScreenshot(response.data.dataUrl, settings);
    const currentViewport = viewport();
    const classifiedSfx = textCandidates
      .map((candidate) =>
        classifySfxCandidate(
          {
            rawText: candidate.rawText,
            bbox: candidate.bbox,
            viewport: currentViewport,
            pageY: window.scrollY + candidate.bbox.y,
            ocrConfidence: candidate.ocrConfidence,
            background: candidate.background,
          },
          { sensitivity: settings.sensitivity, now: Date.now() },
        ),
      )
      .filter((candidate): candidate is SfxCandidate => candidate !== null);
    const emphasisCandidate = createEmphasisBubbleCandidate(textCandidates, currentViewport, Date.now());
    const playbackCandidates = emphasisCandidate ? [emphasisCandidate] : classifiedSfx;

    if (settings.debugOverlay) {
      logDebugRecognition(textCandidates, playbackCandidates);
      renderDebugOverlay(playbackCandidates);
    }

    for (const candidate of playbackCandidates) {
      const decision = shouldPlayCandidate(candidate, currentViewport, tracker.getScrollState());
      if (!decision.shouldPlay || !dedupeStore.canPlay(candidate)) {
        continue;
      }

      const event: SfxEvent = {
        category: candidate.category ?? 'ambient',
        text: candidate.normalizedText,
        intensity: candidate.intensity,
        delayMs: decision.delayMs,
        dedupeKey: createDedupeKey(candidate),
      };
      dedupeStore.markPlayed(candidate);
      void sendMessage({ type: 'PLAY_SFX', event });
    }
  } finally {
    ocrRunning = false;
  }
}

function maybeScheduleCapture(): void {
  const now = performance.now();
  tracker.sample(now);

  const shouldCapture = scheduler.shouldCapture({
    enabled: settings.enabled,
    visible: document.visibilityState === 'visible',
    ocrRunning,
    now,
    scrollIdleForMs: tracker.getScrollState(now).idleForMs,
    viewportCenterY: tracker.getViewportCenterY(),
  });

  if (!shouldCapture) {
    return;
  }

  scheduler.markCaptured(now, tracker.getViewportCenterY());
  void captureAndAnalyze();
}

function applySettings(nextSettings: Settings): void {
  settings = sanitizeSettings(nextSettings);
  if (!settings.debugOverlay) {
    clearDebugOverlay();
  }
  if (settings.enabled) {
    maybeScheduleCapture();
  }
}

function init(): void {
  if (initialized) {
    return;
  }
  initialized = true;

  window.addEventListener('scroll', maybeScheduleCapture, { passive: true });
  window.addEventListener('resize', maybeScheduleCapture);
  document.addEventListener('visibilitychange', maybeScheduleCapture);

  chrome.runtime.onMessage.addListener((message: unknown) => {
    if (isExtensionMessage(message) && message.type === 'SETTINGS_UPDATED') {
      applySettings(message.settings);
    }
    return false;
  });
}

init();
