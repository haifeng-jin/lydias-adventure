(function () {
  window.LydiaGame = window.LydiaGame || {};

  let audioCtx = null;
  let muted = false;
  let footstepAlt = 0;

  // Preloaded Gemini TTS voice clips for Level 1 & Level 2
  const VOICE_SOURCES = {
    // Level 1 (21 clips)
    lydiaOpening: 'audio/lydia-opening.wav',
    lydiaBedBunny: 'audio/lydia-bed-bunny.wav',
    lydiaAlarmClock: 'audio/lydia-alarm-clock.wav',
    lydiaWindow: 'audio/lydia-window.wav',
    lydiaFridgeBeforeLunch: 'audio/lydia-fridge-before-lunch.wav',
    lydiaFridgeAfterLunch: 'audio/lydia-fridge-after-lunch.wav',
    lydiaWallClock: 'audio/lydia-wall-clock.wav',
    lydiaScooter: 'audio/lydia-scooter.wav',
    lydiaPickupBackpackOnly: 'audio/lydia-pickup-backpack-only.wav',
    lydiaPickupBackpackAll: 'audio/lydia-pickup-backpack-all.wav',
    lydiaPickupLunchOnly: 'audio/lydia-pickup-lunch-only.wav',
    lydiaPickupLunchAll: 'audio/lydia-pickup-lunch-all.wav',
    lydiaMissingBoth: 'audio/lydia-missing-both.wav',
    lydiaMissingBackpack: 'audio/lydia-missing-backpack.wav',
    lydiaMissingLunch: 'audio/lydia-missing-lunch.wav',
    lydiaReady: 'audio/lydia-ready.wav',
    lydiaBoarding: 'audio/lydia-boarding.wav',
    momMissingBoth: 'audio/mom-missing-both.wav',
    momMissingBackpack: 'audio/mom-missing-backpack.wav',
    momMissingLunch: 'audio/mom-missing-lunch.wav',
    momReady: 'audio/mom-ready.wav',
    // Level 2 (39 clips)
    l2MomDropoff: 'audio/l2-mom-dropoff.wav',
    l2TeacherGreet: 'audio/l2-teacher-greet.wav',
    l2LydiaDropoff: 'audio/l2-lydia-dropoff.wav',
    l2SignHint: 'audio/l2-sign-hint.wav',
    l2DoorC4: 'audio/l2-door-c4.wav',
    l2DoorC5: 'audio/l2-door-c5.wav',
    l2DoorD6: 'audio/l2-door-d6.wav',
    l2SonaliNotYourClass: 'audio/l2-sonali-not-your-class.wav',
    l2LydiaReplySonali: 'audio/l2-lydia-reply-sonali.wav',
    l2LydiaToYuanYuan: 'audio/l2-lydia-to-yuanyuan.wav',
    l2YuanYuanReply: 'audio/l2-yuanyuan-reply.wav',
    l2LydiaToJoyce: 'audio/l2-lydia-to-joyce.wav',
    l2JoyceReply: 'audio/l2-joyce-reply.wav',
    l2D7ClosedPlayground: 'audio/l2-d7-closed-playground.wav',
    l2PgLydiaToYuanYuan: 'audio/l2-pg-lydia-to-yuanyuan.wav',
    l2PgYuanYuanReply: 'audio/l2-pg-yuanyuan-reply.wav',
    l2PgLydiaToJoyce: 'audio/l2-pg-lydia-to-joyce.wav',
    l2PgJoyceReply: 'audio/l2-pg-joyce-reply.wav',
    l2Flowerbed: 'audio/l2-flowerbed.wav',
    l2TeacherWelcomeD8: 'audio/l2-teacher-welcome-d8.wav',
    l2PutBackpack: 'audio/l2-put-backpack.wav',
    l2PutLunch: 'audio/l2-put-lunch.wav',
    l2NeedPutAway: 'audio/l2-need-put-away.wav',
    l2TeacherStartArt: 'audio/l2-teacher-start-art.wav',
    l2GetPaper: 'audio/l2-get-paper.wav',
    l2GetCrayons: 'audio/l2-get-crayons.wav',
    l2NeedArtSupplies: 'audio/l2-need-art-supplies.wav',
    l2FinishDrawing: 'audio/l2-finish-drawing.wav',
    l2TeacherPraiseArtLunch: 'audio/l2-teacher-praise-art-lunch.wav',
    l2TakeLunchToEat: 'audio/l2-take-lunch-to-eat.wav',
    l2NeedLunchFirst: 'audio/l2-need-lunch-first.wav',
    l2EatingLunch: 'audio/l2-eating-lunch.wav',
    l2TeacherGoPlayground: 'audio/l2-teacher-go-playground.wav',
    l2PlaySlide: 'audio/l2-play-slide.wav',
    l2PlaySwing: 'audio/l2-play-swing.wav',
    l2PlaySandbox: 'audio/l2-play-sandbox.wav',
    l2FriendAskBall: 'audio/l2-friend-ask-ball.wav',
    l2FoundBall: 'audio/l2-found-ball.wav',
    l2FriendThanks: 'audio/l2-friend-thanks.wav',
    l2PackBackpack: 'audio/l2-pack-backpack.wav',
    l2PackLunchbox: 'audio/l2-pack-lunchbox.wav',
    l2PackArtwork: 'audio/l2-pack-artwork.wav',
    l2TeacherStillSchool: 'audio/l2-teacher-still-school.wav',
    l2TeacherMissingItems: 'audio/l2-teacher-missing-items.wav',
    l2LydiaGoBackPack: 'audio/l2-lydia-go-back-pack.wav',
    l2TeacherGoodbye: 'audio/l2-teacher-goodbye.wav',
    l2MomPickup: 'audio/l2-mom-pickup.wav',
    l2LydiaGoHome: 'audio/l2-lydia-go-home.wav'
  };
  const voices = {};
  const voiceBuffers = {};
  const voiceLoadPromises = {};
  let activeSource = null;
  let activeAudioEl = null;
  let activeAudioCleanup = null;
  let playToken = 0;

  (function preloadVoices() {
    if (typeof window.Audio !== 'function') return;
    Object.keys(VOICE_SOURCES).forEach(function (key) {
      try {
        const audio = new window.Audio(VOICE_SOURCES[key]);
        audio.preload = 'auto';
        voices[key] = audio;
      } catch (e) {
        // Ignore environments without HTMLAudioElement
      }
    });
  })();

  function canUseWebAudioFetch() {
    return Boolean(
      window.fetch &&
      window.location &&
      window.location.protocol !== 'file:' &&
      (window.AudioContext || window.webkitAudioContext)
    );
  }

  function loadVoiceBuffer(voiceId) {
    if (!voiceId || !VOICE_SOURCES[voiceId]) {
      return Promise.reject(new Error('Unknown voiceId'));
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
      .fetch(VOICE_SOURCES[voiceId])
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
      if (id && VOICE_SOURCES[id] && !voiceBuffers[id]) {
        loadVoiceBuffer(id).catch(function () {});
      }
    }
  }

  function stopVoice() {
    playToken += 1;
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
    const audio = voices[voiceId];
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
      if (activeAudioEl === audio) {
        activeAudioEl = null;
      }
      cleanup();
      safeDone(true);
    };
    const onErrorEvt = function () {
      if (activeAudioEl === audio) {
        activeAudioEl = null;
      }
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
    if (muted || !voiceId || !VOICE_SOURCES[voiceId]) {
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
            src.connect(currentCtx.destination);
            src.onended = function () {
              if (activeSource === src) {
                activeSource = null;
              }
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
    const ctx = ensureContext();
    if (!ctx) return;
    footstepAlt = 1 - footstepAlt;
    const altBoost = footstepAlt ? 1.08 : 0.94;
    if (surface === 'tile') {
      playTone(320 * altBoost, 0, 0.055, 0.032, 'triangle', 150);
    } else if (surface === 'concrete') {
      playTone(210 * altBoost, 0, 0.06, 0.03, 'triangle', 105);
    } else {
      // wood floor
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
    if (speaker === 'mom') {
      playTone(392.0, 0, 0.09, 0.035, 'sine', 440);
    } else if (speaker === 'teacher') {
      playTone(440.0, 0, 0.09, 0.035, 'sine', 493.88);
    } else if (speaker === 'friend') {
      playTone(587.33, 0, 0.08, 0.032, 'triangle', 659.25);
    } else if (speaker === 'hint') {
      playTone(587.33, 0, 0.08, 0.03, 'sine', 659.25);
    } else {
      playTone(523.25, 0, 0.075, 0.03, 'triangle', 587.33);
    }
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

  function playHint() {
    playTone(880.0, 0.0, 0.12, 0.055, 'sine');
    playTone(1174.66, 0.09, 0.18, 0.05, 'sine');
  }

  function playCarStart() {
    const ctx = ensureContext();
    if (!ctx) return;
    // Gentle warm purr
    playTone(92, 0.0, 0.42, 0.05, 'triangle', 128);
    playTone(110, 0.18, 0.45, 0.04, 'sine', 146);
    // Cheerful departure chord
    playTone(523.25, 0.38, 0.38, 0.065, 'triangle');
    playTone(659.25, 0.48, 0.38, 0.065, 'triangle');
    playTone(783.99, 0.58, 0.42, 0.07, 'sine');
    playTone(1046.5, 0.72, 0.58, 0.075, 'sine');
  }

  window.LydiaGame.Audio = {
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
    prefetchVoices: prefetchVoices
  };
})();
