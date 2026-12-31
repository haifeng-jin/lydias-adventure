---
name: storybook-character-art
description: >-
  Use this skill when designing, redesigning, or animating 2D Canvas characters,
  Lydia skins, transformed animals, or props in Lydia's Adventure so artwork
  matches the game's warm picture-book style without geometry or seam bugs.
---

# Storybook Character & Animal Art

## Concept-Art-First Workflow

1. Generate concept sheets with `image-generator` (save outputs in the artifacts directory, never inside the git repo).
   - Keep **at most 4 figures per sheet** (e.g., 2×2 or 1×3) so silhouettes and details stay sharp.
   - Specify a plain cream-white background (`#faf6ee`), **zero text/labels/grid lines**, warm Japanese picture-book 2D cel-shaded style, clean dark warm-brown ink outlines (`#2c2530`), and 3/4 view facing slightly left (our draw code uses `ctx.scale(dir, 1)` where facing right is local `+x`, so `faceDir = -1` mirrors to 3/4 left).
2. Inspect every generated sheet with `read_file` before writing draw code.
3. Sculpt organic bezier silhouettes, gradients, surface details (fur tufts, stripes, feather scallops, fabric folds), and highlights in Canvas2D rather than stacking raw circles/ellipses.

## Preserving Character Identity

- When adding a **Lydia skin**, keep `Rig2D.drawStorybookFace` coordinates, eyes, blush, nose, and mouth unchanged (`js/art/characters.js`). Vary only hairstyle, outfit, accessories/held props, and soft eyebrow tint.
- Keep cheeks symmetrical on all characters, draw worn backpacks in **side view** (`Props.drawBackpackSide`), and position crossbody bags on the **back side** matching the strap angle.
- Close hairline gaps between top hair domes and forehead bangs so no skin sliver shows across the forehead.

## Critical Canvas2D & Rigging Rules

1. **Always re-trace outer contours after `ctx.clip()`**: `ctx.restore()` does **not** restore the Canvas path. Calling `ctx.stroke()` after clipped interior shading strokes the last inner shape instead of the silhouette. Use a helper like `fillClipStroke(ctx, traceFn, fillStyle, insideFn, lineWidth)` in [animals.js](../../../js/art/animals.js).
2. **Seamless shoulder & leg joins**: Omit top closing borders on arms/legs (pass `{ openStart: true }` to `Rig2D.drawJointedLimb`, or stroke only the outer side curves) so sleeves and limbs flow cleanly from the torso without dark seam lines.
3. **Exact `Rig2D.drawExpressiveMouth` signature** ([rig2d.js](../../../js/art/rig2d.js)):
   ```js
   Rig2D.drawExpressiveMouth(ctx, cx, cy, style, open, color, opts);
   ```
   Always pass `style` (e.g., `'smile'`) **before** numeric `open` (0..1), and pass `phase` inside `opts`.
4. **Engine-driven animation**:
   - Use 2-bone IK via `Skeleton.solveTwoBoneIK` (`js/engine/skeleton.js`) for walking knees and elbows—verify elbows bend anatomically inward, never outward.
   - Route pose changes through `Skeleton.resolvePose` for smooth pose-to-pose transitions (standing ↔ talking ↔ walking ↔ happy).
   - Add subtle idle breathing (`getBreathing`), periodic blinking, secondary sway (`hairLag`, `skirtSway`, tails/ears/wings), and live Web Audio lip-sync (`getSpeakerSpeech`).

## Module Hygiene

- Split large art domains into dedicated files loaded in dependency order in [index.html](../../../index.html):
  - [primitives.js](../../../js/art/primitives.js) — shared rounded shapes, skies, clouds, foliage, stars
  - [rig2d.js](../../../js/art/rig2d.js) — jointed limbs, shoulder outlines, expressive mouths, storybook faces
  - [props.js](../../../js/art/props.js) — backpack, lunchbox, car (Mazda CX-30), playground gear, doors
  - [animals.js](../../../js/art/animals.js) — transformed cartoon animals (`drawTransformedAnimal`)
  - [characters.js](../../../js/art/characters.js) — Lydia skins, NPCs, skin-magic VFX & wrappers

## Validation

- Render a close-up comparison sheet (skins alongside `classic`, or all animals side-by-side) **and** in-scene shots (full-scale Level 1 + `0.50` scale Level 4) using the `headless-visual-qa` skill, and inspect every image with `read_file`.
