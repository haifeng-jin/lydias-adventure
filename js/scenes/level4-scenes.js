(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Scenes = window.LydiaGame.Scenes || {};

  const GRID = {
    ROWS: 5,
    COLS: 8,
    LEFT: 112,
    TOP: 132,
    CELL_W: 136,
    CELL_H: 112,
    RIGHT: 112 + 8 * 136,
    BOTTOM: 132 + 5 * 112,
    LANE_SCALE: 0.50,
    cellCenterX: function (col) {
      return GRID.LEFT + (col + 0.5) * GRID.CELL_W;
    },
    laneY: function (row) {
      return GRID.TOP + (row + 1) * GRID.CELL_H - 12;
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

  function drawCloud(ctx, x, y, s) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 253, 245, 0.88)';
    ctx.beginPath();
    ctx.arc(x, y, 22 * s, 0, Math.PI * 2);
    ctx.arc(x + 22 * s, y - 8 * s, 26 * s, 0, Math.PI * 2);
    ctx.arc(x + 48 * s, y, 20 * s, 0, Math.PI * 2);
    ctx.arc(x - 20 * s, y + 4 * s, 16 * s, 0, Math.PI * 2);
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

  function drawGardenBackdrop(ctx, t) {
    const C = window.LydiaGame.Constants;

    // Warm sunny sky strip behind the garden hedge
    const sky = ctx.createLinearGradient(0, 0, 0, 150);
    sky.addColorStop(0, '#78c9f5');
    sky.addColorStop(0.55, '#b6e6fc');
    sky.addColorStop(1, '#eaf8df');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, C.WIDTH, 155);

    // Gentle sunlit glow from top-right
    const sunGrad = ctx.createRadialGradient(1130, 44, 8, 1130, 44, 150);
    sunGrad.addColorStop(0, 'rgba(255, 248, 196, 0.95)');
    sunGrad.addColorStop(0.35, 'rgba(255, 232, 138, 0.48)');
    sunGrad.addColorStop(1, 'rgba(255, 232, 138, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(960, 0, 320, 160);

    // Slow drifting fluffy clouds
    const drift = (t * 8) % 240;
    drawCloud(ctx, 410 + drift * 0.25, 42, 0.78);
    drawCloud(ctx, 790 - drift * 0.2, 34, 0.92);
    drawCloud(ctx, 1010 + drift * 0.12, 58, 0.62);

    // Lush green hedge wall along top of lawn (layered storybook foliage tufts)
    const hedgeGrad = ctx.createLinearGradient(0, 82, 0, GRID.TOP + 6);
    hedgeGrad.addColorStop(0, '#4e9b47');
    hedgeGrad.addColorStop(0.55, '#3d8239');
    hedgeGrad.addColorStop(1, '#2b6129');
    ctx.fillStyle = hedgeGrad;
    ctx.fillRect(0, 96, C.WIDTH, GRID.TOP - 90);
    // Outlined leafy crown silhouettes along top hedge
    for (let hx = 14; hx < C.WIDTH + 34; hx += 44) {
      const bumpR = 25 + Math.sin(hx * 0.13) * 5;
      ctx.fillStyle = hx % 88 === 14 ? '#55a64d' : '#479440';
      ctx.strokeStyle = 'rgba(42, 74, 38, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(hx, 99, bumpR, Math.PI * 0.92, Math.PI * 2.08);
      ctx.fill();
      ctx.stroke();
      // Sunlit leaf highlight puff
      ctx.fillStyle = 'rgba(164, 228, 124, 0.34)';
      ctx.beginPath();
      ctx.arc(hx - 6, 91, bumpR * 0.46, 0, Math.PI * 2);
      ctx.fill();
      // Subtle lower leaf shadow scalloped curve
      ctx.fillStyle = 'rgba(34, 78, 32, 0.24)';
      ctx.beginPath();
      ctx.arc(hx + 8, 118, bumpR * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }

    // Scattered colorful garden blossoms along the hedge
    const blossomCols = ['#ff9ecb', '#ffe478', '#b7a6ff', '#8be4ff', '#ffb685'];
    for (let i = 0; i < 16; i++) {
      const fx = 62 + i * 76 + Math.sin(i * 1.9) * 14;
      const fy = 104 + (i % 3) * 9;
      drawFlower(ctx, fx, fy, blossomCols[i % blossomCols.length], '#fff6b0', 4.8);
    }

    // Left sunlit garden porch/turf edge with subtle stone tile joints
    const leftGrad = ctx.createLinearGradient(0, GRID.TOP, GRID.LEFT, GRID.TOP);
    leftGrad.addColorStop(0, '#ece0ca');
    leftGrad.addColorStop(0.76, '#dfd0b5');
    leftGrad.addColorStop(1, '#c8b695');
    ctx.fillStyle = leftGrad;
    ctx.fillRect(0, GRID.TOP, GRID.LEFT, C.HEIGHT - GRID.TOP);
    ctx.strokeStyle = 'rgba(128, 112, 88, 0.22)';
    ctx.lineWidth = 1.2;
    for (let ty = GRID.TOP + 56; ty < GRID.BOTTOM; ty += 56) {
      ctx.beginPath(); ctx.moveTo(0, ty); ctx.lineTo(GRID.LEFT - 32, ty); ctx.stroke();
    }

    // Cozy white picket fence along the left boundary with bevels & post shadow
    ctx.fillStyle = 'rgba(59, 46, 53, 0.14)';
    ctx.fillRect(GRID.LEFT - 14, GRID.TOP, 14, GRID.BOTTOM - GRID.TOP);
    ctx.fillStyle = '#ddd2be';
    ctx.fillRect(GRID.LEFT - 28, GRID.TOP - 4, 24, GRID.BOTTOM - GRID.TOP + 8);
    // Horizontal support rails
    ctx.fillStyle = '#f8f2e4';
    ctx.strokeStyle = 'rgba(116, 102, 82, 0.48)';
    ctx.lineWidth = 1.3;
    ctx.fillRect(GRID.LEFT - 34, GRID.TOP + 10, 22, GRID.BOTTOM - GRID.TOP - 20);
    for (let py = GRID.TOP + 4; py < GRID.BOTTOM - 4; py += 28) {
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = 'rgba(104, 90, 74, 0.56)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(GRID.LEFT - 36, py + 4);
      ctx.lineTo(GRID.LEFT - 12, py + 4);
      ctx.lineTo(GRID.LEFT - 3, py + 12);
      ctx.lineTo(GRID.LEFT - 12, py + 20);
      ctx.lineTo(GRID.LEFT - 36, py + 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Crisp lower edge bevel & nail dots
      ctx.fillStyle = 'rgba(196, 182, 160, 0.35)';
      ctx.fillRect(GRID.LEFT - 35, py + 16.5, 22, 2.5);
      ctx.fillStyle = 'rgba(120, 106, 88, 0.45)';
      ctx.beginPath();
      ctx.arc(GRID.LEFT - 28, py + 12, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lush welcoming porch flower beds with layered green leaves
    for (let r = 0; r < GRID.ROWS; r++) {
      const cy = GRID.TOP + (r + 0.5) * GRID.CELL_H;
      // Soft leafy cluster behind flowers
      ctx.fillStyle = '#539c4c';
      ctx.strokeStyle = 'rgba(42, 74, 38, 0.42)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(38, cy + 4, 22, 15, -0.15, 0, Math.PI * 2);
      ctx.ellipse(54, cy + 16, 16, 11, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#73be62';
      ctx.beginPath();
      ctx.ellipse(34, cy - 2, 13, 8, -0.25, 0, Math.PI * 2);
      ctx.fill();
      drawFlower(ctx, 35, cy - 16, blossomCols[r % blossomCols.length], '#ffe680', 6.6);
      drawFlower(ctx, 56, cy + 16, blossomCols[(r + 2) % blossomCols.length], '#fff6b0', 5.4);
      drawFlower(ctx, 26, cy + 12, '#fffdf5', '#ffe169', 4.0);
    }

    // Right warm cobblestone entrance walkway where friends & teachers stroll in
    const rightGrad = ctx.createLinearGradient(GRID.RIGHT, GRID.TOP, C.WIDTH, GRID.TOP);
    rightGrad.addColorStop(0, '#c8bba1');
    rightGrad.addColorStop(0.28, '#e3d6bf');
    rightGrad.addColorStop(1, '#d3c4aa');
    ctx.fillStyle = rightGrad;
    ctx.fillRect(GRID.RIGHT, GRID.TOP, C.WIDTH - GRID.RIGHT, C.HEIGHT - GRID.TOP);

    // Cobblestones on right path
    for (let row = 0; row < 12; row++) {
      const sy = GRID.TOP + 8 + row * 48;
      const off = (row % 2) * 18;
      ctx.fillStyle = row % 2 === 0 ? 'rgba(255, 250, 238, 0.45)' : 'rgba(182, 166, 138, 0.34)';
      ctx.strokeStyle = 'rgba(130, 115, 92, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(GRID.RIGHT + 8 + (off * 0.4), sy, 32, 34, 8);
      ctx.roundRect(GRID.RIGHT + 46 + (off * 0.3), sy + 6, 30, 32, 8);
      ctx.fill();
      ctx.stroke();
    }

    // Bottom garden border stone curb
    const curbGrad = ctx.createLinearGradient(0, GRID.BOTTOM, 0, C.HEIGHT);
    curbGrad.addColorStop(0, '#5a9445');
    curbGrad.addColorStop(0.25, '#c9bb9e');
    curbGrad.addColorStop(1, '#a99a7d');
    ctx.fillStyle = curbGrad;
    ctx.fillRect(0, GRID.BOTTOM, C.WIDTH, C.HEIGHT - GRID.BOTTOM);

    // Checkerboard 5×8 magic lawn
    for (let r = 0; r < GRID.ROWS; r++) {
      for (let c = 0; c < GRID.COLS; c++) {
        const cx = GRID.LEFT + c * GRID.CELL_W;
        const cy = GRID.TOP + r * GRID.CELL_H;
        const even = (r + c) % 2 === 0;
        const baseColor = even
          ? (r % 2 === 0 ? '#7ec65c' : '#76bd55')
          : (r % 2 === 0 ? '#68b24c' : '#61a946');
        ctx.fillStyle = baseColor;
        ctx.fillRect(cx, cy, GRID.CELL_W, GRID.CELL_H);

        // Soft top inner highlight per tile for crisp PvZ lawn depth
        ctx.fillStyle = even ? 'rgba(255, 255, 224, 0.08)' : 'rgba(255, 255, 224, 0.04)';
        ctx.fillRect(cx, cy, GRID.CELL_W, 8);

        // Subtle tuft of grass blades
        ctx.strokeStyle = even ? 'rgba(72, 134, 48, 0.32)' : 'rgba(54, 108, 36, 0.32)';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        const gx = cx + 22 + ((r * 37 + c * 53) % 74);
        const gy = cy + 32 + ((r * 41 + c * 29) % 52);
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.quadraticCurveTo(gx - 4, gy - 7, gx - 6, gy - 11);
        ctx.moveTo(gx, gy);
        ctx.quadraticCurveTo(gx + 3, gy - 8, gx + 5, gy - 12);
        ctx.stroke();

        // Tiny lawn daisy every few cells
        if ((r * 3 + c * 5) % 7 === 1) {
          drawFlower(ctx, cx + GRID.CELL_W - 22, cy + 20, '#fffdf5', '#ffe169', 3.1);
        }
      }
    }

    // Crisp subtle lawn lane dividers
    ctx.strokeStyle = 'rgba(255, 252, 232, 0.22)';
    ctx.lineWidth = 1.5;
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

    // Outer lawn frame border
    ctx.strokeStyle = 'rgba(52, 98, 36, 0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(GRID.LEFT, GRID.TOP, GRID.RIGHT - GRID.LEFT, GRID.BOTTOM - GRID.TOP);
  }

  function drawGridHighlights(ctx, plot, t) {
    if (!plot) return;
    const princesses = plot.princesses || [];
    const selected = princesses.find(function (p) { return p.id === plot.selectedId; }) || null;
    const accent = (selected && selected.accent) || '#ffe478';

    // Hover cell highlight
    if (plot.hoverCell) {
      const hx = GRID.LEFT + plot.hoverCell.col * GRID.CELL_W;
      const hy = GRID.TOP + plot.hoverCell.row * GRID.CELL_H;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.19)';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(hx + 4, hy + 4, GRID.CELL_W - 8, GRID.CELL_H - 8, 10);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Destination cell indicator while selected princess walks
    if (selected && selected.walking) {
      const tx = GRID.LEFT + selected.targetCol * GRID.CELL_W;
      const ty = GRID.TOP + selected.targetRow * GRID.CELL_H;
      ctx.save();
      ctx.setLineDash([7, 6]);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.roundRect(tx + 8, ty + 8, GRID.CELL_W - 16, GRID.CELL_H - 16, 10);
      ctx.stroke();
      ctx.restore();
    }

    // Ground selection rings for princesses (strong glow on active princess)
    for (let i = 0; i < princesses.length; i++) {
      const p = princesses[i];
      const isSel = p.id === plot.selectedId;
      ctx.save();
      if (isSel) {
        const pulse = 1 + Math.sin(t * 5.2) * 0.06;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.strokeStyle = p.accent;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 4, 34 * pulse, 13 * pulse, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 4, 39 * pulse, 16 * pulse, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.strokeStyle = p.accent;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 4, 24, 9.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawSelectedChevron(ctx, p, t) {
    const bob = Math.sin(t * 5.5) * 4;
    const cx = p.x;
    const cy = p.y - 134 + bob;
    ctx.save();
    ctx.fillStyle = p.accent;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 12);
    ctx.lineTo(cx - 10, cy - 2);
    ctx.lineTo(cx + 10, cy - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawWalkerCharacter(ctx, w, laneState, t, Chars) {
    const L6Chars = window.LydiaGame.Art && window.LydiaGame.Art.Level6Characters;
    const localX = w.x / GRID.LANE_SCALE;
    const localY = window.LydiaGame.Constants.WALK_Y;
    const Skel = window.LydiaGame.Skeleton;
    const speech = Skel ? Skel.getSpeakerSpeech(laneState, w.charId) : { talking: false, mouthOpen: 0, energy: 0, phase: 0 };
    const walking = !w.paused && !laneState.plot.skinEgg;
    const opts = {
      state: laneState,
      charId: w.charId,
      faceDir: -1,
      walking: walking,
      walkPhase: w.walkPhase || 0,
      speech: speech,
      holdingProp: false
    };

    Chars.drawCharacterWithSkinMagic(ctx, laneState, w.charId, localX, localY, t, function () {
      switch (w.charId) {
        case 'mom':
          Chars.drawMom(ctx, localX, localY, -1, walking ? 'idle' : 'remind', t, opts);
          break;
        case 'dad':
          Chars.drawDad(ctx, localX, localY, -1, walking ? 'idle' : 'talk', t, opts);
          break;
        case 'teacher':
          Chars.drawTeacherMeng(ctx, localX, localY, -1, walking ? 'idle' : 'talk', t, opts);
          break;
        case 'sarah':
          Chars.drawMsSarah(ctx, localX, localY, -1, walking ? 'idle' : 'talk', t, opts);
          break;
        case 'sonali':
          Chars.drawMsSonali(ctx, localX, localY, -1, t, opts);
          break;
        case 'sherry':
          Chars.drawSherry(ctx, localX, localY, t, opts);
          break;
        case 'joyce':
          Chars.drawJoyce(ctx, localX, localY, t, opts);
          break;
        case 'friend':
          Chars.drawClassmate(ctx, localX, localY, false, t, opts);
          break;
        case 'fanfan':
          if (L6Chars && L6Chars.drawFanfan) L6Chars.drawFanfan(ctx, localX, localY, t, opts);
          break;
        case 'linlin':
          if (L6Chars && L6Chars.drawLinlin) L6Chars.drawLinlin(ctx, localX, localY, t, opts);
          break;
        case 'misoOwner':
          if (L6Chars && L6Chars.drawMisoOwner) {
            L6Chars.drawMisoOwner(ctx, localX, localY, -1, walking ? 'idle' : 'talk', t, Object.assign({}, opts, { holdingLeash: false }));
          }
          break;
        case 'miso':
          if (L6Chars && L6Chars.drawMiso) L6Chars.drawMiso(ctx, localX, localY, -1, t, opts);
          break;
        default:
          break;
      }
    });
  }

  function drawLanePrincess(ctx, p, baseState, activeEgg, t, Chars) {
    const C = window.LydiaGame.Constants;
    const localX = p.x / GRID.LANE_SCALE;
    const isCaster = Boolean(activeEgg && activeEgg.casterId === p.poseId);
    const localEgg = isCaster ? activeEgg : null;
    const laneState = {
      phase: baseState.phase,
      skin: p.skin,
      pointer: { active: false },
      lydia: {
        poseId: p.poseId,
        x: localX,
        y: C.WALK_Y,
        faceDir: p.faceDir || 1,
        animState: p.animState || (p.walking ? 'walk' : 'idle'),
        walkPhase: p.walkPhase || 0,
        animTimer: p.animTimer || 0,
        motion: p.motion || { speedNorm: 0, lean: 0, hairLag: 0, skirtSway: 0 }
      },
      speech: baseState.speech,
      skeleton: baseState.skeleton,
      plot: {
        skinEgg: localEgg,
        rapunzelEgg: localEgg && localEgg.kind === 'rapunzel' ? localEgg : null
      }
    };
    Chars.drawLydia(ctx, laneState, t, {});
  }

  function render(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const Chars = window.LydiaGame.Art.Characters;
    const plot = state.plot || {};
    const princesses = plot.princesses || [];
    const walkers = plot.walkers || [];
    const activeEgg = plot.skinEgg || null;

    drawGardenBackdrop(ctx, t);
    drawGridHighlights(ctx, plot, t);

    // Depth-sort lane-by-lane so characters in front naturally overlap rows behind
    for (let r = 0; r < GRID.ROWS; r++) {
      const baselineY = GRID.laneY(r);
      const actors = [];

      for (let i = 0; i < princesses.length; i++) {
        const p = princesses[i];
        if (Math.round(p.sortRow != null ? p.sortRow : p.row) === r) {
          actors.push({ kind: 'princess', x: p.x, y: p.y, data: p });
        }
      }
      for (let j = 0; j < walkers.length; j++) {
        const w = walkers[j];
        if (w.row === r) {
          actors.push({ kind: 'walker', x: w.x, y: w.y, data: w });
        }
      }

      // Draw walkers first or sorted by y/x so magic tethers/beams stay crystal clear
      actors.sort(function (a, b) {
        if (Math.abs(a.y - b.y) > 2) return a.y - b.y;
        return a.x - b.x;
      });

      for (let k = 0; k < actors.length; k++) {
        const a = actors[k];
        if (a.kind === 'princess') {
          ctx.save();
          ctx.translate(0, a.y);
          ctx.scale(GRID.LANE_SCALE, GRID.LANE_SCALE);
          ctx.translate(0, -C.WALK_Y);
          drawLanePrincess(ctx, a.data, state, activeEgg, t, Chars);
          ctx.restore();
        } else {
          const w = a.data;
          const isTarget = Boolean(activeEgg && (activeEgg.walkerUid === w.uid || (!activeEgg.walkerUid && activeEgg.charId === w.charId)));
          const localEgg = isTarget ? activeEgg : null;
          const laneState = {
            phase: state.phase,
            skin: localEgg ? localEgg.kind : state.skin,
            lydia: { x: localEgg && localEgg.casterX != null ? localEgg.casterX : 0 },
            speech: state.speech,
            skeleton: state.skeleton,
            plot: {
              skinEgg: localEgg,
              rapunzelEgg: localEgg && localEgg.kind === 'rapunzel' ? localEgg : null
            }
          };
          ctx.save();
          ctx.translate(0, w.y);
          ctx.scale(GRID.LANE_SCALE, GRID.LANE_SCALE);
          ctx.translate(0, -C.WALK_Y);
          drawWalkerCharacter(ctx, w, laneState, t, Chars);
          ctx.restore();
        }
      }
    }

    // Selected princess overhead chevron indicator
    const selected = princesses.find(function (p) { return p.id === plot.selectedId; });
    if (selected) {
      drawSelectedChevron(ctx, selected, t);
    }
  }

  window.LydiaGame.Scenes.Level4 = {
    GRID: GRID,
    render: render,
    getTimeOfDay: function () {
      return 'morning';
    }
  };
})();
