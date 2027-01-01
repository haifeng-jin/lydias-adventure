(function () {
  window.LydiaGame = window.LydiaGame || {};

  let dialogueSeq = 0;
  let speakerMetaRegistry = {};
  let defaultSpeaker = 'lydia';
  let domRefs = {};

  function configure(options) {
    const opts = options || {};
    domRefs = opts.dom || {};
    speakerMetaRegistry = opts.speakers || {};
    defaultSpeaker = opts.defaultSpeaker || (window.LydiaGame.Constants && window.LydiaGame.Constants.DEFAULT_SPEAKER) || 'lydia';
  }

  function makeDialogueState(overrides) {
    dialogueSeq += 1;
    const text = (overrides && overrides.fullText) || '';
    return Object.assign({
      queue: [],
      index: 0,
      seqId: dialogueSeq,
      speaker: defaultSpeaker,
      fullText: text,
      shownChars: text.length,
      blocking: false,
      locked: false,
      waitingForVoice: false,
      autoAdvanceTimer: null,
      autoFinishWhenSilent: false,
      onComplete: null
    }, overrides || {});
  }

  function isActive(state) {
    return Boolean(state && state.dialogue && state.dialogue.blocking);
  }

  function isLocked(state) {
    return Boolean(state && state.dialogue && state.dialogue.blocking && state.dialogue.locked);
  }

  function createEmptyDialogue(initialText) {
    return makeDialogueState({ fullText: initialText || '' });
  }

  function syncDom(state) {
    const d = state.dialogue;
    const fallbackMeta = speakerMetaRegistry[defaultSpeaker] || { name: d.speaker || '', color: '#e06d53', borderColor: null };
    const meta = speakerMetaRegistry[d.speaker] || fallbackMeta;

    if (domRefs.speaker) {
      domRefs.speaker.textContent = meta.name;
    }
    if (domRefs.box) {
      domRefs.box.classList.toggle('is-blocking', Boolean(d.blocking));
      domRefs.box.classList.toggle('is-locked', Boolean(d.blocking && d.locked));
      domRefs.box.style.setProperty('--speaker-accent', meta.color || '#e06d53');
      if (meta.borderColor) {
        domRefs.box.style.setProperty('--speaker-border', meta.borderColor);
      } else {
        domRefs.box.style.removeProperty('--speaker-border');
      }
    }
    if (domRefs.text) {
      domRefs.text.textContent = d.fullText.slice(0, Math.floor(d.shownChars));
    }
  }

  function setPassive(state, speaker, text) {
    if (state && state.dialogue && state.dialogue.blocking) return;
    state.dialogue = makeDialogueState({
      speaker: speaker || defaultSpeaker,
      fullText: text || ''
    });
    syncDom(state);
  }

  function cancel(state) {
    const AudioFX = window.LydiaGame.Audio;
    dialogueSeq += 1;
    const d = state.dialogue;
    d.seqId = dialogueSeq;
    d.blocking = false;
    d.locked = false;
    d.waitingForVoice = false;
    d.autoAdvanceTimer = null;
    d.onComplete = null;
    AudioFX.stopVoice();
    syncDom(state);
  }

  function finishQueue(state) {
    const callback = state.dialogue.onComplete;
    cancel(state);
    if (typeof callback === 'function') {
      callback();
    }
  }

  function flush(state) {
    if (!state || !state.dialogue || !state.dialogue.blocking) return false;
    finishQueue(state);
    return true;
  }

  function stepNextLine(state) {
    const d = state.dialogue;
    if (d.index < d.queue.length - 1) {
      d.index += 1;
      playCurrentLine(state);
    } else {
      finishQueue(state);
    }
  }

  function playCurrentLine(state) {
    const AudioFX = window.LydiaGame.Audio;
    const d = state.dialogue;
    const line = d.queue[d.index];
    if (!line) {
      finishQueue(state);
      return;
    }
    const mySeq = d.seqId;
    const myIndex = d.index;
    d.speaker = line.speaker || defaultSpeaker;
    d.fullText = line.text || '';
    d.shownChars = 0;
    d.waitingForVoice = false;
    d.autoAdvanceTimer = null;

    if (line.voiceId && !AudioFX.isMuted()) {
      const started = AudioFX.playVoice(line.voiceId, function (info) {
        if (!state.dialogue.blocking || state.dialogue.seqId !== mySeq || state.dialogue.index !== myIndex) {
          return;
        }
        state.dialogue.waitingForVoice = false;
        state.dialogue.shownChars = state.dialogue.fullText.length;
        const endedNaturally = Boolean(info && info.endedNaturally);
        if (state.dialogue.index < state.dialogue.queue.length - 1) {
          state.dialogue.autoAdvanceTimer = endedNaturally ? 0.35 : 1.4;
        } else if (endedNaturally) {
          state.dialogue.autoAdvanceTimer = 0.45;
        } else if (state.dialogue.autoFinishWhenSilent || !state.dialogue.locked) {
          state.dialogue.autoAdvanceTimer = 1.4;
        }
        syncDom(state);
      });
      if (started) {
        d.waitingForVoice = true;
      } else {
        AudioFX.playDialogueCue(d.speaker);
      }
    } else {
      AudioFX.playDialogueCue(d.speaker);
    }
    syncDom(state);
  }

  function start(state, lines, onComplete, opts) {
    const AudioFX = window.LydiaGame.Audio;
    if (!lines || lines.length === 0) {
      if (typeof onComplete === 'function') onComplete();
      return;
    }
    const isLockedMode = Boolean(opts && opts.locked);
    if (typeof AudioFX.stopVoice === 'function') {
      AudioFX.stopVoice();
    }
    state.dialogue = makeDialogueState({
      queue: lines.slice(),
      speaker: lines[0].speaker || defaultSpeaker,
      fullText: lines[0].text || '',
      shownChars: 0,
      blocking: true,
      locked: isLockedMode,
      autoFinishWhenSilent: Boolean(opts && opts.autoFinishWhenSilent),
      onComplete: onComplete || null
    });
    const voiceIds = lines
      .map(function (l) {
        return l && l.voiceId;
      })
      .filter(Boolean);
    if (voiceIds.length > 0 && typeof AudioFX.prefetchVoices === 'function') {
      AudioFX.prefetchVoices(voiceIds);
    }
    if (isLockedMode && state.lydia) {
      state.lydia.targetX = state.lydia.x;
      if (state.lydia.animState === 'walk') {
        state.lydia.animState = 'idle';
      }
    }
    playCurrentLine(state);
  }

  function advance(state) {
    const d = state.dialogue;
    if (!d.blocking) return;
    if (d.shownChars < d.fullText.length && !d.waitingForVoice) {
      d.shownChars = d.fullText.length;
      syncDom(state);
      return;
    }
    stepNextLine(state);
  }

  function onMuted(state) {
    if (state.dialogue.blocking && state.dialogue.waitingForVoice) {
      state.dialogue.waitingForVoice = false;
      state.dialogue.shownChars = state.dialogue.fullText.length;
      syncDom(state);
    }
  }

  function update(state, dt) {
    const d = state.dialogue;
    if (!d.blocking) return;
    if (d.shownChars < d.fullText.length) {
      const prev = Math.floor(d.shownChars);
      d.shownChars = Math.min(d.fullText.length, d.shownChars + dt * 36);
      if (Math.floor(d.shownChars) !== prev) {
        syncDom(state);
      }
    }
    if (d.shownChars >= d.fullText.length && !d.waitingForVoice && d.autoAdvanceTimer === null) {
      if (d.index < d.queue.length - 1) {
        d.autoAdvanceTimer = Math.max(1.8, d.fullText.length * 0.08);
        syncDom(state);
      } else if (d.autoFinishWhenSilent || !d.locked) {
        d.autoAdvanceTimer = Math.max(1.4, d.fullText.length * 0.07);
        syncDom(state);
      }
    }
    if (d.autoAdvanceTimer !== null) {
      d.autoAdvanceTimer -= dt;
      if (d.autoAdvanceTimer <= 0) {
        d.autoAdvanceTimer = null;
        stepNextLine(state);
      }
    }
  }

  window.LydiaGame.Dialogue = {
    configure: configure,
    createEmptyDialogue: createEmptyDialogue,
    isActive: isActive,
    isLocked: isLocked,
    syncDom: syncDom,
    setPassive: setPassive,
    cancel: cancel,
    flush: flush,
    start: start,
    advance: advance,
    onMuted: onMuted,
    update: update
  };
})();
