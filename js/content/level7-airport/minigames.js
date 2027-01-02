(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  let activeGame = null;
  let rafId = null;
  let lastTs = 0;

  function isShellRotatedCW() {
    const shell = document.querySelector('.game-shell');
    if (!shell || !window.getComputedStyle) return false;
    const tf = window.getComputedStyle(shell).transform;
    if (!tf || tf === 'none') return false;
    const m = tf.match(/^matrix\(([^)]+)\)$/);
    if (!m) return false;
    const vals = m[1].split(',').map(Number);
    return vals.length >= 2 && Math.abs(vals[0]) < 0.15 && vals[1] > 0.85;
  }

  function clientToCanvas(canvas, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    if (isShellRotatedCW()) {
      return {
        x: ((clientY - rect.top) / rect.height) * canvas.width,
        y: ((rect.right - clientX) / rect.width) * canvas.height
      };
    }
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height
    };
  }

  function getDom() {
    return {
      overlay: document.getElementById('overlay-minigame'),
      btnReplay: document.getElementById('btn-minigame-replay'),
      btnClose: document.getElementById('btn-minigame-close'),
      canvas: document.getElementById('minigame-canvas'),
      btnCharge: document.getElementById('btn-minigame-charge')
    };
  }

  function playPromptVoice(audio, voiceId, stateObj, opts) {
    if (!voiceId) return false;
    const o = opts || {};
    const interrupt = o.interrupt !== false;
    const A = audio || window.LydiaGame.Audio;
    if (!A || typeof A.playVoice !== 'function') {
      if (stateObj) stateObj.lastVoiceId = voiceId;
      return false;
    }

    if (stateObj && !interrupt && stateObj.voicePlaying) {
      stateObj.queuedVoiceId = voiceId;
      return true;
    }

    if (stateObj) {
      stateObj.lastVoiceId = voiceId;
      stateObj.queuedVoiceId = null;
      stateObj.voicePlaying = true;
      stateObj.voiceGen = (stateObj.voiceGen || 0) + 1;
    }
    const myGen = stateObj ? stateObj.voiceGen : 0;

    const started = A.playVoice(voiceId, function () {
      if (!stateObj || stateObj.voiceGen !== myGen) return;
      stateObj.voicePlaying = false;
      if (!activeGame || activeGame.state !== stateObj || stateObj.closed) {
        stateObj.queuedVoiceId = null;
        return;
      }
      if (stateObj.queuedVoiceId) {
        const nextId = stateObj.queuedVoiceId;
        stateObj.queuedVoiceId = null;
        playPromptVoice(audio, nextId, stateObj, { interrupt: true });
      }
    });
    if (!started && stateObj) {
      stateObj.voicePlaying = false;
    }
    return started;
  }

  function spawnConfetti(list, cx, cy, count, colors) {
    const palette = colors || ['#ffe382', '#ff9ec4', '#6fe0f2', '#a8f0a5', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 80 + Math.random() * 155;
      list.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 45,
        size: 4 + Math.random() * 5,
        color: palette[i % palette.length],
        life: 0.72 + Math.random() * 0.5,
        maxLife: 1.22
      });
    }
  }

  function stepParticles(list, dt) {
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.life -= dt;
      if (p.life <= 0) {
        list.splice(i, 1);
        continue;
      }
      p.vy += 240 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  function drawParticles(ctx, list) {
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;
    ctx.save();
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      const a = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.globalAlpha = a;
      if (P && typeof P.drawFourPointStar === 'function') {
        P.drawFourPointStar(ctx, p.x, p.y, p.size * a + 2.2, p.color);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * a + 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function close(stopAudio) {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    const prevAudio = activeGame && activeGame.state && activeGame.state.audio;
    if (activeGame && activeGame.state) {
      activeGame.state.closed = true;
      activeGame.state.queuedVoiceId = null;
      activeGame.state.voicePlaying = false;
      activeGame.state.voiceGen = (activeGame.state.voiceGen || 0) + 1;
    }
    const dom = getDom();
    if (activeGame && typeof activeGame.teardown === 'function') {
      activeGame.teardown();
    }
    activeGame = null;
    if (stopAudio) {
      const A = prevAudio || window.LydiaGame.Audio;
      if (A && typeof A.stopVoice === 'function') A.stopVoice();
    }
    if (dom.overlay) {
      dom.overlay.classList.add('is-hidden');
      dom.overlay.dataset.game = '';
    }
    if (dom.btnCharge) {
      dom.btnCharge.classList.add('is-hidden');
      dom.btnCharge.classList.remove('is-charging');
    }
  }

  function isOpen() {
    const dom = getDom();
    return Boolean(dom.overlay && !dom.overlay.classList.contains('is-hidden'));
  }

  function startLoop() {
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    lastTs = performance.now();
    function tick(now) {
      if (!activeGame) {
        rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      activeGame.time += dt;
      activeGame.update(dt);
      if (!activeGame) {
        rafId = null;
        return;
      }
      activeGame.render();
      rafId = window.requestAnimationFrame(tick);
    }
    rafId = window.requestAnimationFrame(tick);
  }

  /* -------------------------------------------------------------------------
   * ICON ARTWORK HELPERS (ZERO TEXT ON CANVAS — 100% STORYBOOK VISUALS!)
   * ----------------------------------------------------------------------- */
  function drawAirplaneSticker(ctx, cx, cy, scale, alpha, ink) {
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    if (alpha != null) ctx.globalAlpha = alpha;

    // Bright sunny-blue circular sticker backing with crisp white border
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const skyGrad = ctx.createLinearGradient(0, -38, 0, 38);
    skyGrad.addColorStop(0, '#58b8f2');
    skyGrad.addColorStop(1, '#bce7ff');
    ctx.fillStyle = skyGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 37, 0, Math.PI * 2);
    ctx.fill();

    // Soft white cloud puff
    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.beginPath();
    ctx.arc(-16, 17, 9, 0, Math.PI * 2);
    ctx.arc(-4, 15, 11, 0, Math.PI * 2);
    ctx.arc(10, 18, 8, 0, Math.PI * 2);
    ctx.fill();

    // Cute tilted storybook jet airplane
    ctx.save();
    ctx.rotate(-0.34);
    // Wings
    ctx.fillStyle = '#ff8a6b';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.0;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -3);
    ctx.lineTo(-14, -22);
    ctx.lineTo(1, -20);
    ctx.lineTo(9, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-4, 3);
    ctx.lineTo(-14, 22);
    ctx.lineTo(1, 20);
    ctx.lineTo(9, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tail fin
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.moveTo(-19, -3);
    ctx.lineTo(-27, -14);
    ctx.lineTo(-14, -12);
    ctx.lineTo(-12, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fuselage
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.ellipse(0, 0, 25, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cockpit window + stripe
    ctx.fillStyle = '#2d5c8c';
    ctx.beginPath();
    ctx.ellipse(15, -2, 5.5, 3.2, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff8a6b';
    ctx.fillRect(-15, 1, 24, 3);
    ctx.restore();

    ctx.restore();
  }

  function drawPandaSticker(ctx, cx, cy, scale, alpha, ink) {
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    if (alpha != null) ctx.globalAlpha = alpha;

    // Warm cream sticker backing with soft mint-green inner badge
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#c8f2d4';
    ctx.beginPath();
    ctx.arc(0, 0, 37, 0, Math.PI * 2);
    ctx.fill();

    // Cute bamboo leaf behind panda
    ctx.fillStyle = '#5bb86b';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(24, -18, 9, 4.2, -0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Round black panda ears
    ctx.fillStyle = '#2c272e';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(-18, -17, 9.5, 0, Math.PI * 2);
    ctx.arc(18, -17, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Chubby white panda head
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.ellipse(0, 3, 25, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Classic dark eye patches
    ctx.fillStyle = '#2c272e';
    ctx.beginPath();
    ctx.ellipse(-9.5, 1, 7.2, 8.8, -0.25, 0, Math.PI * 2);
    ctx.ellipse(9.5, 1, 7.2, 8.8, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Sparkling eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-8.5, -0.5, 2.7, 0, Math.PI * 2);
    ctx.arc(8.5, -0.5, 2.7, 0, Math.PI * 2);
    ctx.fill();

    // Rosy pink cheeks
    ctx.fillStyle = 'rgba(255, 140, 170, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-15.5, 9.5, 5.2, 3.2, 0, 0, Math.PI * 2);
    ctx.ellipse(15.5, 9.5, 5.2, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tiny button nose & happy smile
    ctx.fillStyle = '#2c272e';
    ctx.beginPath();
    ctx.ellipse(0, 7.5, 3.6, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-3.4, 11.5, 3.4, 0.1, Math.PI - 0.15);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(3.4, 11.5, 3.4, 0.15, Math.PI - 0.1);
    ctx.stroke();

    ctx.restore();
  }

  function drawBackpackItem(ctx, cx, cy, scale, xrayMode, ink) {
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale || 1, scale || 1);

    const bodyFill = xrayMode ? 'rgba(255, 168, 66, 0.85)' : '#f2849e';
    const pocketFill = xrayMode ? 'rgba(255, 224, 120, 0.85)' : '#fff4e6';
    const stroke = xrayMode ? '#fff2b0' : ink;

    // Top handle loop
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -24, 9, Math.PI, 0);
    ctx.stroke();

    // Main rounded backpack body
    P.fillStrokeRounded(ctx, -24, -22, 48, 52, 16, bodyFill, stroke, 2.4);
    // Top flap highlight
    if (!xrayMode) {
      ctx.fillStyle = 'rgba(255, 232, 240, 0.35)';
      ctx.beginPath();
      ctx.ellipse(-6, -12, 13, 6, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Front pocket
    P.fillStrokeRounded(ctx, -16, 4, 32, 19, 7, pocketFill, stroke, 2.0);
    // Cute golden button / heart inside X-ray
    ctx.fillStyle = xrayMode ? '#7cf7ff' : '#ffd54f';
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 13, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawWaterBottleItem(ctx, cx, cy, scale, xrayMode, ink) {
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale || 1, scale || 1);

    const bodyFill = xrayMode ? 'rgba(84, 235, 255, 0.85)' : '#5ec3f2';
    const capFill = xrayMode ? 'rgba(182, 250, 255, 0.9)' : '#2f78b8';
    const stroke = xrayMode ? '#d8fbff' : ink;

    // Flip-top straw spout
    P.fillStrokeRounded(ctx, -5, -34, 10, 10, 3, xrayMode ? '#fff2b0' : '#ff9eb8', stroke, 1.8);
    // Bottle cap
    P.fillStrokeRounded(ctx, -12, -26, 24, 10, 4, capFill, stroke, 2.1);
    // Bottle cylinder
    P.fillStrokeRounded(ctx, -15, -17, 30, 46, 9, bodyFill, stroke, 2.4);
    // Cute water-wave sheen or star badge
    if (xrayMode) {
      ctx.fillStyle = 'rgba(120, 255, 196, 0.65)';
      ctx.fillRect(-11, -4, 22, 26);
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.fillRect(-10, -12, 6, 34);
      // Tiny golden star decal
      ctx.fillStyle = '#ffe169';
      ctx.beginPath();
      ctx.arc(3, 6, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawCarKeysItem(ctx, cx, cy, scale, xrayMode, ink) {
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale || 1, scale || 1);

    const stroke = xrayMode ? '#d8ff9e' : ink;
    const fobFill = xrayMode ? 'rgba(134, 252, 134, 0.85)' : '#4c5b75';
    const goldFill = xrayMode ? 'rgba(255, 240, 120, 0.92)' : '#ffd449';

    // Keyring loop
    ctx.strokeStyle = xrayMode ? '#baffb0' : '#cfd9e3';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(0, -17, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -17, 12, 0, Math.PI * 2);
    ctx.stroke();

    // Car remote fob (left angled)
    ctx.save();
    ctx.translate(-9, 6);
    ctx.rotate(0.24);
    P.fillStrokeRounded(ctx, -11, -16, 22, 32, 7, fobFill, stroke, 2.2);
    ctx.fillStyle = xrayMode ? '#7cf7ff' : '#8fd4ff';
    ctx.beginPath();
    ctx.arc(0, -5, 4.2, 0, Math.PI * 2);
    ctx.arc(0, 6, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Golden metal key (right angled)
    ctx.save();
    ctx.translate(12, 8);
    ctx.rotate(-0.34);
    ctx.fillStyle = goldFill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, -13, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = xrayMode ? '#0e2842' : '#fffdf8';
    ctx.beginPath();
    ctx.arc(0, -13, 3.2, 0, Math.PI * 2);
    ctx.fill();
    P.fillStrokeRounded(ctx, -3.5, -5, 7, 25, 2.5, goldFill, stroke, 2.0);
    // Key teeth
    ctx.fillStyle = goldFill;
    ctx.fillRect(3.5, 8, 5, 4);
    ctx.fillRect(3.5, 14, 6.5, 4);
    ctx.strokeRect(3.5, 8, 5, 4);
    ctx.strokeRect(3.5, 14, 6.5, 4);
    ctx.restore();

    ctx.restore();
  }

  function drawGreenCheckBadge(ctx, cx, cy, r, ink) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#4ad67a';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.42, 0.04 * r);
    ctx.lineTo(-r * 0.10, r * 0.36);
    ctx.lineTo(r * 0.45, -r * 0.32);
    ctx.stroke();
    ctx.restore();
  }

  /* =========================================================================
   * MINIGAME 1: LUGGAGE TAG STICKERS (Tap OR Drag Airplane & Panda Stickers!)
   * ZERO canvas text — 100% pure voice guidance + huge auto-snap radius!
   * ======================================================================= */
  function openLuggageTagMinigame(opts) {
    close(false);
    const o = opts || {};
    const dom = getDom();
    if (!dom.overlay || !dom.canvas) return;
    const ctx = dom.canvas.getContext('2d');
    const INK = (window.LydiaGame.Constants && window.LydiaGame.Constants.INK) || '#3b2e35';
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;

    const stickers = [
      {
        id: 'airplane',
        homeX: 100,
        homeY: 132,
        x: 100,
        y: 132,
        targetX: 312,
        targetY: 164,
        placed: false,
        flying: false,
        flyT: 0,
        startX: 100,
        startY: 132
      },
      {
        id: 'panda',
        homeX: 100,
        homeY: 256,
        x: 100,
        y: 256,
        targetX: 414,
        targetY: 234,
        placed: false,
        flying: false,
        flyT: 0,
        startX: 100,
        startY: 256
      }
    ];

    const stateObj = {
      type: 'luggageTag',
      time: 0,
      stickers: stickers,
      dragIdx: -1,
      pointerId: null,
      downX: 0,
      downY: 0,
      dragOffX: 0,
      dragOffY: 0,
      placedCount: 0,
      completed: false,
      completeTimer: 0,
      suitcaseSlideX: 0,
      particles: [],
      lastVoiceId: null,
      queuedVoiceId: null,
      voicePlaying: false,
      voiceGen: 0,
      closed: false,
      audio: o.audio || null,
      onComplete: o.onComplete || null
    };

    dom.overlay.dataset.game = 'luggageTag';
    dom.overlay.classList.remove('is-hidden');
    if (dom.btnCharge) dom.btnCharge.classList.add('is-hidden');

    playPromptVoice(stateObj.audio, 'l7MgTagStart', stateObj, { interrupt: true });

    function finalizeStickerPlacement(idx) {
      const st = stickers[idx];
      if (!st || st.placed) return;
      st.placed = true;
      st.flying = false;
      st.x = st.targetX;
      st.y = st.targetY;
      stateObj.placedCount += 1;

      spawnConfetti(stateObj.particles, st.targetX, st.targetY, 18, ['#ffe382', '#ff9ec4', '#6fe0f2', '#ffffff']);
      if (stateObj.audio) {
        if (typeof stateObj.audio.playSfx === 'function') stateObj.audio.playSfx('gemPlace');
        else if (typeof stateObj.audio.playPickup === 'function') stateObj.audio.playPickup();
      }

      if (stateObj.placedCount === 1) {
        playPromptVoice(stateObj.audio, 'l7MgTagOne', stateObj, { interrupt: false });
      } else if (stateObj.placedCount >= stickers.length && !stateObj.completed) {
        stateObj.completed = true;
        stateObj.completeTimer = 0;
        spawnConfetti(stateObj.particles, 365, 195, 30, ['#ffe382', '#ff9ec4', '#6fe0f2', '#a8f0a5', '#ffffff']);
        playPromptVoice(stateObj.audio, 'l7MgTagWin', stateObj, { interrupt: true });
      }
    }

    function launchFlyToSlot(idx) {
      const st = stickers[idx];
      if (!st || st.placed || st.flying) return;
      st.flying = true;
      st.flyT = 0;
      st.startX = st.x;
      st.startY = st.y;
    }

    function onPointerDown(ev) {
      if (stateObj.completed) return;
      ev.preventDefault();
      const pt = clientToCanvas(dom.canvas, ev.clientX, ev.clientY);
      // Generous kid-friendly hit radius (58px) on unplaced stickers
      for (let i = 0; i < stickers.length; i++) {
        const st = stickers[i];
        if (st.placed || st.flying) continue;
        if (Math.hypot(pt.x - st.x, pt.y - st.y) <= 58) {
          stateObj.dragIdx = i;
          stateObj.pointerId = ev.pointerId;
          stateObj.downX = pt.x;
          stateObj.downY = pt.y;
          stateObj.dragOffX = st.x - pt.x;
          stateObj.dragOffY = st.y - pt.y;
          if (dom.canvas.setPointerCapture) {
            try { dom.canvas.setPointerCapture(ev.pointerId); } catch (_) {}
          }
          return;
        }
      }
    }

    function onPointerMove(ev) {
      if (stateObj.dragIdx < 0 || stateObj.completed) return;
      if (stateObj.pointerId !== null && ev.pointerId !== stateObj.pointerId) return;
      ev.preventDefault();
      const pt = clientToCanvas(dom.canvas, ev.clientX, ev.clientY);
      const st = stickers[stateObj.dragIdx];
      st.x = Math.max(46, Math.min(dom.canvas.width - 46, pt.x + stateObj.dragOffX));
      st.y = Math.max(46, Math.min(dom.canvas.height - 46, pt.y + stateObj.dragOffY));
    }

    function onPointerUp(ev) {
      if (stateObj.dragIdx < 0) return;
      if (stateObj.pointerId !== null && ev.pointerId !== stateObj.pointerId) return;
      const idx = stateObj.dragIdx;
      const st = stickers[idx];
      stateObj.dragIdx = -1;
      stateObj.pointerId = null;

      const pt = clientToCanvas(dom.canvas, ev.clientX, ev.clientY);
      const moveDist = Math.hypot(pt.x - stateObj.downX, pt.y - stateObj.downY);
      const distToTarget = Math.hypot(st.x - st.targetX, st.y - st.targetY);
      const onSuitcase = st.x >= 205 && st.x <= 515 && st.y >= 65 && st.y <= 335;

      // Tap OR release within huge auto-snap radius (140px) OR anywhere over suitcase!
      if (moveDist < 20 || distToTarget <= 140 || onSuitcase) {
        launchFlyToSlot(idx);
      } else {
        // Gentle snap back home
        st.x = st.homeX;
        st.y = st.homeY;
      }
    }

    function onReplayClick() {
      playPromptVoice(stateObj.audio, 'l7MgTagStart', stateObj, { interrupt: true });
    }

    function onCloseClick() {
      close(true);
    }

    dom.canvas.addEventListener('pointerdown', onPointerDown);
    dom.canvas.addEventListener('pointermove', onPointerMove);
    dom.canvas.addEventListener('pointerup', onPointerUp);
    dom.canvas.addEventListener('pointercancel', onPointerUp);
    if (dom.btnReplay) dom.btnReplay.addEventListener('click', onReplayClick);
    if (dom.btnClose) dom.btnClose.addEventListener('click', onCloseClick);

    activeGame = {
      type: 'luggageTag',
      state: stateObj,
      time: 0,
      _placeSticker: function (idx) {
        finalizeStickerPlacement(idx);
      },
      update: function (dt) {
        stateObj.time += dt;
        stepParticles(stateObj.particles, dt);

        for (let i = 0; i < stickers.length; i++) {
          const st = stickers[i];
          if (st.flying) {
            st.flyT = Math.min(1, st.flyT + dt / 0.28);
            const e = 1 - Math.pow(1 - st.flyT, 3);
            st.x = st.startX + (st.targetX - st.startX) * e;
            st.y = st.startY + (st.targetY - st.startY) * e - Math.sin(st.flyT * Math.PI) * 34;
            if (st.flyT >= 1) {
              finalizeStickerPlacement(i);
            }
          }
        }

        if (stateObj.completed) {
          stateObj.completeTimer += dt;
          if (stateObj.completeTimer > 0.55) {
            const slideU = Math.min(1, (stateObj.completeTimer - 0.55) / 0.95);
            stateObj.suitcaseSlideX = slideU * slideU * 340;
          }
          const muted = Boolean(stateObj.audio && typeof stateObj.audio.isMuted === 'function' && stateObj.audio.isMuted());
          const voiceBusy = !muted && Boolean(stateObj.voicePlaying);
          if (stateObj.completeTimer >= 1.55 && (!voiceBusy || stateObj.completeTimer >= 10.0)) {
            const cb = stateObj.onComplete;
            close(false);
            if (typeof cb === 'function') cb();
          }
        }
      },
      render: function () {
        const w = dom.canvas.width;
        const h = dom.canvas.height;
        const t = stateObj.time;
        ctx.clearRect(0, 0, w, h);

        // Bright sunny SFO airport counter backdrop
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#c8ecff');
        bg.addColorStop(0.62, '#eef8ff');
        bg.addColorStop(1, '#dce9f2');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Conveyor belt strip across bottom
        ctx.fillStyle = '#4b5563';
        ctx.fillRect(190, 314, w - 190, 54);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(190, 314); ctx.lineTo(w, 314);
        ctx.stroke();

        // Moving belt chevrons when suitcase slides off
        const beltOff = stateObj.completed ? (t * 160) % 44 : 0;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 3;
        for (let bx = 210 + beltOff; bx < w + 30; bx += 44) {
          ctx.beginPath();
          ctx.moveTo(bx - 10, 328);
          ctx.lineTo(bx + 2, 341);
          ctx.lineTo(bx - 10, 354);
          ctx.stroke();
        }

        // Left warm cream sticker tray panel
        P.fillStrokeRounded(ctx, 18, 22, 164, h - 44, 22, '#fff9ee', INK, 2.4);
        ctx.fillStyle = 'rgba(242, 184, 75, 0.16)';
        P.roundedRect(ctx, 28, 32, 144, h - 64, 16);
        ctx.fill();

        // Suitcase group (slides smoothly right into vinyl conveyor curtain on completion!)
        const sx = stateObj.suitcaseSlideX;
        ctx.save();
        ctx.translate(sx, 0);

        // Telescoping suitcase handle
        ctx.strokeStyle = INK;
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(324, 90); ctx.lineTo(324, 46); ctx.lineTo(404, 46); ctx.lineTo(404, 90);
        ctx.stroke();
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 4;
        ctx.stroke();
        P.fillStrokeRounded(ctx, 316, 36, 96, 16, 8, '#3b4a62', INK, 2.2);

        // Wheels
        ctx.fillStyle = '#363b45';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.0;
        [268, 460].forEach(function (wx) {
          ctx.beginPath();
          ctx.arc(wx, 318, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });

        // Big cheerful mint-sky hardshell suitcase body
        const sg = ctx.createLinearGradient(232, 86, 496, 312);
        sg.addColorStop(0, '#7bd5f5');
        sg.addColorStop(0.55, '#59b9e6');
        sg.addColorStop(1, '#3e98ca');
        P.fillStrokeRounded(ctx, 232, 86, 264, 226, 30, sg, INK, 3.0);

        // Ribbed hardshell decorative ridges
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
        ctx.lineWidth = 4;
        [128, 168, 208, 248, 282].forEach(function (ry) {
          ctx.beginPath();
          ctx.moveTo(256, ry);
          ctx.lineTo(472, ry);
          ctx.stroke();
        });

        // Corner bumper patches
        ctx.fillStyle = '#2d6c99';
        P.fillStrokeRounded(ctx, 232, 86, 30, 30, 14, '#2d6c99', INK, 2.0);
        P.fillStrokeRounded(ctx, 466, 86, 30, 30, 14, '#2d6c99', INK, 2.0);

        // Glowing dashed target boxes on suitcase front
        const pulse = 0.65 + 0.35 * Math.sin(t * 5.2);
        for (let i = 0; i < stickers.length; i++) {
          const st = stickers[i];
          if (!st.placed) {
            ctx.save();
            // Warm glowing halo
            ctx.fillStyle = 'rgba(255, 244, 168, ' + (0.28 + pulse * 0.24).toFixed(3) + ')';
            ctx.beginPath();
            ctx.arc(st.targetX, st.targetY, 50 + pulse * 3, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#fff5b5';
            ctx.lineWidth = 4;
            ctx.setLineDash([9, 7]);
            ctx.lineDashOffset = -t * 18;
            ctx.beginPath();
            ctx.arc(st.targetX, st.targetY, 45, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);

            // Faint ghost icon hint (zero text!)
            if (st.id === 'airplane') drawAirplaneSticker(ctx, st.targetX, st.targetY, 0.86, 0.28, INK);
            else drawPandaSticker(ctx, st.targetX, st.targetY, 0.86, 0.28, INK);
            ctx.restore();
          } else {
            if (st.id === 'airplane') drawAirplaneSticker(ctx, st.targetX, st.targetY, 0.96, 1, INK);
            else drawPandaSticker(ctx, st.targetX, st.targetY, 0.96, 1, INK);
          }
        }
        ctx.restore(); // end suitcase slide

        // Dark baggage curtain strips on far right edge (suitcase slides behind!)
        ctx.fillStyle = '#252d3b';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.2;
        ctx.fillRect(w - 28, 60, 28, 256);
        ctx.strokeRect(w - 28, 60, 28, 256);
        for (let cy = 72; cy < 304; cy += 36) {
          ctx.strokeStyle = '#3d485c';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(w - 28, cy); ctx.lineTo(w, cy);
          ctx.stroke();
        }

        // Unplaced / flying / dragged stickers drawn ON TOP
        for (let i = 0; i < stickers.length; i++) {
          const st = stickers[i];
          if (st.placed) continue;
          const isDrag = stateObj.dragIdx === i;
          const bob = isDrag || st.flying ? 0 : Math.sin(t * 4.2 + i * 1.6) * 4;
          const sc = isDrag ? 1.12 : 1.0;
          if (!isDrag && !st.flying) {
            // Subtle tap-me pulsing halo
            ctx.fillStyle = 'rgba(255, 224, 102, ' + (0.24 + 0.18 * Math.sin(t * 5 + i)).toFixed(3) + ')';
            ctx.beginPath();
            ctx.arc(st.x, st.y + bob, 52, 0, Math.PI * 2);
            ctx.fill();
          }
          if (st.id === 'airplane') drawAirplaneSticker(ctx, st.x, st.y + bob, sc, 1, INK);
          else drawPandaSticker(ctx, st.x, st.y + bob, sc, 1, INK);
        }

        if (stateObj.completed && stateObj.completeTimer > 0.2) {
          drawGreenCheckBadge(ctx, 365, 190, 36, INK);
        }

        drawParticles(ctx, stateObj.particles);
      },
      teardown: function () {
        dom.canvas.removeEventListener('pointerdown', onPointerDown);
        dom.canvas.removeEventListener('pointermove', onPointerMove);
        dom.canvas.removeEventListener('pointerup', onPointerUp);
        dom.canvas.removeEventListener('pointercancel', onPointerUp);
        if (dom.btnReplay) dom.btnReplay.removeEventListener('click', onReplayClick);
        if (dom.btnClose) dom.btnClose.removeEventListener('click', onCloseClick);
      }
    };

    startLoop();
  }

  /* =========================================================================
   * MINIGAME 2: SECURITY X-RAY TRAY (Tap OR Drag 3 Items -> Colorful X-Ray!)
   * ZERO canvas text — pure voice guidance + rainbow skin Easter egg!
   * ======================================================================= */
  function openSecurityTrayMinigame(opts) {
    close(false);
    const o = opts || {};
    const dom = getDom();
    if (!dom.overlay || !dom.canvas) return;
    const ctx = dom.canvas.getContext('2d');
    const INK = (window.LydiaGame.Constants && window.LydiaGame.Constants.INK) || '#3b2e35';
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;
    const isRainbow = o.skin === 'rainbow';

    const items = [
      { id: 'backpack', homeX: 112, homeY: 82, x: 112, y: 82, targetX: 184, targetY: 256, placed: false, flying: false, flyT: 0, startX: 112, startY: 82 },
      { id: 'bottle', homeX: 280, homeY: 82, x: 280, y: 82, targetX: 280, targetY: 256, placed: false, flying: false, flyT: 0, startX: 280, startY: 82 },
      { id: 'keys', homeX: 448, homeY: 82, x: 448, y: 82, targetX: 376, targetY: 256, placed: false, flying: false, flyT: 0, startX: 448, startY: 82 }
    ];

    const stateObj = {
      type: 'securityTray',
      time: 0,
      items: items,
      dragIdx: -1,
      pointerId: null,
      downX: 0,
      downY: 0,
      dragOffX: 0,
      dragOffY: 0,
      placedCount: 0,
      phase: 'packing', // 'packing' | 'scanning'
      scanTimer: 0,
      scanProgress: 0,
      particles: [],
      lastVoiceId: null,
      queuedVoiceId: null,
      voicePlaying: false,
      voiceGen: 0,
      closed: false,
      skin: o.skin || 'classic',
      audio: o.audio || null,
      onComplete: o.onComplete || null
    };

    dom.overlay.dataset.game = 'securityTray';
    dom.overlay.classList.remove('is-hidden');
    if (dom.btnCharge) dom.btnCharge.classList.add('is-hidden');

    playPromptVoice(stateObj.audio, 'l7MgSecStart', stateObj, { interrupt: true });

    function drawItemById(id, x, y, sc, xray) {
      if (id === 'backpack') drawBackpackItem(ctx, x, y, sc, xray, INK);
      else if (id === 'bottle') drawWaterBottleItem(ctx, x, y, sc, xray, INK);
      else drawCarKeysItem(ctx, x, y, sc, xray, INK);
    }

    function finalizeItemPlacement(idx) {
      const it = items[idx];
      if (!it || it.placed) return;
      it.placed = true;
      it.flying = false;
      it.x = it.targetX;
      it.y = it.targetY;
      stateObj.placedCount += 1;

      spawnConfetti(stateObj.particles, it.targetX, it.targetY, 16, ['#ffe382', '#6fe0f2', '#a8f0a5', '#ffffff']);
      if (stateObj.audio && typeof stateObj.audio.playPickup === 'function') {
        stateObj.audio.playPickup();
      }

      if (stateObj.placedCount < items.length) {
        playPromptVoice(stateObj.audio, 'l7MgSecItem', stateObj, { interrupt: false });
      } else if (stateObj.phase === 'packing') {
        stateObj.phase = 'scanning';
        stateObj.scanTimer = 0;
        stateObj.scanProgress = 0;
        if (stateObj.audio && typeof stateObj.audio.playSfx === 'function') {
          stateObj.audio.playSfx(isRainbow ? 'rainbowBeam' : 'xrayScan');
        }
        // Bonus Rainbow Princess X-Ray Vision Easter Egg!
        playPromptVoice(stateObj.audio, isRainbow ? 'l7RainbowXrayEgg' : 'l7MgSecWin', stateObj, { interrupt: true });
      }
    }

    function launchFlyToTray(idx) {
      const it = items[idx];
      if (!it || it.placed || it.flying) return;
      it.flying = true;
      it.flyT = 0;
      it.startX = it.x;
      it.startY = it.y;
    }

    function onPointerDown(ev) {
      if (stateObj.phase !== 'packing') return;
      ev.preventDefault();
      const pt = clientToCanvas(dom.canvas, ev.clientX, ev.clientY);
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (it.placed || it.flying) continue;
        if (Math.hypot(pt.x - it.x, pt.y - it.y) <= 56) {
          stateObj.dragIdx = i;
          stateObj.pointerId = ev.pointerId;
          stateObj.downX = pt.x;
          stateObj.downY = pt.y;
          stateObj.dragOffX = it.x - pt.x;
          stateObj.dragOffY = it.y - pt.y;
          if (dom.canvas.setPointerCapture) {
            try { dom.canvas.setPointerCapture(ev.pointerId); } catch (_) {}
          }
          return;
        }
      }
    }

    function onPointerMove(ev) {
      if (stateObj.dragIdx < 0 || stateObj.phase !== 'packing') return;
      if (stateObj.pointerId !== null && ev.pointerId !== stateObj.pointerId) return;
      ev.preventDefault();
      const pt = clientToCanvas(dom.canvas, ev.clientX, ev.clientY);
      const it = items[stateObj.dragIdx];
      it.x = Math.max(42, Math.min(dom.canvas.width - 42, pt.x + stateObj.dragOffX));
      it.y = Math.max(42, Math.min(dom.canvas.height - 42, pt.y + stateObj.dragOffY));
    }

    function onPointerUp(ev) {
      if (stateObj.dragIdx < 0) return;
      if (stateObj.pointerId !== null && ev.pointerId !== stateObj.pointerId) return;
      const idx = stateObj.dragIdx;
      const it = items[idx];
      stateObj.dragIdx = -1;
      stateObj.pointerId = null;

      const pt = clientToCanvas(dom.canvas, ev.clientX, ev.clientY);
      const moveDist = Math.hypot(pt.x - stateObj.downX, pt.y - stateObj.downY);
      const inTrayZone = it.x >= 72 && it.x <= 488 && it.y >= 136 && it.y <= 368;

      if (moveDist < 20 || inTrayZone) {
        launchFlyToTray(idx);
      } else {
        it.x = it.homeX;
        it.y = it.homeY;
      }
    }

    function onReplayClick() {
      playPromptVoice(stateObj.audio, 'l7MgSecStart', stateObj, { interrupt: true });
    }

    function onCloseClick() {
      close(true);
    }

    dom.canvas.addEventListener('pointerdown', onPointerDown);
    dom.canvas.addEventListener('pointermove', onPointerMove);
    dom.canvas.addEventListener('pointerup', onPointerUp);
    dom.canvas.addEventListener('pointercancel', onPointerUp);
    if (dom.btnReplay) dom.btnReplay.addEventListener('click', onReplayClick);
    if (dom.btnClose) dom.btnClose.addEventListener('click', onCloseClick);

    activeGame = {
      type: 'securityTray',
      state: stateObj,
      time: 0,
      _placeItem: function (idx) {
        finalizeItemPlacement(idx);
      },
      update: function (dt) {
        stateObj.time += dt;
        stepParticles(stateObj.particles, dt);

        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (it.flying) {
            it.flyT = Math.min(1, it.flyT + dt / 0.28);
            const e = 1 - Math.pow(1 - it.flyT, 3);
            it.x = it.startX + (it.targetX - it.startX) * e;
            it.y = it.startY + (it.targetY - it.startY) * e - Math.sin(it.flyT * Math.PI) * 32;
            if (it.flyT >= 1) {
              finalizeItemPlacement(i);
            }
          }
        }

        if (stateObj.phase === 'scanning') {
          const prev = stateObj.scanProgress;
          stateObj.scanTimer += dt;
          stateObj.scanProgress = Math.min(1, stateObj.scanTimer / 1.25);
          if (prev < 1 && stateObj.scanProgress >= 1) {
            spawnConfetti(
              stateObj.particles,
              280,
              248,
              28,
              isRainbow
                ? ['#ff80b5', '#ffd84c', '#6ff7d2', '#7cc8ff', '#d49eff']
                : ['#6ff7d2', '#ffe382', '#7cc8ff', '#ffffff']
            );
          }
          const muted = Boolean(stateObj.audio && typeof stateObj.audio.isMuted === 'function' && stateObj.audio.isMuted());
          const voiceBusy = !muted && Boolean(stateObj.voicePlaying);
          if (stateObj.scanTimer >= 1.95 && (!voiceBusy || stateObj.scanTimer >= 10.0)) {
            const cb = stateObj.onComplete;
            close(false);
            if (typeof cb === 'function') cb();
          }
        }
      },
      render: function () {
        const w = dom.canvas.width;
        const h = dom.canvas.height;
        const t = stateObj.time;
        ctx.clearRect(0, 0, w, h);

        // Clean sunny SFO security checkpoint table backdrop
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#d8f0ff');
        bg.addColorStop(0.45, '#f2f9ff');
        bg.addColorStop(1, '#cedbe6');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Top soft item shelf bar
        P.fillStrokeRounded(ctx, 24, 18, w - 48, 126, 20, '#fffaf0', INK, 2.4);

        // Metallic conveyor rollers behind the tray
        for (let rx = 38; rx <= w - 38; rx += 28) {
          P.fillStrokeRounded(ctx, rx - 7, 168, 14, 186, 6, '#b7c6d4', '#7e90a0', 1.5);
        }

        // Big Royal-Blue Airport Security Tray
        const trayX = 112;
        const trayY = 172;
        const trayW = 336;
        const trayH = 174;
        const trayGrad = ctx.createLinearGradient(trayX, trayY, trayX, trayY + trayH);
        trayGrad.addColorStop(0, '#4495e2');
        trayGrad.addColorStop(1, '#2768b0');
        P.fillStrokeRounded(ctx, trayX, trayY, trayW, trayH, 24, trayGrad, INK, 3.0);
        // Inner tray well
        P.fillStrokeRounded(ctx, trayX + 16, trayY + 16, trayW - 32, trayH - 32, 16, '#1f5394', '#163d70', 2.0);

        // 3 glowing landing circles inside tray
        const pulse = 0.65 + 0.35 * Math.sin(t * 5.0);
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (!it.placed) {
            ctx.save();
            ctx.fillStyle = 'rgba(130, 230, 255, ' + (0.14 + pulse * 0.14).toFixed(3) + ')';
            ctx.beginPath();
            ctx.arc(it.targetX, it.targetY, 38, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#9be8ff';
            ctx.lineWidth = 3.2;
            ctx.setLineDash([7, 6]);
            ctx.lineDashOffset = -t * 16;
            ctx.beginPath();
            ctx.arc(it.targetX, it.targetY, 36, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
          }
        }

        // Placed items inside the blue tray (normal view)
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (it.placed) {
            drawItemById(it.id, it.targetX, it.targetY, 0.96, false);
          }
        }

        // Glowing Colorful X-Ray Scanner Sweep Overlay when scanning!
        if (stateObj.phase === 'scanning') {
          const sweepX = trayX + 16 + (trayW - 32) * stateObj.scanProgress;

          // Left of sweep line: luminous deep-navy X-Ray monitor reveal!
          ctx.save();
          ctx.beginPath();
          ctx.rect(trayX + 16, trayY + 16, Math.max(0, sweepX - (trayX + 16)), trayH - 32);
          ctx.clip();

          const xBg = ctx.createLinearGradient(trayX, trayY, trayX + trayW, trayY + trayH);
          if (isRainbow) {
            xBg.addColorStop(0, '#1e1648');
            xBg.addColorStop(0.5, '#19355c');
            xBg.addColorStop(1, '#103c4a');
          } else {
            xBg.addColorStop(0, '#0a2238');
            xBg.addColorStop(1, '#0e3654');
          }
          ctx.fillStyle = xBg;
          ctx.fillRect(trayX + 16, trayY + 16, trayW - 32, trayH - 32);

          // Subtle scanner grid lines
          ctx.strokeStyle = isRainbow ? 'rgba(255, 195, 255, 0.16)' : 'rgba(105, 240, 255, 0.14)';
          ctx.lineWidth = 1.2;
          for (let gx = trayX + 36; gx < trayX + trayW - 20; gx += 24) {
            ctx.beginPath();
            ctx.moveTo(gx, trayY + 16); ctx.lineTo(gx, trayY + trayH - 16);
            ctx.stroke();
          }

          // Glowing colorful X-ray silhouettes of all 3 items!
          for (let i = 0; i < items.length; i++) {
            const it = items[i];
            drawItemById(it.id, it.targetX, it.targetY, 0.96, true);
          }
          ctx.restore();

          // Moving vertical glowing scan laser bar!
          if (stateObj.scanProgress < 1) {
            const barGrad = ctx.createLinearGradient(sweepX - 18, 0, sweepX + 18, 0);
            if (isRainbow) {
              barGrad.addColorStop(0, 'rgba(255, 128, 181, 0)');
              barGrad.addColorStop(0.35, 'rgba(255, 216, 76, 0.72)');
              barGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.96)');
              barGrad.addColorStop(0.65, 'rgba(110, 245, 224, 0.72)');
              barGrad.addColorStop(1, 'rgba(124, 200, 255, 0)');
            } else {
              barGrad.addColorStop(0, 'rgba(90, 240, 255, 0)');
              barGrad.addColorStop(0.5, 'rgba(155, 255, 242, 0.95)');
              barGrad.addColorStop(1, 'rgba(90, 240, 255, 0)');
            }
            ctx.fillStyle = barGrad;
            ctx.fillRect(sweepX - 18, trayY + 12, 36, trayH - 24);
          } else {
            // Big sparkling green pass checkmark badge!
            drawGreenCheckBadge(ctx, 280, 256, 36, INK);
          }
        }

        // Unplaced / flying / dragged items drawn ON TOP
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (it.placed) continue;
          const isDrag = stateObj.dragIdx === i;
          const bob = isDrag || it.flying ? 0 : Math.sin(t * 4.4 + i * 1.4) * 4;
          const sc = isDrag ? 1.12 : 1.0;
          if (!isDrag && !it.flying) {
            ctx.fillStyle = 'rgba(255, 224, 102, ' + (0.24 + 0.18 * Math.sin(t * 5 + i)).toFixed(3) + ')';
            ctx.beginPath();
            ctx.arc(it.x, it.y + bob, 44, 0, Math.PI * 2);
            ctx.fill();
          }
          drawItemById(it.id, it.x, it.y + bob, sc, false);
        }

        drawParticles(ctx, stateObj.particles);
      },
      teardown: function () {
        dom.canvas.removeEventListener('pointerdown', onPointerDown);
        dom.canvas.removeEventListener('pointermove', onPointerMove);
        dom.canvas.removeEventListener('pointerup', onPointerUp);
        dom.canvas.removeEventListener('pointercancel', onPointerUp);
        if (dom.btnReplay) dom.btnReplay.removeEventListener('click', onReplayClick);
        if (dom.btnClose) dom.btnClose.removeEventListener('click', onCloseClick);
      }
    };

    startLoop();
  }

  window.LydiaGame.Content.Level7AirportMinigames = {
    openLuggageTagMinigame: openLuggageTagMinigame,
    openSecurityTrayMinigame: openSecurityTrayMinigame,
    close: close,
    isOpen: isOpen
  };
})();
