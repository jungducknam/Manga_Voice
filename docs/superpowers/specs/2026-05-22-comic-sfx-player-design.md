# Comic SFX Player Design

## Goal

Build a Chrome Manifest V3 extension that detects visible manga/webtoon sound-effect text in the current viewport and plays matching local sound effects without sending screenshots or OCR output to a server.

## Product Scope

The MVP is conservative. It activates only when the user enables it on the current tab, captures only the visible viewport, throttles capture/OCR work, classifies obvious large SFX text, and plays each detected event once around the user's likely reading zone.

Out of scope for the MVP: full-page pre-analysis, cloud OCR, broad host permissions, persistent screenshot storage, and automatic activation on every comic site.

## Architecture

The service worker owns Chrome extension APIs: injecting the content script, capturing the visible tab, and ensuring an offscreen audio document exists. The content script owns page observation, capture scheduling, candidate classification, timing decisions, and optional debug overlays. The offscreen document owns Web Audio playback.

Pure SFX modules are isolated under `src/sfx` so they can be built with TDD: normalization, rule classification, timing, and dedupe. Chrome-bound modules are kept thin and typed through shared messages/settings.

## Data Flow

1. The user opens the popup and enables the current tab.
2. The service worker injects the content script and stores settings.
3. The content script waits for scroll idle or meaningful viewport movement.
4. The content script asks the service worker for `CAPTURE_VIEWPORT`.
5. The service worker calls `chrome.tabs.captureVisibleTab`.
6. The content script runs OCR/candidate extraction, classifies SFX, and checks timing/dedupe rules.
7. The service worker forwards `PLAY_SFX` to the offscreen audio document.
8. The offscreen audio document plays a local sample when available or a procedural synth fallback.

## Testing Strategy

Use Vitest for deterministic unit tests. The first TDD pass covers pure behavior:

- `normalizeSfxText`
- `classifySfxCandidate`
- `shouldPlayCandidate`
- `SfxDedupeStore`
- `CaptureScheduler`

Extension integration is verified with TypeScript compile and Vite build. OCR is implemented behind a small interface so missing OCR assets fail silently at runtime rather than breaking the extension.

## Acceptance Criteria

- The unpacked extension builds as MV3.
- Popup supports enable/disable, volume, sensitivity, and debug overlay.
- Capture scheduling enforces an 800 ms minimum interval and scroll idle behavior.
- Obvious Korean/English SFX strings classify into useful categories.
- Candidate playback only happens in the central/lower reading zone and respects cooldowns.
- Audio playback uses an offscreen document and local/procedural Web Audio.
- The extension does not request broad host permissions and does not make OCR/model network calls by default.
