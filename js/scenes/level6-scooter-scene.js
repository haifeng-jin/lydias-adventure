(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Scenes = window.LydiaGame.Scenes || {};

  const TILE_W = 1280;

  function traceRoundedStar(ctx, cx, cy, outerR, innerR, points) {
    const n = points || 5;
    ctx.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + (i * Math.PI) / n;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function hash01(i, salt) {
    const v = Math.sin(i * 127.1 + (salt || 0) * 311.7) * 43758.5453;
    return v - Math.floor(v);
  }

  function wrapOffset(scrollVal, period) {
    const m = scrollVal % period;
    return m < 0 ? m + period : m;
  }

  function drawTiled(ctx, scrollX, speed, period, drawOneTile) {
    const off = wrapOffset(scrollX * speed, period);
    for (let startX = -off; startX < 1280 + period * 0.25; startX += period) {
      ctx.save();
      ctx.translate(startX, 0);
      drawOneTile(ctx);
      ctx.restore();
    }
  }

  /* -------------------------------------------------------------
   * BACKGROUND: Dense Leafy Green Trees Rising Behind Wooden Fence
   * ----------------------------------------------------------- */
  function drawBackgroundTreesTile(ctx) {
    const softEdge = 'rgba(42, 60, 42, 0.45)';

    const farHills = [
      [60, 225, 118, 102], [195, 195, 125, 116], [355, 220, 120, 96],
      [510, 178, 138, 124], [675, 215, 125, 98], [845, 192, 132, 114],
      [1015, 212, 122, 102], [1185, 186, 136, 122], [1340, 225, 118, 102]
    ];
    ctx.fillStyle = '#325439';
    for (let i = 0; i < farHills.length; i++) {
      const m = farHills[i];
      ctx.beginPath();
      ctx.ellipse(m[0], m[1], m[2], m[3], 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const midCrowns = [
      [28, 226, 78, '#3b6241', '#548350', '#86b564'],
      [158, 212, 86, '#365b3d', '#4f7d4d', '#80ae60'],
      [310, 228, 82, '#3d6643', '#5a8a54', '#90be6b'],
      [475, 196, 94, '#325439', '#4b784b', '#78a55b'],
      [632, 224, 84, '#3a6240', '#568652', '#8cb968'],
      [785, 208, 88, '#365b3c', '#51804f', '#84b364'],
      [958, 222, 86, '#3c6542', '#5b8b55', '#94c26d'],
      [1128, 204, 92, '#35593b', '#4f7d4e', '#84b263'],
      [1308, 226, 78, '#3b6241', '#548350', '#86b564']
    ];

    for (let idx = 0; idx < midCrowns.length; idx++) {
      const c = midCrowns[idx];
      const cx = c[0], cy = c[1], r = c[2];
      ctx.fillStyle = c[3];
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.arc(cx - r * 0.56, cy + r * 0.24, r * 0.66, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.56, cy + r * 0.22, r * 0.64, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = c[4];
      ctx.beginPath();
      ctx.arc(cx - r * 0.14, cy - r * 0.14, r * 0.78, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.34, cy - r * 0.04, r * 0.56, 0, Math.PI * 2);
      ctx.arc(cx - r * 0.46, cy + r * 0.08, r * 0.50, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = c[5];
      ctx.beginPath();
      ctx.arc(cx - r * 0.30, cy - r * 0.36, r * 0.36, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.12, cy - r * 0.42, r * 0.30, 0, Math.PI * 2);
      ctx.arc(cx - r * 0.54, cy - r * 0.10, r * 0.26, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(224, 242, 162, 0.38)';
      for (let k = 0; k < 5; k++) {
        const lx = cx - r * 0.58 + hash01(idx * 13 + k, 1) * r * 1.05;
        const ly = cy - r * 0.64 + hash01(idx * 13 + k, 2) * r * 0.52;
        ctx.beginPath();
        ctx.ellipse(lx, ly, 6.5 + (k % 3) * 2.5, 3.8 + (k % 2) * 1.8, -0.3 + k * 0.16, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = softEdge;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }
  }

  /* -------------------------------------------------------------
   * MID-BACKGROUND: Weathered Vertical Wooden Plank Wall + Gray Concrete Base
   * ----------------------------------------------------------- */
  function drawWoodenPlankFenceTile(ctx) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const stepX = 638;
    const leftTopY = 250;
    const rightTopY = 278;
    const wallBotY = 446;

    // 1. LEFT SECTION (taller, shaded rich walnut/chocolate brown vertical planks)
    const leftPlankW = 24;
    const leftTones = ['#583f33', '#4f372c', '#62473a', '#4a3329', '#5d4336', '#533b30'];
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, leftTopY, stepX, wallBotY - leftTopY);
    ctx.clip();

    let pi = 0;
    for (let px = -4; px < stepX + 4; px += leftPlankW) {
      ctx.fillStyle = leftTones[pi % leftTones.length];
      ctx.fillRect(px, leftTopY, leftPlankW + 0.5, wallBotY - leftTopY);

      ctx.fillStyle = 'rgba(255, 224, 190, 0.07)';
      ctx.fillRect(px + 2, leftTopY, 5, wallBotY - leftTopY);
      ctx.fillStyle = 'rgba(24, 14, 10, 0.18)';
      ctx.fillRect(px + leftPlankW - 4, leftTopY, 4, wallBotY - leftTopY);

      ctx.strokeStyle = 'rgba(34, 21, 16, 0.24)';
      ctx.lineWidth = 1.1;
      const gx = px + 8 + hash01(pi, 7) * 8;
      ctx.beginPath();
      ctx.moveTo(gx, leftTopY + 14);
      ctx.quadraticCurveTo(gx + (hash01(pi, 9) - 0.5) * 4, (leftTopY + wallBotY) * 0.5, gx, wallBotY - 12);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(32, 20, 16, 0.65)';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(px, leftTopY);
      ctx.lineTo(px, wallBotY);
      ctx.stroke();
      pi++;
    }

    const topShadeL = ctx.createLinearGradient(0, leftTopY + 8, 0, leftTopY + 34);
    topShadeL.addColorStop(0, 'rgba(24, 14, 11, 0.42)');
    topShadeL.addColorStop(1, 'rgba(24, 14, 11, 0)');
    ctx.fillStyle = topShadeL;
    ctx.fillRect(0, leftTopY + 8, stepX, 26);

    const beamL = ctx.createLinearGradient(160, leftTopY, 340, wallBotY);
    beamL.addColorStop(0, 'rgba(255, 232, 182, 0.12)');
    beamL.addColorStop(0.55, 'rgba(255, 232, 182, 0.05)');
    beamL.addColorStop(1, 'rgba(255, 232, 182, 0)');
    ctx.fillStyle = beamL;
    ctx.beginPath();
    ctx.moveTo(155, leftTopY);
    ctx.lineTo(295, leftTopY);
    ctx.lineTo(395, wallBotY);
    ctx.lineTo(245, wallBotY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    [220, 432, stepX - 11].forEach(function (postX) {
      P.fillStrokeRounded(ctx, postX, leftTopY + 6, 13, wallBotY - leftTopY - 6, 1.5, '#4c352b', INK, 1.6);
      ctx.fillStyle = 'rgba(255, 225, 195, 0.13)';
      ctx.fillRect(postX + 2, leftTopY + 8, 3.5, wallBotY - leftTopY - 10);
    });

    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.rect(-1, leftTopY - 6, stepX + 7, 15);
    }, '#6b4e3f', INK, 2.0, function () {
      ctx.fillStyle = '#9f7f66';
      ctx.fillRect(-1, leftTopY - 6, stepX + 7, 5);
      ctx.fillStyle = '#3f2b22';
      ctx.fillRect(-1, leftTopY + 4, stepX + 7, 5);
    });

    // 2. RIGHT SECTION (stepped down, warm sunlit vertical cedar slats with crisp shadow gaps)
    const rightPlankW = 24;
    const rightTones = ['#b07f5e', '#a17051', '#ba8866', '#946548', '#ab7959', '#9b6b4d'];
    ctx.save();
    ctx.beginPath();
    ctx.rect(stepX, rightTopY, TILE_W - stepX, wallBotY - rightTopY);
    ctx.clip();

    ctx.fillStyle = '#2d1c15';
    ctx.fillRect(stepX, rightTopY, TILE_W - stepX, wallBotY - rightTopY);

    let ri = 0;
    for (let rx = stepX + 4; rx < TILE_W + 4; rx += rightPlankW) {
      const slatW = rightPlankW - 4.5;
      const col = rightTones[ri % rightTones.length];
      const sg = ctx.createLinearGradient(rx, rightTopY, rx + slatW, rightTopY);
      sg.addColorStop(0, '#cf9e7b');
      sg.addColorStop(0.28, col);
      sg.addColorStop(0.84, col);
      sg.addColorStop(1, '#704933');
      ctx.fillStyle = sg;
      ctx.fillRect(rx, rightTopY + 8, slatW, wallBotY - rightTopY - 8);

      ctx.strokeStyle = 'rgba(72, 42, 26, 0.22)';
      ctx.lineWidth = 1.05;
      const gx = rx + 6 + hash01(ri + 50, 3) * 7;
      ctx.beginPath();
      ctx.moveTo(gx, rightTopY + 18);
      ctx.quadraticCurveTo(gx + (hash01(ri + 50, 5) - 0.5) * 3.5, (rightTopY + wallBotY) * 0.52, gx, wallBotY - 12);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(42, 26, 18, 0.52)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(rx, rightTopY + 8, slatW, wallBotY - rightTopY - 8);
      ri++;
    }

    ctx.fillStyle = 'rgba(34, 20, 14, 0.54)';
    ctx.fillRect(stepX, rightTopY + 8, TILE_W - stepX, 15);

    const shadeR = ctx.createLinearGradient(stepX, rightTopY, TILE_W, wallBotY);
    shadeR.addColorStop(0, 'rgba(38, 24, 18, 0.04)');
    shadeR.addColorStop(0.65, 'rgba(38, 24, 18, 0.14)');
    shadeR.addColorStop(1, 'rgba(32, 20, 16, 0.26)');
    ctx.fillStyle = shadeR;
    ctx.fillRect(stepX, rightTopY + 8, TILE_W - stepX, wallBotY - rightTopY - 8);
    ctx.restore();

    [872, 1110].forEach(function (postX) {
      P.fillStrokeRounded(ctx, postX, rightTopY + 6, 12, wallBotY - rightTopY - 6, 1.5, '#684737', INK, 1.5);
    });

    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.rect(stepX + 2, rightTopY - 5, TILE_W - stepX, 14);
    }, '#8a644e', INK, 1.9, function () {
      ctx.fillStyle = '#c49e80';
      ctx.fillRect(stepX + 2, rightTopY - 5, TILE_W - stepX, 4.5);
      ctx.fillStyle = '#4e3528';
      ctx.fillRect(stepX + 2, rightTopY + 4, TILE_W - stepX, 5);
    });

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(stepX + 2, leftTopY - 6);
    ctx.lineTo(stepX + 2, wallBotY);
    ctx.moveTo(0, leftTopY - 6);
    ctx.lineTo(0, wallBotY);
    ctx.stroke();

    // 3. Low gray concrete base / curb wall underneath the wooden fence
    const baseY = wallBotY - 2;
    const baseH = 26;
    const cg = ctx.createLinearGradient(0, baseY, 0, baseY + baseH);
    cg.addColorStop(0, '#cac6bd');
    cg.addColorStop(0.28, '#b6b2a8');
    cg.addColorStop(1, '#949087');
    ctx.fillStyle = cg;
    ctx.fillRect(0, baseY, TILE_W + 1, baseH);

    ctx.fillStyle = 'rgba(255, 252, 244, 0.45)';
    ctx.fillRect(0, baseY, TILE_W + 1, 4);
    ctx.fillStyle = 'rgba(42, 34, 30, 0.28)';
    ctx.fillRect(0, baseY, TILE_W + 1, 2.5);

    ctx.strokeStyle = 'rgba(68, 62, 58, 0.35)';
    ctx.lineWidth = 1.4;
    for (let jx = 128; jx < TILE_W; jx += 184) {
      ctx.beginPath();
      ctx.moveTo(jx, baseY + 1);
      ctx.lineTo(jx, baseY + baseH);
      ctx.stroke();
    }

    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.lineTo(TILE_W + 1, baseY);
    ctx.moveTo(0, baseY + baseH);
    ctx.lineTo(TILE_W + 1, baseY + baseH);
    ctx.stroke();
  }

  /* -------------------------------------------------------------
   * NATURE & STREET PROPS
   * ----------------------------------------------------------- */
  function drawSpikyFlax(ctx, cx, baseY, scale, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const o = opts || {};
    const s = scale || 1;
    const dark = o.dark || '#435f34';
    const mid = o.mid || '#668848';
    const light = o.light || '#a2bd62';

    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(s, s);

    const blades = [
      [-1.18, 72, 10, -24, dark], [-0.86, 92, 11, -22, dark], [-0.48, 106, 12, -16, dark],
      [-0.12, 112, 12, -6, dark], [0.24, 108, 12, 10, dark], [0.62, 96, 11, 20, dark], [1.02, 78, 10, 24, dark],
      [-1.02, 78, 10, -20, mid], [-0.66, 98, 11, -15, mid], [-0.28, 114, 11, -8, mid],
      [0.08, 116, 11, 6, mid], [0.44, 100, 11, 16, mid], [0.84, 82, 10, 20, mid],
      [-0.78, 84, 9, -16, light], [-0.36, 102, 9.5, -10, light], [0.02, 98, 9.5, 4, light],
      [0.34, 86, 9, 14, light], [0.68, 70, 8.5, 16, light]
    ];

    for (let i = 0; i < blades.length; i++) {
      const b = blades[i];
      const ang = b[0], len = b[1], bw = b[2], bend = b[3], col = b[4];
      const tipX = Math.sin(ang) * len + bend * 0.45;
      const tipY = -Math.cos(ang) * len;
      const ctrlX = Math.sin(ang) * (len * 0.52);
      const ctrlY = -Math.cos(ang) * (len * 0.58);
      const perpX = Math.cos(ang) * (bw * 0.5);
      const perpY = Math.sin(ang) * (bw * 0.5);

      ctx.fillStyle = col;
      ctx.strokeStyle = INK;
      ctx.lineWidth = o.inkWidth || 1.6;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-perpX, -perpY + 2);
      ctx.quadraticCurveTo(ctrlX - perpX * 0.7, ctrlY - perpY * 0.7, tipX, tipY);
      ctx.quadraticCurveTo(ctrlX + perpX * 0.7, ctrlY + perpY * 0.7, perpX, perpY + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (col === light) {
        ctx.strokeStyle = 'rgba(246, 252, 200, 0.55)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.quadraticCurveTo(ctrlX, ctrlY, tipX * 0.85, tipY * 0.85);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawTrimmedShrub(ctx, cx, baseY, rx, ry, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const o = opts || {};
    const dark = o.dark || '#425d36';
    const mid = o.mid || '#5f8048';
    const light = o.light || '#8db063';

    ctx.save();
    ctx.translate(cx, baseY);
    P.drawShadowEllipse(ctx, 0, 2, rx * 1.05, 6.5, 0.24);

    const traceShrub = function () {
      ctx.beginPath();
      ctx.moveTo(-rx * 0.84, 2);
      ctx.bezierCurveTo(-rx * 1.08, -ry * 0.35, -rx * 0.96, -ry * 1.02, -rx * 0.36, -ry * 1.05);
      ctx.quadraticCurveTo(0, -ry * 1.16, rx * 0.36, -ry * 1.04);
      ctx.bezierCurveTo(rx * 0.98, -ry * 1.0, rx * 1.08, -ry * 0.32, rx * 0.84, 2);
      ctx.closePath();
    };

    P.drawClippedShape(ctx, traceShrub, mid, INK, o.inkWidth || 1.9, function () {
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.ellipse(rx * 0.16, -ry * 0.16, rx * 1.08, ry * 0.56, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.arc(-rx * 0.32, -ry * 0.68, rx * 0.42, 0, Math.PI * 2);
      ctx.arc(rx * 0.16, -ry * 0.72, rx * 0.34, 0, Math.PI * 2);
      ctx.arc(-rx * 0.54, -ry * 0.42, rx * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(222, 240, 164, 0.48)';
      ctx.beginPath();
      ctx.arc(-rx * 0.40, -ry * 0.78, 4.8, 0, Math.PI * 2);
      ctx.arc(-rx * 0.14, -ry * 0.86, 4.0, 0, Math.PI * 2);
      ctx.arc(rx * 0.14, -ry * 0.80, 4.4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawSlenderStreetTree(ctx, x, baseY, height, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const o = opts || {};
    const trunkW = o.trunkW || 16;
    const sway = o.sway || 0;
    const softInk = 'rgba(54, 44, 48, 0.72)';

    ctx.save();
    ctx.translate(x, baseY);
    P.drawShadowEllipse(ctx, 0, 2, trunkW * 1.4, 5.5, 0.24);

    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-trunkW * 0.62, 2);
      ctx.quadraticCurveTo(-trunkW * 0.42, -height * 0.45, -trunkW * 0.30 + sway, -height);
      ctx.lineTo(trunkW * 0.30 + sway, -height);
      ctx.quadraticCurveTo(trunkW * 0.42, -height * 0.45, trunkW * 0.66, 2);
      ctx.closePath();
    }, '#8e7f73', INK, 1.85, function () {
      ctx.fillStyle = '#62564e';
      ctx.fillRect(0, -height, trunkW, height + 4);
      ctx.fillStyle = 'rgba(246, 232, 212, 0.38)';
      ctx.fillRect(-trunkW * 0.55, -height, trunkW * 0.34, height);
    });

    const forkY = -height * 0.70;
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    ctx.lineWidth = trunkW * 0.44;
    ctx.beginPath();
    ctx.moveTo(sway * 0.7, forkY);
    ctx.quadraticCurveTo(-24, forkY - 40, -52, forkY - 88);
    ctx.moveTo(sway * 0.7, forkY - 10);
    ctx.quadraticCurveTo(28, forkY - 48, 56, forkY - 92);
    ctx.stroke();
    ctx.strokeStyle = '#7e7066';
    ctx.lineWidth = trunkW * 0.28;
    ctx.stroke();

    const cy = -height - 18;
    const puffs = [
      [-68, cy + 20, 44, '#3d633d', '#58884f', '#8dbb66'],
      [68, cy + 16, 46, '#3b603c', '#56854e', '#8ab864'],
      [-34, cy - 18, 54, '#385d39', '#54844d', '#93c16c'],
      [34, cy - 16, 52, '#385d39', '#55854e', '#90be6a'],
      [0, cy - 38, 48, '#3b613c', '#5c8e53', '#9cc972'],
      [0, cy + 14, 48, '#416a40', '#609255', '#96c46e']
    ];
    for (let i = 0; i < puffs.length; i++) {
      ctx.fillStyle = softInk;
      ctx.beginPath();
      ctx.arc(puffs[i][0] + sway, puffs[i][1], puffs[i][2] + 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < puffs.length; i++) {
      ctx.fillStyle = puffs[i][3];
      ctx.beginPath();
      ctx.arc(puffs[i][0] + sway, puffs[i][1], puffs[i][2], 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < puffs.length; i++) {
      const cl = puffs[i];
      ctx.fillStyle = cl[4];
      ctx.beginPath();
      ctx.arc(cl[0] + sway - 5, cl[1] - 6, cl[2] * 0.78, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cl[5];
      ctx.beginPath();
      ctx.arc(cl[0] + sway - 12, cl[1] - 13, cl[2] * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(232, 246, 174, 0.48)';
      ctx.beginPath();
      ctx.arc(cl[0] + sway - 16 + (i % 2) * 6, cl[1] - 18, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSpeedLimitSign(ctx, x, baseY) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const signTopY = baseY - 196;

    ctx.save();
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.rect(x - 3.5, signTopY + 12, 7, baseY - signTopY - 10);
    }, '#cfd7dc', INK, 1.7, function () {
      const pg = ctx.createLinearGradient(x - 3.5, 0, x + 3.5, 0);
      pg.addColorStop(0, '#9ba6ad');
      pg.addColorStop(0.4, '#f5f9fb');
      pg.addColorStop(1, '#7c8890');
      ctx.fillStyle = pg;
      ctx.fillRect(x - 4, signTopY + 12, 8, baseY - signTopY);
    });

    const sw = 54, sh = 68;
    const sx = x - sw / 2;
    const sy = signTopY;

    P.fillStrokeRounded(ctx, sx + 2.5, sy + 2, sw, sh, 6, '#c6971c', INK, 1.8);
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, sx, sy, sw, sh, 6);
    }, '#ffd230', INK, 2.1, function () {
      const sg = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
      sg.addColorStop(0, '#ffe868');
      sg.addColorStop(0.5, '#ffd028');
      sg.addColorStop(1, '#ebb416');
      ctx.fillStyle = sg;
      ctx.fillRect(sx, sy, sw, sh);
    });

    P.roundedRect(ctx, sx + 4.5, sy + 4.5, sw - 9, sh - 9, 3.5);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 10px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText('SPEED', x, sy + 15);
    ctx.fillText('LIMIT', x, sy + 26.5);
    ctx.font = '900 31px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText('5', x, sy + 49);

    ctx.fillStyle = '#aeb8bf';
    ctx.beginPath();
    ctx.arc(x, sy + 7.5, 1.5, 0, Math.PI * 2);
    ctx.arc(x, sy + sh - 7.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCurbLandscapingTile(ctx) {
    drawSpikyFlax(ctx, 94, 485, 1.06);
    drawSpikyFlax(ctx, 182, 487, 0.78);
    drawSpeedLimitSign(ctx, 146, 485);

    drawSlenderStreetTree(ctx, 272, 486, 342, { trunkW: 18, sway: 6 });
    drawSlenderStreetTree(ctx, 818, 486, 336, { trunkW: 17, sway: -5 });
    drawSlenderStreetTree(ctx, 1188, 486, 334, { trunkW: 17, sway: -8 });

    drawTrimmedShrub(ctx, 374, 488, 39, 46);
    drawTrimmedShrub(ctx, 486, 488, 36, 42);
    drawTrimmedShrub(ctx, 608, 488, 38, 45);
    drawTrimmedShrub(ctx, 720, 488, 34, 40);
    drawSpikyFlax(ctx, 926, 487, 0.80);
    drawTrimmedShrub(ctx, 1028, 488, 44, 48);
    drawSpikyFlax(ctx, 1114, 487, 0.70);
  }

  /* -------------------------------------------------------------
   * PLAYABLE SIDEWALK / NEIGHBORHOOD PATH (1.0x Scroll)
   * ----------------------------------------------------------- */
  function drawSidewalkAndCurb(ctx, scrollX) {
    const INK = window.LydiaGame.Constants.INK;

    // 1. Planting strip soil / grass edge along concrete fence base
    const bedGrad = ctx.createLinearGradient(0, 468, 0, 492);
    bedGrad.addColorStop(0, '#6a5643');
    bedGrad.addColorStop(0.55, '#867056');
    bedGrad.addColorStop(1, '#798b52');
    ctx.fillStyle = bedGrad;
    ctx.fillRect(0, 468, 1280, 24);

    const grassOff = wrapOffset(scrollX * 0.65, 92);
    ctx.fillStyle = '#6c8f4c';
    for (let gx = -grassOff; gx < 1340; gx += 46) {
      ctx.beginPath();
      ctx.ellipse(gx, 487, 19, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Back sidewalk concrete curb lip
    const backCurb = ctx.createLinearGradient(0, 488, 0, 501);
    backCurb.addColorStop(0, '#f3ebd9');
    backCurb.addColorStop(1, '#d3c6b0');
    ctx.fillStyle = backCurb;
    ctx.fillRect(0, 488, 1280, 12);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(0, 488);
    ctx.lineTo(1280, 488);
    ctx.moveTo(0, 500);
    ctx.lineTo(1280, 500);
    ctx.stroke();

    // 3. Main sunlit warm-cream concrete neighborhood sidewalk
    const pathTop = 500;
    const pathBot = 654;
    const pathGrad = ctx.createLinearGradient(0, pathTop, 0, pathBot);
    pathGrad.addColorStop(0, '#f2ead9');
    pathGrad.addColorStop(0.45, '#e9dec8');
    pathGrad.addColorStop(0.85, '#e0d2b8');
    pathGrad.addColorStop(1, '#d3c2a5');
    ctx.fillStyle = pathGrad;
    ctx.fillRect(0, pathTop, 1280, pathBot - pathTop);

    // Scrolling concrete expansion joints (1.0x speed!)
    const seamStep = 195;
    const seamOff = wrapOffset(scrollX, seamStep);
    for (let sx = -seamOff + 75; sx < 1420; sx += seamStep) {
      ctx.strokeStyle = 'rgba(104, 88, 72, 0.28)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(sx, pathTop);
      ctx.lineTo(sx - 58, pathBot);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 252, 244, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx + 2.5, pathTop);
      ctx.lineTo(sx - 55.5, pathBot);
      ctx.stroke();
    }

    // Dappled leaf shadows cast by street trees (0.65x synced with trees)
    drawTiled(ctx, scrollX, 0.65, TILE_W, function (c) {
      c.fillStyle = 'rgba(84, 78, 62, 0.10)';
      [
        [255, 524, 92, 16], [290, 542, 68, 12],
        [790, 526, 108, 17], [835, 546, 74, 13],
        [1155, 528, 95, 16]
      ].forEach(function (sh) {
        c.beginPath();
        c.ellipse(sh[0], sh[1], sh[2], sh[3], -0.06, 0, Math.PI * 2);
        c.fill();
      });
    });

    // Subtle concrete speckles scrolling cleanly at 1.0x
    const speckOff = wrapOffset(scrollX, 640);
    for (let tile = -speckOff; tile < 1300; tile += 640) {
      for (let i = 0; i < 30; i++) {
        const px = tile + hash01(i, 11) * 640;
        const py = pathTop + 10 + hash01(i, 13) * (pathBot - pathTop - 20);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(128, 112, 92, 0.14)' : 'rgba(255, 252, 244, 0.28)';
        ctx.beginPath();
        ctx.arc(px, py, 1.1 + (i % 3) * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Front curb edge + subtle California red-curb painted sections + road margin
    const curbGrad = ctx.createLinearGradient(0, pathBot, 0, pathBot + 16);
    curbGrad.addColorStop(0, '#e5d9c3');
    curbGrad.addColorStop(1, '#b8ab96');
    ctx.fillStyle = curbGrad;
    ctx.fillRect(0, pathBot, 1280, 16);

    const redOff = wrapOffset(scrollX, 960);
    ctx.fillStyle = 'rgba(196, 86, 74, 0.72)';
    for (let rx = -redOff; rx < 1300; rx += 960) {
      ctx.fillRect(rx, pathBot + 4, 285, 12);
    }

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, pathBot);
    ctx.lineTo(1280, pathBot);
    ctx.moveTo(0, pathBot + 16);
    ctx.lineTo(1280, pathBot + 16);
    ctx.stroke();

    const roadGrad = ctx.createLinearGradient(0, pathBot + 16, 0, 720);
    roadGrad.addColorStop(0, '#858288');
    roadGrad.addColorStop(1, '#68656c');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, pathBot + 16, 1280, 720 - (pathBot + 16));
  }

  /* -------------------------------------------------------------
   * GENTLE JUMP CUE RING + OPTIONAL PARABOLIC ARC (for young kids!)
   * Shown ahead of upcoming obstacle until player clears their first obstacle.
   * ----------------------------------------------------------- */
  function drawJumpCueGuide(ctx, obsX, rideY, t) {
    const P = window.LydiaGame.Art.Primitives;
    const pulse = 0.5 + 0.5 * Math.sin((t || 0) * 4.5);
    const cueX = obsX - 135;
    const landX = obsX + 135;

    ctx.save();
    // Soft glowing takeoff jump cue ring ahead of obstacle
    const glow = ctx.createRadialGradient(cueX, rideY + 1, 6, cueX, rideY + 1, 46);
    glow.addColorStop(0, 'rgba(255, 246, 184, ' + (0.45 + pulse * 0.2).toFixed(3) + ')');
    glow.addColorStop(0.65, 'rgba(154, 228, 178, 0.24)');
    glow.addColorStop(1, 'rgba(154, 228, 178, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(cueX, rideY + 1, 48, 13.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.strokeStyle = 'rgba(68, 152, 102, 0.78)';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.ellipse(cueX, rideY + 1, 34 + pulse * 3, 9.5 + pulse * 1, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Gentle upward chevron cue above the ring
    const chevY = rideY - 22 - pulse * 7;
    ctx.strokeStyle = 'rgba(66, 48, 38, 0.30)';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cueX - 10, chevY + 7);
    ctx.lineTo(cueX, chevY - 2);
    ctx.lineTo(cueX + 10, chevY + 7);
    ctx.stroke();
    ctx.strokeStyle = '#fff9d6';
    ctx.lineWidth = 3.0;
    ctx.stroke();

    // Soft dashed parabolic arc preview over the first obstacle
    const peakY = rideY - 134;
    const ctrlY = 2 * peakY - rideY;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(66, 48, 38, 0.18)';
    ctx.lineWidth = 6.5;
    ctx.setLineDash([9, 11]);
    ctx.beginPath();
    ctx.moveTo(cueX + 18, rideY - 12);
    ctx.quadraticCurveTo(obsX, ctrlY, landX, rideY - 10);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 251, 224, 0.88)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cueX + 18, rideY - 12);
    ctx.quadraticCurveTo(obsX, ctrlY, landX, rideY - 10);
    ctx.stroke();
    ctx.restore();

    P.drawFourPointStar(ctx, obsX, peakY - 6, 5.8 + pulse * 1.3, '#fff8c8');
    ctx.restore();
  }

  /* -------------------------------------------------------------
   * 4 CUTE, KID-FRIENDLY, LOW-PROFILE JUMPABLE OBSTACLES
   * ----------------------------------------------------------- */
  function drawObstaclePuddleDuck(ctx, x, y, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const bob = Math.sin((t || 0) * 4.2) * 1.2;

    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = 'rgba(116, 134, 148, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 62, 16.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const tracePuddle = function () {
      ctx.beginPath();
      ctx.moveTo(-55, 0);
      ctx.bezierCurveTo(-57, -11.5, -24, -15.5, 2, -13.5);
      ctx.bezierCurveTo(28, -15.5, 58, -8.5, 55, 2);
      ctx.bezierCurveTo(52, 13.5, 24, 16.5, -2, 14.5);
      ctx.bezierCurveTo(-30, 16.5, -53, 11.5, -55, 0);
      ctx.closePath();
    };

    P.drawClippedShape(ctx, tracePuddle, '#8dd4f4', '#3f6e8a', 2.0, function () {
      const pg = ctx.createLinearGradient(0, -16, 0, 17);
      pg.addColorStop(0, '#cef1ff');
      pg.addColorStop(0.5, '#86cef0');
      pg.addColorStop(1, '#5caad4');
      ctx.fillStyle = pg;
      ctx.fillRect(-62, -18, 124, 38);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.beginPath();
      ctx.ellipse(-18, -4, 21, 4.8, -0.05, 0, Math.PI * 2);
      ctx.ellipse(23, 3, 15, 3.6, 0.04, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.80)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(4, 1, 23, 6.0, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(4, -5.5 + bob);
    ctx.fillStyle = 'rgba(246, 198, 52, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 7.5, 13.5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffdf4d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(12.5, -2);
    ctx.quadraticCurveTo(16.5, -9, 13.5, -11);
    ctx.quadraticCurveTo(7.5, -8, 2, -8);
    ctx.bezierCurveTo(-10, -8, -14, -2, -13, 3);
    ctx.bezierCurveTo(-12, 8, 9, 8, 13.5, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#d99e1e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(2, 0, 5.2, 0.25, Math.PI - 0.15);
    ctx.stroke();

    ctx.fillStyle = '#ffe564';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(-7.8, -11.8, 7.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff8b3d';
    ctx.beginPath();
    ctx.ellipse(-15.6, -10.8, 4.5, 2.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-10.0, -13.0, 1.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-10.4, -13.5, 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(244, 134, 128, 0.48)';
    ctx.beginPath();
    ctx.ellipse(-7.0, -10.0, 2.2, 1.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    P.drawFourPointStar(ctx, -33, -5, 4.5, '#ffffff');
    P.drawFourPointStar(ctx, 36, -2, 3.8, '#fffce0');
    ctx.restore();
  }

  function drawObstacleMiniCone(ctx, x, y) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(x, y);

    P.drawShadowEllipse(ctx, 2, 3, 25, 6.8, 0.25);

    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.quadraticCurveTo(-18, -8, 0, -9);
      ctx.quadraticCurveTo(18, -8, 22, 0);
      ctx.quadraticCurveTo(22, 6, 0, 7);
      ctx.quadraticCurveTo(-22, 6, -22, 0);
      ctx.closePath();
    }, '#f27830', INK, 2.0, function () {
      ctx.fillStyle = '#d15a1c';
      ctx.fillRect(-24, 0, 48, 9);
    });

    const traceCone = function () {
      ctx.beginPath();
      ctx.moveTo(-14.5, 0);
      ctx.lineTo(-5.2, -39);
      ctx.quadraticCurveTo(0, -42.5, 5.2, -39);
      ctx.lineTo(14.5, 0);
      ctx.quadraticCurveTo(0, 4.2, -14.5, 0);
      ctx.closePath();
    };
    P.drawClippedShape(ctx, traceCone, '#ff8636', INK, 2.1, function () {
      ctx.fillStyle = '#e0621e';
      ctx.fillRect(2, -44, 18, 50);
      ctx.fillStyle = '#ffab5e';
      ctx.fillRect(-14, -44, 7.5, 50);
      ctx.fillStyle = '#fffaf0';
      ctx.beginPath();
      ctx.moveTo(-11.5, -14);
      ctx.quadraticCurveTo(0, -11.5, 11.5, -14);
      ctx.lineTo(9.2, -25);
      ctx.quadraticCurveTo(0, -23, -9.2, -25);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(182, 174, 168, 0.35)';
      ctx.fillRect(2, -26, 12, 15);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-11.5, -14);
      ctx.quadraticCurveTo(0, -11.5, 11.5, -14);
      ctx.moveTo(-9.2, -25);
      ctx.quadraticCurveTo(0, -23, 9.2, -25);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawObstacleTwigPinecone(ctx, x, y) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(x, y);

    P.drawShadowEllipse(ctx, 2, 3, 38, 7.5, 0.24);

    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-34, 1);
      ctx.quadraticCurveTo(-8, -7, 16, -2);
      ctx.quadraticCurveTo(28, 0, 36, -6);
    }, '#8e6241', 4.8, INK, 8.4, 'round', 'round');

    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-6, -4);
      ctx.quadraticCurveTo(4, -15, 16, -18);
    }, '#8e6241', 3.4, INK, 6.4, 'round', 'round');

    function drawLeaf(lx, ly, rot, fill, hi) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.fillStyle = fill;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(9, -10, 22, -2);
      ctx.quadraticCurveTo(11, 8, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = hi;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.lineTo(16, -1.5);
      ctx.stroke();
      ctx.restore();
    }
    drawLeaf(13, -17, -0.35, '#83b558', '#d4ef9c');
    drawLeaf(-28, -1, -2.55, '#ebae42', '#ffe69c');

    ctx.save();
    ctx.translate(-4, -9);
    ctx.rotate(0.22);
    const traceCone = function () {
      ctx.beginPath();
      ctx.ellipse(0, 0, 14.5, 11.2, 0, 0, Math.PI * 2);
    };
    P.drawClippedShape(ctx, traceCone, '#8c5735', INK, 2.0, function () {
      ctx.fillStyle = '#6a3e23';
      ctx.fillRect(-16, 1, 32, 12);
      [
        [-8, -5], [-1, -6], [6, -4],
        [-10, 1], [-3, 0], [4, 1], [10, 1],
        [-6, 6], [1, 6], [7, 5]
      ].forEach(function (sc) {
        ctx.fillStyle = '#a86c44';
        ctx.strokeStyle = '#4e2c18';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.ellipse(sc[0], sc[1], 4.6, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(244, 206, 158, 0.42)';
        ctx.beginPath();
        ctx.arc(sc[0] - 1.2, sc[1] - 1.0, 1.3, 0, Math.PI * 2);
        ctx.fill();
      });
    });
    ctx.restore();
    ctx.restore();
  }

  function drawObstacleRainbowPuddle(ctx, x, y, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const time = t || 0;

    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = 'rgba(130, 126, 166, 0.20)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 62, 16.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const tracePuddle = function () {
      ctx.beginPath();
      ctx.moveTo(-54, 0);
      ctx.bezierCurveTo(-56, -12, -22, -16, 4, -13);
      ctx.bezierCurveTo(30, -15, 56, -8, 54, 2);
      ctx.bezierCurveTo(50, 13.5, 22, 16, -4, 14);
      ctx.bezierCurveTo(-32, 16, -52, 11, -54, 0);
      ctx.closePath();
    };

    P.drawClippedShape(ctx, tracePuddle, '#9be2fa', '#55729a', 2.0, function () {
      const rg = ctx.createLinearGradient(-52, -10, 52, 10);
      rg.addColorStop(0, '#ffb8dc');
      rg.addColorStop(0.25, '#ffe794');
      rg.addColorStop(0.5, '#a8f0da');
      rg.addColorStop(0.75, '#9ed4ff');
      rg.addColorStop(1, '#d9b5ff');
      ctx.fillStyle = rg;
      ctx.fillRect(-60, -18, 120, 36);

      // Soft translucent water reflection sheen
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath();
      ctx.ellipse(-12, -4, 28, 4.8, -0.05, 0, Math.PI * 2);
      ctx.ellipse(22, 4, 18, 3.6, 0.04, 0, Math.PI * 2);
      ctx.fill();
    });

    // Cute pastel butterfly fluttering right above the rainbow puddle
    const bx = Math.sin(time * 3.4) * 8;
    const by = -20 + Math.cos(time * 5.2) * 3.5;
    const flap = 0.65 + 0.35 * Math.abs(Math.sin(time * 13));
    ctx.save();
    ctx.translate(bx, by);
    ctx.fillStyle = '#ff99cc';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.ellipse(-6.5 * flap, -3.5, 6.8 * flap, 5.2, -0.35, 0, Math.PI * 2);
    ctx.ellipse(6.5 * flap, -3.5, 6.8 * flap, 5.2, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe278';
    ctx.beginPath();
    ctx.ellipse(-4.5 * flap, 3.2, 4.6 * flap, 3.8, 0.25, 0, Math.PI * 2);
    ctx.ellipse(4.5 * flap, 3.2, 4.6 * flap, 3.8, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#47364c';
    ctx.beginPath();
    ctx.ellipse(0, 0, 1.8, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    P.drawFourPointStar(ctx, -32, -4, 4.8, '#ffffff');
    P.drawFourPointStar(ctx, 34, -3, 4.2, '#fff9c8');
    ctx.restore();
  }

  function drawObstacle(ctx, obs, rideY, t) {
    if (!obs || obs.x < -120 || obs.x > 1400) return;
    if (obs.kind === 'mini_cone') {
      drawObstacleMiniCone(ctx, obs.x, rideY);
    } else if (obs.kind === 'twig_pinecone') {
      drawObstacleTwigPinecone(ctx, obs.x, rideY);
    } else if (obs.kind === 'rainbow_puddle') {
      drawObstacleRainbowPuddle(ctx, obs.x, rideY, t);
    } else {
      drawObstaclePuddleDuck(ctx, obs.x, rideY, t);
    }
    if (obs.sparkleTimer > 0) {
      const P = window.LydiaGame.Art.Primitives;
      ctx.save();
      ctx.globalAlpha = Math.min(1, obs.sparkleTimer / 0.5);
      P.drawFourPointStar(ctx, obs.x, rideY - 28, 7.5, '#fff5a6');
      ctx.restore();
    }
  }

  /* -------------------------------------------------------------
   * HERO: LYDIA RIDING HER PINK SCOOTER — TRUE 8-LAYER 3D Z-ORDER!
   * Supports all 6 Lydia skins (classic, rainbow, rapunzel, elsa, wizard, aurora)
   * while preserving exact Rig2D.drawStorybookFace & exact 8-layer overlap!
   * ----------------------------------------------------------- */
  const SKIN_THEMES = {
    classic: {
      legFar: ['#eae0ce', '#dad0bd'], legNear: ['#f8f2e4', '#e8dec9'],
      shoeFar: '#c86f8e', shoeNear: '#e38ca8', shoeStyle: 'sneaker',
      armFar: ['#dec5e0', '#cbb0cf', '#cfb1d4'], armNear: ['#edd8ee', '#d6badb', '#e0c2e5'],
      hairColor: '#281f24', hairDeep: '#1c1519', hairGloss: '#554652', browColor: '#3b2b2f'
    },
    rainbow: {
      legFar: ['#eae0ce', '#dad0bd'], legNear: ['#f8f2e4', '#e8dec9'],
      shoeFar: '#c86f8e', shoeNear: '#e38ca8', shoeStyle: 'sneaker',
      armFar: ['#dec5e0', '#cbb0cf', '#cfb1d4'], armNear: ['#edd8ee', '#d6badb', '#e0c2e5'],
      hairColor: '#f2cf7e', hairDeep: '#e5b960', hairGloss: 'rgba(255, 255, 255, 0.52)', browColor: '#8a6552'
    },
    rapunzel: {
      legFar: ['#f2ceb4', '#e4bc9f'], legNear: ['#ffe2cb', '#f0ccb0'],
      shoeFar: '#8d3ba3', shoeNear: '#b456c9', shoeStyle: 'flat',
      armFar: ['#e2a4cc', '#ca8cb5', '#fff9fc'], armNear: ['#f5bce2', '#dfa0ca', '#fff9fc'],
      hairColor: '#f2c13a', hairDeep: '#dfa322', hairGloss: 'rgba(255, 250, 214, 0.72)', browColor: '#8a6552'
    },
    elsa: {
      legFar: ['#dceff8', '#c4dfee'], legNear: ['#ebf6fc', '#d4e9f5'],
      shoeFar: '#48a7cc', shoeNear: '#6fd0ef', shoeStyle: 'flat',
      armFar: ['#a8cde8', '#8cb6d8', '#dbf1ff'], armNear: ['#c2e3f9', '#9fc8e8', '#dbf1ff'],
      hairColor: '#f0e2b9', hairDeep: '#dfd0a2', hairGloss: 'rgba(255, 255, 255, 0.78)', browColor: '#8a6552'
    },
    aurora: {
      legFar: ['#efd6e0', '#dfbecb'], legNear: ['#fbe8f0', '#ecd0dc'],
      shoeFar: '#c23b72', shoeNear: '#e35c95', shoeStyle: 'flat',
      armFar: ['#da88ae', '#be6991', '#fbd6e7'], armNear: ['#efa1c5', '#d67fa8', '#fbd6e7'],
      hairColor: '#f5c236', hairDeep: '#d6941a', hairGloss: 'rgba(255, 253, 224, 0.78)', browColor: '#9b7130'
    },
    wizard: {
      legFar: ['#3c3e46', '#2f3138'], legNear: ['#4b4d56', '#3c3e46'],
      shoeFar: '#2b252c', shoeNear: '#352f38', shoeStyle: 'maryjane',
      armFar: ['#1f1e26', '#18171e', '#24232c'], armNear: ['#292831', '#18171e', '#32313c'],
      hairColor: '#91663c', hairDeep: '#714d2a', hairGloss: 'rgba(224, 186, 126, 0.58)', browColor: '#6b4c33'
    }
  };

  function drawLydiaOnPinkScooter(ctx, x, y, scale, t, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const o = opts || {};
    const s = scale != null ? scale : 1.0;
    const dir = o.faceDir != null && o.faceDir < 0 ? -1 : 1;
    const skin = o.skin && SKIN_THEMES[o.skin] ? o.skin : 'classic';
    const th = SKIN_THEMES[skin];
    const time = t || 0;
    const jumpY = o.jumpY || 0;
    const tilt = o.tilt || 0;
    const wheelSpin = o.wheelSpin != null ? o.wheelSpin : time * 11.5;
    const glowPulse = 0.68 + 0.32 * Math.sin(time * 5.2);
    const happyJump = jumpY > 12;

    const pelvisX = -10;
    const pelvisY = -77;
    const torsoTilt = 0.14;
    const shY = -62;
    const hairLag = -7.0 - Math.min(5, jumpY * 0.03);
    const skirtSw = -4.5 - Math.min(3.5, jumpY * 0.02);

    const stemBotX = 36.5, stemBotY = -36.5;
    const tJuncX = 27.5, tJuncY = -120.5;
    const barAng = -0.24;
    const cosB = Math.cos(barAng), sinB = Math.sin(barAng);

    const farGripLen = 21.5;
    const nearGripLen = 20.5;
    const farHandWorld = { x: tJuncX + 12.2 * cosB, y: tJuncY + 12.2 * sinB };
    const nearHandWorld = { x: tJuncX - 12.4 * cosB, y: tJuncY - 12.4 * sinB };

    function worldToTorso(wx, wy) {
      const dx = wx - pelvisX;
      const dy = wy - pelvisY;
      const c = Math.cos(-torsoTilt), sn = Math.sin(-torsoTilt);
      return { x: dx * c - dy * sn, y: dx * sn + dy * c };
    }

    const farHandTorso = worldToTorso(farHandWorld.x, farHandWorld.y);
    const nearHandTorso = worldToTorso(nearHandWorld.x, nearHandWorld.y);

    const farFoot = { x: 3.2, y: -33.0, footAngle: 0.02 };
    const nearFoot = { x: -20.5, y: -30.0, footAngle: 0.01 };
    const farHipX = pelvisX + 6;
    const nearHipX = pelvisX - 6;
    const farLegIK = Skel.solveTwoBoneIK(farHipX, pelvisY, farFoot.x, farFoot.y, 27.2, 27.2, 1);
    const nearLegIK = Skel.solveTwoBoneIK(nearHipX, pelvisY, nearFoot.x, nearFoot.y, 27.2, 27.2, 1);

    const farArmIK = Skel.solveTwoBoneIK(14, shY, farHandTorso.x, farHandTorso.y, 19.5, 19.5, -1);
    const nearArmIK = Skel.solveTwoBoneIK(-14, shY, nearHandTorso.x, nearHandTorso.y, 19.5, 19.5, -1);

    const nearWristX = nearArmIK.endX - Math.cos(nearArmIK.ang2) * 5.2;
    const nearWristY = nearArmIK.endY - Math.sin(nearArmIK.ang2) * 5.2;
    const farWristX = farArmIK.endX - Math.cos(farArmIK.ang2) * 4.8;
    const farWristY = farArmIK.endY - Math.sin(farArmIK.ang2) * 4.8;

    function drawScooterWheel(wx, wy, rx, ry, isLightUp) {
      ctx.save();
      ctx.translate(wx, wy);

      if (isLightUp) {
        const aura = ctx.createRadialGradient(0, 0, rx * 0.45, 0, 0, rx * 1.72);
        aura.addColorStop(0, 'rgba(255, 236, 130, ' + (0.46 * glowPulse).toFixed(3) + ')');
        aura.addColorStop(1, 'rgba(255, 236, 130, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, rx * 1.72, 0, Math.PI * 2);
        ctx.fill();
      }

      const tireGrad = ctx.createLinearGradient(-rx, -ry, rx, ry);
      if (isLightUp) {
        tireGrad.addColorStop(0, '#fff7c4');
        tireGrad.addColorStop(0.5, '#ffe378');
        tireGrad.addColorStop(1, '#e8b948');
      } else {
        tireGrad.addColorStop(0, '#6a636b');
        tireGrad.addColorStop(1, '#3d373f');
      }
      ctx.fillStyle = tireGrad;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.05;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isLightUp ? '#e7e1dc' : '#f2a4b8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.64, ry * 0.64, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.scale(rx / ry, 1);
      ctx.rotate(wheelSpin);
      ctx.strokeStyle = '#6c636b';
      ctx.lineWidth = 1.65;
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 2.2, Math.sin(a) * 2.2);
        ctx.lineTo(Math.cos(a) * (ry * 0.56), Math.sin(a) * (ry * 0.56));
        ctx.stroke();
      }
      ctx.fillStyle = '#a9a2aa';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = isLightUp ? 'rgba(255, 255, 255, 0.88)' : 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 1.85;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.82, ry * 0.82, 0, -Math.PI * 0.82, -Math.PI * 0.28);
      ctx.stroke();
      ctx.restore();
    }

    function drawScooterShoe(sx, sy, angle, color, isFar) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(angle || 0);
      if (th.shoeStyle === 'maryjane') {
        ctx.fillStyle = color;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.ellipse(4.5, 6.2, 12.2, 6.0, 0.03, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#534957';
        ctx.beginPath();
        ctx.ellipse(8.0, 4.4, 4.2, 1.6, 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d9c98a';
        ctx.beginPath();
        ctx.arc(1.2, 4.2, 1.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (th.shoeStyle === 'flat') {
        P.fillStrokeRounded(ctx, -8.5, 0.5, 25, 12.5, 6.0, color, INK, 1.95);
        ctx.fillStyle = isFar ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.72)';
        ctx.beginPath();
        ctx.ellipse(10.5, 5.5, 4.5, 2.2, 0.1, 0, Math.PI * 2);
        ctx.fill();
      } else {
        P.fillStrokeRounded(ctx, -9, -1, 26, 14, 6.5, color, INK, 2.0);
        ctx.fillStyle = '#fffdf8';
        ctx.beginPath();
        ctx.moveTo(-7, 9);
        ctx.lineTo(15, 9);
        ctx.quadraticCurveTo(17, 13, 12, 13);
        ctx.lineTo(-4, 13);
        ctx.quadraticCurveTo(-9, 13, -7, 9);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 253, 248, 0.85)';
        ctx.beginPath();
        ctx.ellipse(12.5, 6.5, 4.2, 3.2, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fffdf8';
        ctx.fillRect(0.5, 1.0, 5.2, 6.2);
      }
      ctx.restore();
    }

    function drawRibbedCuff(cx, cy, ang, fill) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      P.fillStrokeRounded(ctx, -3.5, -5.6, 6.2, 11.2, 2.5, fill, INK, 1.55);
      ctx.restore();
    }

    function drawBunnyPatch(cx, cy, sc) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sc, sc);
      const furMain = '#b798c4', furDark = '#9879a8', innerEar = '#f4c7d6';
      ctx.fillStyle = furMain; ctx.strokeStyle = furDark; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(-4.5, -13, 3.6, 8.8, -0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(4.8, -12, 3.5, 8.2, 0.34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = innerEar;
      ctx.beginPath(); ctx.ellipse(-4.2, -12.8, 1.8, 5.8, -0.22, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(4.6, -11.8, 1.7, 5.2, 0.34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = furMain; ctx.strokeStyle = furDark; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(0, 8.5, 7.6, 6.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f8eef9';
      ctx.beginPath(); ctx.ellipse(0.5, 9.2, 4.2, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = furMain; ctx.strokeStyle = furDark; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(0, -0.5, 8.4, 7.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f8f0f6';
      ctx.beginPath(); ctx.ellipse(0.6, 1.4, 4.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#47364c';
      ctx.beginPath(); ctx.arc(-2.6, -1.2, 1.0, 0, Math.PI * 2); ctx.arc(3.5, -1.2, 1.0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#df8da8';
      ctx.beginPath(); ctx.arc(0.6, 0.7, 1.05, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.translate(4.6, -6.4); ctx.rotate(0.28);
      ctx.fillStyle = '#7ab8df'; ctx.strokeStyle = '#528db3'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.ellipse(-3.6, 0, 3.8, 2.5, -0.25, 0, Math.PI * 2); ctx.ellipse(3.6, 0, 3.8, 2.5, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f2a7bc';
      ctx.beginPath(); ctx.arc(0, 0, 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.restore();
    }

    function traceGarmentTorso(g) {
      const topY = g.topY, botY = g.botY;
      const neckHalfW = g.neckHalfW, shHalfW = g.shHalfW, shDrop = g.shDrop;
      const midHalfW = g.midHalfW, hemHalfW = g.hemHalfW, ribY = botY - g.ribH;
      const blouseOut = g.blouseOut, hemArc = g.hemArc;
      const midY = topY + (botY - topY) * 0.54;
      ctx.beginPath();
      ctx.moveTo(-neckHalfW, topY);
      ctx.quadraticCurveTo(0, topY - 1.6, neckHalfW, topY);
      ctx.bezierCurveTo(neckHalfW + (shHalfW - neckHalfW) * 0.56, topY + shDrop * 0.24, shHalfW, topY + shDrop * 0.68, shHalfW, topY + shDrop + 5);
      ctx.bezierCurveTo(shHalfW + 1.0, midY - 6, midHalfW + blouseOut, ribY - 13, midHalfW + blouseOut * 0.5, ribY);
      ctx.quadraticCurveTo(hemHalfW + 1.2, ribY + (botY - ribY) * 0.55, hemHalfW, botY - 2.2);
      ctx.quadraticCurveTo(hemHalfW * 0.55, botY + hemArc, 0, botY + hemArc);
      ctx.quadraticCurveTo(-hemHalfW * 0.55, botY + hemArc, -hemHalfW, botY - 2.2);
      ctx.quadraticCurveTo(-hemHalfW - 1.2, ribY + (botY - ribY) * 0.55, -(midHalfW + blouseOut * 0.5), ribY);
      ctx.bezierCurveTo(-(midHalfW + blouseOut), ribY - 13, -(shHalfW + 1.0), midY - 6, -shHalfW, topY + shDrop + 5);
      ctx.bezierCurveTo(-shHalfW, topY + shDrop * 0.68, -(neckHalfW + (shHalfW - neckHalfW) * 0.56), topY + shDrop * 0.24, -neckHalfW, topY);
      ctx.closePath();
    }

    function drawSkinBackHair() {
      if (skin === 'rainbow') {
        const bands = ['#ff96c5', '#f9e45b', '#80dbd8', '#f2cf7e', '#c7a2f4', '#ff96c5'];
        const traceBH = function () {
          ctx.beginPath();
          ctx.moveTo(-25, -88);
          ctx.bezierCurveTo(-35, -70, -35 + hairLag * 0.6, -52, -28 + hairLag, -37);
          ctx.quadraticCurveTo(-18 + hairLag * 0.85, -31, -8 + hairLag * 0.55, -36);
          ctx.quadraticCurveTo(4 + hairLag * 0.35, -32, 18 + hairLag * 0.25, -39);
          ctx.quadraticCurveTo(25, -55, 21, -86);
          ctx.closePath();
        };
        P.drawClippedShape(ctx, traceBH, '#f2cf7e', INK, 2.2, function () {
          const bw = 66 / bands.length;
          for (let bi = 0; bi < bands.length; bi++) {
            ctx.fillStyle = bands[bi];
            ctx.fillRect(-38 + bi * bw, -90, bw + 1, 62);
          }
          ctx.fillStyle = 'rgba(80, 50, 95, 0.14)';
          ctx.fillRect(-38, -90, 68, 62);
        });
        return;
      }
      if (skin === 'elsa') {
        // Translucent sheer icy cape fluttering behind Lydia!
        ctx.fillStyle = 'rgba(182, 236, 255, 0.52)';
        ctx.strokeStyle = 'rgba(104, 178, 214, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-18, -70);
        ctx.bezierCurveTo(-38 + hairLag * 0.8, -42, -46 + hairLag * 1.4, -10, -40 + hairLag * 1.6, 16);
        ctx.quadraticCurveTo(-16 + hairLag, 22, 8, 12);
        ctx.lineTo(14, -68);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        return;
      }
      if (skin === 'rapunzel' || skin === 'aurora') {
        const g = ctx.createLinearGradient(-40, -88, 20, 6);
        g.addColorStop(0, '#ffe16b');
        g.addColorStop(0.5, '#f5c236');
        g.addColorStop(1, '#d6941a');
        ctx.fillStyle = g;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(-24, -88);
        ctx.bezierCurveTo(-38, -68, -40 + hairLag * 0.65, -36, -33 + hairLag * 0.9, -12);
        ctx.quadraticCurveTo(-16 + hairLag * 0.6, -2, 6 + hairLag * 0.3, -10);
        ctx.quadraticCurveTo(24, -38, 19, -86);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        return;
      }
      ctx.fillStyle = th.hairDeep;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-25, -88);
      ctx.bezierCurveTo(-34, -70, -34 + hairLag * 0.6, -54, -27 + hairLag, -40);
      ctx.quadraticCurveTo(-18 + hairLag * 0.85, -34, -8 + hairLag * 0.55, -38);
      ctx.quadraticCurveTo(4 + hairLag * 0.35, -35, 16 + hairLag * 0.25, -42);
      ctx.quadraticCurveTo(24, -56, 20, -86);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    function drawSkinSkirt() {
      const sxL = -32 + skirtSw * 0.55;
      const sxR = 32 + skirtSw * 0.55;
      const skirtBotY = (skin === 'rapunzel' || skin === 'elsa' || skin === 'aurora') ? 22 : 12.5;

      if (skin === 'wizard') {
        const tracePleats = function () {
          ctx.beginPath();
          ctx.moveTo(-19, -23);
          ctx.lineTo(19, -23);
          ctx.lineTo(27 + skirtSw * 0.5, 16);
          ctx.quadraticCurveTo(skirtSw * 0.5, 19.5, -26 + skirtSw * 0.5, 16);
          ctx.closePath();
        };
        P.drawClippedShape(ctx, tracePleats, '#7c808a', INK, 2.1, function () {
          ctx.strokeStyle = '#4e525c';
          ctx.lineWidth = 1.4;
          [-12, -4, 4, 12].forEach(function (px) {
            ctx.beginPath(); ctx.moveTo(px, -22); ctx.lineTo(px * 1.25 + skirtSw * 0.4, 18); ctx.stroke();
          });
        });
        // Open black wizard robe panels flanking the pleated skirt
        ctx.fillStyle = '#252430';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-22, -26); ctx.lineTo(-10, -26);
        ctx.lineTo(-16 + skirtSw * 0.5, 22); ctx.lineTo(-30 + skirtSw * 0.55, 20);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(22, -26); ctx.lineTo(12, -26);
        ctx.lineTo(18 + skirtSw * 0.45, 21); ctx.lineTo(30 + skirtSw * 0.5, 19);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        return;
      }

      if (skin === 'elsa') {
        const traceIce = function () {
          ctx.beginPath();
          ctx.moveTo(-18, -24);
          ctx.lineTo(18, -24);
          ctx.quadraticCurveTo(26 + skirtSw * 0.25, 0, sxR - 2, skirtBotY);
          ctx.quadraticCurveTo(skirtSw * 0.5, skirtBotY + 5, sxL + 2, skirtBotY);
          ctx.quadraticCurveTo(-25 + skirtSw * 0.25, 0, -18, -24);
          ctx.closePath();
        };
        const g = ctx.createLinearGradient(-28, -24, 30, skirtBotY);
        g.addColorStop(0, '#5ad0f2');
        g.addColorStop(0.55, '#1fa3d4');
        g.addColorStop(1, '#157fb4');
        P.drawClippedShape(ctx, traceIce, g, INK, 2.2, function () {
          ctx.fillStyle = 'rgba(220, 248, 255, 0.34)';
          ctx.fillRect(4, -24, 16, skirtBotY + 28);
          P.drawFourPointStar(ctx, 11 + skirtSw * 0.4, skirtBotY - 9, 4.8, '#ffffff');
          P.drawFourPointStar(ctx, -10 + skirtSw * 0.4, skirtBotY - 12, 3.8, '#dcf8ff');
        });
        return;
      }

      if (skin === 'aurora') {
        const traceAur = function () {
          ctx.beginPath();
          ctx.moveTo(-18, -24);
          ctx.lineTo(18, -24);
          ctx.quadraticCurveTo(28 + skirtSw * 0.3, 0, sxR, skirtBotY);
          ctx.quadraticCurveTo(skirtSw * 0.5, skirtBotY + 5.5, sxL, skirtBotY);
          ctx.quadraticCurveTo(-28 + skirtSw * 0.3, 0, -18, -24);
          ctx.closePath();
        };
        const g = ctx.createLinearGradient(-32, -24, 32, skirtBotY);
        g.addColorStop(0, '#f086b5');
        g.addColorStop(0.55, '#df6399');
        g.addColorStop(1, '#bd4278');
        P.drawClippedShape(ctx, traceAur, g, INK, 2.2, function () {
          ctx.fillStyle = '#fbd0e3';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-21, -24); ctx.lineTo(21, -24);
          ctx.quadraticCurveTo(23, -8, 19, 1);
          ctx.quadraticCurveTo(8, -8, 1, -13);
          ctx.quadraticCurveTo(-9, -7, -20, 1);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        });
        return;
      }

      if (skin === 'rapunzel') {
        const traceRap = function () {
          ctx.beginPath();
          ctx.moveTo(-18, -24);
          ctx.lineTo(18, -24);
          ctx.quadraticCurveTo(28 + skirtSw * 0.3, 0, sxR, skirtBotY);
          ctx.quadraticCurveTo(skirtSw * 0.5, skirtBotY + 5.5, sxL, skirtBotY);
          ctx.quadraticCurveTo(-28 + skirtSw * 0.3, 0, -18, -24);
          ctx.closePath();
        };
        const g = ctx.createLinearGradient(-32, -24, 32, skirtBotY);
        g.addColorStop(0, '#c67ce0');
        g.addColorStop(0.55, '#a854c6');
        g.addColorStop(1, '#8a3ba8');
        P.drawClippedShape(ctx, traceRap, g, INK, 2.2, function () {
          ctx.fillStyle = '#f6d4ff';
          ctx.fillRect(sxL - 4, skirtBotY - 3, sxR - sxL + 8, 7);
          ctx.fillStyle = 'rgba(255, 224, 122, 0.72)';
          P.drawFourPointStar(ctx, 10 + skirtSw * 0.4, skirtBotY - 10, 4.2, '#ffe582');
        });
        return;
      }

      // Classic & Rainbow signature blush-pink ruffled polka-dot skirt
      const traceSkirtPath = function () {
        ctx.beginPath();
        ctx.moveTo(-21, -22);
        ctx.lineTo(21, -22);
        ctx.lineTo(sxR, skirtBotY - 2);
        const count = 6, span = sxR - sxL;
        for (let i = count; i > 0; i--) {
          const x0 = sxL + (span * i) / count;
          const x1 = sxL + (span * (i - 1)) / count;
          ctx.quadraticCurveTo((x0 + x1) * 0.5, skirtBotY + 5.2, x1, skirtBotY - 1.5);
        }
        ctx.closePath();
      };
      P.drawClippedShape(ctx, traceSkirtPath, '#f6c3d1', INK, 2.3, function () {
        ctx.fillStyle = '#e3a2b5';
        ctx.beginPath();
        ctx.moveTo(-22, -22); ctx.lineTo(-5, -22);
        ctx.lineTo(-9 + skirtSw * 0.35, skirtBotY + 8); ctx.lineTo(sxL - 4, skirtBotY + 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 250, 252, 0.78)';
        [
          [-17, -11, 2.5], [-3, -13, 2.4], [11, -10, 2.6], [22, -14, 2.2],
          [-22, -1, 2.7], [-9, -1, 2.6], [5, 0, 2.5], [19, -1, 2.7],
          [-15, 8, 2.4], [0, 8, 2.5], [14, 7.5, 2.5], [26, 7, 2.2]
        ].forEach(function (d) {
          ctx.beginPath();
          ctx.arc(d[0] + skirtSw * (0.2 + (d[1] + 20) * 0.008), d[1], d[2], 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.strokeStyle = 'rgba(182, 112, 134, 0.36)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-11, -20); ctx.lineTo(-15 + skirtSw * 0.4, skirtBotY);
        ctx.moveTo(0, -20); ctx.lineTo(0 + skirtSw * 0.45, skirtBotY);
        ctx.moveTo(11, -20); ctx.lineTo(15 + skirtSw * 0.5, skirtBotY);
        ctx.stroke();
      });
    }

    function drawSkinTorso() {
      Rig2D.drawShoulderOutline(ctx, -14, shY, 6.8, INK, 2.0);

      if (skin === 'rapunzel') {
        const traceB = function () {
          ctx.beginPath();
          ctx.moveTo(-21, -72); ctx.lineTo(21, -72);
          ctx.quadraticCurveTo(20, -44, 18, -22);
          ctx.quadraticCurveTo(0, -17, -18, -22);
          ctx.quadraticCurveTo(-20, -44, -21, -72);
          ctx.closePath();
        };
        const g = ctx.createLinearGradient(-20, -72, 20, -20);
        g.addColorStop(0, '#c06ed8'); g.addColorStop(0.55, '#a24abf'); g.addColorStop(1, '#84319f');
        P.drawClippedShape(ctx, traceB, g, INK, 2.2, function () {
          ctx.fillStyle = '#ffe2cb';
          ctx.fillRect(-10, -74, 20, 14);
          ctx.fillStyle = '#f0b3df';
          ctx.fillRect(-6, -59, 14, 38);
          ctx.strokeStyle = '#cc4b9a'; ctx.lineWidth = 1.5;
          for (let i = 0; i < 4; i++) {
            const y0 = -54 + i * 7.8;
            ctx.beginPath(); ctx.moveTo(-5, y0); ctx.lineTo(6, y0 + 6.5); ctx.moveTo(6, y0); ctx.lineTo(-5, y0 + 6.5); ctx.stroke();
          }
        });
        return;
      }

      if (skin === 'elsa') {
        const traceB = function () {
          ctx.beginPath();
          ctx.moveTo(-21, -72); ctx.lineTo(21, -72);
          ctx.quadraticCurveTo(20, -44, 17, -22);
          ctx.quadraticCurveTo(0, -18, -17, -22);
          ctx.quadraticCurveTo(-20, -44, -21, -72);
          ctx.closePath();
        };
        P.drawClippedShape(ctx, traceB, '#d4eefc', INK, 2.2, function () {
          const g = ctx.createLinearGradient(-18, -62, 18, -20);
          g.addColorStop(0, '#4ed0f5'); g.addColorStop(0.55, '#22a6d6'); g.addColorStop(1, '#1484ba');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(-23, -55); ctx.quadraticCurveTo(-8, -66, 1.5, -56); ctx.quadraticCurveTo(10, -66, 23, -55);
          ctx.lineTo(23, -16); ctx.lineTo(-23, -16); ctx.closePath();
          ctx.fill();
          P.drawFourPointStar(ctx, 2, -45, 3.6, '#ffffff');
        });
        return;
      }

      if (skin === 'aurora') {
        const traceB = function () {
          ctx.beginPath();
          ctx.moveTo(-20, -64); ctx.quadraticCurveTo(0, -56, 20, -64);
          ctx.quadraticCurveTo(19, -42, 16, -24); ctx.lineTo(1.5, -14); ctx.lineTo(-16, -24);
          ctx.quadraticCurveTo(-19, -42, -20, -64); ctx.closePath();
        };
        ctx.fillStyle = '#ffe2cb';
        ctx.fillRect(-16, -72, 32, 16);
        const g = ctx.createLinearGradient(-18, -64, 18, -16);
        g.addColorStop(0, '#e34b80'); g.addColorStop(0.55, '#c42e64'); g.addColorStop(1, '#981d49');
        P.drawClippedShape(ctx, traceB, g, INK, 2.1, function () {
          ctx.fillStyle = 'rgba(255, 212, 228, 0.24)';
          ctx.fillRect(-4, -62, 12, 46);
        });
        // Iconic white winged V-collar
        ctx.fillStyle = '#fbf4f8'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-24, -67); ctx.quadraticCurveTo(-12, -64, 1.5, -56); ctx.quadraticCurveTo(14, -64, 24, -67);
        ctx.quadraticCurveTo(22, -57, 16, -55); ctx.quadraticCurveTo(7, -55, 1.5, -49);
        ctx.quadraticCurveTo(-6, -55, -16, -55); ctx.quadraticCurveTo(-22, -57, -24, -67);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        return;
      }

      if (skin === 'wizard') {
        P.drawClippedShape(ctx, function () {
          traceGarmentTorso({
            topY: -74, botY: -20, neckHalfW: 10.0, shHalfW: 22.0, shDrop: 8.0,
            midHalfW: 21.4, hemHalfW: 20.4, ribH: 6.5, blouseOut: 1.4, hemArc: 2.0
          });
        }, '#8e929b', INK, 2.2, function () {
          ctx.fillStyle = '#912432'; ctx.fillRect(-24, -27.5, 48, 4.2);
          ctx.fillStyle = '#e5b73b'; ctx.fillRect(-24, -23.5, 48, 2.8);
          ctx.fillStyle = '#faf8f3';
          ctx.beginPath(); ctx.moveTo(-10, -75); ctx.lineTo(13, -75); ctx.lineTo(2, -48); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#912432'; ctx.lineWidth = 3.0;
          ctx.beginPath(); ctx.moveTo(-11, -74); ctx.lineTo(2, -47); ctx.lineTo(14, -74); ctx.stroke();
          ctx.fillStyle = '#912432';
          ctx.beginPath(); ctx.moveTo(-1.8, -68); ctx.lineTo(4.6, -68); ctx.lineTo(5.4, -50); ctx.lineTo(1.5, -45); ctx.lineTo(-2.6, -50); ctx.closePath(); ctx.fill();
        });
        // Open black wizard robe lapels
        ctx.fillStyle = '#24232c'; ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
        ctx.beginPath(); ctx.moveTo(-24, -74); ctx.lineTo(-9, -73); ctx.lineTo(-12, -20); ctx.lineTo(-24, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(24, -74); ctx.lineTo(12, -73); ctx.lineTo(15, -20); ctx.lineTo(24, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
        return;
      }

      // Classic & Rainbow lavender-pink crewneck sweatshirt + bunny patch
      const sweatMain = '#edd8ee', sweatShade = '#d6badb', sweatRib = '#e0c2e5';
      P.drawClippedShape(ctx, function () {
        traceGarmentTorso({
          topY: -75, botY: -20, neckHalfW: 10.0, shHalfW: 23.0, shDrop: 8.5,
          midHalfW: 22.4, hemHalfW: 20.6, ribH: 7.5, blouseOut: 2.2, hemArc: 2.3
        });
      }, sweatMain, INK, 2.3, function () {
        ctx.fillStyle = sweatShade;
        ctx.fillRect(-26, -76, 15, 60);
        ctx.fillStyle = 'rgba(255, 248, 255, 0.42)';
        ctx.fillRect(10, -72, 14, 44);
        ctx.fillStyle = sweatRib;
        ctx.fillRect(-25, -27.5, 50, 11);
        ctx.strokeStyle = 'rgba(148, 112, 156, 0.38)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(-24, -27.5); ctx.quadraticCurveTo(0, -25.8, 24, -27.5);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(148, 112, 156, 0.25)';
        ctx.lineWidth = 1.05;
        for (let rx = -17; rx <= 17; rx += 4.5) {
          ctx.beginPath(); ctx.moveTo(rx, -26.8); ctx.lineTo(rx, -18.5); ctx.stroke();
        }
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.fillStyle = sweatRib;
        ctx.beginPath(); ctx.ellipse(2, -74.5, 12.5, 6.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });

      ctx.fillStyle = '#faf3fa'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(2, -74, 9.0, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawBunnyPatch(5.2, -46.8, 0.96);
    }

    function drawSkinHeadHairAndCrown() {
      // Back-of-head hair dome (drawn before face)
      ctx.fillStyle = th.hairColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-2, -113, 30.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-7 + hairLag * 0.22, -129.5, 22, 10.5, -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = th.hairGloss;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-4, -119, 21.5, Math.PI + 0.32, -0.55);
      ctx.stroke();

      // Side-back hair lock
      ctx.fillStyle = th.hairColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-24, -108);
      ctx.bezierCurveTo(-34, -90, -29 + hairLag * 0.55, -72, -20 + hairLag * 0.72, -56);
      ctx.quadraticCurveTo(-15 + hairLag * 0.45, -58, -14 + hairLag * 0.32, -74);
      ctx.quadraticCurveTo(-16, -94, -13, -104);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (skin === 'classic') {
        ctx.fillStyle = '#cfa0c4'; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.ellipse(-20.5, -118.5, 4.2, 2.3, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }

    function drawSkinFrontHairAndAccents() {
      // Far-cheek lock
      ctx.fillStyle = th.hairColor;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(24.0, -114);
      ctx.bezierCurveTo(30.5, -100, 29.8 + hairLag * 0.12, -85, 21.8 + hairLag * 0.18, -73);
      ctx.quadraticCurveTo(23.5 + hairLag * 0.1, -83, 23.0, -96);
      ctx.quadraticCurveTo(23.8, -106, 20.8, -112);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Top hair cap + bangs (zero forehead gap!)
      const traceTop = function () {
        ctx.beginPath();
        ctx.arc(-1.5, -114, 30.2, Math.PI - 0.13, 0.06, false);
        if (skin === 'classic' || skin === 'wizard') {
          ctx.quadraticCurveTo(28.0, -111.0, 24.5, -111.0);
          ctx.quadraticCurveTo(19.5, -110.5, 17.5, -110.8);
          ctx.quadraticCurveTo(16.6, -113.4, 15.8, -110.8);
          ctx.quadraticCurveTo(9.0, -110.2, 6.2, -110.7);
          ctx.quadraticCurveTo(5.3, -113.2, 4.5, -110.7);
          ctx.quadraticCurveTo(-2.5, -110.3, -5.8, -110.9);
          ctx.quadraticCurveTo(-6.6, -113.3, -7.4, -110.9);
          ctx.quadraticCurveTo(-17.8, -110.2, -22.2, -103.2);
          ctx.quadraticCurveTo(-28.0, -105.8, -30.6, -109.8);
        } else {
          ctx.quadraticCurveTo(26.5, -106.5, 22.0, -109.5);
          ctx.quadraticCurveTo(14.5, -119.5, 5.0, -123.5);
          ctx.quadraticCurveTo(-8.0, -119.5, -20.0, -105.5);
          ctx.quadraticCurveTo(-26.8, -105.0, -31.5, -109.6);
        }
        ctx.closePath();
      };

      P.drawClippedShape(ctx, traceTop, th.hairColor, INK, 2.0, function () {
        if (skin === 'rainbow') {
          ctx.fillStyle = '#ff9ec9';
          ctx.beginPath(); ctx.ellipse(5.5, -128, 14, 9, 0.05, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#f9e45b';
          ctx.fillRect(-16, -142, 12, 34);
          ctx.fillStyle = '#80dbd8';
          ctx.fillRect(-28, -142, 12, 34);
        }
        ctx.strokeStyle = th.hairGloss;
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-12.5, -121.0);
        ctx.quadraticCurveTo(5, -124.0, 19.5, -120.2);
        ctx.stroke();
      });

      // Skin-specific signature crown / tiara / braid accents
      if (skin === 'aurora' || skin === 'rapunzel' || skin === 'rainbow') {
        ctx.save();
        ctx.translate(2.0, -135.0);
        ctx.rotate(0.05);
        const cg = ctx.createLinearGradient(-16, -20, 16, 4);
        if (skin === 'rainbow') {
          cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.5, '#dce6f2'); cg.addColorStop(1, '#aebcd0');
        } else {
          cg.addColorStop(0, '#fff29e'); cg.addColorStop(0.5, '#fbd248'); cg.addColorStop(1, '#d89b1a');
        }
        ctx.fillStyle = cg;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-15.5, 2.5);
        ctx.lineTo(-14.0, -9.5);
        ctx.lineTo(-7.0, -5.5);
        ctx.lineTo(0, -19.5);
        ctx.lineTo(7.0, -5.5);
        ctx.lineTo(14.0, -9.5);
        ctx.lineTo(15.5, 2.5);
        ctx.quadraticCurveTo(0, 5.5, -15.5, 2.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = skin === 'rapunzel' ? '#b854e0' : '#e84a86';
        ctx.beginPath(); ctx.ellipse(0, -5.5, 2.8, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        P.drawFourPointStar(ctx, 0, -15.5, 2.8, '#fffef2');
        ctx.restore();
      } else if (skin === 'elsa') {
        // Platinum over-the-shoulder braid accent
        ctx.fillStyle = '#f0e2b9';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.65;
        for (let bi = 0; bi < 5; bi++) {
          ctx.beginPath();
          ctx.ellipse(-20 + bi * 1.4 + hairLag * 0.2, -98 + bi * 9.5, 6.2 - bi * 0.5, 5.2, 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * s, s);

    // 0. Grounded contact shadow stays on sidewalk and shrinks/softens as Lydia jumps!
    const shadowScale = Math.max(0.42, 1 - jumpY * 0.0042);
    const shadowAlpha = Math.max(0.09, 0.24 - jumpY * 0.0012);
    P.drawShadowEllipse(ctx, 1, 2.5, 62 * shadowScale, 8.8 * shadowScale, shadowAlpha);

    // Apply jump elevation + smooth scooter pitch tilt!
    ctx.translate(0, -jumpY);
    if (tilt) {
      ctx.translate(0, -24);
      ctx.rotate(tilt);
      ctx.translate(0, 24);
    }

    // Subtle cheerful breeze lines trailing behind Lydia
    if (o.showBreeze !== false) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 252, 240, 0.72)';
      ctx.lineCap = 'round';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-68, -18); ctx.quadraticCurveTo(-88, -19, -108, -17);
      ctx.moveTo(-60, -152); ctx.quadraticCurveTo(-82, -154, -100, -150);
      ctx.stroke();
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-62, -8); ctx.lineTo(-86, -8);
      ctx.stroke();
      ctx.restore();
    }

    /* ============================================================
     * LAYER 1: Lydia's FAR arm & far palm (BEHIND torso AND BEHIND scooter stem/bar!)
     * ========================================================== */
    ctx.save();
    ctx.translate(pelvisX, pelvisY);
    ctx.rotate(torsoTilt);
    Rig2D.drawJointedLimb(ctx, 14, shY, farArmIK.midX, farArmIK.midY, farWristX, farWristY, 6.8, 6.0, 5.3, th.armFar[0], th.armFar[1], INK, 2.0);
    drawRibbedCuff(farWristX, farWristY, farArmIK.ang2, th.armFar[2]);
    ctx.fillStyle = '#f2ceb4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.85;
    ctx.beginPath();
    ctx.arc(farArmIK.endX, farArmIK.endY, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    /* ============================================================
     * LAYER 2: Scooter far front wheel + rear wheel + dark lower chassis
     *          + sculpted 3/4 pink footboard deck & rear fender brake
     * ========================================================== */
    drawScooterWheel(46, -18.5, 11.8, 14.8, true);
    drawScooterWheel(-46, -12.0, 10.8, 12.0, false);

    ctx.fillStyle = '#4c434b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-37, -10.5);
    ctx.lineTo(34, -11.5);
    ctx.lineTo(41, -19.5);
    ctx.lineTo(18, -19.5);
    ctx.lineTo(-35, -15.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-54, -17.5);
      ctx.quadraticCurveTo(-50, -31.5, -34.5, -26.0);
      ctx.quadraticCurveTo(-30, -23.5, -25, -23.5);
      ctx.lineTo(25, -24.5);
      ctx.quadraticCurveTo(36, -24.5, 43, -30.5);
      ctx.quadraticCurveTo(49, -27.5, 49, -18.5);
      ctx.quadraticCurveTo(40, -16.0, 33, -13.5);
      ctx.quadraticCurveTo(12, -10.5, -31, -12.5);
      ctx.quadraticCurveTo(-42, -12.5, -49, -16.0);
      ctx.closePath();
    }, '#f9aec2', INK, 2.05, function () {
      ctx.fillStyle = '#ffd6e3';
      ctx.fillRect(-56, -32, 108, 14.5);
      const sideG = ctx.createLinearGradient(-50, -18, 46, -10);
      sideG.addColorStop(0, '#f59ab4');
      sideG.addColorStop(0.55, '#eb83a2');
      sideG.addColorStop(1, '#d86688');
      ctx.fillStyle = sideG;
      ctx.fillRect(-56, -17.5, 108, 10);
      ctx.strokeStyle = 'rgba(255, 246, 250, 0.76)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-39, -17.5);
      ctx.lineTo(35, -17.5);
      ctx.stroke();
    });

    ctx.strokeStyle = 'rgba(255, 250, 252, 0.76)';
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-49, -22.5);
    ctx.quadraticCurveTo(-44, -28.2, -37, -25.2);
    ctx.stroke();

    P.fillStrokeRounded(ctx, -31, -22.8, 30, 5.2, 2.4, '#645b63', INK, 1.25);
    ctx.fillStyle = '#ffe066';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    traceRoundedStar(ctx, 18.5, -20.0, 4.9, 2.2, 5);
    ctx.fill();
    ctx.stroke();

    /* ============================================================
     * LAYER 3: Lydia's FAR/FRONT leg & shoe + NEAR/BACK leg & shoe
     *          BOTH standing firmly ON TOP OF & IN FRONT OF the pink footboard deck!
     * ========================================================== */
    P.drawShadowEllipse(ctx, farFoot.x + 3.5, farFoot.y + 11.0, 12.5, 2.6, 0.24);
    P.drawShadowEllipse(ctx, nearFoot.x + 3.5, nearFoot.y + 11.2, 13.0, 2.8, 0.28);

    Rig2D.drawJointedLimb(ctx, farHipX, pelvisY, farLegIK.midX, farLegIK.midY, farLegIK.endX, farLegIK.endY, 7.3, 6.2, 5.5, th.legFar[0], th.legFar[1], INK, 2.05);
    drawScooterShoe(farLegIK.endX, farLegIK.endY - 2, farFoot.footAngle, th.shoeFar, true);

    Rig2D.drawJointedLimb(ctx, nearHipX, pelvisY, nearLegIK.midX, nearLegIK.midY, nearLegIK.endX, nearLegIK.endY, 7.3, 6.2, 5.5, th.legNear[0], th.legNear[1], INK, 2.05);
    drawScooterShoe(nearLegIK.endX, nearLegIK.endY - 2, nearFoot.footAngle, th.shoeNear, false);

    /* ============================================================
     * LAYER 4: Lydia's back hair, skirt/gown, torso, head, hair
     *          & consistent Rig2D.drawStorybookFace!
     * ========================================================== */
    ctx.save();
    ctx.translate(pelvisX, pelvisY);
    ctx.rotate(torsoTilt);

    drawSkinBackHair();
    drawSkinSkirt();
    drawSkinTorso();

    ctx.save();
    ctx.translate(0, -78);
    ctx.rotate(-0.09);
    ctx.translate(0, 78);

    const skinMain = '#ffe2cb';
    P.fillStrokeRounded(ctx, -6, -84, 12, 14, 4, skinMain, INK, 1.8);
    drawSkinHeadHairAndCrown();

    ctx.fillStyle = skinMain; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(-18.5, -102.5, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = skinMain; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-18, -110);
    ctx.bezierCurveTo(-18, -131, 24, -131, 27, -110);
    ctx.bezierCurveTo(30.2, -96, 23.5, -80.5, 6.5, -80.0);
    ctx.bezierCurveTo(-10.5, -80.0, -22.2, -90.5, -18, -110);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    drawSkinFrontHairAndAccents();

    const speech = o.speech || { mouthOpen: 0, phase: 0 };
    const blink = (time % 3.4) > 3.26;
    Rig2D.drawStorybookFace(ctx, {
      brows: {
        color: th.browColor, lw: 1.5,
        curves: [[-7.2, -107.4, -2.5, -108.9, 1.8, -107.5], [10.8, -107.5, 15.2, -108.9, 19.6, -107.3]]
      },
      blush: { color: 'rgba(236, 172, 154, 0.30)', ovals: [[-7.0, -93.8, 4.1, 2.4], [18.6, -93.8, 4.0, 2.4]] },
      eyes: {
        color: '#241b20', closed: blink || happyJump, closedY: -101.2, closedR: 4.3, closedLw: 2.4,
        centers: [[-2.5, -102.0, -0.05], [14.8, -102.0, 0.05]],
        rx: 3.7, ry: 2.6, lookX: 1.25, lookY: 0.25, catchlightR: 1.15
      },
      nose: { color: '#d39a82', lw: 1.5, x: 7.6, y: -98.0, r: 2.0 },
      mouth: {
        x: 6.8, y: -90.6, style: 'happy', open: speech.mouthOpen || 0, phase: speech.phase || 0, color: '#b86b64',
        opts: {
          openBaseW: 3.3, openAmpW: 1.25, openBaseH: 0.6, openAmpH: 3.2, openOffsetY: 0.25,
          openFill: '#9c4048', tongueFill: '#e28088', tongueY: 0.84, tongueW: 0.64, tongueH: 0.44, openLw: 1.45,
          closedCurve: 'quad', happyLw: 2.0, happyHalfW: 5.1, happyTopY: -0.3, happySag: 3.2
        }
      }
    });

    ctx.restore(); // end head
    ctx.restore(); // end torso Layer 4

    /* ============================================================
     * LAYER 5: Scooter vertical brushed-silver T-stem pole + pink clamp
     *          + silver T-junction + far pink handlebar grip & chunky ball end-cap
     *          (IN FRONT OF Lydia's far arm/hand and torso!)
     *          + Lydia's curled far fingers wrapping over top of far grip!
     * ========================================================== */
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(stemBotX - 3.6, stemBotY);
    ctx.lineTo(stemBotX + 3.6, stemBotY);
    ctx.lineTo(tJuncX + 3.5, tJuncY + 2);
    ctx.lineTo(tJuncX - 3.5, tJuncY + 2);
    ctx.closePath();
    const stemGrad = ctx.createLinearGradient(tJuncX - 4, -75, stemBotX + 4, -75);
    stemGrad.addColorStop(0, '#9ba7b0');
    stemGrad.addColorStop(0.36, '#f8fbfd');
    stemGrad.addColorStop(0.70, '#cbd4dc');
    stemGrad.addColorStop(1, '#7f8c96');
    ctx.fillStyle = stemGrad;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.lineJoin = 'round';
    ctx.stroke();

    const clampT = 0.44;
    const clampX = stemBotX + (tJuncX - stemBotX) * clampT;
    const clampY = stemBotY + (tJuncY - stemBotY) * clampT;
    P.fillStrokeRounded(ctx, clampX - 6.2, clampY - 3.2, 12.4, 6.4, 2.5, '#f598b2', INK, 1.6);
    ctx.fillStyle = '#e07290';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(clampX - 6.6, clampY, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(tJuncX, tJuncY);
    ctx.rotate(barAng);
    P.fillStrokeRounded(ctx, 2, -2.6, 6.2, 5.2, 1.5, '#d5dfe6', INK, 1.5);
    P.fillStrokeRounded(ctx, 5.8, -3.9, farGripLen - 4.5, 7.8, 3.5, '#f490ab', INK, 1.85);
    ctx.fillStyle = '#f9a8be';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.85;
    ctx.beginPath();
    ctx.arc(farGripLen + 1.5, 0, 5.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 242, 246, 0.75)';
    ctx.beginPath();
    ctx.ellipse(farGripLen + 0.5, -1.6, 2.2, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();

    // Curled far fingers wrapping snugly OVER the top-front of the far pink grip
    ctx.fillStyle = '#f2ceb4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.ellipse(12.2, -1.0, 5.3, 4.3, 0, -Math.PI * 0.96, Math.PI * 0.28);
    ctx.quadraticCurveTo(12.2, 3.5, 7.2, 1.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(132, 86, 68, 0.52)';
    ctx.lineWidth = 1.15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(10.2, -3.7); ctx.lineTo(10.4, 0.7);
    ctx.moveTo(13.2, -3.9); ctx.lineTo(13.4, 0.9);
    ctx.stroke();
    ctx.restore();

    P.fillStrokeRounded(ctx, tJuncX - 5.2, tJuncY - 4.2, 10.4, 8.2, 2.8, '#dde5eb', INK, 1.7);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.fillRect(tJuncX - 2.6, tJuncY - 2.5, 3.0, 4.8);
    ctx.restore();

    /* ============================================================
     * LAYER 6: Scooter front pink steering fork hood + dark neck collar
     *          + near-side front glowing light-up yellow wheel!
     * ========================================================== */
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(23.5, -17.5);
      ctx.quadraticCurveTo(26, -33.5, 37.5, -34.5);
      ctx.quadraticCurveTo(49, -33.5, 51, -20.5);
      ctx.quadraticCurveTo(44, -22.5, 37.5, -22.5);
      ctx.quadraticCurveTo(30.5, -22.5, 23.5, -17.5);
      ctx.closePath();
    }, '#f8a5bb', INK, 2.0, function () {
      const fg = ctx.createLinearGradient(23, -35, 51, -17);
      fg.addColorStop(0, '#ffd4e0');
      fg.addColorStop(0.6, '#f69eb5');
      fg.addColorStop(1, '#dd7190');
      ctx.fillStyle = fg;
      ctx.fillRect(22, -36, 31, 20);
    });

    P.fillStrokeRounded(ctx, stemBotX - 6.0, stemBotY - 2.5, 12.0, 6.2, 2.6, '#595059', INK, 1.6);
    drawScooterWheel(28.5, -15.5, 12.8, 15.5, true);

    /* ============================================================
     * LAYER 7: Scooter NEAR pink handlebar grip barrel + chunky ball end-cap
     * ========================================================== */
    ctx.save();
    ctx.translate(tJuncX, tJuncY);
    ctx.rotate(barAng);
    P.fillStrokeRounded(ctx, -8.5, -2.7, 6.2, 5.4, 1.5, '#d5dfe6', INK, 1.5);
    P.fillStrokeRounded(ctx, -nearGripLen, -4.2, nearGripLen - 4.8, 8.4, 3.6, '#f9a3ba', INK, 1.9);
    ctx.fillStyle = '#ffb8cc';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(-nearGripLen - 1.2, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    /* ============================================================
     * LAYER 8: Lydia's NEAR arm (seamless openStart shoulder!) + ribbed cuff
     *          + sculpted near hand wrapping cleanly IN FRONT OF the near grip
     *          + protruding near ball end-cap flush beside her fist!
     * ========================================================== */
    ctx.save();
    ctx.translate(pelvisX, pelvisY);
    ctx.rotate(torsoTilt);
    Rig2D.drawJointedLimb(ctx, -14, shY, nearArmIK.midX, nearArmIK.midY, nearWristX, nearWristY, 6.8, 6.0, 5.3, th.armNear[0], th.armNear[1], INK, 2.0, { openStart: true });
    drawRibbedCuff(nearWristX, nearWristY, nearArmIK.ang2, th.armNear[2]);
    ctx.restore();

    ctx.save();
    ctx.translate(nearHandWorld.x, nearHandWorld.y);
    ctx.rotate(barAng);
    ctx.fillStyle = '#ffe2cb';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.95;
    ctx.beginPath();
    ctx.ellipse(0, 0.2, 6.5, 5.7, 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(222, 174, 146, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0.4, 2.7, 4.6, 2.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe2cb';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.ellipse(4.1, -2.5, 3.1, 2.1, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(138, 92, 74, 0.45)';
    ctx.lineWidth = 1.15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2.3, -3.3); ctx.lineTo(-2.1, 1.8);
    ctx.moveTo(0.8, -3.5); ctx.lineTo(1.0, 2.0);
    ctx.stroke();
    ctx.restore();

    // Outer near chunky pink ball end-cap peeking flush beside her gripping fist
    ctx.save();
    ctx.translate(tJuncX, tJuncY);
    ctx.rotate(barAng);
    ctx.fillStyle = '#ffb8cc';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(-nearGripLen - 1.2, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 246, 250, 0.84)';
    ctx.beginPath();
    ctx.ellipse(-nearGripLen - 2.3, -1.8, 2.3, 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (o.showSparkles !== false) {
      P.drawFourPointStar(ctx, 54, -28, 4.8, '#fff7c4');
      P.drawFourPointStar(ctx, 17, -3, 3.8, '#fff7c4');
    }

    ctx.restore();
  }

  /* -------------------------------------------------------------
   * FOREGROUND PARALLAX FOLIAGE + PURE-VISUAL 4-STAR PROGRESS BAR
   * ----------------------------------------------------------- */
  function drawForegroundFoliageTile(ctx) {
    drawSpikyFlax(ctx, 34, 728, 1.28, { dark: '#36502a', mid: '#56783d', light: '#99b85b', inkWidth: 2.0 });
    drawTrimmedShrub(ctx, 134, 726, 68, 50, { dark: '#35502c', mid: '#50723e', light: '#81a658', inkWidth: 2.1 });
    drawSpikyFlax(ctx, 218, 734, 0.72, { dark: '#3a552e', mid: '#5e8243', light: '#9dbb60', inkWidth: 1.8 });
    drawTrimmedShrub(ctx, 488, 738, 54, 28, { dark: '#37522e', mid: '#537540', light: '#80a456', inkWidth: 1.9 });
    drawSpikyFlax(ctx, 796, 736, 0.64, { dark: '#3b572f', mid: '#5e8344', light: '#9dbb60', inkWidth: 1.8 });
    drawTrimmedShrub(ctx, 1142, 730, 64, 44, { dark: '#35502c', mid: '#4f713d', light: '#7fa457', inkWidth: 2.0 });
    drawSpikyFlax(ctx, 1248, 728, 1.26, { dark: '#344d28', mid: '#54763c', light: '#96b559', inkWidth: 2.0 });
  }

  function drawStarProgressHud(ctx, road, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const total = (road && road.totalTargets) || 4;
    const cleared = (road && road.clearedCount) || 0;
    const pop = (road && road.starPopTimer) || 0;

    const pillW = 248;
    const pillH = 54;
    const px = 640 - pillW / 2;
    const py = 18;

    ctx.save();
    // Soft warm drop shadow
    ctx.fillStyle = 'rgba(42, 30, 36, 0.18)';
    P.roundedRect(ctx, px, py + 4, pillW, pillH, 27);
    ctx.fill();

    // Cream storybook pill frame (pure visual — zero reading text!)
    P.fillStrokeRounded(ctx, px, py, pillW, pillH, 27, 'rgba(255, 250, 240, 0.94)', INK, 2.3);

    // Cute miniature pink scooter emblem on left of pill
    ctx.save();
    ctx.translate(px + 34, py + 37);
    ctx.fillStyle = '#ffe378';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(-9, 0, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(9, 0, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    P.fillStrokeRounded(ctx, -11, -5.5, 22, 4.2, 2, '#f8a5bb', INK, 1.4);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(8, -5); ctx.lineTo(5, -20); ctx.moveTo(0, -20); ctx.lineTo(10, -20); ctx.stroke();
    ctx.strokeStyle = '#f8a5bb'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(10, -20); ctx.stroke();
    ctx.restore();

    // 4 Golden Progress Stars
    for (let i = 0; i < total; i++) {
      const sx = px + 82 + i * 44;
      const sy = py + pillH / 2;
      const lit = i < cleared;
      const isNewest = lit && i === cleared - 1 && pop > 0;
      const sc = isNewest ? 1 + Math.sin((pop / 0.55) * Math.PI) * 0.34 : 1;

      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(sc, sc);

      if (lit) {
        const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 22);
        halo.addColorStop(0, 'rgba(255, 226, 98, 0.65)');
        halo.addColorStop(1, 'rgba(255, 226, 98, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();

        const sg = ctx.createLinearGradient(-14, -14, 14, 14);
        sg.addColorStop(0, '#fff4a8');
        sg.addColorStop(0.5, '#ffd449');
        sg.addColorStop(1, '#eb9f1e');
        ctx.fillStyle = sg;
      } else {
        ctx.fillStyle = '#efe6d5';
      }

      ctx.strokeStyle = lit ? INK : '#b8ac99';
      ctx.lineWidth = lit ? 2.1 : 1.8;
      ctx.lineJoin = 'round';
      traceRoundedStar(ctx, 0, 0, 15.5, 7.2, 5);
      ctx.fill();
      ctx.stroke();

      if (lit) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.beginPath();
        ctx.arc(-4.2, -4.6, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Tiny celebratory sparkle twinkle when all 4 stars are lit
    if (cleared >= total) {
      P.drawFourPointStar(ctx, px + pillW - 14, py + 12, 5.5 + Math.sin((t || 0) * 8) * 1.4, '#fff49c');
    }
    ctx.restore();
  }

  /* -------------------------------------------------------------
   * PUBLIC SCENE RENDERERS FOR LEVEL 6 SCOOTER ROAD
   * ----------------------------------------------------------- */
  function render(ctx, state, t) {
    const P = window.LydiaGame.Art.Primitives;
    const road = (state && state.plot && state.plot.scooterRoad) || {};
    const scrollX = road.scrollX || 0;
    const rideY = road.rideY || 596;
    const time = t || 0;

    // 1. Warm Sunny California Sky + Fluffy Clouds
    P.drawSkyAndClouds(ctx, 0, 0, 1280, 290, 'morning', time, {
      sunRadius: 42,
      sunXRatio: 0.80,
      sunYRatio: 0.25,
      cloudSpeed: 8
    });

    // Extra fluffy sunlit clouds gently drifting with parallax
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
    const cloudOff = wrapOffset(scrollX * 0.08 + time * 5, 1440);
    [
      [378, 64, 1.12, [20, 23, -8, 25, 48, 1, 18]],
      [642, 48, 0.92, [18, 21, -7, 23, 44, 1, 16]],
      [1120, 72, 1.0, [19, 22, -7, 24, 46, 1, 17]]
    ].forEach(function (c) {
      let cx = c[0] - cloudOff;
      if (cx < -140) cx += 1440;
      const cy = c[1], sc = c[2], sh = c[3];
      ctx.beginPath();
      ctx.arc(cx, cy, sh[0] * sc, 0, Math.PI * 2);
      ctx.arc(cx + sh[1] * sc, cy + sh[2] * sc, sh[3] * sc, 0, Math.PI * 2);
      ctx.arc(cx + sh[4] * sc, cy + sh[5] * sc, sh[6] * sc, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 2. Parallax Background Lush Leafy Trees (0.22x)
    drawTiled(ctx, scrollX, 0.22, TILE_W, drawBackgroundTreesTile);

    // Subtle warm sunbeams
    P.drawSunbeam(ctx, 210, 0, 355, 440, 120, '255, 244, 198', 0.11);
    P.drawSunbeam(ctx, 790, 0, 965, 440, 150, '255, 244, 198', 0.14);

    // 3. Parallax Wooden Plank Wall + Gray Concrete Base (0.65x)
    drawTiled(ctx, scrollX, 0.65, TILE_W, drawWoodenPlankFenceTile);

    // 4. Parallax Curbside Landscaping, SPEED LIMIT 5 Signs & Street Trees (0.65x)
    drawTiled(ctx, scrollX, 0.65, TILE_W, drawCurbLandscapingTile);

    // 5. Playable Sunlit Neighborhood Sidewalk & Curb (1.0x)
    drawSidewalkAndCurb(ctx, scrollX);

    // 6. Gentle glowing jump cue ahead of first upcoming obstacle until 1st clear
    const obstacles = road.obstacles || [];
    if ((road.clearedCount || 0) === 0 && !road.finishing) {
      for (let i = 0; i < obstacles.length; i++) {
        const obs = obstacles[i];
        if (!obs.cleared && !obs.bumped && obs.x > (road.heroX || 314) + 30 && obs.x < 1260) {
          drawJumpCueGuide(ctx, obs.x, rideY, time);
          break;
        }
      }
    }

    // 7. Cute Low-Profile Jumpable Obstacles (1.0x)
    for (let i = 0; i < obstacles.length; i++) {
      drawObstacle(ctx, obstacles[i], rideY, time);
    }

    P.drawDustMotes(ctx, time, 40, 1240);
  }

  function renderHero(ctx, state, t) {
    const Skel = window.LydiaGame.Skeleton;
    const road = (state && state.plot && state.plot.scooterRoad) || {};
    const time = t || 0;
    const heroX = road.heroX != null ? road.heroX : 314;
    const rideY = road.rideY != null ? road.rideY : 596;
    const jumpY = road.jumpY || 0;
    const invuln = road.bumpInvuln || 0;
    const wobble = road.bumpWobble > 0 ? Math.sin(time * 28) * 0.11 * (road.bumpWobble / 0.55) : 0;
    const speech = Skel ? Skel.getSpeakerSpeech(state, 'lydia') : { mouthOpen: 0, phase: 0 };

    ctx.save();
    if (invuln > 0) {
      ctx.globalAlpha = 0.65 + 0.35 * Math.sin(time * 26);
    }
    drawLydiaOnPinkScooter(ctx, heroX, rideY, 1.03, time, {
      faceDir: 1,
      skin: (state && state.skin) || 'classic',
      jumpY: jumpY,
      tilt: (road.tilt || 0) + wobble,
      wheelSpin: (road.scrollX || 0) * 0.085 + time * 2.5,
      speech: speech
    });
    ctx.restore();
  }

  function renderForeground(ctx, state, t) {
    const road = (state && state.plot && state.plot.scooterRoad) || {};
    const scrollX = road.scrollX || 0;

    // 1. Parallax Foreground Flax & Rounded Shrubs (1.28x)
    drawTiled(ctx, scrollX, 1.28, TILE_W, drawForegroundFoliageTile);

    // 2. Gentle Upper-Corner Dappled Tree-Bough Framing
    ctx.save();
    [
      [-12, 8, 60, '#2d4c31'], [40, -10, 46, '#3e6940'], [88, -18, 36, '#629454'],
      [1292, 12, 64, '#2d4c31'], [1240, -8, 48, '#3e6940'], [1188, -18, 38, '#629454']
    ].forEach(function (p) {
      ctx.fillStyle = p[3];
      ctx.beginPath();
      ctx.arc(p[0], p[1], p[2], 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 3. Top-Center Pure-Visual 4-Star Progress Bar (Zero Reading Text!)
    drawStarProgressHud(ctx, road, t);
  }

  window.LydiaGame.Scenes.Level6ScooterRoad = {
    render: render,
    renderHero: renderHero,
    renderForeground: renderForeground,
    drawLydiaOnPinkScooter: drawLydiaOnPinkScooter
  };
})();
