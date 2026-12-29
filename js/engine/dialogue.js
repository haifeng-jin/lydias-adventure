(function () {
  window.LydiaGame = window.LydiaGame || {};

  let dialogueSeq = 0;
  let speakerMetaRegistry = {};
  let avatarRegistry = {};
  let allSpeakerClasses = [];
  let lastRenderedAvatarSpeaker = '';
  let domRefs = {};

  function configure(options) {
    domRefs = options.dom || {};
    speakerMetaRegistry = options.speakers || {};
    avatarRegistry = options.avatars || {};
    allSpeakerClasses = Object.keys(speakerMetaRegistry)
      .map(function (k) {
        return speakerMetaRegistry[k] && speakerMetaRegistry[k].cssClass;
      })
      .filter(Boolean);
    lastRenderedAvatarSpeaker = '';
  }

  function createEmptyDialogue(initialText) {
    dialogueSeq += 1;
    return {
      queue: [],
      index: 0,
      seqId: dialogueSeq,
      speaker: 'lydia',
      fullText: initialText || '',
      shownChars: (initialText || '').length,
      charTimer: 0,
      blocking: false,
      waitingForVoice: false,
      autoAdvanceTimer: null,
      onComplete: null
    };
  }

  function resetAvatarCache() {
    lastRenderedAvatarSpeaker = '';
  }

  function syncDom(state) {
    const d = state.dialogue;
    const meta = speakerMetaRegistry[d.speaker] || speakerMetaRegistry.lydia || { name: d.speaker || '', cssClass: 'speaker-lydia' };

    if (domRefs.speaker) {
      domRefs.speaker.textContent = meta.name;
    }
    if (domRefs.box) {
      domRefs.box.classList.toggle('is-blocking', Boolean(d.blocking));
      for (let i = 0; i < allSpeakerClasses.length; i++) {
        domRefs.box.classList.remove(allSpeakerClasses[i]);
      }
      if (meta.cssClass) {
        domRefs.box.classList.add(meta.cssClass);
      }
    }
    if (domRefs.avatar && lastRenderedAvatarSpeaker !== d.speaker) {
      domRefs.avatar.innerHTML = avatarRegistry[d.speaker] || avatarRegistry.lydia || '';
      lastRenderedAvatarSpeaker = d.speaker;
    }
    if (domRefs.text) {
      domRefs.text.textContent = d.fullText.slice(0, Math.floor(d.shownChars));
    }
    if (domRefs.next) {
      const finished = d.shownChars >= d.fullText.length;
      const hasMore = d.index < d.queue.length - 1;
      const autoActive = Boolean(d.waitingForVoice || d.autoAdvanceTimer !== null);
      const showNext = Boolean(d.blocking && ((hasMore && autoActive) || finished));
      domRefs.next.classList.toggle('is-hidden', !showNext);
      if (showNext) {
        if (hasMore) {
          domRefs.next.textContent = autoActive ? '连续播放中 · 点击跳过 ▸' : '点击继续 ▸';
        } else {
          domRefs.next.textContent = autoActive ? '点击跳过 ▸' : '点击关闭 ▸';
        }
      }
    }
  }

  function setPassive(state, speaker, text) {
    dialogueSeq += 1;
    state.dialogue = {
      queue: [],
      index: 0,
      seqId: dialogueSeq,
      speaker: speaker || 'lydia',
      fullText: text || '',
      shownChars: (text || '').length,
      charTimer: 0,
      blocking: false,
      waitingForVoice: false,
      autoAdvanceTimer: null,
      onComplete: null
    };
    syncDom(state);
  }

  function cancel(state) {
    const AudioFX = window.LydiaGame.Audio;
    dialogueSeq += 1;
    state.dialogue.seqId = dialogueSeq;
    state.dialogue.blocking = false;
    state.dialogue.waitingForVoice = false;
    state.dialogue.autoAdvanceTimer = null;
    state.dialogue.onComplete = null;
    AudioFX.stopVoice();
    syncDom(state);
  }

  function finishQueue(state) {
    const AudioFX = window.LydiaGame.Audio;
    const d = state.dialogue;
    const callback = d.onComplete;
    dialogueSeq += 1;
    d.seqId = dialogueSeq;
    d.blocking = false;
    d.onComplete = null;
    d.waitingForVoice = false;
    d.autoAdvanceTimer = null;
    AudioFX.stopVoice();
    syncDom(state);
    if (typeof callback === 'function') {
      callback();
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
    d.speaker = line.speaker || 'lydia';
    d.fullText = line.text || '';
    d.shownChars = 0;
    d.charTimer = 0;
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
        }
        syncDom(state);
      });
      if (started) {
        d.waitingForVoice = true;
      }
    } else {
      AudioFX.playDialogueCue(d.speaker);
    }
    syncDom(state);
  }

  function start(state, lines, onComplete) {
    const AudioFX = window.LydiaGame.Audio;
    if (!lines || lines.length === 0) {
      if (typeof onComplete === 'function') onComplete();
      return;
    }
    dialogueSeq += 1;
    state.dialogue = {
      queue: lines.slice(),
      index: 0,
      seqId: dialogueSeq,
      speaker: lines[0].speaker || 'lydia',
      fullText: lines[0].text || '',
      shownChars: 0,
      charTimer: 0,
      blocking: true,
      waitingForVoice: false,
      autoAdvanceTimer: null,
      onComplete: onComplete || null
    };
    const voiceIds = lines
      .map(function (l) {
        return l && l.voiceId;
      })
      .filter(Boolean);
    if (voiceIds.length > 0 && typeof AudioFX.prefetchVoices === 'function') {
      AudioFX.prefetchVoices(voiceIds);
    }
    state.lydia.targetX = state.lydia.x;
    if (state.lydia.animState === 'walk') {
      state.lydia.animState = 'idle';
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
    if (d.index < d.queue.length - 1) {
      d.index += 1;
      playCurrentLine(state);
      return;
    }
    finishQueue(state);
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
    if (d.shownChars >= d.fullText.length && !d.waitingForVoice && d.autoAdvanceTimer === null && d.index < d.queue.length - 1) {
      d.autoAdvanceTimer = Math.max(1.8, d.fullText.length * 0.08);
      syncDom(state);
    }
    if (d.autoAdvanceTimer !== null) {
      d.autoAdvanceTimer -= dt;
      if (d.autoAdvanceTimer <= 0) {
        d.autoAdvanceTimer = null;
        if (d.index < d.queue.length - 1) {
          d.index += 1;
          playCurrentLine(state);
        } else {
          finishQueue(state);
        }
      }
    }
  }

  window.LydiaGame.Dialogue = {
    configure: configure,
    createEmptyDialogue: createEmptyDialogue,
    resetAvatarCache: resetAvatarCache,
    syncDom: syncDom,
    setPassive: setPassive,
    cancel: cancel,
    start: start,
    advance: advance,
    onMuted: onMuted,
    update: update
  };
})();
