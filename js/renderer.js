(function () {
  window.LydiaGame = window.LydiaGame || {};

  const INK = '#3b2e35';
  const WIDTH = 1280;
  const HEIGHT = 720;
  const WALK_Y = 598;

  // Deterministic dust motes for warm morning atmosphere
  const DUST_MOTES = [];
  for (let i = 0; i < 24; i++) {
    DUST_MOTES.push({
      x: (i * 173 + 90) % 1160 + 60,
      y: (i * 97 + 60) % 430 + 60,
      r: 1.5 + (i % 3) * 0.9,
      speed: 8 + (i % 5) * 3.5,
      phase: i * 0.9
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

  function drawSunbeam(ctx, x1, y1, x2, y2, spreadX, alpha) {
    ctx.save();
    const grad = ctx.createLinearGradient(x1, y1, (x1 + x2) / 2 + spreadX, y2);
    grad.addColorStop(0, 'rgba(255, 240, 185, ' + alpha + ')');
    grad.addColorStop(1, 'rgba(255, 240, 185, 0)');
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

  function drawDustMotes(ctx, t, minX, maxX) {
    ctx.save();
    for (let i = 0; i < DUST_MOTES.length; i++) {
      const m = DUST_MOTES[i];
      if (m.x < minX || m.x > maxX) continue;
      const mx = m.x + Math.sin(t * 0.4 + m.phase) * 18;
      const my = m.y + Math.cos(t * 0.35 + m.phase) * 14;
      const a = 0.28 + 0.22 * Math.sin(t * 1.4 + m.phase);
      ctx.fillStyle = 'rgba(255, 247, 212, ' + a.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawVignette(ctx) {
    ctx.save();
    const grad = ctx.createRadialGradient(WIDTH / 2, HEIGHT * 0.48, WIDTH * 0.3, WIDTH / 2, HEIGHT * 0.5, WIDTH * 0.68);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(30, 22, 34, 0.22)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.restore();
  }

  function drawDirectionSign(ctx, x, y, text, color, t) {
    ctx.save();
    const bob = Math.sin(t * 2.6) * 2.5;
    ctx.translate(x, y + bob);
    ctx.font = '700 15px "PingFang SC", "Microsoft YaHei", sans-serif';
    const tw = ctx.measureText(text).width;
    const pw = tw + 24;
    const ph = 30;
    fillStrokeRounded(ctx, -pw / 2, -ph / 2, pw, ph, 15, 'rgba(251, 245, 232, 0.94)', color || '#c98c24', 2);
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 1);
    ctx.restore();
  }

  function drawItemSparkles(ctx, cx, cy, r, t) {
    ctx.save();
    // Soft warm glow behind collectible
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.8);
    const grad = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r * (1.1 + pulse * 0.18));
    grad.addColorStop(0, 'rgba(255, 225, 130, ' + (0.48 + pulse * 0.18).toFixed(3) + ')');
    grad.addColorStop(1, 'rgba(255, 225, 130, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.25, 0, Math.PI * 2);
    ctx.fill();

    // Three twinkling 4-point stars
    for (let i = 0; i < 3; i++) {
      const ang = t * 1.1 + i * ((Math.PI * 2) / 3);
      const sx = cx + Math.cos(ang) * (r * 0.85);
      const sy = cy + Math.sin(ang) * (r * 0.65);
      const sc = 5 + 4 * Math.abs(Math.sin(t * 3.2 + i * 1.4));
      drawFourPointStar(ctx, sx, sy, sc, '#fff7cf');
    }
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

  /* -------------------------------------------------------------
   * Shared collectible illustrations (used in world + on Lydia)
   * ----------------------------------------------------------- */
  function drawBackpackArt(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Top handle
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

    // Side pockets
    fillStrokeRounded(ctx, -46, 0, 18, 36, 8, '#3f516d', INK, 2.5);
    fillStrokeRounded(ctx, 28, 0, 18, 36, 8, '#3f516d', INK, 2.5);

    // Main body
    fillStrokeRounded(ctx, -38, -42, 76, 86, 22, '#e06d53', INK, 2.8);

    // Bottom navy trim
    ctx.save();
    roundedRect(ctx, -38, -42, 76, 86, 22);
    ctx.clip();
    ctx.fillStyle = '#384c6b';
    ctx.fillRect(-40, 22, 80, 28);
    // Flap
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

    // Re-stroke outer body for crisp ink line
    roundedRect(ctx, -38, -42, 76, 86, 22);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Front cream pocket
    fillStrokeRounded(ctx, -24, 4, 48, 28, 10, '#fbf5e8', INK, 2.2);

    // Golden star badge on pocket
    ctx.save();
    ctx.translate(0, 18);
    ctx.fillStyle = '#f2b84b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? 10 : 4.6;
      const px = Math.cos(a) * rr;
      const py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Flap brass clasps
    fillStrokeRounded(ctx, -21, -18, 9, 14, 4, '#f2b84b', INK, 1.8);
    fillStrokeRounded(ctx, 12, -18, 9, 14, 4, '#f2b84b', INK, 1.8);

    ctx.restore();
  }

  function drawLunchBoxArt(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Handle loop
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

    // Main insulated bag body
    fillStrokeRounded(ctx, -38, -22, 76, 54, 14, '#7ab093', INK, 2.8);

    // Top lid flap
    fillStrokeRounded(ctx, -40, -24, 80, 22, 10, '#9dd0b4', INK, 2.6);

    // Cream stripe & clasp
    fillStrokeRounded(ctx, -38, 2, 76, 10, 0, '#fbf5e8', null);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-38, 2);
    ctx.lineTo(38, 2);
    ctx.moveTo(-38, 12);
    ctx.lineTo(38, 12);
    ctx.stroke();

    // Center clasp
    fillStrokeRounded(ctx, -10, -8, 20, 16, 6, '#fbf5e8', INK, 2.2);

    // Cute heart sticker
    ctx.save();
    ctx.translate(0, 21);
    ctx.fillStyle = '#e06d53';
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-11, -1, -11, -9, -4.5, -8.5);
    ctx.bezierCurveTo(-1.5, -8.2, 0, -5.5, 0, -4.5);
    ctx.bezierCurveTo(0, -5.5, 1.5, -8.2, 4.5, -8.5);
    ctx.bezierCurveTo(11, -9, 11, -1, 0, 6);
    ctx.fill();
    ctx.restore();

    // Little ribbon tag on the right
    fillStrokeRounded(ctx, 26, -6, 18, 13, 3, '#f7d88b', INK, 1.6);

    ctx.restore();
  }

  /* -------------------------------------------------------------
   * ROOM 1: Bedroom
   * ----------------------------------------------------------- */
  function drawBedroom(ctx, state, t) {
    // Upper wall (cozy soft sage-cream)
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 520);
    wallGrad.addColorStop(0, '#cfe0db');
    wallGrad.addColorStop(0.75, '#e6ede6');
    wallGrad.addColorStop(1, '#ede3d1');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, WIDTH, 520);

    // Subtle striped wallpaper hint
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    for (let x = 0; x < WIDTH; x += 64) {
      ctx.fillRect(x, 0, 28, 390);
    }

    // Wainscoting lower wall
    ctx.fillStyle = '#f5ede0';
    ctx.fillRect(0, 385, WIDTH, 135);
    ctx.strokeStyle = '#d4c3aa';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 385);
    ctx.lineTo(WIDTH, 385);
    ctx.stroke();

    // Crown trim & baseboard
    ctx.fillStyle = '#fff9f0';
    ctx.fillRect(0, 0, WIDTH, 26);
    ctx.strokeStyle = '#c8b8a2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.lineTo(WIDTH, 26);
    ctx.stroke();

    // Warm wood floor
    const floorGrad = ctx.createLinearGradient(0, 520, 0, HEIGHT);
    floorGrad.addColorStop(0, '#c89b6e');
    floorGrad.addColorStop(1, '#9f7248');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 520, WIDTH, HEIGHT - 520);
    ctx.strokeStyle = 'rgba(84, 52, 28, 0.25)';
    ctx.lineWidth = 2;
    for (let y = 544; y < HEIGHT; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WIDTH, y);
      ctx.stroke();
    }
    for (let row = 0; row < 7; row++) {
      const py = 520 + row * 30;
      const offset = (row % 2) * 90;
      for (let px = offset; px < WIDTH; px += 180) {
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, py + 30);
        ctx.stroke();
      }
    }
    // Baseboard
    ctx.fillStyle = '#fbf5e8';
    ctx.fillRect(0, 502, WIDTH, 20);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 502);
    ctx.lineTo(WIDTH, 502);
    ctx.moveTo(0, 522);
    ctx.lineTo(WIDTH, 522);
    ctx.stroke();

    // Cozy round rug in middle
    ctx.save();
    ctx.translate(650, 616);
    ctx.fillStyle = '#e7b9a4';
    ctx.strokeStyle = '#c97e64';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 235, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f6e3d3';
    ctx.beginPath();
    ctx.ellipse(0, 0, 175, 29, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Framed kid drawings on left wall above bed
    fillStrokeRounded(ctx, 130, 155, 86, 108, 6, '#fbf5e8', '#8d6447', 6);
    ctx.fillStyle = '#d7ecfa';
    ctx.fillRect(142, 167, 62, 84);
    ctx.fillStyle = '#f2b84b';
    ctx.beginPath();
    ctx.arc(173, 194, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6f9e85';
    ctx.fillRect(142, 224, 62, 27);

    fillStrokeRounded(ctx, 240, 180, 96, 82, 6, '#fbf5e8', '#8d6447', 6);
    ctx.fillStyle = '#fff3e2';
    ctx.fillRect(251, 191, 74, 60);
    ctx.fillStyle = '#e06d53';
    ctx.beginPath();
    ctx.moveTo(288, 200);
    ctx.lineTo(312, 220);
    ctx.lineTo(264, 220);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7d88b';
    ctx.fillRect(270, 220, 36, 26);

    // Tall sunlit window (matches hitbox {680,140,225,230})
    const wx = 688, wy = 148, ww = 208, wh = 212;
    fillStrokeRounded(ctx, wx - 10, wy - 10, ww + 20, wh + 20, 12, '#fff9f0', INK, 2.5);
    const skyGrad = ctx.createLinearGradient(0, wy, 0, wy + wh);
    skyGrad.addColorStop(0, '#8ec9ea');
    skyGrad.addColorStop(0.65, '#cfeefb');
    skyGrad.addColorStop(1, '#fff3cd');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(wx, wy, ww, wh);
    // Distant fluffy clouds & green tree crown
    const cx = wx + 58 + Math.sin(t * 0.25) * 10;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.arc(cx, wy + 58, 22, 0, Math.PI * 2);
    ctx.arc(cx + 22, wy + 52, 26, 0, Math.PI * 2);
    ctx.arc(cx + 46, wy + 60, 19, 0, Math.PI * 2);
    ctx.fill();
    // Morning sun peeking
    ctx.fillStyle = '#ffe17d';
    ctx.beginPath();
    ctx.arc(wx + 165, wy + 46, 24, 0, Math.PI * 2);
    ctx.fill();
    // Trees outside
    ctx.fillStyle = '#73ab7e';
    ctx.beginPath();
    ctx.arc(wx + 32, wy + wh - 18, 42, 0, Math.PI * 2);
    ctx.arc(wx + 95, wy + wh - 4, 34, 0, Math.PI * 2);
    ctx.arc(wx + 178, wy + wh - 22, 48, 0, Math.PI * 2);
    ctx.fill();
    // Window mullions
    ctx.strokeStyle = '#fff9f0';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(wx + ww / 2, wy);
    ctx.lineTo(wx + ww / 2, wy + wh);
    ctx.moveTo(wx, wy + wh * 0.54);
    ctx.lineTo(wx + ww, wy + wh * 0.54);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(wx, wy, ww, wh);
    // Soft fluttering curtains
    const sway = Math.sin(t * 1.4) * 5;
    ctx.fillStyle = '#f5d2be';
    ctx.strokeStyle = '#c88d73';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx - 22, wy - 6);
    ctx.lineTo(wx + 30, wy - 6);
    ctx.quadraticCurveTo(wx + 16 + sway, wy + 100, wx + 22 + sway, wy + wh + 26);
    ctx.lineTo(wx - 28 + sway * 0.4, wy + wh + 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx + ww + 22, wy - 6);
    ctx.lineTo(wx + ww - 30, wy - 6);
    ctx.quadraticCurveTo(wx + ww - 16 - sway, wy + 100, wx + ww - 22 - sway, wy + wh + 26);
    ctx.lineTo(wx + ww + 28 - sway * 0.4, wy + wh + 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Curtain rod
    fillStrokeRounded(ctx, wx - 38, wy - 14, ww + 76, 8, 4, '#a67652', INK, 1.8);
    // Window sill
    fillStrokeRounded(ctx, wx - 18, wy + wh + 6, ww + 36, 14, 5, '#fff9f0', INK, 2);

    // Diagonal sunbeam from window
    drawSunbeam(ctx, wx + 10, wy + 10, wx + ww - 10, 660, -180, 0.24);

    // Bookshelf (decor) between window & stairs
    drawShadowEllipse(ctx, 976, 565, 58, 12, 0.16);
    fillStrokeRounded(ctx, 926, 260, 100, 298, 8, '#b6835a', INK, 2.4);
    const shelfColors = ['#e06d53', '#6f9e85', '#f2b84b', '#5d86ad', '#d79bb4'];
    for (let s = 0; s < 4; s++) {
      const sy = 282 + s * 66;
      fillStrokeRounded(ctx, 935, sy, 82, 54, 4, '#875c3c', null);
      for (let b = 0; b < 5; b++) {
        const bw = 13;
        const bh = 36 + ((s + b) % 3) * 6;
        fillStrokeRounded(ctx, 940 + b * 14.5, sy + 52 - bh, bw, bh, 2, shelfColors[(b + s) % shelfColors.length], INK, 1.3);
      }
    }

    // Bed + cute plush bunny (matches hitbox {95,395,270,175})
    drawShadowEllipse(ctx, 228, 578, 148, 18, 0.22);
    // Headboard
    fillStrokeRounded(ctx, 92, 345, 28, 225, 10, '#b98258', INK, 2.5);
    // Footboard
    fillStrokeRounded(ctx, 340, 445, 22, 126, 8, '#b98258', INK, 2.5);
    // Mattress frame
    fillStrokeRounded(ctx, 114, 475, 232, 82, 10, '#fbf5e8', INK, 2.4);
    // Wooden base rail
    fillStrokeRounded(ctx, 108, 520, 244, 34, 8, '#b98258', INK, 2.4);
    // Pillow
    fillStrokeRounded(ctx, 122, 434, 78, 46, 16, '#fffdf8', INK, 2.2);
    // Cute plush bunny resting on pillow
    ctx.save();
    ctx.translate(168, 424);
    // Ears
    fillStrokeRounded(ctx, -18, -38, 12, 30, 6, '#f6efe6', INK, 2);
    fillStrokeRounded(ctx, 4, -40, 12, 32, 6, '#f6efe6', INK, 2);
    fillStrokeRounded(ctx, -15, -32, 6, 18, 3, '#f3b7be', null);
    fillStrokeRounded(ctx, 7, -34, 6, 18, 3, '#f3b7be', null);
    // Head & body
    ctx.fillStyle = '#f6efe6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(0, -4, 21, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cute face
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-7, -6, 2.4, 0, Math.PI * 2);
    ctx.arc(7, -6, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e78fa0';
    ctx.beginPath();
    ctx.arc(0, -1, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Patchwork quilt
    fillStrokeRounded(ctx, 178, 460, 168, 72, 16, '#e99680', INK, 2.4);
    ctx.save();
    roundedRect(ctx, 178, 460, 168, 72, 16);
    ctx.clip();
    ctx.fillStyle = '#f6c88a';
    ctx.fillRect(236, 460, 54, 38);
    ctx.fillStyle = '#9ac6b0';
    ctx.fillRect(290, 494, 60, 40);
    ctx.fillStyle = '#f4ede1';
    ctx.fillRect(178, 494, 58, 40);
    ctx.restore();
    roundedRect(ctx, 178, 460, 168, 72, 16);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Nightstand + alarm clock (clock hitbox {375,425,85,75})
    drawShadowEllipse(ctx, 417, 574, 42, 10, 0.2);
    fillStrokeRounded(ctx, 378, 488, 78, 82, 8, '#cb986d', INK, 2.3);
    fillStrokeRounded(ctx, 386, 502, 62, 26, 5, '#e2b78f', INK, 1.8);
    ctx.fillStyle = '#f2b84b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(417, 515, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Yellow Alarm clock on nightstand
    ctx.save();
    ctx.translate(417, 462);
    // Legs
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-12, 18);
    ctx.lineTo(-17, 25);
    ctx.moveTo(12, 18);
    ctx.lineTo(17, 25);
    ctx.stroke();
    // Bells
    ctx.fillStyle = '#f2b84b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(-15, -18, 9, 0, Math.PI * 2);
    ctx.arc(15, -18, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Clock body
    ctx.fillStyle = '#f6c85f';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 7:30 hands
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-7, 7);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 11);
    ctx.stroke();
    ctx.restore();

    // Desk & Chair (subtle backdrop for Backpack hitbox {510,405,125,145})
    drawShadowEllipse(ctx, 578, 574, 92, 14, 0.18);
    // Study desk behind/slightly right
    fillStrokeRounded(ctx, 502, 466, 152, 16, 6, '#c69368', INK, 2.2);
    fillStrokeRounded(ctx, 514, 482, 14, 88, 3, '#a9774d', INK, 2);
    fillStrokeRounded(ctx, 628, 482, 14, 88, 3, '#a9774d', INK, 2);
    // Small pencil cup on desk edge
    fillStrokeRounded(ctx, 622, 434, 22, 32, 4, '#8dbba3', INK, 1.8);
    ctx.strokeStyle = '#e06d53';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(628, 434);
    ctx.lineTo(625, 417);
    ctx.stroke();
    ctx.strokeStyle = '#f2b84b';
    ctx.beginPath();
    ctx.moveTo(637, 434);
    ctx.lineTo(641, 418);
    ctx.stroke();
    // Cute stool slightly left
    fillStrokeRounded(ctx, 515, 514, 110, 14, 6, '#d9ab82', INK, 2);
    fillStrokeRounded(ctx, 526, 528, 12, 44, 3, '#a9774d', INK, 2);
    fillStrokeRounded(ctx, 602, 528, 12, 44, 3, '#a9774d', INK, 2);

    // Collectible: BACKPACK (only visible if not picked up)
    if (!state.inventory.backpack) {
      drawItemSparkles(ctx, 568, 474, 60, t);
      const bob = Math.sin(t * 2.5) * 2.5;
      drawShadowEllipse(ctx, 568, 522, 40, 10, 0.24);
      drawBackpackArt(ctx, 568, 474 + bob, 1.08);
    }

    // Doorway & Stairs Down (matches hitbox {1055,215,185,380})
    fillStrokeRounded(ctx, 1054, 212, 180, 310, 14, '#fff7ec', INK, 2.8);
    // Warm stairwell interior
    const stGrad = ctx.createLinearGradient(1070, 226, 1218, 522);
    stGrad.addColorStop(0, '#5a4e5b');
    stGrad.addColorStop(0.55, '#8c7265');
    stGrad.addColorStop(1, '#d9b584');
    ctx.fillStyle = stGrad;
    ctx.fillRect(1070, 228, 148, 294);
    // Descending steps illusion
    for (let i = 0; i < 6; i++) {
      const sy = 382 + i * 24;
      const sx = 1070 + i * 16;
      fillStrokeRounded(ctx, sx, sy, 148 - i * 16, 22, 2, i % 2 === 0 ? '#c99b70' : '#b7885d', INK, 1.6);
    }
    // Handrail
    ctx.strokeStyle = '#f3d4aa';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(1074, 340);
    ctx.lineTo(1210, 442);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    // Sign above doorway
    drawDirectionSign(ctx, 1144, 182, '下楼 →', '#c98c24', t);

    // Floating dust motes in sunlit air
    drawDustMotes(ctx, t, 460, 1020);
  }

  /* -------------------------------------------------------------
   * ROOM 2: Kitchen & Dining
   * ----------------------------------------------------------- */
  function drawKitchen(ctx, state, t) {
    // Upper wall (warm butter cream)
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 520);
    wallGrad.addColorStop(0, '#f7ebd4');
    wallGrad.addColorStop(1, '#efe1c4');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, WIDTH, 520);

    // Checkered soft mint backsplash
    const bx = 430, by = 345, bw = 490, bh = 86;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 17; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#fbf8f2' : '#d8eadf';
        ctx.fillRect(bx + c * 29, by + r * 29, 29, 29);
      }
    }
    ctx.strokeStyle = 'rgba(110, 130, 120, 0.28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, bw, bh);

    // Ceiling trim
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(0, 0, WIDTH, 26);

    // Checkered warm kitchen tile floor
    ctx.fillStyle = '#e7dfd0';
    ctx.fillRect(0, 520, WIDTH, HEIGHT - 520);
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 18; col++) {
        if ((row + col) % 2 === 0) {
          ctx.fillStyle = '#d3e1da';
          ctx.fillRect(col * 74, 520 + row * 34, 74, 34);
        }
      }
    }
    ctx.strokeStyle = 'rgba(84, 76, 68, 0.12)';
    ctx.lineWidth = 1.5;
    for (let y = 520; y < HEIGHT; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WIDTH, y);
      ctx.stroke();
    }
    // Baseboard
    ctx.fillStyle = '#fbf5e8';
    ctx.fillRect(0, 502, WIDTH, 20);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 502);
    ctx.lineTo(WIDTH, 502);
    ctx.moveTo(0, 522);
    ctx.lineTo(WIDTH, 522);
    ctx.stroke();

    // Stairs UP doorway on left (matches hitbox {40,215,180,380})
    fillStrokeRounded(ctx, 46, 212, 174, 310, 14, '#fff7ec', INK, 2.8);
    const stGrad = ctx.createLinearGradient(62, 228, 204, 522);
    stGrad.addColorStop(0, '#ead8b8');
    stGrad.addColorStop(0.5, '#a88a76');
    stGrad.addColorStop(1, '#63515c');
    ctx.fillStyle = stGrad;
    ctx.fillRect(62, 228, 142, 294);
    for (let i = 0; i < 6; i++) {
      const sy = 500 - i * 32;
      fillStrokeRounded(ctx, 64, sy, 138 - i * 12, 20, 2, i % 2 === 0 ? '#c99b70' : '#b7885d', INK, 1.6);
    }
    ctx.strokeStyle = '#f3d4aa';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(200, 355);
    ctx.lineTo(68, 455);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawDirectionSign(ctx, 132, 182, '← 上楼', '#c98c24', t);

    // Kitchen sunny window (right-center wall)
    const wx = 706, wy = 148, ww = 188, wh = 160;
    fillStrokeRounded(ctx, wx - 10, wy - 10, ww + 20, wh + 20, 10, '#fff9f0', INK, 2.4);
    const skyGrad = ctx.createLinearGradient(0, wy, 0, wy + wh);
    skyGrad.addColorStop(0, '#8ec9ea');
    skyGrad.addColorStop(1, '#fff3cd');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = '#79b284';
    ctx.beginPath();
    ctx.arc(wx + 45, wy + wh - 6, 42, 0, Math.PI * 2);
    ctx.arc(wx + 150, wy + wh - 12, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff9f0';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(wx + ww / 2, wy);
    ctx.lineTo(wx + ww / 2, wy + wh);
    ctx.moveTo(wx, wy + wh * 0.56);
    ctx.lineTo(wx + ww, wy + wh * 0.56);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(wx, wy, ww, wh);
    // Cute potted plant on window sill
    fillStrokeRounded(ctx, wx - 14, wy + wh + 6, ww + 28, 12, 4, '#fff9f0', INK, 2);
    fillStrokeRounded(ctx, wx + 18, wy + wh - 16, 26, 24, 4, '#d97a5b', INK, 1.8);
    ctx.fillStyle = '#6f9e85';
    ctx.beginPath();
    ctx.ellipse(wx + 24, wy + wh - 24, 10, 16, -0.4, 0, Math.PI * 2);
    ctx.ellipse(wx + 38, wy + wh - 24, 10, 16, 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Sunbeam streaming from kitchen window onto table
    drawSunbeam(ctx, wx + 10, wy + 12, wx + ww - 8, 635, -120, 0.2);

    // Wall Clock (matches hitbox {515,150,95,95})
    ctx.save();
    ctx.translate(562, 197);
    ctx.fillStyle = '#e06d53';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.strokeStyle = INK;
      ctx.lineWidth = i % 3 === 0 ? 2.8 : 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
      ctx.lineTo(Math.cos(a) * 31, Math.sin(a) * 31);
      ctx.stroke();
    }
    // 7:35 hands + ticking second hand
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-13, 12);
    ctx.moveTo(0, 0);
    ctx.lineTo(-4, 22);
    ctx.stroke();
    ctx.strokeStyle = '#e06d53';
    ctx.lineWidth = 1.6;
    const secA = t * 1.1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(secA) * 25, Math.sin(secA) * 25);
    ctx.stroke();
    ctx.restore();

    // Kitchen cabinets & counter backdrop
    fillStrokeRounded(ctx, 434, 424, 480, 18, 5, '#fdf7ec', INK, 2.2);
    fillStrokeRounded(ctx, 442, 442, 464, 118, 6, '#90b6a0', INK, 2.2);
    for (let i = 0; i < 4; i++) {
      fillStrokeRounded(ctx, 456 + i * 112, 456, 94, 88, 6, '#a3c6b2', '#648974', 1.8);
      ctx.fillStyle = '#f2b84b';
      ctx.beginPath();
      ctx.arc(456 + i * 112 + (i % 2 === 0 ? 78 : 16), 498, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Cute toaster & mug on counter left
    fillStrokeRounded(ctx, 474, 386, 56, 38, 12, '#f2c179', INK, 2.1);
    fillStrokeRounded(ctx, 548, 398, 22, 26, 5, '#e06d53', INK, 1.8);

    // Pastel Refrigerator with kid family drawing (matches hitbox {265,230,150,345})
    drawShadowEllipse(ctx, 340, 576, 82, 14, 0.22);
    fillStrokeRounded(ctx, 268, 232, 144, 336, 18, '#a6cfc2', INK, 2.8);
    // Soft highlight
    fillStrokeRounded(ctx, 280, 246, 22, 306, 10, 'rgba(255,255,255,0.28)', null);
    // Freezer divider
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(268, 355);
    ctx.lineTo(412, 355);
    ctx.stroke();
    // Handles
    fillStrokeRounded(ctx, 384, 280, 12, 54, 6, '#fbf5e8', INK, 2);
    fillStrokeRounded(ctx, 384, 378, 12, 74, 6, '#fbf5e8', INK, 2);
    // Kid family drawing taped on fridge!
    fillStrokeRounded(ctx, 294, 378, 72, 92, 3, '#fffdf7', INK, 1.8);
    // Tape
    ctx.fillStyle = 'rgba(242, 184, 75, 0.72)';
    ctx.fillRect(317, 371, 26, 12);
    // Stick family doodle
    ctx.fillStyle = '#e06d53';
    ctx.beginPath();
    ctx.arc(315, 412, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6f9e85';
    ctx.beginPath();
    ctx.arc(342, 405, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(315, 419);
    ctx.lineTo(315, 444);
    ctx.moveTo(342, 413);
    ctx.lineTo(342, 444);
    ctx.stroke();
    // Colorful magnets
    ctx.fillStyle = '#e06d53';
    ctx.beginPath();
    ctx.arc(312, 292, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2b84b';
    ctx.beginPath();
    ctx.arc(340, 310, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d86ad';
    ctx.beginPath();
    ctx.arc(356, 282, 6, 0, Math.PI * 2);
    ctx.fill();

    // Warm Wooden Dining Table in foreground right-center (lunchbox sits at {690,390,135,105})
    drawShadowEllipse(ctx, 738, 586, 170, 18, 0.22);
    // Legs
    fillStrokeRounded(ctx, 608, 488, 18, 92, 4, '#a67449', INK, 2.2);
    fillStrokeRounded(ctx, 848, 488, 18, 92, 4, '#a67449', INK, 2.2);
    // Table top
    fillStrokeRounded(ctx, 578, 466, 318, 28, 10, '#cf9d70', INK, 2.6);
    // Cute ceramic plate & milk cup on left side of table
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(638, 468, 28, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    fillStrokeRounded(ctx, 822, 434, 24, 32, 5, '#eaf5fa', INK, 1.9);

    // Collectible: LUNCH BOX (only visible if not picked up)
    if (!state.inventory.lunch) {
      drawItemSparkles(ctx, 756, 438, 54, t);
      const bob = Math.sin(t * 2.5 + 0.8) * 2.2;
      drawShadowEllipse(ctx, 756, 468, 38, 8, 0.24);
      drawLunchBoxArt(ctx, 756, 436 + bob, 1.0);
    }

    // Cozy shoe bench near garage door
    drawShadowEllipse(ctx, 992, 576, 56, 10, 0.16);
    fillStrokeRounded(ctx, 940, 514, 104, 54, 8, '#c59568', INK, 2.2);
    fillStrokeRounded(ctx, 944, 502, 96, 18, 8, '#e89b84', INK, 2);
    // Tiny pair of cute sneakers underneath
    fillStrokeRounded(ctx, 960, 548, 28, 16, 7, '#e06d53', INK, 1.8);
    fillStrokeRounded(ctx, 996, 548, 28, 16, 7, '#f2b84b', INK, 1.8);

    // Door to Garage on right (matches hitbox {1070,220,175,375})
    fillStrokeRounded(ctx, 1072, 222, 164, 300, 14, '#fff7ec', INK, 2.8);
    fillStrokeRounded(ctx, 1088, 238, 132, 284, 8, '#78969e', INK, 2.4);
    fillStrokeRounded(ctx, 1106, 260, 96, 98, 6, '#e3f1f5', INK, 2);
    fillStrokeRounded(ctx, 1106, 382, 96, 106, 6, '#65818a', '#4f6870', 2);
    // Brass handle
    ctx.fillStyle = '#f2b84b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(1108, 396, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawDirectionSign(ctx, 1154, 182, '车库 →', '#5d86ad', t);

    drawDustMotes(ctx, t, 460, 1040);
  }

  /* -------------------------------------------------------------
   * ROOM 3: Garage (Open morning bay + Mom + Family Car)
   * ----------------------------------------------------------- */
  function drawGarage(ctx, state, t) {
    // Cool-warm garage interior wall
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 520);
    wallGrad.addColorStop(0, '#c8d1d8');
    wallGrad.addColorStop(1, '#dce1e3');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, WIDTH, 520);

    // Exposed concrete floor
    const floorGrad = ctx.createLinearGradient(0, 520, 0, HEIGHT);
    floorGrad.addColorStop(0, '#adb5bd');
    floorGrad.addColorStop(1, '#8c96a0');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 520, WIDTH, HEIGHT - 520);
    ctx.strokeStyle = 'rgba(55, 62, 70, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 590);
    ctx.lineTo(WIDTH, 590);
    ctx.moveTo(390, 520);
    ctx.lineTo(250, HEIGHT);
    ctx.moveTo(760, 520);
    ctx.lineTo(840, HEIGHT);
    ctx.stroke();

    // Door back to house (matches hitbox {35,225,170,370})
    fillStrokeRounded(ctx, 38, 224, 162, 298, 12, '#fff7ec', INK, 2.8);
    fillStrokeRounded(ctx, 54, 240, 130, 282, 8, '#e8d7be', INK, 2.2);
    fillStrokeRounded(ctx, 72, 260, 94, 108, 6, '#f4e8d5', '#c8b295', 1.8);
    fillStrokeRounded(ctx, 72, 388, 94, 110, 6, '#f4e8d5', '#c8b295', 1.8);
    ctx.fillStyle = '#f2b84b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(166, 396, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawDirectionSign(ctx, 118, 184, '← 回屋', '#c98c24', t);

    // Storage shelves & tool pegboard on left-center wall
    fillStrokeRounded(ctx, 232, 168, 188, 126, 8, '#d9c5a7', INK, 2.2);
    // Peg holes pattern
    ctx.fillStyle = 'rgba(70, 56, 42, 0.25)';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 8; c++) {
        ctx.beginPath();
        ctx.arc(250 + c * 21, 186 + r * 28, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Tool silhouettes (wrench & hammer)
    ctx.strokeStyle = '#5c6b78';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(270, 200);
    ctx.lineTo(270, 264);
    ctx.stroke();
    ctx.fillStyle = '#e06d53';
    fillStrokeRounded(ctx, 314, 198, 28, 16, 4, '#5c6b78', INK, 1.5);
    fillStrokeRounded(ctx, 323, 214, 10, 52, 4, '#e06d53', INK, 1.5);
    fillStrokeRounded(ctx, 368, 212, 34, 48, 6, '#f2b84b', INK, 1.8);

    // Storage rack
    fillStrokeRounded(ctx, 438, 214, 152, 316, 6, '#909ca6', INK, 2.2);
    for (let s = 0; s < 3; s++) {
      const sy = 250 + s * 90;
      ctx.fillStyle = '#6f7c87';
      ctx.fillRect(444, sy + 52, 140, 10);
      fillStrokeRounded(ctx, 456, sy + 4, 62, 48, 6, s === 0 ? '#7ab093' : s === 1 ? '#f2c179' : '#7a9ec2', INK, 1.8);
      fillStrokeRounded(ctx, 526, sy + 14, 48, 38, 6, '#e7b9a4', INK, 1.8);
    }

    // Lydia's cute pink scooter! (matches hitbox {250,425,145,155})
    drawShadowEllipse(ctx, 320, 566, 58, 10, 0.24);
    ctx.save();
    ctx.translate(320, 552);
    // Wheels
    ctx.fillStyle = '#3c3a44';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-40, 0, 13, 0, Math.PI * 2);
    ctx.arc(40, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffbfd1';
    ctx.beginPath();
    ctx.arc(-40, 0, 6, 0, Math.PI * 2);
    ctx.arc(40, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    // Deck
    fillStrokeRounded(ctx, -46, -8, 92, 11, 5, '#f280a1', INK, 2);
    // Stem
    ctx.strokeStyle = '#ff9bb8';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(36, -6);
    ctx.lineTo(18, -110);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // Handlebar grips
    fillStrokeRounded(ctx, 4, -116, 30, 10, 5, '#f2b84b', INK, 1.8);
    ctx.restore();

    // Open sunlit garage door bay on right
    const gx = 626, gy = 132, gw = 618, gh = 398;
    fillStrokeRounded(ctx, gx - 14, gy - 14, gw + 28, gh + 16, 10, '#f5efe4', INK, 2.8);
    ctx.save();
    ctx.beginPath();
    ctx.rect(gx, gy, gw, gh);
    ctx.clip();
    // Morning sky outside
    const skyGrad = ctx.createLinearGradient(0, gy, 0, gy + gh);
    skyGrad.addColorStop(0, '#7cc0eb');
    skyGrad.addColorStop(0.62, '#d5f0fb');
    skyGrad.addColorStop(1, '#fff3cd');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(gx, gy, gw, gh);
    // Warm sun & clouds
    ctx.fillStyle = '#ffe588';
    ctx.beginPath();
    ctx.arc(gx + 510, gy + 78, 44, 0, Math.PI * 2);
    ctx.fill();
    const clX = gx + 140 + Math.sin(t * 0.18) * 14;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.arc(clX, gy + 82, 26, 0, Math.PI * 2);
    ctx.arc(clX + 28, gy + 72, 32, 0, Math.PI * 2);
    ctx.arc(clX + 58, gy + 84, 22, 0, Math.PI * 2);
    ctx.fill();
    // Rolling lawn & trees
    ctx.fillStyle = '#8cc27a';
    ctx.beginPath();
    ctx.ellipse(gx + 220, gy + 365, 290, 90, 0, 0, Math.PI * 2);
    ctx.ellipse(gx + 520, gy + 370, 260, 88, 0, 0, Math.PI * 2);
    ctx.fill();
    // Neighborhood house roofline far away
    fillStrokeRounded(ctx, gx + 110, gy + 245, 92, 68, 4, '#f7ede0', '#b7a087', 1.8);
    ctx.fillStyle = '#d8836c';
    ctx.beginPath();
    ctx.moveTo(gx + 98, gy + 247);
    ctx.lineTo(gx + 156, gy + 206);
    ctx.lineTo(gx + 214, gy + 247);
    ctx.closePath();
    ctx.fill();
    // Sunlit trees
    ctx.fillStyle = '#6da876';
    ctx.beginPath();
    ctx.arc(gx + 340, gy + 260, 48, 0, Math.PI * 2);
    ctx.arc(gx + 408, gy + 278, 38, 0, Math.PI * 2);
    ctx.arc(gx + 565, gy + 248, 56, 0, Math.PI * 2);
    ctx.fill();
    // Outside driveway strip
    ctx.fillStyle = '#c8c3b9';
    ctx.fillRect(gx, gy + 328, gw, 76);
    ctx.restore();

    // Raised segmented garage door lip at top of opening
    fillStrokeRounded(ctx, gx, gy, gw, 32, 0, '#fbf5e8', INK, 2.2);
    ctx.strokeStyle = '#d3cbbd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy + 16);
    ctx.lineTo(gx + gw, gy + 16);
    ctx.stroke();

    // Warm morning light spilling across concrete floor
    drawSunbeam(ctx, gx + 20, gy + 32, gx + gw - 10, 695, -240, 0.22);

    // Draw Mom behind/beside car when not yet inside driving
    const momInCar = state.phase === 'ending' && (state.ending.stage === 'boardCar' || state.ending.stage === 'driveAway') || state.phase === 'complete';
    if (!momInCar) {
      drawMom(ctx, state, t);
    }

    // Draw Family Car (shifts right during driveAway)
    drawCar(ctx, state, t, momInCar);

    drawDustMotes(ctx, t, 480, 1200);
  }

  function drawCar(ctx, state, t, momInCar) {
    const ending = state.ending || {};
    const offsetX = ending.carOffsetX || 0;
    const doorOpen = ending.doorOpen || 0;
    const headlightsOn = Boolean(ending.headlightsOn);
    const lydiaInCar = state.lydia.animState === 'inCar' || state.phase === 'complete';
    const wheelAngle = offsetX * 0.042;

    const baseX = 768 + offsetX;
    const baseY = 548;

    ctx.save();
    // Ground contact shadow
    drawShadowEllipse(ctx, baseX + 215, baseY + 46, 224, 18, 0.26);

    // Headlight warm beam cone when starting/driving away
    if (headlightsOn) {
      const beamGrad = ctx.createLinearGradient(baseX + 430, baseY - 20, baseX + 670, baseY + 35);
      beamGrad.addColorStop(0, 'rgba(255, 244, 175, 0.62)');
      beamGrad.addColorStop(1, 'rgba(255, 244, 175, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(baseX + 430, baseY - 34);
      ctx.lineTo(baseX + 670, baseY - 62);
      ctx.lineTo(baseX + 670, baseY + 62);
      ctx.lineTo(baseX + 430, baseY + 2);
      ctx.closePath();
      ctx.fill();
    }

    // Slight joyful engine bounce while driving
    const bounce = ending.stage === 'driveAway' ? Math.sin(t * 28) * 1.8 : 0;
    ctx.translate(baseX, baseY + bounce);

    // Car body roof & cabin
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

    // Lower cream-teal accent stripe
    ctx.fillStyle = '#6c9cb0';
    ctx.fillRect(14, -22, 422, 24);

    // Windows
    // Rear window (Lydia sits here!)
    fillStrokeRounded(ctx, 84, -152, 114, 72, 14, '#c7e8f5', INK, 2.4);
    // Front window (Mom drives here!)
    ctx.fillStyle = '#c7e8f5';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(212, -152);
    ctx.lineTo(276, -152);
    ctx.quadraticCurveTo(296, -152, 314, -126);
    ctx.lineTo(342, -80);
    ctx.lineTo(212, -80);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Passenger silhouettes inside windows when boarded
    if (lydiaInCar) {
      ctx.save();
      roundedRect(ctx, 84, -152, 114, 72, 14);
      ctx.clip();
      drawMiniLydiaHead(ctx, 142, -104);
      ctx.restore();
    }
    if (momInCar) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(212, -152);
      ctx.lineTo(276, -152);
      ctx.quadraticCurveTo(296, -152, 314, -126);
      ctx.lineTo(342, -80);
      ctx.lineTo(212, -80);
      ctx.closePath();
      ctx.clip();
      drawMiniMomHead(ctx, 256, -110);
      ctx.restore();
    }

    // Window glare highlights
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(100, -138);
    ctx.lineTo(122, -98);
    ctx.moveTo(228, -138);
    ctx.lineTo(252, -96);
    ctx.stroke();

    // Roof rack accent
    fillStrokeRounded(ctx, 108, -182, 152, 10, 5, '#fbf5e8', INK, 2);

    // Side passenger door outline + swing open effect during boarding
    if (doorOpen > 0.02) {
      // Dark open cabin doorway behind swinging door
      fillStrokeRounded(ctx, 90, -76, 112, 92, 8, '#283642', INK, 2.2);
      ctx.save();
      ctx.translate(92, -30);
      ctx.scale(1 - doorOpen * 0.62, 1);
      fillStrokeRounded(ctx, 0, -44, 108, 90, 10, '#5a889d', INK, 2.6);
      fillStrokeRounded(ctx, 16, -24, 24, 8, 4, '#fbf5e8', INK, 1.8);
      ctx.restore();
    } else {
      ctx.strokeStyle = 'rgba(38, 28, 34, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(205, -76);
      ctx.lineTo(205, 16);
      ctx.stroke();
      fillStrokeRounded(ctx, 160, -56, 26, 8, 4, '#fbf5e8', INK, 1.8);
      fillStrokeRounded(ctx, 272, -56, 26, 8, 4, '#fbf5e8', INK, 1.8);
    }

    // Headlight & taillight
    fillStrokeRounded(ctx, 418, -36, 26, 20, 8, headlightsOn ? '#fff29c' : '#e8eef2', INK, 2);
    fillStrokeRounded(ctx, 4, -36, 16, 22, 6, '#e06d53', INK, 2);

    // Wheels
    drawWheel(ctx, 98, 22, wheelAngle);
    drawWheel(ctx, 348, 22, wheelAngle);

    ctx.restore();
  }

  function drawWheel(ctx, x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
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
  }

  function drawMiniLydiaHead(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    // Hair & twin buns
    ctx.fillStyle = '#3a2a2e';
    ctx.beginPath();
    ctx.arc(-20, -18, 10, 0, Math.PI * 2);
    ctx.arc(20, -18, 10, 0, Math.PI * 2);
    ctx.arc(0, -4, 24, 0, Math.PI * 2);
    ctx.fill();
    // Face
    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(0, 2, 18, 0, Math.PI * 2);
    ctx.fill();
    // Eyes & smile
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-6, 1, 2.5, 0, Math.PI * 2);
    ctx.arc(6, 1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c45e53';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 6, 6, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();
  }

  function drawMiniMomHead(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#3e2d32';
    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde0c8';
    ctx.beginPath();
    ctx.arc(2, 2, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(8, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b95a50';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(7, 7, 5, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.restore();
  }

  /* -------------------------------------------------------------
   * Characters: Mom & Lydia
   * ----------------------------------------------------------- */
  function drawMom(ctx, state, t) {
    const pose = state.momPose || 'idle';
    const x = 674;
    const y = WALK_Y;
    const breath = Math.sin(t * 2.2) * 2;
    const blink = (t % 4.1) > 3.96;

    ctx.save();
    drawShadowEllipse(ctx, x, y + 6, 38, 10, 0.24);
    ctx.translate(x, y);
    // Face left toward Lydia
    ctx.scale(-1, 1);

    // Legs (jeans)
    fillStrokeRounded(ctx, -18, -108, 16, 98, 7, '#4f6c89', INK, 2.4);
    fillStrokeRounded(ctx, 2, -108, 16, 98, 7, '#4f6c89', INK, 2.4);
    // Flats
    fillStrokeRounded(ctx, -20, -14, 26, 14, 7, '#8c5342', INK, 2.2);
    fillStrokeRounded(ctx, 0, -14, 26, 14, 7, '#8c5342', INK, 2.2);

    ctx.translate(0, breath);

    // Torso: sage knit cardigan over cream tee
    fillStrokeRounded(ctx, -28, -210, 56, 114, 18, '#6f9e85', INK, 2.6);
    fillStrokeRounded(ctx, -12, -208, 24, 104, 6, '#fbf5e8', INK, 1.8);
    // Buttons
    ctx.fillStyle = '#c98c24';
    ctx.beginPath();
    ctx.arc(-16, -168, 3, 0, Math.PI * 2);
    ctx.arc(-16, -146, 3, 0, Math.PI * 2);
    ctx.fill();

    // Back arm (gesture depending on pose)
    ctx.save();
    ctx.translate(18, -192);
    if (pose === 'remind') {
      ctx.rotate(-0.95 + Math.sin(t * 4) * 0.08);
    } else if (pose === 'happy' || pose === 'wave') {
      ctx.rotate(-1.8 + Math.sin(t * 6) * 0.22);
    } else {
      ctx.rotate(-0.18 + Math.sin(t * 2) * 0.05);
    }
    fillStrokeRounded(ctx, -8, -4, 16, 58, 8, '#6f9e85', INK, 2.3);
    ctx.fillStyle = '#fde0c8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 56, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Little raised finger for remind pose
    if (pose === 'remind') {
      ctx.beginPath();
      ctx.moveTo(2, 62);
      ctx.lineTo(5, 74);
      ctx.stroke();
    }
    ctx.restore();

    // Front arm
    ctx.save();
    ctx.translate(-18, -190);
    ctx.rotate(pose === 'happy' ? 0.55 : 0.14);
    fillStrokeRounded(ctx, -8, -4, 16, 56, 8, '#6f9e85', INK, 2.3);
    ctx.fillStyle = '#fde0c8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 54, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Neck
    fillStrokeRounded(ctx, -8, -224, 16, 18, 5, '#fde0c8', INK, 2);

    // Shoulder-length dark hair behind face
    ctx.fillStyle = '#3d2c31';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(-2, -246, 34, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#fde0c8';
    ctx.beginPath();
    ctx.arc(4, -248, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Side bangs
    ctx.fillStyle = '#3d2c31';
    ctx.beginPath();
    ctx.moveTo(-24, -252);
    ctx.quadraticCurveTo(-8, -284, 24, -264);
    ctx.quadraticCurveTo(10, -252, -8, -254);
    ctx.quadraticCurveTo(-18, -238, -24, -224);
    ctx.closePath();
    ctx.fill();

    // Cheeks
    ctx.fillStyle = 'rgba(232, 136, 128, 0.35)';
    ctx.beginPath();
    ctx.ellipse(14, -240, 6, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = INK;
    ctx.strokeStyle = INK;
    if (blink || pose === 'happy') {
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -248, 4.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(16, -248, 4.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, -248, 3.2, 0, Math.PI * 2);
      ctx.arc(16, -248, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Warm mouth
    ctx.strokeStyle = '#b95a50';
    ctx.lineWidth = 2.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (pose === 'remind') {
      ctx.arc(8, -236, 5.5, 0.25, Math.PI - 0.25);
    } else {
      ctx.arc(8, -238, 7.5, 0.15, Math.PI - 0.15);
    }
    ctx.stroke();

    ctx.restore();
  }

  function drawLydia(ctx, state, t) {
    const lydia = state.lydia;
    if (lydia.animState === 'inCar' || state.phase === 'complete') return;

    const walking = lydia.animState === 'walk';
    const picking = lydia.animState === 'pickup';
    const happy = lydia.animState === 'happy';

    const stride = walking ? Math.sin(lydia.walkPhase) : 0;
    const bob = walking ? Math.abs(Math.cos(lydia.walkPhase)) * -6 : happy ? Math.abs(Math.sin(t * 7)) * -10 : Math.sin(t * 2.6) * 2;
    const blink = (t % 3.4) > 3.26;

    ctx.save();
    drawShadowEllipse(ctx, lydia.x, WALK_Y + 6, walking ? 31 : 28, 9, 0.25);
    ctx.translate(lydia.x, WALK_Y + bob);
    ctx.scale(lydia.faceDir >= 0 ? 1 : -1, 1);

    // Legs & socks
    const legSwing = stride * 18;
    // Back leg
    ctx.save();
    ctx.translate(-6, -64);
    ctx.rotate(-legSwing * 0.025);
    fillStrokeRounded(ctx, -7, 0, 14, 48, 6, '#ffe0c7', INK, 2.2);
    fillStrokeRounded(ctx, -8, 28, 16, 20, 4, '#fffdf8', INK, 1.8);
    fillStrokeRounded(ctx, -8, 46, 24, 15, 7, '#d95d47', INK, 2.1);
    ctx.restore();

    // Front leg
    ctx.save();
    ctx.translate(6, -64);
    ctx.rotate(legSwing * 0.025);
    fillStrokeRounded(ctx, -7, 0, 14, 48, 6, '#ffe0c7', INK, 2.2);
    fillStrokeRounded(ctx, -8, 28, 16, 20, 4, '#fffdf8', INK, 1.8);
    fillStrokeRounded(ctx, -8, 46, 24, 15, 7, '#e06d53', INK, 2.1);
    ctx.restore();

    // Backpack worn on her back once collected!
    if (state.inventory.backpack) {
      ctx.save();
      ctx.translate(-26, -112);
      ctx.rotate(-0.08 + (walking ? Math.sin(lydia.walkPhase * 2) * 0.04 : 0));
      drawBackpackArt(ctx, 0, 0, 0.56);
      ctx.restore();
    }

    // Back arm
    ctx.save();
    ctx.translate(-14, -128);
    ctx.rotate(walking ? stride * 0.45 : happy ? -1.9 : 0.1);
    fillStrokeRounded(ctx, -7, -2, 13, 40, 6, '#e06d53', INK, 2.1);
    ctx.fillStyle = '#ffe0c7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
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
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, -84);
    ctx.lineTo(-14, -52);
    ctx.moveTo(0, -84);
    ctx.lineTo(0, -52);
    ctx.moveTo(10, -84);
    ctx.lineTo(14, -52);
    ctx.stroke();

    // Warm coral cardigan torso with cream Peter Pan collar
    fillStrokeRounded(ctx, -23, -138, 46, 56, 15, '#e06d53', INK, 2.5);
    // White collar
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-6, -136, 9, 5.5, 0.3, 0, Math.PI * 2);
    ctx.ellipse(6, -136, 9, 5.5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Strap showing on shoulder when wearing backpack
    if (state.inventory.backpack) {
      ctx.strokeStyle = '#384c6b';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12, -136);
      ctx.lineTo(-14, -92);
      ctx.stroke();
    }

    // Front arm (+ lunchbox carried visibly in hand once collected!)
    ctx.save();
    ctx.translate(14, -126);
    if (picking) {
      ctx.rotate(-1.15);
    } else if (happy) {
      ctx.rotate(-2.0 + Math.sin(t * 9) * 0.25);
    } else if (state.inventory.lunch) {
      ctx.rotate(-0.35 + (walking ? Math.sin(lydia.walkPhase) * 0.14 : 0));
    } else {
      ctx.rotate(walking ? -stride * 0.48 : -0.08);
    }
    fillStrokeRounded(ctx, -7, -2, 13, 40, 6, '#e06d53', INK, 2.1);
    ctx.fillStyle = '#ffe0c7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 39, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (state.inventory.lunch) {
      ctx.save();
      ctx.translate(6, 54);
      ctx.rotate(walking ? Math.sin(lydia.walkPhase) * -0.14 : 0.25);
      drawLunchBoxArt(ctx, 0, 0, 0.42);
      ctx.restore();
    }
    ctx.restore();

    // Head with cute twin buns & golden hair clips
    ctx.fillStyle = '#3a2a2e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-26, -196, 13, 0, Math.PI * 2);
    ctx.arc(22, -196, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hair ties
    ctx.fillStyle = '#f2b84b';
    ctx.beginPath();
    ctx.arc(-19, -187, 4.5, 0, Math.PI * 2);
    ctx.arc(16, -187, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Main hair back
    ctx.fillStyle = '#3a2a2e';
    ctx.beginPath();
    ctx.arc(-2, -172, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Face
    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(4, -170, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute fringe bangs
    ctx.fillStyle = '#3a2a2e';
    ctx.beginPath();
    ctx.moveTo(-24, -174);
    ctx.quadraticCurveTo(-8, -206, 28, -184);
    ctx.quadraticCurveTo(18, -174, 8, -178);
    ctx.quadraticCurveTo(0, -170, -10, -177);
    ctx.quadraticCurveTo(-18, -171, -24, -174);
    ctx.closePath();
    ctx.fill();
    // Golden hair clip
    fillStrokeRounded(ctx, 14, -184, 12, 5, 2.5, '#f2b84b', INK, 1.2);

    // Rosy cheeks
    ctx.fillStyle = 'rgba(235, 134, 124, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-6, -162, 5.5, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(20, -162, 5.5, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Expressive eyes
    ctx.fillStyle = INK;
    ctx.strokeStyle = INK;
    if (blink || happy) {
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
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

    // Cheerful smile
    ctx.strokeStyle = '#c45e53';
    ctx.lineWidth = 2.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(7, -161, happy ? 7.5 : 5.5, 0.15, Math.PI - 0.15);
    ctx.stroke();

    ctx.restore();
  }

  /* -------------------------------------------------------------
   * Feedback overlays: tap ripple, hotspot highlights, particles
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
    const data = window.LydiaGame.Level1Data;
    const hotspots = data.getVisibleHotspots(state.currentRoom, state);
    const showAll = state.hintTimer > 0;

    for (let i = 0; i < hotspots.length; i++) {
      const hs = hotspots[i];
      const isHovered = state.hoveredHotspotId === hs.id;
      if (!showAll && !isHovered) continue;

      const r = hs.rect;
      const pulse = 0.5 + 0.5 * Math.sin(t * 6);

      ctx.save();
      // Glow outline
      const color = hs.type === 'item' ? '#f2b84b' : hs.type === 'npc' ? '#7ab093' : hs.type === 'portal' ? '#82b6d9' : '#fbf5e8';
      ctx.strokeStyle = color;
      ctx.lineWidth = isHovered ? 3.5 : 2.8;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -t * 18;
      roundedRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 16);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = hs.type === 'item'
        ? 'rgba(242, 184, 75, ' + (0.08 + pulse * 0.08).toFixed(3) + ')'
        : 'rgba(255, 250, 238, ' + (0.05 + pulse * 0.05).toFixed(3) + ')';
      ctx.fill();

      // Label pill above hotspot (clamped neatly inside stage)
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
    if (!particles || particles.length === 0) return;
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

    if (state.currentRoom === 'kitchen') {
      drawKitchen(ctx, state, t);
    } else if (state.currentRoom === 'garage') {
      drawGarage(ctx, state, t);
    } else {
      drawBedroom(ctx, state, t);
    }

    drawTapRipple(ctx, state.tapRipple);
    drawLydia(ctx, state, t);
    drawParticles(ctx, state.particles);
    drawHotspotHighlights(ctx, state, t);
    drawVignette(ctx);

    // Smooth room fade / ending fade overlay
    if (state.transition && state.transition.alpha > 0.005) {
      ctx.save();
      ctx.fillStyle = 'rgba(24, 27, 42, ' + Math.min(1, state.transition.alpha).toFixed(3) + ')';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.restore();
    }
  }

  window.LydiaGame.Renderer = {
    render: render
  };
})();
