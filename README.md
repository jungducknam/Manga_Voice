# Manga Voice

Manga Voice is a Chrome Manifest V3 extension that detects manga and webtoon sound-effect text in the current viewport and plays matching local audio. It is designed for Korean and English onomatopoeia such as `쾅!!!`, `휘이이...`, `두근두근`, `지직`, `BOOM`, `WHOOSH`, and `CRASH`.

The product goal is not to understand an entire comic page. The MVP focuses on the visible viewport, conservative detection, and non-annoying playback. Missing a few effects is better than playing sounds for normal dialogue.

## What It Does

- Enables only on the current tab after the user clicks the extension popup.
- Captures the visible viewport with `chrome.tabs.captureVisibleTab`.
- Runs OCR locally with bundled Tesseract assets.
- Classifies likely sound-effect text into categories such as impact, crash, whoosh, slash, heartbeat, electric, liquid, and ambient.
- Plays a matching sound through an MV3 offscreen audio document.
- Uses procedural Web Audio fallbacks when sample files are not present.
- Prevents repeated playback of the same detected text with cooldown and dedupe logic.
- Provides a debug overlay for detected candidate boxes and scores.

## Current MVP Status

This repository contains a working MV3 extension scaffold and the core local-first detection/playback pipeline:

- Popup UI for enable/disable, volume, sensitivity, and debug overlay.
- Service worker for tab-scoped activation, screenshot capture, and offscreen audio routing.
- Content script for viewport tracking, capture scheduling, OCR candidate extraction, classification, timing, and dedupe.
- Offscreen audio document with procedural synth playback.
- Local Tesseract worker/core/traineddata packaging for `eng` and `kor`.
- Unit tests for SFX normalization, classification, timing, dedupe, capture scheduling, tab activation state, and background sampling.
- Build-time MV3 safety check for `Function(...)`, `new Function(...)`, and `eval(...)` patterns in generated extension JavaScript.

## Privacy Model

Manga Voice is local-first.

- Screenshots are captured only for the active tab after user activation.
- Screenshots are not uploaded to a server.
- OCR text is not uploaded to a server.
- Comic images are not stored by the extension.
- The MVP does not request broad host permissions.
- The manifest uses only:
  - `activeTab`
  - `scripting`
  - `storage`
  - `offscreen`

Tab activation is scoped to the current tab and is cleared when the tab navigates or closes.

## Architecture

```text
Popup
  └─ enable/disable, volume, sensitivity, debug overlay

Service Worker
  ├─ injects the content script into the active tab
  ├─ tracks enabled tab IDs
  ├─ captures the visible viewport
  └─ forwards approved playback events to the offscreen document

Content Script
  ├─ tracks scroll and viewport state
  ├─ throttles capture requests
  ├─ runs OCR/candidate extraction
  ├─ classifies likely SFX text
  ├─ decides playback timing
  └─ draws optional debug overlays

Vision
  ├─ Tesseract OCR adapter
  ├─ candidate extraction
  └─ background sampling for dialogue false-positive reduction

SFX Core
  ├─ text normalization
  ├─ regex rules and category scoring
  ├─ timing rules
  └─ dedupe/cooldown store

Offscreen Audio
  ├─ local sample lookup
  └─ procedural Web Audio fallback synthesis
```

## Detection Strategy

The classifier combines text and visual signals:

- Pattern match score: known Korean/English SFX words and regexes.
- Visual size score: large text relative to the viewport scores higher.
- Punctuation/repetition score: `!!!`, `...`, `~`, and repeated letters increase confidence.
- Non-dialogue score: small text on mostly white backgrounds is penalized as likely speech-bubble text.
- OCR confidence score: used as a weak signal only, because stylized manga lettering often has low OCR confidence.

Sensitivity thresholds:

- Conservative: `0.74`
- Normal: `0.64`
- Hype: `0.52`

## Playback Strategy

The timing engine only plays candidates when they are in the likely reading zone:

- Candidate center must be roughly between 42% and 82% of the viewport height.
- Fast scrolling suppresses playback.
- Lower-viewport candidates may receive a short delay.
- Same candidate is blocked for 20 seconds.
- Same category is throttled for 600 ms.
- Heavy impact/crash sounds are throttled for 900 ms.

## Development

### Requirements

- Node.js 22+
- npm 11+
- Chrome or Chromium for manual extension testing
- GitHub CLI only if publishing from the command line

### Install

```bash
npm install
```

### Test

```bash
npm test -- --run
```

### Typecheck

```bash
npm run typecheck
```

### Build

```bash
npm run build
```

The production extension is emitted to:

```text
dist/
```

### MV3 Safety Check

```bash
npm run check:mv3
```

This scans generated JavaScript for dynamic code patterns that are unsafe for Manifest V3 extension review.

## Loading in Chrome

1. Run `npm run build`.
2. Open `chrome://extensions`.
3. Enable Developer Mode.
4. Click Load unpacked.
5. Select the `dist/` folder.
6. Open a webtoon or manga page.
7. Click the Manga Voice extension icon.
8. Enable it for the current tab.

## Project Structure

```text
src/
  audio/        Offscreen audio player and procedural synths
  background/   MV3 service worker, offscreen manager, tab activation state
  content/      Content script, capture scheduler, viewport tracking, debug overlay
  options/      Options page shell
  popup/        Popup controls
  sfx/          Pure SFX normalization, rules, classification, timing, dedupe
  shared/       Messages, settings, logger
  vision/       OCR adapter, candidate extraction, background sampling

tests/
  Unit tests for the deterministic core behavior

scripts/
  Build helpers and MV3 safety checks
```

## Test Coverage

The current test suite covers:

- `normalizeSfxText`
- `classifySfxCandidate`
- `shouldPlayCandidate`
- `SfxDedupeStore`
- `CaptureScheduler`
- tab activation state
- background sampling

The project was developed with a TDD loop: failing tests first, implementation second, then full verification.

## Limitations

- OCR accuracy on highly stylized, rotated, outlined, or distorted lettering is still the main risk.
- Japanese OCR assets are not bundled yet, even though the settings type reserves `jpn`.
- Procedural audio is functional but intentionally minimal.
- Real-world comic fixture tests are not included because copyrighted manga/webtoon images should not be committed.
- Manual browser testing is still needed across common webtoon sites.

## Roadmap

- Add synthetic OCR fixture images for smoke tests.
- Add optional Japanese traineddata packaging.
- Improve text-region detection before OCR.
- Add a small local ONNX text detector for stylized SFX candidates.
- Add richer sound packs with user-selectable styles.
- Add per-site optional auto-enable permissions.
- Add a compact in-page diagnostics panel for development builds.

## Repository Name

The GitHub repository is intended to be published as:

```text
Manga_Voice
```

## License

No license has been selected yet.
