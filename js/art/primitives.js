(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Art = window.LydiaGame.Art || {};

  const DUST_MOTES = [];
  for (let i = 0; i < 24; i++) {
    DUST_MOTES.push({
      x: (i * 173 + 90) % 1160 + 60,
      y: (i * 97 + 60) % 430 + 60,
      r: 1.5 + (i % 3) * 0.85,
      phase: i * 0.95
    });
  }

  function roundedRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function fillStrokeRounded(ctx, x, y, w, h, r, fill, stroke, lw) {
    roundedRect(ctx, x, y, w, h, r);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw || 2.2;
      ctx.stroke();
    }
  }

  function archPath(ctx, x, y, w, h, radius) {
    const ry = Math.min(radius || w / 2, w / 2, h);
    const rx = w / 2;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + ry);
    ctx.ellipse(x + rx, y + ry, rx, ry, 0, Math.PI, 0, false);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  }

  function drawShadowEllipse(ctx, cx, cy, rx, ry, alpha) {
    ctx.save();
    ctx.fillStyle = 'rgba(38, 28, 34, ' + (alpha == null ? 0.2 : alpha) + ')';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function getSkyPalette(tod) {
    if (tod === 'night') {
      return {
        top: '#182042',
        mid: '#293563',
        bot: '#434c7d',
        sun: '#fff2b6',
        sunGlow: 'rgba(255, 240, 178, 0.28)',
        sunY: 0.24,
        beam: '190, 210, 255',
        beamAlpha: 0.12,
        isNight: true
      };
    }
    if (tod === 'evening') {
      return {
        top: '#394678',
        mid: '#7a638e',
        bot: '#e8a27c',
        sun: '#ffe8a3',
        sunGlow: 'rgba(255, 224, 150, 0.30)',
        sunY: 0.30,
        beam: '255, 214, 156',
        beamAlpha: 0.15,
        isNight: true
      };
    }
    if (tod === 'dream') {
      return {
        top: '#241c4a',
        mid: '#4d3678',
        bot: '#9e6ca3',
        sun: '#fff4c4',
        sunGlow: 'rgba(255, 232, 168, 0.36)',
        sunY: 0.24,
        beam: '225, 198, 255',
        beamAlpha: 0.16,
        isNight: true
      };
    }
    if (tod === 'sunset') {
      return {
        top: '#df7f62',
        mid: '#f4b384',
        bot: '#ffe4b5',
        sun: '#ffd57e',
        sunGlow: 'rgba(255, 213, 126, 0.35)',
        sunY: 0.44,
        beam: '255, 198, 128',
        beamAlpha: 0.22
      };
    }
    if (tod === 'noon') {
      return {
        top: '#6bb8ec',
        mid: '#b8e3fb',
        bot: '#eef8ff',
        sun: '#fff4a8',
        sunGlow: 'rgba(255, 244, 168, 0.35)',
        sunY: 0.22,
        beam: '255, 250, 220',
        beamAlpha: 0.18
      };
    }
    if (tod === 'afternoon') {
      return {
        top: '#76b8e6',
        mid: '#cae7f8',
        bot: '#fff1d3',
        sun: '#ffe88a',
        sunGlow: 'rgba(255, 232, 138, 0.35)',
        sunY: 0.27,
        beam: '255, 235, 175',
        beamAlpha: 0.2
      };
    }
    return {
      top: '#86c5ea',
      mid: '#cfeefb',
      bot: '#fff4d4',
      sun: '#ffe482',
      sunGlow: 'rgba(255, 228, 130, 0.38)',
      sunY: 0.25,
      beam: '255, 240, 185',
      beamAlpha: 0.22
    };
  }

  function drawCloud(ctx, x, y, scale, shape) {
    const s = shape || [22, 24, -8, 27, 52, 1, 19];
    ctx.beginPath();
    ctx.arc(x, y, s[0] * scale, 0, Math.PI * 2);
    ctx.arc(x + s[1] * scale, y + s[2] * scale, s[3] * scale, 0, Math.PI * 2);
    ctx.arc(x + s[4] * scale, y + s[5] * scale, s[6] * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCircleCluster(ctx, circles, fillStyle, radiusOffset) {
    const rOff = radiusOffset || 0;
    ctx.fillStyle = fillStyle;
    for (let i = 0; i < circles.length; i++) {
      const p = circles[i];
      ctx.beginPath();
      ctx.arc(p[0], p[1], p[2] + rOff, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawClippedShape(ctx, traceFn, fill, stroke, lw, innerFn) {
    if (fill) {
      ctx.fillStyle = fill;
      traceFn();
      ctx.fill();
    }
    if (innerFn) {
      ctx.save();
      traceFn();
      ctx.clip();
      innerFn();
      ctx.restore();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw == null ? 2.2 : lw;
      traceFn();
      ctx.stroke();
    }
  }

  function strokeOutlinedPath(ctx, traceFn, innerColor, innerW, outerColor, outerW, cap, join) {
    ctx.save();
    ctx.lineCap = cap || 'round';
    if (join) ctx.lineJoin = join;
    traceFn();
    ctx.strokeStyle = outerColor;
    ctx.lineWidth = outerW;
    ctx.stroke();
    ctx.strokeStyle = innerColor;
    ctx.lineWidth = innerW;
    ctx.stroke();
    ctx.restore();
  }

  function drawFlower(ctx, cx, cy, cfg) {
    const petals = cfg.petals || 8;
    const dist = cfg.dist || 12;
    const rx = cfg.rx || 5;
    const ry = cfg.ry || 8;
    const angleOffset = cfg.angleOffset != null ? cfg.angleOffset : Math.PI / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = cfg.petalColor || '#f2b84b';
    for (let i = 0; i < petals; i++) {
      const a = (i * Math.PI * 2) / petals;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * dist, Math.sin(a) * dist, rx, ry, a + angleOffset, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = cfg.centerColor || '#784e30';
    ctx.beginPath();
    ctx.arc(0, 0, cfg.centerR || 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawWainscotedWall(ctx, opts) {
    const C = window.LydiaGame.Constants;
    const h = opts.height || 520;
    const splitY = opts.splitY || 392;
    ctx.fillStyle = opts.wallFill;
    ctx.fillRect(0, 0, C.WIDTH, h);
    ctx.fillStyle = opts.wainscotColor;
    ctx.fillRect(0, splitY, C.WIDTH, h - splitY);
    if (opts.trimColor) {
      ctx.strokeStyle = opts.trimColor;
      ctx.lineWidth = opts.trimWidth || 4;
      ctx.beginPath();
      ctx.moveTo(0, splitY);
      ctx.lineTo(C.WIDTH, splitY);
      ctx.stroke();
    }
  }

  function drawLabelBox(ctx, x, y, w, h, text, opts) {
    const C = window.LydiaGame.Constants;
    const o = opts || {};
    fillStrokeRounded(ctx, x, y, w, h, o.radius != null ? o.radius : 10, o.fill || '#fffaf0', o.stroke || C.INK, o.lw != null ? o.lw : 2);
    ctx.fillStyle = o.textColor || C.INK;
    ctx.font = o.font || ('700 15px ' + C.FONT_FAMILY);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + w / 2, y + h / 2 + (o.textOffsetY || 0));
  }

  function drawBaseboard(ctx, y0) {
    const C = window.LydiaGame.Constants;
    ctx.fillStyle = '#fbf5e8';
    ctx.fillRect(0, y0 - 18, C.WIDTH, 19);
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, y0 - 18);
    ctx.lineTo(C.WIDTH, y0 - 18);
    ctx.moveTo(0, y0 + 1);
    ctx.lineTo(C.WIDTH, y0 + 1);
    ctx.stroke();
  }

  function drawSkyAndClouds(ctx, x, y, w, h, tod, t, opts) {
    const pal = getSkyPalette(tod);
    const o = opts || {};
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, pal.top);
    grad.addColorStop(0.62, pal.mid);
    grad.addColorStop(1, pal.bot);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // Twinkling stars & glowing crescent moon for evening/night/dream skies
    if (pal.isNight) {
      const starCount = Math.max(10, Math.min(34, Math.floor((w * h) / 7200)));
      for (let i = 0; i < starCount; i++) {
        const sx = x + (((i * 197 + 43) % 997) / 997) * w;
        const sy = y + (((i * 131 + 29) % 991) / 991) * h * 0.68;
        const tw = 0.45 + 0.55 * Math.sin(t * (2.1 + (i % 4) * 0.6) + i * 1.7);
        const sr = (i % 5 === 0 ? 3.2 : 1.7) * (0.7 + tw * 0.45);
        ctx.fillStyle = 'rgba(255, 248, 214, ' + (0.35 + tw * 0.62).toFixed(3) + ')';
        if (i % 5 === 0) {
          drawFourPointStar(ctx, sx, sy, sr * 1.8, ctx.fillStyle);
        } else {
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Sun or glowing geometric crescent moon (transparent hollow bite — zero dark occluder circle!)
    if (o.showSun !== false) {
      const sunR = o.sunRadius || Math.min(42, Math.max(16, h * 0.15));
      const sunX = x + w * (o.sunXRatio != null ? o.sunXRatio : 0.78);
      const sunY = y + h * (o.sunYRatio != null ? o.sunYRatio : pal.sunY);
      if (pal.isNight) {
        drawCrescentMoon(ctx, sunX, sunY, sunR, {
          fill: pal.sun,
          glowColor: pal.sunGlow,
          glowRadius: sunR * 1.75
        });
      } else {
        ctx.fillStyle = pal.sunGlow;
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pal.sun;
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Soft clouds (scaled to height)
    const cloudColor =
      tod === 'dream'
        ? 'rgba(236, 216, 255, 0.34)'
        : tod === 'night'
        ? 'rgba(130, 148, 198, 0.24)'
        : tod === 'evening'
        ? 'rgba(246, 206, 212, 0.48)'
        : tod === 'sunset'
        ? 'rgba(255, 235, 215, 0.88)'
        : 'rgba(255, 255, 255, 0.92)';
    const cs = Math.min(1, h / 260);
    ctx.fillStyle = cloudColor;
    const c1 = x + ((w * 0.22 + t * (o.cloudSpeed || 7)) % (w + 140 * cs)) - 70 * cs;
    drawCloud(ctx, c1, y + h * 0.26, cs, [22, 24, -8, 27, 52, 1, 19]);

    if (w > 400) {
      const c2 = x + ((w * 0.64 + t * 4.5) % (w + 180 * cs)) - 90 * cs;
      drawCloud(ctx, c2, y + h * 0.18, cs, [17, 19, -6, 21, 40, 1, 15]);
    }

    ctx.restore();
  }

  function drawClippedWindow(ctx, x, y, w, h, tod, t, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const o = opts || {};

    // Outer frame
    fillStrokeRounded(ctx, x - 10, y - 10, w + 20, h + 20, 10, '#fff9f0', INK, 2.4);

    // Clipped sky + distant trees
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    drawSkyAndClouds(ctx, x, y, w, h, tod, t, {
      sunRadius: Math.min(24, h * 0.16),
      sunXRatio: 0.78,
      sunYRatio: tod === 'sunset' ? 0.56 : 0.28,
      cloudSpeed: 4
    });

    if (o.showTrees !== false) {
      const treeCol = tod === 'sunset' ? '#6c925e' : '#73ab7e';
      const treeDark = tod === 'sunset' ? '#587b4e' : '#5e9669';
      ctx.fillStyle = treeDark;
      ctx.beginPath();
      ctx.arc(x + w * 0.16, y + h + 4, h * 0.27, 0, Math.PI * 2);
      ctx.arc(x + w * 0.84, y + h + 2, h * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = treeCol;
      ctx.beginPath();
      ctx.arc(x + w * 0.44, y + h + 10, h * 0.24, 0, Math.PI * 2);
      ctx.arc(x + w * 0.68, y + h + 8, h * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle glass diagonal reflection
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.12, y);
    ctx.lineTo(x + w * 0.26, y);
    ctx.lineTo(x + w * 0.08, y + h);
    ctx.lineTo(x - w * 0.04, y + h);
    ctx.closePath();
    ctx.fill();

    // Mullions
    ctx.strokeStyle = '#fff9f0';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w / 2, y + h);
    if (o.crossBar !== false) {
      ctx.moveTo(x, y + h * 0.55);
      ctx.lineTo(x + w, y + h * 0.55);
    }
    ctx.stroke();

    ctx.restore();

    // Inner glass outline
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    // Sill
    if (o.showSill !== false) {
      fillStrokeRounded(ctx, x - 15, y + h + 6, w + 30, 12, 5, '#fff9f0', INK, 2);
    }
  }

  function drawSunbeam(ctx, x1, y1, x2, y2, spreadX, colorOrAlpha, alphaMaybe) {
    const color = typeof colorOrAlpha === 'string' ? colorOrAlpha : '255, 240, 185';
    const alpha = typeof colorOrAlpha === 'string' ? alphaMaybe : colorOrAlpha;
    ctx.save();
    const grad = ctx.createLinearGradient(x1, y1, (x1 + x2) / 2 + spreadX, y2);
    grad.addColorStop(0, 'rgba(' + color + ', ' + alpha + ')');
    grad.addColorStop(1, 'rgba(' + color + ', 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y1);
    ctx.lineTo(x2 + spreadX, y2);
    ctx.lineTo(x1 + spreadX * 0.45, y2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawFourPointStar(ctx, x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.quadraticCurveTo(size * 0.18, -size * 0.18, size, 0);
    ctx.quadraticCurveTo(size * 0.18, size * 0.18, 0, size);
    ctx.quadraticCurveTo(-size * 0.18, size * 0.18, -size, 0);
    ctx.quadraticCurveTo(-size * 0.18, -size * 0.18, 0, -size);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawSparkles(ctx, cx, cy, r, t) {
    ctx.save();
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.8);
    const grad = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r * (1.1 + pulse * 0.18));
    grad.addColorStop(0, 'rgba(255, 225, 130, ' + (0.45 + pulse * 0.18).toFixed(3) + ')');
    grad.addColorStop(1, 'rgba(255, 225, 130, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.25, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 3; i++) {
      const ang = t * 1.15 + i * ((Math.PI * 2) / 3);
      const sx = cx + Math.cos(ang) * (r * 0.84);
      const sy = cy + Math.sin(ang) * (r * 0.64);
      const sc = 4.5 + 3.5 * Math.abs(Math.sin(t * 3.2 + i * 1.4));
      drawFourPointStar(ctx, sx, sy, sc, '#fff7cf');
    }
    ctx.restore();
  }

  function drawDustMotes(ctx, t, minX, maxX) {
    ctx.save();
    for (let i = 0; i < DUST_MOTES.length; i++) {
      const m = DUST_MOTES[i];
      if (m.x < minX || m.x > maxX) continue;
      const mx = m.x + Math.sin(t * 0.4 + m.phase) * 16;
      const my = m.y + Math.cos(t * 0.35 + m.phase) * 12;
      const a = 0.24 + 0.2 * Math.sin(t * 1.4 + m.phase);
      ctx.fillStyle = 'rgba(255, 247, 212, ' + a.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawVignette(ctx, tod) {
    const C = window.LydiaGame.Constants;
    ctx.save();
    const grad = ctx.createRadialGradient(C.WIDTH / 2, C.HEIGHT * 0.48, C.WIDTH * 0.3, C.WIDTH / 2, C.HEIGHT * 0.5, C.WIDTH * 0.69);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, tod === 'sunset' ? 'rgba(72, 34, 24, 0.24)' : 'rgba(28, 22, 34, 0.19)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, C.WIDTH, C.HEIGHT);
    ctx.restore();
  }

  function drawWoodFloor(ctx, yStart) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const y0 = yStart || 520;
    const floorGrad = ctx.createLinearGradient(0, y0, 0, C.HEIGHT);
    floorGrad.addColorStop(0, '#c89b6e');
    floorGrad.addColorStop(1, '#9d6f45');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, y0, C.WIDTH, C.HEIGHT - y0);

    ctx.strokeStyle = 'rgba(84, 52, 28, 0.24)';
    ctx.lineWidth = 1.8;
    for (let y = y0 + 26; y < C.HEIGHT; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(C.WIDTH, y);
      ctx.stroke();
    }
    for (let row = 0; row < 7; row++) {
      const py = y0 + row * 30;
      const offset = (row % 2) * 90;
      for (let px = offset; px < C.WIDTH; px += 180) {
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, py + 30);
        ctx.stroke();
      }
    }

    // Crisp baseboard
    drawBaseboard(ctx, y0);
  }

  function drawTileFloor(ctx, yStart, colorA, colorB) {
    const C = window.LydiaGame.Constants;
    const y0 = yStart || 520;
    ctx.fillStyle = colorA;
    ctx.fillRect(0, y0, C.WIDTH, C.HEIGHT - y0);
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 18; col++) {
        if ((row + col) % 2 === 0) {
          ctx.fillStyle = colorB;
          ctx.fillRect(col * 74, y0 + row * 34, 74, 34);
        }
      }
    }
    ctx.strokeStyle = 'rgba(84, 76, 68, 0.12)';
    ctx.lineWidth = 1.4;
    for (let y = y0; y < C.HEIGHT; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(C.WIDTH, y);
      ctx.stroke();
    }

    drawBaseboard(ctx, y0);
  }

  function drawCeilingLamp(ctx, cx, dropLen, shadeColor) {
    const INK = window.LydiaGame.Constants.INK;
    ctx.save();
    // Soft ambient warm pool
    const glow = ctx.createRadialGradient(cx, dropLen + 26, 8, cx, dropLen + 60, 145);
    glow.addColorStop(0, 'rgba(255, 240, 185, 0.28)');
    glow.addColorStop(1, 'rgba(255, 240, 185, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, dropLen + 56, 145, 0, Math.PI * 2);
    ctx.fill();

    // Cord
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, dropLen);
    ctx.stroke();

    // Bulb
    ctx.fillStyle = '#fff5bd';
    ctx.beginPath();
    ctx.arc(cx, dropLen + 18, 9, 0, Math.PI * 2);
    ctx.fill();

    // Dome shade
    ctx.fillStyle = shadeColor || '#e8b974';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, dropLen + 18, 28, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawBunting(ctx, x1, x2, y, sag, colors) {
    const cols = colors || ['#e06d53', '#f2b84b', '#5fb3a9', '#9e8ac7'];
    ctx.save();
    ctx.strokeStyle = '#7a6875';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.quadraticCurveTo((x1 + x2) / 2, y + sag, x2, y);
    ctx.stroke();
    const count = 12;
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count;
      const fx = x1 + (x2 - x1) * u;
      const fy = y + 2 * sag * u * (1 - u);
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.moveTo(fx - 12, fy);
      ctx.lineTo(fx + 12, fy);
      ctx.lineTo(fx, fy + 24);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawLushBush(ctx, cx, cy, scale, tod) {
    const INK = window.LydiaGame.Constants.INK;
    const s = scale || 1;
    const dark = tod === 'sunset' ? '#496e40' : '#407b4d';
    const mid = tod === 'sunset' ? '#5c874d' : '#53945d';
    const light = tod === 'sunset' ? '#79a462' : '#73b376';

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    drawShadowEllipse(ctx, 0, 44, 78, 12, 0.22);

    // Outer ink outline silhouette drawn as a single crisp puffy cloud
    const puffs = [
      [-44, 10, 38],
      [44, 12, 36],
      [-20, -14, 42],
      [22, -10, 40],
      [0, 14, 44]
    ];
    drawCircleCluster(ctx, puffs, INK, 2.6);
    ctx.fillRect(-52, 26, 104, 20);

    drawCircleCluster(ctx, puffs, dark, 0);
    ctx.fillRect(-50, 22, 100, 21);

    drawCircleCluster(ctx, [
      [-38, 4, 30], [38, 6, 28], [-16, -14, 34], [18, -10, 32], [0, 6, 34]
    ], mid, 0);

    drawCircleCluster(ctx, [
      [-18, -22, 18], [16, -18, 16], [-36, -4, 13]
    ], light, 0);

    // Tiny decorative wildflower dots
    const flowers = [
      [-34, -8, '#fff4bf'],
      [28, -14, '#f7b2c4'],
      [42, 10, '#fff4bf']
    ];
    flowers.forEach(function (f) {
      ctx.fillStyle = f[2];
      ctx.beginPath();
      ctx.arc(f[0], f[1], 4.2, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  /**
   * Shared geometric crescent moon renderer.
   * Traces the exact outer and inner circular arcs of a true crescent so the
   * cutout is 100% transparent to whatever sky, aurora, glow, or backdrop lies behind it.
   */
  function drawCrescentMoon(ctx, cx, cy, r, opts) {
    const o = opts || {};
    const fill = o.fill || '#fff4c4';
    const stroke = o.stroke || null;
    const lw = o.lw != null ? o.lw : 1.8;
    const dx = r * (o.biteOffsetX != null ? o.biteOffsetX : 0.45);
    const dy = r * (o.biteOffsetY != null ? o.biteOffsetY : -0.17);
    const r2 = r * (o.biteRadius != null ? o.biteRadius : 0.84);
    const rot = o.rotation || 0;

    ctx.save();
    ctx.translate(cx, cy);
    if (rot) ctx.rotate(rot);

    // Optional soft radial moonlight aura (smoothly fades to transparent, never a hard circle)
    if (o.glowColor) {
      const gr = o.glowRadius || r * 1.75;
      const halo = ctx.createRadialGradient(-r * 0.15, r * 0.06, r * 0.15, 0, 0, gr);
      halo.addColorStop(0, o.glowColor);
      halo.addColorStop(1, 'rgba(255, 246, 200, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, gr, 0, Math.PI * 2);
      ctx.fill();
    }

    const d = Math.hypot(dx, dy);
    const theta = Math.atan2(dy, dx);
    const cosAlpha = Math.max(-1, Math.min(1, (r * r + d * d - r2 * r2) / (2 * r * d)));
    const alpha = Math.acos(cosAlpha);
    const a1 = theta + alpha;
    const a2 = theta - alpha;
    const p1x = Math.cos(a1) * r;
    const p1y = Math.sin(a1) * r;
    const p2x = Math.cos(a2) * r;
    const p2y = Math.sin(a2) * r;
    const b1 = Math.atan2(p1y - dy, p1x - dx);
    const b2 = Math.atan2(p2y - dy, p2x - dx);

    ctx.beginPath();
    ctx.arc(0, 0, r, a1, a2, false);
    ctx.arc(dx, dy, r2, b2, b1, true);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  window.LydiaGame.Art.Primitives = {
    roundedRect: roundedRect,
    fillStrokeRounded: fillStrokeRounded,
    archPath: archPath,
    drawShadowEllipse: drawShadowEllipse,
    getSkyPalette: getSkyPalette,
    drawCrescentMoon: drawCrescentMoon,
    drawSkyAndClouds: drawSkyAndClouds,
    drawClippedWindow: drawClippedWindow,
    drawSunbeam: drawSunbeam,
    drawFourPointStar: drawFourPointStar,
    drawSparkles: drawSparkles,
    drawDustMotes: drawDustMotes,
    drawVignette: drawVignette,
    drawWoodFloor: drawWoodFloor,
    drawTileFloor: drawTileFloor,
    drawCeilingLamp: drawCeilingLamp,
    drawBunting: drawBunting,
    drawClippedShape: drawClippedShape,
    strokeOutlinedPath: strokeOutlinedPath,
    drawFlower: drawFlower,
    drawCircleCluster: drawCircleCluster,
    drawWainscotedWall: drawWainscotedWall,
    drawLabelBox: drawLabelBox,
    drawLushBush: drawLushBush
  };
})();
