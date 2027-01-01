(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Scenes = window.LydiaGame.Scenes || {};

  // Deterministic poured-rubber floor granules (nonlinear hash so zero diagonal banding or flicker)
  const RUBBER_SPECKS = [];
  for (let i = 0; i < 420; i++) {
    const h1 = Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1;
    const h2 = Math.abs(Math.sin(i * 269.5 + 183.3) * 28461.9173) % 1;
    const h3 = Math.abs(Math.sin(i * 419.2 + 97.1) * 19283.4517) % 1;
    RUBBER_SPECKS.push({
      x: h1 * 1280,
      y: 530 + h2 * 138,
      r: 0.9 + h3 * 1.0,
      tone: i % 4
    });
  }

  /* -------------------------------------------------------------
   * HELPER: Sculpted 5-Point Star (used for toppers & scooter decal)
   * ----------------------------------------------------------- */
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

  function draw3DStarTopper(ctx, cx, cy, outerR, glowSpin, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const innerR = outerR * 0.48;
    const time = t || 0;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (glowSpin) {
      const pulse = 0.72 + Math.sin(time * 5.2) * 0.28;
      const halo = ctx.createRadialGradient(cx, cy, outerR * 0.25, cx, cy, outerR * 2.15);
      halo.addColorStop(0, 'rgba(255, 240, 140, ' + (0.65 * pulse).toFixed(3) + ')');
      halo.addColorStop(0.55, 'rgba(255, 212, 72, ' + (0.28 * pulse).toFixed(3) + ')');
      halo.addColorStop(1, 'rgba(255, 212, 72, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR * 2.15, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(cx, cy);
    if (glowSpin) {
      ctx.rotate(typeof glowSpin === 'number' ? glowSpin : time * 2.2);
    }

    // Subtle extruded 3D side depth (warm amber-gold)
    ctx.fillStyle = '#cf8c1d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    traceRoundedStar(ctx, 3.5, 2.5, outerR, innerR, 5);
    ctx.fill();
    ctx.stroke();

    // Front sunny-yellow beveled face
    const sg = ctx.createLinearGradient(-outerR, -outerR, outerR, outerR);
    sg.addColorStop(0, '#fff29c');
    sg.addColorStop(0.42, '#ffd449');
    sg.addColorStop(1, '#f0a822');
    ctx.fillStyle = sg;
    traceRoundedStar(ctx, 0, 0, outerR, innerR, 5);
    ctx.fill();
    ctx.stroke();

    // Crisp inner ridge highlight lines from center to upper tips
    ctx.strokeStyle = 'rgba(255, 252, 224, 0.72)';
    ctx.lineWidth = 1.6;
    [0, 1, 4].forEach(function (idx) {
      const a = -Math.PI / 2 + (idx * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (outerR * 0.72), Math.sin(a) * (outerR * 0.72));
      ctx.stroke();
    });
    ctx.restore();

    if (glowSpin && P && typeof P.drawSparkles === 'function') {
      P.drawSparkles(ctx, cx, cy, outerR * 1.45, time);
    }
  }

  /* -------------------------------------------------------------
   * HELPER: Cylindrical Brushed Silver Playground Post + Cap + Clamps
   * ----------------------------------------------------------- */
  function drawSilverPost(ctx, x, yTop, yBot, w, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const o = opts || {};
    const pw = w || 12;
    const x0 = x - pw / 2;

    // Ground base shadow ring
    if (o.grounded !== false) {
      P.drawShadowEllipse(ctx, x, yBot + 2, pw * 0.95, 3.8, 0.24);
    }

    // Metallic cylinder body
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, x0, yTop, pw, yBot - yTop, o.capTop === false ? 1 : pw * 0.45);
    }, '#c9d4dc', INK, 1.9, function () {
      const g = ctx.createLinearGradient(x0, 0, x0 + pw, 0);
      g.addColorStop(0, '#9ba8b2');
      g.addColorStop(0.32, '#f1f6f9');
      g.addColorStop(0.65, '#cad5dd');
      g.addColorStop(1, '#7e8c96');
      ctx.fillStyle = g;
      ctx.fillRect(x0, yTop, pw, yBot - yTop);
    });

    // Optional rounded dark-grey/silver dome cap
    if (o.capTop !== false) {
      ctx.fillStyle = '#dde6ec';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(x, yTop + 2.5, pw * 0.56, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Dark-slate mounting clamp collars
    if (o.clamps) {
      o.clamps.forEach(function (cy) {
        P.fillStrokeRounded(ctx, x0 - 2.5, cy - 3.5, pw + 5, 7, 2.5, '#31414b', INK, 1.4);
      });
    }
  }

  /* -------------------------------------------------------------
   * HELPER: Interlocking Mechanical Gear Wheel
   * ----------------------------------------------------------- */
  function drawToothedGear(ctx, cx, cy, outerR, innerR, teeth, angle, fill) {
    const INK = window.LydiaGame.Constants.INK;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    const step = (Math.PI * 2) / teeth;
    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.22;
      const a2 = a0 + step * 0.34;
      const a3 = a0 + step * 0.66;
      const a4 = a0 + step * 0.78;
      const p0x = Math.cos(a0) * innerR, p0y = Math.sin(a0) * innerR;
      const p1x = Math.cos(a1) * innerR, p1y = Math.sin(a1) * innerR;
      const p2x = Math.cos(a2) * outerR, p2y = Math.sin(a2) * outerR;
      const p3x = Math.cos(a3) * outerR, p3y = Math.sin(a3) * outerR;
      const p4x = Math.cos(a4) * innerR, p4y = Math.sin(a4) * innerR;
      if (i === 0) ctx.moveTo(p0x, p0y);
      else ctx.lineTo(p0x, p0y);
      ctx.lineTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
    }
    ctx.closePath();

    const gg = ctx.createRadialGradient(-outerR * 0.25, -outerR * 0.25, 2, 0, 0, outerR);
    gg.addColorStop(0, '#ffe882');
    gg.addColorStop(0.65, fill || '#f4be2d');
    gg.addColorStop(1, '#cf9318');
    ctx.fillStyle = gg;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Inner recessed teal-grey wheel spokes so rotation reads super clearly!
    const holeRingR = innerR * 0.66;
    const hubR = innerR * 0.34;
    ctx.fillStyle = '#185463';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    const spokes = teeth >= 11 ? 5 : 4;
    for (let s = 0; s < spokes; s++) {
      const sa0 = (s * Math.PI * 2) / spokes + 0.18;
      const sa1 = ((s + 1) * Math.PI * 2) / spokes - 0.18;
      ctx.beginPath();
      ctx.arc(0, 0, holeRingR, sa0, sa1, false);
      ctx.arc(0, 0, hubR + 2, sa1, sa0, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Center axle bolt cap
    ctx.fillStyle = '#53626c';
    ctx.beginPath();
    ctx.arc(0, 0, hubR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d3dee6';
    ctx.beginPath();
    ctx.arc(-hubR * 0.28, -hubR * 0.28, hubR * 0.32, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /* -------------------------------------------------------------
   * HELPER: California Redwood & Sunlit Park Trees
   * ----------------------------------------------------------- */
  function drawRedwoodTree(ctx, x, baseY, height, width, opts) {
    const P = window.LydiaGame.Art.Primitives;
    const o = opts || {};
    const dark = o.dark || '#3f6e49';
    const mid = o.mid || '#568d58';
    const hi = o.hi || '#82ba6d';
    const softInk = o.outline || 'rgba(42, 58, 44, 0.56)';
    const trunkW = width * 0.14;
    const seed = o.seed || 0;

    ctx.save();
    ctx.translate(x, baseY);

    // Tall warm reddish-brown California redwood trunk
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-trunkW * 0.72, 0);
      ctx.lineTo(-trunkW * 0.38, -height * 0.72);
      ctx.lineTo(trunkW * 0.38, -height * 0.72);
      ctx.lineTo(trunkW * 0.78, 0);
      ctx.closePath();
    }, '#8e5d43', softInk, 1.6, function () {
      ctx.fillStyle = '#6f4530';
      ctx.fillRect(0, -height * 0.72, trunkW, height * 0.74);
      ctx.strokeStyle = 'rgba(255, 224, 192, 0.24)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-trunkW * 0.24, -height * 0.6);
      ctx.lineTo(-trunkW * 0.38, -4);
      ctx.stroke();
    });

    // Organic feathered California redwood boughs (soft scalloped clusters, never rigid cones)
    const tiers = o.tiers || 6;
    for (let i = 0; i < tiers; i++) {
      const u = i / Math.max(1, tiers - 1);
      const asym = Math.sin(seed + i * 2.1) * width * 0.04;
      const ty = -height * (0.28 + u * 0.65);
      const tw = width * (0.56 - u * 0.33) * (0.94 + 0.12 * Math.cos(seed + i * 1.7));
      const th = height * (0.17 - u * 0.035);

      const traceTier = function () {
        ctx.beginPath();
        ctx.moveTo(asym * 0.4, ty - th * 1.05);
        ctx.bezierCurveTo(tw * 0.36, ty - th * 0.78, tw * 0.74, ty - th * 0.34, tw + asym, ty + th * 0.14);
        ctx.quadraticCurveTo(tw * 0.72, ty + th * 0.42, tw * 0.44, ty + th * 0.22);
        ctx.quadraticCurveTo(tw * 0.22, ty + th * 0.48, 0, ty + th * 0.28);
        ctx.quadraticCurveTo(-tw * 0.22, ty + th * 0.48, -tw * 0.44, ty + th * 0.22);
        ctx.quadraticCurveTo(-tw * 0.72, ty + th * 0.42, -tw + asym, ty + th * 0.14);
        ctx.bezierCurveTo(-tw * 0.74, ty - th * 0.34, -tw * 0.36, ty - th * 0.78, asym * 0.4, ty - th * 1.05);
        ctx.closePath();
      };

      P.drawClippedShape(ctx, traceTier, mid, softInk, 1.5, function () {
        ctx.fillStyle = dark;
        ctx.fillRect(-tw - 14, ty - th * 0.04, tw * 2 + 28, th * 0.76);
        // Warm dappled sunlit foliage highlights on upper-left boughs
        ctx.fillStyle = hi;
        ctx.beginPath();
        ctx.ellipse(-tw * 0.34, ty - th * 0.26, tw * 0.42, th * 0.36, -0.28, 0, Math.PI * 2);
        ctx.ellipse(tw * 0.16, ty - th * 0.42, tw * 0.26, th * 0.26, 0.18, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
  }

  function drawSunlitParkTree(ctx, x, baseY, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);

    // Tapered trunk
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.quadraticCurveTo(-10, -44, -9, -86);
      ctx.lineTo(9, -86);
      ctx.quadraticCurveTo(10, -44, 15, 0);
      ctx.closePath();
    }, '#8a6246', INK, 2.0, function () {
      ctx.fillStyle = '#6f4c34';
      ctx.fillRect(2, -88, 16, 90);
    });

    const puffs = [
      [-48, -110, 36], [46, -108, 38], [-32, -146, 38],
      [34, -144, 36], [0, -162, 42], [0, -118, 40]
    ];
    P.drawCircleCluster(ctx, puffs, INK, 2.4);
    P.drawCircleCluster(ctx, puffs, '#4b8653', 0);
    P.drawCircleCluster(ctx, [
      [-38, -120, 28], [36, -118, 28], [-24, -150, 30], [26, -148, 28], [0, -166, 34]
    ], '#6eab61', 0);
    P.drawCircleCluster(ctx, [
      [-26, -158, 20], [16, -162, 18], [-42, -126, 15]
    ], '#99ce6e', 0);
    ctx.restore();
  }

  /* -------------------------------------------------------------
   * PUBLIC PROP: Lydia's Cute 3-Wheel Pink Kick Scooter
   * Grounded at (x, y); faces right when faceDir >= 0, left when < 0.
   * ----------------------------------------------------------- */
  function drawPinkScooter(ctx, x, y, faceDir, t, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const o = opts || {};
    const dir = faceDir == null ? 1 : (faceDir < 0 ? -1 : 1);
    const s = o.scale != null ? o.scale : 1;
    const time = t || 0;
    const wheelSpin = o.wheelSpin != null ? o.wheelSpin : (o.rolling ? time * 9.5 : 0);
    const lean = o.lean || 0;
    const glowPulse = 0.65 + 0.35 * Math.sin(time * 5.2);
    const litUp = Boolean(o.sparkle || o.rolling || Math.abs(wheelSpin) > 0.01);

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * s, s);
    if (lean) ctx.rotate(lean);

    // 1. Soft grounded contact shadow
    if (o.showShadow !== false) {
      P.drawShadowEllipse(ctx, -2, 1.5, 48, 7.5, 0.22);
    }

    // Helper: 3/4 glowing light-up front wheel (or rear wheel)
    function drawScooterWheel(wx, wy, rx, ry, isLightUp) {
      ctx.save();
      ctx.translate(wx, wy);

      // Optional warm pastel-yellow LED rim aura when spinning or sparkling
      if (isLightUp && litUp) {
        const aura = ctx.createRadialGradient(0, 0, rx * 0.45, 0, 0, rx * 1.65);
        aura.addColorStop(0, 'rgba(255, 236, 130, ' + (0.42 * glowPulse).toFixed(3) + ')');
        aura.addColorStop(1, 'rgba(255, 236, 130, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, rx * 1.65, 0, Math.PI * 2);
        ctx.fill();
      }

      // Outer tire (glowing translucent pastel-yellow PU on front wheels, charcoal on rear)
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
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner hub rim
      ctx.fillStyle = isLightUp ? '#e7e1dc' : '#f2a4b8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.64, ry * 0.64, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rotating spokes clipped inside wheel hub (elliptical foreshortening for 3/4 view)
      ctx.save();
      ctx.scale(rx / ry, 1);
      ctx.rotate(wheelSpin);
      ctx.strokeStyle = '#6c636b';
      ctx.lineWidth = 1.6;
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
      ctx.arc(0, 0, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Glossy top-left tire highlight arc
      ctx.strokeStyle = isLightUp ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 0.82, ry * 0.82, 0, -Math.PI * 0.82, -Math.PI * 0.28);
      ctx.stroke();

      ctx.restore();
    }

    // 2. Far-side front wheel (3/4 depth behind front bumper fork)
    drawScooterWheel(35, -16, 10.5, 13, true);

    // 3. Rear wheel (tucked under rear pink fender brake, bottom flush at y = 0)
    drawScooterWheel(-37, -10.5, 9.5, 10.5, false);

    // Dark-charcoal lower chassis rail beneath deck
    ctx.fillStyle = '#4c434b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-29, -9);
    ctx.lineTo(24, -10);
    ctx.lineTo(31, -17);
    ctx.lineTo(14, -17);
    ctx.lineTo(-27, -13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. Sculpted pastel/rose-pink low footboard deck + curved rear fender brake
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-43, -15);
      // Curved rear fender brake arching over back wheel
      ctx.quadraticCurveTo(-40, -27, -27, -22);
      ctx.quadraticCurveTo(-23, -18, -19, -18);
      // Flat walkable top edge of footboard
      ctx.lineTo(16, -20);
      // Sweeping front nose joining steering column
      ctx.quadraticCurveTo(26, -20, 32, -26);
      ctx.quadraticCurveTo(38, -24, 38, -16);
      ctx.quadraticCurveTo(30, -14, 24, -12);
      // Contoured lower pink side edge
      ctx.quadraticCurveTo(8, -9, -24, -11);
      ctx.quadraticCurveTo(-33, -11, -39, -14);
      ctx.closePath();
    }, '#f8a8bc', INK, 2.0, function () {
      const dg = ctx.createLinearGradient(-42, -26, 36, -9);
      dg.addColorStop(0, '#ffd0dc');
      dg.addColorStop(0.48, '#f8a4ba');
      dg.addColorStop(1, '#e17594');
      ctx.fillStyle = dg;
      ctx.fillRect(-45, -28, 86, 22);
      // Soft lower bevel shadow along side skirt
      ctx.fillStyle = 'rgba(148, 52, 82, 0.22)';
      ctx.fillRect(-38, -14, 72, 6);
    });

    // Rear fender top gloss highlight
    ctx.strokeStyle = 'rgba(255, 248, 250, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-39, -19);
    ctx.quadraticCurveTo(-35, -24, -29, -21);
    ctx.stroke();

    // Charcoal anti-slip grip pad on deck
    P.fillStrokeRounded(ctx, -24, -18.5, 22, 5.2, 2.5, '#645b63', INK, 1.2);
    // Cute tiny golden star decal clearly visible in front of grip pad!
    ctx.fillStyle = '#ffe066';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    traceRoundedStar(ctx, 4.5, -15.6, 4.8, 2.2, 5);
    ctx.fill();
    ctx.stroke();

    // 5. Sculpted front pink steering fork hood (Micro Kickboard Y-arch)
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(15, -15);
      ctx.quadraticCurveTo(17, -28, 27, -29);
      ctx.quadraticCurveTo(37, -28, 39, -17);
      ctx.quadraticCurveTo(33, -19, 27, -19);
      ctx.quadraticCurveTo(21, -19, 15, -15);
      ctx.closePath();
    }, '#f8a5bb', INK, 1.9, function () {
      const fg = ctx.createLinearGradient(15, -29, 39, -15);
      fg.addColorStop(0, '#ffd4e0');
      fg.addColorStop(0.6, '#f69eb5');
      fg.addColorStop(1, '#dd7190');
      ctx.fillStyle = fg;
      ctx.fillRect(14, -30, 27, 17);
    });

    // Dark rubber steering neck collar at deck base
    P.fillStrokeRounded(ctx, 21.5, -32.5, 11, 5.5, 2.5, '#595059', INK, 1.5);

    // 6. Near-side front glowing light-up wheel (foreground, bottom flush at y = 0)
    drawScooterWheel(20, -13.5, 11.2, 13.5, true);

    // 7. Brushed silver aluminum T-stem pole (angled slightly back for sporty posture)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(23.5, -31.5);
    ctx.lineTo(29.5, -31.5);
    ctx.lineTo(22.5, -92);
    ctx.lineTo(16.5, -92);
    ctx.closePath();
    const stemGrad = ctx.createLinearGradient(16, -60, 29, -60);
    stemGrad.addColorStop(0, '#a3aeb7');
    stemGrad.addColorStop(0.38, '#f8fbfd');
    stemGrad.addColorStop(0.72, '#ced7de');
    stemGrad.addColorStop(1, '#85919b');
    ctx.fillStyle = stemGrad;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Cute rose-pink height-adjust collar clamp mid-stem
    P.fillStrokeRounded(ctx, 18.2, -65, 11.6, 5.5, 2.2, '#f598b2', INK, 1.5);
    ctx.fillStyle = '#e07290';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(17.5, -62.2, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Silver T-junction crown at top of stem
    P.fillStrokeRounded(ctx, 15.2, -95.5, 9.2, 6.4, 2.4, '#dde5eb', INK, 1.6);

    // 8. Soft rounded rose-pink T-bar handlebar grips with chunky ball end-caps (3/4 perspective)
    // Far-side grip (right/forward side)
    ctx.save();
    ctx.translate(23.2, -92.5);
    ctx.rotate(0.14);
    P.fillStrokeRounded(ctx, 0, -3.5, 15, 7, 3.2, '#f594ae', INK, 1.8);
    ctx.fillStyle = '#f8a5bc';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(15.5, 0, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 240, 245, 0.72)';
    ctx.beginPath();
    ctx.ellipse(7, -1.6, 5.5, 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Near-side grip (left/rear side)
    ctx.save();
    ctx.translate(16.2, -93.2);
    ctx.rotate(0.14);
    P.fillStrokeRounded(ctx, -16, -3.8, 16, 7.6, 3.4, '#f8a2b9', INK, 1.8);
    ctx.fillStyle = '#ffb5c9';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-16.2, 0, 5.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 245, 248, 0.78)';
    ctx.beginPath();
    ctx.ellipse(-8, -1.8, 6, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore(); // end stem/handlebar

    // Optional sparkle aura when collectible / interactive
    if (o.sparkle) {
      P.drawSparkles(ctx, 6, -46, 52, time);
    }

    ctx.restore();
  }

  /* -------------------------------------------------------------
   * SPACE PLAYGROUND SUB-MODULES
   * ----------------------------------------------------------- */
  function drawBubbleDomeWindow(ctx, cx, cy, r, state, t) {
    const INK = window.LydiaGame.Constants.INK;
    const plot = (state && state.plot) || {};

    // Outer raised teal rim
    ctx.fillStyle = '#155b6b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner recessed opening (soft sky + playground interior glimpse)
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    const ig = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    ig.addColorStop(0, '#9bd0e4');
    ig.addColorStop(0.55, '#649ab0');
    ig.addColorStop(1, '#295764');
    ctx.fillStyle = ig;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Hint of distant green park trees through opposite window
    ctx.fillStyle = 'rgba(84, 134, 86, 0.45)';
    ctx.beginPath();
    ctx.arc(cx - 12, cy + 16, 20, 0, Math.PI * 2);
    ctx.arc(cx + 16, cy + 14, 18, 0, Math.PI * 2);
    ctx.fill();

    // Optional custom peek hook (or automatic Fanfan Round 1 Hide & Seek peek!)
    const L6Chars = window.LydiaGame.Art && window.LydiaGame.Art.Level6Characters;
    if (typeof plot.drawDomePeek === 'function') {
      plot.drawDomePeek(ctx, cx, cy, r, t);
    } else if (plot.hideSeekRound === 1 && plot.fanfanHiding && L6Chars && typeof L6Chars.drawFanfan === 'function') {
      const bob = Math.sin((t || 0) * 3.8) * 2.4;
      ctx.save();
      ctx.translate(cx, cy + 162 + bob);
      L6Chars.drawFanfan(ctx, 0, 0, t || 0, {
        faceDir: 1,
        pose: 'hiding',
        state: state,
        charId: 'fanfan'
      });
      ctx.restore();
    } else if (plot.domePeekChar) {
      const peek = typeof plot.domePeekChar === 'object' ? plot.domePeekChar : {};
      const bob = Math.sin((t || 0) * 3.4) * 2.2;
      ctx.save();
      ctx.translate(cx, cy + 8 + bob);
      // Shoulders
      ctx.fillStyle = peek.shirtColor || '#f2937e';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 22, 18, 13, 0, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      // Cute peeking head
      ctx.fillStyle = peek.skinColor || '#ffe3c9';
      ctx.beginPath();
      ctx.arc(0, 2, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Hair crown
      ctx.fillStyle = peek.hairColor || '#46322b';
      ctx.beginPath();
      ctx.arc(0, -2, 14.5, Math.PI * 1.05, Math.PI * 1.95);
      ctx.quadraticCurveTo(6, -6, 0, -4);
      ctx.quadraticCurveTo(-6, -6, -14, -2);
      ctx.closePath();
      ctx.fill();
      // Eyes & happy smile
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(-5, 2, 1.9, 0, Math.PI * 2);
      ctx.arc(5, 2, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(242, 130, 128, 0.5)';
      ctx.beginPath();
      ctx.ellipse(-8.5, 5.5, 3, 1.7, 0, 0, Math.PI * 2);
      ctx.ellipse(8.5, 5.5, 3, 1.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 6, 4.2, 0.15, Math.PI - 0.15);
      ctx.stroke();
      ctx.restore();
    }

    // Translucent curved clear acrylic bubble dome glass sheen ON TOP
    const dg = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.34, r * 0.08, cx, cy, r);
    dg.addColorStop(0, 'rgba(255, 255, 255, 0.56)');
    dg.addColorStop(0.55, 'rgba(218, 244, 255, 0.16)');
    dg.addColorStop(0.86, 'rgba(20, 68, 82, 0.24)');
    dg.addColorStop(1, 'rgba(18, 52, 66, 0.48)');
    ctx.fillStyle = dg;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Crisp curved specular arc reflection
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.36, cy - r * 0.36, r * 0.26, r * 0.13, -0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.78, Math.PI * 0.14, Math.PI * 0.44);
    ctx.stroke();
    ctx.restore();

    // Inner glass bezel ink ring + subtle bolts
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#c8d6dd';
    for (let b = 0; b < 6; b++) {
      const a = (b * Math.PI * 2) / 6 + Math.PI / 6;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * (r + 3.2), cy + Math.sin(a) * (r + 3.2), 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawSolarSystemPanel(ctx, x, y, w, h, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const cx = x + w * 0.5;
    const sunY = y + h + 4;

    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, x, y, w, h, 8);
    }, '#1b2c4e', INK, 2.2, function () {
      const sg = ctx.createLinearGradient(x, y, x, y + h);
      sg.addColorStop(0, '#162544');
      sg.addColorStop(0.65, '#1f345d');
      sg.addColorStop(1, '#273f6b');
      ctx.fillStyle = sg;
      ctx.fillRect(x, y, w, h);

      // Tiny decorative constellation dots
      ctx.fillStyle = 'rgba(255, 248, 214, 0.72)';
      const dots = [
        [0.18, 0.12], [0.82, 0.16], [0.32, 0.28], [0.74, 0.34],
        [0.14, 0.48], [0.86, 0.58], [0.22, 0.76], [0.80, 0.82]
      ];
      dots.forEach(function (d, i) {
        const r = i % 3 === 0 ? 1.5 : 1.0;
        ctx.beginPath();
        ctx.arc(x + w * d[0], y + h * d[1], r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Concentric orbital arcs rising from golden sun at panel base
      ctx.strokeStyle = 'rgba(182, 208, 240, 0.42)';
      ctx.lineWidth = 1.2;
      [26, 42, 58, 76, 94, 112].forEach(function (or) {
        ctx.beginPath();
        ctx.arc(cx, sunY, or, Math.PI * 1.05, Math.PI * 1.95);
        ctx.stroke();
      });

      // Bursting golden sun emblem at bottom center
      ctx.fillStyle = '#ffd558';
      ctx.beginPath();
      ctx.arc(cx, sunY - 4, 14, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#ffea9a';
      ctx.lineWidth = 1.5;
      for (let r = 0; r < 7; r++) {
        const a = Math.PI + ((r + 0.5) / 7) * Math.PI;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 15, sunY - 4 + Math.sin(a) * 15);
        ctx.lineTo(cx + Math.cos(a) * 21, sunY - 4 + Math.sin(a) * 21);
        ctx.stroke();
      }

      // Colorful solar-system planets positioned along orbits
      const planets = [
        { r: 26, ang: -1.35, rad: 3.0, col: '#d4b898' },
        { r: 42, ang: -1.72, rad: 4.2, col: '#f2c872' },
        { r: 58, ang: -1.46, rad: 4.8, col: '#58b4e6' },
        { r: 76, ang: -1.68, rad: 3.9, col: '#e36e56' },
        { r: 94, ang: -1.52, rad: 6.5, col: '#e89d58', stripe: '#f7d59c' },
        { r: 112, ang: -1.32, rad: 5.0, col: '#f0cc78', ring: true }
      ];
      planets.forEach(function (pl) {
        const px = cx + Math.cos(pl.ang) * pl.r;
        const py = sunY + Math.sin(pl.ang) * pl.r;
        if (pl.ring) {
          ctx.strokeStyle = '#ffe9aa';
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.ellipse(px, py, pl.rad * 1.9, pl.rad * 0.55, -0.35, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = pl.col;
        ctx.strokeStyle = '#111d36';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(px, py, pl.rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (pl.stripe) {
          ctx.strokeStyle = pl.stripe;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(px - pl.rad * 0.78, py);
          ctx.lineTo(px + pl.rad * 0.78, py);
          ctx.stroke();
        }
      });

      // Subtle glossy panel edge sheen
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(x, y, w * 0.25, h);
    });
  }

  function drawSpiralDiscPanel(ctx, x, y, w, h) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const cx = x + w * 0.5;
    const cy = y + h * 0.5;

    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, x, y, w, h, 8);
    }, '#1c7386', INK, 2.1, function () {
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, '#27889c');
      g.addColorStop(1, '#145868');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
    });

    // Yellow-rimmed optical vortex disc (matching photo-3!)
    ctx.fillStyle = '#f4c338';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.34, h * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.27, h * 0.29, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#242c33';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#f5f7f8';
    ctx.lineWidth = 2.6;
    for (let k = 1; k <= 4; k++) {
      ctx.beginPath();
      ctx.ellipse(cx + k * 1.4, cy, w * 0.065 * k, h * 0.072 * k, 0.22 * k, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawGearPanel(ctx, x, y, w, h, state, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const plot = (state && state.plot) || {};
    const time = t || 0;

    // Spin smoothly when gearsSpinTimer > 0 or hovered!
    const hovered = Boolean(
      plot.gearsHovered ||
      (state && state.hoveredHotspot && state.hoveredHotspot.id && String(state.hoveredHotspot.id).toLowerCase().indexOf('gear') !== -1)
    );
    const spinning = (plot.gearsSpinTimer || 0) > 0;
    let baseAngle = 0.24;
    if (plot.gearsAngle != null) {
      baseAngle = plot.gearsAngle;
    } else if (spinning) {
      baseAngle = time * 3.4 + plot.gearsSpinTimer * 1.8;
    } else if (hovered) {
      baseAngle = 0.24 + time * 1.15;
    }

    // Outer deep-teal panel
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, x, y, w, h, 9);
    }, '#1c7386', INK, 2.2, function () {
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, '#2a8da1');
      g.addColorStop(0.55, '#1c7386');
      g.addColorStop(1, '#125565');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
    });

    // Recessed gear bay cutout window
    const g1x = x + w * 0.66, g1y = y + h * 0.67;
    const g2x = g1x - 36.5, g2y = g1y - 23.0;
    const g3x = g2x + 22.5, g3y = g2y - 24.5;

    ctx.save();
    ctx.fillStyle = '#124653';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(g1x, g1y, 30, 0, Math.PI * 2);
    ctx.arc(g2x, g2y, 24, 0, Math.PI * 2);
    ctx.arc(g3x, g3y, 17, 0, Math.PI * 2);
    ctx.fill();

    // Crisp recessed housing rim stroke
    ctx.strokeStyle = '#339bb0';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(g1x, g1y, 31.5, -0.4, Math.PI * 0.95);
    ctx.stroke();

    // 3 interlocking bright-yellow gears meshing in alternating directions!
    drawToothedGear(ctx, g1x, g1y, 27.5, 22.5, 12, baseAngle, '#f7c531');
    drawToothedGear(ctx, g2x, g2y, 21.5, 17.0, 9, -baseAngle * (12 / 9) + 0.34, '#f5ba26');
    drawToothedGear(ctx, g3x, g3y, 15.0, 11.4, 7, baseAngle * (12 / 7) + 0.18, '#ffd452');
    ctx.restore();

    if (spinning) {
      P.drawSparkles(ctx, x + w * 0.52, y + h * 0.52, 46, time);
    }
  }

  function drawSpacePlayground(ctx, state, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const groundY = 550;

    // Grounded soft playground shadow on poured-rubber floor
    P.drawShadowEllipse(ctx, 646, 558, 396, 20, 0.22);

    // ---------------------------------------------------------
    // 1. BACK LAYER: Back support posts, deck undersides, white rocket fin
    // ---------------------------------------------------------
    // Far-back structural posts capped neatly at deck level (clean silhouette!)
    drawSilverPost(ctx, 492, 204, 540, 10, { capTop: true, grounded: true });
    drawSilverPost(ctx, 560, 204, 538, 10, { capTop: true, grounded: true });
    drawSilverPost(ctx, 644, 206, 542, 10, { capTop: true, grounded: true });
    drawSilverPost(ctx, 782, 240, 538, 10, { capTop: true, grounded: true });
    drawSilverPost(ctx, 900, 250, 536, 10, { capTop: true, grounded: true });

    // Lower back teal panel behind slide & under upper deck
    P.fillStrokeRounded(ctx, 456, 408, 186, 128, 7, '#135767', INK, 2.0);
    P.fillStrokeRounded(ctx, 468, 342, 210, 14, 4, '#2d3c45', INK, 1.9);

    // Hide & Seek Round 2: Fanfan peeking mischievously from behind the right edge of the white rocket fin!
    const plot = (state && state.plot) || {};
    const L6Chars = window.LydiaGame.Art && window.LydiaGame.Art.Level6Characters;
    if (plot.hideSeekRound === 2 && plot.fanfanHiding && L6Chars && typeof L6Chars.drawFanfan === 'function') {
      const peekShift = Math.sin((t || 0) * 3.1) * 5.0;
      ctx.save();
      ctx.translate(920 + peekShift, 464);
      L6Chars.drawFanfan(ctx, 0, 0, t || 0, {
        faceDir: 1,
        pose: 'hiding',
        state: state,
        charId: 'fanfan'
      });
      ctx.restore();
    }

    // Iconic Tall White & Charcoal Space-Shuttle / Rocket Fin Panel (right-center!)
    ctx.save();
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(816, 534);
      ctx.lineTo(806, 240);
      ctx.quadraticCurveTo(808, 224, 824, 226);
      ctx.lineTo(836, 246);
      ctx.lineTo(848, 218);
      ctx.quadraticCurveTo(874, 218, 900, 248);
      ctx.quadraticCurveTo(924, 278, 926, 336);
      ctx.lineTo(926, 496);
      ctx.lineTo(852, 534);
      ctx.closePath();
    }, '#f5f6f7', INK, 2.2, function () {
      const rg = ctx.createLinearGradient(806, 218, 926, 534);
      rg.addColorStop(0, '#ffffff');
      rg.addColorStop(0.6, '#eef2f5');
      rg.addColorStop(1, '#cfd7dd');
      ctx.fillStyle = rg;
      ctx.fillRect(804, 214, 126, 326);

      // Sleek charcoal space-shuttle nose stripe & cockpit window cutouts
      ctx.fillStyle = '#313c44';
      ctx.beginPath();
      ctx.moveTo(848, 218);
      ctx.quadraticCurveTo(872, 220, 892, 242);
      ctx.lineTo(896, 272);
      ctx.quadraticCurveTo(872, 274, 858, 286);
      ctx.lineTo(852, 534);
      ctx.lineTo(834, 534);
      ctx.lineTo(842, 248);
      ctx.closePath();
      ctx.fill();

      // White shuttle cockpit windshield marks
      ctx.fillStyle = '#f4f7f9';
      ctx.beginPath();
      ctx.moveTo(862, 236); ctx.lineTo(878, 246); ctx.lineTo(875, 255); ctx.lineTo(860, 247); ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(880, 250); ctx.lineTo(890, 258); ctx.lineTo(888, 265); ctx.lineTo(878, 258); ctx.closePath();
      ctx.fill();

      // Stylized round & triangular fuselage cutouts
      ctx.fillStyle = '#607380';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(890, 278); ctx.lineTo(914, 294); ctx.lineTo(914, 316); ctx.lineTo(890, 316); ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(896, 342, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();

    // ---------------------------------------------------------
    // 2. FAR-LEFT CHARCOAL FIN + CURVED FAN LADDER CLIMBER
    // ---------------------------------------------------------
    // Swept charcoal back wing panel (far left)
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(232, groundY - 4);
      ctx.quadraticCurveTo(240, 336, 268, 236);
      ctx.quadraticCurveTo(278, 212, 310, 216);
      ctx.lineTo(310, groundY - 6);
      ctx.closePath();
    }, '#3a4650', INK, 2.2, function () {
      const fg = ctx.createLinearGradient(232, 220, 310, groundY);
      fg.addColorStop(0, '#4f5d68');
      fg.addColorStop(0.55, '#39454f');
      fg.addColorStop(1, '#263038');
      ctx.fillStyle = fg;
      ctx.fillRect(230, 210, 84, 345);
      // Deep-teal edge trim along left arc
      ctx.strokeStyle = '#1b6d7f';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(236, groundY - 4);
      ctx.quadraticCurveTo(244, 336, 271, 238);
      ctx.stroke();
      // Subtle silver rivets
      ctx.fillStyle = '#c8d4dc';
      [[258, 304], [251, 356], [244, 424], [240, 488]].forEach(function (rv) {
        ctx.beginPath();
        ctx.arc(rv[0], rv[1], 1.7, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    // Upper-left slatted teal balcony panel
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, 294, 222, 68, 108, 10);
    }, '#1c7689', INK, 2.1, function () {
      const bg = ctx.createLinearGradient(294, 222, 294, 330);
      bg.addColorStop(0, '#2a8fa3');
      bg.addColorStop(1, '#155d6e');
      ctx.fillStyle = bg;
      ctx.fillRect(294, 222, 68, 108);
      // Vertical safety slots showing sky/trees behind
      for (let s = 0; s < 5; s++) {
        P.fillStrokeRounded(ctx, 304 + s * 10.5, 236, 5.5, 76, 2.5, '#76ab7e', INK, 1.3);
      }
    });

    // Left vertical silver support posts
    drawSilverPost(ctx, 286, 206, groundY, 12, { clamps: [232, 326] });
    drawSilverPost(ctx, 368, 198, groundY + 2, 12, { clamps: [226, 336, 428, 528] });

    // Lower circular crawl-through tunnel porthole panel (true transparent cutout!)
    ctx.save();
    P.roundedRect(ctx, 374, 434, 92, 104, 7);
    ctx.fillStyle = '#196d80';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.stroke();
    // Porthole cutout filled with distant grass & curb so it looks truly hollow!
    const holeX = 418, holeY = 488, holeR = 31;
    ctx.save();
    ctx.beginPath();
    ctx.arc(holeX, holeY, holeR, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#97cc81';
    ctx.fillRect(holeX - holeR, holeY - holeR, holeR * 2, holeR * 1.15);
    ctx.fillStyle = '#d7d1c3';
    ctx.fillRect(holeX - holeR, holeY + 4, holeR * 2, 8);
    ctx.fillStyle = '#b4bcc3';
    ctx.fillRect(holeX - holeR, holeY + 12, holeR * 2, holeR);
    // Inner top shadow rim
    ctx.strokeStyle = 'rgba(20, 48, 58, 0.34)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(holeX, holeY, holeR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // Porthole bezel
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(holeX, holeY, holeR, 0, Math.PI * 2);
    ctx.stroke();
    // Corner bolts
    ctx.fillStyle = '#d0dce3';
    [[384, 444], [456, 444], [384, 528], [456, 528]].forEach(function (b) {
      ctx.beginPath(); ctx.arc(b[0], b[1], 2.0, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();

    // Sculpted Curved Spiral/Fan Metal Ladder Climber (left foreground of structure)
    ctx.save();
    const hubX = 368, hubY = 364;
    // Fan rungs radiating from inner post to outer curved rail
    const rungTargets = [
      [276, 336], [268, 368], [274, 404], [288, 440], [308, 472], [332, 498], [358, 514]
    ];
    rungTargets.forEach(function (pt, i) {
      const startY = 336 + i * 24;
      P.strokeOutlinedPath(ctx, function () {
        ctx.beginPath();
        ctx.moveTo(hubX - 4, startY);
        ctx.lineTo(pt[0], pt[1]);
      }, '#217e92', 4.6, INK, 8.2, 'round');
    });
    // Outer sweeping curved ladder frame rail
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(366, 332);
      ctx.lineTo(286, 332);
      ctx.bezierCurveTo(256, 332, 260, 424, 304, 474);
      ctx.quadraticCurveTo(334, 508, 368, 516);
    }, '#2992a8', 6.4, INK, 10.6, 'round', 'round');
    ctx.restore();

    // ---------------------------------------------------------
    // 3. UPPER DECK PANELS: Slide Hood, Bubble Dome, Solar System, Bridge
    // ---------------------------------------------------------
    // Tall central silver vertical posts rising cleanly above upper deck (faithful to photo!)
    drawSilverPost(ctx, 476, 134, groundY + 4, 13, { capTop: true, clamps: [224, 338] });
    drawSilverPost(ctx, 590, 134, groundY + 6, 13, { capTop: true, clamps: [224, 342] });
    drawSilverPost(ctx, 692, 138, groundY + 4, 13, { capTop: true, clamps: [226, 346] });

    // Elevated connecting walkway bridge & slatted guardrails (between solar system & lower hub)
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(696, 338);
      ctx.lineTo(766, 386);
      ctx.lineTo(766, 416);
      ctx.lineTo(696, 368);
      ctx.closePath();
    }, '#36454f', INK, 2.1, function () {
      ctx.fillStyle = '#4c5e69';
      ctx.fillRect(694, 336, 74, 24);
    });
    // Vertical dark-slate handrail pickets along bridge
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(696, 236); ctx.lineTo(766, 286);
    ctx.moveTo(696, 326); ctx.lineTo(766, 376);
    ctx.stroke();
    ctx.strokeStyle = '#384954';
    ctx.lineWidth = 2.0;
    ctx.stroke();
    for (let rx = 704; rx <= 758; rx += 9) {
      const u = (rx - 696) / 70;
      const topY = 236 + u * 50;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(rx, topY);
      ctx.lineTo(rx, topY + 94);
      ctx.stroke();
      ctx.strokeStyle = '#465864';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Star-topped Tall Silver Post #1 (center-right)
    const starSpinSpeed = (plot.gearsSpinTimer || 0) > 0 ? (t || 0) * 5.2 : (plot.gearsDone ? (t || 0) * 1.4 : 0);
    drawSilverPost(ctx, 734, 152, groundY + 4, 12, { capTop: false, clamps: [262, 372] });
    draw3DStarTopper(ctx, 734, 134, 26, starSpinSpeed, t);

    // Upper Bubble Dome Window Panel (x = 484..582, y = 216..346)
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, 484, 216, 98, 130, 8);
    }, '#1c7487', INK, 2.2, function () {
      const bg = ctx.createLinearGradient(484, 216, 582, 346);
      bg.addColorStop(0, '#2a8da2');
      bg.addColorStop(0.55, '#1d7588');
      bg.addColorStop(1, '#145a6b');
      ctx.fillStyle = bg;
      ctx.fillRect(484, 216, 98, 130);
    });
    drawBubbleDomeWindow(ctx, 533, 281, 34, state, t);

    // Dark Navy Solar-System Planet Mural Panel (x = 598..684, y = 216..350)
    drawSolarSystemPanel(ctx, 598, 216, 86, 134, t);

    // Upper Slide Entry Hood Panel (x = 376..470, y = 210..344)
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, 376, 210, 94, 134, 12);
    }, '#1c778a', INK, 2.2, function () {
      const sg = ctx.createLinearGradient(376, 210, 470, 344);
      sg.addColorStop(0, '#2d93a8');
      sg.addColorStop(0.55, '#1b7386');
      sg.addColorStop(1, '#135666');
      ctx.fillStyle = sg;
      ctx.fillRect(376, 210, 94, 134);
    });
    // Rounded arch cutout inside slide hood with rear bubble glimpse
    ctx.save();
    P.archPath(ctx, 392, 224, 62, 118, 31);
    ctx.fillStyle = '#114d5c';
    ctx.fill();
    ctx.clip();
    // Rear window glow seen inside hood
    ctx.fillStyle = 'rgba(182, 222, 232, 0.55)';
    ctx.beginPath();
    ctx.arc(418, 272, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.arc(412, 265, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    P.archPath(ctx, 392, 224, 62, 118, 31);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.stroke();

    // ---------------------------------------------------------
    // 4. SWOOPING CURVED DEEP-TEAL CHUTE SLIDE (hero diagonal!)
    // ---------------------------------------------------------
    // Slender silver vertical support legs under slide chute + short exit lip support
    drawSilverPost(ctx, 452, 412, 566, 7, { capTop: false, grounded: true });
    drawSilverPost(ctx, 540, 472, 568, 7, { capTop: false, grounded: true });
    drawSilverPost(ctx, 672, 548, 566, 6, { capTop: false, grounded: true });

    // Slide lower shadow cast on poured-rubber pad
    ctx.fillStyle = 'rgba(36, 42, 48, 0.18)';
    ctx.beginPath();
    ctx.ellipse(578, 566, 138, 12, 0.04, 0, Math.PI * 2);
    ctx.fill();

    // Main curved slide body & deep glossy trough (solid all the way up to the upper safety rail — zero hollow gap!)
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      // Top entry mouth inside hood -> follows exact upper safety rail curve!
      ctx.moveTo(395, 266);
      ctx.lineTo(448, 258);
      ctx.quadraticCurveTo(450, 316, 480, 354);
      ctx.bezierCurveTo(536, 422, 608, 474, 672, 506);
      ctx.quadraticCurveTo(698, 516, 706, 538);
      ctx.quadraticCurveTo(708, 558, 686, 562);
      ctx.lineTo(656, 562);
      ctx.quadraticCurveTo(640, 560, 624, 548);
      ctx.bezierCurveTo(552, 512, 466, 452, 412, 386);
      ctx.quadraticCurveTo(392, 358, 392, 310);
      ctx.closePath();
    }, '#19758a', INK, 2.4, function () {
      const slg = ctx.createLinearGradient(392, 260, 686, 560);
      slg.addColorStop(0, '#38a7bc');
      slg.addColorStop(0.28, '#238ba0');
      slg.addColorStop(0.65, '#196f82');
      slg.addColorStop(1, '#125566');
      ctx.fillStyle = slg;
      ctx.fillRect(388, 254, 326, 314);

      // Inner shaded far side wall of slide chute (adds smooth 3D trough depth!)
      ctx.fillStyle = 'rgba(14, 72, 86, 0.34)';
      ctx.beginPath();
      ctx.moveTo(448, 258);
      ctx.quadraticCurveTo(450, 316, 480, 354);
      ctx.bezierCurveTo(536, 422, 608, 474, 672, 506);
      ctx.lineTo(654, 516);
      ctx.bezierCurveTo(582, 480, 496, 422, 434, 354);
      ctx.quadraticCurveTo(416, 324, 416, 266);
      ctx.closePath();
      ctx.fill();

      // Glossy sunlit sliding trough highlight ribbon
      ctx.strokeStyle = 'rgba(148, 228, 240, 0.56)';
      ctx.lineWidth = 19;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(422, 298);
      ctx.bezierCurveTo(466, 386, 566, 466, 672, 526);
      ctx.stroke();

      // Deep shaded lower side wall of slide chute
      ctx.fillStyle = 'rgba(11, 52, 64, 0.44)';
      ctx.beginPath();
      ctx.moveTo(394, 342);
      ctx.bezierCurveTo(458, 424, 564, 496, 678, 548);
      ctx.lineTo(686, 564);
      ctx.lineTo(626, 560);
      ctx.bezierCurveTo(548, 518, 464, 458, 410, 388);
      ctx.closePath();
      ctx.fill();

      // Molded segment seam ribs across slide chute
      ctx.strokeStyle = 'rgba(18, 46, 56, 0.45)';
      ctx.lineWidth = 2.0;
      [[434, 376, 476, 348], [526, 458, 568, 426], [612, 518, 648, 492]].forEach(function (sm) {
        ctx.beginPath();
        ctx.moveTo(sm[0], sm[1]);
        ctx.quadraticCurveTo((sm[0] + sm[2]) * 0.5 + 8, (sm[1] + sm[3]) * 0.5 + 6, sm[2], sm[3]);
        ctx.stroke();
      });
    });

    // Sculpted upper & lower rounded safety side rails along slide chute
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(448, 258);
      ctx.quadraticCurveTo(450, 316, 480, 354);
      ctx.bezierCurveTo(536, 422, 608, 474, 672, 506);
      ctx.quadraticCurveTo(698, 516, 704, 536);
    }, '#2c9bb0', 6.0, INK, 9.8, 'round');

    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(395, 268);
      ctx.quadraticCurveTo(397, 336, 434, 382);
      ctx.bezierCurveTo(494, 452, 578, 508, 668, 548);
    }, '#238ca0', 6.4, INK, 10.2, 'round');

    // ---------------------------------------------------------
    // 5. LOWER RIGHT HUB: Spiral Disc, Interactive Yellow Gears, Entry Steps
    // ---------------------------------------------------------
    // Support posts flanking spiral disc & gear hub
    drawSilverPost(ctx, 760, 336, groundY + 4, 12, { clamps: [370, 472] });
    drawSilverPost(ctx, 822, 326, groundY + 8, 12, { clamps: [368, 478] });
    drawSilverPost(ctx, 948, 332, groundY + 6, 12, { clamps: [368, 478] });

    // Star-topped Tall Silver Post #2 (far right!)
    drawSilverPost(ctx, 996, 198, groundY + 2, 12, { capTop: false, clamps: [372, 478] });
    draw3DStarTopper(ctx, 996, 178, 26, starSpinSpeed ? -starSpinSpeed : 0, t);

    // Optical Spiral Disc Panel (x = 766..816, y = 362..482)
    drawSpiralDiscPanel(ctx, 766, 362, 50, 120);

    // Interactive Yellow Interlocking Gears Panel (x = 830..940, y = 358..484)
    drawGearPanel(ctx, 830, 358, 110, 126, state, t);

    // Small teal side panel joining gears to stairs
    P.fillStrokeRounded(ctx, 954, 362, 36, 118, 7, '#186a7c', INK, 2.0);

    // Perforated Charcoal-Grey Metal Entry Steps & Curved Silver Handrails (x = 964..1066)
    ctx.save();
    // Solid angled steel stair carriage stringer connecting hub deck cleanly to ground!
    ctx.fillStyle = '#47545d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(956, 464);
    ctx.lineTo(1002, 464);
    ctx.lineTo(1058, 514);
    ctx.lineTo(1058, 550);
    ctx.lineTo(982, 550);
    ctx.lineTo(956, 512);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Upper step platform & lower step
    const steps = [
      { x: 962, y: 470, w: 68, h: 38 },
      { x: 984, y: 512, w: 74, h: 38 }
    ];
    steps.forEach(function (st) {
      // Dark riser face
      P.fillStrokeRounded(ctx, st.x, st.y + 10, st.w, st.h - 10, 3, '#5c6972', INK, 1.9);
      // Angled tread top
      ctx.fillStyle = '#8b98a1';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(st.x - 4, st.y + 10);
      ctx.lineTo(st.x + 8, st.y);
      ctx.lineTo(st.x + st.w + 4, st.y);
      ctx.lineTo(st.x + st.w, st.y + 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Perforated grip dots on step riser
      ctx.fillStyle = '#333e45';
      for (let gx = st.x + 8; gx < st.x + st.w - 6; gx += 8) {
        ctx.beginPath();
        ctx.arc(gx, st.y + 18, 1.2, 0, Math.PI * 2);
        ctx.arc(gx, st.y + 26, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Twin curved tubular handrails flanking the entry stairs
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(960, 386);
      ctx.quadraticCurveTo(990, 388, 1004, 424);
      ctx.lineTo(1004, 514);
    }, '#cdd7de', 4.4, INK, 7.6, 'round');
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(996, 388);
      ctx.quadraticCurveTo(1030, 392, 1044, 434);
      ctx.lineTo(1044, 548);
    }, '#dce5eb', 4.4, INK, 7.6, 'round');
    // Lower entry grip loop on right
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(1046, 488);
      ctx.quadraticCurveTo(1062, 466, 1072, 482);
      ctx.lineTo(1072, 546);
    }, '#cdd7de', 3.8, INK, 6.8, 'round');
    ctx.restore();
  }

  /* -------------------------------------------------------------
   * LEFT ENTRANCE SIGNPOST (← 回家/滑板车)
   * ----------------------------------------------------------- */
  function drawParkEntranceSign(ctx, x, baseY) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;

    ctx.save();
    ctx.translate(x, baseY);
    P.drawShadowEllipse(ctx, 0, 2, 22, 5.5, 0.2);

    // Warm cedar timber signpost
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, -6, -112, 12, 114, 3);
    }, '#b88356', INK, 2.0, function () {
      ctx.fillStyle = '#9a6941';
      ctx.fillRect(0, -112, 7, 114);
      ctx.fillStyle = 'rgba(255, 236, 206, 0.25)';
      ctx.fillRect(-5, -110, 3.5, 110);
    });
    // Rounded post finial cap
    P.fillStrokeRounded(ctx, -9, -118, 18, 8, 3, '#cf9a6a', INK, 1.8);

    // Left-pointing directional arrow plaque
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-64, -84);
      ctx.lineTo(-48, -104);
      ctx.lineTo(54, -104);
      ctx.quadraticCurveTo(60, -104, 60, -98);
      ctx.lineTo(60, -70);
      ctx.quadraticCurveTo(60, -64, 54, -64);
      ctx.lineTo(-48, -64);
      ctx.closePath();
    }, '#fff9ec', INK, 2.1, function () {
      const pg = ctx.createLinearGradient(0, -104, 0, -64);
      pg.addColorStop(0, '#fffdf7');
      pg.addColorStop(1, '#f3e7d0');
      ctx.fillStyle = pg;
      ctx.fillRect(-66, -106, 128, 44);
      // Cheerful teal top accent strip echoing the space park theme
      ctx.fillStyle = '#1f7f93';
      ctx.fillRect(-66, -104, 128, 6);
    });

    // Crisp sign label
    ctx.fillStyle = INK;
    ctx.font = '800 13.5px ' + C.FONT_FAMILY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('← 回家/滑板车', 2, -82);

    // Tiny decorative grass blades at signpost base
    ctx.fillStyle = '#68a962';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    [[-10, 0, -4, -10], [8, 1, 14, -9], [2, 2, 5, -7]].forEach(function (g) {
      ctx.beginPath();
      ctx.moveTo(g[0] - 2.5, g[1]);
      ctx.quadraticCurveTo(g[0], g[3], g[2], g[3]);
      ctx.quadraticCurveTo(g[0] + 3, g[1] - 3, g[0] + 3, g[1]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    ctx.restore();
  }

  /* -------------------------------------------------------------
   * PUBLIC BACKDROP: Full 1280×720 Sunny Saturday Space Park
   * ----------------------------------------------------------- */
  function drawParkBackdrop(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const HEIGHT = C.HEIGHT;
    const P = window.LydiaGame.Art.Primitives;
    const time = t || 0;

    // 1. Bright sunny Saturday sky + drifting fluffy clouds
    P.drawSkyAndClouds(ctx, 0, 0, WIDTH, 468, 'noon', time, {
      sunXRatio: 0.84,
      sunYRatio: 0.16,
      sunRadius: 38,
      cloudSpeed: 6
    });

    // Extra soft storybook puff cloud drifting near left-center sky
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    const c3 = ((WIDTH * 0.44 + time * 3.4) % (WIDTH + 220)) - 110;
    ctx.beginPath();
    ctx.arc(c3, 98, 22, 0, Math.PI * 2);
    ctx.arc(c3 + 24, 90, 28, 0, Math.PI * 2);
    ctx.arc(c3 + 54, 99, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Soft sunlit distant California hills & neighborhood foliage silhouette
    ctx.fillStyle = '#97c78a';
    ctx.beginPath();
    ctx.moveTo(0, 396);
    ctx.quadraticCurveTo(280, 356, 610, 390);
    ctx.quadraticCurveTo(960, 354, WIDTH, 384);
    ctx.lineTo(WIDTH, 470);
    ctx.lineTo(0, 470);
    ctx.closePath();
    ctx.fill();

    // Tall California Redwoods & Evergreen Park Skyline (behind playground!)
    drawRedwoodTree(ctx, 48, 464, 370, 178, { dark: '#396544', mid: '#4e8353', hi: '#78b068', tiers: 7, seed: 0.4 });
    drawRedwoodTree(ctx, 214, 466, 392, 198, { dark: '#355f41', mid: '#4a7f50', hi: '#71a862', tiers: 7, seed: 1.7 });
    drawRedwoodTree(ctx, 376, 464, 418, 212, { dark: '#3c6745', mid: '#528756', hi: '#7eb66a', tiers: 7, seed: 2.9 });
    drawRedwoodTree(ctx, 792, 454, 312, 152, { dark: '#46744e', mid: '#5d925e', hi: '#85bc72', tiers: 6, seed: 4.1 });
    drawRedwoodTree(ctx, 932, 456, 336, 162, { dark: '#3f6c49', mid: '#568c5a', hi: '#7fb76d', tiers: 6, seed: 5.3 });
    drawRedwoodTree(ctx, 1110, 460, 368, 176, { dark: '#376242', mid: '#4c8252', hi: '#73ac64', tiers: 7, seed: 6.2 });
    drawRedwoodTree(ctx, 1236, 468, 354, 168, { dark: '#3d6846', mid: '#548b58', hi: '#7db56c', tiers: 6, seed: 7.5 });

    // Midground rounded sunlit park trees framing left & right park edges
    drawSunlitParkTree(ctx, 124, 472, 0.82);
    drawSunlitParkTree(ctx, 1054, 468, 0.72);
    drawSunlitParkTree(ctx, 1178, 474, 0.94);

    // 3. Sunlit Green Park Lawn & Soft Dappled Shade behind playground pad
    const lawnGrad = ctx.createLinearGradient(0, 452, 0, 526);
    lawnGrad.addColorStop(0, '#96cf78');
    lawnGrad.addColorStop(0.55, '#82be6f');
    lawnGrad.addColorStop(1, '#6fa960');
    ctx.fillStyle = lawnGrad;
    ctx.fillRect(0, 454, WIDTH, 72);

    // Soft tree shadow patches on lawn
    ctx.fillStyle = 'rgba(48, 86, 52, 0.14)';
    [[110, 488, 95, 12], [380, 482, 130, 14], [1145, 488, 120, 14]].forEach(function (sh) {
      ctx.beginPath();
      ctx.ellipse(sh[0], sh[1], sh[2], sh[3], 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Park Bushes providing cozy natural hiding spots on far left & far right!
    const plot = (state && state.plot) || {};
    const L6Chars = window.LydiaGame.Art && window.LydiaGame.Art.Level6Characters;
    if (plot.hideSeekRound === 2 && plot.linlinHiding && L6Chars && typeof L6Chars.drawLinlin === 'function') {
      const wiggle = Math.sin(time * 4.4) * 3.0;
      ctx.save();
      ctx.translate(84 + wiggle, 588);
      L6Chars.drawLinlin(ctx, 0, 0, time, {
        faceDir: 1,
        pose: 'hiding',
        state: state,
        charId: 'linlin'
      });
      ctx.restore();
    }
    const bushShake = plot.hideSeekRound === 2 && plot.linlinHiding ? Math.sin(time * 7.5) * 1.6 : 0;
    P.drawLushBush(ctx, 96 + bushShake, 474, 0.92, 'morning');
    if (plot.hideSeekRound === 2 && plot.linlinHiding) {
      // Cute fluttering yellow-lavender butterfly rising above the rustling bush!
      const bx = 112 + Math.sin(time * 3.2) * 16;
      const by = 414 + Math.cos(time * 4.8) * 9;
      const flap = Math.abs(Math.sin(time * 14)) * 0.7 + 0.3;
      ctx.save();
      ctx.translate(bx, by);
      ctx.fillStyle = '#ffe078';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(-5 * flap, -2, 6 * flap, 4.5, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(5 * flap, -2, 6 * flap, 4.5, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c8a6e8';
      ctx.beginPath(); ctx.ellipse(-4 * flap, 3, 4.2 * flap, 3.2, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(4 * flap, 3, 4.2 * flap, 3.2, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    P.drawLushBush(ctx, 1152, 480, 1.02, 'morning');
    P.drawLushBush(ctx, 1234, 492, 0.86, 'morning');

    // Warm cream concrete curb separating green park lawn from poured-rubber playground floor
    ctx.fillStyle = '#e7dfd0';
    ctx.fillRect(0, 518, WIDTH, 10);
    ctx.strokeStyle = 'rgba(72, 62, 58, 0.36)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 518); ctx.lineTo(WIDTH, 518);
    ctx.moveTo(0, 528); ctx.lineTo(WIDTH, 528);
    ctx.stroke();

    // 4. Light Speckled Grey Poured-Rubber Playground Surface (walkable promenade at y = 602!)
    const padGrad = ctx.createLinearGradient(0, 528, 0, 672);
    padGrad.addColorStop(0, '#bfc7cd');
    padGrad.addColorStop(0.5, '#b1bac1');
    padGrad.addColorStop(1, '#9fa9b1');
    ctx.fillStyle = padGrad;
    ctx.fillRect(0, 528, WIDTH, 146);

    // Subtle warm curved scooter entry path sweep on far left (x = 0..230)
    ctx.save();
    ctx.fillStyle = '#dcd4c6';
    ctx.strokeStyle = 'rgba(92, 82, 76, 0.32)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 548);
    ctx.quadraticCurveTo(118, 550, 198, 578);
    ctx.quadraticCurveTo(222, 594, 212, 628);
    ctx.quadraticCurveTo(138, 648, 0, 650);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Subtle rubber-pad seam lines & deterministic multi-tone rubber speckles
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(190, 644);
    ctx.quadraticCurveTo(560, 616, 1280, 626);
    ctx.stroke();

    const speckCols = [
      'rgba(245, 248, 250, 0.48)',
      'rgba(86, 98, 108, 0.32)',
      'rgba(62, 118, 130, 0.22)',
      'rgba(232, 224, 208, 0.34)'
    ];
    for (let i = 0; i < RUBBER_SPECKS.length; i++) {
      const sp = RUBBER_SPECKS[i];
      ctx.fillStyle = speckCols[sp.tone];
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Lower Foreground Warm Concrete Park Sidewalk Border (y = 670..720)
    const walkGrad = ctx.createLinearGradient(0, 670, 0, HEIGHT);
    walkGrad.addColorStop(0, '#eee6d8');
    walkGrad.addColorStop(1, '#dfd4c1');
    ctx.fillStyle = walkGrad;
    ctx.fillRect(0, 670, WIDTH, HEIGHT - 670);
    ctx.strokeStyle = 'rgba(72, 60, 56, 0.42)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 670); ctx.lineTo(WIDTH, 670);
    // Perspective concrete expansion joints
    [220, 540, 860, 1160].forEach(function (jx) {
      ctx.moveTo(jx, 670);
      ctx.lineTo(jx + (jx - 640) * 0.08, HEIGHT);
    });
    ctx.stroke();

    // 6. Left Park Entrance Signpost (← 回家/滑板车)
    drawParkEntranceSign(ctx, 116, 546);

    // 7. Centerpiece Modern Deep-Teal & Silver Space Playground Structure!
    drawSpacePlayground(ctx, state, time);

    // Soft sunny Saturday light beam & gentle floating pollen/dust motes
    P.drawSunbeam(ctx, 780, 0, 1220, 620, -210, '255, 248, 212', 0.14);
    P.drawDustMotes(ctx, time, 180, 1160);
  }

  /* -------------------------------------------------------------
   * PUBLIC FOREGROUND: Charcoal-Grey Modern Slatted Metal Park Bench
   * Rendered AFTER walking hero & NPCs so characters walking at WALK_Y
   * pass naturally BEHIND the bench, creating authentic storybook depth!
   * ----------------------------------------------------------- */
  function drawParkForeground(ctx, state, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;

    // Placed cleanly in lower right-center foreground (x = 764..1040, legs down to y = 698)
    // Backrest top at y = 552 overlaps shins/skirts of characters walking behind it at WALK_Y (~600),
    // while leaving slide exit (x~686) and interactive gears (y~358..484) 100% unobstructed!
    const bx = 766;
    const bw = 272;
    const backTopY = 552;
    const backBotY = 606;
    const seatY = 622;
    const legBotY = 698;

    ctx.save();

    // 1. Crisp sunlit bench cast shadow stretching slightly forward-right onto concrete/pad
    ctx.fillStyle = 'rgba(38, 34, 40, 0.24)';
    ctx.beginPath();
    ctx.moveTo(bx + 12, legBotY + 2);
    ctx.lineTo(bx + bw + 10, legBotY + 2);
    ctx.lineTo(bx + bw + 26, legBotY - 12);
    ctx.lineTo(bx + 28, legBotY - 12);
    ctx.closePath();
    ctx.fill();
    P.drawShadowEllipse(ctx, bx + bw * 0.52, legBotY + 1, bw * 0.50, 7, 0.16);

    // 2. Back vertical metal leg posts & central spine strut
    [bx + 20, bx + bw - 28].forEach(function (lx) {
      P.fillStrokeRounded(ctx, lx, backTopY + 4, 8, legBotY - backTopY - 8, 2, '#434f57', INK, 1.8);
    });
    // Center angled backrest brace
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx + bw * 0.5, backTopY + 8);
    ctx.lineTo(bx + bw * 0.5 + 4, seatY + 10);
    ctx.stroke();
    ctx.strokeStyle = '#53616b';
    ctx.lineWidth = 3.6;
    ctx.stroke();

    // 3. Modern horizontal charcoal-grey slatted metal backrest (4 crisp slats)
    const slatCount = 4;
    const slatH = 9.0;
    const slatGap = 13.4;
    for (let i = 0; i < slatCount; i++) {
      const sy = backTopY + i * slatGap;
      P.drawClippedShape(ctx, function () {
        P.roundedRect(ctx, bx + 8, sy, bw - 16, slatH, 2.2);
      }, '#58656e', INK, 1.7, function () {
        ctx.fillStyle = '#75838d';
        ctx.fillRect(bx + 8, sy, bw - 16, 2.8);
        ctx.fillStyle = '#404b53';
        ctx.fillRect(bx + 8, sy + slatH - 2.4, bw - 16, 2.4);
      });
    }

    // 4. Sculpted seat frame & slatted bench seat surface (3/4 top edge + front fascia)
    ctx.fillStyle = '#687680';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(bx + 8, seatY);
    ctx.lineTo(bx + bw - 8, seatY);
    ctx.lineTo(bx + bw + 4, seatY + 11);
    ctx.lineTo(bx - 4, seatY + 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle slatted line highlight across bench seat top
    ctx.strokeStyle = 'rgba(235, 242, 248, 0.32)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(bx + 10, seatY + 3.5);
    ctx.lineTo(bx + bw - 10, seatY + 3.5);
    ctx.moveTo(bx + 4, seatY + 7.5);
    ctx.lineTo(bx + bw - 4, seatY + 7.5);
    ctx.stroke();

    // Front steel seat fascia bar
    P.fillStrokeRounded(ctx, bx - 4, seatY + 10, bw + 8, 9, 2.5, '#4c5962', INK, 1.9);

    // 5. Front bench legs & curved modern metal armrests
    // Left armrest + front leg
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(bx + 14, backBotY - 12);
      ctx.quadraticCurveTo(bx - 2, backBotY - 14, bx - 2, seatY + 4);
      ctx.lineTo(bx - 2, legBotY);
    }, '#5d6b74', 5.2, INK, 8.6, 'round', 'round');

    // Right armrest + front leg
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(bx + bw - 14, backBotY - 12);
      ctx.quadraticCurveTo(bx + bw + 2, backBotY - 14, bx + bw + 2, seatY + 4);
      ctx.lineTo(bx + bw + 2, legBotY);
    }, '#5d6b74', 5.2, INK, 8.6, 'round', 'round');

    // Rear lower support legs peeking cleanly down to sidewalk
    P.fillStrokeRounded(ctx, bx + 20, seatY + 19, 7, legBotY - seatY - 24, 2, '#3d4850', INK, 1.7);
    P.fillStrokeRounded(ctx, bx + bw - 27, seatY + 19, 7, legBotY - seatY - 24, 2, '#3d4850', INK, 1.7);

    // Subtle metallic top-edge specular gleam on armrests & top slat
    ctx.strokeStyle = 'rgba(240, 246, 252, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(bx + 14, backTopY + 1.8);
    ctx.lineTo(bx + bw - 14, backTopY + 1.8);
    ctx.stroke();

    ctx.restore();
  }

  function renderBedroomSaturday(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const Chars = window.LydiaGame.Art.Characters;
    const Skel = window.LydiaGame.Skeleton;
    const L1Scenes = window.LydiaGame.Scenes.Level1;
    if (L1Scenes && typeof L1Scenes.render === 'function') {
      const proxy = Object.assign({}, state, {
        currentRoom: 'bedroom',
        plot: Object.assign({}, state.plot || {}, { inventory: { backpack: true } })
      });
      L1Scenes.render(ctx, proxy, t);
    }
    const mom = state.characters && state.characters.mom;
    if (mom && mom.room === 'bedroom_saturday' && Chars) {
      const momSpeech = Skel ? Skel.getSpeakerSpeech(state, 'mom') : null;
      Chars.drawCharacterWithSkinMagic(ctx, state, 'mom', mom.x, C.WALK_Y, t, function () {
        Chars.drawMom(ctx, mom.x, C.WALK_Y, mom.faceDir || -1, mom.pose || 'idle', t, {
          state: state,
          speech: momSpeech
        });
      });
    }
  }

  function renderGarageSaturday(ctx, state, t) {
    const L1Scenes = window.LydiaGame.Scenes.Level1;
    const plot = state.plot || {};
    if (L1Scenes && typeof L1Scenes.render === 'function') {
      const proxy = Object.assign({}, state, {
        currentRoom: 'garage',
        characters: {},
        plot: Object.assign({}, plot, { hideGarageScooter: true })
      });
      L1Scenes.render(ctx, proxy, t);
    }
    if (!plot.scooterRiding) {
      drawPinkScooter(ctx, 325, 594, 1, t, { sparkle: true });
    }
  }

  function isCharTransformedByEgg(state, charId) {
    const egg = state && state.plot && (state.plot.skinEgg || state.plot.rapunzelEgg);
    if (!egg || egg.charId !== charId) return false;
    if (egg.kind !== 'classic' && egg.kind !== 'wizard') return false;
    return egg.phase === 'wrap' || egg.phase === 'dialogue' || egg.phase === 'release';
  }

  function renderSpaceParkActors(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const Chars = window.LydiaGame.Art.Characters;
    const L6Chars = window.LydiaGame.Art.Level6Characters;
    const Skel = window.LydiaGame.Skeleton;
    const plot = state.plot || {};
    const time = t || 0;

    // 1. Parked Pink Scooter by the left entrance signpost (sparkles once ready to ride home!)
    if (!plot.scooterRidingHome) {
      drawPinkScooter(ctx, 158, C.WALK_Y - 2, 1, time, { sparkle: Boolean(plot.slideDone) });
    }

    if (!L6Chars) return;

    // 2. Friends Fanfan & Linlin (including seated curved-slide parade & Hide & Seek pop-out bounce!)
    const L6Plot = window.LydiaGame.Content && window.LydiaGame.Content.Level6Park;
    const evalSlide = L6Plot && typeof L6Plot.evalSlidePoint === 'function' ? L6Plot.evalSlidePoint : null;
    const st = plot.slideTimer || 0;
    const fanPopArc = plot.fanfanPopTimer > 0 ? Math.sin((1 - plot.fanfanPopTimer / 0.52) * Math.PI) * 52 : 0;
    const linPopArc = plot.linlinPopTimer > 0 ? Math.sin((1 - plot.linlinPopTimer / 0.52) * Math.PI) * 52 : 0;

    const fanfan = state.characters && state.characters.fanfan;
    if (fanfan && !plot.fanfanHiding) {
      if (plot.slideAnimating && evalSlide) {
        if (st >= 0.70 && st < 2.00) {
          // Fanfan seated & sliding smoothly down the curved deep-teal slide!
          const uF = Math.min(1, (st - 0.70) / 1.30);
          const ptF = evalSlide(uF);
          ctx.save();
          ctx.translate(ptF.x, ptF.y + 36);
          ctx.rotate(0.18 * (1 - uF * 0.55));
          ctx.scale(0.90, 0.90);
          L6Chars.drawFanfan(ctx, 0, 0, time, {
            faceDir: 1,
            pose: 'slide',
            noShadow: true,
            state: state,
            charId: 'fanfan'
          });
          ctx.restore();
        } else if (st >= 2.00) {
          // Fanfan landed at the right of the exit, cheering for Linlin!
          L6Chars.drawFanfan(ctx, 834, C.WALK_Y, time, {
            faceDir: -1,
            pose: 'happy',
            state: state,
            charId: 'fanfan'
          });
        }
        // When st < 0.70, Fanfan is inside the upper slide hood waiting his turn!
      } else {
        const fx = fanfan.x != null ? fanfan.x : 532;
        const fy = C.WALK_Y - (plot.fanfanJumpY || 0) - fanPopArc;
        const fanSpeech = Skel ? Skel.getSpeakerSpeech(state, 'fanfan') : null;
        const fanPose = (plot.jumpAnimating || fanPopArc > 2) ? 'happy' : (fanfan.pose || 'idle');
        Chars.drawCharacterWithSkinMagic(ctx, state, 'fanfan', fx, fy, time, function () {
          L6Chars.drawFanfan(ctx, fx, fy, time, {
            faceDir: fanfan.faceDir != null ? fanfan.faceDir : -1,
            pose: fanPose,
            walking: Boolean(fanfan.walking),
            walkPhase: fanfan.walkPhase || 0,
            speech: fanSpeech,
            state: state,
            charId: 'fanfan'
          });
        });
      }
    }

    const linlin = state.characters && state.characters.linlin;
    if (linlin && !plot.linlinHiding) {
      if (plot.slideAnimating && evalSlide) {
        if (st >= 1.40 && st < 2.70) {
          // Linlin seated & sliding smoothly down the curved deep-teal slide!
          const uL = Math.min(1, (st - 1.40) / 1.30);
          const ptL = evalSlide(uL);
          ctx.save();
          ctx.translate(ptL.x, ptL.y + 36);
          ctx.rotate(0.18 * (1 - uL * 0.55));
          ctx.scale(0.90, 0.90);
          L6Chars.drawLinlin(ctx, 0, 0, time, {
            faceDir: 1,
            pose: 'slide',
            noShadow: true,
            state: state,
            charId: 'linlin'
          });
          ctx.restore();
        } else if (st >= 2.70) {
          // Linlin landed at the slide exit, cheering with Lydia & Fanfan!
          L6Chars.drawLinlin(ctx, 632, C.WALK_Y, time, {
            faceDir: 1,
            pose: 'happy',
            state: state,
            charId: 'linlin'
          });
        }
        // When st < 1.40, Linlin is inside the upper slide hood waiting her turn!
      } else {
        const lx = linlin.x != null ? linlin.x : 650;
        const ly = C.WALK_Y - (plot.linlinJumpY || 0) - linPopArc;
        const linSpeech = Skel ? Skel.getSpeakerSpeech(state, 'linlin') : null;
        const linPose = (plot.jumpAnimating || linPopArc > 2) ? 'happy' : (linlin.pose || 'idle');
        Chars.drawCharacterWithSkinMagic(ctx, state, 'linlin', lx, ly, time, function () {
          L6Chars.drawLinlin(ctx, lx, ly, time, {
            faceDir: linlin.faceDir != null ? linlin.faceDir : -1,
            pose: linPose,
            walking: Boolean(linlin.walking),
            walkPhase: linlin.walkPhase || 0,
            speech: linSpeech,
            state: state,
            charId: 'linlin'
          });
        });
      }
    }

    // 3. Ambient Strolling Duo: Miso's Owner + White Labrador Miso on a Leash (enters & exits in a loop)
    const owner = state.characters && state.characters.misoOwner;
    const miso = state.characters && state.characters.miso;
    if (owner && miso && !plot.misoOffscreen) {
      const ox = owner.x;
      const oy = C.WALK_Y - 2;
      const oFace = owner.faceDir != null ? owner.faceDir : -1;
      const oPose = owner.pose || 'idle';
      const oWalk = Boolean(owner.walking);
      const oWalkPhase = owner.walkPhase || 0;
      const ownerSpeech = Skel ? Skel.getSpeakerSpeech(state, 'misoOwner') : null;

      const mx = miso.x;
      const my = C.WALK_Y + 2;
      const mFace = miso.faceDir != null ? miso.faceDir : oFace;
      const mWalk = Boolean(miso.walking);
      const mWalkPhase = miso.walkPhase || 0;
      const misoSpeech = Skel ? Skel.getSpeakerSpeech(state, 'miso') : null;

      const transformed = isCharTransformedByEgg(state, 'miso') || isCharTransformedByEgg(state, 'misoOwner');

      Chars.drawCharacterWithSkinMagic(ctx, state, 'misoOwner', ox, oy, time, function () {
        L6Chars.drawMisoOwner(ctx, ox, oy, oFace, oPose, time, {
          walking: oWalk,
          walkPhase: oWalkPhase,
          holdingLeash: !transformed,
          speech: ownerSpeech,
          state: state,
          charId: 'misoOwner'
        });
      });

      Chars.drawCharacterWithSkinMagic(ctx, state, 'miso', mx, my, time, function () {
        L6Chars.drawMiso(ctx, mx, my, mFace, time, {
          walking: mWalk,
          walkPhase: mWalkPhase,
          speech: misoSpeech,
          state: state,
          charId: 'miso'
        });
      });

      if (!transformed && typeof L6Chars.drawMisoLeash === 'function') {
        const handPos = L6Chars.getOwnerLeashHandPos(ox, oy, oFace, oPose, time, {
          walking: oWalk,
          walkPhase: oWalkPhase,
          holdingLeash: true
        });
        const ringPos = L6Chars.getHarnessRingPos(mx, my, mFace, time, {
          walking: mWalk,
          walkPhase: mWalkPhase
        });
        L6Chars.drawMisoLeash(ctx, handPos.x, handPos.y, ringPos.x, ringPos.y, time);
      }
    }
  }

  function render(ctx, state, t) {
    const room = state && state.currentRoom;
    if (room === 'bedroom_saturday') {
      renderBedroomSaturday(ctx, state, t);
    } else if (room === 'garage_saturday') {
      renderGarageSaturday(ctx, state, t);
    } else {
      drawParkBackdrop(ctx, state, t);
      renderSpaceParkActors(ctx, state, t);
    }
  }

  function renderForeground(ctx, state, t) {
    const room = state && state.currentRoom;
    if (room && room !== 'space_park') return;
    const plot = (state && state.plot) || {};
    const time = t || 0;

    // Round 1 hiding Linlin crouches directly behind the foreground park bench (y = 652),
    // which is closer to the camera than Miso, Miso's Owner, and Lydia (y = 594) —
    // so she renders IN FRONT of strolling characters and BEHIND the foreground bench!
    const L6Chars = window.LydiaGame.Art && window.LydiaGame.Art.Level6Characters;
    const linlin = state && state.characters && state.characters.linlin;
    if (linlin && L6Chars && plot.hideSeekRound === 1 && plot.linlinHiding) {
      const lx = 906 + Math.sin(time * 3.6) * 2.5;
      const ly = 652 + Math.sin(time * 4.4) * 3.2;
      L6Chars.drawLinlin(ctx, lx, ly, time, {
        faceDir: -1,
        pose: 'hiding',
        state: state,
        charId: 'linlin'
      });
    }

    drawParkForeground(ctx, state, t);

    // Gentle sparkle cues ONLY for post-hide-and-seek playground activities (zero spoiler sparkles during Hide & Seek!)
    const P = window.LydiaGame.Art.Primitives;
    if (P && typeof P.drawSparkles === 'function') {
      if (plot.hideSeekRound === 1 || plot.hideSeekRound === 2) {
        return;
      }
      if (plot.gearsReady && !plot.gearsDone) {
        P.drawSparkles(ctx, 885, 420, 42, t || 0);
      } else if (plot.gearsDone && !plot.jumpDone) {
        P.drawSparkles(ctx, 642, 288, 38, t || 0);
      } else if (plot.jumpDone && !plot.slideDone) {
        P.drawSparkles(ctx, 535, 420, 46, t || 0);
      }
    }
  }

  window.LydiaGame.Scenes.Level6Park = {
    drawPinkScooter: drawPinkScooter,
    drawParkBackdrop: drawParkBackdrop,
    drawParkForeground: drawParkForeground,
    render: render,
    renderForeground: renderForeground
  };
})();
