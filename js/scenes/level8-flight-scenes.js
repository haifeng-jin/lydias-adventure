(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Scenes = window.LydiaGame.Scenes || {};

  // Deterministic cabin ceiling stars for dreamy starry night phase
  const CABIN_STARS = [];
  for (let i = 0; i < 34; i++) {
    const h1 = Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1;
    const h2 = Math.abs(Math.sin(i * 269.5 + 183.3) * 28461.9173) % 1;
    CABIN_STARS.push({
      x: 70 + h1 * 1140,
      y: 22 + h2 * 82,
      r: 1.6 + (i % 3) * 1.1,
      phase: i * 1.37
    });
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

  function drawMiniBunnySticker(ctx, cx, cy, scale, ink) {
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-3.6, -9, 2.8, 6.4, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(3.6, -9, 2.8, 6.4, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff9ec4';
    ctx.beginPath();
    ctx.ellipse(-3.6, -9, 1.4, 4.0, -0.18, 0, Math.PI * 2);
    ctx.ellipse(3.6, -9, 1.4, 4.0, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffc6dd';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8.2, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(-2.8, -0.8, 1.2, 0, Math.PI * 2);
    ctx.arc(2.8, -0.8, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* =========================================================================
   * ROOM 1: TRANS-PACIFIC WIDEBODY AIRPLANE CABIN (`cabin_flight`)
   * ======================================================================= */
  function drawWindowExterior(ctx, wx, wy, rx, ry, idx, plot, t) {
    const P = window.LydiaGame.Art.Primitives;
    const INK = window.LydiaGame.Constants.INK;
    const phase = (plot && plot.flightPhase) || 'boarding';
    const takeoffU = (plot && plot.takeoffProgress) || 0;
    const x0 = wx - rx;
    const y0 = wy - ry;
    const w = rx * 2;
    const h = ry * 2;

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(wx, wy, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();

    if (phase === 'boarding') {
      // Bright summer SFO sky & sunny tarmac with airport control tower + jet bridge
      const sky = ctx.createLinearGradient(0, y0, 0, y0 + h);
      sky.addColorStop(0, '#5fb5ec');
      sky.addColorStop(0.65, '#bae4fb');
      sky.addColorStop(1, '#fff5db');
      ctx.fillStyle = sky;
      ctx.fillRect(x0, y0, w, h);

      // Summer sun & drifting clouds
      if (idx === 0) {
        ctx.fillStyle = '#ffe994';
        ctx.beginPath();
        ctx.arc(wx - 24, wy - 42, 16, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      const cx = wx - 22 + ((t * 8 + idx * 45) % 90) - 25;
      if (P && typeof P.drawCloud === 'function') {
        P.drawCloud(ctx, cx, wy - 28 + (idx % 2) * 14, 0.52);
      }

      // Sunny SFO tarmac & distant hills
      ctx.fillStyle = '#89c28a';
      ctx.beginPath();
      ctx.moveTo(x0, wy + 22);
      ctx.quadraticCurveTo(wx, wy + 8, x0 + w, wy + 20);
      ctx.lineTo(x0 + w, y0 + h);
      ctx.lineTo(x0, y0 + h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#c8cfd6';
      ctx.fillRect(x0, wy + 28, w, h);
      ctx.strokeStyle = '#f2c852';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(x0, wy + 52);
      ctx.lineTo(x0 + w, wy + 52);
      ctx.stroke();
      ctx.setLineDash([]);

      // SFO Airport control tower in middle window & jet bridge in left window
      if (idx === 1) {
        ctx.fillStyle = '#eef3f7';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.fillRect(wx - 8, wy - 20, 16, 52);
        ctx.strokeRect(wx - 8, wy - 20, 16, 52);
        ctx.fillStyle = '#4b8ec4';
        ctx.fillRect(wx - 17, wy - 34, 34, 15);
        ctx.strokeRect(wx - 17, wy - 34, 34, 15);
      } else if (idx === 0) {
        // Jet bridge connecting outside
        ctx.fillStyle = '#dfe5eb';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(x0, wy + 8);
        ctx.lineTo(wx + 24, wy + 22);
        ctx.lineTo(wx + 24, wy + 46);
        ctx.lineTo(x0, wy + 34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (idx === 2) {
        // Sleek white airplane wingtip on right
        ctx.fillStyle = '#f2f6fa';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(x0, wy + 48);
        ctx.lineTo(wx + 48, wy + 24);
        ctx.lineTo(wx + 56, wy + 12);
        ctx.lineTo(wx + 62, wy + 28);
        ctx.lineTo(x0, wy + 62);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (phase === 'takeoff') {
      // Thrilling climb above sunlit San Francisco Bay & iconic red Golden Gate Bridge!
      const sky = ctx.createLinearGradient(0, y0, 0, y0 + h);
      sky.addColorStop(0, '#3a94de');
      sky.addColorStop(0.55, '#86cdf8');
      sky.addColorStop(1, '#dcf3ff');
      ctx.fillStyle = sky;
      ctx.fillRect(x0, y0, w, h);

      // Landscape scrolls smoothly downward as plane climbs into the sky!
      const dropY = takeoffU * 105;
      ctx.save();
      ctx.translate(0, dropY);
      // Sparkling blue San Francisco Bay water
      ctx.fillStyle = '#3c90c9';
      ctx.fillRect(x0, wy + 12, w, 120);
      // Shimmering water ripples
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.lineWidth = 1.5;
      for (let r = 0; r < 5; r++) {
        ctx.beginPath();
        ctx.moveTo(x0 + 18 + r * 24, wy + 28 + (r % 2) * 14);
        ctx.lineTo(x0 + 36 + r * 24, wy + 28 + (r % 2) * 14);
        ctx.stroke();
      }
      // Marin Headlands green hills on horizon
      ctx.fillStyle = '#7db878';
      ctx.beginPath();
      ctx.moveTo(x0, wy + 14);
      ctx.quadraticCurveTo(wx - 22, wy - 12, wx + 12, wy + 8);
      ctx.quadraticCurveTo(wx + 42, wy - 6, x0 + w, wy + 14);
      ctx.closePath();
      ctx.fill();

      // Iconic Red Golden Gate Bridge spanning the Bay!
      ctx.strokeStyle = '#d64538';
      ctx.fillStyle = '#d64538';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(x0, wy + 16);
      ctx.lineTo(x0 + w, wy + 16);
      ctx.stroke();
      // Twin Art-Deco towers
      [-26, 26].forEach(function (tx) {
        ctx.fillRect(wx + tx - 3.5, wy - 24, 7, 48);
        ctx.fillRect(wx + tx - 6, wy - 12, 12, 3);
        ctx.fillRect(wx + tx - 6, wy, 12, 3);
      });
      // Suspension cables
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x0, wy + 14);
      ctx.quadraticCurveTo(wx - 48, wy + 6, wx - 26, wy - 22);
      ctx.quadraticCurveTo(wx, wy + 12, wx + 26, wy - 22);
      ctx.quadraticCurveTo(wx + 48, wy + 6, x0 + w, wy + 14);
      ctx.stroke();
      ctx.restore();

      // Fluffy clouds rushing past as we climb!
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      const rushX = wx + 85 - ((t * 55 + idx * 52) % 190);
      if (P && typeof P.drawCloud === 'function') {
        P.drawCloud(ctx, rushX, wy - 28 + idx * 8, 0.58);
      }
    } else if (phase === 'cruise') {
      // Sparkling high-altitude blue sky with drifting fluffy marshmallow clouds & magical shapes!
      const sky = ctx.createLinearGradient(0, y0, 0, y0 + h);
      sky.addColorStop(0, '#3e9ae3');
      sky.addColorStop(0.58, '#8ad2fa');
      sky.addColorStop(1, '#e4f6ff');
      ctx.fillStyle = sky;
      ctx.fillRect(x0, y0, w, h);

      // Sunbeams
      if (idx === 0) {
        ctx.fillStyle = 'rgba(255, 244, 178, 0.42)';
        ctx.beginPath();
        ctx.arc(wx - 28, wy - 44, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff09c';
        ctx.beginPath();
        ctx.arc(wx - 28, wy - 44, 14, 0, Math.PI * 2);
        ctx.fill();
      }

      // Lower cloud sea
      ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
      for (let c = 0; c < 4; c++) {
        const cx = x0 + 18 + c * 38 + Math.sin(t * 0.7 + c + idx) * 6;
        ctx.beginPath();
        ctx.arc(cx, wy + 58, 26, 0, Math.PI * 2);
        ctx.fill();
      }

      // Drifting marshmallow clouds OR post-minigame magical bunny/dino/rainbow!
      const drift = Math.sin(t * 0.8 + idx * 1.9) * 14;
      if (plot && plot.cloudsDone) {
        if (idx === 0) {
          // Cute mini bunny cloud outside window 1
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#6f9bc4';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(wx - 8 + drift, wy - 24, 5, 13, -0.15, 0, Math.PI * 2);
          ctx.ellipse(wx + 6 + drift, wy - 24, 5, 13, 0.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(wx + drift, wy - 4, 18, 15, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (idx === 1) {
          // Glowing rainbow arcing across center window!
          const cols = ['#ff7d7d', '#ffb35c', '#ffe46b', '#86e39b', '#73ccf8', '#a896ff'];
          for (let b = 0; b < cols.length; b++) {
            ctx.strokeStyle = cols[b];
            ctx.lineWidth = 4.2;
            ctx.beginPath();
            ctx.arc(wx + drift * 0.5, wy + 22, 46 - b * 4.2, Math.PI, 0, false);
            ctx.stroke();
          }
        } else {
          // Friendly mini dino cloud outside window 3
          ctx.fillStyle = '#f2fff8';
          ctx.strokeStyle = '#6fb096';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(wx - 6 + drift, wy - 10, 14, 12, 0, 0, Math.PI * 2);
          ctx.ellipse(wx + 8 + drift, wy + 4, 20, 13, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = '#ffffff';
        if (P && typeof P.drawCloud === 'function') {
          P.drawCloud(ctx, wx - 16 + drift, wy - 8, 0.65);
        }
      }
    } else if (phase === 'night') {
      // Dreamy starry night sky over the Pacific with glowing crescent moon!
      const sky = ctx.createLinearGradient(0, y0, 0, y0 + h);
      sky.addColorStop(0, '#121938');
      sky.addColorStop(0.6, '#232f60');
      sky.addColorStop(1, '#39467c');
      ctx.fillStyle = sky;
      ctx.fillRect(x0, y0, w, h);

      // Twinkling stars outside
      for (let s = 0; s < 10; s++) {
        const sx = x0 + 18 + ((s * 37 + idx * 29) % (w - 36));
        const sy = y0 + 18 + ((s * 53 + idx * 17) % (h - 46));
        const tw = 0.45 + 0.55 * Math.sin(t * 2.8 + s * 1.4 + idx);
        ctx.fillStyle = 'rgba(255, 248, 208, ' + tw.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(sx, sy, s % 3 === 0 ? 2.4 : 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Glowing crescent moon in center window
      if (idx === 1 && P && typeof P.drawCrescentMoon === 'function') {
        P.drawCrescentMoon(ctx, wx + 12, wy - 24, 20, {
          fill: '#fff3b0',
          glowColor: 'rgba(255, 240, 170, 0.35)',
          glowRadius: 36
        });
      }

      // Soft moonlit clouds below
      ctx.fillStyle = 'rgba(130, 152, 204, 0.35)';
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        ctx.arc(x0 + 26 + c * 44, wy + 60, 26, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // 'sunrise': Golden summer sunrise descending smoothly toward Beijing!
      const sky = ctx.createLinearGradient(0, y0, 0, y0 + h);
      sky.addColorStop(0, '#5a82c4');
      sky.addColorStop(0.45, '#ef9c76');
      sky.addColorStop(0.82, '#ffd88a');
      sky.addColorStop(1, '#fff2c4');
      ctx.fillStyle = sky;
      ctx.fillRect(x0, y0, w, h);

      // Rising golden sun in center window
      if (idx === 1) {
        ctx.fillStyle = 'rgba(255, 232, 138, 0.45)';
        ctx.beginPath();
        ctx.arc(wx, wy + 18, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff3b0';
        ctx.beginPath();
        ctx.arc(wx, wy + 18, 22, 0, Math.PI * 2);
        ctx.fill();
      }

      // Warm peach-gold sunrise clouds & distant Beijing horizon silhouette
      ctx.fillStyle = 'rgba(255, 236, 205, 0.85)';
      if (P && typeof P.drawCloud === 'function') {
        P.drawCloud(ctx, wx - 22 + Math.sin(t + idx) * 8, wy - 16, 0.56);
      }
      ctx.fillStyle = '#c88062';
      ctx.fillRect(x0, wy + 46, w, 46);
    }

    // Subtle glass reflection diagonal sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.moveTo(wx - 48, y0);
    ctx.lineTo(wx - 16, y0);
    ctx.lineTo(wx - 62, y0 + h);
    ctx.lineTo(wx - 94, y0 + h);
    ctx.closePath();
    ctx.fill();

    // Gently pulled-down window shade during starry night nap!
    if (phase === 'night') {
      ctx.fillStyle = '#e5dfd4';
      ctx.fillRect(x0, y0, w, h * 0.24);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x0, y0 + h * 0.24);
      ctx.lineTo(x0 + w, y0 + h * 0.24);
      ctx.stroke();
    }

    ctx.restore();

    // Sculpted cream oval window bezel
    ctx.save();
    ctx.strokeStyle = '#d3c8b8';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.ellipse(wx, wy, rx + 3, ry + 3, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(wx, wy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(59, 46, 53, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(wx, wy, rx + 8, ry + 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawRouteMapScreen(ctx, x, y, w, h, progress, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const u = Math.max(0.05, Math.min(0.98, progress || 0.1));

    ctx.save();
    // Monitor outer cream-blue bezel
    P.fillStrokeRounded(ctx, x, y, w, h, 14, '#2d4666', INK, 2.4);
    // Screen inner Pacific Ocean map
    const sx = x + 7;
    const sy = y + 7;
    const sw = w - 14;
    const sh = h - 14;
    P.fillStrokeRounded(ctx, sx, sy, sw, sh, 9, '#2a78b8', '#1b4f7a', 1.6);

    ctx.save();
    P.roundedRect(ctx, sx, sy, sw, sh, 9);
    ctx.clip();

    // Subtle ocean latitude waves
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1.2;
    for (let wy = sy + 18; wy < sy + sh; wy += 18) {
      ctx.beginPath();
      ctx.moveTo(sx, wy);
      ctx.lineTo(sx + sw, wy);
      ctx.stroke();
    }

    // Simplified warm green California (left) & China / Beijing (right) landmasses
    ctx.fillStyle = '#8fd182';
    ctx.beginPath();
    ctx.ellipse(sx + 10, sy + sh * 0.62, 22, 34, 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#97d688';
    ctx.beginPath();
    ctx.ellipse(sx + sw - 8, sy + sh * 0.56, 26, 36, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Curved dotted golden trans-Pacific flight arc from SFO -> PEK
    const p0x = sx + 22;
    const p0y = sy + sh * 0.64;
    const pcx = sx + sw * 0.50;
    const pcy = sy + 8;
    const p2x = sx + sw - 22;
    const p2y = sy + sh * 0.52;

    ctx.strokeStyle = 'rgba(255, 232, 132, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(p0x, p0y);
    ctx.quadraticCurveTo(pcx, pcy, p2x, p2y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Origin dot (SFO) & Destination golden star (Beijing PEK)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p0x, p0y, 3.8, 0, Math.PI * 2);
    ctx.fill();

    drawStarShape(ctx, p2x, p2y, 6.5, 3.2);
    ctx.fillStyle = '#ffd94a';
    ctx.strokeStyle = '#c43e36';
    ctx.lineWidth = 1.2;
    ctx.fill();
    ctx.stroke();

    // Animated little white airplane gliding along the Bezier route arc!
    const omt = 1 - u;
    const ax = omt * omt * p0x + 2 * omt * u * pcx + u * u * p2x;
    const ay = omt * omt * p0y + 2 * omt * u * pcy + u * u * p2y;
    const tx = 2 * omt * (pcx - p0x) + 2 * u * (p2x - pcx);
    const ty = 2 * omt * (pcy - p0y) + 2 * u * (p2y - pcy);
    const ang = Math.atan2(ty, tx);

    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(ang);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(-4, -7);
    ctx.lineTo(-1, 0);
    ctx.lineTo(-4, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Crisp compact SFO -> PEK badge chips at bottom corners
    ctx.fillStyle = '#fffaf0';
    ctx.font = '700 10px ' + window.LydiaGame.Constants.FONT_FAMILY;
    ctx.textAlign = 'left';
    ctx.fillText('SFO', sx + 6, sy + sh - 5);
    ctx.textAlign = 'right';
    ctx.fillText('PEK', sx + sw - 6, sy + sh - 5);

    ctx.restore(); // end clip
    ctx.restore();
  }

  function drawCabinSeatAndTray(ctx, x, y, plot, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const seatbeltDone = Boolean(plot && plot.seatbeltDone);
    const mealServed = Boolean(plot && plot.mealServed);

    ctx.save();
    // Seat ground shadow
    P.drawShadowEllipse(ctx, x + 78, y + 216, 76, 13, 0.22);

    // Cozy sky-blue widebody airplane seat backrest
    const backGrad = ctx.createLinearGradient(x, y, x + 150, y + 170);
    backGrad.addColorStop(0, '#6ba8d8');
    backGrad.addColorStop(1, '#4c84b5');
    P.fillStrokeRounded(ctx, x + 12, y, 132, 164, 24, backGrad, INK, 2.5);

    // Warm cream headrest antimacassar cloth
    P.fillStrokeRounded(ctx, x + 32, y + 10, 92, 42, 12, '#fff9ec', INK, 1.9);
    // Cute tiny blue airplane embroidery motif on headrest
    ctx.fillStyle = '#5f96c4';
    ctx.beginPath();
    ctx.moveTo(x + 88, y + 31);
    ctx.lineTo(x + 70, y + 24);
    ctx.lineTo(x + 74, y + 31);
    ctx.lineTo(x + 70, y + 38);
    ctx.closePath();
    ctx.fill();

    // Plush seat bottom cushion
    P.fillStrokeRounded(ctx, x + 4, y + 124, 148, 52, 16, '#5c96c7', INK, 2.4);
    // Seat support legs
    P.fillStrokeRounded(ctx, x + 22, y + 174, 16, 36, 4, '#566475', INK, 2.0);
    P.fillStrokeRounded(ctx, x + 118, y + 174, 16, 36, 4, '#566475', INK, 2.0);

    // Rounded cream-navy armrests
    P.fillStrokeRounded(ctx, x - 2, y + 106, 22, 62, 10, '#dce4ec', INK, 2.1);
    P.fillStrokeRounded(ctx, x + 136, y + 106, 22, 62, 10, '#dce4ec', INK, 2.1);

    // Seatbelt straps & gleaming buckle across seat cushion!
    ctx.fillStyle = '#263859';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    if (seatbeltDone) {
      P.fillStrokeRounded(ctx, x + 20, y + 116, 116, 14, 5, '#263859', INK, 1.8);
      // Fastened gleaming silver buckle centered
      P.fillStrokeRounded(ctx, x + 64, y + 111, 28, 24, 6, '#e6eef5', INK, 2.0);
      ctx.fillStyle = '#48a868';
      ctx.beginPath();
      ctx.arc(x + 78, y + 123, 4.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Unfastened straps waiting to be buckled (gently highlighted!)
      P.fillStrokeRounded(ctx, x + 18, y + 118, 42, 13, 4, '#263859', INK, 1.8);
      P.fillStrokeRounded(ctx, x + 98, y + 118, 42, 13, 4, '#263859', INK, 1.8);
      P.fillStrokeRounded(ctx, x + 52, y + 114, 18, 20, 4, '#e6eef5', INK, 1.8);
      P.fillStrokeRounded(ctx, x + 88, y + 115, 16, 18, 4, '#d8e3ed', INK, 1.8);
    }

    // Flip-down meal tray table with steaming airplane noodles/rice & apple juice!
    if (mealServed) {
      // Cream tray table extending across seat front
      P.fillStrokeRounded(ctx, x + 12, y + 92, 132, 22, 8, '#fffaf0', INK, 2.2);
      // Serving tray
      P.fillStrokeRounded(ctx, x + 22, y + 84, 112, 14, 5, '#e86f60', INK, 1.8);
      // Warm ceramic bowl of golden noodles/rice
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(x + 56, y + 82, 19, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe082';
      ctx.beginPath();
      ctx.ellipse(x + 56, y + 81, 17, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Rising cozy steam curls above bowl
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      for (let s = 0; s < 3; s++) {
        const sx = x + 48 + s * 8;
        const sway = Math.sin(t * 3.8 + s * 1.3) * 3.5;
        ctx.beginPath();
        ctx.moveTo(sx, y + 72);
        ctx.quadraticCurveTo(sx + sway, y + 63, sx - sway * 0.6, y + 54);
        ctx.stroke();
      }
      // Cup of golden apple juice with cute striped straw!
      P.fillStrokeRounded(ctx, x + 94, y + 62, 22, 25, 5, '#f7b944', INK, 1.8);
      ctx.strokeStyle = '#ff6b7a';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(x + 106, y + 62);
      ctx.lineTo(x + 114, y + 48);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawCozyPinkBlanket(ctx, x, y, t, highlight) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    // Side cozy ottoman/seat edge holding the folded pink airplane blanket
    P.drawShadowEllipse(ctx, x + 56, y + 144, 52, 10, 0.2);
    P.fillStrokeRounded(ctx, x + 8, y + 68, 98, 72, 16, '#5c96c7', INK, 2.2);

    // Soft quilted pink starry airplane blanket draped warmly!
    const pulse = highlight ? Math.sin(t * 4.2) * 2.5 : 0;
    const g = ctx.createLinearGradient(x, y + pulse, x + 108, y + 112);
    g.addColorStop(0, '#ffbfd8');
    g.addColorStop(1, '#f28bb5');
    P.fillStrokeRounded(ctx, x + 6, y + 16 + pulse, 102, 86, 20, g, INK, 2.4);

    // Folded blanket cuff stripe
    P.fillStrokeRounded(ctx, x + 10, y + 16 + pulse, 94, 22, 11, '#ffe4ef', INK, 1.8);

    // Little embroidered stars on pink blanket
    [[x + 34, y + 58 + pulse], [x + 62, y + 72 + pulse], [x + 84, y + 54 + pulse]].forEach(function (pt) {
      drawStarShape(ctx, pt[0], pt[1], 7, 3.2);
      ctx.fillStyle = '#fff3b0';
      ctx.fill();
    });

    // Cute soft moon pillow perched on blanket
    ctx.fillStyle = '#fff9e6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(x + 56, y + 8 + pulse, 28, 14, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawCabinMealCart(ctx, x, y, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    P.drawShadowEllipse(ctx, x + 68, y + 174, 68, 11, 0.24);

    // Trolley caster wheels
    [x + 24, x + 112].forEach(function (wx) {
      ctx.fillStyle = '#333b48';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(wx, y + 166, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b9c6d2';
      ctx.beginPath();
      ctx.arc(wx, y + 166, 4.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Brushed metallic silver-teal cabin trolley body
    const bodyGrad = ctx.createLinearGradient(x, y + 34, x + 136, y + 160);
    bodyGrad.addColorStop(0, '#eef4f8');
    bodyGrad.addColorStop(0.55, '#cad8e3');
    bodyGrad.addColorStop(1, '#9fb2c2');
    P.fillStrokeRounded(ctx, x + 8, y + 38, 120, 122, 12, bodyGrad, INK, 2.4);

    // Coral airline stripe band & drawer latch details
    ctx.fillStyle = '#e85d52';
    ctx.fillRect(x + 10, y + 66, 116, 12);
    ctx.fillStyle = '#293e66';
    ctx.fillRect(x + 10, y + 78, 116, 6);
    P.fillStrokeRounded(ctx, x + 22, y + 96, 92, 22, 5, '#dfe8ef', INK, 1.6);
    P.fillStrokeRounded(ctx, x + 22, y + 126, 92, 22, 5, '#dfe8ef', INK, 1.6);

    // Push handle bars on both ends
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 48);
    ctx.lineTo(x - 4, y + 40);
    ctx.moveTo(x + 128, y + 48);
    ctx.lineTo(x + 140, y + 40);
    ctx.stroke();

    // Top tray items: steaming meal cloche dome, juice pitcher & colorful cups!
    // Golden apple juice pitcher
    P.fillStrokeRounded(ctx, x + 18, y + 10, 26, 28, 7, '#f7be4d', INK, 1.9);
    // Silver warm meal dome
    ctx.fillStyle = '#fff5e4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(x + 76, y + 36, 24, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e85d52';
    ctx.beginPath();
    ctx.arc(x + 76, y + 10, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Little stacked cups on right
    P.fillStrokeRounded(ctx, x + 106, y + 18, 16, 20, 4, '#fffdf8', INK, 1.7);

    // Cozy steam wisps floating up from meal cart
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2.0;
    for (let s = 0; s < 2; s++) {
      const sx = x + 68 + s * 16;
      const sway = Math.sin(t * 3.5 + s * 1.6) * 4;
      ctx.beginPath();
      ctx.moveTo(sx, y + 6);
      ctx.quadraticCurveTo(sx + sway, y - 5, sx - sway * 0.5, y - 14);
      ctx.stroke();
    }

    ctx.restore();
  }

  function renderCabinFlight(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const P = window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art.Characters;
    const L8Chars = window.LydiaGame.Art.Level8Characters;
    const Skel = window.LydiaGame.Skeleton;
    const plot = (state && state.plot) || {};
    const time = t || 0;
    const phase = plot.flightPhase || 'boarding';

    ctx.save();

    // Gentle joyful takeoff bounce/tilt or soft cruise float!
    if (plot.takeoffAnimating) {
      const bounce = Math.sin(time * 16) * 2.4 * (1 - (plot.takeoffProgress || 0) * 0.5);
      const climbTilt = -0.016 * Math.sin(Math.min(1, plot.takeoffProgress || 0) * Math.PI);
      ctx.translate(C.WIDTH / 2, C.HEIGHT / 2 + bounce);
      ctx.rotate(climbTilt);
      ctx.translate(-C.WIDTH / 2, -C.HEIGHT / 2);
    }

    // 1. Curved Widebody Cabin Interior Wall Backdrop
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 540);
    if (phase === 'night') {
      wallGrad.addColorStop(0, '#2c3459');
      wallGrad.addColorStop(0.45, '#3b446e');
      wallGrad.addColorStop(1, '#4c527a');
    } else if (phase === 'sunrise') {
      wallGrad.addColorStop(0, '#f7e5cf');
      wallGrad.addColorStop(0.55, '#fcebd4');
      wallGrad.addColorStop(1, '#f3d8b8');
    } else {
      wallGrad.addColorStop(0, '#f6efe4');
      wallGrad.addColorStop(0.55, '#fbf6ec');
      wallGrad.addColorStop(1, '#ebe2d3');
    }
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, C.WIDTH, 540);

    // Subtle vertical fuselage panel ribs
    ctx.strokeStyle = phase === 'night' ? 'rgba(200, 212, 255, 0.08)' : 'rgba(130, 118, 105, 0.14)';
    ctx.lineWidth = 2;
    for (let px = 160; px < C.WIDTH; px += 230) {
      ctx.beginPath();
      ctx.moveTo(px, 115);
      ctx.lineTo(px, 534);
      ctx.stroke();
    }

    // 2. Curved Overhead Luggage Bins & Recessed Warm Cabin Lighting Strip
    const binGrad = ctx.createLinearGradient(0, 0, 0, 116);
    if (phase === 'night') {
      binGrad.addColorStop(0, '#242b4d');
      binGrad.addColorStop(1, '#363f69');
    } else {
      binGrad.addColorStop(0, '#eae1d3');
      binGrad.addColorStop(1, '#f7f1e6');
    }
    ctx.fillStyle = binGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(C.WIDTH, 0);
    ctx.lineTo(C.WIDTH, 112);
    ctx.quadraticCurveTo(C.WIDTH / 2, 134, 0, 112);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Overhead bin compartment dividers & rounded chrome latches
    for (let bx = 180; bx < C.WIDTH; bx += 220) {
      ctx.strokeStyle = phase === 'night' ? 'rgba(20, 24, 44, 0.65)' : 'rgba(90, 78, 70, 0.35)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(bx, 10);
      ctx.lineTo(bx, 116);
      ctx.stroke();
      P.fillStrokeRounded(ctx, bx - 122, 84, 38, 12, 5, phase === 'night' ? '#58648f' : '#d2dae2', C.INK, 1.5);
    }

    // Warm recessed cabin mood light strip along lower bin lip
    const stripCol = phase === 'night' ? 'rgba(148, 185, 255, 0.55)' : 'rgba(255, 242, 198, 0.85)';
    ctx.strokeStyle = stripCol;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(20, 115);
    ctx.quadraticCurveTo(C.WIDTH / 2, 136, C.WIDTH - 20, 115);
    ctx.stroke();

    // Twinkling dreamy ceiling starlight during Night Nap!
    if (phase === 'night') {
      for (let i = 0; i < CABIN_STARS.length; i++) {
        const st = CABIN_STARS[i];
        const tw = 0.4 + 0.6 * Math.sin(time * 2.6 + st.phase);
        ctx.fillStyle = 'rgba(255, 246, 198, ' + tw.toFixed(3) + ')';
        if (i % 4 === 0 && P && typeof P.drawFourPointStar === 'function') {
          P.drawFourPointStar(ctx, st.x, st.y, st.r * 2.1, ctx.fillStyle);
        } else {
          ctx.beginPath();
          ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 3. Three Large Oval Airplane Windows (dynamically animated per flight phase!)
    const windowXs = [285, 515, 745];
    for (let i = 0; i < windowXs.length; i++) {
      drawWindowExterior(ctx, windowXs[i], 226, 72, 82, i, plot, time);
    }

    // Right-side Cabin Galley Curtain & Illuminated Seatbelt Sign
    P.fillStrokeRounded(ctx, 972, 152, 128, 36, 10, '#293e66', C.INK, 2.0);
    // Glowing mini seatbelt indicator icon (green when fastened, amber when boarding!)
    ctx.fillStyle = plot.seatbeltDone ? '#7ae596' : '#ffd85c';
    ctx.beginPath();
    ctx.arc(1036, 170, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Warm cabin dado trim rail
    ctx.fillStyle = phase === 'night' ? '#3d4d73' : '#6b95ba';
    ctx.fillRect(0, 326, C.WIDTH, 16);
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 326);
    ctx.lineTo(C.WIDTH, 326);
    ctx.moveTo(0, 342);
    ctx.lineTo(C.WIDTH, 342);
    ctx.stroke();

    // 4. Cozy Slate-Blue Patterned Aisle Carpet Floor
    const floorGrad = ctx.createLinearGradient(0, 526, 0, C.HEIGHT);
    if (phase === 'night') {
      floorGrad.addColorStop(0, '#24304c');
      floorGrad.addColorStop(1, '#1a233a');
    } else {
      floorGrad.addColorStop(0, '#5a789c');
      floorGrad.addColorStop(0.5, '#4b688c');
      floorGrad.addColorStop(1, '#3b5575');
    }
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 526, C.WIDTH, C.HEIGHT - 526);
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 526);
    ctx.lineTo(C.WIDTH, 526);
    ctx.stroke();

    // Glowing floor aisle guide lights along carpet edge
    for (let gx = 90; gx < C.WIDTH; gx += 130) {
      ctx.fillStyle = phase === 'night' ? '#ffe88a' : 'rgba(255, 244, 194, 0.55)';
      P.roundedRect(ctx, gx, 536, 26, 5, 2.5);
      ctx.fill();
    }

    // 5. Cabin Furniture & Interactive Props (aligned to rooms.js hotspots!)
    // Background row of seats behind Mom & Dad
    P.fillStrokeRounded(ctx, 566, 366, 224, 168, 22, '#4e84b2', C.INK, 2.2);
    P.fillStrokeRounded(ctx, 586, 376, 82, 34, 10, '#fff9ec', C.INK, 1.6);
    P.fillStrokeRounded(ctx, 688, 376, 82, 34, 10, '#fff9ec', C.INK, 1.6);

    // Interactive Seatback Route Map Screen (`x: 422, y: 352, w: 144, h: 104`)
    drawRouteMapScreen(ctx, 426, 356, 136, 94, plot.routeProgress, time);

    // Cozy Pink Airplane Blanket on left side seat (`x: 108, y: 392`)
    drawCozyPinkBlanket(ctx, 114, 396, time, Boolean(plot.routeMapDone && !plot.napDone));

    // Lydia's Cozy Blue-Cream Window Seat (`x: 244, y: 348`)
    drawCabinSeatAndTray(ctx, 250, 352, plot, time);

    // 6. Cabin NPCs (Mom, Dad, Flight Attendant + Rolling Meal Cart)
    const chars = state && state.characters ? state.characters : {};
    const mom = chars.mom;
    if (mom && mom.room === 'cabin_flight' && Chars && typeof Chars.drawMom === 'function') {
      const mx = mom.x != null ? mom.x : 628;
      const mFace = mom.faceDir != null ? mom.faceDir : -1;
      const mPose = mom.pose || 'idle';
      const mSpeech = Skel ? Skel.getSpeakerSpeech(state, 'mom') : null;
      Chars.drawCharacterWithSkinMagic(ctx, state, 'mom', mx, C.WALK_Y, time, function () {
        Chars.drawMom(ctx, mx, C.WALK_Y, mFace, mPose, time, { speech: mSpeech, state: state, charId: 'mom' });
      });
    }

    const dad = chars.dad;
    if (dad && dad.room === 'cabin_flight' && Chars && typeof Chars.drawDad === 'function') {
      const dx = dad.x != null ? dad.x : 735;
      const dFace = dad.faceDir != null ? dad.faceDir : -1;
      const dPose = dad.pose || 'idle';
      const dSpeech = Skel ? Skel.getSpeakerSpeech(state, 'dad') : null;
      Chars.drawCharacterWithSkinMagic(ctx, state, 'dad', dx, C.WALK_Y, time, function () {
        Chars.drawDad(ctx, dx, C.WALK_Y, dFace, dPose, time, { speech: dSpeech, state: state, charId: 'dad' });
      });
    }

    // Rolling Cabin Meal Cart (appears smoothly after clouds minigame!)
    if (plot.mealCartReady && !plot.napDone) {
      const cartX = 804 + (plot.cartSlideOffset || 0);
      drawCabinMealCart(ctx, cartX, 412, time);
    }

    const att = chars.flightAttendant;
    if (att && att.room === 'cabin_flight' && L8Chars && typeof L8Chars.drawFlightAttendant === 'function') {
      const ax = (att.x != null ? att.x : 1002) + (plot.mealCartReady ? (plot.cartSlideOffset || 0) * 0.3 : 0);
      const aFace = att.faceDir != null ? att.faceDir : -1;
      const aPose = att.pose || 'wave';
      const aSpeech = Skel ? Skel.getSpeakerSpeech(state, 'flightAttendant') : null;
      L8Chars.drawFlightAttendant(ctx, ax, C.WALK_Y, aFace, aPose, time, {
        withSkinMagic: true,
        speech: aSpeech,
        state: state,
        charId: 'flightAttendant'
      });
    }

    // Soft sunrise golden light rays streaming across cabin during descent!
    if (phase === 'sunrise') {
      ctx.save();
      const sunWash = ctx.createLinearGradient(200, 120, 920, 620);
      sunWash.addColorStop(0, 'rgba(255, 224, 138, 0.24)');
      sunWash.addColorStop(1, 'rgba(255, 198, 128, 0.04)');
      ctx.fillStyle = sunWash;
      ctx.fillRect(0, 0, C.WIDTH, C.HEIGHT);
      ctx.restore();
    }

    ctx.restore();
  }

  /* =========================================================================
   * ROOM 2: BEIJING ARRIVAL BAGGAGE HALL (`beijing_baggage`)
   * ======================================================================= */
  function drawHallSuitcase(ctx, bag, x, y, t, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const s = scale || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);

    // Subtle ground shadow
    ctx.fillStyle = 'rgba(30, 24, 34, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 10, 28, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glowing aura around family star+bunny suitcase!
    if (bag.isTarget) {
      const pulse = 0.6 + 0.4 * Math.sin(t * 4.8);
      const halo = ctx.createRadialGradient(0, -14, 8, 0, -14, 46);
      halo.addColorStop(0, 'rgba(255, 236, 132, ' + (0.52 * pulse).toFixed(3) + ')');
      halo.addColorStop(1, 'rgba(255, 212, 72, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, -14, 46, 0, Math.PI * 2);
      ctx.fill();
    }

    // Handle
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-9, -30);
    ctx.lineTo(-9, -40);
    ctx.lineTo(9, -40);
    ctx.lineTo(9, -30);
    ctx.stroke();

    // Suitcase body
    P.fillStrokeRounded(ctx, -28, -32, 56, 40, 9, bag.body, INK, 2.2);
    ctx.fillStyle = bag.shade;
    ctx.fillRect(-25, -3, 50, 9);

    if (bag.isTarget) {
      ctx.fillStyle = '#fff4e0';
      ctx.fillRect(-26, -17, 52, 8);
      drawStarShape(ctx, -11, -13, 10.5, 4.8);
      ctx.fillStyle = '#ffd94a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.fill();
      ctx.stroke();
      drawMiniBunnySticker(ctx, 12, -11, 0.92, INK);
    } else {
      ctx.fillStyle = bag.trim || '#ffffff';
      ctx.fillRect(-26, -18, 52, 6);
    }
    ctx.restore();
  }

  function renderBeijingBaggage(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const P = window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art.Characters;
    const Skel = window.LydiaGame.Skeleton;
    const plot = (state && state.plot) || {};
    const time = t || 0;

    // 1. Bright Summer Beijing Sky Outside Sunlit Terminal Glass Curtain Wall
    if (P && typeof P.drawSkyAndClouds === 'function') {
      P.drawSkyAndClouds(ctx, 0, 0, C.WIDTH, 390, 'morning', time, { sunXRatio: 0.84, sunYRatio: 0.22, sunRadius: 36 });
    } else {
      ctx.fillStyle = '#9fd8f8';
      ctx.fillRect(0, 0, C.WIDTH, 390);
    }

    // Distant warm Beijing summer silhouette & parked gleaming airliner outside glass wall
    ctx.fillStyle = '#d9cbb8';
    ctx.fillRect(0, 326, C.WIDTH, 68);
    // Charming traditional-modern curved roof silhouette on far horizon
    ctx.fillStyle = '#c88d68';
    ctx.beginPath();
    ctx.moveTo(760, 328);
    ctx.quadraticCurveTo(860, 294, 960, 328);
    ctx.closePath();
    ctx.fill();
    // Parked white airliner nose & red-gold tail outside glass wall
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(540, 306, 128, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e04f44';
    ctx.beginPath();
    ctx.moveTo(628, 292);
    ctx.lineTo(668, 242);
    ctx.lineTo(686, 242);
    ctx.lineTo(662, 298);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Terminal Glass Curtain Wall Mullions & Sunlit Architectural Beams
    ctx.fillStyle = 'rgba(255, 250, 238, 0.22)';
    ctx.fillRect(0, 0, C.WIDTH, 395);
    ctx.strokeStyle = '#c7beae';
    ctx.lineWidth = 6;
    for (let mx = 120; mx < C.WIDTH; mx += 180) {
      ctx.beginPath();
      ctx.moveTo(mx, 0);
      ctx.lineTo(mx, 395);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 175);
    ctx.lineTo(C.WIDTH, 175);
    ctx.stroke();

    // Lower Cream-Marble Arrival Hall Wall Band
    ctx.fillStyle = '#f6ecd9';
    ctx.fillRect(0, 385, C.WIDTH, 138);
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 385);
    ctx.lineTo(C.WIDTH, 385);
    ctx.stroke();

    // 2. Welcoming Beijing Red-Gold Architectural Arch & Festive Lanterns!
    // Warm crimson pillars flanking the arrival hall
    [42, C.WIDTH - 92].forEach(function (px) {
      P.fillStrokeRounded(ctx, px, 64, 50, 458, 8, '#cf453c', C.INK, 2.4);
      ctx.fillStyle = '#f2c352';
      ctx.fillRect(px + 6, 86, 38, 12);
      ctx.fillRect(px + 6, 488, 38, 14);
    });

    // Overhead Red-Gold Welcome Arch Banner
    P.fillStrokeRounded(ctx, 210, 44, 860, 74, 24, '#d94b40', C.INK, 2.8);
    P.fillStrokeRounded(ctx, 224, 54, 832, 54, 16, '#c73a32', '#f5cb5c', 2.6);
    ctx.fillStyle = '#fff5cc';
    ctx.font = '800 32px ' + C.FONT_FAMILY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('欢迎来到北京 · BEIJING', C.WIDTH / 2, 82);

    // Festive glowing red-gold lanterns swaying gently from arch corners
    [258, 1022].forEach(function (lx, i) {
      const sway = Math.sin(time * 2.2 + i * 1.4) * 4;
      ctx.strokeStyle = '#f4c752';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(lx, 118);
      ctx.lineTo(lx + sway, 142);
      ctx.stroke();
      ctx.fillStyle = '#e84c3d';
      ctx.strokeStyle = C.INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(lx + sway, 162, 22, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      P.fillStrokeRounded(ctx, lx + sway - 10, 140, 20, 7, 3, '#f4c752', C.INK, 1.4);
      P.fillStrokeRounded(ctx, lx + sway - 10, 180, 20, 7, 3, '#f4c752', C.INK, 1.4);
      // Golden tassel
      ctx.strokeStyle = '#f4c752';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(lx + sway, 187);
      ctx.lineTo(lx + sway * 1.3, 208);
      ctx.stroke();
    });

    // 3. Polished Warm Cream-Terrazzo Arrival Hall Floor
    const floorGrad = ctx.createLinearGradient(0, 518, 0, C.HEIGHT);
    floorGrad.addColorStop(0, '#f5e8cf');
    floorGrad.addColorStop(0.5, '#ebd8b5');
    floorGrad.addColorStop(1, '#dec69b');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 518, C.WIDTH, C.HEIGHT - 518);
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 518);
    ctx.lineTo(C.WIDTH, 518);
    ctx.stroke();

    // Subtle diagonal floor tiles
    ctx.strokeStyle = 'rgba(130, 108, 82, 0.14)';
    ctx.lineWidth = 1.6;
    for (let tx = 80; tx < C.WIDTH; tx += 150) {
      ctx.beginPath();
      ctx.moveTo(tx, 518);
      ctx.lineTo(tx - 60, C.HEIGHT);
      ctx.stroke();
    }

    // 4. Large Animated Oval Baggage Claim Carousel (`x: 452..1120, y: 382..586`)
    const CX = 792;
    const CY = 508;
    const RX = 278;
    const RY = 66;

    // Carousel floor shadow & base skirt
    ctx.fillStyle = 'rgba(59, 46, 53, 0.18)';
    ctx.beginPath();
    ctx.ellipse(CX, CY + 24, RX + 44, RY + 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Brushed steel lower carousel skirt
    ctx.fillStyle = '#aebbc7';
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(CX, CY + 14, RX + 38, RY + 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dark-slate rubber conveyor belt track
    ctx.fillStyle = '#3f4754';
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(CX, CY, RX + 36, RY + 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Animated moving rubber belt slats
    const beltAngle = time * 0.34;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2.2;
    for (let s = 0; s < 26; s++) {
      const a = beltAngle + (s * Math.PI * 2) / 26;
      ctx.beginPath();
      ctx.moveTo(CX + Math.cos(a) * (RX - 36), CY + Math.sin(a) * (RY - 18));
      ctx.lineTo(CX + Math.cos(a) * (RX + 34), CY + Math.sin(a) * (RY + 18));
      ctx.stroke();
    }

    // Center brushed-steel island & Baggage Claim Signpost
    ctx.fillStyle = '#dfe7ee';
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(CX, CY - 2, RX - 42, RY - 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Signpost rising from carousel center
    P.fillStrokeRounded(ctx, CX - 6, CY - 122, 12, 114, 4, '#8d9ca8', C.INK, 2.0);
    P.fillStrokeRounded(ctx, CX - 78, CY - 156, 156, 44, 12, '#d94b40', C.INK, 2.4);
    ctx.fillStyle = '#fff7d6';
    ctx.font = '800 20px ' + C.FONT_FAMILY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🧳 8号行李转盘', CX, CY - 134);

    // Gliding colorful suitcases on carousel (painter's sorted back -> front!)
    const hallBags = [
      { id: 'target', isTarget: true, body: '#f7a08b', shade: '#e07d68', off: 0.55 },
      { id: 'mint', isTarget: false, body: '#7fd1b9', shade: '#5db39a', trim: '#eefcf7', off: 1.60 },
      { id: 'sky', isTarget: false, body: '#7ab8e8', shade: '#5694c7', trim: '#e8f5ff', off: 2.65 },
      { id: 'yellow', isTarget: false, body: '#f5d262', shade: '#dbb13c', trim: '#fff8db', off: 3.70 },
      { id: 'lavender', isTarget: false, body: '#b79ae0', shade: '#9273bf', trim: '#f5eeff', off: 4.75 },
      { id: 'teal', isTarget: false, body: '#58b4c4', shade: '#3c91a1', trim: '#e5f9fc', off: 5.80 }
    ];
    const activeBags = hallBags.filter(function (b) {
      return !(plot.baggageDone && b.isTarget);
    });
    activeBags.sort(function (a, b) {
      return Math.sin(beltAngle + a.off) - Math.sin(beltAngle + b.off);
    });
    for (let i = 0; i < activeBags.length; i++) {
      const b = activeBags[i];
      const a = beltAngle + b.off;
      const bx = CX + Math.cos(a) * RX;
      const by = CY + Math.sin(a) * RY;
      drawHallSuitcase(ctx, b, bx, by, time, 0.96);
    }

    // Once found, family's big star+bunny suitcase stands proudly beside Dad & Mom!
    if (plot.baggageDone) {
      drawHallSuitcase(ctx, hallBags[0], 455, C.WALK_Y - 10, time, 1.18);
    }

    // 5. Mom & Dad standing warmly beside the carousel
    const chars = state && state.characters ? state.characters : {};
    const mom = chars.mom;
    if (mom && mom.room === 'beijing_baggage' && Chars && typeof Chars.drawMom === 'function') {
      const mx = mom.x != null ? mom.x : 205;
      const mFace = mom.faceDir != null ? mom.faceDir : 1;
      const mPose = mom.pose || 'happy';
      const mSpeech = Skel ? Skel.getSpeakerSpeech(state, 'mom') : null;
      Chars.drawCharacterWithSkinMagic(ctx, state, 'mom', mx, C.WALK_Y, time, function () {
        Chars.drawMom(ctx, mx, C.WALK_Y, mFace, mPose, time, { speech: mSpeech, state: state, charId: 'mom' });
      });
    }

    const dad = chars.dad;
    if (dad && dad.room === 'beijing_baggage' && Chars && typeof Chars.drawDad === 'function') {
      const dx = dad.x != null ? dad.x : 385;
      const dFace = dad.faceDir != null ? dad.faceDir : 1;
      const dPose = dad.pose || 'wave';
      const dSpeech = Skel ? Skel.getSpeakerSpeech(state, 'dad') : null;
      Chars.drawCharacterWithSkinMagic(ctx, state, 'dad', dx, C.WALK_Y, time, function () {
        Chars.drawDad(ctx, dx, C.WALK_Y, dFace, dPose, time, { speech: dSpeech, state: state, charId: 'dad' });
      });
    }
  }

  /* =========================================================================
   * FOREGROUND OVERLAYS (Nap Blanket + Floating Zz + Gentle Visual Cues)
   * ======================================================================= */
  function renderForeground(ctx, state, t) {
    const P = window.LydiaGame.Art.Primitives;
    const INK = window.LydiaGame.Constants.INK;
    const plot = (state && state.plot) || {};
    const time = t || 0;
    const room = state && state.currentRoom;

    if (room === 'cabin_flight') {
      // Cozy pink blanket tucked over Lydia + floating Z z dream bubbles during Night Nap!
      if (plot.napAnimating) {
        const lx = (state.lydia && state.lydia.x) || 295;
        const ly = window.LydiaGame.Constants.WALK_Y;
        ctx.save();
        // Draped pink blanket covering Lydia snugly
        const bg = ctx.createLinearGradient(lx - 44, ly - 108, lx + 44, ly - 10);
        bg.addColorStop(0, '#ffbfd8');
        bg.addColorStop(1, '#f28bb5');
        P.fillStrokeRounded(ctx, lx - 44, ly - 108, 88, 96, 22, bg, INK, 2.4);
        P.fillStrokeRounded(ctx, lx - 42, ly - 108, 84, 18, 9, '#ffe4ef', INK, 1.8);
        drawStarShape(ctx, lx - 14, ly - 64, 8, 3.6);
        ctx.fillStyle = '#fff3b0';
        ctx.fill();
        drawStarShape(ctx, lx + 18, ly - 48, 6.5, 3.0);
        ctx.fill();

        // Floating Z z sleep letters drifting gently upward
        ctx.fillStyle = '#fff5b8';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.font = '800 26px ' + window.LydiaGame.Constants.FONT_FAMILY;
        for (let z = 0; z < 3; z++) {
          const cycle = (time * 0.75 + z * 0.33) % 1;
          const zx = lx + 24 + cycle * 42 + Math.sin(time * 3 + z) * 6;
          const zy = ly - 150 - cycle * 76;
          ctx.globalAlpha = Math.sin(cycle * Math.PI);
          ctx.strokeText(z === 0 ? 'Z' : 'z', zx, zy);
          ctx.fillText(z === 0 ? 'Z' : 'z', zx, zy);
        }
        ctx.restore();
      }

      // Gentle ambient golden sparkles guiding kids to the next fun cabin activity!
      if (P && typeof P.drawSparkles === 'function' && !plot.takeoffAnimating && !plot.napAnimating) {
        if (!plot.seatbeltDone) {
          P.drawSparkles(ctx, 326, 468, 44, time);
        } else if (!plot.cloudsDone) {
          P.drawSparkles(ctx, 515, 226, 56, time);
        } else if (plot.mealCartReady && !plot.mealDone) {
          P.drawSparkles(ctx, 870, 488, 46, time);
        } else if (!plot.routeMapDone) {
          P.drawSparkles(ctx, 494, 404, 40, time);
        } else if (!plot.napDone) {
          P.drawSparkles(ctx, 170, 466, 44, time);
        }
      }
    } else if (room === 'beijing_baggage') {
      if (P && typeof P.drawSparkles === 'function' && !plot.baggageDone) {
        P.drawSparkles(ctx, 792, 502, 62, time);
      }
    }
  }

  function render(ctx, state, t) {
    const room = state && state.currentRoom;
    if (room === 'beijing_baggage') {
      renderBeijingBaggage(ctx, state, t);
    } else {
      renderCabinFlight(ctx, state, t);
    }
  }

  window.LydiaGame.Scenes.Level8Flight = {
    render: render,
    renderForeground: renderForeground
  };
})();
