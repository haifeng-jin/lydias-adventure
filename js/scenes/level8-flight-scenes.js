(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Scenes = window.LydiaGame.Scenes || {};

  // Deterministic cabin ceiling stars for dreamy starry night phase
  const CABIN_STARS = [];
  for (let i = 0; i < 36; i++) {
    const h1 = Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1;
    const h2 = Math.abs(Math.sin(i * 269.5 + 183.3) * 28461.9173) % 1;
    CABIN_STARS.push({
      x: 50 + h1 * 1180,
      y: 16 + h2 * 96,
      r: 1.5 + (i % 3) * 1.1,
      phase: i * 1.37
    });
  }

  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  function parseHex(col) {
    if (typeof col === 'string' && col.indexOf('rgb') === 0) {
      const m = col.match(/\d+/g);
      if (m && m.length >= 3) {
        return [parseInt(m[0], 10), parseInt(m[1], 10), parseInt(m[2], 10)];
      }
    }
    const h = String(col || '#000000').replace('#', '');
    return [
      parseInt(h.slice(0, 2), 16) || 0,
      parseInt(h.slice(2, 4), 16) || 0,
      parseInt(h.slice(4, 6), 16) || 0
    ];
  }

  function lerpHex(hexA, hexB, t) {
    const u = clamp01(t);
    const a = parseHex(hexA);
    const b = parseHex(hexB);
    const r = Math.round(a[0] + (b[0] - a[0]) * u);
    const g = Math.round(a[1] + (b[1] - a[1]) * u);
    const bl = Math.round(a[2] + (b[2] - a[2]) * u);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  function blendDayNightSunrise(dayHex, nightHex, sunriseHex, nightMix, sunriseMix) {
    const n = clamp01(nightMix || 0);
    const s = clamp01(sunriseMix || 0);
    const d = Math.max(0, 1 - n - s);
    const tot = d + n + s || 1;
    const ca = parseHex(dayHex);
    const cn = parseHex(nightHex);
    const cs = parseHex(sunriseHex);
    const r = Math.round((ca[0] * d + cn[0] * n + cs[0] * s) / tot);
    const g = Math.round((ca[1] * d + cn[1] * n + cs[1] * s) / tot);
    const b = Math.round((ca[2] * d + cn[2] * n + cs[2] * s) / tot);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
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

  // Shared Level 7/8 canonical stickers: Airplane + Cute Panda (100% consistent across SFO -> PEK!)
  function drawMiniAirplaneSticker(ctx, cx, cy, scale, ink) {
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);

    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff9274';
    ctx.beginPath();
    ctx.arc(0, 0, 10.2, 0, Math.PI * 2);
    ctx.fill();

    // Crisp mini blue-wing white airliner angled upward
    ctx.save();
    ctx.rotate(-0.24);
    ctx.fillStyle = '#5bb8f5';
    ctx.beginPath();
    ctx.moveTo(-2, -1);
    ctx.lineTo(-5, -7.5);
    ctx.lineTo(0, -7);
    ctx.lineTo(3, -1);
    ctx.moveTo(-2, 1);
    ctx.lineTo(-5, 7.5);
    ctx.lineTo(0, 7);
    ctx.lineTo(3, 1);
    ctx.fill();

    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.moveTo(-5.5, -1);
    ctx.lineTo(-8, -4.5);
    ctx.lineTo(-4, -3.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7.5, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawMiniPandaSticker(ctx, cx, cy, scale, ink) {
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);

    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#c8f2d4';
    ctx.beginPath();
    ctx.arc(0, 0, 10.2, 0, Math.PI * 2);
    ctx.fill();

    // Ears
    ctx.fillStyle = '#2c272e';
    ctx.beginPath();
    ctx.arc(-5.4, -5.2, 3.0, 0, Math.PI * 2);
    ctx.arc(5.4, -5.2, 3.0, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0, 1.0, 7.4, 6.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eye patches & sparkles
    ctx.fillStyle = '#2c272e';
    ctx.beginPath();
    ctx.ellipse(-2.9, 0.4, 2.2, 2.7, -0.22, 0, Math.PI * 2);
    ctx.ellipse(2.9, 0.4, 2.2, 2.7, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-2.5, -0.2, 0.9, 0, Math.PI * 2);
    ctx.arc(2.5, -0.2, 0.9, 0, Math.PI * 2);
    ctx.fill();

    // Nose & blush
    ctx.fillStyle = '#2c272e';
    ctx.beginPath();
    ctx.ellipse(0, 2.4, 1.3, 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 140, 170, 0.55)';
    ctx.beginPath();
    ctx.arc(-4.6, 3.0, 1.5, 0, Math.PI * 2);
    ctx.arc(4.6, 3.0, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /* =========================================================================
   * ROOM 1: 3/4 SIDE-PERSPECTIVE WIDEBODY AIRPLANE CABIN (`cabin_flight`)
   * - 3-seat staggered hero row (Lydia window | Mom middle | Dad aisle)
   * - Front & back rows with soft blurred geometric passenger silhouettes
   * - Smooth continuous sky & interior lighting crossfades (NO airplane wing!)
   * - Flight Attendant visibly walking up the aisle pushing the meal cart!
   * ======================================================================= */

  function drawWindowExterior(ctx, wx, wy, rx, ry, idx, plot, t) {
    const P = window.LydiaGame.Art.Primitives;
    const INK = window.LydiaGame.Constants.INK;
    const takeoffMix = clamp01(plot.skyTakeoffMix || 0);
    const cruiseMix = clamp01(plot.skyCruiseMix || 0);
    const nightMix = clamp01(plot.nightMix || 0);
    const sunriseMix = clamp01(plot.sunriseMix || 0);
    const takeoffU = clamp01(plot.takeoffProgress || 0);

    const x0 = wx - rx;
    const y0 = wy - ry;
    const w = rx * 2;
    const h = ry * 2;

    ctx.save();
    // Rounded-stadium oval airplane window clip
    ctx.beginPath();
    if (P && typeof P.roundedRect === 'function') {
      P.roundedRect(ctx, x0, y0, w, h, rx * 0.78);
    } else {
      ctx.ellipse(wx, wy, rx, ry, 0, 0, Math.PI * 2);
    }
    ctx.clip();

    // 1. Smoothly blended sky gradient (Boarding/Takeoff/Cruise -> Night -> Golden Sunrise!)
    const dayTop = lerpHex('#5bb4ed', '#3996e2', Math.max(takeoffMix, cruiseMix));
    const dayMid = lerpHex('#b8e4fc', '#87d0fa', Math.max(takeoffMix, cruiseMix));
    const dayBot = lerpHex('#fff4da', '#dff4ff', Math.max(takeoffMix, cruiseMix));

    const skyTop = blendDayNightSunrise(dayTop, '#111938', '#5c7ec2', nightMix, sunriseMix);
    const skyMid = blendDayNightSunrise(dayMid, '#222f61', '#ef9b76', nightMix, sunriseMix);
    const skyBot = blendDayNightSunrise(dayBot, '#38467a', '#ffe49e', nightMix, sunriseMix);

    const sky = ctx.createLinearGradient(0, y0, 0, y0 + h);
    sky.addColorStop(0, skyTop);
    sky.addColorStop(0.56, skyMid);
    sky.addColorStop(1, skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(x0, y0, w, h);

    // 2. Boarding tarmac & SFO control tower (smoothly fades out as takeoff/cruise rises)
    const tarmacAlpha = clamp01(1 - takeoffMix * 1.4 - cruiseMix * 1.5);
    if (tarmacAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = tarmacAlpha;
      // Distant green bay hills
      ctx.fillStyle = '#89c28a';
      ctx.beginPath();
      ctx.moveTo(x0, wy + ry * 0.28);
      ctx.quadraticCurveTo(wx, wy + ry * 0.08, x0 + w, wy + ry * 0.26);
      ctx.lineTo(x0 + w, y0 + h);
      ctx.lineTo(x0, y0 + h);
      ctx.closePath();
      ctx.fill();
      // Sunny tarmac apron (NO wing!)
      ctx.fillStyle = '#c8cfd6';
      ctx.fillRect(x0, wy + ry * 0.36, w, h);
      ctx.strokeStyle = '#f2c852';
      ctx.lineWidth = 2.0;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(x0, wy + ry * 0.62);
      ctx.lineTo(x0 + w, wy + ry * 0.62);
      ctx.stroke();
      ctx.setLineDash([]);
      if (idx === 1) {
        ctx.fillStyle = '#eef3f7';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.fillRect(wx - 6, wy - 14, 12, 42);
        ctx.strokeRect(wx - 6, wy - 14, 12, 42);
        ctx.fillStyle = '#4b8ec4';
        ctx.fillRect(wx - 14, wy - 26, 28, 13);
        ctx.strokeRect(wx - 14, wy - 26, 28, 13);
      }
      ctx.restore();
    }

    // 3. Takeoff climb over sparkling San Francisco Bay & red Golden Gate Bridge!
    const bridgeAlpha = clamp01(takeoffMix * (1 - cruiseMix * 0.9) * (1 - nightMix));
    if (bridgeAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = bridgeAlpha;
      const dropY = takeoffU * (ry * 1.35);
      ctx.translate(0, dropY);
      ctx.fillStyle = '#3c90c9';
      ctx.fillRect(x0, wy + 12, w, ry * 2);
      ctx.fillStyle = '#7db878';
      ctx.beginPath();
      ctx.moveTo(x0, wy + 14);
      ctx.quadraticCurveTo(wx - 16, wy - 8, wx + 10, wy + 8);
      ctx.quadraticCurveTo(wx + 32, wy - 4, x0 + w, wy + 14);
      ctx.closePath();
      ctx.fill();
      // Iconic Red Golden Gate Bridge in windows 1 & 2
      if (idx === 1 || idx === 2) {
        ctx.strokeStyle = '#d64538';
        ctx.fillStyle = '#d64538';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(x0, wy + 15);
        ctx.lineTo(x0 + w, wy + 15);
        ctx.stroke();
        [-20, 20].forEach(function (tx) {
          ctx.fillRect(wx + tx - 3, wy - 18, 6, 38);
          ctx.fillRect(wx + tx - 5, wy - 8, 10, 2.5);
        });
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x0, wy + 14);
        ctx.quadraticCurveTo(wx - 34, wy + 6, wx - 20, wy - 16);
        ctx.quadraticCurveTo(wx, wy + 11, wx + 20, wy - 16);
        ctx.quadraticCurveTo(wx + 34, wy + 6, x0 + w, wy + 14);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Warm daytime sun & fluffy drifting storybook clouds (NO airplane wing!)
    const dayAlpha = clamp01(1 - nightMix);
    if (dayAlpha > 0.01) {
      ctx.save();
      const daySunAlpha = clamp01(dayAlpha * (1 - sunriseMix * 1.45));
      if (idx === 0 && daySunAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = daySunAlpha;
        ctx.fillStyle = 'rgba(255, 244, 178, 0.45)';
        ctx.beginPath();
        ctx.arc(wx - rx * 0.35, wy - ry * 0.44, rx * 0.46, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff09c';
        ctx.beginPath();
        ctx.arc(wx - rx * 0.35, wy - ry * 0.44, rx * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = dayAlpha * (1 - sunriseMix * 0.4);
      // Drifting clouds (faster during takeoff & cruise)
      const cloudSpd = 10 + (takeoffMix * 36) + (cruiseMix * 20);
      const driftX = wx + rx + 26 - ((t * cloudSpd + idx * 54) % (w + 90));
      ctx.fillStyle = sunriseMix > 0.3 ? 'rgba(255, 238, 212, 0.9)' : 'rgba(255, 255, 255, 0.92)';
      if (P && typeof P.drawCloud === 'function') {
        P.drawCloud(ctx, driftX, wy - ry * 0.22 + (idx % 2) * 14, 0.46 * (rx / 52));
      }
      // Soft cotton cloud sea along lower edge once airborne!
      const cloudSeaAlpha = clamp01(cruiseMix + takeoffMix * takeoffU);
      if (cloudSeaAlpha > 0.02) {
        ctx.globalAlpha = dayAlpha * cloudSeaAlpha * 0.86;
        ctx.fillStyle = sunriseMix > 0.2 ? lerpHex('#ffffff', '#ffe2bc', sunriseMix) : '#ffffff';
        for (let c = 0; c < 4; c++) {
          const cx = x0 + (w * (c + 0.3)) / 3.6 + Math.sin(t * 0.8 + c + idx) * 5;
          ctx.beginPath();
          ctx.arc(cx, wy + ry * 0.72, rx * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 5. Starry Pacific night sky & crescent moon (smoothly fades in with nightMix!)
    if (nightMix > 0.01) {
      ctx.save();
      ctx.globalAlpha = nightMix;
      for (let s = 0; s < 8; s++) {
        const sx = x0 + 12 + ((s * 31 + idx * 23) % Math.max(18, Math.round(w - 24)));
        const sy = y0 + 14 + ((s * 43 + idx * 17) % Math.max(24, Math.round(h - 38)));
        const tw = 0.45 + 0.55 * Math.sin(t * 2.8 + s * 1.4 + idx);
        ctx.fillStyle = 'rgba(255, 248, 208, ' + tw.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(sx, sy, s % 3 === 0 ? 2.1 : 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
      if (idx === 2 && P && typeof P.drawCrescentMoon === 'function') {
        P.drawCrescentMoon(ctx, wx + 8, wy - 18, 16, {
          fill: '#fff3b0',
          glowColor: 'rgba(255, 240, 170, 0.38)',
          glowRadius: 30
        });
      }
      ctx.fillStyle = 'rgba(130, 152, 204, 0.32)';
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        ctx.arc(x0 + (w * (c + 0.4)) / 3, wy + ry * 0.74, rx * 0.44, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. Golden Beijing sunrise glow (SINGLE sun in Window 2, smoothly fades in with sunriseMix!)
    if (sunriseMix > 0.01) {
      ctx.save();
      ctx.globalAlpha = sunriseMix;
      if (idx === 2) {
        ctx.fillStyle = 'rgba(255, 232, 138, 0.48)';
        ctx.beginPath();
        ctx.arc(wx, wy + ry * 0.25, rx * 0.75, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff4b8';
        ctx.beginPath();
        ctx.arc(wx, wy + ry * 0.25, rx * 0.36, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(216, 146, 108, 0.52)';
      ctx.fillRect(x0, wy + ry * 0.62, w, ry * 0.6);
      ctx.restore();
    }

    // Subtle glass sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.moveTo(wx - rx * 0.7, y0);
    ctx.lineTo(wx - rx * 0.2, y0);
    ctx.lineTo(wx - rx * 0.9, y0 + h);
    ctx.lineTo(wx - rx * 1.35, y0 + h);
    ctx.closePath();
    ctx.fill();

    // Gently pulled-down window shade interpolating smoothly with nightMix!
    if (nightMix > 0.02) {
      const shadeH = h * 0.24 * nightMix;
      ctx.fillStyle = blendDayNightSunrise('#e8e1d5', '#7e86a8', '#e8d7c5', nightMix, sunriseMix);
      ctx.fillRect(x0, y0, w, shadeH);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x0, y0 + shadeH);
      ctx.lineTo(x0 + w, y0 + shadeH);
      ctx.stroke();
    }

    ctx.restore();

    // Sculpted recessed cream airplane window frame
    const bezelCol = blendDayNightSunrise('#ded4c5', '#4c557a', '#e8d2bc', nightMix, sunriseMix);
    const outerCol = blendDayNightSunrise('#ede5d8', '#3e476b', '#f2dec7', nightMix, sunriseMix);
    ctx.save();
    ctx.strokeStyle = outerCol;
    ctx.lineWidth = 14;
    ctx.beginPath();
    if (P && typeof P.roundedRect === 'function') {
      P.roundedRect(ctx, x0 - 4, y0 - 4, w + 8, h + 8, rx * 0.82);
    } else {
      ctx.ellipse(wx, wy, rx + 5, ry + 5, 0, 0, Math.PI * 2);
    }
    ctx.stroke();

    ctx.strokeStyle = bezelCol;
    ctx.lineWidth = 7;
    ctx.beginPath();
    if (P && typeof P.roundedRect === 'function') {
      P.roundedRect(ctx, x0 - 1, y0 - 1, w + 2, h + 2, rx * 0.78);
    } else {
      ctx.ellipse(wx, wy, rx + 1, ry + 1, 0, 0, Math.PI * 2);
    }
    ctx.stroke();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (P && typeof P.roundedRect === 'function') {
      P.roundedRect(ctx, x0, y0, w, h, rx * 0.78);
    } else {
      ctx.ellipse(wx, wy, rx, ry, 0, 0, Math.PI * 2);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Soft blurred geometric silhouette passenger (no detailed face, muted storybook tones!)
  function drawSilhouettePassenger(ctx, cx, seatY, scale, colorBody, colorShade, alpha) {
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, seatY);
    ctx.scale(s, s);
    ctx.globalAlpha = alpha != null ? alpha : 0.62;

    // Soft blurred shoulder & torso dome
    const g = ctx.createLinearGradient(0, -145, 0, -20);
    g.addColorStop(0, colorBody);
    g.addColorStop(1, colorShade);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-36, -18);
    ctx.bezierCurveTo(-40, -70, -34, -108, -14, -114);
    ctx.quadraticCurveTo(0, -118, 16, -112);
    ctx.bezierCurveTo(36, -104, 40, -68, 34, -18);
    ctx.closePath();
    ctx.fill();

    // Soft rounded head silhouette (subtle halo blur edge, zero face details!)
    ctx.fillStyle = colorBody;
    ctx.beginPath();
    ctx.ellipse(-2, -146, 21, 25, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.beginPath();
    ctx.ellipse(-8, -153, 9, 11, -0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Side-angle (3/4 oblique) airline seat BACKREST (drawn behind passenger)
  function drawSideSeatBack(ctx, x, y, scale, nightMix, sunriseMix) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const s = scale || 1;
    const seatTop = blendDayNightSunrise('#72aedb', '#415b85', '#78add6', nightMix, sunriseMix);
    const seatBot = blendDayNightSunrise('#4d83b3', '#2f4469', '#5280ad', nightMix, sunriseMix);
    const headCol = blendDayNightSunrise('#fff8eb', '#bfc8de', '#fff2dc', nightMix, sunriseMix);

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);

    // Subtle floor shadow under seat frame
    P.drawShadowEllipse(ctx, -6, 36, 56, 12, 0.22);

    // Metal under-seat legs
    P.fillStrokeRounded(ctx, -38, -2, 12, 38, 4, '#6b7a8c', INK, 2.0);
    P.fillStrokeRounded(ctx, 22, -2, 12, 38, 4, '#5a6878', INK, 2.0);

    // Sculpted reclined backrest shell (angled gently backward toward right)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-2, -182);
    ctx.quadraticCurveTo(36, -188, 52, -166);
    ctx.bezierCurveTo(64, -124, 62, -62, 50, -24);
    ctx.lineTo(12, -24);
    ctx.bezierCurveTo(20, -68, 16, -126, -2, -182);
    ctx.closePath();
    const bg = ctx.createLinearGradient(0, -186, 58, -24);
    bg.addColorStop(0, seatTop);
    bg.addColorStop(1, seatBot);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Soft side bolster cushion facing viewer
    ctx.beginPath();
    ctx.moveTo(-2, -178);
    ctx.quadraticCurveTo(16, -178, 22, -158);
    ctx.bezierCurveTo(28, -118, 26, -64, 16, -24);
    ctx.lineTo(-10, -28);
    ctx.bezierCurveTo(-4, -72, -8, -132, -2, -178);
    ctx.closePath();
    ctx.fillStyle = seatTop;
    ctx.fill();
    ctx.stroke();

    // Cream headrest antimacassar cloth
    P.fillStrokeRounded(ctx, 2, -176, 42, 40, 10, headCol, INK, 1.9);
    ctx.restore();

    // Seat bottom cushion (behind/under passenger thighs)
    P.fillStrokeRounded(ctx, -56, -34, 106, 36, 13, seatBot, INK, 2.3);
    ctx.fillStyle = seatTop;
    P.roundedRect(ctx, -52, -32, 96, 14, 7);
    ctx.fill();

    ctx.restore();
  }

  // Side-angle seat FOREGROUND (near armrest, seatbelt, fold-down tray meal, cozy blanket)
  function drawSideSeatFront(ctx, x, y, scale, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const o = opts || {};
    const s = scale || 1;
    const t = o.time || 0;
    const nightMix = o.nightMix || 0;
    const sunriseMix = o.sunriseMix || 0;
    const armCol = blendDayNightSunrise('#e4ebf2', '#6a7899', '#eddcd0', nightMix, sunriseMix);
    const armSide = blendDayNightSunrise('#b9c6d4', '#4d5a78', '#c8b8ab', nightMix, sunriseMix);

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);

    // 1. Seatbelt across lap (unbuckled gleaming prompt vs fastened green-dot buckle!)
    if (!o.blanketOn) {
      if (o.seatbeltDone) {
        ctx.save();
        ctx.fillStyle = '#253859';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-36, -38);
        ctx.quadraticCurveTo(-8, -32, 16, -42);
        ctx.lineTo(18, -30);
        ctx.quadraticCurveTo(-8, -20, -38, -26);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Fastened gleaming buckle with green safety dot
        P.fillStrokeRounded(ctx, -20, -40, 22, 16, 4, '#e6eef5', INK, 1.8);
        ctx.fillStyle = '#4ad67a';
        ctx.beginPath();
        ctx.arc(-9, -32, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (o.showUnbuckled) {
        // Gently pulsing unbuckled straps on Lydia's seat waiting to be clicked!
        const pulse = Math.sin(t * 5.0) * 2.0;
        P.fillStrokeRounded(ctx, -40, -38 + pulse, 24, 11, 4, '#253859', INK, 1.7);
        P.fillStrokeRounded(ctx, -20, -41 + pulse, 15, 16, 4, '#eef4fa', INK, 1.8);
        P.fillStrokeRounded(ctx, 2, -37 - pulse, 22, 11, 4, '#253859', INK, 1.7);
      }
    }

    // 2. Cozy draped side-perspective blanket (when napAnimating || napDone)
    if (o.blanketOn) {
      const bTop = o.blanketTop || '#ffbfd8';
      const bBot = o.blanketBot || '#f28bb5';
      const bCuff = o.blanketCuff || '#ffe4ef';
      const bg = ctx.createLinearGradient(-56, -86, 28, -4);
      bg.addColorStop(0, bTop);
      bg.addColorStop(1, bBot);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-54, -22);
      ctx.quadraticCurveTo(-56, -68, -26, -84);
      ctx.quadraticCurveTo(0, -90, 24, -76);
      ctx.bezierCurveTo(32, -52, 26, -20, 12, -6);
      ctx.quadraticCurveTo(-24, 2, -54, -22);
      ctx.closePath();
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.3;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Soft turned-down top blanket cuff
      ctx.beginPath();
      ctx.moveTo(-30, -82);
      ctx.quadraticCurveTo(-2, -92, 24, -76);
      ctx.lineTo(22, -62);
      ctx.quadraticCurveTo(-2, -74, -34, -66);
      ctx.closePath();
      ctx.fillStyle = bCuff;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      ctx.stroke();

      // Embroidered little stars on Lydia's pink blanket
      if (o.blanketStars) {
        [[-22, -46], [2, -36], [-8, -24]].forEach(function (pt) {
          drawStarShape(ctx, pt[0], pt[1], 6.5, 3.0);
          ctx.fillStyle = '#fff3b0';
          ctx.fill();
        });
      }
      ctx.restore();
    }

    // 3. Near sculpted armrest & side trim panel
    P.fillStrokeRounded(ctx, -44, -56, 78, 18, 9, armCol, INK, 2.1);
    P.fillStrokeRounded(ctx, 18, -46, 20, 44, 7, armSide, INK, 1.9);

    // 4. Fold-down Tray Table + Steaming Airplane Meal (unified level 3/4 perspective plane!)
    if (o.mealServed && !o.blanketOn) {
      ctx.save();
      ctx.translate(-70, -60);

      // Subtle under-table support bracket connecting tray cleanly to seat armrest/frame
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(22, 16);
      ctx.lineTo(36, 24);
      ctx.stroke();
      ctx.strokeStyle = '#9aa8b8';
      ctx.lineWidth = 2.0;
      ctx.stroke();

      // Solid level 3/4 perspective tray table top (parallel horizontal front & back edges, consistent left/right slant!)
      ctx.beginPath();
      ctx.moveTo(-26, -10);
      ctx.lineTo(48, -10);
      ctx.lineTo(62, 12);
      ctx.lineTo(-12, 12);
      ctx.closePath();
      ctx.fillStyle = '#fffaf0';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Matching perspective underside thickness lip (front horizontal lip + angled left side bevel!)
      ctx.beginPath();
      ctx.moveTo(-12, 12);
      ctx.lineTo(62, 12);
      ctx.lineTo(62, 18);
      ctx.lineTo(-12, 18);
      ctx.closePath();
      ctx.fillStyle = '#d9d2c5';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-26, -10);
      ctx.lineTo(-12, 12);
      ctx.lineTo(-12, 18);
      ctx.lineTo(-26, -4);
      ctx.closePath();
      ctx.fillStyle = '#c5beb1';
      ctx.fill();
      ctx.stroke();

      // Colored airline meal tray seated FLUSH & PARALLEL inside the exact same perspective plane!
      ctx.beginPath();
      ctx.moveTo(-17, -6);
      ctx.lineTo(41, -6);
      ctx.lineTo(52, 9);
      ctx.lineTo(-6, 9);
      ctx.closePath();
      ctx.fillStyle = o.trayColor || '#e86f60';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.65;
      ctx.stroke();

      // Crisp inner white paper tray liner matching the same perspective parallelogram
      ctx.beginPath();
      ctx.moveTo(-12, -3.5);
      ctx.lineTo(36, -3.5);
      ctx.lineTo(45, 6.5);
      ctx.lineTo(-3, 6.5);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 253, 248, 0.45)';
      ctx.fill();

      // Warm ceramic bowl of golden noodles/rice resting flat on tray
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.ellipse(10, 1, 15, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe082';
      ctx.beginPath();
      ctx.ellipse(10, 0, 11.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rising warm steam wisps
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      for (let st = 0; st < 2; st++) {
        const sx = 6 + st * 9;
        const sw = Math.sin(t * 3.8 + st * 1.5 + x) * 2.8;
        ctx.beginPath();
        ctx.moveTo(sx, -7);
        ctx.quadraticCurveTo(sx + sw, -15, sx - sw * 0.5, -23);
        ctx.stroke();
      }

      // Golden apple juice cup sitting squarely on right side of tray with striped straw
      P.fillStrokeRounded(ctx, 29, -18, 13, 19, 3.5, '#f7be4d', INK, 1.6);
      ctx.strokeStyle = '#ff6b7a';
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(35.5, -18);
      ctx.lineTo(40.5, -29);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  // Front-row seatback shell (shows angled dark seatback monitor, pocket & folded/down tray hinge)
  function drawFrontSeatback(ctx, x, y, scale, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const o = opts || {};
    const s = scale || 1;
    const nightMix = o.nightMix || 0;
    const sunriseMix = o.sunriseMix || 0;
    const shellCol = blendDayNightSunrise('#e6edf3', '#5a6687', '#f0dfd0', nightMix, sunriseMix);
    const blueSide = blendDayNightSunrise('#538bbd', '#33486e', '#5886b3', nightMix, sunriseMix);
    const headCol = blendDayNightSunrise('#fff8eb', '#bfc8de', '#fff2dc', nightMix, sunriseMix);

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);

    // Subtle shadow
    P.drawShadowEllipse(ctx, -6, 36, 48, 11, 0.2);

    // Optional blurred silhouette passenger sitting in the front seat!
    if (o.passengerColor) {
      drawSilhouettePassenger(ctx, -28, -2, 0.94, o.passengerColor, o.passengerShade || '#8a92a8', 0.68);
    }

    // Seatbase & legs
    P.fillStrokeRounded(ctx, -34, -2, 12, 36, 4, '#6b7a8c', INK, 2.0);
    P.fillStrokeRounded(ctx, 18, -2, 12, 36, 4, '#5a6878', INK, 2.0);
    P.fillStrokeRounded(ctx, -46, -32, 86, 32, 12, blueSide, INK, 2.2);

    // Side thickness of front seat backrest
    ctx.beginPath();
    ctx.moveTo(-22, -176);
    ctx.quadraticCurveTo(6, -186, 32, -168);
    ctx.bezierCurveTo(44, -124, 42, -62, 34, -22);
    ctx.lineTo(-10, -24);
    ctx.bezierCurveTo(-4, -68, -10, -124, -22, -176);
    ctx.closePath();
    ctx.fillStyle = blueSide;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Rear cream-molded plastic seatback panel facing our family!
    ctx.beginPath();
    ctx.moveTo(4, -172);
    ctx.quadraticCurveTo(22, -174, 34, -160);
    ctx.bezierCurveTo(46, -118, 44, -60, 36, -24);
    ctx.lineTo(10, -26);
    ctx.bezierCurveTo(18, -68, 16, -122, 4, -172);
    ctx.closePath();
    ctx.fillStyle = shellCol;
    ctx.fill();
    ctx.stroke();

    // Cream headrest cap peeking on top
    P.fillStrokeRounded(ctx, -12, -178, 34, 24, 9, headCol, INK, 1.8);

    // Subtle contoured molding line on rear plastic shell (no screens visible from 3/4 side angle!)
    ctx.strokeStyle = nightMix > 0.5 ? 'rgba(205, 220, 255, 0.22)' : 'rgba(92, 108, 128, 0.24)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(15, -148);
    ctx.quadraticCurveTo(24, -112, 22, -78);
    ctx.stroke();

    // Gentle inviting golden glow ONLY on Lydia's front seatback when it's time to check the flight map!
    if (o.highlightSeat) {
      const pulse = 0.22 + 0.16 * Math.sin((o.time || 0) * 4.8);
      ctx.save();
      ctx.fillStyle = 'rgba(255, 228, 124, ' + pulse.toFixed(3) + ')';
      ctx.beginPath();
      ctx.ellipse(22, -114, 28, 56, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Lower mesh seatback magazine pocket
    ctx.beginPath();
    ctx.moveTo(16, -68);
    ctx.lineTo(36, -64);
    ctx.lineTo(34, -34);
    ctx.lineTo(14, -38);
    ctx.closePath();
    ctx.fillStyle = '#3b587a';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.restore();
  }

  // Folded cozy pink starry blanket waiting beside Lydia before night nap
  function drawFoldedPinkBlanketProp(ctx, x, y, t, highlight) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const pulse = highlight ? Math.sin(t * 4.5) * 2.5 : 0;
    ctx.save();
    ctx.translate(x, y + pulse);

    // Subtle glowing halo when ready to nap!
    if (highlight) {
      const a = 0.25 + 0.2 * Math.sin(t * 4.5);
      ctx.fillStyle = 'rgba(255, 198, 224, ' + a.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.fill();
    }

    // Neatly folded quilted pink starry airplane blanket
    const g = ctx.createLinearGradient(-34, -22, 34, 24);
    g.addColorStop(0, '#ffbfd8');
    g.addColorStop(1, '#f28bb5');
    P.fillStrokeRounded(ctx, -36, -18, 72, 42, 13, g, INK, 2.2);
    P.fillStrokeRounded(ctx, -34, -18, 68, 12, 6, '#ffe4ef', INK, 1.6);
    drawStarShape(ctx, -12, 6, 6.2, 2.8);
    ctx.fillStyle = '#fff3b0';
    ctx.fill();
    drawStarShape(ctx, 14, 10, 5.2, 2.4);
    ctx.fill();

    // Cute cream travel pillow resting on top
    ctx.fillStyle = '#fff9e6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(2, -22, 22, 10, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawCabinMealCart(ctx, x, y, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    P.drawShadowEllipse(ctx, x + 64, y + 174, 66, 11, 0.24);

    // Trolley caster wheels
    [x + 22, x + 106].forEach(function (wx) {
      ctx.fillStyle = '#333b48';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(wx, y + 166, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b9c6d2';
      ctx.beginPath();
      ctx.arc(wx, y + 166, 4.0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Brushed metallic silver-teal cabin trolley body
    const bodyGrad = ctx.createLinearGradient(x, y + 34, x + 128, y + 160);
    bodyGrad.addColorStop(0, '#eef4f8');
    bodyGrad.addColorStop(0.55, '#cad8e3');
    bodyGrad.addColorStop(1, '#9fb2c2');
    P.fillStrokeRounded(ctx, x + 8, y + 38, 112, 122, 12, bodyGrad, INK, 2.4);

    // Coral airline stripe band & latch doors
    ctx.fillStyle = '#e85d52';
    ctx.fillRect(x + 10, y + 66, 108, 12);
    ctx.fillStyle = '#293e66';
    ctx.fillRect(x + 10, y + 78, 108, 6);
    P.fillStrokeRounded(ctx, x + 20, y + 96, 88, 22, 5, '#dfe8ef', INK, 1.6);
    P.fillStrokeRounded(ctx, x + 20, y + 126, 88, 22, 5, '#dfe8ef', INK, 1.6);

    // Push handle bars (right handle meets Flight Attendant's gripping hands!)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 48);
    ctx.lineTo(x - 4, y + 40);
    ctx.moveTo(x + 120, y + 48);
    ctx.lineTo(x + 134, y + 40);
    ctx.stroke();

    // Top tray items: golden juice pitcher, warm meal dome & stacked cups!
    P.fillStrokeRounded(ctx, x + 16, y + 10, 24, 28, 7, '#f7be4d', INK, 1.9);
    ctx.fillStyle = '#fff5e4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(x + 70, y + 36, 23, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e85d52';
    ctx.beginPath();
    ctx.arc(x + 70, y + 11, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    P.fillStrokeRounded(ctx, x + 98, y + 18, 16, 20, 4, '#fffdf8', INK, 1.7);

    // Cozy steam wisps
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2.0;
    for (let s = 0; s < 2; s++) {
      const sx = x + 62 + s * 15;
      const sway = Math.sin(t * 3.5 + s * 1.6) * 3.8;
      ctx.beginPath();
      ctx.moveTo(sx, y + 7);
      ctx.quadraticCurveTo(sx + sway, y - 4, sx - sway * 0.5, y - 13);
      ctx.stroke();
    }

    ctx.restore();
  }

  // Draws Lydia seated cleanly inside her window seat (bent sitting legs/shoes + all 6 skins & lip-sync!)
  function drawSeatedLydiaInCabin(ctx, state, seatX, seatY, scale, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Chars = window.LydiaGame.Art.Characters;
    if (!Chars || typeof Chars.drawLydia !== 'function') return;

    const plot = (state && state.plot) || {};
    const skin = (state && state.skin) || (state && state.lydia && state.lydia.skin) || 'classic';

    // Match each of Lydia's 6 skins' leg/tights and shoe colors!
    const LEG_STYLES = {
      classic: { legFar: '#f2ceb4', legNear: '#ffe2cb', legShade: '#e4bc9f', shoeFar: '#db6e95', shoeNear: '#f082a8', sole: '#fffdf8' },
      wizard: { legFar: '#3c3e46', legNear: '#4b4d56', legShade: '#2f3138', shoeFar: '#4c3b66', shoeNear: '#624d82', sole: '#e8e4f0' },
      rapunzel: { legFar: '#f2ceb4', legNear: '#ffe2cb', legShade: '#e4bc9f', shoeFar: '#9a6bb8', shoeNear: '#b584d4', sole: '#fff7fc' },
      elsa: { legFar: '#dceff8', legNear: '#ebf6fc', legShade: '#c4dfee', shoeFar: '#5ca9d6', shoeNear: '#79c2ec', sole: '#f2fbff' },
      rainbow: { legFar: '#f7e6cf', legNear: '#fff4e3', legShade: '#e6cfa8', shoeFar: '#e0725c', shoeNear: '#f58c76', sole: '#fffdf8' },
      aurora: { legFar: '#efd6e0', legNear: '#fbe8f0', legShade: '#dfbecb', shoeFar: '#d15a89', shoeNear: '#ea74a3', sole: '#fff5f9' }
    };
    const ls = LEG_STYLES[skin] || LEG_STYLES.classic;

    // 1. Seated bent legs & shoes hanging naturally over the front-left edge of her seat cushion (like Mom & Dad!)
    ctx.save();
    ctx.translate(seatX, seatY);
    ctx.scale(scale, scale);

    function drawSeatedKidLeg(hipX, hipY, kneeX, kneeY, footX, footY, legFill, legShade, shoeCol) {
      if (Rig2D && typeof Rig2D.drawJointedLimb === 'function') {
        Rig2D.drawJointedLimb(ctx, hipX, hipY, kneeX, kneeY, footX, footY, 7.6, 6.6, 5.6, legFill, legShade, INK, 2.0);
      } else {
        ctx.strokeStyle = legFill;
        ctx.lineWidth = 12;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(hipX, hipY);
        ctx.lineTo(kneeX, kneeY);
        ctx.lineTo(footX, footY);
        ctx.stroke();
      }
      // Cute rounded storybook shoe facing left (-x)
      P.fillStrokeRounded(ctx, footX - 18, footY - 3, 25, 13, 6, shoeCol, INK, 1.9);
      ctx.fillStyle = ls.sole;
      ctx.fillRect(footX - 16.5, footY + 6.2, 22, 3.0);
    }

    // Far leg (slightly forward-left) & Near leg (slightly back-right)
    drawSeatedKidLeg(-12, -26, -46, -24, -48, 16, ls.legFar, ls.legShade, ls.shoeFar);
    drawSeatedKidLeg(-2, -23, -36, -21, -38, 21, ls.legNear, ls.legShade, ls.shoeNear);
    ctx.restore();

    // 2. Clipped upper body + skirt/dress resting naturally ON TOP of the seat cushion!
    const seatedAnim = plot.napAnimating ? 'idle' : ((state.lydia && state.lydia.animState) || 'idle');
    const proxyState = Object.assign({}, state, {
      lydia: Object.assign({}, state.lydia, {
        x: 0,
        y: C.WALK_Y,
        faceDir: -1,
        animState: seatedAnim === 'walk' ? 'idle' : seatedAnim,
        walkPhase: 0,
        motion: { speedNorm: 0, lean: 0, hairLag: 0, skirtSway: 0 }
      })
    });

    ctx.save();
    // Clip cleanly right at seat cushion surface so dress hem rests over her seated thighs!
    ctx.beginPath();
    ctx.rect(seatX - 110, seatY - 260, 220, 240);
    ctx.clip();

    ctx.translate(seatX - 4, seatY + 28);
    ctx.scale(scale, scale);
    ctx.translate(0, -C.WALK_Y);
    Chars.drawLydia(ctx, proxyState, t, {});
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

    const nightMix = clamp01(plot.nightMix || 0);
    const sunriseMix = clamp01(plot.sunriseMix || 0);

    ctx.save();

    // Gentle joyful takeoff climb tilt & subtle cabin float!
    if (plot.takeoffAnimating) {
      const bounce = Math.sin(time * 15) * 2.2 * (1 - (plot.takeoffProgress || 0) * 0.5);
      const climbTilt = -0.015 * Math.sin(Math.min(1, plot.takeoffProgress || 0) * Math.PI);
      ctx.translate(C.WIDTH / 2, C.HEIGHT / 2 + bounce);
      ctx.rotate(climbTilt);
      ctx.translate(-C.WIDTH / 2, -C.HEIGHT / 2);
    }

    // 1. Curved Widebody Cabin Interior Wall (smoothly interpolated Day -> Night -> Sunrise!)
    const wallTop = blendDayNightSunrise('#f6efe3', '#2a3258', '#f8e3c8', nightMix, sunriseMix);
    const wallMid = blendDayNightSunrise('#fbf5ea', '#38416b', '#fce8ce', nightMix, sunriseMix);
    const wallBot = blendDayNightSunrise('#eae0d0', '#454e78', '#f2d3b1', nightMix, sunriseMix);
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 560);
    wallGrad.addColorStop(0, wallTop);
    wallGrad.addColorStop(0.52, wallMid);
    wallGrad.addColorStop(1, wallBot);
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, C.WIDTH, 560);

    // Subtle diagonal perspective fuselage ribs
    ctx.strokeStyle = nightMix > 0.5 ? 'rgba(200, 212, 255, 0.09)' : 'rgba(130, 118, 105, 0.14)';
    ctx.lineWidth = 2;
    [206, 368, 522, 666, 804, 956].forEach(function (rx) {
      ctx.beginPath();
      ctx.moveTo(rx, 132);
      ctx.lineTo(rx - 18, 540);
      ctx.stroke();
    });

    // 2. Curved Perspective Overhead Luggage Bins & Mood Lighting Strip
    const binTop = blendDayNightSunrise('#ebe2d3', '#21294a', '#f2dcbf', nightMix, sunriseMix);
    const binBot = blendDayNightSunrise('#f8f2e7', '#333d66', '#faead3', nightMix, sunriseMix);
    const binGrad = ctx.createLinearGradient(0, 0, 0, 152);
    binGrad.addColorStop(0, binTop);
    binGrad.addColorStop(1, binBot);
    ctx.fillStyle = binGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(C.WIDTH, 0);
    ctx.lineTo(C.WIDTH, 154);
    ctx.quadraticCurveTo(640, 130, 0, 122);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Overhead bin dividers, reading light pods & latches
    const latchCol = blendDayNightSunrise('#d2dae2', '#58648f', '#d9d4cc', nightMix, sunriseMix);
    [210, 445, 680, 910, 1110].forEach(function (bx, i) {
      const lipY = 124 + i * 6;
      ctx.strokeStyle = nightMix > 0.5 ? 'rgba(18, 22, 42, 0.6)' : 'rgba(90, 78, 70, 0.34)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(bx + 12, 8);
      ctx.lineTo(bx, lipY);
      ctx.stroke();
      P.fillStrokeRounded(ctx, bx - 120, lipY - 34, 34, 11, 5, latchCol, C.INK, 1.4);
      // Warm soft overhead reading light dots (brighter at night!)
      if (nightMix > 0.15) {
        ctx.fillStyle = 'rgba(255, 240, 185, ' + (0.65 * nightMix).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(bx - 64, lipY + 6, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Recessed mood light strip along lower bin lip
    const stripCol = blendDayNightSunrise('#fff0c2', '#8cb5ff', '#ffd58a', nightMix, sunriseMix);
    ctx.strokeStyle = stripCol;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(12, 126);
    ctx.quadraticCurveTo(640, 134, C.WIDTH - 12, 158);
    ctx.stroke();

    // Smoothly fading ceiling starlight during Night Nap!
    if (nightMix > 0.02) {
      ctx.save();
      for (let i = 0; i < CABIN_STARS.length; i++) {
        const st = CABIN_STARS[i];
        const tw = (0.38 + 0.62 * Math.sin(time * 2.6 + st.phase)) * nightMix;
        ctx.fillStyle = 'rgba(255, 246, 198, ' + tw.toFixed(3) + ')';
        if (i % 4 === 0 && P && typeof P.drawFourPointStar === 'function') {
          P.drawFourPointStar(ctx, st.x, st.y, st.r * 2.0, ctx.fillStyle);
        } else {
          ctx.beginPath();
          ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 3. Five Receding Oval Airplane Windows at natural eye-level beside seated passengers (NO airplane wing!)
    const windows = [
      { x: 118, y: 294, rx: 52, ry: 68 },
      { x: 282, y: 295, rx: 50, ry: 65 },
      { x: 438, y: 296, rx: 47, ry: 62 },
      { x: 584, y: 297, rx: 43, ry: 57 },
      { x: 718, y: 298, rx: 38, ry: 52 }
    ];
    for (let i = 0; i < windows.length; i++) {
      const win = windows[i];
      drawWindowExterior(ctx, win.x, win.y, win.rx, win.ry, i, plot, time);
    }

    // Right-back cabin galley curtain & illuminated Seatbelt Sign
    const curtainCol = blendDayNightSunrise('#324d78', '#1f2b4a', '#3a5078', nightMix, sunriseMix);
    P.fillStrokeRounded(ctx, 1172, 166, 114, 380, 8, curtainCol, C.INK, 2.2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2.4;
    for (let fx = 1192; fx < 1272; fx += 20) {
      ctx.beginPath();
      ctx.moveTo(fx, 174);
      ctx.lineTo(fx - 4, 538);
      ctx.stroke();
    }

    // Overhead illuminated Seatbelt indicator plaque above rear bulkhead
    P.fillStrokeRounded(ctx, 986, 172, 134, 36, 10, '#263a60', C.INK, 2.0);
    ctx.fillStyle = plot.seatbeltDone ? '#7ae596' : '#ffd85c';
    ctx.beginPath();
    ctx.arc(1053, 190, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Warm dado trim rail along cabin wall right below the lowered windows
    ctx.fillStyle = blendDayNightSunrise('#6b95ba', '#3b4b73', '#809bb8', nightMix, sunriseMix);
    ctx.fillRect(0, 384, 1172, 14);
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 384); ctx.lineTo(1172, 384);
    ctx.moveTo(0, 398); ctx.lineTo(1172, 398);
    ctx.stroke();

    // 4. Perspective Slate-Blue Cabin Carpet Floor & Aisle Guide Lights
    const floorTop = blendDayNightSunrise('#5c799e', '#232f4c', '#687e9e', nightMix, sunriseMix);
    const floorBot = blendDayNightSunrise('#3c5678', '#172038', '#4a5f7d', nightMix, sunriseMix);
    const floorGrad = ctx.createLinearGradient(0, 520, 0, C.HEIGHT);
    floorGrad.addColorStop(0, floorTop);
    floorGrad.addColorStop(1, floorBot);
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 520, C.WIDTH, C.HEIGHT - 520);
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, 520); ctx.lineTo(C.WIDTH, 520);
    ctx.stroke();

    // Perspective aisle carpet stripe leading toward the right rear galley
    ctx.fillStyle = nightMix > 0.5 ? 'rgba(255, 255, 255, 0.04)' : 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.moveTo(760, 720);
    ctx.lineTo(950, 520);
    ctx.lineTo(1175, 520);
    ctx.lineTo(1180, 720);
    ctx.closePath();
    ctx.fill();

    // Glowing floor aisle guide lights
    for (let g = 0; g < 6; g++) {
      const gu = g / 5;
      const gx = 790 + gu * 172;
      const gy = 698 - gu * 168;
      ctx.fillStyle = nightMix > 0.2 ? 'rgba(255, 232, 138, ' + (0.55 + 0.4 * nightMix).toFixed(2) + ')' : 'rgba(255, 244, 194, 0.55)';
      P.roundedRect(ctx, gx, gy, 22 - gu * 6, 4.5, 2);
      ctx.fill();
    }

    // 5. FAR BACK ROWS (behind our family, with soft blurred geometric passenger silhouettes!)
    const backRows = [
      // Furthest back row (smallest)
      { x: 836, y: 468, s: 0.62, pc: '#d2bfcc', ps: '#a896a4' },
      { x: 922, y: 492, s: 0.66, pc: '#bfd0d9', ps: '#94a8b5' },
      // Second back row (just behind family)
      { x: 742, y: 494, s: 0.72, pc: '#d9cbbd', ps: '#b3a192' },
      { x: 842, y: 522, s: 0.76, pc: '#c6c0d8', ps: '#9a93b2' },
      { x: 944, y: 552, s: 0.80, pc: '#d6c1be', ps: '#ae9693' }
    ];
    for (let i = 0; i < backRows.length; i++) {
      const br = backRows[i];
      drawSideSeatBack(ctx, br.x, br.y, br.s, nightMix, sunriseMix);
      drawSilhouettePassenger(ctx, br.x - 10 * br.s, br.y - 6 * br.s, br.s * 0.94, br.pc, br.ps, 0.56);
    }

    // 6 & 7. DEPTH-SORTED FRONT ROW + HERO FAMILY 3-SEAT ROW (True back-to-front Y painter's order!)
    //    Front Window (530) -> Lydia (536) -> Front Middle (570) -> Mom (576) -> Front Aisle (614) -> Dad (618)
    //    This ensures closer foreground chairs cleanly occlude Lydia's meal tray and legs!
    const highlightSeat = Boolean(plot.mealDone && !plot.routeMapDone && !plot.napAnimating);
    const chars = state && state.characters ? state.characters : {};
    const blanketOn = Boolean(plot.napAnimating || plot.napDone);

    // --- DEPTH LAYER 1 (WINDOW): FRONT WINDOW SEAT (y=530) -> LYDIA (y=536) ---
    drawFrontSeatback(ctx, 232, 530, 0.80, {
      nightMix: nightMix,
      sunriseMix: sunriseMix,
      time: time,
      highlightSeat: highlightSeat,
      passengerColor: '#cbd4df',
      passengerShade: '#9aa7b8'
    });

    const lydiaSeatX = 508;
    const lydiaSeatY = 536;
    const lydiaSeatScale = 0.80;
    drawSideSeatBack(ctx, lydiaSeatX, lydiaSeatY, lydiaSeatScale, nightMix, sunriseMix);
    drawSeatedLydiaInCabin(ctx, state, lydiaSeatX, lydiaSeatY, lydiaSeatScale, time);
    drawSideSeatFront(ctx, lydiaSeatX, lydiaSeatY, lydiaSeatScale, {
      time: time,
      nightMix: nightMix,
      sunriseMix: sunriseMix,
      seatbeltDone: Boolean(plot.seatbeltDone),
      showUnbuckled: !plot.seatbeltDone,
      mealServed: Boolean(plot.mealServed),
      trayColor: '#f28b82',
      blanketOn: blanketOn,
      blanketTop: '#ffbfd8',
      blanketBot: '#f28bb5',
      blanketCuff: '#ffe4ef',
      blanketStars: true
    });

    // --- DEPTH LAYER 2 (MIDDLE): FRONT MIDDLE SEAT (y=570) -> MOM (y=576) ---
    drawFrontSeatback(ctx, 326, 570, 0.87, {
      nightMix: nightMix,
      sunriseMix: sunriseMix,
      time: time,
      highlightSeat: false,
      passengerColor: '#decac2',
      passengerShade: '#b59d94'
    });

    const momSeatX = 626;
    const momSeatY = 576;
    const momSeatScale = 0.86;
    drawSideSeatBack(ctx, momSeatX, momSeatY, momSeatScale, nightMix, sunriseMix);
    const mom = chars.mom;
    if (mom && mom.room === 'cabin_flight' && Chars && typeof Chars.drawMom === 'function') {
      const mSpeech = Skel ? Skel.getSpeakerSpeech(state, 'mom') : null;
      const mPose = plot.napAnimating ? 'sit' : (mom.pose || 'sit');
      Chars.drawCharacterWithSkinMagic(ctx, state, 'mom', momSeatX - 8, momSeatY + 24, time, function () {
        ctx.save();
        ctx.translate(momSeatX - 8, momSeatY + 28);
        ctx.scale(momSeatScale, momSeatScale);
        Chars.drawMom(ctx, 0, 0, -1, mPose, time, { speech: mSpeech, state: state, charId: 'mom', noShadow: true });
        ctx.restore();
      });
    }
    drawSideSeatFront(ctx, momSeatX, momSeatY, momSeatScale, {
      time: time,
      nightMix: nightMix,
      sunriseMix: sunriseMix,
      seatbeltDone: Boolean(plot.seatbeltDone),
      mealServed: Boolean(plot.mealServed),
      trayColor: '#e86f60',
      blanketOn: blanketOn,
      blanketTop: '#d7c5f0',
      blanketBot: '#a78fd0',
      blanketCuff: '#efe7fa'
    });

    // --- DEPTH LAYER 3 (AISLE): FRONT AISLE SEAT (y=614, occludes Lydia's tray/legs!) -> DAD (y=618) ---
    drawFrontSeatback(ctx, 428, 614, 0.94, {
      nightMix: nightMix,
      sunriseMix: sunriseMix,
      time: time,
      highlightSeat: false,
      passengerColor: '#c4d4cc',
      passengerShade: '#95ab9f'
    });

    // Folded pink starry blanket waiting cleanly beside Lydia's seat when routeMapDone && !napDone!
    if (plot.routeMapDone && !plot.napDone && !plot.napAnimating) {
      drawFoldedPinkBlanketProp(ctx, 492, 492, time, true);
    }

    const dadSeatX = 752;
    const dadSeatY = 618;
    const dadSeatScale = 0.92;
    drawSideSeatBack(ctx, dadSeatX, dadSeatY, dadSeatScale, nightMix, sunriseMix);
    const dad = chars.dad;
    if (dad && dad.room === 'cabin_flight' && Chars && typeof Chars.drawDad === 'function') {
      const dSpeech = Skel ? Skel.getSpeakerSpeech(state, 'dad') : null;
      const dPose = plot.napAnimating ? 'sit' : (dad.pose || 'sit');
      Chars.drawCharacterWithSkinMagic(ctx, state, 'dad', dadSeatX - 10, dadSeatY + 24, time, function () {
        ctx.save();
        ctx.translate(dadSeatX - 10, dadSeatY + 30);
        ctx.scale(dadSeatScale, dadSeatScale);
        Chars.drawDad(ctx, 0, 0, -1, dPose, time, { speech: dSpeech, state: state, charId: 'dad', noShadow: true });
        ctx.restore();
      });
    }
    drawSideSeatFront(ctx, dadSeatX, dadSeatY, dadSeatScale, {
      time: time,
      nightMix: nightMix,
      sunriseMix: sunriseMix,
      seatbeltDone: Boolean(plot.seatbeltDone),
      mealServed: Boolean(plot.mealServed),
      trayColor: '#5c96c7',
      blanketOn: blanketOn,
      blanketTop: '#9fcaf0',
      blanketBot: '#6a9fd0',
      blanketCuff: '#dbeeff'
    });

    // 8. FLIGHT ATTENDANT ACTIVELY PUSHING THE MEAL CART UP THE AISLE!
    const att = chars.flightAttendant;
    const attX = att && att.x != null ? att.x : 1125;
    const showCart = Boolean(plot.mealCartReady && !plot.napDone && !plot.napAnimating);
    if (showCart) {
      // Cart sits directly in front of the Flight Attendant's hands as she walks forward!
      const cartX = Math.round(attX - 154);
      drawCabinMealCart(ctx, cartX, 456, time);
    }

    if (att && att.room === 'cabin_flight' && L8Chars && typeof L8Chars.drawFlightAttendant === 'function') {
      const aFace = att.faceDir != null ? att.faceDir : -1;
      const aPose = att.pose || 'wave';
      const aSpeech = Skel ? Skel.getSpeakerSpeech(state, 'flightAttendant') : null;
      L8Chars.drawFlightAttendant(ctx, attX, 636, aFace, aPose, time, {
        withSkinMagic: true,
        walking: Boolean(att.walking),
        walkPhase: att.walkPhase || 0,
        speech: aSpeech,
        state: state,
        charId: 'flightAttendant'
      });
    }

    // 9. FOREGROUND SOFT BLURRED SILHOUETTE SEATS (left & right corners for rich cabin depth!)
    ctx.save();
    // Bottom-left foreground passenger silhouette
    drawSideSeatBack(ctx, 56, 658, 1.05, nightMix, sunriseMix);
    drawSilhouettePassenger(ctx, 42, 652, 1.05, '#c6b4ba', '#98858d', 0.72);
    // Bottom-right aisle edge blurred foreground passenger shoulder
    drawSideSeatBack(ctx, 1236, 686, 1.05, nightMix, sunriseMix);
    drawSilhouettePassenger(ctx, 1218, 678, 1.05, '#c9bfb5', '#9d9288', 0.68);
    ctx.restore();

    // 10. Smooth Ambient Lighting Wash (Gentle starry night dimness & warm golden sunrise rays!)
    if (nightMix > 0.01) {
      ctx.fillStyle = 'rgba(18, 26, 62, ' + (0.22 * nightMix).toFixed(3) + ')';
      ctx.fillRect(0, 0, C.WIDTH, C.HEIGHT);
    }
    if (sunriseMix > 0.01) {
      const sunWash = ctx.createLinearGradient(120, 120, 960, 640);
      sunWash.addColorStop(0, 'rgba(255, 224, 138, ' + (0.26 * sunriseMix).toFixed(3) + ')');
      sunWash.addColorStop(1, 'rgba(255, 194, 120, ' + (0.04 * sunriseMix).toFixed(3) + ')');
      ctx.fillStyle = sunWash;
      ctx.fillRect(0, 0, C.WIDTH, C.HEIGHT);
    }

    ctx.restore();
  }

  /* =========================================================================
   * ROOM 2: BEIJING ARRIVAL BAGGAGE HALL (`beijing_baggage`)
   * - Target suitcase matches Level 7: Mint-Blue Hardshell + Airplane & Panda!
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

    // Glowing aura around family mint-blue Airplane+Panda suitcase!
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
      // Exact Level 7 mint-blue hardshell ridges + Airplane & Panda stickers!
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.lineWidth = 2.0;
      [-23, -13].forEach(function (ry) {
        ctx.beginPath();
        ctx.moveTo(-22, ry);
        ctx.lineTo(22, ry);
        ctx.stroke();
      });
      drawMiniAirplaneSticker(ctx, -12, -14, 0.88, INK);
      drawMiniPandaSticker(ctx, 13, -11, 0.88, INK);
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
    ctx.fillStyle = '#c88d68';
    ctx.beginPath();
    ctx.moveTo(760, 328);
    ctx.quadraticCurveTo(860, 294, 960, 328);
    ctx.closePath();
    ctx.fill();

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

    // Terminal Glass Curtain Wall Mullions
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
    [42, C.WIDTH - 92].forEach(function (px) {
      P.fillStrokeRounded(ctx, px, 64, 50, 458, 8, '#cf453c', C.INK, 2.4);
      ctx.fillStyle = '#f2c352';
      ctx.fillRect(px + 6, 86, 38, 12);
      ctx.fillRect(px + 6, 488, 38, 14);
    });

    P.fillStrokeRounded(ctx, 210, 44, 860, 74, 24, '#d94b40', C.INK, 2.8);
    P.fillStrokeRounded(ctx, 224, 54, 832, 54, 16, '#c73a32', '#f5cb5c', 2.6);
    ctx.fillStyle = '#fff5cc';
    ctx.font = '800 32px ' + C.FONT_FAMILY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('欢迎来到北京 · BEIJING', C.WIDTH / 2, 82);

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

    ctx.strokeStyle = 'rgba(130, 108, 82, 0.14)';
    ctx.lineWidth = 1.6;
    for (let tx = 80; tx < C.WIDTH; tx += 150) {
      ctx.beginPath();
      ctx.moveTo(tx, 518);
      ctx.lineTo(tx - 60, C.HEIGHT);
      ctx.stroke();
    }

    // 4. Large Animated Oval Baggage Claim Carousel
    const CX = 792;
    const CY = 508;
    const RX = 278;
    const RY = 66;

    ctx.fillStyle = 'rgba(59, 46, 53, 0.18)';
    ctx.beginPath();
    ctx.ellipse(CX, CY + 24, RX + 44, RY + 24, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#aebbc7';
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(CX, CY + 14, RX + 38, RY + 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#3f4754';
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(CX, CY, RX + 36, RY + 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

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

    ctx.fillStyle = '#dfe7ee';
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(CX, CY - 2, RX - 42, RY - 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    P.fillStrokeRounded(ctx, CX - 6, CY - 122, 12, 114, 4, '#8d9ca8', C.INK, 2.0);
    P.fillStrokeRounded(ctx, CX - 78, CY - 156, 156, 44, 12, '#d94b40', C.INK, 2.4);
    ctx.fillStyle = '#fff7d6';
    ctx.font = '800 20px ' + C.FONT_FAMILY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🧳 8号行李转盘', CX, CY - 134);

    // Gliding colorful suitcases — TARGET is exact Level 7 Mint-Blue + Airplane & Panda!
    const hallBags = [
      { id: 'target', isTarget: true, body: '#59b9e6', shade: '#3e98ca', off: 0.55 },
      { id: 'coral', isTarget: false, body: '#f28b82', shade: '#d46b62', trim: '#fff4e0', off: 1.60 },
      { id: 'mint', isTarget: false, body: '#7fd1b9', shade: '#5db39a', trim: '#eefcf7', off: 2.65 },
      { id: 'yellow', isTarget: false, body: '#f5d262', shade: '#dbb13c', trim: '#fff8db', off: 3.70 },
      { id: 'lavender', isTarget: false, body: '#b79ae0', shade: '#9273bf', trim: '#f5eeff', off: 4.75 },
      { id: 'orange', isTarget: false, body: '#f5a65b', shade: '#d6843c', trim: '#fff3e0', off: 5.80 }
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

    // Once found, family's mint-blue Airplane+Panda suitcase stands proudly beside Dad & Mom!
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
   * FOREGROUND OVERLAYS (Floating Dream Zz + Gentle Sparkle Task Guides)
   * ======================================================================= */
  function renderForeground(ctx, state, t) {
    const P = window.LydiaGame.Art.Primitives;
    const INK = window.LydiaGame.Constants.INK;
    const plot = (state && state.plot) || {};
    const time = t || 0;
    const room = state && state.currentRoom;

    if (room === 'cabin_flight') {
      // Gentle floating Z z dream bubbles rising above Lydia in her window seat!
      if (plot.napAnimating) {
        ctx.save();
        ctx.fillStyle = '#fff5b8';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.font = '800 24px ' + window.LydiaGame.Constants.FONT_FAMILY;
        for (let z = 0; z < 3; z++) {
          const cycle = (time * 0.72 + z * 0.33) % 1;
          const zx = 492 + cycle * 36 + Math.sin(time * 3 + z) * 5;
          const zy = 368 - cycle * 74;
          ctx.globalAlpha = Math.sin(cycle * Math.PI);
          ctx.strokeText(z === 0 ? 'Z' : 'z', zx, zy);
          ctx.fillText(z === 0 ? 'Z' : 'z', zx, zy);
        }
        ctx.restore();
      }

      // Gentle ambient golden sparkles guiding kids to the next fun cabin activity!
      if (P && typeof P.drawSparkles === 'function' && !plot.takeoffAnimating && !plot.napAnimating && !plot.cartWalkingIn) {
        if (!plot.seatbeltDone) {
          P.drawSparkles(ctx, 496, 488, 44, time);
        } else if (plot.mealCartReady && !plot.mealDone) {
          const att = state.characters && state.characters.flightAttendant;
          const cartX = Math.round(((att && att.x != null ? att.x : 1042) - 154) + 64);
          P.drawSparkles(ctx, cartX, 512, 46, time);
        } else if (plot.mealDone && !plot.routeMapDone) {
          P.drawSparkles(ctx, 248, 434, 44, time);
        } else if (plot.routeMapDone && !plot.napDone) {
          P.drawSparkles(ctx, 492, 492, 44, time);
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
    renderForeground: renderForeground,
    drawMiniAirplaneSticker: drawMiniAirplaneSticker,
    drawMiniPandaSticker: drawMiniPandaSticker
  };
})();
