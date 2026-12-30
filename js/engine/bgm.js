(function () {
  window.LydiaGame = window.LydiaGame || {};

  const STORAGE_KEY = 'lydias_adventure_bgm';
  const MASTER_LEVEL = 0.22;
  const DUCK_LEVEL = 0.24;
  const SCHEDULER_INTERVAL_MS = 45;
  const LOOKAHEAD_SEC = 0.14;

  const themes = {};
  let enabled = loadSavedEnabled();
  let activeThemeId = null;
  let ducked = false;
  let visibilityHidden = false;
  let schedulerId = null;
  let nextStepTime = 0;
  let currentStep = 0;

  let busCtx = null;
  let filterNode = null;
  let masterGain = null;
  let duckGain = null;
  let themeSwapTimer = null;

  function loadSavedEnabled() {
    try {
      const saved = window.localStorage ? window.localStorage.getItem(STORAGE_KEY) : null;
      if (saved === 'off') return false;
      if (saved === 'on') return true;
    } catch (e) {}
    return true;
  }

  function persistEnabled() {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
      }
    } catch (e) {}
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function ensureBus() {
    const AudioFX = window.LydiaGame.Audio;
    const ctx = AudioFX && typeof AudioFX.getContext === 'function' ? AudioFX.getContext() : null;
    if (!ctx) return null;
    if (busCtx !== ctx) {
      busCtx = ctx;
      filterNode = ctx.createBiquadFilter();
      filterNode.type = 'lowpass';
      filterNode.frequency.value = 2400;
      filterNode.Q.value = 0.7;

      masterGain = ctx.createGain();
      masterGain.gain.value = enabled && !visibilityHidden ? MASTER_LEVEL : 0.0001;

      duckGain = ctx.createGain();
      duckGain.gain.value = ducked ? DUCK_LEVEL : 1.0;

      duckGain.connect(masterGain);
      masterGain.connect(filterNode);
      filterNode.connect(ctx.destination);
    }
    return ctx;
  }

  function triggerVoice(ctx, voice, midi, startTime, durSec, vel) {
    if (!duckGain || durSec <= 0.02 || vel <= 0) return;
    const freq = midiToFreq(midi);
    const out = duckGain;

    if (voice === 'celesta') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g = ctx.createGain();
      const g2 = ctx.createGain();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 2, startTime);
      g2.gain.setValueAtTime(0.18, startTime);
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(vel, startTime + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.18, durSec * 1.15));
      osc1.connect(g);
      osc2.connect(g2);
      g2.connect(g);
      g.connect(out);
      osc1.start(startTime);
      osc2.start(startTime);
      const end = startTime + Math.max(0.22, durSec * 1.2);
      osc1.stop(end);
      osc2.stop(end);
      return;
    }

    if (voice === 'marimba') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(vel, startTime + 0.006);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0001, vel * 0.28), startTime + 0.07);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.14, durSec * 0.95));
      osc.connect(g);
      g.connect(out);
      osc.start(startTime);
      osc.stop(startTime + Math.max(0.18, durSec));
      return;
    }

    if (voice === 'pad') {
      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      const g = ctx.createGain();
      o1.type = 'sine';
      o2.type = 'sine';
      o1.frequency.setValueAtTime(freq, startTime);
      o2.frequency.setValueAtTime(freq, startTime);
      o1.detune.setValueAtTime(-3, startTime);
      o2.detune.setValueAtTime(3, startTime);
      const atk = Math.min(0.18, durSec * 0.3);
      const rel = Math.max(0.22, durSec * 0.45);
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(vel * 0.52, startTime + atk);
      g.gain.setValueAtTime(vel * 0.44, startTime + Math.max(atk, durSec - rel * 0.5));
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + durSec + rel * 0.55);
      o1.connect(g);
      o2.connect(g);
      g.connect(out);
      o1.start(startTime);
      o2.start(startTime);
      const end = startTime + durSec + rel * 0.65;
      o1.stop(end);
      o2.stop(end);
      return;
    }

    // pizzicato bass
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const g = ctx.createGain();
    const gSub = ctx.createGain();
    osc.type = 'triangle';
    sub.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    sub.frequency.setValueAtTime(freq * 0.5, startTime);
    gSub.gain.setValueAtTime(0.24, startTime);
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(vel, startTime + 0.009);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.2, Math.min(0.32, durSec)));
    osc.connect(g);
    sub.connect(gSub);
    gSub.connect(g);
    g.connect(out);
    osc.start(startTime);
    sub.start(startTime);
    const end = startTime + Math.max(0.24, Math.min(0.36, durSec + 0.05));
    osc.stop(end);
    sub.stop(end);
  }

  function scheduleNotesForStep(ctx, theme, stepIndex, startTime, stepSec) {
    if (!theme || !Array.isArray(theme.notes)) return;
    for (let i = 0; i < theme.notes.length; i++) {
      const n = theme.notes[i];
      if (n[0] !== stepIndex) continue;
      const midi = n[1];
      const durSteps = n[2] || 1;
      const voice = n[3] || 'celesta';
      const vel = n[4] != null ? n[4] : 0.25;
      try {
        triggerVoice(ctx, voice, midi, startTime, durSteps * stepSec, vel);
      } catch (e) {}
    }
  }

  function stepScheduler() {
    if (!enabled || visibilityHidden || !activeThemeId) return;
    const theme = themes[activeThemeId];
    if (!theme || theme.url) return;
    const ctx = ensureBus();
    if (!ctx || ctx.state !== 'running') return;

    const totalSteps = theme.totalSteps || 48;
    const stepSec = 60 / (theme.bpm || 104) / (theme.stepDiv || 2);
    if (nextStepTime < ctx.currentTime - 0.1 || nextStepTime === 0) {
      nextStepTime = ctx.currentTime + 0.04;
    }
    while (nextStepTime < ctx.currentTime + LOOKAHEAD_SEC) {
      scheduleNotesForStep(ctx, theme, currentStep, nextStepTime, stepSec);
      nextStepTime += stepSec;
      currentStep = (currentStep + 1) % totalSteps;
    }
  }

  function stopScheduler() {
    if (schedulerId !== null) {
      window.clearInterval(schedulerId);
      schedulerId = null;
    }
  }

  function ensureSchedulerRunning() {
    if (!enabled || visibilityHidden || !activeThemeId) {
      stopScheduler();
      return;
    }
    const ctx = ensureBus();
    if (!ctx || ctx.state !== 'running') return;
    if (schedulerId === null) {
      nextStepTime = ctx.currentTime + 0.05;
      schedulerId = window.setInterval(stepScheduler, SCHEDULER_INTERVAL_MS);
      stepScheduler();
    }
  }

  function applyMasterGain(target, durationSec) {
    if (!busCtx || !masterGain) return;
    try {
      const now = busCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(Math.max(0.0001, target), now, Math.max(0.04, durationSec / 3));
    } catch (e) {}
  }

  function registerThemes(map) {
    if (!map) return;
    Object.keys(map).forEach(function (id) {
      themes[id] = map[id];
    });
  }

  function setTheme(themeId) {
    if (!themeId || !themes[themeId] || themeId === activeThemeId) {
      ensureSchedulerRunning();
      return;
    }
    if (themeSwapTimer !== null) {
      window.clearTimeout(themeSwapTimer);
      themeSwapTimer = null;
    }
    const hadTheme = Boolean(activeThemeId);
    if (!hadTheme || !enabled || visibilityHidden) {
      activeThemeId = themeId;
      currentStep = 0;
      nextStepTime = 0;
      ensureSchedulerRunning();
      if (enabled && !visibilityHidden) applyMasterGain(MASTER_LEVEL, 0.25);
      return;
    }
    applyMasterGain(0.0001, 0.35);
    themeSwapTimer = window.setTimeout(function () {
      themeSwapTimer = null;
      activeThemeId = themeId;
      currentStep = 0;
      nextStepTime = 0;
      ensureSchedulerRunning();
      if (enabled && !visibilityHidden) applyMasterGain(MASTER_LEVEL, 0.35);
    }, 180);
  }

  function isEnabled() {
    return enabled;
  }

  function setEnabled(flag) {
    enabled = Boolean(flag);
    persistEnabled();
    if (enabled) {
      ensureBus();
      applyMasterGain(visibilityHidden ? 0.0001 : MASTER_LEVEL, 0.2);
      ensureSchedulerRunning();
    } else {
      applyMasterGain(0.0001, 0.2);
      stopScheduler();
    }
    return enabled;
  }

  function toggle() {
    return setEnabled(!enabled);
  }

  function update(dt, isVoiceSpeaking) {
    const shouldDuck = Boolean(isVoiceSpeaking);
    if (shouldDuck !== ducked) {
      ducked = shouldDuck;
      if (busCtx && duckGain) {
        try {
          const now = busCtx.currentTime;
          duckGain.gain.cancelScheduledValues(now);
          duckGain.gain.setTargetAtTime(ducked ? DUCK_LEVEL : 1.0, now, ducked ? 0.12 : 0.35);
        } catch (e) {}
      }
    }
    if (enabled && !visibilityHidden && activeThemeId && schedulerId === null) {
      ensureSchedulerRunning();
    }
  }

  function getState() {
    return {
      enabled: enabled,
      activeTheme: activeThemeId,
      ducked: ducked,
      playing: Boolean(schedulerId !== null && enabled && !visibilityHidden && activeThemeId)
    };
  }

  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('visibilitychange', function () {
      visibilityHidden = Boolean(document.hidden);
      if (visibilityHidden) {
        applyMasterGain(0.0001, 0.15);
        stopScheduler();
      } else if (enabled) {
        applyMasterGain(MASTER_LEVEL, 0.25);
        ensureSchedulerRunning();
      }
    });
  }

  window.LydiaGame.BGM = {
    registerThemes: registerThemes,
    setTheme: setTheme,
    isEnabled: isEnabled,
    setEnabled: setEnabled,
    toggle: toggle,
    update: update,
    getState: getState
  };
})();
