(function () {
  window.LydiaGame = window.LydiaGame || {};

  let audioCtx = null;
  let muted = false;
  let footstepAlt = 0;

  const voiceSources = {};
  const speakerCues = {};
  const sfxRegistry = {};
  const htmlVoices = {};
  const voiceBuffers = {};
  const voiceLoadPromises = {};

  let activeSource = null;
  let activeAudioEl = null;
  let activeAudioCleanup = null;
  let playToken = 0;
  let loadingVoiceToken = 0;
  let bgPrefetchToken = 0;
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
      voiceSources[key] = withAssetVersion(map[key]);
    });
  }

  function getOrCreateHtmlVoice(voiceId) {
    if (!voiceId || !voiceSources[voiceId] || typeof window.Audio !== 'function') {
      return null;
    }
    if (!htmlVoices[voiceId]) {
      try {
        const audio = new window.Audio(voiceSources[voiceId]);
        audio.preload = 'none';
        htmlVoices[voiceId] = audio;
      } catch (e) {
        return null;
      }
    }
    return htmlVoices[voiceId];
  }

  function registerSpeakerCues(map) {
    if (!map) return;
    Object.keys(map).forEach(function (speaker) {
      speakerCues[speaker] = map[speaker];
    });
  }

  const FOOTSTEP_SURFACES = {
    tile: [320, 0.055, 0.032, 'triangle', 150],
    concrete: [210, 0.06, 0.03, 'triangle', 105],
    wood: [175, 0.065, 0.038, 'sine', 90]
  };

  const CORE_SFX = {
    pickup: [
      [523.25, 0.0, 0.14, 0.085, 'triangle'],
      [659.25, 0.085, 0.16, 0.09, 'triangle'],
      [783.99, 0.17, 0.26, 0.1, 'sine'],
      [1046.5, 0.25, 0.32, 0.06, 'sine']
    ],
    door: [
      [220, 0.0, 0.08, 0.06, 'triangle', 135],
      [330, 0.09, 0.11, 0.045, 'sine', 260]
    ],
    hint: [
      [880.0, 0.0, 0.12, 0.055, 'sine'],
      [1174.66, 0.09, 0.18, 0.05, 'sine']
    ]
  };

  function registerSfx(map) {
    if (!map) return;
    Object.keys(map).forEach(function (name) {
      sfxRegistry[name] = map[name];
    });
  }

  function getOrCreateContext() {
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

  function ensureContext() {
    return muted ? null : getOrCreateContext();
  }

  function unlock() {
    getOrCreateContext();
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
    const ctx = getOrCreateContext();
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

  function dedupeRegisteredVoiceIds(voiceIds) {
    const out = [];
    const seen = {};
    if (!Array.isArray(voiceIds)) return out;
    for (let i = 0; i < voiceIds.length; i++) {
      const id = voiceIds[i];
      if (id && voiceSources[id] && !seen[id]) {
        seen[id] = true;
        out.push(id);
      }
    }
    return out;
  }

  function isVoiceCached(voiceId) {
    return Boolean(voiceId && voiceBuffers[voiceId]);
  }

  function getUncachedVoiceIds(voiceIds) {
    return dedupeRegisteredVoiceIds(voiceIds).filter(function (id) {
      return !voiceBuffers[id];
    });
  }

  function preloadVoices(voiceIds, onProgress, opts) {
    const o = opts || {};
    const unique = dedupeRegisteredVoiceIds(voiceIds);
    const total = unique.length;
    const notify = function (doneCount) {
      if (typeof onProgress === 'function') {
        try { onProgress(doneCount, total); } catch (e) {}
      }
    };
    const uncached = unique.filter(function (id) { return !voiceBuffers[id]; });
    const cachedCount = total - uncached.length;
    if (total === 0 || uncached.length === 0 || !canUseWebAudioFetch() || muted || !getOrCreateContext()) {
      notify(total);
      return Promise.resolve({ loaded: total, total: total });
    }

    const concurrency = Math.max(1, o.concurrency || 3);
    const timeoutMs = o.timeoutMs != null ? o.timeoutMs : 6000;
    let done = cachedCount;
    let cursor = 0;
    let settled = false;
    notify(done);

    return new Promise(function (resolve) {
      let timerId = null;
      const finish = function () {
        if (settled) return;
        settled = true;
        if (timerId !== null) {
          window.clearTimeout(timerId);
          timerId = null;
        }
        resolve({ loaded: done, total: total });
      };
      if (timeoutMs > 0) {
        timerId = window.setTimeout(finish, timeoutMs);
      }
      function runNext() {
        if (settled) return;
        if (cursor >= uncached.length) {
          if (done >= total) finish();
          return;
        }
        const id = uncached[cursor++];
        loadVoiceBuffer(id)
          .catch(function () {})
          .then(function () {
            done = Math.min(total, done + 1);
            if (!settled) notify(done);
            if (done >= total) {
              finish();
            } else {
              runNext();
            }
          });
      }
      const workers = Math.min(concurrency, uncached.length);
      for (let w = 0; w < workers; w++) runNext();
    });
  }

  function prefetchVoicesInBackground(voiceIds) {
    bgPrefetchToken += 1;
    const myToken = bgPrefetchToken;
    if (muted || !canUseWebAudioFetch() || !getOrCreateContext()) return;
    const uncached = getUncachedVoiceIds(voiceIds);
    if (!uncached.length) return;
    let cursor = 0;
    const workers = Math.min(2, uncached.length);
    function pump() {
      if (myToken !== bgPrefetchToken || muted || cursor >= uncached.length) return;
      const id = uncached[cursor++];
      loadVoiceBuffer(id)
        .catch(function () {})
        .then(function () {
          if (myToken !== bgPrefetchToken || muted || cursor >= uncached.length) return;
          window.setTimeout(pump, 120);
        });
    }
    for (let w = 0; w < workers; w++) pump();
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
    loadingVoiceToken = 0;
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
    const audio = getOrCreateHtmlVoice(voiceId);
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
    const makeHandler = function (endedNaturally) {
      return function () {
        if (activeAudioEl === audio) activeAudioEl = null;
        cleanup();
        safeDone(endedNaturally);
      };
    };
    const onEndedEvt = makeHandler(true);
    const onErrorEvt = makeHandler(false);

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
        if (!voiceBuffers[voiceId]) {
          loadingVoiceToken = myToken;
        }
        loadVoiceBuffer(voiceId)
          .then(function (buf) {
            if (loadingVoiceToken === myToken) loadingVoiceToken = 0;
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
            if (loadingVoiceToken === myToken) loadingVoiceToken = 0;
            if (myToken !== playToken || muted) return;
            playHtmlVoice(voiceId, safeDone, myToken);
          });
        return true;
      }
    }

    playHtmlVoice(voiceId, safeDone, myToken);
    return true;
  }

  function isVoiceLoading() {
    return loadingVoiceToken !== 0 && loadingVoiceToken === playToken && !isVoiceActive();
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
      const norm = Math.max(0, rms - 0.014);
      const raw = norm > 0 ? Math.min(1, Math.pow(norm / 0.27, 0.85)) : 0;
      smoothedVoiceLevel = smoothedVoiceLevel * 0.48 + raw * 0.52;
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

  function playSequence(notes) {
    if (!notes || !notes.length || !ensureContext()) return;
    for (let i = 0; i < notes.length; i++) {
      const n = notes[i];
      playTone(n[0], n[1], n[2], n[3], n[4], n[5]);
    }
  }

  function playSfx(name) {
    playSequence(sfxRegistry[name] || CORE_SFX[name]);
  }

  function playFootstep(surface) {
    if (!ensureContext()) return;
    footstepAlt = 1 - footstepAlt;
    const altBoost = footstepAlt ? 1.08 : 0.94;
    const spec = FOOTSTEP_SURFACES[surface] || FOOTSTEP_SURFACES.wood;
    playTone(spec[0] * altBoost, 0, spec[1], spec[2], spec[3], spec[4]);
  }

  function playPickup() {
    playSfx('pickup');
  }

  function playDoor() {
    playSfx('door');
  }

  function playDialogueCue(speaker) {
    const cue = speakerCues[speaker] || speakerCues[window.LydiaGame.Constants.DEFAULT_SPEAKER];
    if (cue) {
      playTone(cue.freq, 0, cue.dur || 0.085, cue.vol || 0.032, cue.type || 'sine', cue.slideTo);
    }
  }

  function playHint() {
    playSfx('hint');
  }

  function playCarStart() { playSfx('carStart'); }
  function playSchoolBell() { playSfx('schoolBell'); }
  function playYum() { playSfx('yum'); }
  function playSlide() { playSfx('slide'); }

  /**
   * Loud, comical rhythmic cartoon snoring synthesizer:
   * Layer 1: Low guttural sawtooth modulated by a ~27Hz uvula-rattle LFO through a nasal bandpass filter.
   * Layer 2: Raspy bandpass-filtered noise breath rush modulated at the same flutter rate.
   * Layer 3: Gentle comic whistling exhale ("phweeee...") after each loud inhale snore!
   */
  function playSnore(opts) {
    const ctx = ensureContext();
    if (!ctx) return;
    const o = opts || {};
    const cycles = Math.max(1, Math.min(3, o.cycles || 2));
    const basePitch = o.pitch || 92;
    const vol = o.volume != null ? o.volume : 0.24;
    try {
      const sampleRate = ctx.sampleRate || 44100;
      const noiseLen = Math.floor(sampleRate * 0.9);
      const noiseBuf = ctx.createBuffer(1, noiseLen, sampleRate);
      const chData = noiseBuf.getChannelData(0);
      for (let i = 0; i < noiseLen; i++) {
        chData[i] = Math.random() * 2 - 1;
      }

      for (let c = 0; c < cycles; c++) {
        const t0 = ctx.currentTime + c * 1.12;
        const inhaleDur = 0.66;

        // 1. Guttural snore tone with 27Hz uvula rattle modulation
        const carrier = ctx.createOscillator();
        carrier.type = 'sawtooth';
        carrier.frequency.setValueAtTime(basePitch * 0.92, t0);
        carrier.frequency.linearRampToValueAtTime(basePitch * 1.24, t0 + inhaleDur * 0.55);
        carrier.frequency.linearRampToValueAtTime(basePitch * 0.98, t0 + inhaleDur);

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(260, t0);
        bp.frequency.linearRampToValueAtTime(430, t0 + inhaleDur * 0.5);
        bp.frequency.linearRampToValueAtTime(290, t0 + inhaleDur);
        bp.Q.setValueAtTime(2.6, t0);

        const snoreGain = ctx.createGain();
        snoreGain.gain.setValueAtTime(0.0001, t0);
        snoreGain.gain.linearRampToValueAtTime(vol, t0 + 0.08);
        snoreGain.gain.setValueAtTime(vol * 0.95, t0 + inhaleDur * 0.72);
        snoreGain.gain.exponentialRampToValueAtTime(0.0001, t0 + inhaleDur);

        // Uvula flutter LFO modulating snore amplitude rapidly
        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(27 + c * 2, t0);
        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime(vol * 0.58, t0);
        lfo.connect(lfoGain);
        lfoGain.connect(snoreGain.gain);

        carrier.connect(bp);
        bp.connect(snoreGain);
        snoreGain.connect(ctx.destination);
        carrier.start(t0);
        lfo.start(t0);
        carrier.stop(t0 + inhaleDur + 0.03);
        lfo.stop(t0 + inhaleDur + 0.03);

        // 2. Raspy nasal air-suck noise layer
        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = noiseBuf;
        const noiseBp = ctx.createBiquadFilter();
        noiseBp.type = 'bandpass';
        noiseBp.frequency.setValueAtTime(540, t0);
        noiseBp.Q.setValueAtTime(1.6, t0);
        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.0001, t0);
        noiseGain.gain.linearRampToValueAtTime(vol * 0.42, t0 + 0.1);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, t0 + inhaleDur);
        noiseSrc.connect(noiseBp);
        noiseBp.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        noiseSrc.start(t0);
        noiseSrc.stop(t0 + inhaleDur + 0.02);

        // 3. Comic sleepy whistling exhale ("phweeee...")
        const tEx = t0 + inhaleDur + 0.06;
        const exDur = 0.32;
        const wh = ctx.createOscillator();
        wh.type = 'sine';
        wh.frequency.setValueAtTime(540, tEx);
        wh.frequency.exponentialRampToValueAtTime(340, tEx + exDur);
        const whGain = ctx.createGain();
        whGain.gain.setValueAtTime(0.0001, tEx);
        whGain.gain.linearRampToValueAtTime(vol * 0.22, tEx + 0.05);
        whGain.gain.exponentialRampToValueAtTime(0.0001, tEx + exDur);
        wh.connect(whGain);
        whGain.connect(ctx.destination);
        wh.start(tEx);
        wh.stop(tEx + exDur + 0.02);
      }
    } catch (e) {
      // Ignore Web Audio synthesis errors
    }
  }

  window.LydiaGame.Audio = {
    registerVoices: registerVoices,
    registerSpeakerCues: registerSpeakerCues,
    registerSfx: registerSfx,
    playSfx: playSfx,
    playSequence: playSequence,
    unlock: unlock,
    getContext: getOrCreateContext,
    canUseWebAudioFetch: canUseWebAudioFetch,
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
    playSnore: playSnore,
    playVoice: playVoice,
    stopVoice: stopVoice,
    isVoiceActive: isVoiceActive,
    isVoiceLoading: isVoiceLoading,
    getVoiceLevel: getVoiceLevel,
    isVoiceCached: isVoiceCached,
    getUncachedVoiceIds: getUncachedVoiceIds,
    preloadVoices: preloadVoices,
    prefetchVoicesInBackground: prefetchVoicesInBackground,
    prefetchVoices: prefetchVoices
  };
})();
