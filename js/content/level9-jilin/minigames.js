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
      if (!activeGame || activeGame.state !== stateObj || stateObj.completed) {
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
    const palette = colors || ['#ffe382', '#ff9ec4', '#6fe0f2', '#9ef0a2', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 80 + Math.random() * 155;
      list.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 45,
        size: 4 + Math.random() * 4.5,
        color: palette[i % palette.length],
        life: 0.72 + Math.random() * 0.55,
        maxLife: 1.28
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
      p.vy += 245 * dt;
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

  function drawStarBadge(ctx, cx, cy, r, lit, time, ink) {
    ctx.save();
    if (lit) {
      const pulse = 0.76 + Math.sin(time * 6) * 0.24;
      const halo = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 2.0);
      halo.addColorStop(0, 'rgba(255, 240, 145, ' + (0.72 * pulse).toFixed(3) + ')');
      halo.addColorStop(1, 'rgba(255, 212, 72, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.translate(cx, cy);
    if (lit) ctx.rotate(Math.sin(time * 3.2) * 0.14);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.48;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fillStyle = lit ? '#ffd84c' : '#314c6e';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.0;
    ctx.lineJoin = 'round';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawMiniHeart(ctx, cx, cy, s, fill, ink) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.fillStyle = fill || '#ff6b8b';
    ctx.strokeStyle = ink || '#3b2e35';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 5);
    ctx.bezierCurveTo(-11, -3, -11, -13, -4, -13);
    ctx.bezierCurveTo(-1, -13, 0, -9, 0, -9);
    ctx.bezierCurveTo(0, -9, 1, -13, 4, -13);
    ctx.bezierCurveTo(11, -13, 11, -3, 0, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function close(stopAudio) {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    const prevAudio = activeGame && activeGame.state && activeGame.state.audio;
    if (activeGame && activeGame.state) {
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

  /* =========================================================================
   * MINIGAME 1: FUXING 350 KM/H COIN BALANCE (3 easy taps, ZERO canvas text!)
   * ======================================================================= */
  function openCoinBalanceMinigame(opts) {
    close(false);
    const o = opts || {};
    const dom = getDom();
    if (!dom.overlay || !dom.canvas) return;
    const ctx = dom.canvas.getContext('2d');
    const INK = (window.LydiaGame.Constants && window.LydiaGame.Constants.INK) || '#3b2e35';
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;

    const TARGET_TAPS = 3;
    const COIN_CX = 280;
    const COIN_BASE_Y = 308;

    const cState = {
      type: 'coin_balance',
      time: 0,
      step: 0,
      speedFrac: 0.34,
      targetSpeedFrac: 0.34,
      coinTilt: 0.34,
      coinBounce: 0,
      completed: false,
      completeTimer: 0,
      particles: [],
      lastVoiceId: null,
      queuedVoiceId: null,
      voicePlaying: false,
      voiceGen: 0,
      audio: o.audio || null,
      onComplete: o.onComplete || null
    };

    dom.overlay.dataset.game = 'coin_balance';
    dom.overlay.classList.remove('is-hidden');
    if (dom.btnCharge) {
      dom.btnCharge.classList.remove('is-hidden');
      dom.btnCharge.textContent = '🪙 ✨';
    }

    playPromptVoice(cState.audio, 'l9MgCoinStart', cState, { interrupt: true });

    function tapBalance() {
      if (cState.completed) return;
      cState.step = Math.min(TARGET_TAPS, cState.step + 1);
      cState.targetSpeedFrac = 0.34 + (cState.step / TARGET_TAPS) * 0.66;
      cState.coinBounce = 1.0;

      spawnConfetti(cState.particles, COIN_CX, COIN_BASE_Y - 46, 18, ['#ffe378', '#ffd449', '#7ef2a6', '#ffffff']);
      if (cState.audio && typeof cState.audio.playPickup === 'function') {
        cState.audio.playPickup();
      }

      if (cState.step >= TARGET_TAPS) {
        cState.completed = true;
        cState.completeTimer = 0;
        spawnConfetti(cState.particles, COIN_CX, COIN_BASE_Y - 64, 34, ['#ffe378', '#ff9ec4', '#6fe0f2', '#9ef0a2', '#ffffff']);
        playPromptVoice(cState.audio, 'l9MgCoinWin', cState, { interrupt: true });
      } else {
        playPromptVoice(cState.audio, 'l9MgCoinStep', cState, { interrupt: false });
      }
    }

    function onCanvasPointerDown(ev) {
      ev.preventDefault();
      tapBalance();
    }

    function onBtnClick(ev) {
      ev.preventDefault();
      tapBalance();
    }

    function onKeyDown(ev) {
      if (ev.code === 'Space' && !ev.repeat) {
        ev.preventDefault();
        tapBalance();
      }
    }

    function onReplayClick() {
      playPromptVoice(cState.audio, 'l9MgCoinStart', cState, { interrupt: true });
    }

    function onCloseClick() {
      close(true);
    }

    dom.canvas.addEventListener('pointerdown', onCanvasPointerDown);
    if (dom.btnCharge) dom.btnCharge.addEventListener('click', onBtnClick);
    window.addEventListener('keydown', onKeyDown);
    if (dom.btnReplay) dom.btnReplay.addEventListener('click', onReplayClick);
    if (dom.btnClose) dom.btnClose.addEventListener('click', onCloseClick);

    activeGame = {
      type: 'coin_balance',
      state: cState,
      time: 0,
      _tapBalance: tapBalance,
      update: function (dt) {
        cState.time += dt;
        stepParticles(cState.particles, dt);
        cState.speedFrac += (cState.targetSpeedFrac - cState.speedFrac) * Math.min(1, dt * 4.5);
        cState.coinBounce = Math.max(0, cState.coinBounce - dt * 3.8);

        // Coin wobble shrinks cleanly with each tap -> rock-steady 0 at step 3!
        const wobbleAmp = cState.step === 0 ? 0.24 : (cState.step === 1 ? 0.12 : (cState.step === 2 ? 0.045 : 0));
        const targetTilt = wobbleAmp > 0 ? Math.sin(cState.time * 4.8) * wobbleAmp : 0;
        cState.coinTilt += (targetTilt - cState.coinTilt) * Math.min(1, dt * 10);

        if (cState.completed) {
          cState.completeTimer += dt;
          const muted = Boolean(cState.audio && typeof cState.audio.isMuted === 'function' && cState.audio.isMuted());
          const voiceBusy = !muted && Boolean(cState.voicePlaying);
          if (cState.completeTimer >= 1.25 && (!voiceBusy || cState.completeTimer >= 10.0)) {
            const cb = cState.onComplete;
            close(false);
            if (typeof cb === 'function') cb();
          }
        }
      },
      render: function () {
        const w = dom.canvas.width;
        const h = dom.canvas.height;
        const t = cState.time;
        ctx.clearRect(0, 0, w, h);

        // 1. Sleek Fuxing Train Cabin Frame around Giant Panoramic Summer Window
        ctx.fillStyle = '#dce5ef';
        ctx.fillRect(0, 0, w, h);

        const wx = 18;
        const wy = 16;
        const ww = w - 36;
        const wh = 266;

        // Window interior: high-speed HOT SUMMER scenery zooming past!
        ctx.save();
        if (P && typeof P.roundedRect === 'function') P.roundedRect(ctx, wx, wy, ww, wh, 22);
        else ctx.rect(wx, wy, ww, wh);
        ctx.clip();

        const skyG = ctx.createLinearGradient(0, wy, 0, wy + wh * 0.62);
        skyG.addColorStop(0, '#62b6ee');
        skyG.addColorStop(0.65, '#b6e4fc');
        skyG.addColorStop(1, '#eef9ff');
        ctx.fillStyle = skyG;
        ctx.fillRect(wx, wy, ww, wh);

        // Radiant summer sun
        ctx.fillStyle = 'rgba(255, 240, 150, 0.36)';
        ctx.beginPath();
        ctx.arc(wx + ww - 84, wy + 54, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe56e';
        ctx.beginPath();
        ctx.arc(wx + ww - 84, wy + 54, 24, 0, Math.PI * 2);
        ctx.fill();

        const speedPx = 220 + cState.speedFrac * 440;

        // Drifting fluffy white summer clouds
        const cloudOff = (t * speedPx * 0.16) % (ww + 160);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        [0, 260, 480].forEach(function (cx0, idx) {
          const cx = wx + ((cx0 - cloudOff + ww + 260) % (ww + 160)) - 60;
          const cy = wy + 48 + (idx % 2) * 26;
          ctx.beginPath();
          ctx.arc(cx, cy, 18, 0, Math.PI * 2);
          ctx.arc(cx + 20, cy - 6, 22, 0, Math.PI * 2);
          ctx.arc(cx + 42, cy, 16, 0, Math.PI * 2);
          ctx.fill();
        });

        // Rolling bright green summer hills
        const hillOff = (t * speedPx * 0.35) % 240;
        ctx.fillStyle = '#6ec067';
        ctx.beginPath();
        ctx.moveTo(wx - 20, wy + wh);
        for (let hx = wx - 240; hx <= wx + ww + 240; hx += 120) {
          ctx.quadraticCurveTo(hx - hillOff + 60, wy + 104, hx - hillOff + 120, wy + 158);
        }
        ctx.lineTo(wx + ww + 20, wy + wh);
        ctx.closePath();
        ctx.fill();

        // Lush green summer fields + sparkling blue Songhua River strip!
        ctx.fillStyle = '#52a84e';
        ctx.fillRect(wx, wy + 156, ww, wh - 156);
        ctx.fillStyle = '#4cb3ea';
        ctx.fillRect(wx, wy + 186, ww, 42);

        // Zooming lush green summer trees & bright speed streaks
        const treeOff = (t * speedPx) % 150;
        for (let tx = wx - 150; tx <= wx + ww + 150; tx += 75) {
          const rx = tx - treeOff;
          ctx.fillStyle = '#428f44';
          ctx.beginPath();
          ctx.arc(rx, wy + 236, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#7ad462';
          ctx.beginPath();
          ctx.arc(rx - 5, wy + 228, 16, 0, Math.PI * 2);
          ctx.fill();
        }

        // Crisp high-speed white motion streaks
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        const streakOff = (t * speedPx * 1.4) % 220;
        for (let s = 0; s < 5; s++) {
          const sx = wx + ((s * 140 - streakOff + ww + 220) % (ww + 120)) - 40;
          const sy = wy + 92 + s * 34;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + 48 + cState.speedFrac * 40, sy);
          ctx.stroke();
        }
        ctx.restore();

        // Outer window bezel ink outline
        if (P && typeof P.roundedRect === 'function') P.roundedRect(ctx, wx, wy, ww, wh, 22);
        else ctx.strokeRect(wx, wy, ww, wh);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.0;
        ctx.stroke();

        // 2. Iconic Analog Speedometer Gauge Dial (top-left, ZERO text!)
        const gcx = 76;
        const gcy = 78;
        const gr = 38;
        ctx.save();
        ctx.fillStyle = '#182640';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(gcx, gcy, gr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Colored speed arc (sky blue -> emerald green -> golden max!)
        const startA = Math.PI * 0.78;
        const endA = Math.PI * 2.22;
        ctx.lineWidth = 7.5;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#334e78';
        ctx.beginPath();
        ctx.arc(gcx, gcy, gr - 10, startA, endA);
        ctx.stroke();

        const needleA = startA + (endA - startA) * cState.speedFrac;
        ctx.strokeStyle = cState.speedFrac > 0.92 ? '#72f29b' : '#ffd84c';
        ctx.beginPath();
        ctx.arc(gcx, gcy, gr - 10, startA, needleA);
        ctx.stroke();

        // Crimson needle
        ctx.strokeStyle = '#ff545e';
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.moveTo(gcx, gcy);
        ctx.lineTo(gcx + Math.cos(needleA) * (gr - 13), gcy + Math.sin(needleA) * (gr - 13));
        ctx.stroke();
        ctx.fillStyle = '#fff5c8';
        ctx.beginPath();
        ctx.arc(gcx, gcy, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 3. Top-Right 3 Golden Star Progress Badges (1 star per tap!)
        for (let i = 0; i < TARGET_TAPS; i++) {
          drawStarBadge(ctx, 408 + i * 48, 56, 17, i < cState.step, t + i * 0.4, INK);
        }

        // 4. Sleek Warm-Cream Fuxing Windowsill across bottom
        if (P && typeof P.fillStrokeRounded === 'function') {
          P.fillStrokeRounded(ctx, 12, 294, w - 24, 72, 16, '#fbf5ea', INK, 2.8);
        }
        ctx.fillStyle = '#cf2a35';
        ctx.fillRect(22, 344, w - 44, 9);
        ctx.fillStyle = '#f2c85b';
        ctx.fillRect(22, 353, w - 44, 3);

        // 5. BIG Shiny Golden Coin Standing Upright on the Windowsill!
        const lift = Math.sin(cState.coinBounce * Math.PI) * 14;
        ctx.save();
        ctx.translate(COIN_CX, COIN_BASE_Y - lift);

        // Pulsing friendly tap halo around coin
        const haloR = cState.completed ? 74 : 58 + Math.sin(t * 5.4) * 6;
        const halo = ctx.createRadialGradient(0, -48, 12, 0, -48, haloR);
        halo.addColorStop(0, cState.completed ? 'rgba(255, 240, 128, 0.72)' : 'rgba(255, 232, 122, 0.46)');
        halo.addColorStop(1, 'rgba(255, 232, 122, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, -48, haloR, 0, Math.PI * 2);
        ctx.fill();

        // Ground shadow on windowsill
        ctx.fillStyle = 'rgba(46, 36, 32, 0.22)';
        ctx.beginPath();
        ctx.ellipse(0, 4 + lift * 0.2, 30 - lift * 0.4, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        // Rotate coin around its bottom contact edge!
        ctx.rotate(cState.coinTilt);

        // 3D beveled upright golden coin edge + front shiny coin face (slight 3/4 view so it reads unmistakably as a standing coin!)
        const coinR = 46;
        // Golden milled side edge
        ctx.fillStyle = '#d49018';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(6, -coinR, 26, coinR, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Front gleaming golden coin face
        const cg = ctx.createLinearGradient(-24, -coinR * 2, 24, 0);
        cg.addColorStop(0, '#fff4a8');
        cg.addColorStop(0.45, '#ffd449');
        cg.addColorStop(1, '#e69d1e');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(-2, -coinR, 24, coinR, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner embossed ring & cute golden 5-point star emblem (ZERO text!)
        ctx.strokeStyle = '#c98212';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.ellipse(-2, -coinR, 17, coinR - 8, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.save();
        ctx.translate(-2, -coinR);
        ctx.scale(0.62, 1.0);
        drawStarBadge(ctx, 0, 0, 17, true, t, '#9a600a');
        ctx.restore();

        // Glossy moving shine streak on coin
        ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
        ctx.beginPath();
        ctx.ellipse(-9, -coinR - 18, 5, 16, 0.25, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        if (cState.completed && P && typeof P.drawSparkles === 'function') {
          P.drawSparkles(ctx, COIN_CX, COIN_BASE_Y - 52, 62, t);
        }

        drawParticles(ctx, cState.particles);
      },
      teardown: function () {
        dom.canvas.removeEventListener('pointerdown', onCanvasPointerDown);
        if (dom.btnCharge) dom.btnCharge.removeEventListener('click', onBtnClick);
        window.removeEventListener('keydown', onKeyDown);
        if (dom.btnReplay) dom.btnReplay.removeEventListener('click', onReplayClick);
        if (dom.btnClose) dom.btnClose.removeEventListener('click', onCloseClick);
      }
    };

    startLoop();
  }

  /* =========================================================================
   * MINIGAME 2: GIFT SHARING WITH ALL 4 GRANDPARENTS (ZERO canvas text!)
   * Portraits faithfully match the user's 4 real grandparent reference photos!
   * ======================================================================= */
  function drawGrandparentPortrait(ctx, cx, cy, r, who, received, t, ink) {
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;
    ctx.save();

    if (received) {
      const pulse = 0.72 + Math.sin(t * 5.2) * 0.28;
      const halo = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 1.48);
      halo.addColorStop(0, 'rgba(255, 232, 118, ' + (0.72 * pulse).toFixed(2) + ')');
      halo.addColorStop(1, 'rgba(255, 232, 118, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.48, 0, Math.PI * 2);
      ctx.fill();
    }

    // Medallion circle background
    ctx.fillStyle = received ? '#fff4c4' : '#f4f0e6';
    ctx.strokeStyle = received ? '#e6a422' : ink;
    ctx.lineWidth = received ? 3.5 : 2.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Clipped bust portrait matching real reference photos!
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 2.5, 0, Math.PI * 2);
    ctx.clip();

    ctx.translate(cx, cy);
    // Soft pastel backdrop inside medallion
    ctx.fillStyle = who === 'grandpa' ? '#dff0f8' : (who === 'grandma' ? '#fde8ef' : (who === 'waigong' ? '#e2f2e4' : '#fff0dc'));
    ctx.fillRect(-r, -r, r * 2, r * 2);

    // Back hair for Waipo (fluffy wavy dark-black shoulder-length) & Grandma (neatly tied back)
    if (who === 'waipo') {
      ctx.fillStyle = '#181416';
      ctx.beginPath();
      ctx.ellipse(0, 4, 30, 28, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (who === 'grandma') {
      ctx.fillStyle = '#19171b';
      ctx.beginPath();
      ctx.arc(0, 10, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shirt shoulders (exact real-photo outfit colors!)
    const shirtCol = who === 'grandpa' ? '#bcbba9' : (who === 'grandma' ? '#232328' : (who === 'waigong' ? '#232c45' : '#e3d7d1'));
    ctx.fillStyle = shirtCol;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 34, 28, 18, 0, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    // Neck + signature collar detail (V-neck + silver pendant for Grandma, scoop for Grandpa)
    const skinCol = who === 'waigong' ? '#efc3a0' : '#f7d8c0';
    ctx.fillStyle = skinCol;
    ctx.beginPath();
    ctx.ellipse(0, 19, 8.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    if (who === 'grandma') {
      ctx.beginPath();
      ctx.moveTo(-7, 21); ctx.lineTo(7, 21); ctx.lineTo(0, 33); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#dce2ea';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-5, 22); ctx.quadraticCurveTo(0, 31, 5, 22);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 29, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Face
    ctx.fillStyle = skinCol;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 19.5, 21.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair crown matching real photos!
    if (who === 'grandpa') {
      // Soft dark-charcoal/salt-and-pepper hair with light wispy forehead strands
      ctx.fillStyle = '#3a3d45';
      ctx.beginPath();
      ctx.arc(0, -5, 20.5, Math.PI * 1.04, Math.PI * 1.96);
      ctx.quadraticCurveTo(8, -14, 0, -14);
      ctx.quadraticCurveTo(-8, -14, -20, -6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3a3d45';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-6, -15); ctx.lineTo(-7, -9);
      ctx.moveTo(4, -15); ctx.lineTo(3, -10);
      ctx.stroke();
    } else if (who === 'grandma') {
      // Sleek youthful black tied-back hair + soft wispy temple framing strands
      ctx.fillStyle = '#211e22';
      ctx.beginPath();
      ctx.arc(0, -5, 20.8, Math.PI * 0.98, Math.PI * 2.02);
      ctx.quadraticCurveTo(10, -16, 0, -17);
      ctx.quadraticCurveTo(-10, -16, -20.5, -4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#211e22';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-18, -4); ctx.quadraticCurveTo(-21, 5, -16, 12);
      ctx.moveTo(18, -4); ctx.quadraticCurveTo(21, 5, 16, 12);
      ctx.stroke();
    } else if (who === 'waigong') {
      // Short neat dark-black hair (slightly receding high forehead)
      ctx.fillStyle = '#222126';
      ctx.beginPath();
      ctx.arc(0, -6, 20.2, Math.PI * 1.08, Math.PI * 1.92);
      ctx.quadraticCurveTo(6, -17, 0, -16);
      ctx.quadraticCurveTo(-6, -17, -19, -9);
      ctx.closePath();
      ctx.fill();
    } else {
      // Waipo: fluffy wavy dark-black crown + soft wispy forehead bangs
      ctx.fillStyle = '#1f1b1d';
      ctx.beginPath();
      ctx.arc(0, -4, 22.8, Math.PI * 0.92, Math.PI * 2.08);
      ctx.quadraticCurveTo(12, -13, 5, -9);
      ctx.quadraticCurveTo(0, -15, -6, -9);
      ctx.quadraticCurveTo(-14, -12, -22, 0);
      ctx.closePath();
      ctx.fill();
    }

    // Rosy cheeks
    ctx.fillStyle = 'rgba(240, 148, 138, 0.36)';
    ctx.beginPath();
    ctx.ellipse(-10.5, 4.5, 3.8, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(10.5, 4.5, 3.8, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes (joyful happy arcs once they receive their gift!)
    ctx.strokeStyle = '#23191c';
    ctx.fillStyle = '#23191c';
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    if (received) {
      ctx.beginPath();
      ctx.arc(-7, -1, 3.6, Math.PI + 0.3, Math.PI * 2 - 0.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(7, -1, 3.6, Math.PI + 0.3, Math.PI * 2 - 0.3);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-7, -1.5, 2.3, 0, Math.PI * 2);
      ctx.arc(7, -1.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sleek rimless rectangular glasses ONLY on Grandpa (matching photo-3!)
    if (who === 'grandpa') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.strokeStyle = 'rgba(130, 138, 148, 0.85)';
      ctx.lineWidth = 1.2;
      if (P && typeof P.roundedRect === 'function') {
        P.roundedRect(ctx, -14.5, -6, 12.2, 8.2, 2.4);
        ctx.fill(); ctx.stroke();
        P.roundedRect(ctx, 2.3, -6, 12.2, 8.2, 2.4);
        ctx.fill(); ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(-2.3, -2.5); ctx.lineTo(2.3, -2.5);
      ctx.stroke();
    }

    // Warm beaming smile (extra big open grin on Waigong & when receiving gift!)
    if (received || who === 'waigong') {
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = '#a4524a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-6.5, 7.5);
      ctx.quadraticCurveTo(0, 8.2, 6.5, 7.5);
      ctx.quadraticCurveTo(0, 15.0, -6.5, 7.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#a85750';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(0, 6.5, 5.2, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    ctx.restore(); // end clip

    // Floating heart badge on medallion rim once gift is received!
    if (received) {
      drawMiniHeart(ctx, cx + r * 0.72, cy - r * 0.66, 0.95, '#ff6482', ink);
    }

    ctx.restore();
  }

  function drawGiftIcon(ctx, kind, cx, cy, scale, ink) {
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale || 1, scale || 1);

    if (kind === 'sunflower') {
      // Sunflower artwork scroll
      if (P && typeof P.fillStrokeRounded === 'function') {
        P.fillStrokeRounded(ctx, -26, -24, 52, 48, 8, '#fffaf0', ink, 2.2);
      }
      ctx.strokeStyle = '#4ea658';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(0, 19);
      ctx.stroke();
      if (P && typeof P.drawFlower === 'function') {
        P.drawFlower(ctx, 0, -4, { petals: 10, dist: 12, rx: 4.5, ry: 7.5, centerR: 7.5, petalColor: '#ffd449', centerColor: '#7a4b2a' });
      }
    } else if (kind === 'star') {
      // Golden star badge with festive red ribbon
      ctx.fillStyle = '#e54852';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-12, 4); ctx.lineTo(-18, 28); ctx.lineTo(-6, 22); ctx.lineTo(0, 28); ctx.lineTo(0, 4);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(12, 4); ctx.lineTo(18, 28); ctx.lineTo(6, 22); ctx.lineTo(0, 28); ctx.lineTo(0, 4);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      drawStarBadge(ctx, 0, -5, 22, true, 0, ink);
    } else if (kind === 'orange') {
      // Bright juicy California orange with fresh green leaf
      const og = ctx.createRadialGradient(-7, -7, 4, 0, 2, 24);
      og.addColorStop(0, '#ffc458');
      og.addColorStop(0.55, '#ff922b');
      og.addColorStop(1, '#d96614');
      ctx.fillStyle = og;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 3, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Fresh green leaf & stem
      ctx.fillStyle = '#52b858';
      ctx.beginPath();
      ctx.ellipse(9, -20, 11, 5.5, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.beginPath();
      ctx.ellipse(-8, -5, 5.5, 3.2, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Warm framed family photo
      if (P && typeof P.fillStrokeRounded === 'function') {
        P.fillStrokeRounded(ctx, -28, -22, 56, 44, 7, '#e2a44c', ink, 2.2);
        P.fillStrokeRounded(ctx, -22, -16, 44, 32, 4, '#bce6fc', ink, 1.4);
      }
      // Mini sunny sky, green meadow & happy family trio inside photo!
      ctx.fillStyle = '#70c464';
      ctx.fillRect(-21, 4, 42, 11);
      ctx.fillStyle = '#ffe158';
      ctx.beginPath();
      ctx.arc(13, -9, 4.5, 0, Math.PI * 2);
      ctx.fill();
      // Three cheerful tiny family silhouettes
      [[-10, 0, 5.0, '#4f7bb0'], [0, 3, 4.0, '#f2789b'], [10, 0, 5.0, '#629c78']].forEach(function (fm) {
        ctx.fillStyle = fm[3];
        ctx.beginPath();
        ctx.arc(fm[0], fm[1] + 7, fm[2] * 1.15, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#fce0c6';
        ctx.beginPath();
        ctx.arc(fm[0], fm[1], fm[2] * 0.85, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    ctx.restore();
  }

  function openGiftShareMinigame(opts) {
    close(false);
    const o = opts || {};
    const dom = getDom();
    if (!dom.overlay || !dom.canvas) return;
    const ctx = dom.canvas.getContext('2d');
    const INK = (window.LydiaGame.Constants && window.LydiaGame.Constants.INK) || '#3b2e35';
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;

    const GIFTS = [
      { id: 'sunflower', targetWho: 'grandpa', cardX: 90, cardY: 288, targetX: 90, targetY: 112 },
      { id: 'star', targetWho: 'grandma', cardX: 216, cardY: 288, targetX: 216, targetY: 112 },
      { id: 'orange', targetWho: 'waigong', cardX: 344, cardY: 288, targetX: 344, targetY: 112 },
      { id: 'photo', targetWho: 'waipo', cardX: 470, cardY: 288, targetX: 470, targetY: 112 }
    ];

    const gState = {
      type: 'gift_share',
      time: 0,
      delivered: [false, false, false, false],
      flying: [], // { idx, progress, fromX, fromY, toX, toY }
      completed: false,
      completeTimer: 0,
      particles: [],
      lastVoiceId: null,
      queuedVoiceId: null,
      voicePlaying: false,
      voiceGen: 0,
      audio: o.audio || null,
      onComplete: o.onComplete || null
    };

    dom.overlay.dataset.game = 'gift_share';
    dom.overlay.classList.remove('is-hidden');
    if (dom.btnCharge) {
      dom.btnCharge.classList.remove('is-hidden');
      dom.btnCharge.textContent = '🎁 ✨';
    }

    playPromptVoice(gState.audio, 'l9MgGiftStart', gState, { interrupt: true });

    function isIndexBusyOrDone(idx) {
      if (gState.delivered[idx]) return true;
      for (let i = 0; i < gState.flying.length; i++) {
        if (gState.flying[i].idx === idx) return true;
      }
      return false;
    }

    function launchGift(idx) {
      if (gState.completed || idx < 0 || idx >= GIFTS.length || isIndexBusyOrDone(idx)) return false;
      const g = GIFTS[idx];
      gState.flying.push({
        idx: idx,
        progress: 0,
        fromX: g.cardX,
        fromY: g.cardY,
        toX: g.targetX,
        toY: g.targetY
      });
      if (gState.audio && typeof gState.audio.playSfx === 'function') {
        gState.audio.playSfx('boingJump');
      }
      return true;
    }

    function deliverNextAvailable() {
      for (let i = 0; i < GIFTS.length; i++) {
        if (!isIndexBusyOrDone(i)) {
          return launchGift(i);
        }
      }
      return false;
    }

    function onCanvasPointerDown(ev) {
      if (gState.completed) return;
      ev.preventDefault();
      const pt = clientToCanvas(dom.canvas, ev.clientX, ev.clientY);

      // Kid-friendly hit detection: tap ANY waiting gift card OR ANY waiting grandparent portrait!
      let bestIdx = -1;
      let bestDist = 76;
      for (let i = 0; i < GIFTS.length; i++) {
        if (isIndexBusyOrDone(i)) continue;
        const g = GIFTS[i];
        const dCard = Math.hypot(pt.x - g.cardX, pt.y - g.cardY);
        const dPort = Math.hypot(pt.x - g.targetX, pt.y - g.targetY);
        const d = Math.min(dCard, dPort);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      if (bestIdx >= 0) {
        launchGift(bestIdx);
      } else {
        // Even tapping open space gently delivers the next remaining gift so toddlers never get stuck!
        deliverNextAvailable();
      }
    }

    function onBtnClick(ev) {
      ev.preventDefault();
      deliverNextAvailable();
    }

    function onReplayClick() {
      playPromptVoice(gState.audio, 'l9MgGiftStart', gState, { interrupt: true });
    }

    function onCloseClick() {
      close(true);
    }

    dom.canvas.addEventListener('pointerdown', onCanvasPointerDown);
    if (dom.btnCharge) dom.btnCharge.addEventListener('click', onBtnClick);
    if (dom.btnReplay) dom.btnReplay.addEventListener('click', onReplayClick);
    if (dom.btnClose) dom.btnClose.addEventListener('click', onCloseClick);

    activeGame = {
      type: 'gift_share',
      state: gState,
      time: 0,
      _deliverNextGift: deliverNextAvailable,
      update: function (dt) {
        gState.time += dt;
        stepParticles(gState.particles, dt);

        for (let i = gState.flying.length - 1; i >= 0; i--) {
          const fl = gState.flying[i];
          fl.progress = Math.min(1, fl.progress + dt * 2.4);
          if (fl.progress >= 1) {
            const idx = fl.idx;
            gState.flying.splice(i, 1);
            gState.delivered[idx] = true;
            const g = GIFTS[idx];
            spawnConfetti(gState.particles, g.targetX, g.targetY, 22, ['#ffe378', '#ff9ec4', '#6fe0f2', '#9ef0a2', '#ffffff']);
            if (gState.audio && typeof gState.audio.playPickup === 'function') {
              gState.audio.playPickup();
            }
            const doneCount = gState.delivered.filter(Boolean).length;
            if (doneCount >= GIFTS.length && !gState.completed) {
              gState.completed = true;
              gState.completeTimer = 0;
              spawnConfetti(gState.particles, 280, 140, 36, ['#ffe378', '#ff9ec4', '#6fe0f2', '#9ef0a2', '#ffffff']);
              playPromptVoice(gState.audio, 'l9MgGiftWin', gState, { interrupt: true });
            } else {
              playPromptVoice(gState.audio, 'l9MgGiftOne', gState, { interrupt: false });
            }
          }
        }

        if (gState.completed) {
          gState.completeTimer += dt;
          const muted = Boolean(gState.audio && typeof gState.audio.isMuted === 'function' && gState.audio.isMuted());
          const voiceBusy = !muted && Boolean(gState.voicePlaying);
          if (gState.completeTimer >= 1.35 && (!voiceBusy || gState.completeTimer >= 10.0)) {
            const cb = gState.onComplete;
            close(false);
            if (typeof cb === 'function') cb();
          }
        }
      },
      render: function () {
        const w = dom.canvas.width;
        const h = dom.canvas.height;
        const t = gState.time;
        ctx.clearRect(0, 0, w, h);

        // 1. Warm Sunlit Summer Courtyard Backdrop (soft sky -> warm sunlit stone, ZERO text!)
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#fff7e2');
        bg.addColorStop(0.54, '#fcead2');
        bg.addColorStop(1, '#f3d8b6');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Decorative summer willow leaves & lotus blossom border accents
        ctx.strokeStyle = '#6ec05e';
        ctx.lineWidth = 3.0;
        for (let i = 0; i < 6; i++) {
          const lx = 26 + i * 102;
          const sway = Math.sin(t * 2.0 + i) * 5;
          ctx.beginPath();
          ctx.moveTo(lx, 0);
          ctx.quadraticCurveTo(lx + sway, 22, lx + sway * 1.4, 42);
          ctx.stroke();
          ctx.fillStyle = '#8ad66c';
          ctx.beginPath();
          ctx.ellipse(lx + sway * 0.7 - 5, 22, 6, 2.5, -0.4, 0, Math.PI * 2);
          ctx.ellipse(lx + sway * 0.7 + 5, 28, 6, 2.5, 0.4, 0, Math.PI * 2);
          ctx.fill();
        }

        // Soft rounded courtyard frame
        if (P && typeof P.fillStrokeRounded === 'function') {
          P.fillStrokeRounded(ctx, 16, 16, w - 32, h - 32, 20, 'rgba(255, 252, 245, 0.35)', '#d89a56', 2.4);
        }

        // 2. Dotted golden gift-flight guide arrows connecting waiting gifts -> grandparents!
        for (let i = 0; i < GIFTS.length; i++) {
          const g = GIFTS[i];
          if (!isIndexBusyOrDone(i)) {
            ctx.save();
            ctx.strokeStyle = 'rgba(224, 152, 54, 0.45)';
            ctx.lineWidth = 2.6;
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.moveTo(g.cardX, g.cardY - 52);
            ctx.lineTo(g.targetX, g.targetY + 52);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
          }
        }

        // 3. Top Row: 4 Loving Grandparent Portrait Medallions (Grandpa, Grandma, Waigong, Waipo!)
        for (let i = 0; i < GIFTS.length; i++) {
          const g = GIFTS[i];
          const done = gState.delivered[i];
          drawGrandparentPortrait(ctx, g.targetX, g.targetY, 44, g.targetWho, done, t + i * 0.4, INK);
          if (done) {
            // Tiny received gift badge tucked proudly beside portrait!
            drawGiftIcon(ctx, g.id, g.targetX - 34, g.targetY + 34, 0.46, INK);
          }
        }

        // 4. Bottom Row: 4 Big Cheerful Gift Cards
        for (let i = 0; i < GIFTS.length; i++) {
          const g = GIFTS[i];
          const busyOrDone = isIndexBusyOrDone(i);
          if (busyOrDone) {
            // Soft empty gift placeholder dot
            ctx.fillStyle = 'rgba(210, 175, 134, 0.25)';
            ctx.beginPath();
            ctx.arc(g.cardX, g.cardY, 24, 0, Math.PI * 2);
            ctx.fill();
            continue;
          }
          const bob = Math.sin(t * 3.4 + i * 1.1) * 4.0;
          const cy = g.cardY + bob;

          // Pulsing warm inviting card tile
          if (P && typeof P.fillStrokeRounded === 'function') {
            P.fillStrokeRounded(ctx, g.cardX - 46, cy - 42, 92, 84, 16, '#fffdf7', '#e09d42', 2.8);
          }
          drawGiftIcon(ctx, g.id, g.cardX, cy, 0.92, INK);
        }

        // 5. Flying Gifts soaring smoothly in a joyful parabolic arc!
        for (let i = 0; i < gState.flying.length; i++) {
          const fl = gState.flying[i];
          const u = fl.progress;
          const ease = 1 - Math.pow(1 - u, 3);
          const fx = fl.fromX + (fl.toX - fl.fromX) * ease;
          const fy = fl.fromY + (fl.toY - fl.fromY) * ease - Math.sin(u * Math.PI) * 58;
          const sc = 1.0 - u * 0.28;
          drawGiftIcon(ctx, GIFTS[fl.idx].id, fx, fy, sc, INK);
          if (P && typeof P.drawFourPointStar === 'function') {
            P.drawFourPointStar(ctx, fx - 12, fy + 10, 7, '#ffe378');
          }
        }

        drawParticles(ctx, gState.particles);
      },
      teardown: function () {
        dom.canvas.removeEventListener('pointerdown', onCanvasPointerDown);
        if (dom.btnCharge) dom.btnCharge.removeEventListener('click', onBtnClick);
        if (dom.btnReplay) dom.btnReplay.removeEventListener('click', onReplayClick);
        if (dom.btnClose) dom.btnClose.removeEventListener('click', onCloseClick);
      }
    };

    startLoop();
  }

  window.LydiaGame.Content.Level9JilinMinigames = {
    openCoinBalanceMinigame: openCoinBalanceMinigame,
    openGiftShareMinigame: openGiftShareMinigame,
    close: close,
    isOpen: isOpen,
    getActive: function () { return activeGame; }
  };
})();
