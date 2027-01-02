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
      card: document.querySelector('.story-card-minigame'),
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
      // Never cut off an ongoing instruction/cheer — queue the latest milestone to play right after!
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
    const palette = colors || ['#ffe382', '#ff9ec4', '#6fe0f2', '#a8f0a5', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 85 + Math.random() * 165;
      list.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 45,
        size: 4 + Math.random() * 5,
        color: palette[i % palette.length],
        life: 0.75 + Math.random() * 0.55,
        maxLife: 1.3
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
      p.vy += 260 * dt;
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

  function drawGearWheel(ctx, cx, cy, outerR, innerR, teeth, angle, fillTop, fillBot, ink) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    const toothStep = (Math.PI * 2) / teeth;
    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = i * toothStep;
      const a1 = a0 + toothStep * 0.16;
      const a2 = a0 + toothStep * 0.34;
      const a3 = a0 + toothStep * 0.56;
      const a4 = a0 + toothStep * 0.74;
      const p0x = Math.cos(a0) * innerR;
      const p0y = Math.sin(a0) * innerR;
      if (i === 0) ctx.moveTo(p0x, p0y);
      else ctx.lineTo(p0x, p0y);
      ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
      ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
      ctx.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
    }
    ctx.closePath();

    const g = ctx.createLinearGradient(-outerR, -outerR, outerR, outerR);
    g.addColorStop(0, fillTop);
    g.addColorStop(1, fillBot);
    ctx.fillStyle = g;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.fill();
    ctx.stroke();

    // Inner recessed bevel ring
    ctx.fillStyle = 'rgba(255, 250, 224, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, innerR * 0.78, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Decorative circular spokes/cutouts
    const holeCount = Math.min(6, Math.max(4, Math.floor(teeth / 2)));
    const holeDist = innerR * 0.5;
    const holeR = innerR * 0.17;
    for (let h = 0; h < holeCount; h++) {
      const ha = (h * Math.PI * 2) / holeCount;
      ctx.fillStyle = '#145868';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(Math.cos(ha) * holeDist, Math.sin(ha) * holeDist, holeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Center metallic hub cap
    ctx.fillStyle = '#dfe7ec';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, innerR * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#9aa8b3';
    ctx.beginPath();
    ctx.arc(0, 0, innerR * 0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawStarBadge(ctx, cx, cy, r, lit, time, ink) {
    ctx.save();
    if (lit) {
      const pulse = 0.76 + Math.sin(time * 6) * 0.24;
      const halo = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 2.1);
      halo.addColorStop(0, 'rgba(255, 240, 145, ' + (0.72 * pulse).toFixed(3) + ')');
      halo.addColorStop(1, 'rgba(255, 212, 72, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 2.1, 0, Math.PI * 2);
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
    ctx.fillStyle = lit ? '#ffd84c' : '#265a68';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.0;
    ctx.lineJoin = 'round';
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
   * MINIGAME 1: SPACE GEARS CRANK (3 turns per star -> 9 turns for 3 stars!)
   * ======================================================================= */
  function openGearsMinigame(opts) {
    close(false);
    const o = opts || {};
    const dom = getDom();
    if (!dom.overlay || !dom.canvas) return;
    const ctx = dom.canvas.getContext('2d');
    const INK = (window.LydiaGame.Constants && window.LydiaGame.Constants.INK) || '#3b2e35';
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;

    const TARGET_STARS = 3;
    const TURNS_PER_STAR = 3;
    const TOTAL_TARGET_TURNS = TARGET_STARS * TURNS_PER_STAR; // 9 full turns total so voice guidance never clips!
    const MAIN_CX = 216;
    const MAIN_CY = 198;
    const MAIN_OUTER = 112;
    const MAIN_INNER = 92;
    const CRANK_R = 74;

    const gState = {
      type: 'gears',
      time: 0,
      angle: -Math.PI * 0.25,
      totalAbsRad: 0,
      lastTickBucket: 0,
      litStars: 0,
      turnsPerStar: TURNS_PER_STAR,
      totalTargetTurns: TOTAL_TARGET_TURNS,
      dragging: false,
      pointerId: null,
      lastPointerAngle: 0,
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

    dom.overlay.dataset.game = 'gears';
    dom.overlay.classList.remove('is-hidden');
    if (dom.btnCharge) dom.btnCharge.classList.add('is-hidden');

    // Immediately speak kid-friendly instruction when opening Gears minigame!
    playPromptVoice(gState.audio, 'l6MgGearsStart', gState, { interrupt: true });

    function getCrankPos() {
      return {
        x: MAIN_CX + Math.cos(gState.angle) * CRANK_R,
        y: MAIN_CY + Math.sin(gState.angle) * CRANK_R
      };
    }

    function applyRotationDelta(dRad) {
      if (gState.completed) return;
      // Clamp extreme jump so pointer wrap or tap jitter can't cheat turns
      let delta = dRad;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      delta = Math.max(-0.55, Math.min(0.55, delta));
      if (Math.abs(delta) < 0.002) return;

      gState.angle += delta;
      gState.totalAbsRad += Math.abs(delta);

      // Tactile gear click sound every 60 degrees
      const tickBucket = Math.floor(gState.totalAbsRad / (Math.PI / 3));
      if (tickBucket > gState.lastTickBucket) {
        gState.lastTickBucket = tickBucket;
        if (gState.audio && typeof gState.audio.playSfx === 'function') {
          gState.audio.playSfx('gearSpin');
        }
      }

      const turns = gState.totalAbsRad / (Math.PI * 2);
      const wholeStars = Math.min(TARGET_STARS, Math.floor(turns / TURNS_PER_STAR + 0.001));
      if (wholeStars > gState.litStars) {
        gState.litStars = wholeStars;
        const starX = 412 + (wholeStars - 1) * 52;
        spawnConfetti(gState.particles, starX, 62, 14, ['#ffe382', '#ffd449', '#ffffff']);
        if (gState.audio && typeof gState.audio.playPickup === 'function') {
          gState.audio.playPickup();
        }
        if (wholeStars === 1) {
          playPromptVoice(gState.audio, 'l6MgGearsStar1', gState, { interrupt: false });
        } else if (wholeStars === 2) {
          playPromptVoice(gState.audio, 'l6MgGearsStar2', gState, { interrupt: false });
        }
      }

      if (turns >= TOTAL_TARGET_TURNS && !gState.completed) {
        gState.completed = true;
        gState.dragging = false;
        gState.completeTimer = 0;
        gState.queuedVoiceId = null;
        spawnConfetti(gState.particles, MAIN_CX, MAIN_CY, 26, ['#ffe382', '#ff9ec4', '#6fe0f2', '#ffffff']);
        spawnConfetti(gState.particles, 464, 62, 22, ['#ffe382', '#ffd449', '#ffffff']);
        if (gState.audio && typeof gState.audio.playPickup === 'function') {
          gState.audio.playPickup();
        }
      }
    }

    function onPointerDown(ev) {
      if (gState.completed) return;
      ev.preventDefault();
      const pt = clientToCanvas(dom.canvas, ev.clientX, ev.clientY);
      const crank = getCrankPos();
      const distHandle = Math.hypot(pt.x - crank.x, pt.y - crank.y);
      const distCenter = Math.hypot(pt.x - MAIN_CX, pt.y - MAIN_CY);
      // Generous kid-friendly grab zone: handle OR anywhere on the big yellow gear!
      if (distHandle <= 54 || (distCenter >= 22 && distCenter <= MAIN_OUTER + 28)) {
        gState.dragging = true;
        gState.pointerId = ev.pointerId;
        gState.lastPointerAngle = Math.atan2(pt.y - MAIN_CY, pt.x - MAIN_CX);
        if (dom.canvas.setPointerCapture) {
          try { dom.canvas.setPointerCapture(ev.pointerId); } catch (_) {}
        }
      }
    }

    function onPointerMove(ev) {
      if (!gState.dragging || gState.completed) return;
      if (gState.pointerId !== null && ev.pointerId !== gState.pointerId) return;
      ev.preventDefault();
      const pt = clientToCanvas(dom.canvas, ev.clientX, ev.clientY);
      const distCenter = Math.hypot(pt.x - MAIN_CX, pt.y - MAIN_CY);
      if (distCenter < 14) return;
      const curAngle = Math.atan2(pt.y - MAIN_CY, pt.x - MAIN_CX);
      const diff = curAngle - gState.lastPointerAngle;
      gState.lastPointerAngle = curAngle;
      applyRotationDelta(diff);
    }

    function onPointerUp(ev) {
      if (gState.pointerId !== null && ev.pointerId !== gState.pointerId) return;
      gState.dragging = false;
      gState.pointerId = null;
    }

    function onReplayClick() {
      playPromptVoice(gState.audio, 'l6MgGearsStart', gState);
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
      type: 'gears',
      state: gState,
      time: 0,
      // Exposed helper for automated QA / accessibility testing
      _applyRotationDelta: applyRotationDelta,
      update: function (dt) {
        gState.time += dt;
        stepParticles(gState.particles, dt);
        if (gState.completed) {
          gState.angle += dt * 4.5;
          gState.completeTimer += dt;
          const muted = Boolean(gState.audio && typeof gState.audio.isMuted === 'function' && gState.audio.isMuted());
          const voiceBusy = !muted && Boolean(gState.voicePlaying || gState.queuedVoiceId);
          if (gState.completeTimer >= 0.95 && (!voiceBusy || gState.completeTimer >= 10.0)) {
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

        // Deep-teal Space Playground steel housing backdrop
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#1e788c');
        bg.addColorStop(0.55, '#155c6d');
        bg.addColorStop(1, '#0e4250');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Subtle metallic riveted frame inside canvas
        if (P && typeof P.fillStrokeRounded === 'function') {
          P.fillStrokeRounded(ctx, 12, 12, w - 24, h - 24, 18, 'rgba(13, 55, 68, 0.45)', '#2f97ad', 2.4);
        }
        ctx.fillStyle = '#9ac6d2';
        [[28, 28], [w - 28, 28], [28, h - 28], [w - 28, h - 28]].forEach(function (rv) {
          ctx.beginPath();
          ctx.arc(rv[0], rv[1], 4.5, 0, Math.PI * 2);
          ctx.fill();
        });

        // Subtle glowing circular track behind main gear
        ctx.strokeStyle = 'rgba(255, 232, 148, 0.2)';
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.arc(MAIN_CX, MAIN_CY, CRANK_R, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Interlocking secondary gears (counter-rotating with exact tooth ratios!)
        drawGearWheel(ctx, 376, 152, 62, 48, 8, -gState.angle * 1.5 + 0.35, '#ffe078', '#e5a424', INK);
        drawGearWheel(ctx, 396, 272, 54, 41, 7, gState.angle * (12 / 7) + 0.2, '#ffd45e', '#d68f1e', INK);

        // Giant primary golden crank gear
        drawGearWheel(ctx, MAIN_CX, MAIN_CY, MAIN_OUTER, MAIN_INNER, 12, gState.angle, '#fff09c', '#f0aa24', INK);

        // Curved rotation arrow cue before player starts turning
        if (gState.totalAbsRad < 1.2 && !gState.completed) {
          const pulse = 0.55 + 0.45 * Math.sin(t * 5.0);
          ctx.save();
          ctx.globalAlpha = pulse;
          ctx.strokeStyle = '#fff5b8';
          ctx.lineWidth = 4.2;
          ctx.lineCap = 'round';
          const aStart = gState.angle + 0.38;
          const aEnd = gState.angle + 1.32;
          ctx.beginPath();
          ctx.arc(MAIN_CX, MAIN_CY, CRANK_R + 24, aStart, aEnd);
          ctx.stroke();
          // Arrowhead
          const ax = MAIN_CX + Math.cos(aEnd) * (CRANK_R + 24);
          const ay = MAIN_CY + Math.sin(aEnd) * (CRANK_R + 24);
          const tang = aEnd + Math.PI / 2;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax - Math.cos(tang - 0.55) * 14, ay - Math.sin(tang - 0.55) * 14);
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax - Math.cos(tang + 0.55) * 14, ay - Math.sin(tang + 0.55) * 14);
          ctx.stroke();
          ctx.restore();
        }

        // Steel crank arm connecting center hub to tactile red handle knob
        const crank = getCrankPos();
        ctx.save();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 15;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(MAIN_CX, MAIN_CY);
        ctx.lineTo(crank.x, crank.y);
        ctx.stroke();
        ctx.strokeStyle = '#dce5ec';
        ctx.lineWidth = 9.5;
        ctx.stroke();

        // Pulsing grab aura around crank handle
        if (!gState.completed) {
          const haloR = gState.dragging ? 34 : 30 + Math.sin(t * 5.4) * 4.5;
          ctx.fillStyle = gState.dragging ? 'rgba(255, 240, 148, 0.42)' : 'rgba(255, 232, 130, 0.28)';
          ctx.beginPath();
          ctx.arc(crank.x, crank.y, haloR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Chunky coral-red storybook crank knob
        const kg = ctx.createRadialGradient(crank.x - 6, crank.y - 6, 3, crank.x, crank.y, 22);
        kg.addColorStop(0, '#ff9a8b');
        kg.addColorStop(0.55, '#e85d52');
        kg.addColorStop(1, '#b8372e');
        ctx.fillStyle = kg;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(crank.x, crank.y, 21, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Glossy dot highlight on knob
        ctx.fillStyle = 'rgba(255, 250, 245, 0.72)';
        ctx.beginPath();
        ctx.ellipse(crank.x - 6, crank.y - 7, 6.5, 4, -0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Top-right 3 Rocket Star Indicators (1 star every 3 turns!)
        for (let s = 0; s < TARGET_STARS; s++) {
          drawStarBadge(ctx, 412 + s * 52, 62, 20, s < gState.litStars, t + s * 0.4, INK);
        }

        // Bottom-right circular progress gauge across all 9 turns
        const turnsPct = Math.min(1, gState.totalAbsRad / (Math.PI * 2 * TOTAL_TARGET_TURNS));
        const barX = 368;
        const barY = 336;
        const barW = 166;
        const barH = 18;
        if (P && typeof P.fillStrokeRounded === 'function') {
          P.fillStrokeRounded(ctx, barX, barY, barW, barH, 9, '#0e3b48', INK, 2.0);
          if (turnsPct > 0.01) {
            const fillW = Math.max(16, barW * turnsPct);
            const fg = ctx.createLinearGradient(barX, barY, barX + barW, barY);
            fg.addColorStop(0, '#ffe478');
            fg.addColorStop(1, '#ff9852');
            P.fillStrokeRounded(ctx, barX + 1, barY + 1, fillW - 2, barH - 2, 8, fg, INK, 1.4);
          }
        }

        drawParticles(ctx, gState.particles);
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
   * MINIGAME 2: SOLAR SYSTEM POWER-BAR JUMP (Hold & release in Saturn zone!)
   * ======================================================================= */
  function openJumpMinigame(opts) {
    close(false);
    const o = opts || {};
    const dom = getDom();
    if (!dom.overlay || !dom.canvas) return;
    const ctx = dom.canvas.getContext('2d');
    const INK = (window.LydiaGame.Constants && window.LydiaGame.Constants.INK) || '#3b2e35';
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art && window.LydiaGame.Art.Characters;
    const C = window.LydiaGame.Constants;

    const TARGET_MIN = 0.64;
    const TARGET_MAX = 0.88;
    const CHARGE_SPEED = 0.36; // Half-speed kid-friendly meter (~2.8s full rise, ~0.67s in star zone!)
    const MAX_CONSECUTIVE_FAILS = 5;

    const jState = {
      type: 'jump',
      time: 0,
      phase: 'ready', // 'ready' | 'charging' | 'jumping' | 'retryWait' | 'success'
      chargeTime: 0,
      power: 0,
      jumpTimer: 0,
      jumpDur: 0.92,
      jumpPeakHeight: 0,
      jumpResult: null, // 'low' | 'high' | 'perfect'
      consecutiveFails: 0,
      retryTimer: 0,
      successTimer: 0,
      particles: [],
      lastVoiceId: null,
      queuedVoiceId: null,
      voicePlaying: false,
      voiceGen: 0,
      skin: o.skin || 'classic',
      audio: o.audio || null,
      onComplete: o.onComplete || null
    };

    dom.overlay.dataset.game = 'jump';
    dom.overlay.classList.remove('is-hidden');
    if (dom.btnCharge) {
      dom.btnCharge.classList.remove('is-hidden');
      dom.btnCharge.textContent = '🚀 ⬆';
    }

    // Immediately speak kid-friendly instruction when opening Jump minigame!
    playPromptVoice(jState.audio, 'l6MgJumpStart', jState);

    function beginCharge(ev) {
      if (ev) ev.preventDefault();
      if (jState.phase !== 'ready') return;
      jState.phase = 'charging';
      jState.chargeTime = 0;
      jState.power = 0;
      if (dom.btnCharge) {
        dom.btnCharge.classList.add('is-charging');
        dom.btnCharge.textContent = '⚡ 🌟';
      }
    }

    function releaseCharge(ev) {
      if (ev) ev.preventDefault();
      if (jState.phase !== 'charging') return;
      if (dom.btnCharge) {
        dom.btnCharge.classList.remove('is-charging');
        dom.btnCharge.textContent = '🚀 ⬆';
      }
      jState.phase = 'jumping';
      jState.jumpTimer = 0;
      const p = jState.power;
      if (p >= TARGET_MIN && p <= TARGET_MAX) {
        jState.jumpResult = 'perfect';
        jState.jumpPeakHeight = 166; // Right up to Saturn's golden ring!
      } else if (p < TARGET_MIN) {
        jState.jumpResult = 'low';
        jState.jumpPeakHeight = 32 + p * 165;
      } else {
        jState.jumpResult = 'high';
        jState.jumpPeakHeight = 224; // Overshoots Saturn into the top stars!
      }
      if (jState.audio && typeof jState.audio.playSfx === 'function') {
        jState.audio.playSfx('boingJump');
      }
    }

    function onBtnPointerDown(ev) {
      if (dom.btnCharge && dom.btnCharge.setPointerCapture) {
        try { dom.btnCharge.setPointerCapture(ev.pointerId); } catch (_) {}
      }
      beginCharge(ev);
    }

    function onCanvasPointerDown(ev) {
      if (dom.canvas && dom.canvas.setPointerCapture) {
        try { dom.canvas.setPointerCapture(ev.pointerId); } catch (_) {}
      }
      beginCharge(ev);
    }

    function onKeyDown(ev) {
      if (ev.code === 'Space' && !ev.repeat) {
        beginCharge(ev);
      }
    }

    function onKeyUp(ev) {
      if (ev.code === 'Space') {
        releaseCharge(ev);
      }
    }

    function onReplayClick() {
      playPromptVoice(jState.audio, 'l6MgJumpStart', jState);
    }

    function onCloseClick() {
      close(true);
    }

    if (dom.btnCharge) {
      dom.btnCharge.addEventListener('pointerdown', onBtnPointerDown);
      dom.btnCharge.addEventListener('pointerup', releaseCharge);
      dom.btnCharge.addEventListener('pointercancel', releaseCharge);
    }
    dom.canvas.addEventListener('pointerdown', onCanvasPointerDown);
    dom.canvas.addEventListener('pointerup', releaseCharge);
    dom.canvas.addEventListener('pointercancel', releaseCharge);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    if (dom.btnReplay) dom.btnReplay.addEventListener('click', onReplayClick);
    if (dom.btnClose) dom.btnClose.addEventListener('click', onCloseClick);

    // Solar system reference planets along the jump chart (bottom -> top, pure visual icons!)
    const PLANETS = [
      { y: 294, r: 9, col: '#90c2e7', x: 112 },
      { y: 238, r: 8, col: '#e87a58', x: 96 },
      { y: 180, r: 15, col: '#e8b36d', x: 118 },
      { y: 112, r: 14, col: '#ffe27a', x: 224, saturn: true },
      { y: 54, r: 10, col: '#7ec8e8', x: 116 }
    ];

    activeGame = {
      type: 'jump',
      state: jState,
      time: 0,
      // Exposed helpers for automated QA testing
      _beginCharge: beginCharge,
      _releaseAtPower: function (p) {
        jState.phase = 'charging';
        jState.power = p;
        releaseCharge();
      },
      update: function (dt) {
        jState.time += dt;
        stepParticles(jState.particles, dt);

        if (jState.phase === 'charging') {
          jState.chargeTime += dt;
          // Gentle kid-friendly triangle bounce 0 -> 1 -> 0 (~2.78s full rise)
          const cycle = (jState.chargeTime * CHARGE_SPEED) % 2;
          const tri = cycle <= 1 ? cycle : 2 - cycle;
          jState.power = Math.max(0, Math.min(1, tri));
        } else if (jState.phase === 'jumping') {
          const prevU = jState.jumpTimer / jState.jumpDur;
          jState.jumpTimer += dt;
          const u = Math.min(1, jState.jumpTimer / jState.jumpDur);
          // At apex of perfect jump, burst golden Saturn ring sparkles & celebrate with voice!
          if (jState.jumpResult === 'perfect' && prevU < 0.5 && u >= 0.5) {
            spawnConfetti(jState.particles, 224, 112, 28, ['#ffe382', '#ff9ec4', '#6fe0f2', '#ffffff']);
            if (jState.audio && typeof jState.audio.playPickup === 'function') {
              jState.audio.playPickup();
            }
            playPromptVoice(jState.audio, 'l6MgJumpWin', jState);
          }
          if (u >= 1) {
            if (jState.jumpResult === 'perfect') {
              jState.consecutiveFails = 0;
              jState.phase = 'success';
              jState.successTimer = 0;
            } else {
              jState.consecutiveFails += 1;
              if (jState.consecutiveFails >= MAX_CONSECUTIVE_FAILS) {
                // Kid-friendly pity assist: auto-complete smoothly after 5 consecutive misses!
                jState.jumpResult = 'perfect';
                jState.phase = 'success';
                jState.successTimer = 0;
                spawnConfetti(jState.particles, 224, 112, 28, ['#ffe382', '#ff9ec4', '#6fe0f2', '#ffffff']);
                if (jState.audio && typeof jState.audio.playPickup === 'function') {
                  jState.audio.playPickup();
                }
                playPromptVoice(jState.audio, 'l6MgJumpWin', jState);
              } else {
                jState.phase = 'retryWait';
                jState.retryTimer = 0;
                // Speak clear voice guidance for too-low vs too-high attempts!
                playPromptVoice(
                  jState.audio,
                  jState.jumpResult === 'low' ? 'l6MgJumpLow' : 'l6MgJumpHigh',
                  jState
                );
              }
            }
          }
        } else if (jState.phase === 'retryWait') {
          jState.retryTimer += dt;
          if (jState.retryTimer >= 0.72) {
            jState.phase = 'ready';
            jState.power = 0;
          }
        } else if (jState.phase === 'success') {
          jState.successTimer += dt;
          const muted = Boolean(jState.audio && typeof jState.audio.isMuted === 'function' && jState.audio.isMuted());
          const voiceBusy = !muted && Boolean(jState.voicePlaying);
          if (jState.successTimer >= 1.05 && (!voiceBusy || jState.successTimer >= 10.0)) {
            const cb = jState.onComplete;
            close(false);
            if (typeof cb === 'function') cb();
          }
        }
      },
      render: function () {
        const w = dom.canvas.width;
        const h = dom.canvas.height;
        const t = jState.time;
        ctx.clearRect(0, 0, w, h);

        // Starry Deep-Navy Solar System Jump Mural Backdrop
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#131d42');
        bg.addColorStop(0.55, '#1d2d5c');
        bg.addColorStop(1, '#263b72');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Twinkling storybook background stars
        for (let i = 0; i < 28; i++) {
          const sx = ((i * 197 + 41) % (w - 140)) + 20;
          const sy = ((i * 113 + 29) % (h - 60)) + 18;
          const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.2 + i));
          ctx.fillStyle = 'rgba(255, 246, 200, ' + tw.toFixed(2) + ')';
          ctx.beginPath();
          ctx.arc(sx, sy, (i % 3 === 0) ? 2.1 : 1.3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Warm golden sun horizon glow at bottom of mural
        const sunG = ctx.createRadialGradient(224, h + 16, 12, 224, h + 16, 120);
        sunG.addColorStop(0, 'rgba(255, 222, 110, 0.72)');
        sunG.addColorStop(0.5, 'rgba(255, 190, 75, 0.22)');
        sunG.addColorStop(1, 'rgba(255, 190, 75, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, h - 120, w - 120, 120);

        // Ground launch pad
        ctx.fillStyle = '#334d7e';
        ctx.fillRect(0, 344, w, h - 344);
        ctx.strokeStyle = '#6ea8d6';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, 344);
        ctx.lineTo(w, 344);
        ctx.stroke();

        // Target Height Dashed Golden Line across Saturn!
        const saturnY = 112;
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 228, 116, 0.75)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(22, saturnY);
        ctx.lineTo(426, saturnY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Planets along the height chart (pure storybook art — zero text!)
        PLANETS.forEach(function (pl) {
          ctx.save();
          if (pl.saturn) {
            const pulse = 0.7 + 0.3 * Math.sin(t * 5);
            const sh = ctx.createRadialGradient(pl.x, pl.y, 8, pl.x, pl.y, 44);
            sh.addColorStop(0, 'rgba(255, 236, 130, ' + (0.62 * pulse).toFixed(2) + ')');
            sh.addColorStop(1, 'rgba(255, 236, 130, 0)');
            ctx.fillStyle = sh;
            ctx.beginPath();
            ctx.arc(pl.x, pl.y, 44, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = pl.col;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.arc(pl.x, pl.y, pl.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          if (pl.saturn) {
            // Iconic golden Saturn ring + pulsing star marker
            ctx.strokeStyle = '#fff0a8';
            ctx.lineWidth = 4.2;
            ctx.beginPath();
            ctx.ellipse(pl.x, pl.y, 28, 8.5, -0.22, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.4;
            ctx.stroke();
            drawStarBadge(ctx, pl.x + 44, pl.y, 12, true, t, INK);
          }
          ctx.restore();
        });

        // Live Lydia at launch pad (crouching while charging, soaring on release!)
        let lydiaLiftY = 0;
        let squashX = 1;
        let squashY = 1;
        let lydiaAnim = 'idle';
        if (jState.phase === 'charging') {
          const sq = jState.power * 0.16;
          squashX = 1 + sq * 0.7;
          squashY = 1 - sq;
        } else if (jState.phase === 'jumping') {
          const u = Math.min(1, jState.jumpTimer / jState.jumpDur);
          lydiaLiftY = Math.sin(u * Math.PI) * jState.jumpPeakHeight;
          lydiaAnim = 'happy';
          if (u < 0.18) {
            squashX = 0.92;
            squashY = 1.08;
          }
        } else if (jState.phase === 'success') {
          lydiaLiftY = Math.abs(Math.sin(t * 9)) * 18;
          lydiaAnim = 'happy';
        }

        if (Chars && typeof Chars.drawLydia === 'function' && C) {
          const mockState = {
            phase: 'playing',
            skin: jState.skin,
            pointer: { active: false },
            lydia: {
              x: 0,
              y: C.WALK_Y,
              faceDir: 1,
              animState: lydiaAnim,
              walkPhase: 0,
              animTimer: 0,
              poseId: 'minigame_lydia',
              motion: { speedNorm: 0, lean: 0, hairLag: 0, skirtSway: 0 }
            },
            speech: { speaker: null, talking: false, mouthOpen: 0, energy: 0, phase: 0 },
            plot: {}
          };
          ctx.save();
          ctx.translate(224, 344 - lydiaLiftY);
          ctx.scale(0.68 * squashX, 0.68 * squashY);
          ctx.translate(0, -C.WALK_Y);
          Chars.drawLydia(ctx, mockState, t, {});
          ctx.restore();
        }

        // Right-side Giant Vertical Power Charge Meter
        const mx = 456;
        const my = 40;
        const mw = 48;
        const mh = 290;

        // Meter dark outer casing
        if (P && typeof P.fillStrokeRounded === 'function') {
          P.fillStrokeRounded(ctx, mx - 6, my - 6, mw + 12, mh + 12, 16, '#14224a', '#6ea8d6', 2.4);
          P.fillStrokeRounded(ctx, mx, my, mw, mh, 12, '#0c1532', INK, 2.0);
        }

        // Highlighted Golden Star Target Zone inside the tube (66%..86%)
        const zTop = my + mh * (1 - TARGET_MAX);
        const zBot = my + mh * (1 - TARGET_MIN);
        const zH = zBot - zTop;
        ctx.save();
        ctx.fillStyle = 'rgba(255, 222, 92, 0.34)';
        ctx.fillRect(mx + 2, zTop, mw - 4, zH);
        // Red overcharge danger zone above target
        ctx.fillStyle = 'rgba(242, 102, 102, 0.24)';
        ctx.fillRect(mx + 2, my + 2, mw - 4, zTop - my - 2);
        // Crisp glowing golden borders around target sweet spot
        ctx.strokeStyle = '#ffe478';
        ctx.lineWidth = 2.8;
        ctx.strokeRect(mx + 1, zTop, mw - 2, zH);
        ctx.restore();

        // Live rising energy bar fill!
        if (jState.power > 0.005) {
          const fillH = mh * jState.power;
          const fillY = my + mh - fillH;
          const inZone = jState.power >= TARGET_MIN && jState.power <= TARGET_MAX;
          const overZone = jState.power > TARGET_MAX;
          const fg = ctx.createLinearGradient(mx, my + mh, mx, my);
          fg.addColorStop(0, '#5ad2f4');
          fg.addColorStop(0.55, '#7de6a8');
          fg.addColorStop(0.75, '#ffe066');
          fg.addColorStop(1, '#ff6e6e');
          ctx.save();
          ctx.beginPath();
          if (P && typeof P.roundedRect === 'function') P.roundedRect(ctx, mx + 3, my + 3, mw - 6, mh - 6, 9);
          else ctx.rect(mx + 3, my + 3, mw - 6, mh - 6);
          ctx.clip();
          ctx.fillStyle = fg;
          ctx.fillRect(mx + 2, fillY, mw - 4, fillH + 2);
          ctx.restore();

          // Glowing horizontal indicator needle
          ctx.save();
          ctx.fillStyle = inZone ? '#fff6b0' : (overZone ? '#ff9e9e' : '#ffffff');
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(mx - 12, fillY);
          ctx.lineTo(mx + 4, fillY - 6);
          ctx.lineTo(mx + 4, fillY + 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Prominent glowing golden 5-point Star right inside the target zone ("星星的位置"!)
        drawStarBadge(ctx, mx + mw / 2, zTop + zH / 2, 13.5, true, t + 0.5, INK);

        drawParticles(ctx, jState.particles);
      },
      teardown: function () {
        if (dom.btnCharge) {
          dom.btnCharge.removeEventListener('pointerdown', onBtnPointerDown);
          dom.btnCharge.removeEventListener('pointerup', releaseCharge);
          dom.btnCharge.removeEventListener('pointercancel', releaseCharge);
        }
        dom.canvas.removeEventListener('pointerdown', onCanvasPointerDown);
        dom.canvas.removeEventListener('pointerup', releaseCharge);
        dom.canvas.removeEventListener('pointercancel', releaseCharge);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        if (dom.btnReplay) dom.btnReplay.removeEventListener('click', onReplayClick);
        if (dom.btnClose) dom.btnClose.removeEventListener('click', onCloseClick);
      }
    };

    startLoop();
  }

  window.LydiaGame.Content.Level6ParkMinigames = {
    openGearsMinigame: openGearsMinigame,
    openJumpMinigame: openJumpMinigame,
    close: close,
    isOpen: isOpen,
    getActive: function () { return activeGame; }
  };
})();
