---
name: headless-visual-qa
description: >-
  Use this skill when verifying gameplay logic, responsive layouts, touch hit
  targets, modals, or 2D Canvas artwork using headless Chromium screenshots and
  DOM assertions in Lydia's Adventure.
---

# Headless Visual QA & Automated Testing

## Zero-Dependency Harness Pattern

Run tests using Python's `http.server` + Playwright's `chrome-headless-shell` (`~/.cache/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell`). Keep ad-hoc verification scripts and generated screenshots **outside the git repository** (e.g., `/tmp` or a scratch/artifacts directory).

1. Serve the repo root on an ephemeral localhost port (`("127.0.0.1", 0)`), injecting test JS before `</body>` on synthetic routes like `/__test__.html`.
2. Stub `AudioContext.prototype.decodeAudioData` in logic tests so audio preloading resolves quickly without real playback hardware.
3. Capture `window.addEventListener('error')` and `unhandledrejection`, write a JSON summary to `data-tests="..."`, and run headless Chromium with `--dump-dom --virtual-time-budget=...`.
4. Capture PNG screenshots with `--screenshot=<path> --window-size=<w>,<h> --hide-scrollbars`.

For quick batch scene/character captures, see [capture_screenshots.py](../../../tools/capture_screenshots.py).

## Required Viewport Matrix

Test layout-affecting changes across all three device classes:
- **Desktop**: `1280×720` (column layout, dialogue below canvas)
- **Narrow Mobile Phones** (auto-landscape + right-side dialogue):
  - iPhone SE: `375×667` (rotated portrait) and `667×375` (landscape)
  - iPhone 15: `393×852` (rotated portrait) and `852×393` (landscape)
- **Tablets / iPad** (must stay in standard column layout, NOT rotated):
  - `768×1024` (portrait) and `1024×768` (landscape)

## Rotation-Aware Pointer Testing

When testing a `+90deg` rotated portrait phone (`rect.height > rect.width`), map logical `(lx, ly)` canvas coordinates (`1280×720`) to client coordinates inversely:
```js
const clientX = isRot ? rect.right - (ly / 720) * rect.width : rect.left + (lx / 1280) * rect.width;
const clientY = isRot ? rect.top + (lx / 1280) * rect.height : rect.top + (ly / 720) * rect.height;
```

## Checklist Before Committing

- Assert `passed === true`, `errors.length === 0`, and `jsErrors.length === 0`.
- Assert modals have no vertical scroll overflow (`card.scrollHeight <= card.clientHeight + 2`).
- Assert floating controls (`#princess-bar` vs `#btn-settings`) never overlap (swap X/Y axes when rotated).
- Open key screenshots with `read_file` to catch visual issues that DOM checks miss: clipping, stray Canvas paths, blur-tile seams, wrong facing directions, misaligned glasses/props, and unreadable text at `0.50` scale.
