(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Scenes = window.LydiaGame.Scenes || {};

  // 7 x 16 staggered checkerboard magic lawn (56 people on alternating tiles, zero overlap!)
  // Even rows stand on cols 0,2,4,6,8,10,12,14; odd rows stand on cols 1,3,5,7,9,11,13,15.
  // Adjacent rows are offset by 70px horizontally and 84px vertically; same-column rows are 168px apart!
  const GRID = {
    ROWS: 7,
    COLS: 16,
    TOTAL_PEOPLE: 56,
    LEFT: 120,
    TOP: 104,
    CELL_W: 70,
    CELL_H: 84,
    RIGHT: 120 + 16 * 70, // 1240
    BOTTOM: 104 + 7 * 84, // 692
    ACTOR_SCALE: 0.31,
    HERO_SCALE: 0.38,
    isOccupiedCell: function (row, col) {
      return row >= 0 && row < GRID.ROWS && col >= 0 && col < GRID.COLS && ((row + col) % 2 === 0);
    },
    cellCenterX: function (col) {
      return GRID.LEFT + (col + 0.5) * GRID.CELL_W;
    },
    laneY: function (row) {
      return GRID.TOP + (row + 1) * GRID.CELL_H - 8;
    },
    hitTest: function (x, y) {
      if (x < GRID.LEFT - 8 || x > GRID.RIGHT + 8 || y < GRID.TOP - 22 || y > GRID.BOTTOM + 8) {
        return null;
      }
      // Check from foreground row to background row against each staggered person's full body + tile box
      for (let r = GRID.ROWS - 1; r >= 0; r--) {
        const ly = GRID.laneY(r);
        if (y < ly - 92 || y > ly + 10) continue;
        for (let c = 0; c < GRID.COLS; c++) {
          if (!GRID.isOccupiedCell(r, c)) continue;
          const cx = GRID.cellCenterX(c);
          if (Math.abs(x - cx) <= GRID.CELL_W * 0.5) {
            return { row: r, col: c };
          }
        }
      }
      return null;
    }
  };

  const SKIN_ACCENTS = {
    classic: '#ef8354',
    wizard: '#b33444',
    rapunzel: '#d99826',
    elsa: '#2aa8d8',
    rainbow: '#e82c8b',
    aurora: '#d84a83'
  };

  // High-DPI offscreen sprite cache for all 11 existing cast members x all 6 magic states!
  // Keeps 100 detailed storybook characters running at a silky-smooth 60 FPS on mobile & desktop.
  const spriteCache = {};
  const SPRITE_DPR = 2;
  const SPRITE_W = 128;
  const SPRITE_H = 136;
  const SPRITE_FOOT_X = SPRITE_W * 0.5;
  const SPRITE_FOOT_Y = SPRITE_H - 14;

  function drawCastMemberDirect(ctx, charId, faceDir, t, mockState) {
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

  function getPersonSprite(person) {
    const Chars = window.LydiaGame.Art && window.LydiaGame.Art.Characters;
    const dir = person.faceDir >= 0 ? 1 : -1;
    const eff = person.effect || 'none';
    const wearsGlasses = person.charId === 'mom' || person.charId === 'dad';

    // Share cached sprites cleanly for Weird Uncle & 7 Animals (minimizing memory!)
    let key;
    if (eff === 'classic') {
      key = 'uncle:' + dir;
    } else if (eff === 'wizard') {
      key = 'animal:' + (person.animalId || 'frog') + ':' + (wearsGlasses ? 'g' : 'n') + ':' + dir;
    } else {
      key = person.charId + ':' + eff + ':' + dir;
    }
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

    const mockEgg = eff !== 'none'
      ? {
          kind: eff,
          charId: person.charId,
          size: person.size || 'adult',
          animalId: person.animalId || 'frog',
          phase: eff === 'aurora' ? 'snore' : 'dialogue',
          castProgress: 0,
          wrapProgress: 1,
          timer: 0.9,
          casterX: dir * 60
        }
      : null;

    const mockState = {
      phase: 'playing',
      skin: eff !== 'none' ? eff : 'classic',
      lydia: { x: dir * 60 },
      speech: { speaker: null, talking: false, mouthOpen: 0, energy: 0, phase: 0 },
      skeleton: { entries: {} },
      plot: {
        skinEgg: mockEgg,
        rapunzelEgg: eff === 'rapunzel' ? mockEgg : null
      }
    };

    if (eff === 'classic' && Chars && Chars.drawWeirdUncle) {
      Chars.drawWeirdUncle(octx, 0, 0, dir, 0.8, {
        state: mockState,
        speech: { talking: false, mouthOpen: 0, energy: 0, phase: 0 }
      });
    } else if (eff === 'wizard' && Chars && Chars.drawTransformedAnimal) {
      Chars.drawTransformedAnimal(octx, person.animalId || 'frog', 0, 0, dir, 0.8, {
        state: mockState,
        speech: { talking: false, mouthOpen: 0, energy: 0, phase: 0 },
        wearsGlasses: wearsGlasses
      });
    } else if (eff !== 'none' && Chars && Chars.drawCharacterWithSkinMagic) {
      Chars.drawCharacterWithSkinMagic(octx, mockState, person.charId, 0, 0, 0.9, function () {
        drawCastMemberDirect(octx, person.charId, dir, 0.9, mockState);
      });
    } else {
      drawCastMemberDirect(octx, person.charId, dir, 0.4, mockState);
    }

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

  const TILE_TINTS = {
    classic: ['rgba(186, 132, 224, 0.36)', 'rgba(164, 114, 206, 0.32)'],
    wizard: ['rgba(255, 214, 118, 0.34)', 'rgba(238, 192, 98, 0.30)'],
    rapunzel: ['rgba(255, 226, 110, 0.40)', 'rgba(244, 206, 86, 0.34)'],
    elsa: ['rgba(142, 224, 255, 0.46)', 'rgba(116, 204, 246, 0.40)'],
    rainbow: ['rgba(255, 168, 226, 0.34)', 'rgba(156, 224, 255, 0.34)'],
    aurora: ['rgba(246, 180, 222, 0.38)', 'rgba(222, 164, 226, 0.32)']
  };

  function drawBackdrop(ctx, plot, t) {
    const C = window.LydiaGame.Constants;

    // Warm sunny sky strip behind the garden hedge
    const sky = ctx.createLinearGradient(0, 0, 0, GRID.TOP + 4);
    sky.addColorStop(0, '#7ccaf4');
    sky.addColorStop(0.62, '#c2ebfc');
    sky.addColorStop(1, '#eef9e4');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, C.WIDTH, GRID.TOP + 6);

    // Sun glow top-right
    const sunGrad = ctx.createRadialGradient(1150, 32, 6, 1150, 32, 115);
    sunGrad.addColorStop(0, 'rgba(255, 248, 198, 0.96)');
    sunGrad.addColorStop(0.4, 'rgba(255, 232, 140, 0.45)');
    sunGrad.addColorStop(1, 'rgba(255, 232, 140, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(1020, 0, 260, 110);

    const drift = (t * 7) % 240;
    drawCloud(ctx, 975 - drift * 0.16, 28, 0.78);

    // Lush storybook hedge border along top edge of the staggered magic lawn
    const hedgeTop = GRID.TOP - 26;
    const hedgeGrad = ctx.createLinearGradient(0, hedgeTop - 8, 0, GRID.TOP + 4);
    hedgeGrad.addColorStop(0, '#509e48');
    hedgeGrad.addColorStop(0.6, '#3d843a');
    hedgeGrad.addColorStop(1, '#2b6129');
    ctx.fillStyle = hedgeGrad;
    ctx.fillRect(0, hedgeTop, C.WIDTH, GRID.TOP - hedgeTop + 4);

    const blossomCols = ['#ff9ecb', '#ffe478', '#d7a6ff', '#ffb6d8', '#8be4ff'];
    for (let hx = 14; hx < C.WIDTH + 34; hx += 44) {
      const bumpR = 16 + Math.sin(hx * 0.15) * 3.2;
      ctx.fillStyle = hx % 88 === 14 ? '#56a84f' : '#479440';
      ctx.strokeStyle = 'rgba(40, 72, 36, 0.5)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(hx, hedgeTop + 4, bumpR, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
      ctx.stroke();
    }
    for (let i = 0; i < 18; i++) {
      const fx = 42 + i * 72 + Math.sin(i * 1.7) * 10;
      const fy = hedgeTop + 8 + (i % 2) * 7;
      drawFlower(ctx, fx, fy, blossomCols[i % blossomCols.length], '#fff6b0', 3.8);
    }

    // Left welcoming stone porch & white picket fence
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

    for (let r = 0; r < 5; r++) {
      const cy = GRID.TOP + 54 + r * 118;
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

    // 7 x 16 Staggered Checkerboard Magic Lawn (people stand on light squares; dark squares keep open space!)
    const grid = plot && plot.grid;
    for (let r = 0; r < GRID.ROWS; r++) {
      for (let c = 0; c < GRID.COLS; c++) {
        const cx = GRID.LEFT + c * GRID.CELL_W;
        const cy = GRID.TOP + r * GRID.CELL_H;
        const occupied = GRID.isOccupiedCell(r, c);
        const person = grid && grid[r] && grid[r][c];
        const eff = person && person.effect;

        ctx.fillStyle = occupied
          ? (r % 2 === 0 ? '#83cd61' : '#7cc55a')
          : (r % 2 === 0 ? '#68b24c' : '#62ab46');
        ctx.fillRect(cx, cy, GRID.CELL_W, GRID.CELL_H);

        if (eff && TILE_TINTS[eff]) {
          ctx.fillStyle = TILE_TINTS[eff][0];
          ctx.fillRect(cx, cy, GRID.CELL_W, GRID.CELL_H);
        } else {
          ctx.fillStyle = occupied ? 'rgba(255, 255, 224, 0.10)' : 'rgba(255, 255, 224, 0.04)';
          ctx.fillRect(cx, cy, GRID.CELL_W, 5);
          if (!occupied && (r * 7 + c * 11) % 5 === 1) {
            drawFlower(ctx, cx + GRID.CELL_W * 0.5, cy + GRID.CELL_H * 0.58, '#fffdf5', '#ffe169', 2.8);
          }
        }
      }
    }

    // Crisp staggered checkerboard divider lines
    ctx.strokeStyle = 'rgba(255, 252, 232, 0.22)';
    ctx.lineWidth = 1.2;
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

  function drawGridHighlights(ctx, plot, skin, t) {
    if (!plot) return;
    const accent = SKIN_ACCENTS[skin] || '#e83e8c';

    // Hover cell highlight tinted by active Lydia skin!
    if (plot.hoverCell) {
      const hr = plot.hoverCell.row;
      const hc = plot.hoverCell.col;
      const hx = GRID.LEFT + hc * GRID.CELL_W;
      const hy = GRID.TOP + hr * GRID.CELL_H;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(hx + 3, hy + 3, GRID.CELL_W - 6, GRID.CELL_H - 6, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Target marker on the person Lydia is walking toward
    if (plot.pendingTarget) {
      const pt = plot.pendingTarget;
      const tx = GRID.LEFT + pt.col * GRID.CELL_W;
      const ty = GRID.TOP + pt.row * GRID.CELL_H;
      const pulse = 0.65 + 0.35 * Math.sin(t * 7.5);
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.8;
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.roundRect(tx + 5, ty + 5, GRID.CELL_W - 10, GRID.CELL_H - 10, 8);
      ctx.stroke();
      ctx.restore();
    }

    // Glowing ground ring beneath Lydia colored by active skin
    const h = plot.hero;
    if (h) {
      const pulse = 1 + Math.sin(t * 5.2) * 0.06;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(h.x, h.y + 3, 27 * pulse, 10 * pulse, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(h.x, h.y + 3, 31 * pulse, 12.5 * pulse, 0, 0, Math.PI * 2);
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

  function drawGridPerson(ctx, person, t) {
    const sprite = getPersonSprite(person);
    if (!sprite) return;

    const eff = person.effect;
    const isFrozen = eff === 'elsa';
    const isAsleep = eff === 'aurora';
    const isAnimal = eff === 'wizard';
    const bob = isFrozen
      ? 0
      : (isAsleep
        ? Math.sin(t * 2.5 + person.bobPhase) * 0.025
        : (isAnimal
          ? Math.abs(Math.sin(t * 4.2 + person.bobPhase)) * 0.04
          : Math.sin(t * 2.2 + person.bobPhase) * 0.015));
    const tilt = isAsleep
      ? 0.075 * person.faceDir + Math.sin(t * 2.1 + person.bobPhase) * 0.028
      : 0;
    const shiverX = isFrozen ? Math.sin(t * 26 + person.bobPhase) * 0.7 : 0;

    ctx.save();
    ctx.translate(person.x + shiverX, person.y);
    if (tilt !== 0) ctx.rotate(tilt);
    ctx.scale(1 - bob * 0.4, 1 + bob);
    ctx.drawImage(
      sprite,
      0, 0, sprite.width, sprite.height,
      -SPRITE_FOOT_X, -SPRITE_FOOT_Y, SPRITE_W, SPRITE_H
    );
    ctx.restore();

    if (isAsleep) {
      const headH = person.size === 'child' ? 54 : 70;
      drawFloatingZzz(ctx, person.x, person.y - headH, person.bobPhase, t);
    }
  }

  function drawLiveHero(ctx, hero, baseState, activeCast, t) {
    const C = window.LydiaGame.Constants;
    const Chars = window.LydiaGame.Art && window.LydiaGame.Art.Characters;
    if (!Chars || !Chars.drawLydia || !hero) return;

    const skin = baseState.skin || 'classic';
    const localX = hero.x / GRID.HERO_SCALE;
    const isCasting = Boolean(activeCast);
    const mockEgg = isCasting
      ? {
          kind: activeCast.kind || skin,
          phase: 'cast',
          timer: activeCast.timer,
          casterX: localX,
          targetX: activeCast.target.x / GRID.HERO_SCALE
        }
      : null;

    const laneState = {
      phase: baseState.phase,
      skin: skin,
      pointer: { active: false },
      lydia: {
        poseId: 'special_sandbox_hero',
        x: localX,
        y: C.WALK_Y,
        faceDir: hero.faceDir || 1,
        animState: isCasting ? 'happy' : (hero.walking ? 'walk' : 'idle'),
        walkPhase: hero.walkPhase || 0,
        animTimer: hero.animTimer || 0,
        motion: hero.motion || { speedNorm: 0, lean: 0, hairLag: 0, skirtSway: 0 }
      },
      speech: baseState.speech,
      skeleton: baseState.skeleton,
      plot: {
        skinEgg: mockEgg,
        rapunzelEgg: mockEgg && mockEgg.kind === 'rapunzel' ? mockEgg : null
      }
    };

    ctx.save();
    ctx.translate(0, hero.y);
    ctx.scale(GRID.HERO_SCALE, GRID.HERO_SCALE);
    ctx.translate(0, -C.WALK_Y);
    Chars.drawLydia(ctx, laneState, t, {});
    ctx.restore();
  }

  function drawActiveMagicBeam(ctx, hero, activeCast) {
    if (!hero || !activeCast || !activeCast.target) return;
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;
    const kind = activeCast.kind || 'aurora';
    const u = Math.min(1, activeCast.timer / activeCast.duration);
    const sx = hero.x + (hero.faceDir || 1) * 18;
    const sy = hero.y - 46;
    const tx = activeCast.target.x;
    const ty = activeCast.target.y - (activeCast.target.size === 'child' ? 38 : 50);
    const mx = (sx + tx) * 0.5;
    const my = Math.min(sy, ty) - 28;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.globalAlpha = Math.max(0, 1 - u * 0.62);

    if (kind === 'classic') {
      // Cute comic bomb arcing + smoke puff pop!
      if (u < 0.55) {
        const b = u / 0.55;
        const omt = 1 - b;
        const bx = omt * omt * sx + 2 * omt * b * mx + b * b * tx;
        const by = omt * omt * sy + 2 * omt * b * my + b * b * ty;
        ctx.fillStyle = '#332c38';
        ctx.strokeStyle = '#1b161f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bx, by, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (P && P.drawFourPointStar) P.drawFourPointStar(ctx, bx + 6, by - 9, 6, '#ffe478');
      } else {
        const p = (u - 0.55) / 0.45;
        ctx.fillStyle = 'rgba(220, 198, 240, ' + (0.85 * (1 - p)).toFixed(2) + ')';
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 + p;
          ctx.beginPath();
          ctx.arc(tx + Math.cos(a) * (10 + p * 18), ty + Math.sin(a) * (8 + p * 14), 13 * (1 - p * 0.4), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      return;
    }

    if (kind === 'rainbow') {
      const bands = ['#ff5a8a', '#ffb648', '#ffe45c', '#5ce28a', '#59b8ff', '#a56dff'];
      for (let i = 0; i < bands.length; i++) {
        const off = (i - 2.5) * 3.4;
        ctx.strokeStyle = bands[i];
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(sx, sy + off * 0.4);
        ctx.quadraticCurveTo(mx, my + off, tx, ty + off);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    const styles = {
      wizard: { outer: 'rgba(186, 60, 88, 0.78)', inner: '#ffe57f', star1: '#ffe57f', star2: '#ff8da6' },
      rapunzel: { outer: 'rgba(232, 174, 46, 0.85)', inner: '#fff3a8', star1: '#fff3a8', star2: '#ffd44f' },
      elsa: { outer: 'rgba(92, 206, 248, 0.82)', inner: '#ecfbff', star1: '#ffffff', star2: '#8de4ff' },
      aurora: { outer: 'rgba(255, 138, 198, 0.78)', inner: '#fff3b8', star1: '#ffe885', star2: '#ff9ed2' }
    };
    const st = styles[kind] || styles.aurora;

    ctx.strokeStyle = st.outer;
    ctx.lineWidth = 12 * (1 - u * 0.35);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(mx, my, tx, ty);
    ctx.stroke();

    ctx.strokeStyle = st.inner;
    ctx.lineWidth = 4.4 * (1 - u * 0.3);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(mx, my, tx, ty);
    ctx.stroke();

    if (P && typeof P.drawFourPointStar === 'function') {
      for (let i = 0; i < 6; i++) {
        const s = ((i / 6) + u * 0.9) % 1;
        const omt = 1 - s;
        const px = omt * omt * sx + 2 * omt * s * mx + s * s * tx;
        const py = omt * omt * sy + 2 * omt * s * my + s * s * ty;
        P.drawFourPointStar(ctx, px, py, 5 + (i % 2) * 3, i % 2 === 0 ? st.star1 : st.star2);
      }
    }
    ctx.restore();
  }

  function drawHeroChevron(ctx, hero, skin, t) {
    if (!hero) return;
    const accent = SKIN_ACCENTS[skin] || '#e83e8c';
    const bob = Math.sin(t * 5.4) * 3.5;
    const cx = hero.x;
    const cy = hero.y - 90 + bob;
    ctx.save();
    ctx.fillStyle = accent;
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

  function drawMagicTallyPill(ctx, plot) {
    const P = window.LydiaGame.Art && window.LydiaGame.Art.Primitives;
    const INK = (window.LydiaGame.Constants && window.LydiaGame.Constants.INK) || '#3b2e35';
    const counts = (plot && plot.counts) || {};
    const items = [
      { icon: '💣', n: counts.classic || 0 },
      { icon: '🪄', n: counts.wizard || 0 },
      { icon: '🎀', n: counts.rapunzel || 0 },
      { icon: '❄️', n: counts.elsa || 0 },
      { icon: '🌈', n: counts.rainbow || 0 },
      { icon: '😴', n: counts.aurora || 0 }
    ];

    // Measure live DOM bounds of #princess-bar & #btn-settings inside shared .canvas-frame
    // (offsetLeft/offsetWidth stay accurate even under mobile portrait CSS rotate(90deg)!)
    let safeLeft = 430;
    let safeRight = 1192;
    if (typeof document !== 'undefined') {
      const canvasEl = document.getElementById('game-canvas');
      const barEl = document.getElementById('princess-bar');
      const gearEl = document.getElementById('btn-settings');
      const cw = canvasEl && canvasEl.offsetWidth;
      if (cw && cw > 0) {
        if (barEl && !barEl.classList.contains('is-hidden') && barEl.offsetWidth > 0) {
          safeLeft = ((barEl.offsetLeft + barEl.offsetWidth) / cw) * 1280 + 18;
        }
        if (gearEl && gearEl.offsetWidth > 0) {
          safeRight = (gearEl.offsetLeft / cw) * 1280 - 18;
        }
      }
    }

    const availW = Math.max(240, safeRight - safeLeft);
    const pw = Math.min(436, availW);
    const ph = pw < 370 ? 34 : 38;
    const px = safeLeft + (availW - pw) * 0.5;
    const py = 14;
    const radius = ph * 0.5;

    ctx.save();
    ctx.fillStyle = 'rgba(42, 26, 48, 0.2)';
    ctx.beginPath();
    ctx.roundRect(px + 2, py + 3, pw, ph, radius);
    ctx.fill();

    if (P && typeof P.fillStrokeRounded === 'function') {
      P.fillStrokeRounded(ctx, px, py, pw, ph, radius, '#fff9f2', INK, 2.4);
    } else {
      ctx.fillStyle = '#fff9f2';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, radius);
      ctx.fill();
      ctx.stroke();
    }

    const fontPx = Math.max(12, Math.min(15.5, (pw / 436) * 15.5));
    ctx.font = '800 ' + fontPx.toFixed(1) + 'px "Nunito", "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const padX = pw < 370 ? 8 : 10;
    const segW = (pw - padX * 2) / items.length;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const cx = px + padX + segW * (i + 0.5);
      ctx.fillStyle = it.n > 0 ? '#5b284d' : '#9c8c96';
      ctx.fillText(it.icon + ' ' + it.n, cx, py + ph * 0.5 + 1);
    }
    ctx.restore();
  }

  function render(ctx, state, t) {
    const plot = state.plot || {};
    const grid = plot.grid || [];
    const hero = plot.hero || null;
    const activeCast = plot.activeCast || null;
    const skin = state.skin || 'classic';
    const heroRow = hero ? Math.max(0, Math.min(GRID.ROWS - 1, Math.round(hero.sortRow != null ? hero.sortRow : 4))) : -1;

    drawBackdrop(ctx, plot, t);
    drawGridHighlights(ctx, plot, skin, t);

    // Depth-sort row by row (0 -> 9) so foreground rows overlap rows behind naturally!
    let heroDrawn = false;
    for (let r = 0; r < GRID.ROWS; r++) {
      const rowActors = [];
      const rowCells = grid[r] || [];
      for (let c = 0; c < GRID.COLS; c++) {
        const person = rowCells[c];
        if (person) {
          rowActors.push({ kind: 'person', x: person.x, y: person.y, data: person });
        }
      }
      if (hero && heroRow === r) {
        rowActors.push({ kind: 'hero', x: hero.x, y: hero.y + 2, data: hero });
        heroDrawn = true;
      }

      rowActors.sort(function (a, b) {
        if (Math.abs(a.y - b.y) > 1.5) return a.y - b.y;
        return a.x - b.x;
      });

      for (let k = 0; k < rowActors.length; k++) {
        const item = rowActors[k];
        if (item.kind === 'hero') {
          drawLiveHero(ctx, item.data, state, activeCast, t);
        } else {
          drawGridPerson(ctx, item.data, t);
        }
      }
    }

    if (hero && !heroDrawn) {
      drawLiveHero(ctx, hero, state, activeCast, t);
    }

    drawActiveMagicBeam(ctx, hero, activeCast);
    drawHeroChevron(ctx, hero, skin, t);
    drawMagicTallyPill(ctx, plot);
  }

  window.LydiaGame.Scenes.SpecialSleep = {
    GRID: GRID,
    render: render,
    getTimeOfDay: function () {
      return 'morning';
    }
  };
})();
