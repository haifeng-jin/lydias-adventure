(function () {
  window.LydiaGame = window.LydiaGame || {};

  function normalizeCharacterEntry(val) {
    if (typeof val === 'string') {
      return { room: val, x: null, faceDir: 1, pose: null, meta: {} };
    }
    if (val && typeof val === 'object') {
      return {
        room: val.room || null,
        x: val.x != null ? val.x : null,
        faceDir: val.faceDir != null ? val.faceDir : 1,
        pose: val.pose || null,
        meta: val.meta ? Object.assign({}, val.meta) : {}
      };
    }
    return { room: null, x: null, faceDir: 1, pose: null, meta: {} };
  }

  /**
   * Create a single-location character registry. Each character ID maps to at most
   * one room string (`entry.room`), making duplicate appearances structurally impossible.
   */
  function createCharacterStore(initialMap) {
    const store = {};
    if (initialMap && typeof initialMap === 'object') {
      Object.keys(initialMap).forEach(function (charId) {
        store[charId] = normalizeCharacterEntry(initialMap[charId]);
      });
    }
    return store;
  }

  function ensureCharacterStore(state) {
    if (!state) return null;
    if (!state.characters || typeof state.characters !== 'object') {
      state.characters = {};
    }
    return state.characters;
  }

  /**
   * Atomically move a character to a single room (or `null` when off-stage).
   * Optional fields `{ x, faceDir, pose, meta }` update that character's entry.
   */
  function setCharacterLocation(state, charId, roomId, opts) {
    const store = ensureCharacterStore(state);
    if (!store || !charId) return null;
    const next = normalizeCharacterEntry(store[charId]);
    next.room = roomId || null;
    if (opts && typeof opts === 'object') {
      if (opts.x !== undefined) next.x = opts.x;
      if (opts.faceDir !== undefined) next.faceDir = opts.faceDir;
      if (opts.pose !== undefined) next.pose = opts.pose;
      if (opts.meta && typeof opts.meta === 'object') {
        next.meta = Object.assign(next.meta, opts.meta);
      }
    }
    store[charId] = next;
    return next;
  }

  function getCharacter(state, charId) {
    if (!state || !state.characters || !charId) return null;
    return state.characters[charId] || null;
  }

  function getCharacterRoom(state, charId) {
    const entry = getCharacter(state, charId);
    return entry ? entry.room : null;
  }

  function isCharacterInRoom(state, charId, roomId) {
    const entry = getCharacter(state, charId);
    return Boolean(entry && entry.room === roomId);
  }

  function isDrawableInRoom(state, charId, roomId, fallback) {
    if (!state || !state.characters) return Boolean(fallback);
    return isCharacterInRoom(state, charId, roomId);
  }

  /**
   * Global main task state & default off-task reminder helpers.
   */
  function createTaskState(initialTask) {
    return Object.assign(
      { id: null, label: '', reminder: null },
      initialTask && typeof initialTask === 'object' ? initialTask : {}
    );
  }

  function setMainTask(state, taskDef) {
    if (!state) return null;
    state.task = createTaskState(taskDef);
    return state.task;
  }

  function syncMainTask(state, levelDef) {
    if (!state) return null;
    if (levelDef && typeof levelDef.getMainTask === 'function') {
      const next = levelDef.getMainTask(state);
      if (next && typeof next === 'object') {
        state.task = createTaskState(next);
        return state.task;
      }
    }
    if (!state.task) {
      state.task = createTaskState(null);
    }
    return state.task;
  }

  function getTaskReminderLines(state) {
    if (!state || !state.task || state.task.reminder == null) return [];
    let raw = state.task.reminder;
    if (typeof raw === 'function') {
      raw = raw(state);
    }
    if (!raw) return [];
    const defaultSpeaker = (window.LydiaGame.Constants && window.LydiaGame.Constants.DEFAULT_SPEAKER) || 'lydia';
    const list = Array.isArray(raw) ? raw : [raw];
    return list
      .filter(function (item) {
        return item && typeof item === 'object' && item.text;
      })
      .map(function (item) {
        return {
          speaker: item.speaker || defaultSpeaker,
          text: item.text,
          voiceId: item.voiceId
        };
      });
  }

  function isHotspotOffTask(state, hs) {
    if (!state || !hs) return false;
    if (typeof hs.isOffTask === 'function' && hs.isOffTask(state)) {
      return true;
    }
    if (Array.isArray(hs.activeTasks) && hs.activeTasks.length > 0) {
      const taskId = state.task ? state.task.id : null;
      return hs.activeTasks.indexOf(taskId) === -1;
    }
    return false;
  }

  /**
   * Shared room hotspot visibility filter supporting declarative
   * `charInRoom: [charId, roomId]`, `charNotInRoom: [charId, roomId]`,
   * and optional `visible(state)` predicate.
   */
  function getVisibleHotspots(rooms, roomId, state) {
    const room = rooms && rooms[roomId];
    if (!room || !Array.isArray(room.hotspots)) return [];
    return room.hotspots.filter(function (hs) {
      if (hs.charInRoom && state && state.characters && !isCharacterInRoom(state, hs.charInRoom[0], hs.charInRoom[1])) {
        return false;
      }
      if (hs.charNotInRoom && state && state.characters && isCharacterInRoom(state, hs.charNotInRoom[0], hs.charNotInRoom[1])) {
        return false;
      }
      if (typeof hs.visible === 'function') {
        return hs.visible(state);
      }
      return true;
    });
  }

  window.LydiaGame.World = {
    createCharacterStore: createCharacterStore,
    setCharacterLocation: setCharacterLocation,
    getCharacter: getCharacter,
    getCharacterRoom: getCharacterRoom,
    isCharacterInRoom: isCharacterInRoom,
    isDrawableInRoom: isDrawableInRoom,
    createTaskState: createTaskState,
    setMainTask: setMainTask,
    syncMainTask: syncMainTask,
    getTaskReminderLines: getTaskReminderLines,
    isHotspotOffTask: isHotspotOffTask,
    getVisibleHotspots: getVisibleHotspots
  };
})();
