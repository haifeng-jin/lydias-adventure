(function () {
  window.LydiaGame = window.LydiaGame || {};

  const levels = {};
  let levelOrder = [];
  let skins = [];
  let activeSkin = 'classic';
  const skinStorageKey = 'lydias_adventure_skin';
  let renderSkinPreviewFn = null;
  let renderSkinAvatarFn = null;
  let lastSquadKey = '';
  let skinPreviewCanvases = [];
  let levelSelectCanResume = false;
  let welcomeText = '选择关卡，陪 Lydia 一起开始今天的上学冒险吧！';

  let canvas = null;
  let ctx = null;
  let dom = {};
  let state = null;
  let cachedPlotCtx = null;
  let lastTimestamp = 0;
  let elapsedTime = 0;
  let rafId = null;
  let levelLoadToken = 0;
  let voiceLoadingTime = 0;
  let bgPrefetchTimer = null;

  function createMotionState(x) {
    return {
      prevX: x,
      vx: 0,
      speedNorm: 0,
      lean: 0,
      hairLag: 0,
      hairVel: 0,
      skirtSway: 0,
      skirtVel: 0
    };
  }

  function createSpeechState() {
    return { speaker: null, talking: false, mouthOpen: 0, energy: 0, phase: 0 };
  }

  function createTransitionState(overrides) {
    return Object.assign({
      active: false,
      alpha: 0,
      dir: 1,
      targetRoom: null,
      targetSpawnX: 0,
      targetFaceDir: 1
    }, overrides || {});
  }

  function createEndingState(overrides) {
    return Object.assign({
      stage: null,
      timer: 0,
      carOffsetX: 0,
      doorOpen: 0,
      frontDoorOpen: 0,
      parentInCar: false,
      parentWalking: false,
      parentWalkPhase: 0,
      headlightsOn: false,
      puffTimer: 0
    }, overrides || {});
  }

  function resolveRoomMapId(lvDef, roomId) {
    return lvDef && typeof lvDef.getRoomMapId === 'function' ? lvDef.getRoomMapId(roomId) : roomId;
  }

  function stepSpring(pos, vel, target, stiffness, damping, limit, dt) {
    const nextVel = Math.max(-80, Math.min(80, vel + ((target - pos) * stiffness - vel * damping) * dt));
    const nextPos = Math.max(-limit, Math.min(limit, pos + nextVel * dt));
    return [nextPos, nextVel];
  }

  function stepWalkTowards(actor, targetX, opts, dt) {
    const C = window.LydiaGame.Constants;
    const AudioFX = window.LydiaGame.Audio;
    const o = opts || {};
    const speed = o.speed != null ? o.speed : C.WALK_SPEED;
    const threshold = o.threshold != null ? o.threshold : 5;
    const phaseRate = o.phaseRate != null ? o.phaseRate : 11.5;
    const stepInterval = o.stepInterval != null ? o.stepInterval : 0.27;
    const surface = o.surface || 'wood';
    const dx = targetX - actor.x;

    if (Math.abs(dx) > threshold) {
      const dir = dx > 0 ? 1 : -1;
      actor.faceDir = dir;
      actor.x += dir * Math.min(Math.abs(dx), speed * dt);
      actor.walkPhase = (actor.walkPhase || 0) + dt * phaseRate;
      actor.stepTimer = (actor.stepTimer || 0) - dt;
      if (actor.stepTimer <= 0) {
        if (AudioFX && typeof AudioFX.playFootstep === 'function') {
          AudioFX.playFootstep(surface);
        }
        actor.stepTimer = stepInterval;
      }
      return false;
    }
    actor.x = targetX;
    return true;
  }

  function registerLevel(levelDef) {
    if (!levelDef || levelDef.id == null) return;
    levels[levelDef.id] = levelDef;
    if (levelOrder.indexOf(levelDef.id) === -1) {
      levelOrder.push(levelDef.id);
    }
  }

  function getLevel(id) {
    return levels[id] || levels[levelOrder[0]];
  }

  function activeLevel() {
    return getLevel(state.level);
  }

  function getVisibleHotspotsForLevel(lvDef, roomId, st) {
    if (!lvDef) return [];
    if (typeof lvDef.getVisibleHotspots === 'function') {
      return lvDef.getVisibleHotspots(roomId, st);
    }
    return window.LydiaGame.World ? window.LydiaGame.World.getVisibleHotspots(lvDef.rooms, roomId, st) : [];
  }

  function createStateForLevel(levelId) {
    const C = window.LydiaGame.Constants;
    const Dialogue = window.LydiaGame.Dialogue;
    const World = window.LydiaGame.World;
    const lvDef = getLevel(levelId);
    const startRoom = lvDef.initialRoom;
    const spawnX = lvDef.initialSpawnX != null ? lvDef.initialSpawnX : 350;
    const plotState = typeof lvDef.createPlotState === 'function' ? lvDef.createPlotState() : {};
    const visited = {};
    visited[resolveRoomMapId(lvDef, startRoom)] = true;
    const initialChars = typeof lvDef.createInitialCharacters === 'function' ? lvDef.createInitialCharacters() : {};
    const charStore = World ? World.createCharacterStore(initialChars) : {};

    const newState = {
      level: lvDef.id,
      skin: lvDef.forcedSkin || activeSkin,
      phase: 'title',
      currentRoom: startRoom,
      visitedRooms: visited,
      characters: charStore,
      task: World ? World.createTaskState(null) : { id: null, label: '', reminder: null },
      plot: plotState,
      lydia: {
        x: spawnX,
        y: C.WALK_Y,
        targetX: spawnX,
        faceDir: 1,
        animState: 'idle',
        animTimer: 0,
        walkPhase: 0,
        stepTimer: 0,
        pendingAction: null,
        motion: createMotionState(spawnX)
      },
      speech: createSpeechState(),
      skeleton: window.LydiaGame.Skeleton ? window.LydiaGame.Skeleton.createPoseStore() : { entries: {} },
      pointer: {
        x: C.WIDTH / 2,
        y: C.HEIGHT * 0.55,
        active: false
      },
      dialogue: Dialogue.createEmptyDialogue(welcomeText),
      hoveredHotspotId: null,
      hintTimer: 0,
      tapRipple: null,
      particles: [],
      transition: createTransitionState(),
      ending: createEndingState(),
      stats: {
        startTime: Date.now(),
        roomChanges: 0,
        inspections: 0
      }
    };
    if (World) {
      World.syncMainTask(newState, lvDef);
    }
    return newState;
  }

  function cacheDom() {
    dom = {
      gameShell: document.querySelector('.game-shell'),
      btnSettings: document.getElementById('btn-settings'),
      princessBar: document.getElementById('princess-bar'),
      overlaySettings: document.getElementById('overlay-settings'),
      btnSettingsX: document.getElementById('btn-settings-x'),
      btnCloseSettings: document.getElementById('btn-close-settings'),
      btnSettingsLevels: document.getElementById('btn-settings-levels'),
      btnSettingsSkin: document.getElementById('btn-settings-skin'),
      settingsSkinCurrent: document.getElementById('settings-skin-current'),
      btnSettingsAudio: document.getElementById('btn-settings-audio'),
      settingsAudioIcon: document.getElementById('settings-audio-icon'),
      settingsAudioStatus: document.getElementById('settings-audio-status'),
      btnSettingsBgm: document.getElementById('btn-settings-bgm'),
      settingsBgmIcon: document.getElementById('settings-bgm-icon'),
      settingsBgmStatus: document.getElementById('settings-bgm-status'),
      btnSettingsRestart: document.getElementById('btn-settings-restart'),
      btnSettingsRefresh: document.getElementById('btn-settings-refresh'),
      btnStartSkin: document.getElementById('btn-start-skin'),
      startSkinCurrent: document.getElementById('start-skin-current'),
      btnStartRefresh: document.getElementById('btn-start-refresh'),
      canvas: document.getElementById('game-canvas'),
      overlayStart: document.getElementById('overlay-start'),
      btnStartX: document.getElementById('btn-start-x'),
      btnResumeLevel: document.getElementById('btn-resume-level'),
      levelGrid: document.querySelector('.level-grid'),
      overlaySkin: document.getElementById('overlay-skin'),
      skinGrid: document.getElementById('skin-grid'),
      btnCloseSkin: document.getElementById('btn-close-skin'),
      overlayLoading: document.getElementById('overlay-loading'),
      overlayMinigame: document.getElementById('overlay-minigame'),
      loadingTitle: document.getElementById('loading-title'),
      loadingBarTrack: document.getElementById('loading-bar-track'),
      loadingBarFill: document.getElementById('loading-bar-fill'),
      loadingPercent: document.getElementById('loading-percent'),
      overlayComplete: document.getElementById('overlay-complete'),
      completeTitle: document.getElementById('complete-title'),
      btnNextLevel: document.getElementById('btn-next-level'),
      dialogueBox: document.getElementById('dialogue-box'),
      dialogueSpeaker: document.getElementById('dialogue-speaker'),
      dialogueText: document.getElementById('dialogue-text'),
      dialogueLoading: document.getElementById('dialogue-loading')
    };
    canvas = dom.canvas;
    ctx = canvas ? canvas.getContext('2d') : null;
  }

  function renderLevelCards() {
    if (!dom.levelGrid || levelOrder.length === 0) return;
    const allHaveMeta = levelOrder.every(function (id) {
      return levels[id] && levels[id].meta;
    });
    if (!allHaveMeta) return;
    let specialDividerInserted = false;
    dom.levelGrid.innerHTML = levelOrder
      .map(function (id) {
        const m = levels[id].meta;
        const cls = 'level-card' + (m.cardClass ? ' ' + m.cardClass : '');
        let prefix = '';
        if (m.isSpecial && !specialDividerInserted) {
          specialDividerInserted = true;
          prefix = '<div class="level-grid-divider" role="separator"><span>✨ 特别关卡</span></div>';
        }
        return (
          prefix +
          '<button class="' + cls + '" type="button" data-level-id="' + id + '">' +
          '<span class="level-card-num">' + m.numLabel + '</span>' +
          '<span class="level-card-title">' + m.title + '</span>' +
          '</button>'
        );
      })
      .join('');
  }

  function findSkinDef(skinId) {
    for (let i = 0; i < skins.length; i++) {
      if (skins[i].id === skinId) return skins[i];
    }
    return skins[0] || null;
  }

  function isSkinModalOpen() {
    return Boolean(dom.overlaySkin && !dom.overlaySkin.classList.contains('is-hidden'));
  }

  function isLevelSelectOpen() {
    return Boolean(dom.overlayStart && !dom.overlayStart.classList.contains('is-hidden'));
  }

  function isSettingsModalOpen() {
    return Boolean(dom.overlaySettings && !dom.overlaySettings.classList.contains('is-hidden'));
  }

  function isLoadingOverlayOpen() {
    return Boolean(dom.overlayLoading && !dom.overlayLoading.classList.contains('is-hidden'));
  }

  function isMinigameModalOpen() {
    return Boolean(dom.overlayMinigame && !dom.overlayMinigame.classList.contains('is-hidden'));
  }

  function isGamePausedByModal() {
    return isMinigameModalOpen() || isSkinModalOpen() || isSettingsModalOpen() || isLoadingOverlayOpen() || (isLevelSelectOpen() && levelSelectCanResume);
  }

  function syncBgmTheme() {
    const BGM = window.LydiaGame.BGM;
    if (!BGM || !state) return;
    if (
      state.phase === 'playing' ||
      state.phase === 'transition' ||
      state.phase === 'ending' ||
      state.phase === 'loading'
    ) {
      const lv = activeLevel();
      const theme = lv && typeof lv.getBgmTheme === 'function' ? lv.getBgmTheme(state) : null;
      if (theme) BGM.setTheme(theme);
    }
  }

  function updateLoadingUi(done, total) {
    const pct = total > 0 ? Math.max(8, Math.min(100, Math.round((done / total) * 100))) : 100;
    if (dom.loadingBarFill) dom.loadingBarFill.style.width = pct + '%';
    if (dom.loadingPercent) dom.loadingPercent.textContent = pct + '%';
    if (dom.loadingBarTrack) dom.loadingBarTrack.setAttribute('aria-valuenow', String(pct));
  }

  function hideLoadingOverlay() {
    if (dom.overlayLoading) dom.overlayLoading.classList.add('is-hidden');
  }

  function buildForceRefreshUrl(href, ts) {
    const base = href || (window.location ? window.location.href : 'index.html');
    const stamp = String(ts != null ? ts : Date.now());
    try {
      const u = new URL(base);
      u.searchParams.set('_r', stamp);
      return u.toString();
    } catch (e) {
      const clean = base.replace(/([?&])_r=[^&]*(&)?/g, function (m, p1, p2) {
        return p2 ? p1 : '';
      }).replace(/[?&]$/, '');
      return clean + (clean.indexOf('?') === -1 ? '?' : '&') + '_r=' + encodeURIComponent(stamp);
    }
  }

  function forceRefreshApp() {
    if (dom.btnStartRefresh) {
      dom.btnStartRefresh.disabled = true;
      dom.btnStartRefresh.textContent = '正在刷新…';
    }
    if (dom.btnSettingsRefresh) {
      dom.btnSettingsRefresh.disabled = true;
      const main = dom.btnSettingsRefresh.querySelector('.settings-item-main');
      if (main) main.textContent = '🔄 正在刷新…';
    }
    const targetUrl = buildForceRefreshUrl(window.location.href);
    const tasks = [];
    try {
      if (window.caches && typeof window.caches.keys === 'function') {
        tasks.push(
          window.caches.keys().then(function (keys) {
            return Promise.all(keys.map(function (k) { return window.caches.delete(k); }));
          }).catch(function () {})
        );
      }
      if (window.navigator && window.navigator.serviceWorker && typeof window.navigator.serviceWorker.getRegistrations === 'function') {
        tasks.push(
          window.navigator.serviceWorker.getRegistrations().then(function (regs) {
            return Promise.all(regs.map(function (r) { return r.unregister(); }));
          }).catch(function () {})
        );
      }
    } catch (e) {}

    let navigated = false;
    const go = function () {
      if (navigated) return;
      navigated = true;
      window.location.replace(targetUrl);
    };
    if (tasks.length === 0) {
      go();
      return;
    }
    window.setTimeout(go, 400);
    Promise.all(tasks).then(go, go);
  }

  function openSettingsModal() {
    const AudioFX = window.LydiaGame.Audio;
    if (!dom.overlaySettings) return;
    if (AudioFX) AudioFX.unlock();
    syncHud();
    syncSkinUi();
    dom.overlaySettings.classList.remove('is-hidden');
  }

  function closeSettingsModal() {
    if (!dom.overlaySettings) return;
    dom.overlaySettings.classList.add('is-hidden');
  }

  function syncLevelSelectCloseUi() {
    if (dom.btnStartX) dom.btnStartX.classList.toggle('is-hidden', !levelSelectCanResume);
    if (dom.btnResumeLevel) dom.btnResumeLevel.classList.toggle('is-hidden', !levelSelectCanResume);
  }

  function loadSavedSkin(defaultSkin) {
    let saved = null;
    try {
      saved = window.localStorage ? window.localStorage.getItem(skinStorageKey) : null;
    } catch (e) {
      saved = null;
    }
    if (saved && findSkinDef(saved)) return saved;
    if (defaultSkin && findSkinDef(defaultSkin)) return defaultSkin;
    return skins[0] ? skins[0].id : 'classic';
  }

  function syncSkinUi() {
    const def = findSkinDef(activeSkin);
    if (dom.startSkinCurrent && def) {
      dom.startSkinCurrent.textContent = def.name;
      dom.startSkinCurrent.style.background = def.accent || '#7b66a8';
    }
    if (dom.settingsSkinCurrent && def) {
      dom.settingsSkinCurrent.textContent = def.name;
      dom.settingsSkinCurrent.style.background = def.accent || '#7b66a8';
    }
    if (dom.skinGrid) {
      const cards = dom.skinGrid.querySelectorAll('.skin-card');
      for (let i = 0; i < cards.length; i++) {
        const isSel = cards[i].dataset.skinId === activeSkin;
        cards[i].classList.toggle('is-selected', isSel);
        cards[i].setAttribute('aria-pressed', isSel ? 'true' : 'false');
      }
    }
  }

  function drawSkinPreviews(t) {
    if (typeof renderSkinPreviewFn !== 'function' || skinPreviewCanvases.length === 0) return;
    for (let i = 0; i < skinPreviewCanvases.length; i++) {
      const item = skinPreviewCanvases[i];
      renderSkinPreviewFn(item.canvas, item.id, t);
    }
  }

  function renderSkinCards() {
    if (!dom.skinGrid || skins.length === 0) return;
    skinPreviewCanvases = [];
    dom.skinGrid.innerHTML = skins
      .map(function (sk) {
        return (
          '<button class="skin-card" type="button" data-skin-id="' + sk.id + '" aria-pressed="false">' +
          '<span class="skin-preview-wrap">' +
          '<canvas class="skin-preview-canvas" width="296" height="372" data-preview-skin="' + sk.id + '"></canvas>' +
          '</span>' +
          '<span class="skin-card-name">' + sk.name + '</span>' +
          '</button>'
        );
      })
      .join('');
    const canvases = dom.skinGrid.querySelectorAll('canvas[data-preview-skin]');
    for (let i = 0; i < canvases.length; i++) {
      skinPreviewCanvases.push({
        id: canvases[i].dataset.previewSkin,
        canvas: canvases[i]
      });
    }
    syncSkinUi();
  }

  function setSkin(skinId, opts) {
    const AudioFX = window.LydiaGame.Audio;
    const def = findSkinDef(skinId);
    if (!def) return false;
    const lvNow = state ? activeLevel() : null;
    const isLockedInPlay = Boolean(lvNow && lvNow.forcedSkin && state && state.phase === 'playing' && !isLevelSelectOpen());
    if (isLockedInPlay && def.id !== lvNow.forcedSkin) {
      if (state) state.skin = lvNow.forcedSkin;
      return false;
    }
    activeSkin = def.id;
    if (state) state.skin = lvNow && lvNow.forcedSkin ? lvNow.forcedSkin : activeSkin;
    try {
      if (window.localStorage) {
        window.localStorage.setItem(skinStorageKey, activeSkin);
      }
    } catch (e) {
      // ignore storage errors
    }
    if (!opts || opts.notifyLevel !== false) {
      if (lvNow && typeof lvNow.onSkinChanged === 'function') {
        lvNow.onSkinChanged(getPlotContext(), state ? state.skin : activeSkin);
      }
    }
    syncSkinUi();
    syncSquadBar();
    if (isSkinModalOpen()) {
      drawSkinPreviews(elapsedTime);
    }
    if (opts && opts.playSound && AudioFX) {
      AudioFX.unlock();
      AudioFX.playHint();
    }
    return true;
  }

  function openSkinModal() {
    const AudioFX = window.LydiaGame.Audio;
    if (!dom.overlaySkin) return;
    const lvNow = state ? activeLevel() : null;
    if (lvNow && lvNow.forcedSkin && state && state.phase === 'playing' && !isLevelSelectOpen()) {
      return;
    }
    if (AudioFX) AudioFX.unlock();
    syncSkinUi();
    dom.overlaySkin.classList.remove('is-hidden');
    drawSkinPreviews(elapsedTime);
  }

  function closeSkinModal() {
    if (!dom.overlaySkin) return;
    dom.overlaySkin.classList.add('is-hidden');
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const C = window.LydiaGame.Constants;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(C.WIDTH * dpr);
    canvas.height = Math.round(C.HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function syncHud() {
    const AudioFX = window.LydiaGame.Audio;
    const BGM = window.LydiaGame.BGM;
    const World = window.LydiaGame.World;
    const lv = activeLevel();
    if (World) {
      World.syncMainTask(state, lv);
    }
    if (dom.btnSettingsSkin) {
      dom.btnSettingsSkin.classList.toggle('is-hidden', Boolean(lv && lv.forcedSkin));
    }
    const muted = Boolean(AudioFX && AudioFX.isMuted());
    if (dom.settingsAudioIcon) {
      dom.settingsAudioIcon.textContent = muted ? '🔇' : '🔊';
    }
    if (dom.settingsAudioStatus) {
      dom.settingsAudioStatus.textContent = muted ? '已静音' : '已开启';
      dom.settingsAudioStatus.classList.toggle('is-muted', muted);
    }
    const bgmOn = Boolean(BGM && BGM.isEnabled());
    if (dom.settingsBgmIcon) {
      dom.settingsBgmIcon.textContent = bgmOn ? '🎵' : '🔇';
    }
    if (dom.settingsBgmStatus) {
      dom.settingsBgmStatus.textContent = bgmOn ? '已开启' : '已关闭';
      dom.settingsBgmStatus.classList.toggle('is-muted', !bgmOn);
    }
    syncBgmTheme();
    syncSquadBar();
  }

  function syncSquadBar() {
    if (!dom.princessBar) return;
    const lv = state ? activeLevel() : null;
    const showPhase = Boolean(
      state &&
      (state.phase === 'playing' || state.phase === 'loading' || state.phase === 'transition') &&
      !isLevelSelectOpen()
    );
    const members = showPhase && lv && typeof lv.getSquadMembers === 'function'
      ? lv.getSquadMembers(state)
      : [];
    if (!members || members.length === 0) {
      dom.princessBar.classList.add('is-hidden');
      return;
    }
    dom.princessBar.classList.remove('is-hidden');
    const key = String(lv.id) + ':' + members.map(function (m) { return m.id + ':' + m.skin; }).join(',');
    if (key !== lastSquadKey) {
      lastSquadKey = key;
      dom.princessBar.innerHTML = members
        .map(function (m, idx) {
          const accent = m.accent || '#e82c8b';
          return (
            '<button class="princess-card" type="button" data-squad-id="' + m.id + '" ' +
            'style="--princess-accent:' + accent + ';" ' +
            'aria-label="切换为' + m.name + '" ' +
            'title="切换为' + m.name + ' (按 ' + (idx + 1) + ')" aria-pressed="false">' +
            '<span class="princess-avatar-wrap">' +
            '<canvas class="princess-avatar-canvas" width="108" height="108" data-avatar-skin="' + m.skin + '"></canvas>' +
            '</span>' +
            '</button>'
          );
        })
        .join('');
      if (renderSkinAvatarFn) {
        const canvases = dom.princessBar.querySelectorAll('.princess-avatar-canvas');
        for (let i = 0; i < canvases.length; i++) {
          renderSkinAvatarFn(canvases[i], canvases[i].dataset.avatarSkin);
        }
      }
    }
    const selectedId = typeof lv.getSelectedSquadId === 'function' ? lv.getSelectedSquadId(state) : null;
    const btns = dom.princessBar.querySelectorAll('.princess-card');
    for (let i = 0; i < btns.length; i++) {
      const sel = btns[i].dataset.squadId === selectedId;
      btns[i].classList.toggle('is-selected', sel);
      btns[i].setAttribute('aria-pressed', sel ? 'true' : 'false');
    }
  }

  function spawnPickupParticles(x, y, colors) {
    const cols = colors || ['#ffe382', '#fff7d2', '#f2b84b', '#e06d53', '#9ac9ae'];
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + Math.random() * 0.25;
      const spd = 65 + Math.random() * 115;
      state.particles.push({
        kind: 'star',
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: 7 + Math.random() * 7,
        life: 0.72 + Math.random() * 0.28,
        maxLife: 1.0,
        color: cols[i % cols.length]
      });
    }
  }

  function spawnCarPuff(x, y) {
    state.particles.push({
      kind: 'puff',
      x: x,
      y: y,
      vx: -45 - Math.random() * 35,
      vy: -14 - Math.random() * 16,
      size: 12 + Math.random() * 10,
      life: 0.55,
      maxLife: 0.55
    });
  }

  function setFadeAlpha(alpha) {
    if (!state || !state.transition) return;
    state.transition.alpha = Math.max(0, Math.min(1, alpha));
  }

  function triggerRoomTransition(targetRoom, spawnX, faceDir) {
    const AudioFX = window.LydiaGame.Audio;
    const Dialogue = window.LydiaGame.Dialogue;
    if (state.transition.active) return;
    if (Dialogue.flush(state)) {
      if (state.phase !== 'playing' || Dialogue.isLocked(state)) {
        return;
      }
    }
    AudioFX.playDoor();
    state.phase = 'transition';
    state.hoveredHotspotId = null;
    state.hintTimer = 0;
    state.transition = createTransitionState({
      active: true,
      targetRoom: targetRoom,
      targetSpawnX: spawnX,
      targetFaceDir: faceDir
    });
    syncHud();
  }

  function finishLevel() {
    const lv = activeLevel();
    const Dialogue = window.LydiaGame.Dialogue;
    state.phase = 'complete';
    const cfg = typeof lv.getCompletionConfig === 'function' ? lv.getCompletionConfig(state) : {};
    if (dom.completeTitle) dom.completeTitle.textContent = cfg.title || '关卡完成！';

    if (cfg.showLevelSelectOnComplete) {
      if (dom.overlayComplete) dom.overlayComplete.classList.add('is-hidden');
      levelSelectCanResume = false;
      syncLevelSelectCloseUi();
      if (dom.overlayStart) dom.overlayStart.classList.remove('is-hidden');
      if (Dialogue) {
        Dialogue.setPassive(state, (window.LydiaGame.Constants && window.LydiaGame.Constants.DEFAULT_SPEAKER) || 'lydia', (cfg.title || '关卡完成！') + ' 请选择接下来想玩的关卡吧！');
      }
      syncHud();
      return;
    }

    if (dom.btnNextLevel) {
      if (cfg.nextLevelId && levels[cfg.nextLevelId]) {
        const nextMeta = levels[cfg.nextLevelId].meta;
        dom.btnNextLevel.textContent = nextMeta && nextMeta.numLabel ? '进入' + nextMeta.numLabel + ' →' : '进入下一关 →';
        dom.btnNextLevel.dataset.nextLevel = String(cfg.nextLevelId);
      } else {
        dom.btnNextLevel.textContent = '选择关卡';
        dom.btnNextLevel.dataset.nextLevel = '';
      }
    }
    if (dom.overlayComplete) dom.overlayComplete.classList.remove('is-hidden');
    syncHud();
  }

  function remindMainTask() {
    const World = window.LydiaGame.World;
    const Dialogue = window.LydiaGame.Dialogue;
    if (!World) return false;
    World.syncMainTask(state, activeLevel());
    const lines = World.getTaskReminderLines(state);
    if (lines.length > 0) {
      Dialogue.start(state, lines);
      return true;
    }
    return false;
  }

  function getPlotContext() {
    const Dialogue = window.LydiaGame.Dialogue;
    const AudioFX = window.LydiaGame.Audio;
    const World = window.LydiaGame.World;
    if (!cachedPlotCtx) {
      cachedPlotCtx = {
        state: state,
        audio: AudioFX,
        startDialogue: function (lines, onComplete, opts) {
          Dialogue.start(state, lines, onComplete, opts);
        },
        setPassiveDialogue: function (speaker, text) {
          Dialogue.setPassive(state, speaker, text);
        },
        moveCharacter: function (charId, roomId, opts) {
          return World ? World.setCharacterLocation(state, charId, roomId, opts) : null;
        },
        isCharacterInRoom: function (charId, roomId) {
          return World ? World.isCharacterInRoom(state, charId, roomId) : false;
        },
        remindMainTask: remindMainTask,
        syncHud: syncHud,
        spawnPickupParticles: spawnPickupParticles,
        spawnCarPuff: spawnCarPuff,
        setFadeAlpha: setFadeAlpha,
        triggerRoomTransition: triggerRoomTransition,
        stepWalkTowards: stepWalkTowards,
        finishLevel: finishLevel
      };
    } else {
      cachedPlotCtx.state = state;
      cachedPlotCtx.audio = AudioFX;
    }
    return cachedPlotCtx;
  }

  function startLevel(levelId, opts) {
    const AudioFX = window.LydiaGame.Audio;
    const o = opts || {};
    levelLoadToken += 1;
    const myToken = levelLoadToken;
    if (bgPrefetchTimer !== null) {
      window.clearTimeout(bgPrefetchTimer);
      bgPrefetchTimer = null;
    }

    AudioFX.unlock();
    AudioFX.stopVoice();
    if (!o.silent) AudioFX.playHint();
    state = createStateForLevel(levelId);
    levelSelectCanResume = false;
    syncLevelSelectCloseUi();
    if (dom.overlayStart) dom.overlayStart.classList.add('is-hidden');
    if (dom.overlaySettings) dom.overlaySettings.classList.add('is-hidden');
    if (dom.overlayComplete) dom.overlayComplete.classList.add('is-hidden');
    if (dom.overlaySkin) dom.overlaySkin.classList.add('is-hidden');
    if (window.LydiaGame.Content) {
      ['Level6ParkMinigames', 'Level7AirportMinigames', 'Level8FlightMinigames', 'Level9JilinMinigames'].forEach(function (k) {
        const mgr = window.LydiaGame.Content[k];
        if (mgr && typeof mgr.close === 'function') mgr.close();
      });
    }
    if (dom.overlayMinigame) {
      dom.overlayMinigame.classList.add('is-hidden');
    }

    const lv = activeLevel();
    const initialIds = lv && typeof lv.getInitialVoiceIds === 'function' ? lv.getInitialVoiceIds(state) : [];
    const uncached = AudioFX.getUncachedVoiceIds ? AudioFX.getUncachedVoiceIds(initialIds) : [];

    function beginLevelPlayback() {
      if (myToken !== levelLoadToken) return;
      hideLoadingOverlay();
      state.phase = 'playing';
      if (o.fadeIn) {
        state.transition = createTransitionState({
          active: true,
          alpha: 1,
          dir: -1,
          targetRoom: state.currentRoom,
          targetSpawnX: state.lydia.x,
          targetFaceDir: state.lydia.faceDir
        });
      }
      state.stats.startTime = Date.now();
      syncHud();
      if (typeof lv.onStart === 'function') {
        lv.onStart(getPlotContext());
      }
      if (typeof lv.getAllVoiceIds === 'function' && AudioFX.prefetchVoicesInBackground) {
        bgPrefetchTimer = window.setTimeout(function () {
          bgPrefetchTimer = null;
          if (myToken !== levelLoadToken) return;
          AudioFX.prefetchVoicesInBackground(lv.getAllVoiceIds(state));
        }, 400);
      }
    }

    if (
      o.showProgress &&
      uncached.length > 0 &&
      AudioFX.canUseWebAudioFetch &&
      AudioFX.canUseWebAudioFetch() &&
      !AudioFX.isMuted() &&
      dom.overlayLoading
    ) {
      state.phase = 'loading';
      const label = lv && lv.meta && lv.meta.numLabel ? lv.meta.numLabel : '关卡';
      if (dom.loadingTitle) dom.loadingTitle.textContent = '正在准备' + label + '…';
      updateLoadingUi(0, initialIds.length);
      dom.overlayLoading.classList.remove('is-hidden');
      syncHud();
      AudioFX.preloadVoices(initialIds, function (done, total) {
        if (myToken === levelLoadToken) updateLoadingUi(done, total);
      }, { timeoutMs: 6000, concurrency: 3 }).then(function () {
        if (myToken === levelLoadToken) beginLevelPlayback();
      });
      return;
    }

    beginLevelPlayback();
  }

  function showLevelSelect() {
    const AudioFX = window.LydiaGame.Audio;
    const Dialogue = window.LydiaGame.Dialogue;
    const defaultSpeaker = (window.LydiaGame.Constants && window.LydiaGame.Constants.DEFAULT_SPEAKER) || 'lydia';
    const canResume = Boolean(state && (state.phase === 'playing' || state.phase === 'transition' || state.phase === 'ending'));
    AudioFX.unlock();
    if (canResume) {
      levelSelectCanResume = true;
      if (dom.overlayStart) dom.overlayStart.classList.remove('is-hidden');
      syncLevelSelectCloseUi();
      return;
    }
    levelSelectCanResume = false;
    Dialogue.cancel(state);
    state.phase = 'title';
    if (dom.overlayComplete) dom.overlayComplete.classList.add('is-hidden');
    if (dom.overlayStart) dom.overlayStart.classList.remove('is-hidden');
    Dialogue.setPassive(state, defaultSpeaker, welcomeText);
    syncLevelSelectCloseUi();
    syncSquadBar();
  }

  function closeLevelSelect() {
    if (!levelSelectCanResume || !isLevelSelectOpen()) return;
    levelSelectCanResume = false;
    if (dom.overlayStart) dom.overlayStart.classList.add('is-hidden');
    syncLevelSelectCloseUi();
    syncSquadBar();
  }

  function resetLevel() {
    startLevel(state.level, { showProgress: true });
  }

  function executeHotspotAction(hs) {
    const World = window.LydiaGame.World;
    const Dialogue = window.LydiaGame.Dialogue;
    const lv = activeLevel();
    const plotCtx = getPlotContext();
    state.lydia.faceDir = hs.faceDir || state.lydia.faceDir;
    state.lydia.pendingAction = null;

    if (Dialogue && Dialogue.isActive(state) && !Dialogue.isLocked(state)) {
      Dialogue.flush(state);
      if (
        state.phase !== 'playing' ||
        Dialogue.isLocked(state) ||
        (typeof lv.isInputBlocked === 'function' && lv.isInputBlocked(state))
      ) {
        return;
      }
    }

    if (World) {
      World.syncMainTask(state, lv);
      if (World.isHotspotOffTask(state, hs)) {
        state.stats.inspections += 1;
        remindMainTask();
        return;
      }
    }

    if (hs.type === 'portal') {
      if (typeof lv.onBeforePortal === 'function') {
        const portalRes = lv.onBeforePortal(plotCtx, hs);
        if (portalRes === false) return;
        if (portalRes === 'remind') {
          remindMainTask();
          return;
        }
      }
      triggerRoomTransition(hs.targetRoom, hs.targetSpawnX, hs.targetFaceDir);
      return;
    }

    if (typeof lv.onHotspotAction === 'function') {
      const res = lv.onHotspotAction(plotCtx, hs);
      if (res === 'remind' || res === false) {
        remindMainTask();
      }
    }
  }

  function isShellRotatedCW() {
    if (!dom.gameShell || !window.getComputedStyle) return false;
    const tf = window.getComputedStyle(dom.gameShell).transform;
    if (!tf || tf === 'none') return false;
    const m = tf.match(/^matrix\(([^)]+)\)$/);
    if (!m) return false;
    const vals = m[1].split(',').map(Number);
    return vals.length >= 2 && Math.abs(vals[0]) < 0.15 && vals[1] > 0.85;
  }

  function clientToLogical(clientX, clientY) {
    const C = window.LydiaGame.Constants;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    if (isShellRotatedCW()) {
      return {
        x: ((clientY - rect.top) / rect.height) * C.WIDTH,
        y: ((rect.right - clientX) / rect.width) * C.HEIGHT
      };
    }
    return {
      x: ((clientX - rect.left) / rect.width) * C.WIDTH,
      y: ((clientY - rect.top) / rect.height) * C.HEIGHT
    };
  }

  function findHotspotAt(x, y, pad) {
    const C = window.LydiaGame.Constants;
    const lv = activeLevel();
    const hotspots = getVisibleHotspotsForLevel(lv, state.currentRoom, state);
    let best = null;
    let bestScore = -1;
    for (let i = 0; i < hotspots.length; i++) {
      const hs = hotspots[i];
      const r = hs.rect;
      const topY = hs.fullHeight ? 0 : r.y - pad;
      const botY = hs.fullHeight ? C.HEIGHT : r.y + r.h + pad;
      if (x >= r.x - pad && x <= r.x + r.w + pad && y >= topY && y <= botY) {
        const info = C.HOTSPOT_TYPES && C.HOTSPOT_TYPES[hs.type];
        const score = info ? info.priority : 0;
        if (score > bestScore) {
          best = hs;
          bestScore = score;
        }
      }
    }
    return best;
  }

  function handleCanvasPointerDown(ev) {
    const C = window.LydiaGame.Constants;
    const AudioFX = window.LydiaGame.Audio;
    const Dialogue = window.LydiaGame.Dialogue;
    const lv = activeLevel();

    AudioFX.unlock();
    if (state.phase !== 'playing' || isGamePausedByModal()) return;
    if (Dialogue.isLocked(state) && !lv.allowPointerDuringDialogue) {
      ev.preventDefault();
      Dialogue.advance(state);
      return;
    }
    if (typeof lv.isInputBlocked === 'function' && lv.isInputBlocked(state)) {
      return;
    }

    const pt = clientToLogical(ev.clientX, ev.clientY);
    if (typeof lv.onPointerDown === 'function') {
      const handled = lv.onPointerDown(getPlotContext(), pt, ev);
      if (handled) {
        syncSquadBar();
        return;
      }
    }
    const pad = ev.pointerType === 'touch' || ev.pointerType === 'pen' ? 16 : 6;
    const hs = findHotspotAt(pt.x, pt.y, pad);
    const room = lv.rooms[state.currentRoom];

    if (hs) {
      state.lydia.pendingAction = hs;
      state.lydia.targetX = hs.walkTargetX;
      const rippleX = hs.fullHeight
        ? Math.max(hs.rect.x + 24, Math.min(hs.rect.x + hs.rect.w - 24, pt.x))
        : hs.rect.x + hs.rect.w / 2;
      const rippleY = hs.fullHeight
        ? Math.max(460, Math.min(C.WALK_Y + 26, pt.y))
        : Math.min(C.WALK_Y + 6, hs.rect.y + hs.rect.h - 10);
      state.tapRipple = {
        x: rippleX,
        y: rippleY,
        life: 0.48,
        maxLife: 0.48,
        isHotspot: true
      };
      if (Math.abs(state.lydia.x - hs.walkTargetX) <= 12) {
        executeHotspotAction(hs);
      }
      return;
    }

    state.lydia.pendingAction = null;
    const clampedX = Math.max(room.walkBounds.minX, Math.min(room.walkBounds.maxX, pt.x));
    state.lydia.targetX = clampedX;
    state.tapRipple = { x: clampedX, y: C.WALK_Y + 4, life: 0.42, maxLife: 0.42, isHotspot: false };
  }

  function handleCanvasPointerMove(ev) {
    const Dialogue = window.LydiaGame.Dialogue;
    const isTouch = ev.pointerType === 'touch';
    let pt = null;
    if (!isTouch) {
      pt = clientToLogical(ev.clientX, ev.clientY);
      state.pointer = { x: pt.x, y: pt.y, active: true };
    }
    const lv = activeLevel();
    const locked = Dialogue && Dialogue.isLocked(state);
    if (state.phase !== 'playing' || isGamePausedByModal() || (locked && !(lv && lv.allowPointerDuringDialogue))) {
      state.hoveredHotspotId = null;
      return;
    }
    if (!isTouch && pt) {
      if (lv && typeof lv.onPointerMove === 'function') {
        lv.onPointerMove(getPlotContext(), pt, ev);
      }
      if (!locked) {
        const hs = findHotspotAt(pt.x, pt.y, 6);
        state.hoveredHotspotId = hs ? hs.id : null;
      } else {
        state.hoveredHotspotId = null;
      }
    }
  }

  function updateParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind !== 'puff') p.vy += 170 * dt;
    }
  }

  function updateCharacterDynamics(dt) {
    const C = window.LydiaGame.Constants;
    const AudioFX = window.LydiaGame.Audio;
    if (!state) return;

    if (!state.speech) state.speech = createSpeechState();
    const sp = state.speech;
    const d = state.dialogue;
    const voiceActive = typeof AudioFX.isVoiceActive === 'function' ? AudioFX.isVoiceActive() : false;
    const dialogueSpeaking = Boolean(d && d.blocking && (d.waitingForVoice || d.shownChars < d.fullText.length || voiceActive));
    const passiveVoiceSpeaking = Boolean(d && !d.blocking && voiceActive && d.speaker);
    const isTalking = dialogueSpeaking || passiveVoiceSpeaking;

    if (isTalking) {
      sp.speaker = d.speaker || C.DEFAULT_SPEAKER;
      sp.talking = true;
      sp.phase += dt;
      const lvl = typeof AudioFX.getVoiceLevel === 'function' ? AudioFX.getVoiceLevel() : -1;
      let targetMouth = 0;
      if (lvl > 0 || (lvl === 0 && voiceActive && !AudioFX.isMuted())) {
        targetMouth = lvl > 0.02 ? Math.min(1, Math.max(0.05, lvl)) : lvl;
      } else {
        const p = sp.phase;
        const syl = Math.max(0, Math.sin(p * 15.5) * 0.55 + Math.sin(p * 23.0 + 1.1) * 0.3 + 0.25);
        const breathPause = Math.sin(p * 3.1) > -0.68 ? 1 : 0.08;
        targetMouth = Math.min(1, syl * breathPause);
      }
      sp.mouthOpen += (targetMouth - sp.mouthOpen) * Math.min(1, dt * 22);
      const targetEnergy = Math.min(1, 0.38 + targetMouth * 0.8);
      sp.energy += (targetEnergy - sp.energy) * Math.min(1, dt * 10);
    } else {
      sp.talking = false;
      sp.mouthOpen *= Math.max(0, 1 - dt * 16);
      sp.energy *= Math.max(0, 1 - dt * 10);
      if (sp.mouthOpen < 0.01) sp.mouthOpen = 0;
      if (sp.energy < 0.01) sp.energy = 0;
    }

    if (state.lydia) {
      if (!state.lydia.motion) state.lydia.motion = createMotionState(state.lydia.x);
      const m = state.lydia.motion;
      const rawVx = (state.lydia.x - m.prevX) / Math.max(dt, 0.004);
      m.prevX = state.lydia.x;
      const clampedVx = Math.max(-420, Math.min(420, rawVx));
      m.vx += (clampedVx - m.vx) * Math.min(1, dt * 14);
      m.speedNorm = Math.min(1, Math.abs(m.vx) / C.WALK_SPEED);

      const dirSign = state.lydia.faceDir >= 0 ? 1 : -1;
      const localVx = m.vx * dirSign;

      const targetLean = state.lydia.animState === 'walk'
        ? Math.sign(m.vx || dirSign) * dirSign * m.speedNorm * 0.075
        : 0;
      m.lean += (targetLean - m.lean) * Math.min(1, dt * 10);

      const hair = stepSpring(m.hairLag, m.hairVel, -localVx * 0.015, 140, 14, 9, dt);
      m.hairLag = hair[0];
      m.hairVel = hair[1];

      const skirt = stepSpring(m.skirtSway, m.skirtVel, -localVx * 0.024, 110, 12, 10, dt);
      m.skirtSway = skirt[0];
      m.skirtVel = skirt[1];
    }
  }

  function update(dt) {
    const C = window.LydiaGame.Constants;
    const AudioFX = window.LydiaGame.Audio;
    const BGM = window.LydiaGame.BGM;
    const Dialogue = window.LydiaGame.Dialogue;
    const lv = activeLevel();
    const plotCtx = getPlotContext();

    elapsedTime += dt;
    if (BGM && typeof BGM.update === 'function') {
      BGM.update(dt, Boolean(AudioFX && AudioFX.isVoiceActive && AudioFX.isVoiceActive()));
    }
    if (AudioFX && typeof AudioFX.isVoiceLoading === 'function' && AudioFX.isVoiceLoading()) {
      voiceLoadingTime += dt;
    } else {
      voiceLoadingTime = 0;
    }
    if (dom.dialogueLoading) {
      dom.dialogueLoading.classList.toggle('is-hidden', voiceLoadingTime <= 0.18);
    }
    if (isGamePausedByModal()) {
      return;
    }
    if (state.hintTimer > 0) {
      state.hintTimer = Math.max(0, state.hintTimer - dt);
      if (state.hintTimer === 0) syncHud();
    }
    if (state.tapRipple) {
      state.tapRipple.life -= dt;
      if (state.tapRipple.life <= 0) state.tapRipple = null;
    }
    updateParticles(dt);
    Dialogue.update(state, dt);

    if (state.transition.active) {
      const tr = state.transition;
      tr.alpha += tr.dir * dt * 3.1;
      if (tr.dir > 0 && tr.alpha >= 1) {
        tr.alpha = 1;
        state.currentRoom = tr.targetRoom;
        state.visitedRooms[resolveRoomMapId(lv, tr.targetRoom)] = true;
        state.lydia.x = tr.targetSpawnX;
        state.lydia.targetX = tr.targetSpawnX;
        state.lydia.faceDir = tr.targetFaceDir;
        state.lydia.animState = 'idle';
        state.lydia.pendingAction = null;
        if (window.LydiaGame.Skeleton) {
          window.LydiaGame.Skeleton.resetPoseStore(state);
        }
        state.stats.roomChanges += 1;
        if (typeof lv.onEnterRoom === 'function') {
          lv.onEnterRoom(plotCtx, tr.targetRoom, 'midpoint');
        }
        syncHud();
        tr.dir = -1;
      } else if (tr.dir < 0 && tr.alpha <= 0) {
        tr.alpha = 0;
        tr.active = false;
        state.phase = 'playing';
        if (typeof lv.onEnterRoom === 'function') {
          lv.onEnterRoom(plotCtx, state.currentRoom, 'ready');
        }
      }
    } else if (typeof lv.onUpdate === 'function' && lv.onUpdate(plotCtx, dt) === true) {
      // Handled exclusively by level-specific update (ending choreography, etc.)
    } else if (state.phase === 'playing') {
      if (state.lydia.animState === 'pickup') {
        state.lydia.animTimer -= dt;
        if (state.lydia.animTimer <= 0) state.lydia.animState = 'idle';
      }

      const busy =
        state.lydia.animState === 'pickup' ||
        (typeof lv.isInputBlocked === 'function' && lv.isInputBlocked(state));

      if (!Dialogue.isLocked(state) && !busy) {
        const room = lv.rooms[state.currentRoom];
        const arrived = stepWalkTowards(state.lydia, state.lydia.targetX, {
          speed: C.WALK_SPEED,
          surface: room ? room.surface : 'wood',
          phaseRate: 11.5,
          stepInterval: 0.27,
          threshold: 5
        }, dt);
        if (!arrived) {
          state.lydia.animState = 'walk';
        } else {
          if (state.lydia.animState === 'walk') state.lydia.animState = 'idle';
          if (state.lydia.pendingAction) {
            executeHotspotAction(state.lydia.pendingAction);
          }
        }
      }

      if (typeof lv.onPostMove === 'function') {
        lv.onPostMove(plotCtx);
      }
    }

    updateCharacterDynamics(dt);
  }

  function loop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
    lastTimestamp = timestamp;
    update(dt);
    if (ctx) {
      window.LydiaGame.StageRenderer.render(ctx, activeLevel(), state, elapsedTime);
    }
    if (isSkinModalOpen()) {
      drawSkinPreviews(elapsedTime);
    }
    rafId = window.requestAnimationFrame(loop);
  }

  function handleMuteToggle() {
    const AudioFX = window.LydiaGame.Audio;
    const Dialogue = window.LydiaGame.Dialogue;
    const nowMuted = AudioFX.toggleMute();
    if (nowMuted) {
      Dialogue.onMuted(state);
    }
    syncHud();
  }

  function bindEvents() {
    const AudioFX = window.LydiaGame.Audio;
    const Dialogue = window.LydiaGame.Dialogue;
    window.addEventListener('resize', resizeCanvas);
    if (canvas) {
      canvas.addEventListener('pointerdown', handleCanvasPointerDown);
      canvas.addEventListener('pointermove', handleCanvasPointerMove);
      canvas.addEventListener('pointerleave', function () {
        state.hoveredHotspotId = null;
        if (state.pointer) state.pointer.active = false;
        const lv = state ? activeLevel() : null;
        if (lv && typeof lv.onPointerMove === 'function') {
          lv.onPointerMove(getPlotContext(), { x: -1, y: -1 }, null);
        }
      });
    }
    if (dom.dialogueBox) {
      dom.dialogueBox.addEventListener('click', function () {
        AudioFX.unlock();
        if (state.phase === 'playing' && state.dialogue.blocking && !isGamePausedByModal()) Dialogue.advance(state);
      });
    }
    if (dom.levelGrid) {
      dom.levelGrid.addEventListener('click', function (ev) {
        const btn = ev.target && ev.target.closest ? ev.target.closest('[data-level-id]') : null;
        if (!btn) return;
        const lvId = Number(btn.dataset.levelId);
        if (lvId && levels[lvId]) startLevel(lvId, { showProgress: true });
      });
    }
    if (dom.btnSettings) dom.btnSettings.addEventListener('click', openSettingsModal);
    if (dom.princessBar) {
      dom.princessBar.addEventListener('click', function (ev) {
        const btn = ev.target && ev.target.closest ? ev.target.closest('[data-squad-id]') : null;
        if (!btn) return;
        if (!state || state.phase !== 'playing' || isGamePausedByModal()) return;
        AudioFX.unlock();
        const lv = state ? activeLevel() : null;
        if (lv && typeof lv.onSelectSquadMember === 'function') {
          lv.onSelectSquadMember(getPlotContext(), btn.dataset.squadId);
          syncSquadBar();
        }
      });
    }
    if (dom.btnSettingsX) dom.btnSettingsX.addEventListener('click', closeSettingsModal);
    if (dom.btnCloseSettings) dom.btnCloseSettings.addEventListener('click', closeSettingsModal);
    if (dom.overlaySettings) {
      dom.overlaySettings.addEventListener('click', function (ev) {
        if (ev.target === dom.overlaySettings) closeSettingsModal();
      });
    }
    if (dom.btnSettingsLevels) {
      dom.btnSettingsLevels.addEventListener('click', function () {
        closeSettingsModal();
        showLevelSelect();
      });
    }
    if (dom.btnSettingsSkin) {
      dom.btnSettingsSkin.addEventListener('click', function () {
        closeSettingsModal();
        openSkinModal();
      });
    }
    if (dom.btnSettingsAudio) dom.btnSettingsAudio.addEventListener('click', handleMuteToggle);
    if (dom.btnSettingsBgm) {
      dom.btnSettingsBgm.addEventListener('click', function () {
        const AudioFX = window.LydiaGame.Audio;
        const BGM = window.LydiaGame.BGM;
        if (AudioFX) AudioFX.unlock();
        if (BGM) BGM.toggle();
        syncHud();
      });
    }
    if (dom.btnSettingsRefresh) dom.btnSettingsRefresh.addEventListener('click', forceRefreshApp);
    if (dom.btnStartRefresh) dom.btnStartRefresh.addEventListener('click', forceRefreshApp);
    if (dom.btnSettingsRestart) {
      dom.btnSettingsRestart.addEventListener('click', function () {
        closeSettingsModal();
        resetLevel();
      });
    }
    if (dom.btnStartX) dom.btnStartX.addEventListener('click', closeLevelSelect);
    if (dom.btnResumeLevel) dom.btnResumeLevel.addEventListener('click', closeLevelSelect);
    if (dom.overlayStart) {
      dom.overlayStart.addEventListener('click', function (ev) {
        if (ev.target === dom.overlayStart && levelSelectCanResume) closeLevelSelect();
      });
    }
    if (dom.btnStartSkin) dom.btnStartSkin.addEventListener('click', openSkinModal);
    if (dom.btnCloseSkin) dom.btnCloseSkin.addEventListener('click', closeSkinModal);
    if (dom.overlaySkin) {
      dom.overlaySkin.addEventListener('click', function (ev) {
        if (ev.target === dom.overlaySkin) closeSkinModal();
      });
    }
    if (dom.skinGrid) {
      dom.skinGrid.addEventListener('click', function (ev) {
        const btn = ev.target && ev.target.closest ? ev.target.closest('[data-skin-id]') : null;
        if (!btn) return;
        setSkin(btn.dataset.skinId, { playSound: true });
      });
    }
    if (dom.btnNextLevel) {
      dom.btnNextLevel.addEventListener('click', function () {
        const raw = dom.btnNextLevel.dataset.nextLevel;
        const nextId = raw ? Number(raw) : 0;
        if (nextId && levels[nextId]) {
          startLevel(nextId, { showProgress: true });
        } else {
          if (dom.overlayComplete) dom.overlayComplete.classList.add('is-hidden');
          levelSelectCanResume = false;
          syncLevelSelectCloseUi();
          if (dom.overlayStart) dom.overlayStart.classList.remove('is-hidden');
          syncHud();
        }
      });
    }

    window.addEventListener('keydown', function (ev) {
      if (ev.code === 'Escape') {
        if (isSkinModalOpen()) {
          ev.preventDefault();
          closeSkinModal();
        } else if (isLevelSelectOpen() && levelSelectCanResume) {
          ev.preventDefault();
          closeLevelSelect();
        } else if (isSettingsModalOpen()) {
          ev.preventDefault();
          closeSettingsModal();
        }
        return;
      }
      if (ev.key === 'm' || ev.key === 'M') {
        handleMuteToggle();
        return;
      }
      if (isSkinModalOpen() || isLevelSelectOpen() || isSettingsModalOpen()) return;
      if (state.phase === 'playing' && /^[1-9]$/.test(ev.key)) {
        const lv = activeLevel();
        const members = lv && typeof lv.getSquadMembers === 'function' ? lv.getSquadMembers(state) : [];
        const idx = Number(ev.key) - 1;
        if (members[idx] && typeof lv.onSelectSquadMember === 'function') {
          lv.onSelectSquadMember(getPlotContext(), members[idx].id);
          syncSquadBar();
          return;
        }
      }
      if (ev.code === 'Enter' && state.phase === 'playing' && state.dialogue.blocking) {
        ev.preventDefault();
        Dialogue.advance(state);
      }
    });
  }

  function init(config) {
    try {
      if (window.location && window.location.search && window.location.search.indexOf('_r=') !== -1 && window.history && typeof window.history.replaceState === 'function') {
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('_r');
        window.history.replaceState(null, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
      }
    } catch (e) {}
    cacheDom();
    if (!canvas || !ctx) return;
    const cfg = config || {};
    skins = Array.isArray(cfg.skins) ? cfg.skins.slice() : [];
    renderSkinPreviewFn = typeof cfg.renderSkinPreview === 'function' ? cfg.renderSkinPreview : null;
    renderSkinAvatarFn = typeof cfg.renderSkinAvatar === 'function' ? cfg.renderSkinAvatar : null;
    activeSkin = loadSavedSkin(cfg.defaultSkin);
    if (cfg.welcomeText) welcomeText = cfg.welcomeText;
    window.LydiaGame.Dialogue.configure({
      dom: {
        box: dom.dialogueBox,
        speaker: dom.dialogueSpeaker,
        text: dom.dialogueText
      },
      speakers: cfg.speakers || {},
      defaultSpeaker: (window.LydiaGame.Constants && window.LydiaGame.Constants.DEFAULT_SPEAKER) || 'lydia'
    });
    renderLevelCards();
    renderSkinCards();
    state = createStateForLevel(levelOrder[0] || 1);
    resizeCanvas();
    syncHud();
    window.LydiaGame.Dialogue.syncDom(state);
    bindEvents();
    window.setTimeout(function () {
      const AudioFX = window.LydiaGame.Audio;
      if (!AudioFX || typeof AudioFX.prefetchVoicesInBackground !== 'function') return;
      let openingIds = [];
      for (let i = 0; i < levelOrder.length; i++) {
        const lv = levels[levelOrder[i]];
        if (lv && typeof lv.getInitialVoiceIds === 'function') {
          openingIds = openingIds.concat(lv.getInitialVoiceIds(null).slice(0, 2));
        }
      }
      if (openingIds.length > 0) {
        AudioFX.prefetchVoicesInBackground(openingIds);
      }
    }, 450);
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(loop);
  }

  window.LydiaGame.Engine = {
    registerLevel: registerLevel,
    getLevel: getLevel,
    createStateForLevel: createStateForLevel,
    createEndingState: createEndingState,
    stepWalkTowards: stepWalkTowards,
    init: init,
    startLevel: startLevel,
    resetLevel: resetLevel,
    showLevelSelect: showLevelSelect,
    closeLevelSelect: closeLevelSelect,
    getSkin: function () { return activeSkin; },
    setSkin: setSkin,
    openSkinModal: openSkinModal,
    closeSkinModal: closeSkinModal,
    openSettingsModal: openSettingsModal,
    closeSettingsModal: closeSettingsModal,
    forceRefresh: forceRefreshApp,
    buildForceRefreshUrl: buildForceRefreshUrl,
    finishLevel: finishLevel,
    getState: function () { return state; }
  };
})();
