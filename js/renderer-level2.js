(function () {
  window.LydiaGame = window.LydiaGame || {};

  const INK = '#3b2e35';
  const WIDTH = 1280;
  const HEIGHT = 720;
  const WALK_Y = 598;

  const DUST_MOTES = [];
  for (let i = 0; i < 20; i++) {
    DUST_MOTES.push({
      x: (i * 191 + 70) % 1140 + 70,
      y: (i * 89 + 50) % 410 + 50,
      r: 1.5 + (i % 3) * 0.8,
      phase: i * 1.1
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

  function drawShadowEllipse(ctx, cx, cy, rx, ry, alpha) {
    ctx.save();
    ctx.fillStyle = 'rgba(38, 28, 34, ' + (alpha == null ? 0.2 : alpha) + ')';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSunbeam(ctx, x1, y1, x2, y2, spreadX, color, alpha) {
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
    const grad = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r * (1.1 + pulse * 0.2));
    grad.addColorStop(0, 'rgba(255, 225, 130, ' + (0.45 + pulse * 0.2).toFixed(3) + ')');
    grad.addColorStop(1, 'rgba(255, 225, 130, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.25, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      const ang = t * 1.2 + i * ((Math.PI * 2) / 3);
      const sx = cx + Math.cos(ang) * (r * 0.82);
      const sy = cy + Math.sin(ang) * (r * 0.62);
      const sc = 4.5 + 3.5 * Math.abs(Math.sin(t * 3.2 + i * 1.5));
      drawFourPointStar(ctx, sx, sy, sc, '#fff7cf');
    }
    ctx.restore();
  }

  function drawDirectionSign(ctx, x, y, text, borderColor, t) {
    ctx.save();
    const bob = Math.sin(t * 2.5) * 2.2;
    ctx.translate(x, y + bob);
    ctx.font = '700 15px "PingFang SC", "Microsoft YaHei", sans-serif';
    const tw = ctx.measureText(text).width;
    const pw = tw + 24;
    const ph = 30;
    fillStrokeRounded(ctx, -pw / 2, -ph / 2, pw, ph, 15, 'rgba(251, 245, 232, 0.94)', borderColor || '#c98c24', 2.2);
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 1);
    ctx.restore();
  }

  function getTimeOfDay(state) {
    const stage = state.l2 ? state.l2.stage : 'maze';
    if (stage === 'pack_up') return 'sunset';
    if (stage === 'playground') return 'afternoon';
    if (stage === 'art_class' || stage === 'lunch_time') return 'noon';
    return 'morning';
  }

  function getSkyPalette(tod) {
    if (tod === 'sunset') {
      return { top: '#e78a6a', mid: '#f6b888', bot: '#ffe4b5', sun: '#ffd37c', sunY: 215, beam: '255, 198, 128', beamAlpha: 0.24 };
    }
    if (tod === 'noon') {
      return { top: '#6cb8ec', mid: '#b7e2fb', bot: '#eef8ff', sun: '#fff4a6', sunY: 88, beam: '255, 250, 220', beamAlpha: 0.2 };
    }
    if (tod === 'afternoon') {
      return { top: '#78b9e6', mid: '#cbe7f8', bot: '#fff0d1', sun: '#ffe88a', sunY: 120, beam: '255, 235, 175', beamAlpha: 0.22 };
    }
    return { top: '#8ac7ea', mid: '#cfeefb', bot: '#fff4d4', sun: '#ffe380', sunY: 105, beam: '255, 240, 185', beamAlpha: 0.22 };
  }

  function drawSkyAndClouds(ctx, x, y, w, h, tod, t) {
    const pal = getSkyPalette(tod);
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, pal.top);
    grad.addColorStop(0.62, pal.mid);
    grad.addColorStop(1, pal.bot);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // Sun
    ctx.fillStyle = pal.sun;
    ctx.beginPath();
    ctx.arc(x + w * 0.78, y + pal.sunY, 44, 0, Math.PI * 2);
    ctx.fill();

    // Soft clouds
    ctx.fillStyle = tod === 'sunset' ? 'rgba(255, 232, 212, 0.85)' : 'rgba(255, 255, 255, 0.9)';
    const c1 = x + ((190 + t * 8) % (w + 160)) - 80;
    ctx.beginPath();
    ctx.arc(c1, y + 84, 24, 0, Math.PI * 2);
    ctx.arc(c1 + 26, y + 74, 30, 0, Math.PI * 2);
    ctx.arc(c1 + 56, y + 86, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawDustMotes(ctx, t, minX, maxX) {
    ctx.save();
    for (let i = 0; i < DUST_MOTES.length; i++) {
      const m = DUST_MOTES[i];
      if (m.x < minX || m.x > maxX) continue;
      const mx = m.x + Math.sin(t * 0.4 + m.phase) * 16;
      const my = m.y + Math.cos(t * 0.35 + m.phase) * 12;
      const a = 0.22 + 0.18 * Math.sin(t * 1.4 + m.phase);
      ctx.fillStyle = 'rgba(255, 246, 208, ' + a.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawVignette(ctx, tod) {
    ctx.save();
    const grad = ctx.createRadialGradient(WIDTH / 2, HEIGHT * 0.48, WIDTH * 0.3, WIDTH / 2, HEIGHT * 0.5, WIDTH * 0.7);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, tod === 'sunset' ? 'rgba(72, 34, 24, 0.24)' : 'rgba(28, 22, 34, 0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.restore();
  }

  /* -------------------------------------------------------------
   * Shared props & mini item illustrations
   * ----------------------------------------------------------- */
  function drawBackpackArt(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-16, -42);
    ctx.quadraticCurveTo(0, -64, 16, -42);
    ctx.stroke();
    ctx.strokeStyle = '#c9543c';
    ctx.lineWidth = 3;
    ctx.stroke();
    fillStrokeRounded(ctx, -46, 0, 18, 36, 8, '#3f516d', INK, 2.4);
    fillStrokeRounded(ctx, 28, 0, 18, 36, 8, '#3f516d', INK, 2.4);
    fillStrokeRounded(ctx, -38, -42, 76, 86, 22, '#e06d53', INK, 2.8);
    ctx.save();
    roundedRect(ctx, -38, -42, 76, 86, 22);
    ctx.clip();
    ctx.fillStyle = '#384c6b';
    ctx.fillRect(-40, 22, 80, 28);
    ctx.fillStyle = '#d15a40';
    ctx.beginPath();
    ctx.moveTo(-40, -45);
    ctx.lineTo(40, -45);
    ctx.lineTo(40, -10);
    ctx.quadraticCurveTo(0, 6, -40, -10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();
    roundedRect(ctx, -38, -42, 76, 86, 22);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.stroke();
    fillStrokeRounded(ctx, -24, 4, 48, 28, 10, '#fbf5e8', INK, 2.2);
    ctx.save();
    ctx.translate(0, 18);
    ctx.fillStyle = '#f2b84b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? 9 : 4.2;
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function drawLunchBoxArt(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-18, -22);
    ctx.quadraticCurveTo(0, -48, 18, -22);
    ctx.stroke();
    ctx.strokeStyle = '#6f9e85';
    ctx.lineWidth = 3.2;
    ctx.stroke();
    fillStrokeRounded(ctx, -38, -22, 76, 54, 14, '#7ab093', INK, 2.8);
    fillStrokeRounded(ctx, -40, -24, 80, 22, 10, '#9dd0b4', INK, 2.6);
    fillStrokeRounded(ctx, -38, 2, 76, 10, 0, '#fbf5e8', null);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-38, 2);
    ctx.lineTo(38, 2);
    ctx.moveTo(-38, 12);
    ctx.lineTo(38, 12);
    ctx.stroke();
    fillStrokeRounded(ctx, -10, -8, 20, 16, 6, '#fbf5e8', INK, 2.2);
    ctx.fillStyle = '#e06d53';
    ctx.beginPath();
    ctx.moveTo(0, 27);
    ctx.bezierCurveTo(-11, 20, -11, 12, -4.5, 12.5);
    ctx.bezierCurveTo(-1.5, 12.8, 0, 15.5, 0, 16.5);
    ctx.bezierCurveTo(0, 15.5, 1.5, 12.8, 4.5, 12.5);
    ctx.bezierCurveTo(11, 12, 11, 20, 0, 27);
    ctx.fill();
    ctx.restore();
  }

  function drawSunflowerPainting(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    fillStrokeRounded(ctx, -36, -42, 72, 84, 5, '#fffdf5', '#9c6e46', 4.5);
    ctx.fillStyle = '#cfeaf7';
    ctx.fillRect(-31, -37, 62, 74);
    ctx.fillStyle = '#7bb079';
    ctx.fillRect(-31, 16, 62, 21);
    // Stem
    ctx.strokeStyle = '#3f7d47';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 28);
    ctx.lineTo(0, -8);
    ctx.stroke();
    // Leaves
    ctx.fillStyle = '#5da160';
    ctx.beginPath();
    ctx.ellipse(-10, 12, 9, 5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(10, 8, 9, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    // Petals
    ctx.fillStyle = '#f2b84b';
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI * 2) / 10;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 16, -12 + Math.sin(a) * 16, 6.5, 10, a + Math.PI / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#784e30';
    ctx.beginPath();
    ctx.arc(0, -12, 11, 0, Math.PI * 2);
    ctx.fill();
    // Happy tiny face inside flower
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.arc(-4, -14, 1.8, 0, Math.PI * 2);
    ctx.arc(4, -14, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBallArt(ctx, cx, cy, r) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#e06d53';
    ctx.fillRect(-r, -r, r, r);
    ctx.fillStyle = '#5d86ad';
    ctx.fillRect(0, 0, r, r);
    ctx.fillStyle = '#f2b84b';
    ctx.fillRect(0, -r, r, r * 0.8);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fbf5e8';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawCar(ctx, baseX, baseY, offsetX, doorOpen, headlightsOn, showMom, lydiaInCar, t, bouncing) {
    const x = baseX + offsetX;
    const bounce = bouncing ? Math.sin(t * 26) * 1.8 : 0;
    const wheelAngle = offsetX * 0.04;

    ctx.save();
    drawShadowEllipse(ctx, x + 200, baseY + 42, 206, 16, 0.24);
    if (headlightsOn) {
      const grad = ctx.createLinearGradient(x + 400, baseY - 20, x + 620, baseY + 30);
      grad.addColorStop(0, 'rgba(255, 240, 170, 0.58)');
      grad.addColorStop(1, 'rgba(255, 240, 170, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x + 400, baseY - 30);
      ctx.lineTo(x + 620, baseY - 58);
      ctx.lineTo(x + 620, baseY + 56);
      ctx.lineTo(x + 400, baseY + 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.translate(x, baseY + bounce);
    ctx.scale(0.92, 0.92);

    ctx.fillStyle = '#4e798d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(22, -48);
    ctx.lineTo(68, -142);
    ctx.quadraticCurveTo(84, -172, 128, -172);
    ctx.lineTo(258, -172);
    ctx.quadraticCurveTo(298, -172, 326, -134);
    ctx.lineTo(368, -76);
    ctx.lineTo(418, -68);
    ctx.quadraticCurveTo(442, -62, 444, -36);
    ctx.lineTo(444, 6);
    ctx.quadraticCurveTo(442, 24, 418, 24);
    ctx.lineTo(28, 24);
    ctx.quadraticCurveTo(6, 22, 6, -4);
    ctx.lineTo(6, -34);
    ctx.quadraticCurveTo(6, -46, 22, -48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#6c9cb0';
    ctx.fillRect(14, -22, 422, 24);

    // Windows
    fillStrokeRounded(ctx, 84, -152, 114, 72, 14, '#c7e8f5', INK, 2.4);
    ctx.fillStyle = '#c7e8f5';
    ctx.beginPath();
    ctx.moveTo(212, -152);
    ctx.lineTo(276, -152);
    ctx.quadraticCurveTo(296, -152, 314, -126);
    ctx.lineTo(342, -80);
    ctx.lineTo(212, -80);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (lydiaInCar) {
      ctx.save();
      roundedRect(ctx, 84, -152, 114, 72, 14);
      ctx.clip();
      ctx.fillStyle = '#3a2a2e';
      ctx.beginPath();
      ctx.arc(124, -122, 10, 0, Math.PI * 2);
      ctx.arc(162, -122, 10, 0, Math.PI * 2);
      ctx.arc(142, -108, 23, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe0c7';
      ctx.beginPath();
      ctx.arc(142, -102, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(136, -103, 2.4, 0, Math.PI * 2);
      ctx.arc(148, -103, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c45e53';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(142, -98, 5.5, 0.15, Math.PI - 0.15);
      ctx.stroke();
      ctx.restore();
    }

    if (showMom) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(212, -152);
      ctx.lineTo(276, -152);
      ctx.quadraticCurveTo(296, -152, 314, -126);
      ctx.lineTo(342, -80);
      ctx.lineTo(212, -80);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = '#3e2d32';
      ctx.beginPath();
      ctx.arc(256, -110, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde0c8';
      ctx.beginPath();
      ctx.arc(258, -108, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(264, -110, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (doorOpen > 0.02) {
      fillStrokeRounded(ctx, 90, -76, 112, 92, 8, '#283642', INK, 2.2);
      ctx.save();
      ctx.translate(92, -30);
      ctx.scale(1 - doorOpen * 0.62, 1);
      fillStrokeRounded(ctx, 0, -44, 108, 90, 10, '#5a889d', INK, 2.6);
      ctx.restore();
    }

    fillStrokeRounded(ctx, 418, -36, 26, 20, 8, headlightsOn ? '#fff29c' : '#e8eef2', INK, 2);
    fillStrokeRounded(ctx, 4, -36, 16, 22, 6, '#e06d53', INK, 2);

    [98, 348].forEach(function (wx) {
      ctx.save();
      ctx.translate(wx, 22);
      ctx.rotate(wheelAngle);
      ctx.fillStyle = '#312f38';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e6e3dc';
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#9aa3ad';
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 10, Math.sin(a) * 10, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    ctx.restore();
  }

  /* -------------------------------------------------------------
   * Characters: 孟老师 (Ms. Meng), 小伙伴 (Classmate), Lydia
   * ----------------------------------------------------------- */
  function drawTeacher(ctx, x, y, faceDir, pose, t) {
    const breath = Math.sin(t * 2.1) * 1.8;
    const blink = (t % 4.4) > 4.26;
    ctx.save();
    drawShadowEllipse(ctx, x, y + 6, 36, 10, 0.24);
    ctx.translate(x, y);
    ctx.scale(faceDir >= 0 ? 1 : -1, 1);

    // Legs & flats
    fillStrokeRounded(ctx, -17, -104, 15, 92, 7, '#f5d7c1', INK, 2.2);
    fillStrokeRounded(ctx, 2, -104, 15, 92, 7, '#f5d7c1', INK, 2.2);
    fillStrokeRounded(ctx, -18, -14, 24, 14, 7, '#5a6e94', INK, 2.1);
    fillStrokeRounded(ctx, 0, -14, 24, 14, 7, '#5a6e94', INK, 2.1);

    ctx.translate(0, breath);

    // Dusty-blue dress + warm cream cardigan
    ctx.fillStyle = '#5a789c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-25, -206);
    ctx.lineTo(25, -206);
    ctx.lineTo(36, -68);
    ctx.lineTo(-36, -68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cream cardigan panels
    fillStrokeRounded(ctx, -29, -206, 20, 108, 10, '#fbf1dc', INK, 2.2);
    fillStrokeRounded(ctx, 9, -206, 20, 108, 10, '#fbf1dc', INK, 2.2);

    // Lanyard & teacher ID badge
    ctx.strokeStyle = '#e06d53';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-8, -206);
    ctx.lineTo(0, -162);
    ctx.lineTo(8, -206);
    ctx.stroke();
    fillStrokeRounded(ctx, -9, -164, 18, 22, 3, '#fffdf8', INK, 1.5);
    ctx.fillStyle = '#f2b84b';
    ctx.fillRect(-5, -158, 10, 6);

    // Waving/guiding back arm
    ctx.save();
    ctx.translate(22, -188);
    ctx.rotate(pose === 'wave' || pose === 'happy' ? -1.8 + Math.sin(t * 6) * 0.2 : -0.2);
    fillStrokeRounded(ctx, -8, -4, 16, 56, 8, '#fbf1dc', INK, 2.2);
    ctx.fillStyle = '#fde0c8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 54, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Front arm
    ctx.save();
    ctx.translate(-22, -188);
    ctx.rotate(0.18);
    fillStrokeRounded(ctx, -8, -4, 16, 54, 8, '#fbf1dc', INK, 2.2);
    ctx.fillStyle = '#fde0c8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 52, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Neck
    fillStrokeRounded(ctx, -8, -222, 16, 18, 5, '#fde0c8', INK, 2);

    // Neat dark bun + hair
    ctx.fillStyle = '#33252a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-20, -270, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -248, 32, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#fde0c8';
    ctx.beginPath();
    ctx.arc(4, -248, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft side bangs
    ctx.fillStyle = '#33252a';
    ctx.beginPath();
    ctx.moveTo(-24, -252);
    ctx.quadraticCurveTo(-4, -282, 26, -260);
    ctx.quadraticCurveTo(10, -250, -8, -254);
    ctx.closePath();
    ctx.fill();

    // Round glasses
    ctx.strokeStyle = '#6c523e';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(-1, -248, 8.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(17, -248, 8.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(7.5, -248);
    ctx.lineTo(8.5, -248);
    ctx.stroke();

    // Eyes
    ctx.fillStyle = INK;
    if (blink || pose === 'happy') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-1, -248, 4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(17, -248, 4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-1, -248, 2.8, 0, Math.PI * 2);
      ctx.arc(17, -248, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Warm smile
    ctx.strokeStyle = '#b95a50';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(8, -236, 6.5, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();
  }

  function drawFriend(ctx, x, y, helped, t) {
    const bounce = helped ? Math.abs(Math.sin(t * 5.2)) * -7 : Math.sin(t * 2.4) * 1.5;
    ctx.save();
    drawShadowEllipse(ctx, x, y + 6, 28, 9, 0.22);
    ctx.translate(x, y + bounce);

    // Legs & sneakers
    fillStrokeRounded(ctx, -14, -58, 12, 46, 5, '#4c6c8a', INK, 2.1);
    fillStrokeRounded(ctx, 2, -58, 12, 46, 5, '#4c6c8a', INK, 2.1);
    fillStrokeRounded(ctx, -16, -14, 20, 14, 6, '#f2b84b', INK, 2);
    fillStrokeRounded(ctx, 2, -14, 20, 14, 6, '#f2b84b', INK, 2);

    // Striped yellow-white tee
    fillStrokeRounded(ctx, -22, -124, 44, 68, 14, '#f6d27a', INK, 2.4);
    ctx.fillStyle = '#fbf5e8';
    ctx.fillRect(-20, -104, 40, 10);
    ctx.fillRect(-20, -84, 40, 10);

    // Waving arm
    ctx.save();
    ctx.translate(-20, -112);
    ctx.rotate(helped ? 2.1 + Math.sin(t * 7) * 0.2 : 0.7 + Math.sin(t * 3) * 0.1);
    fillStrokeRounded(ctx, -6, -2, 12, 36, 6, '#f6d27a', INK, 2);
    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(0, 35, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Holding ball once helped!
    if (helped) {
      drawBallArt(ctx, -34, -84, 17);
    }

    // Head + cute cap
    ctx.fillStyle = '#402e2f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(0, -158, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(-2, -154, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cap
    fillStrokeRounded(ctx, -26, -184, 52, 18, 9, '#5d86ad', INK, 2.2);
    fillStrokeRounded(ctx, -34, -172, 26, 8, 4, '#5d86ad', INK, 2);
    // Eyes & expression
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-10, -154, 3, 0, Math.PI * 2);
    ctx.arc(6, -154, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c45e53';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (helped) {
      ctx.arc(-2, -146, 6.5, 0.1, Math.PI - 0.1);
    } else {
      ctx.arc(-2, -142, 5, Math.PI + 0.35, Math.PI * 2 - 0.35);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawLydia(ctx, state, t) {
    const lydia = state.lydia;
    if (lydia.animState === 'inCar' || state.phase === 'complete') return;

    const l2 = state.l2;
    const h = l2.holding;
    const walking = lydia.animState === 'walk';
    const happy = lydia.animState === 'happy';
    const eating = lydia.animState === 'eat';
    const sliding = lydia.animState === 'slide';
    const swinging = lydia.animState === 'swing';

    let drawX = lydia.x;
    let drawY = WALK_Y;

    if (sliding) {
      const p = Math.min(1, lydia.animTimer / 1.1);
      drawX = 258 + p * 90;
      drawY = 445 + p * 145;
    }

    const stride = walking ? Math.sin(lydia.walkPhase) : 0;
    const bob = walking ? Math.abs(Math.cos(lydia.walkPhase)) * -6 : happy ? Math.abs(Math.sin(t * 7)) * -9 : eating ? Math.abs(Math.sin(t * 8)) * -4 : (sliding || swinging) ? 0 : Math.sin(t * 2.6) * 2;
    const blink = (t % 3.4) > 3.26;

    ctx.save();
    if (!sliding && !swinging) {
      drawShadowEllipse(ctx, drawX, WALK_Y + 6, walking ? 31 : 28, 9, 0.25);
    }
    if (swinging) {
      const ang = Math.sin(t * 5.2) * 0.42;
      ctx.translate(560, 268);
      ctx.rotate(ang);
      ctx.translate(0, 258);
    } else {
      ctx.translate(drawX, drawY + bob);
    }
    ctx.scale(lydia.faceDir >= 0 ? 1 : -1, 1);

    // Legs
    const legSwing = walking ? stride * 18 : 0;
    [-6, 6].forEach(function (lx, idx) {
      ctx.save();
      ctx.translate(lx, -64);
      ctx.rotate((idx === 0 ? -legSwing : legSwing) * 0.025);
      fillStrokeRounded(ctx, -7, 0, 14, 48, 6, '#ffe0c7', INK, 2.2);
      fillStrokeRounded(ctx, -8, 28, 16, 20, 4, '#fffdf8', INK, 1.8);
      fillStrokeRounded(ctx, -8, 46, 24, 15, 7, '#e06d53', INK, 2.1);
      ctx.restore();
    });

    // Backpack on back if carrying
    if (h.backpack && !sliding && !swinging) {
      ctx.save();
      ctx.translate(-26, -112);
      drawBackpackArt(ctx, 0, 0, 0.54);
      ctx.restore();
    }

    // Back arm
    ctx.save();
    ctx.translate(-14, -128);
    ctx.rotate(walking ? stride * 0.45 : happy ? -1.9 : 0.12);
    fillStrokeRounded(ctx, -7, -2, 13, 40, 6, '#e06d53', INK, 2.1);
    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(0, 39, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Pleated navy skirt
    ctx.fillStyle = '#384c6b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-21, -86);
    ctx.lineTo(21, -86);
    ctx.lineTo(31, -50);
    ctx.lineTo(-31, -50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Coral cardigan
    fillStrokeRounded(ctx, -23, -138, 46, 56, 15, '#e06d53', INK, 2.5);
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-6, -136, 9, 5.5, 0.3, 0, Math.PI * 2);
    ctx.ellipse(6, -136, 9, 5.5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Front arm + carried Level 2 item!
    ctx.save();
    ctx.translate(14, -126);
    ctx.rotate(eating ? -1.1 : happy ? -2.0 + Math.sin(t * 9) * 0.2 : walking ? -stride * 0.45 : -0.25);
    fillStrokeRounded(ctx, -7, -2, 13, 40, 6, '#e06d53', INK, 2.1);
    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(0, 39, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (eating) {
      // Cute sandwich!
      fillStrokeRounded(ctx, -2, 34, 24, 18, 4, '#f8e6b8', INK, 1.8);
      ctx.fillStyle = '#e06d53';
      ctx.fillRect(0, 41, 20, 4);
    } else if (h.artwork) {
      drawSunflowerPainting(ctx, 14, 34, 0.48);
    } else if (h.ball) {
      drawBallArt(ctx, 10, 46, 15);
    } else if (h.lunch) {
      drawLunchBoxArt(ctx, 6, 52, 0.4);
    } else if (h.crayons) {
      fillStrokeRounded(ctx, -4, 38, 22, 18, 3, '#f2b84b', INK, 1.6);
      ctx.fillStyle = '#e06d53';
      ctx.fillRect(-1, 32, 4, 8);
      ctx.fillStyle = '#6f9e85';
      ctx.fillRect(5, 30, 4, 10);
      ctx.fillStyle = '#5d86ad';
      ctx.fillRect(11, 33, 4, 7);
    } else if (h.paper) {
      fillStrokeRounded(ctx, -4, 34, 24, 28, 2, '#fffdf8', INK, 1.6);
    }
    ctx.restore();

    // Head with twin buns & golden hair clip
    ctx.fillStyle = '#3a2a2e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-26, -196, 13, 0, Math.PI * 2);
    ctx.arc(22, -196, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f2b84b';
    ctx.beginPath();
    ctx.arc(-19, -187, 4.5, 0, Math.PI * 2);
    ctx.arc(16, -187, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2a2e';
    ctx.beginPath();
    ctx.arc(-2, -172, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(4, -170, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3a2a2e';
    ctx.beginPath();
    ctx.moveTo(-24, -174);
    ctx.quadraticCurveTo(-8, -206, 28, -184);
    ctx.quadraticCurveTo(18, -174, 8, -178);
    ctx.quadraticCurveTo(0, -170, -10, -177);
    ctx.quadraticCurveTo(-18, -171, -24, -174);
    ctx.closePath();
    ctx.fill();
    fillStrokeRounded(ctx, 14, -184, 12, 5, 2.5, '#f2b84b', INK, 1.2);
    ctx.fillStyle = 'rgba(235, 134, 124, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-6, -162, 5.5, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(20, -162, 5.5, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.strokeStyle = INK;
    if (blink || happy || eating) {
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(-2, -169, 4.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(15, -169, 4.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-2, -169, 3.8, 0, Math.PI * 2);
      ctx.arc(15, -169, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-1, -170.5, 1.3, 0, Math.PI * 2);
      ctx.arc(16, -170.5, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#c45e53';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(7, -161, happy || eating ? 7.5 : 5.5, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();
  }

  /* -------------------------------------------------------------
   * ROOM 1: Dropoff (School curb + gate + Mom's car + 孟老师)
   * ----------------------------------------------------------- */
  function drawDropoff(ctx, state, t) {
    const tod = getTimeOfDay(state);
    const pal = getSkyPalette(tod);
    drawSkyAndClouds(ctx, 0, 0, WIDTH, 470, tod, t);

    // Distant lawn & trees
    ctx.fillStyle = tod === 'sunset' ? '#7d9b67' : '#85be79';
    ctx.fillRect(0, 395, WIDTH, 110);
    ctx.fillStyle = tod === 'sunset' ? '#608354' : '#65a26d';
    [130, 320, 740, 930, 1210].forEach(function (tx, i) {
      ctx.beginPath();
      ctx.arc(tx, 370 - (i % 2) * 18, 60 + (i % 2) * 12, 0, Math.PI * 2);
      ctx.fill();
    });

    // School brick fence & warm arched gate (阳光小学)
    fillStrokeRounded(ctx, 0, 330, 1020, 150, 0, '#d98f75', INK, 2.4);
    ctx.fillStyle = '#f5ede0';
    ctx.fillRect(0, 324, 1020, 14);
    // School building peeking behind fence
    fillStrokeRounded(ctx, 640, 185, 360, 165, 6, '#f6e8d5', INK, 2.4);
    ctx.fillStyle = '#c86c58';
    ctx.beginPath();
    ctx.moveTo(620, 188);
    ctx.lineTo(820, 115);
    ctx.lineTo(1020, 188);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Building windows
    for (let i = 0; i < 4; i++) {
      fillStrokeRounded(ctx, 675 + i * 76, 224, 48, 56, 6, tod === 'sunset' ? '#ffe099' : '#cfeaf7', INK, 2);
    }

    // Grand entrance archway on right (matches hitbox {1030,215,205,380})
    fillStrokeRounded(ctx, 1020, 210, 215, 290, 14, '#f5ede0', INK, 2.8);
    ctx.fillStyle = '#8cc27a';
    ctx.fillRect(1042, 232, 170, 266);
    fillStrokeRounded(ctx, 1024, 168, 208, 48, 12, '#e06d53', INK, 2.6);
    ctx.fillStyle = '#fffaf0';
    ctx.font = '800 22px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('阳光小学', 1128, 193);
    drawDirectionSign(ctx, 1128, 134, '进入校园 →', '#5a6e94', t);

    // Sidewalk & drop-off curb lane
    ctx.fillStyle = '#e6ded0';
    ctx.fillRect(0, 480, WIDTH, 92);
    ctx.fillStyle = '#d9b54f';
    ctx.fillRect(0, 566, WIDTH, 10);
    ctx.fillStyle = '#6f7782';
    ctx.fillRect(0, 576, WIDTH, HEIGHT - 576);
    // Dashed lane line
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    for (let lx = 20; lx < WIDTH; lx += 120) {
      ctx.fillRect(lx, 650, 62, 7);
    }

    // Diagonal light
    drawSunbeam(ctx, 680, 0, 1160, 640, -180, pal.beam, pal.beamAlpha);

    // Mom's car (present during drop-off & sunset pickup, Mom visible in driver seat)
    const l2 = state.l2;
    const carVisible = l2.dropoffCarVisible || l2.stage === 'pack_up' || state.phase === 'ending';
    if (carVisible) {
      const bouncing = state.ending.stage === 'driveAway' || l2.dropoffCarDeparting;
      drawCar(ctx, 110, 542, l2.carOffsetX, state.ending.doorOpen || 0, state.ending.headlightsOn || tod === 'sunset', true, state.lydia.animState === 'inCar' || state.phase === 'complete', t, bouncing);
    }

    // 孟老师 waiting at gate
    drawTeacher(ctx, 585, WALK_Y, -1, state.teacherPose || 'wave', t);
    drawDustMotes(ctx, t, 460, 1180);
  }

  /* -------------------------------------------------------------
   * ROOM 2: Courtyard (Big oak tree + signpost C <- | -> D)
   * ----------------------------------------------------------- */
  function drawCourtyard(ctx, state, t) {
    const tod = getTimeOfDay(state);
    const pal = getSkyPalette(tod);
    drawSkyAndClouds(ctx, 0, 0, WIDTH, 470, tod, t);

    // Grass courtyard backdrop
    ctx.fillStyle = tod === 'sunset' ? '#81a46b' : '#8ac57d';
    ctx.fillRect(0, 400, WIDTH, 140);

    // School wall wings left & right
    fillStrokeRounded(ctx, 0, 220, 480, 260, 0, '#f3e5cf', INK, 2.4);
    fillStrokeRounded(ctx, 250, 232, 175, 258, 86, '#5a4e5b', INK, 2.8);
    // Warm corridor peek inside C-wing arch
    fillStrokeRounded(ctx, 268, 254, 140, 236, 70, '#dfcfb9', '#a58d74', 2);
    fillStrokeRounded(ctx, 258, 186, 160, 38, 10, '#5a6e94', INK, 2.2);
    ctx.fillStyle = '#fffaf0';
    ctx.font = '800 18px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('← C 区走廊', 338, 206);

    // Big Oak Tree right-center behind flowerbed
    drawShadowEllipse(ctx, 885, 520, 130, 20, 0.2);
    fillStrokeRounded(ctx, 845, 240, 82, 260, 16, '#8f6241', INK, 2.6);
    ctx.fillStyle = tod === 'sunset' ? '#6c9c56' : '#5f9e66';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    [
      [810, 220, 82],
      [960, 226, 78],
      [885, 165, 98],
      [760, 270, 56],
      [1015, 275, 54]
    ].forEach(function (c) {
      ctx.beginPath();
      ctx.arc(c[0], c[1], c[2], 0, Math.PI * 2);
      ctx.fill();
    });

    // Paved courtyard walkway
    ctx.fillStyle = '#ddd3c0';
    ctx.fillRect(0, 500, WIDTH, HEIGHT - 500);
    ctx.strokeStyle = 'rgba(110, 96, 80, 0.25)';
    ctx.lineWidth = 2;
    for (let x = 0; x < WIDTH; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, 500);
      ctx.lineTo(x - 30, HEIGHT);
      ctx.stroke();
    }

    // Wooden Campus Signpost (matches hitbox {560,315,170,175})
    drawShadowEllipse(ctx, 645, 522, 34, 8, 0.22);
    fillStrokeRounded(ctx, 636, 330, 18, 192, 5, '#9d6f49', INK, 2.2);
    // Left arrow board: C区
    ctx.fillStyle = '#6e96b8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(645, 342);
    ctx.lineTo(568, 342);
    ctx.lineTo(548, 362);
    ctx.lineTo(568, 382);
    ctx.lineTo(645, 382);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffaf0';
    ctx.font = '800 16px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('← C 区', 602, 363);
    // Right arrow board: D区 (D8!)
    ctx.fillStyle = '#e06d53';
    ctx.beginPath();
    ctx.moveTo(645, 392);
    ctx.lineTo(724, 392);
    ctx.lineTo(744, 412);
    ctx.lineTo(724, 432);
    ctx.lineTo(645, 432);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffaf0';
    ctx.fillText('D 区 →', 690, 413);

    // Colorful Flowerbed (matches hitbox {790,410,190,130})
    fillStrokeRounded(ctx, 788, 456, 194, 72, 18, '#c6986d', INK, 2.4);
    fillStrokeRounded(ctx, 798, 464, 174, 52, 12, '#6a4b38', null);
    const fColors = ['#f2b84b', '#e06d53', '#fff7d4', '#f49bb4'];
    for (let i = 0; i < 7; i++) {
      const fx = 816 + i * 23;
      const fy = 452 - (i % 2) * 14;
      ctx.strokeStyle = '#509457';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(fx, 476);
      ctx.lineTo(fx, fy);
      ctx.stroke();
      ctx.fillStyle = fColors[i % fColors.length];
      ctx.beginPath();
      ctx.arc(fx, fy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c98c24';
      ctx.beginPath();
      ctx.arc(fx, fy, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    drawSunbeam(ctx, 640, 0, 1080, 620, -180, pal.beam, pal.beamAlpha);
    drawDirectionSign(ctx, 108, 195, '← 回校道', '#c98c24', t);
    drawDirectionSign(ctx, 1148, 195, 'D 区走廊 →', '#e06d53', t);
    drawDustMotes(ctx, t, 360, 1120);
  }

  /* -------------------------------------------------------------
   * ROOM 3 & 4: Corridors (West C-wing & East D-wing)
   * ----------------------------------------------------------- */
  function drawSchoolDoor(ctx, x, y, w, h, code, subtitle, color, highlight) {
    fillStrokeRounded(ctx, x - 8, y - 8, w + 16, h + 10, 12, '#fff9f0', INK, 2.6);
    fillStrokeRounded(ctx, x, y, w, h, 8, color, INK, 2.4);
    fillStrokeRounded(ctx, x + 22, y + 36, w - 44, 88, 8, '#dceef6', INK, 2);
    // Brass handle
    ctx.fillStyle = '#f2b84b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 28, y + 178, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Room plaque above door
    fillStrokeRounded(ctx, x + w / 2 - 58, y - 52, 116, 36, 10, highlight ? '#f2b84b' : '#fbf5e8', INK, 2.2);
    ctx.fillStyle = INK;
    ctx.font = '800 17px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(code, x + w / 2, y - 34);
    // Subtitle plaque on door
    fillStrokeRounded(ctx, x + w / 2 - 48, y + 142, 96, 28, 8, 'rgba(255,250,240,0.92)', INK, 1.6);
    ctx.font = '700 13.5px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(subtitle, x + w / 2, y + 157);
  }

  function drawCorridorWest(ctx, state, t) {
    // Soft blue-cream corridor
    ctx.fillStyle = '#dde7ef';
    ctx.fillRect(0, 0, WIDTH, 520);
    ctx.fillStyle = '#f5ede0';
    ctx.fillRect(0, 385, WIDTH, 135);
    ctx.fillStyle = '#c9d7e2';
    ctx.fillRect(0, 520, WIDTH, HEIGHT - 520);
    for (let c = 0; c < 18; c++) {
      for (let r = 0; r < 6; r++) {
        if ((r + c) % 2 === 0) {
          ctx.fillStyle = '#b9cad7';
          ctx.fillRect(c * 74, 520 + r * 34, 74, 34);
        }
      }
    }

    // Banner
    fillStrokeRounded(ctx, 405, 86, 240, 44, 14, '#5a6e94', INK, 2.2);
    ctx.fillStyle = '#fffaf0';
    ctx.font = '800 20px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('C 区走廊（图书/音乐）', 525, 109);

    // Doors C4 & C5
    drawSchoolDoor(ctx, 255, 235, 165, 290, 'C4', '图书角', '#7ca0b8', false);
    drawSchoolDoor(ctx, 600, 235, 165, 290, 'C5', '音乐室', '#a18ab5', false);

    // Helpful lockers right of C5
    fillStrokeRounded(ctx, 830, 315, 160, 208, 6, '#8eaab8', INK, 2.2);
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(840 + i * 48, 326, 44, 186);
    }

    // Return archway right
    fillStrokeRounded(ctx, 1062, 218, 166, 304, 14, '#fff7ec', INK, 2.6);
    ctx.fillStyle = '#8ac57d';
    ctx.fillRect(1080, 236, 130, 286);
    drawDirectionSign(ctx, 1142, 184, '回中庭找 D 区 →', '#e06d53', t);
  }

  function drawCorridorEast(ctx, state, t) {
    ctx.fillStyle = '#f2e8d4';
    ctx.fillRect(0, 0, WIDTH, 520);
    ctx.fillStyle = '#fbf4e6';
    ctx.fillRect(0, 385, WIDTH, 135);
    ctx.fillStyle = '#e0d6c2';
    ctx.fillRect(0, 520, WIDTH, HEIGHT - 520);
    for (let c = 0; c < 18; c++) {
      for (let r = 0; r < 6; r++) {
        if ((r + c) % 2 === 0) {
          ctx.fillStyle = '#d4c9b2';
          ctx.fillRect(c * 74, 520 + r * 34, 74, 34);
        }
      }
    }

    fillStrokeRounded(ctx, 515, 84, 240, 44, 14, '#e06d53', INK, 2.2);
    ctx.fillStyle = '#fffaf0';
    ctx.font = '800 20px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('D 区走廊 · 找找 D8!', 635, 107);

    // Return left
    fillStrokeRounded(ctx, 42, 218, 152, 304, 14, '#fff7ec', INK, 2.6);
    ctx.fillStyle = '#8ac57d';
    ctx.fillRect(60, 236, 116, 286);
    drawDirectionSign(ctx, 118, 184, '← 回中庭', '#c98c24', t);

    // Doors D6, D7, D8!
    drawSchoolDoor(ctx, 280, 235, 165, 290, 'D6', '科学室', '#7ab093', false);
    const d7Closed = state.l2.stage === 'playground' || state.l2.stage === 'pack_up';
    drawSchoolDoor(ctx, 585, 235, 165, 290, 'D7', d7Closed ? '去操场啦' : 'Ms. Sonali', d7Closed ? '#9aaab8' : '#86a7c4', false);
    if (state.l2.stage === 'maze') {
      drawSparkles(ctx, 987, 360, 96, t);
    }
    drawSchoolDoor(ctx, 895, 225, 185, 300, 'D8 ★', 'Lydia 的教室', '#e07a5f', true);
    drawDirectionSign(ctx, 988, 150, '进入 D8 →', '#e06d53', t);
  }

  /* -------------------------------------------------------------
   * ROOM 4B: D7 Classroom (Ms. Sonali, Yuan Yuan & Joyce)
   * ----------------------------------------------------------- */
  function drawMsSonali(ctx, x, y, faceDir, t) {
    const breath = Math.sin(t * 2.0) * 1.8;
    const blink = (t % 4.6) > 4.46;
    ctx.save();
    drawShadowEllipse(ctx, x, y + 6, 36, 10, 0.24);
    ctx.translate(x, y);
    ctx.scale(faceDir >= 0 ? 1 : -1, 1);

    // Legs & flats
    fillStrokeRounded(ctx, -17, -104, 15, 92, 7, '#c6895f', INK, 2.2);
    fillStrokeRounded(ctx, 2, -104, 15, 92, 7, '#c6895f', INK, 2.2);
    fillStrokeRounded(ctx, -18, -14, 24, 14, 7, '#6b3e5b', INK, 2.1);
    fillStrokeRounded(ctx, 0, -14, 24, 14, 7, '#6b3e5b', INK, 2.1);

    ctx.translate(0, breath);

    // Warm plum tunic + amber scarf accent
    ctx.fillStyle = '#9b5b82';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-26, -206);
    ctx.lineTo(26, -206);
    ctx.lineTo(36, -68);
    ctx.lineTo(-36, -68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Amber draped scarf
    fillStrokeRounded(ctx, -20, -210, 40, 20, 10, '#f2b84b', INK, 2);
    fillStrokeRounded(ctx, 4, -196, 14, 48, 6, '#f2b84b', INK, 1.9);

    // Lanyard & ID badge
    ctx.strokeStyle = '#fbf5e8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-8, -200);
    ctx.lineTo(-2, -162);
    ctx.lineTo(6, -200);
    ctx.stroke();
    fillStrokeRounded(ctx, -11, -164, 18, 22, 3, '#fffdf8', INK, 1.5);

    // Waving back arm
    ctx.save();
    ctx.translate(22, -188);
    ctx.rotate(-1.8 + Math.sin(t * 5.2) * 0.18);
    fillStrokeRounded(ctx, -8, -4, 16, 56, 8, '#9b5b82', INK, 2.2);
    ctx.fillStyle = '#c6895f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 54, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Front arm
    ctx.save();
    ctx.translate(-22, -188);
    ctx.rotate(0.18);
    fillStrokeRounded(ctx, -8, -4, 16, 54, 8, '#9b5b82', INK, 2.2);
    ctx.fillStyle = '#c6895f';
    ctx.beginPath();
    ctx.arc(0, 52, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Neck
    fillStrokeRounded(ctx, -8, -222, 16, 18, 5, '#c6895f', INK, 2);

    // Flowing dark wavy hair behind head
    ctx.fillStyle = '#241a1d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(-4, -238, 36, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#c6895f';
    ctx.beginPath();
    ctx.arc(4, -248, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair top
    ctx.fillStyle = '#241a1d';
    ctx.beginPath();
    ctx.moveTo(-24, -252);
    ctx.quadraticCurveTo(-4, -284, 28, -260);
    ctx.quadraticCurveTo(10, -252, -8, -254);
    ctx.closePath();
    ctx.fill();

    // Warm bindi dot + smiling face
    ctx.fillStyle = '#c94c4c';
    ctx.beginPath();
    ctx.arc(8, -258, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = INK;
    if (blink) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-1, -248, 4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(17, -248, 4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-1, -248, 2.9, 0, Math.PI * 2);
      ctx.arc(17, -248, 2.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#6c2d35';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(8, -236, 7, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();
  }

  function drawYuanYuan(ctx, x, y, t) {
    const bounce = Math.abs(Math.sin(t * 2.6)) * -3;
    const blink = (t % 3.8) > 3.66;
    ctx.save();
    drawShadowEllipse(ctx, x, y + 6, 28, 9, 0.22);
    ctx.translate(x, y + bounce);

    // Legs & shoes
    fillStrokeRounded(ctx, -14, -58, 12, 46, 5, '#ffe0c7', INK, 2.1);
    fillStrokeRounded(ctx, 2, -58, 12, 46, 5, '#ffe0c7', INK, 2.1);
    fillStrokeRounded(ctx, -16, -14, 20, 14, 6, '#3d8c84', INK, 2);
    fillStrokeRounded(ctx, 2, -14, 20, 14, 6, '#3d8c84', INK, 2);

    // Mint-teal sweater + cream skirt
    ctx.fillStyle = '#fbf5e8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-20, -82);
    ctx.lineTo(20, -82);
    ctx.lineTo(28, -50);
    ctx.lineTo(-28, -50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    fillStrokeRounded(ctx, -22, -128, 44, 52, 14, '#5fb3a9', INK, 2.4);

    // Waving hand
    ctx.save();
    ctx.translate(-20, -114);
    ctx.rotate(2.0 + Math.sin(t * 5.2) * 0.2);
    fillStrokeRounded(ctx, -6, -2, 12, 36, 6, '#5fb3a9', INK, 2);
    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(0, 35, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Holding a wooden toy block
    ctx.save();
    ctx.translate(20, -114);
    ctx.rotate(-0.3);
    fillStrokeRounded(ctx, -6, -2, 12, 34, 6, '#5fb3a9', INK, 2);
    fillStrokeRounded(ctx, -8, 28, 20, 20, 3, '#f2b84b', INK, 1.8);
    ctx.restore();

    // Twin puffs hair
    ctx.fillStyle = '#332429';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(-26, -182, 12, 0, Math.PI * 2);
    ctx.arc(26, -182, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f49bb4';
    ctx.beginPath();
    ctx.arc(-18, -176, 4.5, 0, Math.PI * 2);
    ctx.arc(18, -176, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = '#332429';
    ctx.beginPath();
    ctx.arc(0, -162, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(0, -158, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#332429';
    ctx.beginPath();
    ctx.moveTo(-24, -164);
    ctx.quadraticCurveTo(0, -192, 24, -164);
    ctx.quadraticCurveTo(10, -160, 0, -165);
    ctx.quadraticCurveTo(-12, -160, -24, -164);
    ctx.closePath();
    ctx.fill();

    // Eyes & cheeks
    ctx.fillStyle = 'rgba(235, 134, 124, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-11, -150, 5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(11, -150, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    if (blink) {
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-8, -157, 4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(8, -157, 4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-8, -157, 3.2, 0, Math.PI * 2);
      ctx.arc(8, -157, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#c45e53';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -149, 6, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();
  }

  function drawJoyce(ctx, x, y, t) {
    const bounce = Math.abs(Math.sin(t * 2.4 + 1.1)) * -3;
    const blink = (t % 4.1) > 3.96;
    ctx.save();
    drawShadowEllipse(ctx, x, y + 6, 28, 9, 0.22);
    ctx.translate(x, y + bounce);

    // Legs & shoes
    fillStrokeRounded(ctx, -14, -58, 12, 46, 5, '#ffe0c7', INK, 2.1);
    fillStrokeRounded(ctx, 2, -58, 12, 46, 5, '#ffe0c7', INK, 2.1);
    fillStrokeRounded(ctx, -16, -14, 20, 14, 6, '#7b66a8', INK, 2);
    fillStrokeRounded(ctx, 2, -14, 20, 14, 6, '#7b66a8', INK, 2);

    // Lavender sweater dress
    ctx.fillStyle = '#9e8ac7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-22, -128);
    ctx.lineTo(22, -128);
    ctx.lineTo(30, -50);
    ctx.lineTo(-30, -50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    fillStrokeRounded(ctx, -10, -126, 20, 10, 4, '#fffdf8', INK, 1.5);

    // Arms holding an open picture book
    fillStrokeRounded(ctx, -26, -110, 12, 34, 6, '#9e8ac7', INK, 2);
    fillStrokeRounded(ctx, 14, -110, 12, 34, 6, '#9e8ac7', INK, 2);
    fillStrokeRounded(ctx, -22, -96, 44, 24, 3, '#fffdf8', INK, 2);
    ctx.strokeStyle = '#7b66a8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -96);
    ctx.lineTo(0, -72);
    ctx.stroke();

    // Long side braids
    fillStrokeRounded(ctx, -30, -158, 12, 42, 6, '#3b292e', INK, 2);
    fillStrokeRounded(ctx, 18, -158, 12, 42, 6, '#3b292e', INK, 2);

    // Head + yellow hairband
    ctx.fillStyle = '#3b292e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(0, -162, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(0, -158, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3b292e';
    ctx.beginPath();
    ctx.moveTo(-24, -164);
    ctx.quadraticCurveTo(0, -194, 24, -164);
    ctx.quadraticCurveTo(10, -160, 0, -166);
    ctx.quadraticCurveTo(-12, -160, -24, -164);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f2b84b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, -160, 26, Math.PI + 0.35, Math.PI * 2 - 0.35);
    ctx.stroke();

    // Eyes & cheeks
    ctx.fillStyle = 'rgba(235, 134, 124, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-11, -150, 5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(11, -150, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    if (blink) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-8, -157, 4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(8, -157, 4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-8, -157, 3.2, 0, Math.PI * 2);
      ctx.arc(8, -157, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#c45e53';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -149, 6, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();
  }

  function drawClassroomD7(ctx, state, t) {
    const tod = getTimeOfDay(state);
    const pal = getSkyPalette(tod);

    // Warm lavender-cream walls
    ctx.fillStyle = '#f2eef7';
    ctx.fillRect(0, 0, WIDTH, 520);
    ctx.fillStyle = '#dfd8ea';
    ctx.fillRect(0, 392, WIDTH, 128);
    ctx.fillStyle = '#c89b6e';
    ctx.fillRect(0, 520, WIDTH, HEIGHT - 520);
    ctx.strokeStyle = 'rgba(84, 52, 28, 0.2)';
    ctx.lineWidth = 2;
    for (let y = 550; y < HEIGHT; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WIDTH, y);
      ctx.stroke();
    }

    // Left door back to D-wing corridor
    fillStrokeRounded(ctx, 36, 220, 128, 302, 10, '#fff7ec', INK, 2.5);
    fillStrokeRounded(ctx, 50, 234, 100, 288, 6, '#86a7c4', INK, 2.2);
    drawDirectionSign(ctx, 102, 184, '← 走廊', '#c98c24', t);

    // Sunlit window
    fillStrokeRounded(ctx, 225, 126, 235, 142, 10, '#fff9f0', INK, 2.4);
    drawSkyAndClouds(ctx, 233, 134, 219, 126, tod, t);
    ctx.strokeStyle = '#fff9f0';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(342, 134);
    ctx.lineTo(342, 260);
    ctx.stroke();
    drawSunbeam(ctx, 240, 140, 440, 620, -100, pal.beam, pal.beamAlpha);

    // Whiteboard: D7 班 · Ms. Sonali
    fillStrokeRounded(ctx, 560, 124, 300, 136, 8, '#ffffff', '#8f7058', 5);
    ctx.fillStyle = '#6c4d7a';
    ctx.font = '800 22px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('D7 班 · Ms. Sonali', 710, 172);
    ctx.font = '700 15px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#9b5b82';
    ctx.fillText('积木与绘本教室', 710, 216);

    // Colorful bunting flags
    const flagCols = ['#e06d53', '#f2b84b', '#5fb3a9', '#9e8ac7'];
    ctx.strokeStyle = '#7a6875';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(180, 68);
    ctx.quadraticCurveTo(640, 118, 1140, 68);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const fx = 230 + i * 76;
      const fy = 82 + Math.sin((i / 11) * Math.PI) * 16;
      ctx.fillStyle = flagCols[i % flagCols.length];
      ctx.beginPath();
      ctx.moveTo(fx - 12, fy);
      ctx.lineTo(fx + 12, fy);
      ctx.lineTo(fx, fy + 24);
      ctx.closePath();
      ctx.fill();
    }

    // Play mat & wooden blocks around Yuan Yuan (x=415)
    fillStrokeRounded(ctx, 305, 535, 220, 64, 18, '#a6d6cf', '#3d8c84', 2.4);
    fillStrokeRounded(ctx, 470, 522, 26, 26, 4, '#e06d53', INK, 1.8);
    fillStrokeRounded(ctx, 498, 530, 22, 22, 4, '#5d86ad', INK, 1.8);
    fillStrokeRounded(ctx, 480, 500, 24, 24, 4, '#f2b84b', INK, 1.8);

    // Cozy reading corner bookshelf behind Joyce (x=705)
    fillStrokeRounded(ctx, 642, 306, 128, 168, 6, '#b6835a', INK, 2.2);
    const bkCols = ['#e06d53', '#f2b84b', '#5fb3a9', '#9e8ac7', '#5d86ad'];
    for (let r = 0; r < 2; r++) {
      const sy = 322 + r * 72;
      fillStrokeRounded(ctx, 650, sy, 112, 58, 4, '#875c3c', null);
      for (let b = 0; b < 6; b++) {
        fillStrokeRounded(ctx, 656 + b * 17, sy + 12, 13, 44, 2, bkCols[(b + r) % bkCols.length], INK, 1.3);
      }
    }

    // Characters: Yuan Yuan, Joyce, Ms. Sonali
    drawYuanYuan(ctx, 415, WALK_Y, t);
    drawDirectionSign(ctx, 415, 368, 'Yuan Yuan', '#3d8c84', t);

    drawJoyce(ctx, 705, WALK_Y, t);
    drawDirectionSign(ctx, 705, 368, 'Joyce', '#7b66a8', t);

    drawMsSonali(ctx, 985, WALK_Y, -1, t);
    drawDirectionSign(ctx, 985, 292, 'Ms. Sonali', '#9b5b82', t);

    drawDustMotes(ctx, t, 220, 1080);
  }

  /* -------------------------------------------------------------
   * ROOM 5: D8 Classroom
   * ----------------------------------------------------------- */
  function drawClassroom(ctx, state, t) {
    const tod = getTimeOfDay(state);
    const pal = getSkyPalette(tod);
    const l2 = state.l2;

    // Cozy wall
    ctx.fillStyle = '#f8f0df';
    ctx.fillRect(0, 0, WIDTH, 520);
    ctx.fillStyle = '#d4e2d8';
    ctx.fillRect(0, 392, WIDTH, 128);
    ctx.fillStyle = '#c89b6e';
    ctx.fillRect(0, 520, WIDTH, HEIGHT - 520);
    ctx.strokeStyle = 'rgba(84, 52, 28, 0.2)';
    ctx.lineWidth = 2;
    for (let y = 550; y < HEIGHT; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WIDTH, y);
      ctx.stroke();
    }

    // Left hallway door
    fillStrokeRounded(ctx, 36, 220, 128, 302, 10, '#fff7ec', INK, 2.5);
    fillStrokeRounded(ctx, 50, 234, 100, 288, 6, '#e07a5f', INK, 2.2);
    drawDirectionSign(ctx, 102, 184, '← 走廊', '#c98c24', t);

    // Gallery corkboard + pinned Sunflower artwork! (hitbox {520,150,115,120})
    fillStrokeRounded(ctx, 488, 134, 180, 152, 8, '#c79c6e', INK, 2.4);
    ctx.fillStyle = '#a3784f';
    ctx.fillRect(500, 146, 156, 128);
    ctx.fillStyle = '#fbf5e8';
    ctx.font = '700 13px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('作品展示墙', 578, 160);
    if (l2.wallHasArtwork) {
      if (l2.stage === 'pack_up') {
        drawSparkles(ctx, 578, 218, 52, t);
      }
      drawSunflowerPainting(ctx, 578, 220, 0.96);
    }

    // Classroom Whiteboard
    fillStrokeRounded(ctx, 688, 128, 230, 136, 8, '#ffffff', '#8f7058', 5);
    ctx.fillStyle = '#4a607a';
    ctx.font = '800 22px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('D8 班 · 孟老师', 803, 174);
    ctx.font = '700 15px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#e06d53';
    const boardSub =
      l2.stage === 'put_away' ? '先放好书包和午饭' :
      l2.stage === 'art_class' ? '美术课：画太阳花' :
      l2.stage === 'lunch_time' ? '中午时间：吃午饭!' :
      l2.stage === 'playground' ? '操场时间：Playground' :
      '放学啦：带齐物品回家';
    ctx.fillText(boardSub, 803, 218);

    // Tall sunlit classroom window reflecting time-of-day!
    fillStrokeRounded(ctx, 215, 126, 225, 142, 10, '#fff9f0', INK, 2.4);
    drawSkyAndClouds(ctx, 223, 134, 209, 126, tod, t);
    ctx.strokeStyle = '#fff9f0';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(327, 134);
    ctx.lineTo(327, 260);
    ctx.stroke();
    drawSunbeam(ctx, 230, 140, 420, 620, -100, pal.beam, pal.beamAlpha);

    // Cubby rack labeled Lydia (hitbox {185,315,135,245})
    fillStrokeRounded(ctx, 186, 316, 132, 236, 8, '#c69368', INK, 2.5);
    fillStrokeRounded(ctx, 198, 330, 108, 28, 6, '#fbf5e8', INK, 1.8);
    ctx.fillStyle = INK;
    ctx.font = '800 15px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('Lydia 储物格', 252, 344);
    fillStrokeRounded(ctx, 202, 370, 100, 162, 6, '#966b48', INK, 2);
    if ((l2.stage === 'put_away' && !l2.cubbyHasBackpack) || (l2.stage === 'pack_up' && l2.cubbyHasBackpack)) {
      drawSparkles(ctx, 252, 450, 56, t);
    }
    if (l2.cubbyHasBackpack) {
      drawBackpackArt(ctx, 252, 466, 0.9);
    }

    // Lunch Shelf (hitbox {335,330,130,225})
    fillStrokeRounded(ctx, 336, 332, 126, 220, 8, '#8cb8a0', INK, 2.5);
    fillStrokeRounded(ctx, 348, 344, 102, 26, 6, '#fbf5e8', INK, 1.8);
    ctx.fillStyle = INK;
    ctx.font = '800 15px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('午饭架', 399, 357);
    fillStrokeRounded(ctx, 350, 384, 98, 146, 6, '#648f77', INK, 2);
    const lunchGlow = (l2.stage === 'put_away' && !l2.shelfHasLunch) || (l2.stage === 'lunch_time' && l2.shelfHasLunch && !l2.lunchEaten) || (l2.stage === 'pack_up' && l2.shelfHasLunch);
    if (lunchGlow) {
      drawSparkles(ctx, 399, 455, 52, t);
    }
    if (l2.shelfHasLunch) {
      drawLunchBoxArt(ctx, 399, 460, 0.85);
    }

    // Art supply shelf (paper + crayons)
    fillStrokeRounded(ctx, 480, 412, 228, 18, 5, '#c69368', INK, 2.2);
    fillStrokeRounded(ctx, 492, 430, 14, 118, 3, '#a0724c', INK, 1.8);
    fillStrokeRounded(ctx, 682, 430, 14, 118, 3, '#a0724c', INK, 1.8);

    // Art paper stack (visible when not collected in art_class)
    if (l2.stage === 'art_class' && !l2.holding.paper && !l2.holding.artwork && !l2.wallHasArtwork) {
      drawSparkles(ctx, 538, 390, 44, t);
      fillStrokeRounded(ctx, 502, 366, 70, 46, 4, '#fffdf8', INK, 2.2);
      fillStrokeRounded(ctx, 510, 358, 70, 46, 4, '#ffffff', INK, 2.2);
    }
    // Crayon box (visible when not collected in art_class)
    if (l2.stage === 'art_class' && !l2.holding.crayons && !l2.holding.artwork && !l2.wallHasArtwork) {
      drawSparkles(ctx, 650, 390, 44, t);
      fillStrokeRounded(ctx, 622, 372, 56, 40, 6, '#f2b84b', INK, 2.2);
      ['#e06d53', '#6f9e85', '#5d86ad', '#d77fa1'].forEach(function (col, i) {
        fillStrokeRounded(ctx, 628 + i * 11, 352, 9, 26, 2, col, INK, 1.5);
      });
    }

    // Lydia's Art Desk (hitbox {525,455,155,115})
    if (l2.stage === 'art_class' && l2.holding.paper && l2.holding.crayons && !l2.holding.artwork) {
      drawSparkles(ctx, 602, 495, 58, t);
    }
    fillStrokeRounded(ctx, 526, 492, 152, 18, 6, '#d9ad82', INK, 2.2);
    fillStrokeRounded(ctx, 540, 510, 14, 62, 3, '#a9774d', INK, 1.8);
    fillStrokeRounded(ctx, 650, 510, 14, 62, 3, '#a9774d', INK, 1.8);

    // Lunch Table (hitbox {720,430,175,140})
    if (l2.stage === 'lunch_time' && l2.holding.lunch) {
      drawSparkles(ctx, 808, 468, 62, t);
    }
    fillStrokeRounded(ctx, 722, 480, 172, 24, 8, '#f6d8bd', INK, 2.3);
    fillStrokeRounded(ctx, 738, 504, 14, 70, 3, '#a9774d', INK, 1.9);
    fillStrokeRounded(ctx, 864, 504, 14, 70, 3, '#a9774d', INK, 1.9);
    // Cute sandwich & strawberry plate appears only once Lydia starts eating her lunch!
    if (state.lydia.animState === 'eat') {
      drawLunchBoxArt(ctx, 756, 462, 0.56);
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(814, 478, 34, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      fillStrokeRounded(ctx, 790, 456, 28, 22, 4, '#f8e6b8', INK, 1.8);
      ctx.fillStyle = '#e06d53';
      ctx.beginPath();
      ctx.arc(828, 469, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // 孟老师 standing inside D8 (temporarily steps out to Playground, then walks back in!)
    if (l2.teacherInD8) {
      drawTeacher(ctx, 985, WALK_Y, -1, l2.stage === 'art_class' && l2.holding.artwork ? 'wave' : 'idle', t);
    }

    // Right door to Playground (closed until playground / pack_up)
    const pgOpen = l2.stage === 'playground' || l2.stage === 'pack_up';
    fillStrokeRounded(ctx, 1084, 218, 152, 304, 12, '#fff7ec', INK, 2.6);
    if (pgOpen) {
      drawSkyAndClouds(ctx, 1098, 232, 124, 286, tod, t);
      ctx.fillStyle = '#79b879';
      ctx.fillRect(1098, 420, 124, 98);
      drawDirectionSign(ctx, 1160, 184, '操场 →', '#6f9e85', t);
    } else {
      fillStrokeRounded(ctx, 1098, 232, 124, 288, 6, '#90a4b2', INK, 2.2);
      ctx.fillStyle = '#fbf5e8';
      ctx.font = '700 14px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText('午饭后开放', 1160, 380);
    }

    drawDustMotes(ctx, t, 220, 1050);
  }

  /* -------------------------------------------------------------
   * ROOM 6: Playground
   * ----------------------------------------------------------- */
  function drawPlayground(ctx, state, t) {
    const tod = getTimeOfDay(state);
    const pal = getSkyPalette(tod);
    const l2 = state.l2;

    drawSkyAndClouds(ctx, 0, 0, WIDTH, 470, tod, t);
    ctx.fillStyle = tod === 'sunset' ? '#81a46b' : '#85c27b';
    ctx.fillRect(0, 445, WIDTH, 90);
    ctx.fillStyle = tod === 'sunset' ? '#d8b796' : '#e6d3b3';
    ctx.fillRect(0, 535, WIDTH, HEIGHT - 535);

    // Return door to D8 left
    fillStrokeRounded(ctx, 32, 220, 132, 315, 12, '#fff7ec', INK, 2.6);
    fillStrokeRounded(ctx, 46, 236, 104, 299, 8, '#e07a5f', INK, 2.2);
    drawDirectionSign(ctx, 98, 184, '← 回D8教室', '#e06d53', t);

    // Bright Slide (hitbox {195,255,165,295})
    fillStrokeRounded(ctx, 200, 290, 74, 250, 8, '#e06d53', INK, 2.5);
    fillStrokeRounded(ctx, 192, 272, 90, 26, 8, '#f2b84b', INK, 2.3);
    for (let r = 0; r < 5; r++) {
      fillStrokeRounded(ctx, 212, 340 + r * 38, 50, 10, 4, '#fbf5e8', INK, 1.8);
    }
    ctx.fillStyle = '#f6c85f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(270, 340);
    ctx.lineTo(362, 538);
    ctx.lineTo(328, 548);
    ctx.lineTo(250, 362);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Swing Set (pivot 560,268; hitbox {485,255,150,285})
    ctx.strokeStyle = '#996a46';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(492, 535);
    ctx.lineTo(520, 266);
    ctx.lineTo(600, 266);
    ctx.lineTo(630, 535);
    ctx.stroke();
    const swingAng = state.lydia.animState === 'swing' ? Math.sin(t * 5.2) * 0.42 : Math.sin(t * 1.4) * 0.05;
    ctx.save();
    ctx.translate(560, 268);
    ctx.rotate(swingAng);
    ctx.strokeStyle = '#5c4b42';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(-18, 210);
    ctx.moveTo(18, 0);
    ctx.lineTo(18, 210);
    ctx.stroke();
    fillStrokeRounded(ctx, -28, 206, 56, 12, 5, '#e06d53', INK, 2);
    ctx.restore();

    // Sandbox with sandcastle (hitbox {655,465,140,105})
    fillStrokeRounded(ctx, 656, 488, 138, 72, 12, '#b6835a', INK, 2.4);
    fillStrokeRounded(ctx, 666, 496, 118, 52, 8, '#f6dfb2', null);
    fillStrokeRounded(ctx, 704, 466, 42, 36, 4, '#e6c182', INK, 2);
    fillStrokeRounded(ctx, 696, 456, 14, 14, 2, '#e6c182', INK, 1.8);
    fillStrokeRounded(ctx, 740, 456, 14, 14, 2, '#e6c182', INK, 1.8);
    fillStrokeRounded(ctx, 758, 476, 20, 26, 4, '#6f9e85', INK, 1.8);

    // Friends from D7: Yuan Yuan & Joyce on the playground during free play & dismissal!
    if (l2.stage === 'playground' || l2.stage === 'pack_up') {
      drawYuanYuan(ctx, 420, 584, t);
      drawDirectionSign(ctx, 420, 355, 'Yuan Yuan', '#3d8c84', t);

      drawJoyce(ctx, 852, 584, t);
      drawDirectionSign(ctx, 852, 355, 'Joyce', '#7b66a8', t);
    }

    // Classmate (hitbox {915,360,90,225})
    drawFriend(ctx, 960, WALK_Y, l2.helpedFriend, t);

    // 孟老师 walks out onto Playground at sunset dismissal, then walks back to D8!
    if (l2.stage === 'pack_up' && l2.teacherOnPlayground) {
      const walking = l2.teacherWalkingToPlayground || l2.teacherWalkingBackToD8;
      const faceDir = l2.teacherWalkingBackToD8 ? -1 : 1;
      const tBob = walking ? Math.abs(Math.sin(l2.teacherWalkPhase)) * -5 : 0;
      drawTeacher(ctx, l2.teacherPlaygroundX, WALK_Y + tBob, faceDir, walking ? 'idle' : 'wave', t);
    }

    // Bushes + peeking lost ball (hitbox {1045,410,130,140})
    ctx.fillStyle = tod === 'sunset' ? '#568049' : '#4f915b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(1088, 505, 48, 0, Math.PI * 2);
    ctx.arc(1144, 508, 42, 0, Math.PI * 2);
    ctx.arc(1116, 470, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (!l2.holding.ball && !l2.helpedFriend) {
      drawSparkles(ctx, 1105, 498, 42, t);
      drawBallArt(ctx, 1105, 504, 20);
    }

    drawSunbeam(ctx, 640, 0, 1180, 620, -180, pal.beam, pal.beamAlpha);
    drawDustMotes(ctx, t, 260, 1180);
  }

  /* -------------------------------------------------------------
   * Feedback overlays
   * ----------------------------------------------------------- */
  function drawTapRipple(ctx, ripple) {
    if (!ripple || ripple.life <= 0) return;
    const p = 1 - ripple.life / ripple.maxLife;
    const r = 10 + p * 38;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - p);
    ctx.strokeStyle = ripple.isHotspot ? '#f2b84b' : '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(ripple.x, ripple.y, r, r * 0.36, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawHotspotHighlights(ctx, state, t) {
    if (state.phase !== 'playing') return;
    const data = window.LydiaGame.Level2Data;
    const hotspots = data.getVisibleHotspots(state.currentRoom, state);
    const showAll = state.hintTimer > 0;
    for (let i = 0; i < hotspots.length; i++) {
      const hs = hotspots[i];
      const isHovered = state.hoveredHotspotId === hs.id;
      if (!showAll && !isHovered) continue;
      const r = hs.rect;
      const color = hs.type === 'l2_action' ? '#f2b84b' : hs.type === 'npc' ? '#7ab093' : hs.type === 'portal' ? '#82b6d9' : '#fbf5e8';
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = isHovered ? 3.5 : 2.8;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -t * 18;
      roundedRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 16);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255, 248, 224, 0.08)';
      ctx.fill();

      const labelText = (hs.actionVerb ? hs.actionVerb + ' · ' : '') + hs.label;
      ctx.font = '700 15px "PingFang SC", "Microsoft YaHei", sans-serif';
      const tw = ctx.measureText(labelText).width;
      const pw = tw + 24;
      const ph = 30;
      let px = r.x + r.w / 2;
      let py = r.y - 18;
      if (py < 42) py = r.y + 24;
      if (px - pw / 2 < 14) px = pw / 2 + 14;
      if (px + pw / 2 > WIDTH - 14) px = WIDTH - pw / 2 - 14;
      fillStrokeRounded(ctx, px - pw / 2, py - ph / 2, pw, ph, 15, 'rgba(34, 29, 40, 0.9)', color, 2);
      ctx.fillStyle = '#fffaf0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelText, px, py + 1);
      ctx.restore();
    }
  }

  function drawParticles(ctx, particles) {
    if (!particles || !particles.length) return;
    ctx.save();
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a;
      if (p.kind === 'puff') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1.2 - a * 0.4), 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawFourPointStar(ctx, p.x, p.y, p.size * a + 2, p.color || '#ffe382');
      }
    }
    ctx.restore();
  }

  function render(ctx, state, t) {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    const tod = getTimeOfDay(state);

    if (state.currentRoom === 'courtyard') drawCourtyard(ctx, state, t);
    else if (state.currentRoom === 'corridor_west') drawCorridorWest(ctx, state, t);
    else if (state.currentRoom === 'corridor_east') drawCorridorEast(ctx, state, t);
    else if (state.currentRoom === 'classroom_d7') drawClassroomD7(ctx, state, t);
    else if (state.currentRoom === 'classroom') drawClassroom(ctx, state, t);
    else if (state.currentRoom === 'playground') drawPlayground(ctx, state, t);
    else drawDropoff(ctx, state, t);

    drawTapRipple(ctx, state.tapRipple);
    drawLydia(ctx, state, t);
    drawParticles(ctx, state.particles);
    drawHotspotHighlights(ctx, state, t);
    drawVignette(ctx, tod);

    if (state.transition && state.transition.alpha > 0.005) {
      ctx.save();
      ctx.fillStyle = 'rgba(24, 27, 42, ' + Math.min(1, state.transition.alpha).toFixed(3) + ')';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.restore();
    }
  }

  window.LydiaGame.RendererLevel2 = {
    render: render
  };
})();
