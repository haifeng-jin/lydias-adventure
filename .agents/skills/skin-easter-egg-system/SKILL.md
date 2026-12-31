---
name: skin-easter-egg-system
description: >-
  Use this skill when adding a new Lydia skin, magic/transformation Easter egg,
  or special-level playable squad member across Levels 1-4 without duplicating
  NPC interaction logic or introducing voice explosions or soft-locks.
---

# Skin & Easter Egg System

## Where Skins & Eggs Live

1. Register skin metadata (`id`, 4-character Chinese `name`, `badge`, `desc`, `accent`) in `LYDIA_SKINS` inside [characters-meta.js](../../../js/content/characters-meta.js).
2. Add dialogue entries in [dialogues.js](../../../js/content/level1/dialogues.js) (`skinEggBySkin`) and/or [dialogues.js](../../../js/content/level2/dialogues.js).
3. Register any new speaker accents/fallback cues in `SPEAKERS` and synthesized spell SFX in `STORY_SFX` inside [characters-meta.js](../../../js/content/characters-meta.js).
4. Route all runtime trigger, timing, particle, SFX, and release logic through [plot-helpers.js](../../../js/content/plot-helpers.js):
   - `startSkinMagicEgg`
   - `tryStartSkinMagicEgg`
   - `stepSkinMagicEgg`
   - `tryTriggerSchoolSkinTalk`
   - `markNormalTalkIfFirst`
5. Route all visual back/front overlays and transformation swaps through `drawCharacterWithSkinMagic` in [characters.js](../../../js/art/characters.js).

## Key Design Patterns

### Alternating Per-NPC Trigger Loop (Levels 1–3)
- Track per-character talk counts in `state.plot.skinTalkCounts[talkKey]`.
- Odd counts (`1, 3, 5...`) run the **normal** conversation; even counts (`2, 4, 6...`) trigger the **Easter egg**.
- Call `markNormalTalkIfFirst(state, charId)` on auto-triggered entry/proximity greetings (e.g., garage mom, D7 Ms. Sonali, dropoff dad) so the player's next click immediately triggers the Easter egg.

### Avoiding `NPC × Variant` Voice Matrix Explosion
- When a transformation changes the NPC into a shared persona (e.g., `怪叔叔` or 7 animals), record **`O(M)` transformation-character voices** instead of `O(N × M)` per-NPC lines.
- For random pools (like `wizardAnimalById`), exclude `state.plot.lastWizardAnimal` (`PlotHelpers.pickWizardAnimal`) so consecutive casts never repeat the same result, while supporting an optional `cfg.animalId` override for deterministic testing.
- When a level needs a shorter variant (e.g., Level 4 `classic` plays only the 1st Weird Uncle line), slice non-destructively (`[L1D.classicBombUncle[0]]`) **before** any generic `charId === 'mom'` fallback — never mutate the shared dialogue array.

### Level 4 (Special Level) Rules
- Scope active magic to the casting squad member via `poseId` / `casterId` so switching characters mid-spell lets other characters move freely while the caster stays in place.
- Spawn impact particles using screen-space `egg.particleX / egg.particleY` (falling back to `egg.targetX / egg.targetY`), because Level 4 stores unscaled lane coordinates (`LANE_SCALE = 0.50`).
- Prevent dialogue soft-locks when switching characters mid-spell:
  - Keep `allowPointerDuringDialogue: true`.
  - Pass `dialogueOpts: { autoFinishWhenSilent: true }` for muted play.
  - Guard `Dialogue.setPassive` from overwriting blocking dialogues.
  - Keep the `dialogueSeqId` failsafe in `stepSkinMagicEgg` so externally cancelled dialogues still transition to `'release'`.
- Update `PRINCESS_DEFS`, `getMagicLines`, `getInitialVoiceIds`, `getAllMagicVoiceIds`, and the `onStart` hint in [plot.js](../../../js/content/level4/plot.js).

## Validation

- Verify Levels 1–3 alternate `normal → egg → normal → egg` with zero duplicate arrays mutated.
- Verify Level 4 character switching mid-cast, mid-wrap, and mid-dialogue never freezes the walker or caster.
- Verify `getAllVoiceIds()` on every level includes all new `voiceId` entries and every ID exists in `VOICE_MANIFEST`.
