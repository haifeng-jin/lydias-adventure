# AGENTS.md — Lydia 的上学大冒险

Zero-build 2D side-scrolling point-and-click puzzle game (HTML/CSS/vanilla JS + Gemini TTS Mandarin voices), deployed directly to GitHub Pages at `https://haifengjin.com/lydias-adventure/`.

## Architecture

- **`js/engine/`** — Plot-agnostic engine (`constants.js`, `skeleton.js`, `world-state.js`, `audio.js`, `bgm.js`, `dialogue.js`, `stage-renderer.js`, `game-engine.js`)
- **`js/art/`** — Shared Canvas2D storybook art (`primitives.js`, `rig2d.js`, `props.js`, `animals.js`, `characters.js`, `ui-icons.js`)
- **`js/scenes/`** — Pure room backdrop renderers (`level1-scenes.js`, `level2-scenes.js`, `level4-scenes.js`)
- **`js/content/`** — Story data, voice source of truth, BGM themes, shared plot helpers, and Levels 1–4 (`characters-meta.js`, `bgm-themes.js`, `plot-helpers.js`, `level1/`–`level4/`)
- **`audio/`** — Validated Gemini TTS `.wav` clips (135 total; lazy-loaded per level)
- **`tools/`** — Helper scripts ([generate_voices.py](tools/generate_voices.py), [generate_icons.py](tools/generate_icons.py), [capture_screenshots.py](tools/capture_screenshots.py))
- **`icons/`, `favicon.ico`, `manifest.webmanifest`** — PWA / mobile Home Screen icons

## Core Project Invariants

1. **Single source of truth for dialogue & audio**: flat `{ speaker, text, voiceId }` entries in `js/content/level*/dialogues.js` drive both runtime `VOICE_MANIFEST` and `tools/generate_voices.py`.
2. **Single-location characters**: NPC locations are tracked globally via `js/engine/world-state.js` so no character appears in two rooms at once.
3. **Consistent protagonist face**: Lydia skins vary hair, outfit, props, and soft brow color only—never alter her face geometry in `Rig2D.drawStorybookFace`.
4. **Phone landscape vs iPad**: narrow phones (`<= 560px` portrait auto-rotated `+90°`, `<= 520px` landscape) use side-by-side landscape with the dialogue box on the right; iPads and Desktop stay in column layout.
5. **Uniform cache-busting**: bump every `?v=YYYYMMDD-NN` query string in [index.html](index.html) whenever pushing changes.
6. **Clean repo**: keep temporary QA scripts, screenshots, and `image-generator` concept art outside the git repository.

## Workspace Skills

Consult the matching skill in `.agents/skills/` before starting related work:

| Skill | When to Use |
| :--- | :--- |
| [storybook-character-art](.agents/skills/storybook-character-art/SKILL.md) | Designing/redesigning characters, skins, animals, props, or Canvas2D IK/lip-sync animation |
| [skin-easter-egg-system](.agents/skills/skin-easter-egg-system/SKILL.md) | Adding Lydia skins, alternating Easter eggs, voice-matrix optimization, or Level 4 squad magic |
| [gemini-tts-voice-pipeline](.agents/skills/gemini-tts-voice-pipeline/SKILL.md) | Adding, editing, validating, or preloading Mandarin Gemini TTS `.wav` clips |
| [headless-visual-qa](.agents/skills/headless-visual-qa/SKILL.md) | Running headless Chromium DOM assertions, rotation-aware click tests, and visual screenshot QA |
| [engine-content-architecture](.agents/skills/engine-content-architecture/SKILL.md) | Refactoring, adding levels/rooms/hotspots, or managing world-state NPC locations & tasks |
| [mobile-responsive-stage](.agents/skills/mobile-responsive-stage/SKILL.md) | Editing responsive CSS, phone auto-landscape mode, modals, rotated touch mapping, or PWA icons |
| [zero-build-gh-pages-deploy](.agents/skills/zero-build-gh-pages-deploy/SKILL.md) | Bumping cache-bust versions, checking git cleanliness, committing, and pushing to GitHub Pages |
