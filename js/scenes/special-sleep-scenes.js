(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Scenes = window.LydiaGame.Scenes || {};

  // 10 x 10 = 100-cell sunny storybook lawn fitting cleanly inside 1280 x 720
  const GRID = {
    ROWS: 10,
    COLS: 10,
    LEFT: 118,
    TOP: 86,
    CELL_W: 112,
    CELL_H: 61,
    RIGHT: 118 + 10 * 112, // 1238
    BOTTOM: 86 + 10 * 61,  // 696
    ACTOR_SCALE: 0.30,
    AURORA_SCALE: 0.37,
    cellCenterX: function (col) {
      return GRID.LEFT + (col + 0.5) * GRID.CELL_W;
    },
    laneY: function (row) {
      return GRID.TOP + (row + 1) * GRID.CELL_H - 7;
    },
    hitTest: function (x, y) {
      if (x < GRID.LEFT || x >= GRID.RIGHT || y < GRID.TOP || y >= GRID.BOTTOM) {
        return null;
      }
      const col = Math.max(0, Math.min(GRID.COLS - 1, Math.floor((x - GRID.LEFT) / GRID.CELL_W)));
      const row = Math.max(0, Math.min(GRID.ROWS - 1, Math.floor((y - GRID.TOP) / GRID.CELL_H)));
      return { row: row, col: col };
    }
  };

  // High-DPI offscreen sprite cache for all 11 existing cast members (awake & asleep)
  // Enables rendering 100 detailed storybook characters at rock-solid 60 FPS on mobile & desktop!
  const spriteCache = {};
  const SPRITE_DPR = 2;
  const SPRITE_W = 108;
  const SPRITE_H = 126;
  const SPRITE_FOOT_X = SPRITE_W * 0.5;
  const SPRITE_FOOT_Y = SPRITE_H - 12;

  function drawCastMemberDirect(ctx, charId, faceDir, asleep, t, mockState) {
    const Chars = window.LydiaGame.Art && window.LydiaGame.Art.Characters;
    const L6Chars = window.LydiaGame.Art && window.LydiaGame.Art.Level6Characters;
    const opts = {
      state: mockState,
      charId: charId,
      faceDir: faceDir,
      walking: false,
      walkPhase: 0,
      pose: 'idle',
      speech: { talking: false, mouthOpen: 0, energy: 0, phase: 0 },
      holdingProp: false
    };

    switch (charId) {
      case 'mom':
        if (Chars && Chars.drawMom) Chars.drawMom(ctx, 0, 0, faceDir, 'idle', t, opts);
        break;
      case 'dad':
        if (Chars && Chars.drawDad) Chars.drawDad(ctx, 0, 0, faceDir, 'idle', t, opts);
        break;
      case 'teacher':
        if (Chars && Chars.drawTeacherMeng) Chars.drawTeacherMeng(ctx, 0, 0, faceDir, 'idle', t, opts);
        break;
      case 'sarah':
        if (Chars && Chars.drawMsSarah) Chars.drawMsSarah(ctx, 0, 0, faceDir, 'idle', t, opts);
        break;
      case 'sonali':
        if (Chars && Chars.drawMsSonali) Chars.drawMsSonali(ctx, 0, 0, faceDir, t, opts);
        break;
      case 'sherry':
        if (Chars && Chars.drawSherry) Chars.drawSherry(ctx, 0, 0, t, opts);
        break;
      case 'joyce':
        if (Chars && Chars.drawJoyce) Chars.drawJoyce(ctx, 0, 0, t, opts);
        break;
      case 'friend':
        if (Chars && Chars.drawClassmate) Chars.drawClassmate(ctx, 0, 0, false, t, opts);
        break;
      case 'fanfan':
        if (L6Chars && L6Chars.drawFanfan) L6Chars.drawFanfan(ctx, 0, 0, t, opts);
        break;
      case 'linlin':
        if (L6Chars && L6Chars.drawLinlin) L6Chars.drawLinlin(ctx, 0, 0, t, opts);
        break;
      case 'misoOwner':
        if (L6Chars && L6Chars.drawMisoOwner) {
          L6Chars.drawMisoOwner(ctx, 0, 0, faceDir, 'idle', t, Object.assign({}, opts, { holdingLeash: false }));
        }
        break;
      default:
        break;
    }
  }

  function getCharacterSprite(charId, asleep, faceDir) {
    const dir = faceDir >= 0 ? 1 : -1;
    const key = charId + ':' + (asleep ? 's' : 'a') + ':' + dir;
    if (spriteCache[key]) return spriteCache[key];

    const off = document.createElement('canvas');
    off.width = SPRITE_W * SPRITE_DPR;
    off.height = SPRITE_H * SPRITE_DPR;
    const octx = off.getContext('2d');
    if (!octx) return null;

    octx.save();
    octx.scale(SPRITE_DPR, SPRITE_DPR);
    octx.translate(SPRITE_FOOT_X, SPRITE_FOOT_Y);
    octx.scale(GRID.ACTOR_SCALE, GRID.ACTOR_SCALE);

    const mockState = {
      phase: 'playing',
      skin: 'aurora',
      lydia: { x: 0 },
      speech: { speaker: null, talking: false, mouthOpen: 0, energy: 0, phase: 0 },
      skeleton: { entries: {} },
      plot: asleep
        ? { skinEgg: { kind: 'aurora', charId: charId, phase: 'snore', timer: 0.8 } }
        : { skinEgg: null }
    };

    drawCastMemberDirect(octx, charId, dir, asleep, asleep ? 1.2 : 0.4, mockState);
    octx.restore();

    spriteCache[key] = off;
    return off;
  }

  function drawCloud(ctx, x, y, s) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 253, 245, 0.88)';
    ctx.beginPath();
    ctx.arc(x, y, 18 * s, 0, Math.PI * 2);
    ctx.arc(x + 18 * s, y - 6 * s, 21 * s, 0, Math.PI * 2);
    ctx.arc(x + 38 * s, y, 16 * s, 0, Math.PI * 2);
    ctx.arc(x - 16 * s, y + 3 * s, 13 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFlower(ctx, x, y, petalColor, centerColor, r) {
    ctx.save();
    ctx.fillStyle = petalColor;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = centerColor || '#ffe373';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBackdrop(ctx, plot, t) {
    const C = window.LydiaGame.Constants;

    // Warm sunny rose-tinted sky strip behind the garden hedge
    const sky = ctx.createLinearGradient(0, 0, 0, 96);
    sky.addColorStop(0, '#7ccaf4');
    sky.addColorStop(0.58, '#c2ebfc');
    sky.addColorStop(1, '#eef9e4');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, C.WIDTH, 98);

    // Sun glow top-right
    const sunGrad = ctx.createRadialGradient(1150, 32, 6, 1150, 32, 115);
    sunGrad.addColorStop(0, 'rgba(255, 248, 198, 0.96)');
    sunGrad.addColorStop(0.4, 'rgba(255, 232, 140, 0.45)');
    sunGrad.addColorStop(1, 'rgba(255, 232, 140, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(1020, 0, 260, 105);

    const drift = (t * 7) % 240;
    drawCloud(ctx, 180 + drift * 0.22, 30, 0.74);
    drawCloud(ctx, 940 - drift * 0.18, 28, 0.82);

    // Lush storybook hedge border along top edge of 10x10 lawn
    const hedgeGrad = ctx.createLinearGradient(0, 56, 0, GRID.TOP + 4);
    hedgeGrad.addColorStop(0, '#509e48');
    hedgeGrad.addColorStop(0.6, '#3d843a');
    hedgeGrad.addColorStop(1, '#2b6129');
    ctx.fillStyle = hedgeGrad;
    ctx.fillRect(0, 62, C.WIDTH, GRID.TOP - 58);

    const blossomCols = ['#ff9ecb', '#ffe478', '#d7a6ff', '#ffb6d8', '#8be4ff'];
    for (let hx = 14; hx < C.WIDTH + 34; hx += 44) {
      const bumpR = 17 + Math.sin(hx * 0.15) * 3.5;
      ctx.fillStyle = hx % 88 === 14 ? '#56a84f' : '#479440';
      ctx.strokeStyle = 'rgba(40, 72, 36, 0.5)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(hx, 66, bumpR, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
      ctx.stroke();
    }
    for (let i = 0; i < 18; i++) {
      const fx = 42 + i * 72 + Math.sin(i * 1.7) * 10;
      const fy = 69 + (i % 2) * 7;
      drawFlower(ctx, fx, fy, blossomCols[i % blossomCols.length], '#fff6b0', 3.9);
    }

    // Left welcoming stone porch & white picket fence (Aurora's launch zone!)
    const leftGrad = ctx.createLinearGradient(0, GRID.TOP, GRID.LEFT, GRID.TOP);
    leftGrad.addColorStop(0, '#efe3ce');
    leftGrad.addColorStop(0.78, '#e0d1b7');
    leftGrad.addColorStop(1, '#c8b695');
    ctx.fillStyle = leftGrad;
    ctx.fillRect(0, GRID.TOP, GRID.LEFT, C.HEIGHT - GRID.TOP);

    ctx.fillStyle = '#f8f2e4';
    ctx.fillRect(GRID.LEFT - 26, GRID.TOP + 6, 18, GRID.BOTTOM - GRID.TOP - 12);
    for (let py = GRID.TOP + 4; py < GRID.BOTTOM - 4; py += 26) {
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = 'rgba(104, 90, 74, 0.52)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(GRID.LEFT - 28, py + 3);
      ctx.lineTo(GRID.LEFT - 10, py + 3);
      ctx.lineTo(GRID.LEFT - 2, py + 11);
      ctx.lineTo(GRID.LEFT - 10, py + 19);
      ctx.lineTo(GRID.LEFT - 28, py + 19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Cozy flower clusters on left porch
    for (let r = 0; r < 5; r++) {
      const cy = GRID.TOP + 58 + r * 124;
      drawFlower(ctx, 28, cy, blossomCols[r % blossomCols.length], '#ffe680', 5.2);
      drawFlower(ctx, 48, cy + 20, blossomCols[(r + 2) % blossomCols.length], '#fff6b0', 4.2);
    }

    // Right warm cobblestone path
    const rightGrad = ctx.createLinearGradient(GRID.RIGHT, GRID.TOP, C.WIDTH, GRID.TOP);
    rightGrad.addColorStop(0, '#c8bba1');
    rightGrad.addColorStop(0.35, '#e3d6bf');
    rightGrad.addColorStop(1, '#d3c4aa');
    ctx.fillStyle = rightGrad;
    ctx.fillRect(GRID.RIGHT, GRID.TOP, C.WIDTH - GRID.RIGHT, C.HEIGHT - GRID.TOP);

    // Bottom border stone curb
    const curbGrad = ctx.createLinearGradient(0, GRID.BOTTOM, 0, C.HEIGHT);
    curbGrad.addColorStop(0, '#5a9445');
    curbGrad.addColorStop(0.32, '#c9bb9e');
    curbGrad.addColorStop(1, '#a99a7d');
    ctx.fillStyle = curbGrad;
    ctx.fillRect(0, GRID.BOTTOM, C.WIDTH, C.HEIGHT - GRID.BOTTOM);

    // 10 x 10 Checkerboard Magic Lawn (asleep tiles glow dreamy rose-lavender!)
    const grid = plot && plot.grid;
    for (let r = 0; r < GRID.ROWS; r++) {
      for (let c = 0; c < GRID.COLS; c++) {
        const cx = GRID.LEFT + c * GRID.CELL_W;
        const cy = GRID.TOP + r * GRID.CELL_H;
        const even = (r + c) % 2 === 0;
        const person = grid && grid[r] && grid[r][c];
        const asleep = Boolean(person && person.asleep);

        if (asleep) {
          // Dreamy tranquil lavender-rose tint so awake vs asleep tiles pop at a glance!
          ctx.fillStyle = even ? '#8cb89b' : '#7ea98f';
          ctx.fillRect(cx, cy, GRID.CELL_W, GRID.CELL_H);
          ctx.fillStyle = even ? 'rgba(246, 184, 224, 0.34)' : 'rgba(222, 168, 228, 0.30)';
          ctx.fillRect(cx, cy, GRID.CELL_W, GRID.CELL_H);
        } else {
          ctx.fillStyle = even
            ? (r % 2 === 0 ? '#80c95e' : '#78c057')
            : (r % 2 === 0 ? '#6ab54e' : '#63ac48');
          ctx.fillRect(cx, cy, GRID.CELL_W, GRID.CELL_H);
          // Crisp sunlit top bevel per tile
          ctx.fillStyle = even ? 'rgba(255, 255, 224, 0.09)' : 'rgba(255, 255, 224, 0.04)';
          ctx.fillRect(cx, cy, GRID.CELL_W, 5);
        }

        // Tiny subtle grass tuft or daisy on alternating tiles
        if (!asleep && (r * 7 + c * 11) % 9 === 2) {
          drawFlower(ctx, cx + 14, cy + 14, '#fffdf5', '#ffe169', 2.4);
        }
      }
    }

    // Crisp 10 x 10 grid divider lines
    ctx.strokeStyle = 'rgba(255, 252, 232, 0.24)';
    ctx.lineWidth = 1.25;
    for (let r = 0; r <= GRID.ROWS; r++) {
      const y = GRID.TOP + r * GRID.CELL_H;
      ctx.beginPath();
      ctx.moveTo(GRID.LEFT, y);
      ctx.lineTo(GRID.RIGHT, y);
      ctx.stroke();
    }
    for (let c = 0; c <= GRID.COLS; c++) {
      const x = GRID.LEFT + c * GRID.CELL_W;
      ctx.beginPath();
      ctx.moveTo(x, GRID.TOP);
      ctx.lineTo(x, GRID.BOTTOM);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(52, 98, 36, 0.55)';
    ctx.lineWidth = 2.6;
    ctx.strokeRect(GRID.LEFT, GRID.TOP, GRID.RIGHT - GRID.LEFT, GRID.BOTTOM - GRID.TOP);
  }

  function drawGridHighlights(ctx, plot, t) {
    if (!plot) return;

    // Hover cell highlight (pink-gold glow for awake targets!)
    if (plot.hoverCell) {
      const hr = plot.hoverCell.row;
      const hc = plot.hoverCell.col;
      const person = plot.grid && plot.grid[hr] && plot.grid[hr][hc];
      const hx = GRID.LEFT + hc * GRID.CELL_W;
      const hy = GRID.TOP + hr * GRID.CELL_H;
      const awake = Boolean(person && !person.asleep);
      ctx.save();
      ctx.fillStyle = awake ? 'rgba(255, 224, 240, 0.28)' : 'rgba(220, 200, 240, 0.14)';
      ctx.strokeStyle = awake ? '#ff6ea8' : 'rgba(186, 150, 212, 0.55)';
      ctx.lineWidth = awake ? 2.8 : 1.6;
      ctx.beginPath();
      ctx.roundRect(hx + 3, hy + 3, GRID.CELL_W - 6, GRID.CELL_H - 6, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Target marker on the awake person Aurora is walking toward
    if (plot.pendingTarget && !plot.pendingTarget.asleep) {
      const pt = plot.pendingTarget;
      const tx = GRID.LEFT + pt.col * GRID.CELL_W;
      const ty = GRID.TOP + pt.row * GRID.CELL_H;
      const pulse = 0.65 + 0.35 * Math.sin(t * 7.5);
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = '#ff4f97';
      ctx.lineWidth = 2.8;
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.roundRect(tx + 5, ty + 5, GRID.CELL_W - 10, GRID.CELL_H - 10, 8);
      ctx.stroke();
      ctx.restore();
    }

    // Glowing rose-pink ground ring beneath Sleeping Beauty Aurora
    const a = plot.aurora;
    if (a) {
      const pulse = 1 + Math.sin(t * 5.2) * 0.06;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 198, 226, 0.34)';
      ctx.strokeStyle = '#e83e8c';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(a.x, a.y + 3, 27 * pulse, 10 * pulse, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(a.x, a.y + 3, 31 * pulse, 12.5 * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawFloatingZzz(ctx, x, headY, phase, t) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const letters = ['z', 'Z'];
    for (let i = 0; i < 2; i++) {
      const prog = ((t * 0.72 + phase + i * 0.5) % 1);
      const zx = x + 12 + prog * 13 + Math.sin(prog * 5 + i) * 3;
      const zy = headY - 4 - prog * 26;
      const alpha = Math.sin(prog * Math.PI) * 0.92;
      const sz = 10 + i * 3 + prog * 3;
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = '800 ' + Math.round(sz) + 'px "Nunito", "PingFang SC", sans-serif';
      ctx.strokeStyle = '#4a2654';
      ctx.lineWidth = 2.6;
      ctx.lineJoin = 'round';
      ctx.strokeText(letters[i], zx, zy);
      ctx.fillStyle = i === 0 ? '#ffe5f4' : '#ffe88a';
      ctx.fillText(letters[i], zx, zy);
    }
    ctx.restore();
  }

  function drawSleepPerson(ctx, person, t) {
    const sprite = getCharacterSprite(person.charId, person.asleep, person.faceDir);
    if (!sprite) return;

    const bob = person.asleep
      ? Math.sin(t * 2.5 + person.bobPhase) * 0.025
      : Math.sin(t * 2.2 + person.bobPhase) * 0.015;
    const tilt = person.asleep
      ? 0.075 * person.faceDir + Math.sin(t * 2.1 + person.bobPhase) * 0.028
      : 0;

    ctx.save();
    ctx.translate(person.x, person.y);
    if (tilt !== 0) ctx.rotate(tilt);
    ctx.scale(1 - bob * 0.45, 1 + bob);
    ctx.drawImage(
      sprite,
      0, 0, sprite.width, sprite.height,
      -SPRITE_FOOT_X, -SPRITE_FOOT_Y, SPRITE_W, SPRITE_H
    );
    ctx.restore();

    if (person.asleep) {
      const headH = person.size === 'child' ? 54 : 70;
      drawFloatingZzz(ctx, person.x, person.y - headH, person.bobPhase, t);
    }
  }

  function drawLiveAurora(ctx, aurora, baseState, activeCast, t) {
    const C = window.LydiaGame.Constants;
    const Chars = window.LydiaGame.Art && window.LydiaGame.Art.Characters;
    if (!Chars || !Chars.drawLydia || !aurora) return;

    const localX = aurora.x / GRID.AURORA_SCALE;
    const isCasting = Boolean(activeCast);
    const mockEgg = isCasting
      ? {
          kind: 'aurora',
          phase: 'cast',
          timer: activeCast.timer,
          casterX: localX,
          targetX: activeCast.target.x / GRID.AURORA_SCALE
        }
      : null;

    const laneState = {
      phase: baseState.phase,
      skin: 'aurora',
      pointer: { active: false },
      lydia: {
        poseId: 'special_sleep_aurora',
        x: localX,
        y: C.WALK_Y,
        faceDir: aurora.faceDir || 1,
        animState: isCasting ? 'happy' : (aurora.walking ? 'walk' : 'idle'),
        walkPhase: aurora.walkPhase || 0,
        animTimer: aurora.animTimer || 0,
        motion: aurora.motion || { speedNorm: 0, lean: 0, hairLag: 0, skirtSway: 0 }
      },
      speech: baseState.speech,
      skeleton: baseState.skeleton,
      plot: {
        skinEgg: mockEgg,
        rapunzelEgg: null
      }
    };

    ctx.save();
    ctx.translate(0, aurora.y);
    ctx.scale(GRID.AURORA_SCALE, GRID.AURORA_SCALE);
    ctx.translate(0, -C.WALK_Y);
    Chars.drawLydia(ctx, laneState, t, {});
    ctx.restore();
  }

  function drawActiveSleepBeam(ctx, aurora, activeCast, t) {
    if (!aurora || !activeCast || !activeCast.target) return;
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;
    const u = Math.min(1, activeCast.timer / activeCast.duration);
    const sx = aurora.x + (aurora.faceDir || 1) * 18;
    const sy = aurora.y - 46;
    const tx = activeCast.target.x;
    const ty = activeCast.target.y - (activeCast.target.size === 'child' ? 38 : 50);
    const mx = (sx + tx) * 0.5;
    const my = Math.min(sy, ty) - 26;

    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - u * 0.65);

    // Outer dreamy pink-rose glow arc
    ctx.strokeStyle = 'rgba(255, 138, 198, 0.72)';
    ctx.lineWidth = 13 * (1 - u * 0.35);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(mx, my, tx, ty);
    ctx.stroke();

    // Inner bright warm-gold stardust core
    ctx.strokeStyle = '#fff3b8';
    ctx.lineWidth = 4.6 * (1 - u * 0.3);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(mx, my, tx, ty);
    ctx.stroke();

    // Twinkling stars dancing along the sleep beam
    if (P && typeof P.drawFourPointStar === 'function') {
      for (let i = 0; i < 6; i++) {
        const s = ((i / 6) + u * 0.9) % 1;
        const omt = 1 - s;
        const px = omt * omt * sx + 2 * omt * s * mx + s * s * tx;
        const py = omt * omt * sy + 2 * omt * s * my + s * s * ty;
        P.drawFourPointStar(ctx, px, py, 5 + (i % 2) * 3, i % 2 === 0 ? '#ffe885' : '#ff9ed2');
      }
    }

    // Soft expanding rose halo around the newly sleeping person
    const haloR = 14 + u * 30;
    const hg = ctx.createRadialGradient(tx, ty, 3, tx, ty, haloR);
    hg.addColorStop(0, 'rgba(255, 224, 246, 0.85)');
    hg.addColorStop(0.55, 'rgba(255, 146, 204, 0.42)');
    hg.addColorStop(1, 'rgba(255, 146, 204, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(tx, ty, haloR, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawAuroraChevron(ctx, aurora, t) {
    if (!aurora) return;
    const bob = Math.sin(t * 5.4) * 3.5;
    const cx = aurora.x;
    const cy = aurora.y - 90 + bob;
    ctx.save();
    ctx.fillStyle = '#e83e8c';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 11);
    ctx.lineTo(cx - 9, cy - 2);
    ctx.lineTo(cx + 9, cy - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawProgressPill(ctx, plot) {
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;
    const INK = (window.LydiaGame.Constants && window.LydiaGame.Constants.INK) || '#3b2e35';
    const asleep = (plot && plot.asleepCount) || 0;
    const total = (plot && plot.totalPeople) || 100;
    const pct = Math.max(0, Math.min(1, asleep / total));

    const pw = 290;
    const ph = 42;
    const px = (1280 - pw) * 0.5;
    const py = 14;

    ctx.save();
    // Storybook cream-rose rounded pill with soft drop shadow
    ctx.fillStyle = 'rgba(42, 26, 48, 0.22)';
    ctx.beginPath();
    ctx.roundRect(px + 2, py + 4, pw, ph, 21);
    ctx.fill();

    if (P && typeof P.fillStrokeRounded === 'function') {
      P.fillStrokeRounded(ctx, px, py, pw, ph, 21, '#fff9f2', INK, 2.6);
    } else {
      ctx.fillStyle = '#fff9f2';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 21);
      ctx.fill();
      ctx.stroke();
    }

    // Mini rose-gold progress bar inside pill
    const bx = px + 16;
    const by = py + 14;
    const bw = 132;
    const bh = 14;
    ctx.fillStyle = '#eedce7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 7);
    ctx.fill();
    ctx.stroke();

    if (pct > 0) {
      const fw = Math.max(10, bw * pct);
      const fg = ctx.createLinearGradient(bx, by, bx + bw, by);
      fg.addColorStop(0, '#ff8ac0');
      fg.addColorStop(0.55, '#e84d95');
      fg.addColorStop(1, '#ffd45c');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.roundRect(bx + 1, by + 1, fw - 2, bh - 2, 6);
      ctx.fill();
    }

    // Crisp counter text: 😴 0 / 100
    ctx.fillStyle = '#7c2856';
    ctx.font = '800 18px "Nunito", "PingFang SC", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('😴 ' + asleep + ' / ' + total, bx + bw + 14, py + ph * 0.5 + 1);
    ctx.restore();
  }

  function render(ctx, state, t) {
    const plot = state.plot || {};
    const grid = plot.grid || [];
    const aurora = plot.aurora || null;
    const activeCast = plot.activeCast || null;
    const auroraRow = aurora ? Math.max(0, Math.min(GRID.ROWS - 1, Math.round(aurora.sortRow != null ? aurora.sortRow : 4))) : -1;

    drawBackdrop(ctx, plot, t);
    drawGridHighlights(ctx, plot, t);

    // Depth-sort row by row (0 -> 9) so foreground rows overlap rows behind naturally!
    let auroraDrawn = false;
    for (let r = 0; r < GRID.ROWS; r++) {
      const rowActors = [];
      const rowCells = grid[r] || [];
      for (let c = 0; c < GRID.COLS; c++) {
        const person = rowCells[c];
        if (person) {
          rowActors.push({ kind: 'person', x: person.x, y: person.y, data: person });
        }
      }
      if (aurora && auroraRow === r) {
        rowActors.push({ kind: 'aurora', x: aurora.x, y: aurora.y + 2, data: aurora });
        auroraDrawn = true;
      }

      rowActors.sort(function (a, b) {
        if (Math.abs(a.y - b.y) > 1.5) return a.y - b.y;
        return a.x - b.x;
      });

      for (let k = 0; k < rowActors.length; k++) {
        const item = rowActors[k];
        if (item.kind === 'aurora') {
          drawLiveAurora(ctx, item.data, state, activeCast, t);
        } else {
          drawSleepPerson(ctx, item.data, t);
        }
      }
    }

    if (aurora && !auroraDrawn) {
      drawLiveAurora(ctx, aurora, state, activeCast, t);
    }

    drawActiveSleepBeam(ctx, aurora, activeCast, t);
    drawAuroraChevron(ctx, aurora, t);
    drawProgressPill(ctx, plot);
  }

  window.LydiaGame.Scenes.SpecialSleep = {
    GRID: GRID,
    render: render,
    getTimeOfDay: function () {
      return 'morning';
    }
  };
})();
