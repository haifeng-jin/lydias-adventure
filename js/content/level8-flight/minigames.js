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
      const spd = 80 + Math.random() * 160;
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

  function drawStarShape(ctx, cx, cy, outerR, innerR) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawStarBadge(ctx, cx, cy, r, lit, time, ink) {
    ctx.save();
    if (lit) {
      const pulse = 0.78 + Math.sin(time * 5.8) * 0.22;
      const halo = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 2.0);
      halo.addColorStop(0, 'rgba(255, 240, 145, ' + (0.72 * pulse).toFixed(3) + ')');
      halo.addColorStop(1, 'rgba(255, 212, 72, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.translate(cx, cy);
    if (lit) ctx.rotate(Math.sin(time * 3.0) * 0.12);
    drawStarShape(ctx, 0, 0, r, r * 0.48);
    ctx.fillStyle = lit ? '#ffd84c' : '#8cb5cf';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.0;
    ctx.lineJoin = 'round';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawCuteBunnySticker(ctx, cx, cy, scale, ink) {
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    // White sticker border glow
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    // Left & right bunny ears
    ctx.beginPath();
    ctx.ellipse(-4.5, -11, 3.6, 8.2, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(4.5, -11, 3.6, 8.2, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Pink inner ears
    ctx.fillStyle = '#ff9ec4';
    ctx.beginPath();
    ctx.ellipse(-4.5, -11, 1.8, 5.2, -0.18, 0, Math.PI * 2);
    ctx.ellipse(4.5, -11, 1.8, 5.2, 0.18, 0, Math.PI * 2);
    ctx.fill();
    // Round pink bunny face
    ctx.fillStyle = '#ffc6dd';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10.5, 9.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cute eyes, rosy cheeks & tiny smile
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(-3.6, -1.0, 1.5, 0, Math.PI * 2);
    ctx.arc(3.6, -1.0, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff85b3';
    ctx.beginPath();
    ctx.ellipse(-6.2, 1.8, 2.0, 1.2, 0, 0, Math.PI * 2);
    ctx.ellipse(6.2, 1.8, 2.0, 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 1.5, 2.3, 0.2, Math.PI - 0.2);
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
   * MINIGAME 1: AIRPLANE SEATBELT BUCKLE (Tap OR Drag to auto-snap shut!)
   * ======================================================================= */
  function openSeatbeltMinigame(opts) {
    close(false);
    const o = opts || {};
    const dom = getDom();
    if (!dom.overlay || !dom.canvas) return;
    const ctx = dom.canvas.getContext('2d');
    const INK = (window.LydiaGame.Constants && window.LydiaGame.Constants.INK) || '#3b2e35';
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;

    const CY = 198;
    const BUCKLE_X = 202;
    const SNAP_X = 266;
    const START_X = 414;

    const bState = {
      type: 'seatbelt',
      time: 0,
      tongueX: START_X,
      dragging: false,
      pointerId: null,
      dragOffsetX: 0,
      dragMoved: false,
      autoSnapping: false,
      completed: false,
      completeTimer: 0,
      snapBounce: 0,
      particles: [],
      lastVoiceId: null,
      queuedVoiceId: null,
      voicePlaying: false,
      voiceGen: 0,
      audio: o.audio || null,
      onComplete: o.onComplete || null
    };

    dom.overlay.dataset.game = 'seatbelt';
    dom.overlay.classList.remove('is-hidden');
    if (dom.btnCharge) dom.btnCharge.classList.add('is-hidden');

    playPromptVoice(bState.audio, 'l8FlMgBeltStart', bState, { interrupt: true });

    function completeSnap() {
      if (bState.completed) return;
      bState.completed = true;
      bState.dragging = false;
      bState.autoSnapping = false;
      bState.tongueX = SNAP_X;
      bState.snapBounce = 1.0;
      bState.completeTimer = 0;
      spawnConfetti(bState.particles, BUCKLE_X + 54, CY, 32, ['#ffe382', '#ff9ec4', '#6fe0f2', '#a8f0a5', '#ffffff']);
      if (bState.audio) {
        if (typeof bState.audio.playSfx === 'function') {
          bState.audio.playSfx('gemPlace');
        } else if (typeof bState.audio.playPickup === 'function') {
          bState.audio.playPickup();
        }
      }
      playPromptVoice(bState.audio, 'l8FlMgBeltWin', bState, { interrupt: true });
    }

    function onPointerDown(ev) {
      if (bState.completed) return;
      ev.preventDefault();
      const pt = clientToCanvas(dom.canvas, ev.clientX, ev.clientY);
      const distTongue = Math.hypot(pt.x - bState.tongueX, pt.y - CY);
      const distBuckle = Math.hypot(pt.x - BUCKLE_X, pt.y - CY);

      if (distTongue <= 96 || (pt.x >= bState.tongueX - 70 && pt.x <= 540 && Math.abs(pt.y - CY) <= 80)) {
        bState.dragging = true;
        bState.dragMoved = false;
        bState.pointerId = ev.pointerId;
        bState.dragOffsetX = bState.tongueX - pt.x;
        if (dom.canvas.setPointerCapture) {
          try { dom.canvas.setPointerCapture(ev.pointerId); } catch (_) {}
        }
      } else if (distBuckle <= 96) {
        // Super kid-friendly: tapping directly on the buckle also auto-snaps the seatbelt!
        bState.autoSnapping = true;
      }
    }

    function onPointerMove(ev) {
      if (!bState.dragging || bState.completed) return;
      if (bState.pointerId !== null && ev.pointerId !== bState.pointerId) return;
      ev.preventDefault();
      const pt = clientToCanvas(dom.canvas, ev.clientX, ev.clientY);
      const nextX = Math.max(SNAP_X, Math.min(START_X + 26, pt.x + bState.dragOffsetX));
      if (Math.abs(nextX - bState.tongueX) > 3) {
        bState.dragMoved = true;
      }
      bState.tongueX = nextX;
      // Generous magnetic auto-snap once pulled close to the buckle!
      if (bState.tongueX <= SNAP_X + 76) {
        bState.dragging = false;
        bState.autoSnapping = true;
      }
    }

    function onPointerUp(ev) {
      if (bState.pointerId !== null && ev.pointerId !== bState.pointerId) return;
      const wasDragging = bState.dragging;
      bState.dragging = false;
      bState.pointerId = null;
      if (wasDragging && !bState.completed) {
        // Super kid-friendly: even a quick tap on the metal tongue smoothly auto-snaps it!
        if (!bState.dragMoved || bState.tongueX < START_X - 24) {
          bState.autoSnapping = true;
        }
      }
    }

    function onReplayClick() {
      playPromptVoice(bState.audio, 'l8FlMgBeltStart', bState, { interrupt: true });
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
      type: 'seatbelt',
      state: bState,
      time: 0,
      _triggerSnap: function () { bState.autoSnapping = true; },
      update: function (dt) {
        bState.time += dt;
        stepParticles(bState.particles, dt);

        if (bState.autoSnapping && !bState.completed) {
          bState.tongueX -= 520 * dt;
          if (bState.tongueX <= SNAP_X) {
            completeSnap();
          }
        }
        if (bState.snapBounce > 0) {
          bState.snapBounce = Math.max(0, bState.snapBounce - dt * 2.6);
        }
        if (bState.completed) {
          bState.completeTimer += dt;
          const muted = Boolean(bState.audio && typeof bState.audio.isMuted === 'function' && bState.audio.isMuted());
          const voiceBusy = !muted && Boolean(bState.voicePlaying);
          if (bState.completeTimer >= 1.35 && (!voiceBusy || bState.completeTimer >= 10.0)) {
            const cb = bState.onComplete;
            close(false);
            if (typeof cb === 'function') cb();
          }
        }
      },
      render: function () {
        const w = dom.canvas.width;
        const h = dom.canvas.height;
        const t = bState.time;
        ctx.clearRect(0, 0, w, h);

        // Cozy sky-blue quilted airplane seat backdrop
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#5a97c7');
        bg.addColorStop(0.55, '#437eae');
        bg.addColorStop(1, '#31628c');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Soft quilted cushion stitch diamonds
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 250, 236, 0.14)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        for (let gx = -80; gx < w + 80; gx += 76) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx + 140, h);
          ctx.moveTo(gx + 140, 0);
          ctx.lineTo(gx, h);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.restore();

        // Warm cream storybook border frame inside canvas
        if (P && typeof P.fillStrokeRounded === 'function') {
          P.fillStrokeRounded(ctx, 14, 14, w - 28, h - 28, 22, 'rgba(255, 252, 244, 0.08)', 'rgba(255, 248, 228, 0.45)', 2.4);
        }

        const bounceScale = 1 + Math.sin(bState.snapBounce * Math.PI) * 0.08;
        const floatY = bState.completed ? 0 : Math.sin(t * 3.2) * 2.5;

        ctx.save();
        ctx.translate(w / 2, CY);
        ctx.scale(bounceScale, bounceScale);
        ctx.translate(-w / 2, -CY);

        // Left woven navy seatbelt strap (from left edge into buckle)
        const strapH = 66;
        const leftStrapGrad = ctx.createLinearGradient(0, CY - strapH / 2, 0, CY + strapH / 2);
        leftStrapGrad.addColorStop(0, '#364d75');
        leftStrapGrad.addColorStop(0.5, '#253859');
        leftStrapGrad.addColorStop(1, '#1b2944');
        ctx.fillStyle = leftStrapGrad;
        ctx.fillRect(0, CY - strapH / 2, BUCKLE_X - 42, strapH);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, CY - strapH / 2);
        ctx.lineTo(BUCKLE_X - 42, CY - strapH / 2);
        ctx.moveTo(0, CY + strapH / 2);
        ctx.lineTo(BUCKLE_X - 42, CY + strapH / 2);
        ctx.stroke();
        // Woven ribbed stripe accents on left strap
        ctx.strokeStyle = 'rgba(255, 245, 220, 0.16)';
        ctx.lineWidth = 2;
        for (let sy = CY - 20; sy <= CY + 20; sy += 10) {
          ctx.beginPath();
          ctx.moveTo(0, sy);
          ctx.lineTo(BUCKLE_X - 45, sy);
          ctx.stroke();
        }

        // Right woven navy seatbelt strap (attached to movable tongue)
        const tx = bState.tongueX;
        const ty = CY + (bState.dragging ? 0 : floatY);
        ctx.fillStyle = leftStrapGrad;
        ctx.fillRect(tx + 28, ty - strapH / 2, w - (tx + 28), strapH);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(tx + 28, ty - strapH / 2);
        ctx.lineTo(w, ty - strapH / 2);
        ctx.moveTo(tx + 28, ty + strapH / 2);
        ctx.lineTo(w, ty + strapH / 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 245, 220, 0.16)';
        ctx.lineWidth = 2;
        for (let sy = ty - 20; sy <= ty + 20; sy += 10) {
          ctx.beginPath();
          ctx.moveTo(tx + 32, sy);
          ctx.lineTo(w, sy);
          ctx.stroke();
        }

        // Pulsing golden guide halo & directional arrow BEFORE snap
        if (!bState.completed) {
          const pulse = 0.55 + 0.45 * Math.sin(t * 5.0);
          // Warm glow behind tongue
          const halo = ctx.createRadialGradient(tx - 6, ty, 12, tx - 6, ty, 78);
          halo.addColorStop(0, 'rgba(255, 236, 138, ' + (0.45 * pulse).toFixed(3) + ')');
          halo.addColorStop(1, 'rgba(255, 212, 72, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(tx - 6, ty, 78, 0, Math.PI * 2);
          ctx.fill();

          // Friendly bouncing left-pointing golden arrow between tongue & buckle
          if (tx > SNAP_X + 68) {
            const arrowBob = Math.sin(t * 6.0) * 7;
            const ax = (BUCKLE_X + 58 + tx - 56) / 2 + arrowBob;
            const ay = CY - 82;
            ctx.save();
            ctx.fillStyle = '#ffe278';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 2.4;
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(ax - 24, ay);
            ctx.lineTo(ax - 2, ay - 16);
            ctx.lineTo(ax - 2, ay - 7);
            ctx.lineTo(ax + 24, ay - 7);
            ctx.lineTo(ax + 24, ay + 7);
            ctx.lineTo(ax - 2, ay + 7);
            ctx.lineTo(ax - 2, ay + 16);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        }

        // RIGHT PIECE: Gleaming Brushed-Silver Metal Seatbelt Tongue
        ctx.save();
        ctx.translate(tx, ty);
        const tongueGrad = ctx.createLinearGradient(0, -42, 0, 42);
        tongueGrad.addColorStop(0, '#f5f9fc');
        tongueGrad.addColorStop(0.45, '#cfdce6');
        tongueGrad.addColorStop(1, '#98aab8');
        // Insert blade extending left
        if (P && typeof P.fillStrokeRounded === 'function') {
          P.fillStrokeRounded(ctx, -64, -27, 74, 54, 12, tongueGrad, INK, 2.8);
          // Rectangular locking cutout hole in the metal blade
          P.fillStrokeRounded(ctx, -46, -13, 24, 26, 5, '#3b6d96', INK, 2.2);
          // Chunky rounded collar gripping the right strap
          P.fillStrokeRounded(ctx, -2, -40, 42, 80, 14, tongueGrad, INK, 2.8);
          // Strap slot slit
          P.fillStrokeRounded(ctx, 18, -30, 12, 60, 4, '#243554', INK, 1.8);
        }
        // Glossy metallic sheen highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath();
        ctx.ellipse(-18, -16, 18, 4.5, -0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // LEFT PIECE: Giant Friendly Airplane Seatbelt Buckle Housing (overlaps blade cleanly!)
        ctx.save();
        ctx.translate(BUCKLE_X, CY);
        const bodyGrad = ctx.createLinearGradient(0, -52, 0, 52);
        bodyGrad.addColorStop(0, '#eef4f8');
        bodyGrad.addColorStop(0.42, '#c8d6e2');
        bodyGrad.addColorStop(1, '#8c9fae');
        if (P && typeof P.fillStrokeRounded === 'function') {
          // Outer metal frame
          P.fillStrokeRounded(ctx, -56, -48, 118, 96, 18, bodyGrad, INK, 3.0);
          // Dark entry slot on right side of buckle
          P.fillStrokeRounded(ctx, 50, -30, 14, 60, 5, '#253549', INK, 2.0);
          // Raised lift-flap cover with brushed gleam
          const flapGrad = ctx.createLinearGradient(-44, -38, 44, 38);
          flapGrad.addColorStop(0, '#ffffff');
          flapGrad.addColorStop(0.5, '#dde6ee');
          flapGrad.addColorStop(1, '#aab8c5');
          P.fillStrokeRounded(ctx, -44, -38, 90, 76, 13, flapGrad, INK, 2.4);
        }

        // Cute embossed miniature airplane icon on buckle flap (zero text!)
        ctx.save();
        ctx.fillStyle = bState.completed ? '#48a868' : '#5882ab';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.quadraticCurveTo(14, -6, 2, -5);
        ctx.lineTo(-8, -22);
        ctx.lineTo(-14, -22);
        ctx.lineTo(-9, -5);
        ctx.lineTo(-20, -4);
        ctx.lineTo(-25, -12);
        ctx.lineTo(-29, -12);
        ctx.lineTo(-26, 0);
        ctx.lineTo(-29, 12);
        ctx.lineTo(-25, 12);
        ctx.lineTo(-20, 4);
        ctx.lineTo(-9, 5);
        ctx.lineTo(-14, 22);
        ctx.lineTo(-8, 22);
        ctx.lineTo(2, 5);
        ctx.quadraticCurveTo(14, 6, 22, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.restore();

        ctx.restore(); // bounce transform

        // Celebration glowing golden star badge when snapped!
        if (bState.completed) {
          drawStarBadge(ctx, w / 2, 74, 28, true, t, INK);
        } else {
          // Top subtle golden star waiting to light up
          drawStarBadge(ctx, w / 2, 66, 20, false, t, INK);
        }

        drawParticles(ctx, bState.particles);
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
   * MINIGAME 2: MAGICAL WINDOW CLOUDS (Tap 3 fluffy clouds -> Bunny, Dino, Rainbow!)
   * ======================================================================= */
  function openCloudsMinigame(opts) {
    close(false);
    const o = opts || {};
    const dom = getDom();
    if (!dom.overlay || !dom.canvas) return;
    const ctx = dom.canvas.getContext('2d');
    const INK = (window.LydiaGame.Constants && window.LydiaGame.Constants.INK) || '#3b2e35';
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;

    const cState = {
      type: 'clouds',
      time: 0,
      clouds: [
        { id: 'bunny', baseX: 175, baseY: 162, driftR: 18, speed: 0.75, phase: 0.2, morphed: false, morphAnim: 0 },
        { id: 'dino', baseX: 300, baseY: 256, driftR: 22, speed: 0.65, phase: 2.1, morphed: false, morphAnim: 0 },
        { id: 'rainbow', baseX: 382, baseY: 146, driftR: 18, speed: 0.70, phase: 4.0, morphed: false, morphAnim: 0 }
      ],
      morphedCount: 0,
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

    dom.overlay.dataset.game = 'clouds';
    dom.overlay.classList.remove('is-hidden');
    if (dom.btnCharge) dom.btnCharge.classList.add('is-hidden');

    playPromptVoice(cState.audio, 'l8FlMgCloudStart', cState, { interrupt: true });

    function getCloudPos(cl) {
      return {
        x: cl.baseX + Math.sin(cState.time * cl.speed + cl.phase) * cl.driftR,
        y: cl.baseY + Math.cos(cState.time * cl.speed * 1.3 + cl.phase) * 7
      };
    }

    function morphCloud(cl) {
      if (!cl || cl.morphed || cState.completed) return;
      cl.morphed = true;
      cl.morphAnim = 0.01;
      cState.morphedCount += 1;
      const pos = getCloudPos(cl);
      spawnConfetti(cState.particles, pos.x, pos.y, 24, ['#ffe382', '#ff9ec4', '#7ce6ff', '#b5f59e', '#ffffff']);
      if (cState.audio) {
        if (typeof cState.audio.playSfx === 'function') {
          cState.audio.playSfx('dreamTransform');
        } else if (typeof cState.audio.playPickup === 'function') {
          cState.audio.playPickup();
        }
      }
      if (cState.morphedCount >= 3) {
        cState.completed = true;
        cState.completeTimer = 0;
        spawnConfetti(cState.particles, 280, 190, 34, ['#ffe382', '#ff9ec4', '#7ce6ff', '#d4a6ff', '#ffffff']);
        playPromptVoice(cState.audio, 'l8FlMgCloudWin', cState, { interrupt: true });
      } else {
        playPromptVoice(cState.audio, 'l8FlMgCloudPop', cState, { interrupt: false });
      }
    }

    function onPointerDown(ev) {
      if (cState.completed) return;
      ev.preventDefault();
      const pt = clientToCanvas(dom.canvas, ev.clientX, ev.clientY);
      let best = null;
      let bestDist = 82; // generous kid-friendly tap radius!
      for (let i = 0; i < cState.clouds.length; i++) {
        const cl = cState.clouds[i];
        if (cl.morphed) continue;
        const pos = getCloudPos(cl);
        const d = Math.hypot(pt.x - pos.x, pt.y - pos.y);
        if (d < bestDist) {
          bestDist = d;
          best = cl;
        }
      }
      if (best) {
        morphCloud(best);
      }
    }

    function onReplayClick() {
      playPromptVoice(cState.audio, 'l8FlMgCloudStart', cState, { interrupt: true });
    }

    function onCloseClick() {
      close(true);
    }

    dom.canvas.addEventListener('pointerdown', onPointerDown);
    if (dom.btnReplay) dom.btnReplay.addEventListener('click', onReplayClick);
    if (dom.btnClose) dom.btnClose.addEventListener('click', onCloseClick);

    function drawFluffyMarshmallowCloud(ctx, x, y, t, seed) {
      ctx.save();
      ctx.translate(x, y);
      // Warm shimmer halo inviting taps
      const pulse = 0.55 + 0.45 * Math.sin(t * 4.5 + seed);
      const halo = ctx.createRadialGradient(0, 0, 18, 0, 0, 68);
      halo.addColorStop(0, 'rgba(255, 250, 210, ' + (0.48 * pulse).toFixed(3) + ')');
      halo.addColorStop(1, 'rgba(255, 250, 210, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 68, 0, Math.PI * 2);
      ctx.fill();

      // Fluffy pillow cloud silhouette
      ctx.fillStyle = '#fffdf9';
      ctx.strokeStyle = '#6b94ba';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-28, 8, 22, Math.PI * 0.5, Math.PI * 1.55);
      ctx.arc(-8, -10, 27, Math.PI * 1.05, Math.PI * 1.92);
      ctx.arc(24, -4, 23, Math.PI * 1.25, Math.PI * 0.25);
      ctx.arc(28, 12, 18, Math.PI * 1.75, Math.PI * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Soft bottom cloud shadow
      ctx.fillStyle = 'rgba(182, 216, 245, 0.42)';
      ctx.beginPath();
      ctx.ellipse(2, 18, 38, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Little golden sparkle star perched on cloud
      if (P && typeof P.drawFourPointStar === 'function') {
        P.drawFourPointStar(ctx, 28, -22, 6 + pulse * 3, '#ffe378');
      }
      ctx.restore();
    }

    function drawBunnyCloud(ctx, x, y, anim, t) {
      const pop = 0.65 + 0.35 * Math.min(1, anim) + Math.sin(Math.min(1, anim) * Math.PI) * 0.16;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(pop, pop);
      ctx.rotate(Math.sin(t * 2.8) * 0.05);

      // Fluffy bunny ears
      ctx.fillStyle = '#fffdfb';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(-14, -34, 9.5, 22, -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(10, -35, 9.5, 22, 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Pink inner ears
      ctx.fillStyle = '#ffb5d2';
      ctx.beginPath();
      ctx.ellipse(-14, -33, 4.8, 13.5, -0.18, 0, Math.PI * 2);
      ctx.ellipse(10, -34, 4.8, 13.5, 0.16, 0, Math.PI * 2);
      ctx.fill();

      // Cotton bunny body + tail + head cloud puffs
      ctx.fillStyle = '#fffdfb';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(32, 16, 11, 0, Math.PI * 2); // fluffy tail
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(6, 14, 30, 22, 0, 0, Math.PI * 2); // body
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-6, -8, 25, 22, 0, 0, Math.PI * 2); // head
      ctx.fill();
      ctx.stroke();

      // Happy smiling face & rosy cheeks
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-14, -10, 3.6, Math.PI + 0.3, -0.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(2, -10, 3.6, Math.PI + 0.3, -0.3);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 148, 185, 0.55)';
      ctx.beginPath();
      ctx.ellipse(-20, -4, 4.8, 2.8, 0, 0, Math.PI * 2);
      ctx.ellipse(8, -4, 4.8, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c95c78';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(-6, -4, 4.2, 0.15, Math.PI - 0.15);
      ctx.stroke();
      ctx.restore();
    }

    function drawDinoCloud(ctx, x, y, anim, t) {
      const pop = 0.65 + 0.35 * Math.min(1, anim) + Math.sin(Math.min(1, anim) * Math.PI) * 0.16;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(pop, pop);
      ctx.rotate(Math.sin(t * 2.5 + 1.2) * 0.04);

      // Cute mint-tinted dorsal spikes along back
      ctx.fillStyle = '#9be8c2';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      [[-24, -22], [-12, -28], [2, -24], [14, -14], [24, -2]].forEach(function (sp) {
        ctx.beginPath();
        ctx.arc(sp[0], sp[1], 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Fluffy friendly dinosaur cloud silhouette
      ctx.fillStyle = '#f5fff9';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      // Snout & head on left, round belly, cute tail on right
      ctx.moveTo(-42, -16);
      ctx.bezierCurveTo(-48, -32, -22, -38, -12, -20);
      ctx.bezierCurveTo(6, -18, 22, -4, 42, 4);
      ctx.quadraticCurveTo(48, 12, 34, 18);
      ctx.quadraticCurveTo(18, 28, -8, 26);
      ctx.quadraticCurveTo(-30, 26, -34, 8);
      ctx.quadraticCurveTo(-46, 2, -42, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cute tummy cloud patch
      ctx.fillStyle = '#d5f7e6';
      ctx.beginPath();
      ctx.ellipse(-6, 12, 16, 10, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Happy eye, rosy cheek & friendly smile
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(-28, -19, 3.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-29, -20.2, 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 160, 180, 0.5)';
      ctx.beginPath();
      ctx.ellipse(-22, -13, 4.5, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-33, -12, 5.5, 0.15, Math.PI * 0.78);
      ctx.stroke();
      ctx.restore();
    }

    function drawRainbowCloud(ctx, x, y, anim, t) {
      const pop = 0.65 + 0.35 * Math.min(1, anim) + Math.sin(Math.min(1, anim) * Math.PI) * 0.15;
      ctx.save();
      ctx.translate(x, y + 10);
      ctx.scale(pop, pop);

      const bands = ['#ff7d7d', '#ffb35c', '#ffe46b', '#86e39b', '#73ccf8', '#a896ff'];
      for (let i = 0; i < bands.length; i++) {
        ctx.strokeStyle = bands[i];
        ctx.lineWidth = 6.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 8, 54 - i * 5.8, Math.PI, 0, false);
        ctx.stroke();
      }
      // Subtle outer ink rim on rainbow
      ctx.strokeStyle = 'rgba(59, 46, 53, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 8, 57.5, Math.PI, 0, false);
      ctx.stroke();

      // Two cute cloud puffs anchoring each rainbow foot
      [[-46, 10], [46, 10]].forEach(function (pt) {
        ctx.fillStyle = '#fffdf9';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(pt[0] - 10, pt[1] + 2, 12, 0, Math.PI * 2);
        ctx.arc(pt[0] + 2, pt[1] - 4, 14, 0, Math.PI * 2);
        ctx.arc(pt[0] + 13, pt[1] + 2, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Twinkling sparkle stars around rainbow
      if (P && typeof P.drawFourPointStar === 'function') {
        const tw = 0.65 + 0.35 * Math.sin(t * 5.5);
        P.drawFourPointStar(ctx, -32, -40, 7 * tw, '#fff29c');
        P.drawFourPointStar(ctx, 36, -34, 8 * tw, '#ffe278');
      }
      ctx.restore();
    }

    activeGame = {
      type: 'clouds',
      state: cState,
      time: 0,
      _morphAll: function () {
        for (let i = 0; i < cState.clouds.length; i++) {
          morphCloud(cState.clouds[i]);
        }
      },
      update: function (dt) {
        cState.time += dt;
        stepParticles(cState.particles, dt);
        for (let i = 0; i < cState.clouds.length; i++) {
          const cl = cState.clouds[i];
          if (cl.morphed && cl.morphAnim < 1) {
            cl.morphAnim = Math.min(1, cl.morphAnim + dt * 3.2);
          }
        }
        if (cState.completed) {
          cState.completeTimer += dt;
          const muted = Boolean(cState.audio && typeof cState.audio.isMuted === 'function' && cState.audio.isMuted());
          const voiceBusy = !muted && Boolean(cState.voicePlaying);
          if (cState.completeTimer >= 1.55 && (!voiceBusy || cState.completeTimer >= 10.0)) {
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

        // Warm airplane interior wall surrounding the giant oval window
        const wallGrad = ctx.createLinearGradient(0, 0, 0, h);
        wallGrad.addColorStop(0, '#f5efe4');
        wallGrad.addColorStop(1, '#dfd5c5');
        ctx.fillStyle = wallGrad;
        ctx.fillRect(0, 0, w, h);

        // Clip inside giant rounded oval window opening
        ctx.save();
        ctx.beginPath();
        if (P && typeof P.roundedRect === 'function') {
          P.roundedRect(ctx, 32, 22, w - 64, h - 44, 145);
        } else {
          ctx.rect(32, 22, w - 64, h - 44);
        }
        ctx.clip();

        // Sparkling summer high-altitude blue sky
        const sky = ctx.createLinearGradient(0, 22, 0, h - 22);
        sky.addColorStop(0, '#4ea6e8');
        sky.addColorStop(0.55, '#8fd3fa');
        sky.addColorStop(1, '#dff4ff');
        ctx.fillStyle = sky;
        ctx.fillRect(32, 22, w - 64, h - 44);

        // Warm golden sun in upper-left sky
        ctx.fillStyle = 'rgba(255, 244, 178, 0.36)';
        ctx.beginPath();
        ctx.arc(118, 86, 62, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff0a3';
        ctx.beginPath();
        ctx.arc(118, 86, 30, 0, Math.PI * 2);
        ctx.fill();

        // Soft distant cloud sea along lower horizon
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        for (let i = 0; i < 9; i++) {
          const cx = 60 + i * 62 + Math.sin(t * 0.4 + i) * 8;
          ctx.beginPath();
          ctx.arc(cx, h - 28, 44, 0, Math.PI * 2);
          ctx.fill();
        }

        // Sleek silver airplane wingtip visible in lower-right window corner
        ctx.fillStyle = '#dfe7f0';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(w - 22, h - 78);
        ctx.lineTo(395, h - 38);
        ctx.lineTo(410, h - 20);
        ctx.lineTo(w - 10, h - 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Draw the 3 interactive clouds / magical morphs!
        for (let i = 0; i < cState.clouds.length; i++) {
          const cl = cState.clouds[i];
          const pos = getCloudPos(cl);
          if (!cl.morphed) {
            drawFluffyMarshmallowCloud(ctx, pos.x, pos.y, t, i * 1.9);
          } else if (cl.id === 'bunny') {
            drawBunnyCloud(ctx, pos.x, pos.y, cl.morphAnim, t);
          } else if (cl.id === 'dino') {
            drawDinoCloud(ctx, pos.x, pos.y, cl.morphAnim, t);
          } else {
            drawRainbowCloud(ctx, pos.x, pos.y, cl.morphAnim, t);
          }
        }

        drawParticles(ctx, cState.particles);
        ctx.restore(); // end window clip

        // Sculpted cream airplane window frame bezel
        ctx.save();
        if (P && typeof P.roundedRect === 'function') {
          P.roundedRect(ctx, 32, 22, w - 64, h - 44, 145);
          ctx.strokeStyle = '#c8bfb0';
          ctx.lineWidth = 14;
          ctx.stroke();
          P.roundedRect(ctx, 32, 22, w - 64, h - 44, 145);
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3.0;
          ctx.stroke();
        }
        ctx.restore();

        // Top-right 3 Star Progress Badges (zero text!)
        for (let s = 0; s < 3; s++) {
          drawStarBadge(ctx, 418 + s * 46, 48, 17, s < cState.morphedCount, t + s * 0.4, INK);
        }
      },
      teardown: function () {
        dom.canvas.removeEventListener('pointerdown', onPointerDown);
        if (dom.btnReplay) dom.btnReplay.removeEventListener('click', onReplayClick);
        if (dom.btnClose) dom.btnClose.removeEventListener('click', onCloseClick);
      }
    };

    startLoop();
  }

  /* =========================================================================
   * MINIGAME 3: BEIJING BAGGAGE CAROUSEL (Tap family star+bunny suitcase!)
   * ======================================================================= */
  function openBaggageCarouselMinigame(opts) {
    close(false);
    const o = opts || {};
    const dom = getDom();
    if (!dom.overlay || !dom.canvas) return;
    const ctx = dom.canvas.getContext('2d');
    const INK = (window.LydiaGame.Constants && window.LydiaGame.Constants.INK) || '#3b2e35';
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;

    const CX = 280;
    const CY = 222;
    const RX = 188;
    const RY = 86;

    const SUITCASES = [
      { id: 'target', isTarget: true, body: '#f7a08b', shade: '#e07d68', trim: '#fff4e0', angleOff: 0.45, wobble: 0 },
      { id: 'mint', isTarget: false, body: '#7fd1b9', shade: '#5db39a', trim: '#eefcf7', pattern: 'stripe', angleOff: 1.50, wobble: 0 },
      { id: 'sky', isTarget: false, body: '#7ab8e8', shade: '#5694c7', trim: '#e8f5ff', pattern: 'straps', angleOff: 2.55, wobble: 0 },
      { id: 'yellow', isTarget: false, body: '#f5d262', shade: '#dbb13c', trim: '#fff8db', pattern: 'dots', angleOff: 3.60, wobble: 0 },
      { id: 'lavender', isTarget: false, body: '#b79ae0', shade: '#9273bf', trim: '#f5eeff', pattern: 'tag', angleOff: 4.65, wobble: 0 },
      { id: 'teal', isTarget: false, body: '#58b4c4', shade: '#3c91a1', trim: '#e5f9fc', pattern: 'stripe', angleOff: 5.70, wobble: 0 }
    ];

    const bgState = {
      type: 'baggage',
      time: 0,
      beltAngle: 0,
      suitcases: SUITCASES,
      wrongTaps: 0,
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

    dom.overlay.dataset.game = 'baggage';
    dom.overlay.classList.remove('is-hidden');
    if (dom.btnCharge) dom.btnCharge.classList.add('is-hidden');

    playPromptVoice(bgState.audio, 'l8FlMgBagStart', bgState, { interrupt: true });

    function getSuitcasePos(bag) {
      const a = bgState.beltAngle + bag.angleOff;
      return {
        x: CX + Math.cos(a) * RX,
        y: CY + Math.sin(a) * RY
      };
    }

    function selectTargetBag() {
      if (bgState.completed) return;
      bgState.completed = true;
      bgState.completeTimer = 0;
      const target = bgState.suitcases[0];
      const pos = getSuitcasePos(target);
      spawnConfetti(bgState.particles, pos.x, pos.y - 16, 36, ['#ffe382', '#ff9ec4', '#6fe0f2', '#a8f0a5', '#ffffff']);
      if (bgState.audio && typeof bgState.audio.playPickup === 'function') {
        bgState.audio.playPickup();
      }
      playPromptVoice(bgState.audio, 'l8FlMgBagWin', bgState, { interrupt: true });
    }

    function onPointerDown(ev) {
      if (bgState.completed) return;
      ev.preventDefault();
      const pt = clientToCanvas(dom.canvas, ev.clientX, ev.clientY);

      // Check front-most suitcases first (largest y = closest to viewer)
      const ordered = bgState.suitcases.slice().sort(function (a, b) {
        return getSuitcasePos(b).y - getSuitcasePos(a).y;
      });
      let hit = null;
      let bestDist = 62; // generous kid-friendly tap radius!
      for (let i = 0; i < ordered.length; i++) {
        const bag = ordered[i];
        const pos = getSuitcasePos(bag);
        const d = Math.hypot(pt.x - pos.x, pt.y - (pos.y - 14));
        if (d < bestDist) {
          bestDist = d;
          hit = bag;
        }
      }
      if (!hit) return;

      if (hit.isTarget) {
        selectTargetBag();
      } else {
        hit.wobble = 0.55;
        bgState.wrongTaps += 1;
        if (bgState.audio && typeof bgState.audio.playHint === 'function') {
          bgState.audio.playHint();
        }
        playPromptVoice(bgState.audio, 'l8FlMgBagWrong', bgState, { interrupt: true });
      }
    }

    function onReplayClick() {
      playPromptVoice(bgState.audio, 'l8FlMgBagStart', bgState, { interrupt: true });
    }

    function onCloseClick() {
      close(true);
    }

    dom.canvas.addEventListener('pointerdown', onPointerDown);
    if (dom.btnReplay) dom.btnReplay.addEventListener('click', onReplayClick);
    if (dom.btnClose) dom.btnClose.addEventListener('click', onCloseClick);

    function drawSuitcaseSprite(ctx, bag, x, y, t, showHintArrow) {
      ctx.save();
      const wobRot = bag.wobble > 0 ? Math.sin(bag.wobble * 28) * 0.16 : 0;
      const winLift = bgState.completed && bag.isTarget ? Math.min(26, bgState.completeTimer * 85) : 0;
      const winScale = bgState.completed && bag.isTarget ? 1 + Math.min(0.24, bgState.completeTimer * 0.65) : 1;

      ctx.translate(x, y - winLift);
      ctx.rotate(wobRot);
      ctx.scale(winScale, winScale);

      // Soft ground shadow on conveyor belt
      ctx.fillStyle = 'rgba(26, 22, 32, 0.28)';
      ctx.beginPath();
      ctx.ellipse(0, 12, 34, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Golden pulsing glow behind target suitcase (brighter after 2 wrong taps!)
      if (bag.isTarget) {
        const pulse = 0.6 + 0.4 * Math.sin(t * 5.2);
        const glowAlpha = showHintArrow ? 0.72 * pulse : 0.36 * pulse;
        const halo = ctx.createRadialGradient(0, -14, 10, 0, -14, showHintArrow ? 68 : 52);
        halo.addColorStop(0, 'rgba(255, 236, 130, ' + glowAlpha.toFixed(3) + ')');
        halo.addColorStop(1, 'rgba(255, 212, 72, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, -14, showHintArrow ? 68 : 52, 0, Math.PI * 2);
        ctx.fill();
      }

      // Telescopic handle on top
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-11, -36);
      ctx.lineTo(-11, -48);
      ctx.lineTo(11, -48);
      ctx.lineTo(11, -36);
      ctx.stroke();
      ctx.strokeStyle = '#dde5ed';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Rolling suitcase wheels
      ctx.fillStyle = '#333b48';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(-20, 10, 4.8, 0, Math.PI * 2);
      ctx.arc(20, 10, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Main rounded suitcase body
      const bw = 66;
      const bh = 48;
      if (P && typeof P.fillStrokeRounded === 'function') {
        P.fillStrokeRounded(ctx, -bw / 2, -38, bw, bh, 11, bag.body, INK, 2.4);
      }
      // Subtle lower bevel shading
      ctx.fillStyle = bag.shade;
      ctx.fillRect(-bw / 2 + 4, -4, bw - 8, 11);

      // Decorative detail per suitcase
      if (bag.isTarget) {
        // Warm cream travel band + GLOWING GOLDEN STAR + CUTE PINK BUNNY STICKER!
        ctx.fillStyle = bag.trim;
        ctx.fillRect(-bw / 2 + 2, -20, bw - 4, 10);
        // Glowing golden 5-point star on left side
        ctx.save();
        drawStarShape(ctx, -14, -15, 13, 6.2);
        ctx.fillStyle = '#ffd94a';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        // Cute pink bunny sticker on right side
        drawCuteBunnySticker(ctx, 15, -13, 0.96, INK);
      } else if (bag.pattern === 'stripe') {
        ctx.fillStyle = bag.trim;
        ctx.fillRect(-bw / 2 + 2, -22, bw - 4, 8);
        ctx.fillRect(-bw / 2 + 2, -10, bw - 4, 5);
      } else if (bag.pattern === 'straps') {
        ctx.fillStyle = '#385778';
        ctx.fillRect(-18, -37, 7, 46);
        ctx.fillRect(11, -37, 7, 46);
      } else if (bag.pattern === 'dots') {
        ctx.fillStyle = bag.trim;
        [[-16, -24], [0, -24], [16, -24], [-8, -10], [8, -10]].forEach(function (d) {
          ctx.beginPath();
          ctx.arc(d[0], d[1], 4.2, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (bag.pattern === 'tag') {
        if (P && typeof P.fillStrokeRounded === 'function') {
          P.fillStrokeRounded(ctx, -12, -26, 24, 16, 4, bag.trim, INK, 1.6);
        }
      }

      // Extra pulsing golden downward arrow after 2 wrong taps!
      if (bag.isTarget && showHintArrow && !bgState.completed) {
        const ay = -74 + Math.sin(t * 7.0) * 7;
        ctx.fillStyle = '#ffe066';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(0, ay + 20);
        ctx.lineTo(-15, ay + 2);
        ctx.lineTo(-6, ay + 2);
        ctx.lineTo(-6, ay - 16);
        ctx.lineTo(6, ay - 16);
        ctx.lineTo(6, ay + 2);
        ctx.lineTo(15, ay + 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }

    activeGame = {
      type: 'baggage',
      state: bgState,
      time: 0,
      _selectTarget: selectTargetBag,
      update: function (dt) {
        bgState.time += dt;
        stepParticles(bgState.particles, dt);
        if (!bgState.completed) {
          bgState.beltAngle += dt * 0.28; // Super slow kid-friendly carousel rotation!
        }
        for (let i = 0; i < bgState.suitcases.length; i++) {
          if (bgState.suitcases[i].wobble > 0) {
            bgState.suitcases[i].wobble = Math.max(0, bgState.suitcases[i].wobble - dt * 1.4);
          }
        }
        if (bgState.completed) {
          bgState.completeTimer += dt;
          const muted = Boolean(bgState.audio && typeof bgState.audio.isMuted === 'function' && bgState.audio.isMuted());
          const voiceBusy = !muted && Boolean(bgState.voicePlaying);
          if (bgState.completeTimer >= 1.45 && (!voiceBusy || bgState.completeTimer >= 10.0)) {
            const cb = bgState.onComplete;
            close(false);
            if (typeof cb === 'function') cb();
          }
        }
      },
      render: function () {
        const w = dom.canvas.width;
        const h = dom.canvas.height;
        const t = bgState.time;
        ctx.clearRect(0, 0, w, h);

        // Warm sunlit Beijing airport arrival hall terrazzo floor
        const floorGrad = ctx.createLinearGradient(0, 0, 0, h);
        floorGrad.addColorStop(0, '#fdf5e6');
        floorGrad.addColorStop(0.55, '#f2e4cc');
        floorGrad.addColorStop(1, '#e4cfa8');
        ctx.fillStyle = floorGrad;
        ctx.fillRect(0, 0, w, h);

        // Subtle warm red-gold Beijing accent top trim bar
        ctx.fillStyle = '#d44c42';
        ctx.fillRect(0, 0, w, 16);
        ctx.fillStyle = '#f2c352';
        ctx.fillRect(0, 16, w, 5);

        // Outer carousel shadow & metal skirt
        ctx.fillStyle = 'rgba(59, 46, 53, 0.16)';
        ctx.beginPath();
        ctx.ellipse(CX, CY + 14, RX + 52, RY + 36, 0, 0, Math.PI * 2);
        ctx.fill();

        // Dark-slate rubber conveyor belt track
        ctx.fillStyle = '#404854';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.ellipse(CX, CY, RX + 44, RY + 32, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Animated moving belt slats
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 2.5;
        const slatCount = 24;
        for (let i = 0; i < slatCount; i++) {
          const a = bgState.beltAngle + (i * Math.PI * 2) / slatCount;
          const x1 = CX + Math.cos(a) * (RX - 36);
          const y1 = CY + Math.sin(a) * (RY - 24);
          const x2 = CX + Math.cos(a) * (RX + 42);
          const y2 = CY + Math.sin(a) * (RY + 30);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.restore();

        // Brushed-steel & warm gold center carousel island
        const islandGrad = ctx.createLinearGradient(CX - 140, CY - 60, CX + 140, CY + 60);
        islandGrad.addColorStop(0, '#eef3f7');
        islandGrad.addColorStop(0.5, '#d5dfe8');
        islandGrad.addColorStop(1, '#b6c4d1');
        ctx.fillStyle = islandGrad;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(CX, CY, RX - 42, RY - 28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Cute decorative red-gold Beijing lantern-knot medallion on center island
        ctx.fillStyle = '#e05348';
        ctx.strokeStyle = '#f4c752';
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.ellipse(CX, CY, 36, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawStarShape(ctx, CX, CY, 12, 5.5);
        ctx.fillStyle = '#ffe378';
        ctx.fill();

        // Painter's-algorithm sorted suitcases (back -> front)
        const showHintArrow = bgState.wrongTaps >= 2;
        const sorted = bgState.suitcases.slice().sort(function (a, b) {
          return getSuitcasePos(a).y - getSuitcasePos(b).y;
        });
        for (let i = 0; i < sorted.length; i++) {
          const bag = sorted[i];
          const pos = getSuitcasePos(bag);
          drawSuitcaseSprite(ctx, bag, pos.x, pos.y, t, showHintArrow);
        }

        // Top-left Visual Clue Badge (Golden Star + Pink Bunny icon — zero text!)
        ctx.save();
        if (P && typeof P.fillStrokeRounded === 'function') {
          P.fillStrokeRounded(ctx, 20, 32, 118, 56, 26, '#fffaf0', '#e07d68', 2.8);
        }
        drawStarShape(ctx, 54, 60, 16, 7.5);
        ctx.fillStyle = '#ffd94a';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.fill();
        ctx.stroke();
        drawCuteBunnySticker(ctx, 98, 63, 1.15, INK);
        ctx.restore();

        // Top-right progress star
        drawStarBadge(ctx, w - 48, 58, 20, bgState.completed, t, INK);

        drawParticles(ctx, bgState.particles);
      },
      teardown: function () {
        dom.canvas.removeEventListener('pointerdown', onPointerDown);
        if (dom.btnReplay) dom.btnReplay.removeEventListener('click', onReplayClick);
        if (dom.btnClose) dom.btnClose.removeEventListener('click', onCloseClick);
      }
    };

    startLoop();
  }

  window.LydiaGame.Content.Level8FlightMinigames = {
    openSeatbeltMinigame: openSeatbeltMinigame,
    openCloudsMinigame: openCloudsMinigame,
    openBaggageCarouselMinigame: openBaggageCarouselMinigame,
    close: close,
    isOpen: isOpen,
    getActive: function () { return activeGame; }
  };
})();
