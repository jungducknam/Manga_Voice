# Comic SFX Player Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a test-covered Chrome MV3 extension that detects visible comic SFX text and plays matching audio.

**Architecture:** Chrome-specific code is kept in service worker, content script, popup, and offscreen audio modules. Deterministic behavior lives in pure TypeScript modules under `src/sfx` and `src/content` so TDD can drive the core logic.

**Tech Stack:** TypeScript, Vite, React for popup/options, Vitest, Chrome MV3 APIs, Tesseract.js integration behind a local-first wrapper.

---

### Task 1: Project Scaffold

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `vitest.config.ts`
- Create: `manifest.json`
- Create: `index.html`
- Create: `public/offscreen.html`
- Create: `src/setupTests.ts`

- [ ] Create the package/config files and install dependencies.
- [ ] Run `npm test -- --run` and confirm Vitest starts.
- [ ] Run `npm run typecheck` and confirm TypeScript starts.

### Task 2: SFX Core With TDD

**Files:**
- Test: `tests/normalize.test.ts`
- Test: `tests/classifier.test.ts`
- Create: `src/sfx/types.ts`
- Create: `src/sfx/normalize.ts`
- Create: `src/sfx/rules.ts`
- Create: `src/sfx/classifier.ts`

- [ ] Write failing tests for normalization and classification.
- [ ] Run the tests and confirm they fail because implementation is missing.
- [ ] Implement minimal normalization/rule scoring.
- [ ] Run targeted tests and confirm they pass.

### Task 3: Timing, Dedupe, Scheduler With TDD

**Files:**
- Test: `tests/timing.test.ts`
- Test: `tests/dedupe.test.ts`
- Test: `tests/captureScheduler.test.ts`
- Create: `src/sfx/timing.ts`
- Create: `src/sfx/dedupe.ts`
- Create: `src/content/captureScheduler.ts`

- [ ] Write failing tests for reading-zone timing, cooldowns, and capture throttling.
- [ ] Run the tests and confirm they fail because implementation is missing.
- [ ] Implement minimal timing, dedupe, and scheduler code.
- [ ] Run targeted tests and confirm they pass.

### Task 4: Extension Integration

**Files:**
- Create: `src/shared/messages.ts`
- Create: `src/shared/settings.ts`
- Create: `src/shared/logger.ts`
- Create: `src/background/serviceWorker.ts`
- Create: `src/background/offscreenManager.ts`
- Create: `src/content/index.ts`
- Create: `src/content/viewportTracker.ts`
- Create: `src/content/debugOverlay.ts`
- Create: `src/vision/preprocess.ts`
- Create: `src/vision/tesseractEngine.ts`
- Create: `src/vision/candidateExtractor.ts`
- Create: `src/vision/ocrWorker.ts`

- [ ] Add typed messages/settings.
- [ ] Wire popup enablement through service worker injection.
- [ ] Wire content capture requests and candidate playback decisions.
- [ ] Keep OCR failure silent and local-first.

### Task 5: Audio and UI

**Files:**
- Create: `src/audio/audioPlayer.ts`
- Create: `src/audio/proceduralSynth.ts`
- Create: `src/audio/soundLibrary.ts`
- Create: `src/audio/offscreen.ts`
- Create: `src/popup/popup.tsx`
- Create: `src/options/options.tsx`
- Create: `src/styles.css`

- [ ] Implement offscreen audio playback with procedural fallbacks.
- [ ] Implement popup controls.
- [ ] Implement options shell and privacy copy.

### Task 6: Verification and Review

**Files:**
- All source and test files.

- [ ] Run `npm test -- --run`.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm run build`.
- [ ] Dispatch final code review subagent and fix important issues.
