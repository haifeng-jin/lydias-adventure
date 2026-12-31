---
name: gemini-tts-voice-pipeline
description: >-
  Use this skill when adding, renaming, editing, or regenerating Mandarin Chinese
  voice clips via Gemini TTS, or updating level voice preloading in Lydia's
  Adventure.
---

# Gemini TTS Voice Pipeline

## Single Source of Truth

Dialogue scripts drive **both** runtime audio paths and offline TTS generation:
- Define every voiced line as a flat object literal with `speaker`, `text`, and `voiceId` inside [level1/dialogues.js](../../../js/content/level1/dialogues.js) or [level2/dialogues.js](../../../js/content/level2/dialogues.js):
  ```js
  { speaker: 'frog', text: '呱呱！Lydia，你怎么把我变成一只小青蛙啦？', voiceId: 'wizardAnimalFrog' }
  ```
- Runtime maps `voiceId` → `audio/<kebab-case>.wav` automatically via `CharactersMeta.buildVoiceManifest` in [characters-meta.js](../../../js/content/characters-meta.js).
- [generate_voices.py](../../../tools/generate_voices.py) parses the same dialogue files with regex—keep entries flat (no nested braces inside an entry object).

## Steps to Add or Update Voices

1. **Add new speakers (if any)**:
   - Add UI name, accent color, border color, and fallback Web Audio cue to `SPEAKERS` in [characters-meta.js](../../../js/content/characters-meta.js).
   - Add a distinct Gemini prebuilt voice and persona prompt to `_VOICE_TABLE` in [generate_voices.py](../../../tools/generate_voices.py).
2. **Check what needs generation (offline dry-run)**:
   ```bash
   python3 tools/generate_voices.py --dry-run
   ```
   Confirm the exact `PENDING` list matches your changes.
3. **Generate missing WAVs** (uses `~/.gemini_tts_key` or `GEMINI_API_KEY`; skips existing valid WAVs):
   ```bash
   python3 tools/generate_voices.py
   ```
   Note: if a **previously existing** line's text changed, delete only that `.wav` file first or pass `--force` only when intentionally regenerating all clips.
4. **Validate all audio**:
   ```bash
   python3 tools/generate_voices.py --dry-run
   ```
   Must exit `0` with `to generate: 0`. The validator checks WAV integrity, duration (`>= 0.35s`), and RMS loudness (`> 100.0`).
5. **Update lazy level preloading**:
   - Keep boot-time WAV fetches at `0`.
   - Ensure each level's `getInitialVoiceIds()` and `getAllVoiceIds()` (`js/content/level*/plot.js`) include any new voices used in that level (e.g., Level 2, Level 3, Level 4 all preload wizard animal voices).

## Pitfalls

- If `tools/generate_voices.py` fails with DNS errors in a sandboxed environment, retry only that command with network access enabled.
- Do not splice/stitch partial Mandarin TTS clips together; record cohesive full sentences instead.
