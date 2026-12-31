---
name: mobile-responsive-stage
description: >-
  Use this skill when updating responsive CSS, mobile phone landscape mode,
  modal layouts, floating HUD controls, touch coordinate mapping, or PWA icons
  in Lydia's Adventure without breaking iPad or Desktop layouts.
---

# Mobile Responsive Stage & PWA Icons

## Phone Landscape Mode (Not iPad)

Target **only** narrow mobile phones for side-by-side landscape layout (big canvas on the left, vertical dialogue panel on the right), keeping iPad (`744px+`) and Desktop (`1280×720+`) in the normal stacked column layout:

- Native phone landscape: `@media (max-height: 520px) and (orientation: landscape)`
- Portrait-held phone auto-rotated `+90°` CW: `@media (max-width: 560px) and (orientation: portrait)`
- Never lock `"orientation": "landscape"` in [manifest.webmanifest](../../../manifest.webmanifest) so iPads stay free to rotate naturally.

### Key CSS Mechanics ([style.css](../../../style.css))

1. `.game-shell` uses `position: relative` normally and switches to `position: fixed; top: 0; left: 100vw; width: 100dvh; height: 100vw; transform: rotate(90deg); transform-origin: 0 0;` on narrow portrait phones, with swapped `env(safe-area-inset-*)` padding.
2. `.stage-overlay` uses `position: absolute; inset: 0;` (not `fixed`) so every overlay (Start, Settings, Complete, Skin, Loading) stays centered inside the rotated shell.
3. `.stage-wrap` sets `container-type: size;` and `.canvas-frame` uses `width: min(100cqw, calc(100cqh * 16 / 9));` so the 16:9 stage fills maximum available space beside `.dialogue-dock`.
4. **Rotated `backdrop-filter` workaround**: Inside `@media (max-width: 560px) and (orientation: portrait)`, set `backdrop-filter: none; -webkit-backdrop-filter: none; background: rgba(14, 18, 30, 0.86);` on `.stage-overlay` to prevent Chromium/WebKit half-screen blur tile seams.
5. Keep the `@media (max-width: 560px) and (orientation: portrait)` block **after** the shared phone-landscape block so its rotation and swapped safe-area padding win cleanly.

## Rotation-Aware Canvas Input ([game-engine.js](../../../js/engine/game-engine.js))

- `isShellRotatedCW()` checks `getComputedStyle(dom.gameShell).transform` for a `+90°` matrix (`Math.abs(a) < 0.15 && b > 0.85`).
- `clientToLogical(clientX, clientY)` swaps axes when rotated:
  - `x = ((clientY - rect.top) / rect.height) * C.WIDTH`
  - `y = ((rect.right - clientX) / rect.width) * C.HEIGHT`

## Minimalist HUD & PWA Icons

- Keep the gameplay screen uncluttered: secondary actions (level select, skin picker, audio, BGM, restart, force refresh) live inside the floating settings gear modal (`#btn-settings` / `#overlay-settings`).
- Skin selector modal shows only character previews, names, green selected border, and one `确认` button.
- Regenerate web/mobile/tablet Home Screen icons with zero extra Python packages via [generate_icons.py](../../../tools/generate_icons.py) (uses `chrome-headless-shell` + standard library `struct` for PNG/ICO packing):
  - `icons/icon-512.png`, `icons/icon-192.png`, `icons/apple-touch-icon.png` (180×180 opaque square), `icons/favicon-32.png`, `favicon.ico`.
