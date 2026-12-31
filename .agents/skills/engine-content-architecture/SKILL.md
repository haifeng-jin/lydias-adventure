---
name: engine-content-architecture
description: >-
  Use this skill when refactoring code, adding new levels, rooms, hotspots, NPC
  choreography, or shared mechanics in Lydia's Adventure while keeping the game
  engine strictly separated from story content.
---

# Engine & Content Architecture

## Layer Boundaries

Keep dependencies flowing cleanly from content into reusable libraries and engine:

```text
js/engine/   # Plot-agnostic core: constants, skeleton, world-state, audio, bgm, dialogue, stage-renderer, game-engine
js/art/      # Pure 2D drawing libraries: primitives, rig2d, props, animals, characters, ui-icons
js/scenes/   # Pure backdrop renderers per level (no plot mutation logic)
js/content/  # Story data & plot orchestration: characters-meta, bgm-themes, plot-helpers, level1..4
js/main.js   # Bootstrap: build voice manifest, register themes/SFX/levels/skin renderers, init engine
```

## Core Engine Invariants

1. **Single-location character registry** ([world-state.js](../../../js/engine/world-state.js)):
   - Every NPC has exactly one authoritative location in world state so a character can never render in two rooms simultaneously (e.g., Ms. Meng in both D8 and dropoff).
   - Move NPCs explicitly before dialogue/boarding transitions rather than duplicating them in scene renderers.
2. **Global main-task reminder fallback**:
   - Define `getMainTask(state)` on levels so clicking unrelated rooms/doors at any story phase plays an appropriate task-specific reminder instead of stale morning-only lines.
3. **Hotspot ergonomics**:
   - Use **tight visual hitboxes** for doors, props, and NPCs so dotted outlines hug the object.
   - Set **`fullHeight: true`** on doorless room-edge portals so clicking anywhere along the edge (sky to ground) triggers the transition smoothly.
4. **One-time story flags**:
   - Gate unique greetings (like Dad's first pickup surprise line) behind an explicit flag in `state.plot` so returning after fetching forgotten items does not replay them.
5. **No copy-pasted choreography**:
   - Extract shared walking, car-boarding door animations, room-swap animations, and skin-magic state machines into [plot-helpers.js](../../../js/content/plot-helpers.js) and shared engine helpers rather than duplicating per level.
   - Derive `VOICE_MANIFEST` dynamically from dialogue modules instead of hardcoding duplicate path maps.
