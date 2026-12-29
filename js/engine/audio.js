(function () {
  window.LydiaGame = window.LydiaGame || {};

  let audioCtx = null;
  let muted = false;
  let footstepAlt = 0;

  const voiceSources = {};
  const speakerCues = {};
  const htmlVoices = {};
  const voiceBuffers = {};
  const voiceLoadPromises = {};

  let activeSource = null;
  let activeAudioEl = null;
  let activeAudioCleanup = null;
  let playToken = 0;
  let voiceAnalyser = null;
  let voiceTimeData = null;
  let smoothedVoiceLevel = 0;

  function withAssetVersion(url) {
    if (!url || url.indexOf('?') !== -1) return url;
    const C = window.LydiaGame.Constants;
    const v = C && C.ASSET_VERSION;
    return v ? url + '?v=' + encodeURIComponent(v) : url;
  }

  function registerVoices(map) {
    if (!map) return;
    Object.keys(map).forEach(function (key) {
      const versioned = withAssetVersion(map[key]);
      voiceSources[key] = versioned;
      if (typeof window.Audio === 'function' && !htmlVoices[key]) {
        try {
          const audio = new window.Audio(versioned);
          audio.preload = 'auto';
          htmlVoices[key] = audio;
        } catch (e) {
          // Ignore environments without HTMLAudioElement
        }
      }
    });
  }

  function registerSpeakerCues(map) {
    if (!map) return;
    Object.keys(map).forEach(function (speaker) {
      speakerCues[speaker] = map[speaker];
    });
  }

  function ensureContext() {
    if (muted) return null;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(function () {});
      }
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function unlock() {
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(function () {});
      }
    } catch (e) {
      // Ignore audio errors on restricted devices
    }
  }

  function canUseWebAudioFetch() {
    return Boolean(
      window.fetch &&
      window.location &&
      window.location.protocol !== 'file:' &&
      (window.AudioContext || window.webkitAudioContext)
    );
  }

  function loadVoiceBuffer(voiceId) {
    if (!voiceId || !voiceSources[voiceId]) {
      return Promise.reject(new Error('Unknown voiceId: ' + voiceId));
    }
    if (voiceBuffers[voiceId]) {
      return Promise.resolve(voiceBuffers[voiceId]);
    }
    if (voiceLoadPromises[voiceId]) {
      return voiceLoadPromises[voiceId];
    }
    const ctx = ensureContext();
    if (!ctx) {
      return Promise.reject(new Error('No AudioContext'));
    }
    const p = window
      .fetch(voiceSources[voiceId])
      .then(function (resp) {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.arrayBuffer();
      })
      .then(function (arr) {
        return ctx.decodeAudioData(arr.slice(0));
      })
      .then(function (buf) {
        voiceBuffers[voiceId] = buf;
        delete voiceLoadPromises[voiceId];
        return buf;
      })
      .catch(function (err) {
        delete voiceLoadPromises[voiceId];
        throw err;
      });
    voiceLoadPromises[voiceId] = p;
    return p;
  }

  function prefetchVoices(voiceIds) {
    if (!voiceIds || !voiceIds.length || muted || !canUseWebAudioFetch()) return;
    if (!ensureContext()) return;
    for (let i = 0; i < voiceIds.length; i++) {
      const id = voiceIds[i];
      if (id && voiceSources[id] && !voiceBuffers[id]) {
        loadVoiceBuffer(id).catch(function () {});
      }
    }
  }

  function stopVoice() {
    playToken += 1;
    smoothedVoiceLevel = 0;
    if (activeSource) {
      const src = activeSource;
      activeSource = null;
      try {
        src.onended = null;
        src.stop();
      } catch (e) {
        // Ignore stop errors if already ended
      }
    }
    if (activeAudioCleanup) {
      const cleanup = activeAudioCleanup;
      activeAudioCleanup = null;
      cleanup();
    }
    if (activeAudioEl) {
      try {
        activeAudioEl.pause();
        activeAudioEl.currentTime = 0;
      } catch (e) {
        // Ignore rewind errors
      }
      activeAudioEl = null;
    }
  }

  function playHtmlVoice(voiceId, safeDone, myToken) {
    const audio = htmlVoices[voiceId];
    if (!audio) {
      safeDone(false);
      return;
    }
    try {
      audio.currentTime = 0;
      audio.volume = 1.0;
    } catch (e) {
      // Ignore property errors
    }

    const cleanup = function () {
      audio.removeEventListener('ended', onEndedEvt);
      audio.removeEventListener('error', onErrorEvt);
      if (activeAudioCleanup === cleanup) {
        activeAudioCleanup = null;
      }
    };
    const onEndedEvt = function () {
      if (activeAudioEl === audio) activeAudioEl = null;
      cleanup();
      safeDone(true);
    };
    const onErrorEvt = function () {
      if (activeAudioEl === audio) activeAudioEl = null;
      cleanup();
      safeDone(false);
    };

    audio.addEventListener('ended', onEndedEvt);
    audio.addEventListener('error', onErrorEvt);
    activeAudioEl = audio;
    activeAudioCleanup = cleanup;

    try {
      const promise = audio.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch(function () {
          if (myToken !== playToken) return;
          onErrorEvt();
        });
      }
    } catch (e) {
      onErrorEvt();
    }
  }

  function playVoice(voiceId, onEnded) {
    stopVoice();
    if (muted || !voiceId || !voiceSources[voiceId]) {
      return false;
    }
    const myToken = playToken;
    let called = false;
    const safeDone = function (endedNaturally) {
      if (called || myToken !== playToken) return;
      called = true;
      if (typeof onEnded === 'function') {
        onEnded({ endedNaturally: Boolean(endedNaturally) });
      }
    };

    if (canUseWebAudioFetch()) {
      const ctx = ensureContext();
      if (ctx) {
        loadVoiceBuffer(voiceId)
          .then(function (buf) {
            if (myToken !== playToken || muted) return;
            const currentCtx = ensureContext();
            if (!currentCtx) {
              safeDone(false);
              return;
            }
            const src = currentCtx.createBufferSource();
            src.buffer = buf;
            if (!voiceAnalyser || voiceAnalyser.context !== currentCtx) {
              voiceAnalyser = currentCtx.createAnalyser();
              voiceAnalyser.fftSize = 256;
              voiceAnalyser.smoothingTimeConstant = 0.45;
              voiceTimeData = new Uint8Array(voiceAnalyser.fftSize);
              voiceAnalyser.connect(currentCtx.destination);
            }
            src.connect(voiceAnalyser);
            src.onended = function () {
              if (activeSource === src) activeSource = null;
              safeDone(true);
            };
            activeSource = src;
            src.start(0);
          })
          .catch(function () {
            if (myToken !== playToken || muted) return;
            playHtmlVoice(voiceId, safeDone, myToken);
          });
        return true;
      }
    }

    playHtmlVoice(voiceId, safeDone, myToken);
    return true;
  }

  function isVoiceActive() {
    return Boolean(activeSource || (activeAudioEl && !activeAudioEl.paused));
  }

  function getVoiceLevel() {
    if (muted || !isVoiceActive()) {
      smoothedVoiceLevel *= 0.6;
      if (smoothedVoiceLevel < 0.01) smoothedVoiceLevel = 0;
      return 0;
    }
    if (activeSource && voiceAnalyser && voiceTimeData) {
      voiceAnalyser.getByteTimeDomainData(voiceTimeData);
      let sumSq = 0;
      for (let i = 0; i < voiceTimeData.length; i++) {
        const s = (voiceTimeData[i] - 128) / 128;
        sumSq += s * s;
      }
      const rms = Math.sqrt(sumSq / voiceTimeData.length);
      const raw = Math.min(1, Math.max(0, (rms - 0.012) * 7.0));
      smoothedVoiceLevel = smoothedVoiceLevel * 0.42 + raw * 0.58;
      return smoothedVoiceLevel;
    }
    // HTMLAudioElement fallback is playing; signal caller to use synthetic cadence
    return -1;
  }

  function isMuted() {
    return muted;
  }

  function toggleMute() {
    muted = !muted;
    if (muted) {
      stopVoice();
    } else {
      unlock();
      playHint();
    }
    return muted;
  }

  function playTone(freq, startOffset, duration, volume, type, slideTo) {
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + (startOffset || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.015, duration * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {
      // Ignore synthesis errors
    }
  }

  function playFootstep(surface) {
    if (!ensureContext()) return;
    footstepAlt = 1 - footstepAlt;
    const altBoost = footstepAlt ? 1.08 : 0.94;
    if (surface === 'tile') {
      playTone(320 * altBoost, 0, 0.055, 0.032, 'triangle', 150);
    } else if (surface === 'concrete') {
      playTone(210 * altBoost, 0, 0.06, 0.03, 'triangle', 105);
    } else {
      playTone(175 * altBoost, 0, 0.065, 0.038, 'sine', 90);
    }
  }

  function playPickup() {
    playTone(523.25, 0.0, 0.14, 0.085, 'triangle');
    playTone(659.25, 0.085, 0.16, 0.09, 'triangle');
    playTone(783.99, 0.17, 0.26, 0.1, 'sine');
    playTone(1046.5, 0.25, 0.32, 0.06, 'sine');
  }

  function playDoor() {
    playTone(220, 0.0, 0.08, 0.06, 'triangle', 135);
    playTone(330, 0.09, 0.11, 0.045, 'sine', 260);
  }

  function playDialogueCue(speaker) {
    const cue = speakerCues[speaker];
    if (cue) {
      playTone(cue.freq, 0, cue.dur || 0.085, cue.vol || 0.032, cue.type || 'sine', cue.slideTo);
      return;
    }
    playTone(523.25, 0, 0.075, 0.03, 'triangle', 587.33);
  }

  function playHint() {
    playTone(880.0, 0.0, 0.12, 0.055, 'sine');
    playTone(1174.66, 0.09, 0.18, 0.05, 'sine');
  }

  function playCarStart() {
    if (!ensureContext()) return;
    playTone(92, 0.0, 0.42, 0.05, 'triangle', 128);
    playTone(110, 0.18, 0.45, 0.04, 'sine', 146);
    playTone(523.25, 0.38, 0.38, 0.065, 'triangle');
    playTone(659.25, 0.48, 0.38, 0.065, 'triangle');
    playTone(783.99, 0.58, 0.42, 0.07, 'sine');
    playTone(1046.5, 0.72, 0.58, 0.075, 'sine');
  }

  function playSchoolBell() {
    playTone(659.25, 0.0, 0.42, 0.08, 'sine');
    playTone(1318.5, 0.0, 0.34, 0.035, 'triangle');
    playTone(523.25, 0.36, 0.52, 0.085, 'sine');
    playTone(1046.5, 0.36, 0.42, 0.035, 'triangle');
  }

  function playYum() {
    playTone(440.0, 0.0, 0.11, 0.06, 'triangle', 554.37);
    playTone(554.37, 0.12, 0.11, 0.06, 'triangle', 659.25);
    playTone(659.25, 0.24, 0.22, 0.07, 'sine', 783.99);
  }

  function playSlide() {
    playTone(880.0, 0.0, 0.58, 0.06, 'sine', 293.66);
    playTone(659.25, 0.05, 0.5, 0.035, 'triangle', 220.0);
  }

  window.LydiaGame.Audio = {
    registerVoices: registerVoices,
    registerSpeakerCues: registerSpeakerCues,
    unlock: unlock,
    isMuted: isMuted,
    toggleMute: toggleMute,
    playFootstep: playFootstep,
    playPickup: playPickup,
    playDoor: playDoor,
    playDialogueCue: playDialogueCue,
    playHint: playHint,
    playCarStart: playCarStart,
    playSchoolBell: playSchoolBell,
    playYum: playYum,
    playSlide: playSlide,
    playVoice: playVoice,
    stopVoice: stopVoice,
    isVoiceActive: isVoiceActive,
    getVoiceLevel: getVoiceLevel,
    prefetchVoices: prefetchVoices
  };
})();
