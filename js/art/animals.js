(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Art = window.LydiaGame.Art || {};

  const LINE = '#3a2d28';

  function isBlinking(t, seed) {
    const p = ((t || 0) + (seed || 0)) % 4.3;
    return p > 4.14;
  }

  // Safely fill, optionally clip & paint interior details, then re-trace & stroke the outer contour.
  function fillClipStroke(ctx, traceFn, fillStyle, insideFn, lineWidth, strokeColor) {
    ctx.beginPath();
    traceFn();
    ctx.fillStyle = fillStyle;
    ctx.fill();
    if (insideFn) {
      ctx.save();
      ctx.beginPath();
      traceFn();
      ctx.clip();
      insideFn();
      ctx.restore();
    }
    ctx.beginPath();
    traceFn();
    ctx.strokeStyle = strokeColor || LINE;
    ctx.lineWidth = lineWidth != null ? lineWidth : 2.0;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function drawGlossyEye(ctx, x, y, rx, ry, opts) {
    const o = opts || {};
    ctx.save();
    if (o.blink) {
      ctx.strokeStyle = o.iris || '#2e221d';
      ctx.lineWidth = o.blinkLw || 2.3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(x, y + ry * 0.12, rx * 0.92, Math.PI * 1.14, Math.PI * 1.86);
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (o.ring) {
      ctx.fillStyle = o.ring;
      ctx.beginPath();
      ctx.ellipse(x, y, rx * 1.24, ry * 1.24, 0, 0, Math.PI * 2);
      ctx.fill();
      if (o.ringStroke) {
        ctx.strokeStyle = o.ringStroke;
        ctx.lineWidth = o.ringLw || 1.25;
        ctx.stroke();
      }
    }
    ctx.fillStyle = o.iris || '#2e211b';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, o.rot || 0, 0, Math.PI * 2);
    ctx.fill();
    if (o.pupilColor) {
      ctx.fillStyle = o.pupilColor;
      ctx.beginPath();
      ctx.ellipse(x + rx * 0.08, y - ry * 0.04, rx * 0.56, ry * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - rx * 0.28, y - ry * 0.28, Math.max(1.2, rx * 0.38), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.arc(x + rx * 0.3, y + ry * 0.26, Math.max(0.75, rx * 0.19), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSoftBlush(ctx, x, y, rx, ry, color) {
    ctx.save();
    ctx.fillStyle = color || 'rgba(239, 134, 132, 0.42)';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawWSmileOrOpen(ctx, mx, my, mouthOpen, phase, color, opts) {
    const o = opts || {};
    if (mouthOpen > 0.12) {
      const Rig2D = window.LydiaGame.Art.Rig2D;
      Rig2D.drawExpressiveMouth(ctx, mx, my, 'smile', mouthOpen, color, {
        phase: phase || 0,
        openW: o.openW || 6.4,
        openH: o.openH || 5.2,
        openFill: o.openFill || '#9a3e46',
        tongueFill: o.tongueFill || '#eb868f',
        openLw: o.lw || 1.45,
        openOffsetY: o.openOffsetY || 1.2
      });
      return;
    }
    const hw = o.halfW || 4.8;
    const dip = o.dip || 2.8;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = o.lw || 1.65;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(mx - hw, my - 0.6);
    ctx.quadraticCurveTo(mx - hw * 0.45, my + dip, mx, my - 0.2);
    ctx.quadraticCurveTo(mx + hw * 0.45, my + dip, mx + hw, my - 0.6);
    ctx.stroke();
    ctx.restore();
  }

  function drawAnimalGlasses(ctx, lx, ly, rx, ry, lensRx, lensRy) {
    ctx.save();
    ctx.strokeStyle = '#6b4a2f';
    ctx.lineWidth = 2.2;
    ctx.fillStyle = 'rgba(220, 244, 255, 0.26)';
    ctx.beginPath();
    ctx.ellipse(lx, ly, lensRx, lensRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(rx, ry, lensRx, lensRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const midX = (lx + rx) * 0.5;
    const midY = (ly + ry) * 0.5 - 1.2;
    ctx.beginPath();
    ctx.moveTo(lx + lensRx - 0.5, ly - 0.2);
    ctx.quadraticCurveTo(midX, midY - 2.2, rx - lensRx + 0.5, ry - 0.2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    [[lx, ly], [rx, ry]].forEach(function (pt) {
      ctx.beginPath();
      ctx.moveTo(pt[0] - lensRx * 0.45, pt[1] + lensRy * 0.15);
      ctx.lineTo(pt[0] - lensRx * 0.05, pt[1] - lensRy * 0.42);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawToeFoot(ctx, x, y, w, h, color, shade, splitCount) {
    fillClipStroke(
      ctx,
      function () { ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2); },
      color,
      shade ? function () {
        ctx.fillStyle = shade;
        ctx.fillRect(x - w - 1, y + h * 0.15, w * 2 + 2, h);
      } : null,
      1.9
    );
    ctx.save();
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.25;
    ctx.lineCap = 'round';
    for (let i = 1; i <= (splitCount || 2); i++) {
      const tx = x - w * 0.36 + i * (w * 0.52);
      ctx.beginPath();
      ctx.moveTo(tx, y - h * 0.08);
      ctx.lineTo(tx + 0.4, y + h * 0.68);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 1. FROG — organic sitting leaf-green frog with bent knees, splayed webbed toes & glossy eye hoods
  function drawFrog(ctx, t, speech, blink, wearsGlasses, wearsCrown) {
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const breathY = Math.sin(t * 3.1) * 1.4;

    const drawWebbedFoot = function (fx, fy, flipX, scale) {
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(flipX * scale, scale);
      // Clean webbed silhouette + 3 splayed rounded toes
      fillClipStroke(
        ctx,
        function () {
          ctx.moveTo(-4, -2.5);
          ctx.quadraticCurveTo(5, -4.2, 16, -6.5);
          ctx.quadraticCurveTo(19, -6.2, 17, -3.5);
          ctx.quadraticCurveTo(12, -2, 20, -0.5);
          ctx.quadraticCurveTo(22.5, 0.8, 19.5, 2.5);
          ctx.quadraticCurveTo(12, 2.2, 15, 5.5);
          ctx.quadraticCurveTo(15.5, 7.6, 12.2, 7.2);
          ctx.quadraticCurveTo(5, 4.8, -4, 3);
          ctx.closePath();
        },
        '#95c665',
        null,
        1.85
      );
      ctx.restore();
    };

    // Far splayed webbed hind foot & bent thigh
    drawWebbedFoot(21, -3, 1, 0.84);
    fillClipStroke(
      ctx,
      function () {
        ctx.moveTo(9, -29 + breathY);
        ctx.bezierCurveTo(29, -39 + breathY, 39, -22 + breathY, 27, -4);
        ctx.quadraticCurveTo(16, -2, 12, -16 + breathY);
        ctx.closePath();
      },
      '#73ab4b',
      function () {
        ctx.fillStyle = 'rgba(66, 112, 42, 0.30)';
        ctx.beginPath(); ctx.ellipse(26, -24 + breathY, 3.8, 2.5, -0.3, 0, Math.PI * 2); ctx.fill();
      },
      2.0
    );

    // Near splayed webbed hind foot & bent thigh
    drawWebbedFoot(-21, -3, -1, 0.94);
    const thighGrad = ctx.createLinearGradient(-34, -36, -6, -6);
    thighGrad.addColorStop(0, '#9bd06d');
    thighGrad.addColorStop(0.65, '#7bb452');
    thighGrad.addColorStop(1, '#5e923c');
    fillClipStroke(
      ctx,
      function () {
        ctx.moveTo(-10, -31 + breathY);
        ctx.bezierCurveTo(-30, -40 + breathY, -40, -21 + breathY, -28, -4);
        ctx.quadraticCurveTo(-18, -2, -15, -17 + breathY);
        ctx.closePath();
      },
      thighGrad,
      function () {
        ctx.fillStyle = 'rgba(66, 112, 42, 0.34)';
        ctx.beginPath(); ctx.ellipse(-28, -26 + breathY, 4.2, 2.8, 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-22, -16 + breathY, 3.0, 2.0, -0.2, 0, Math.PI * 2); ctx.fill();
      },
      2.0
    );

    // Plump sitting pear-shaped body with clean cream belly
    const bodyGrad = ctx.createLinearGradient(-24, -52, 26, -6);
    bodyGrad.addColorStop(0, '#92c962');
    bodyGrad.addColorStop(0.6, '#76ae4e');
    bodyGrad.addColorStop(1, '#5c913b');
    fillClipStroke(
      ctx,
      function () {
        ctx.moveTo(-20, -48 + breathY);
        ctx.bezierCurveTo(-28, -32 + breathY, -25, -8, -10, -4);
        ctx.quadraticCurveTo(4, -1, 18, -5);
        ctx.bezierCurveTo(28, -12, 27, -34 + breathY, 18, -48 + breathY);
        ctx.closePath();
      },
      bodyGrad,
      function () {
        ctx.fillStyle = 'rgba(66, 112, 42, 0.28)';
        [[-17, -34], [-18, -22], [18, -30], [17, -18]].forEach(function (sp) {
          ctx.beginPath(); ctx.ellipse(sp[0], sp[1] + breathY, 3.6, 2.4, 0.25, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = '#f4f2d8';
        ctx.beginPath();
        ctx.moveTo(-10, -45 + breathY);
        ctx.bezierCurveTo(-18, -28 + breathY, -16, -6, 3, -4);
        ctx.bezierCurveTo(20, -5, 22, -26 + breathY, 13, -45 + breathY);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(206, 212, 166, 0.42)';
        ctx.beginPath(); ctx.ellipse(3, -8, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
      },
      2.05
    );

    // Cute gently curved front arms seamlessly connected to shoulders + splayed 3-fingered webbed hands
    const drawArm = function (sx, hx, handFlip) {
      ctx.save();
      ctx.fillStyle = '#89bf5d';
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1.85;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(sx - 3.6, -37 + breathY);
      ctx.quadraticCurveTo(hx - 4.5, -20 + breathY, hx - 3.0, -4);
      ctx.lineTo(hx + 3.2, -4);
      ctx.quadraticCurveTo(hx + 4.5, -20 + breathY, sx + 3.6, -36 + breathY);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(sx - 3.6, -37 + breathY);
      ctx.quadraticCurveTo(hx - 4.5, -20 + breathY, hx - 3.0, -4);
      ctx.moveTo(hx + 3.2, -4);
      ctx.quadraticCurveTo(hx + 4.5, -20 + breathY, sx + 3.6, -36 + breathY);
      ctx.stroke();
      ctx.restore();
      // Clean little splayed 3-fingered frog hand
      fillClipStroke(
        ctx,
        function () {
          ctx.moveTo(hx - 3.2, -5);
          ctx.quadraticCurveTo(hx - 8.5 * handFlip, -2.5, hx - 9.2 * handFlip, -0.5);
          ctx.quadraticCurveTo(hx - 8.0 * handFlip, 1.8, hx - 3.5 * handFlip, -0.5);
          ctx.quadraticCurveTo(hx - 1.5 * handFlip, 2.5, hx + 1.2 * handFlip, 2.4);
          ctx.quadraticCurveTo(hx + 3.2 * handFlip, 2.0, hx + 3.5 * handFlip, -0.5);
          ctx.quadraticCurveTo(hx + 8.0 * handFlip, 1.6, hx + 9.2 * handFlip, -0.5);
          ctx.quadraticCurveTo(hx + 8.4 * handFlip, -2.8, hx + 3.2, -5);
          ctx.closePath();
        },
        '#95c665',
        null,
        1.75
      );
    };
    drawArm(-10, -10.5, -1);
    drawArm(13, 12.5, 1);

    // Sculpted wide frog head with raised rounded eye hoods
    const headY = breathY * 0.9;
    const headGrad = ctx.createLinearGradient(-26, -78, 28, -42);
    headGrad.addColorStop(0, '#a3d375');
    headGrad.addColorStop(0.55, '#82ba56');
    headGrad.addColorStop(1, '#669d42');
    fillClipStroke(
      ctx,
      function () {
        ctx.moveTo(-26, -54 + headY);
        ctx.bezierCurveTo(-28, -68 + headY, -21, -80 + headY, -9, -78 + headY);
        ctx.quadraticCurveTo(2, -73 + headY, 9, -78 + headY);
        ctx.bezierCurveTo(22, -80 + headY, 29, -68 + headY, 28, -54 + headY);
        ctx.bezierCurveTo(29, -42 + headY, 16, -37 + headY, 3, -37 + headY);
        ctx.bezierCurveTo(-13, -37 + headY, -25, -42 + headY, -26, -54 + headY);
        ctx.closePath();
      },
      headGrad,
      function () {
        ctx.fillStyle = '#f4f2d8';
        ctx.beginPath(); ctx.ellipse(2, -40 + headY, 24, 11.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(72, 120, 42, 0.25)';
        ctx.beginPath(); ctx.ellipse(-4, -67 + headY, 3.2, 2.0, -0.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(4, -69 + headY, 2.4, 1.5, 0.2, 0, Math.PI * 2); ctx.fill();
      },
      2.05
    );

    drawGlossyEye(ctx, -11.5, -66.5 + headY, 5.2, 5.8, {
      blink: blink, ring: '#f8f2d4', ringStroke: '#4c3e2c', ringLw: 1.5, iris: '#3b291a', pupilColor: '#1f1612'
    });
    drawGlossyEye(ctx, 13.5, -66.5 + headY, 5.6, 6.2, {
      blink: blink, ring: '#f8f2d4', ringStroke: '#4c3e2c', ringLw: 1.5, iris: '#3b291a', pupilColor: '#1f1612'
    });

    ctx.fillStyle = '#4e7c33';
    ctx.beginPath();
    ctx.ellipse(0, -56 + headY, 1.25, 0.9, -0.25, 0, Math.PI * 2);
    ctx.ellipse(5.5, -56 + headY, 1.25, 0.9, 0.25, 0, Math.PI * 2);
    ctx.fill();
    drawSoftBlush(ctx, -17, -54 + headY, 5.0, 3.1, 'rgba(237, 130, 128, 0.48)');
    drawSoftBlush(ctx, 20.5, -54 + headY, 5.0, 3.1, 'rgba(237, 130, 128, 0.48)');

    if (wearsGlasses) {
      drawAnimalGlasses(ctx, -11.5, -66.5 + headY, 13.5, -66.5 + headY, 9.2, 9.2);
    }

    if ((speech.mouthOpen || 0) > 0.12) {
      Rig2D.drawExpressiveMouth(ctx, 2.5, -49 + headY, 'smile', speech.mouthOpen, '#395a29', {
        phase: speech.phase, openW: 11.0, openH: 6.2, openFill: '#a64d56', tongueFill: '#ee8f96', openLw: 1.6, openOffsetY: 1.6
      });
    } else {
      ctx.strokeStyle = '#334e26';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-18, -50.5 + headY);
      ctx.bezierCurveTo(-7, -45 + headY, 12, -45 + headY, 23, -51 + headY);
      ctx.stroke();
    }

    if (wearsCrown) {
      ctx.save();
      ctx.translate(1, -76.5 + headY);
      const cg = ctx.createLinearGradient(0, -16, 0, 5);
      cg.addColorStop(0, '#fff29c');
      cg.addColorStop(0.55, '#ffd859');
      cg.addColorStop(1, '#d99824');
      ctx.fillStyle = cg;
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1.75;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-11, 3);
      ctx.lineTo(-13.5, -10.5);
      ctx.lineTo(-5.5, -4);
      ctx.lineTo(0, -15);
      ctx.lineTo(5.5, -4);
      ctx.lineTo(13.5, -10.5);
      ctx.lineTo(11, 3);
      ctx.quadraticCurveTo(0, 5.5, -11, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Gleaming center ruby & tiny pearl tips
      ctx.fillStyle = '#ff6584';
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.arc(0, -2.5, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fffdf0';
      [[-13.5, -11.5], [0, -16], [13.5, -11.5]].forEach(function (pt) {
        ctx.beginPath(); ctx.arc(pt[0], pt[1], 1.7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      ctx.restore();
    }
  }

  // 2. CAT — fluffy ginger-orange tabby kitten with cream ruff, stripes, pink-lined ears & swishing tail
  function drawCat(ctx, t, speech, blink, wearsGlasses) {
    const breathY = Math.sin(t * 3.0) * 1.3;
    const tailSway = Math.sin(t * 4.4) * 5.0;

    // Fluffy curled striped tail behind hip
    ctx.save();
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 13.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-16, -12);
    ctx.bezierCurveTo(-36, -6, -42 + tailSway * 0.4, -22, -31 + tailSway, -34);
    ctx.stroke();
    ctx.strokeStyle = '#ebaa5e';
    ctx.lineWidth = 9.5;
    ctx.stroke();
    ctx.strokeStyle = '#fbf3e2';
    ctx.lineWidth = 9.2;
    ctx.beginPath();
    ctx.moveTo(-36 + tailSway * 0.72, -26);
    ctx.quadraticCurveTo(-35 + tailSway * 0.9, -30, -31 + tailSway, -34);
    ctx.stroke();
    ctx.strokeStyle = '#c87731';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-25, -13); ctx.lineTo(-27, -6);
    ctx.moveTo(-33 + tailSway * 0.3, -18); ctx.lineTo(-37 + tailSway * 0.3, -14);
    ctx.stroke();
    ctx.restore();

    drawToeFoot(ctx, -18, -5, 8.8, 5.2, '#f9f1e2', '#e2d3bc', 1);

    // Seated orange tabby body with properly re-traced outer contour
    const bodyGrad = ctx.createLinearGradient(-24, -48, 22, -4);
    bodyGrad.addColorStop(0, '#f3b76f');
    bodyGrad.addColorStop(0.65, '#e39a50');
    bodyGrad.addColorStop(1, '#c97e38');
    fillClipStroke(
      ctx,
      function () {
        ctx.moveTo(-16, -47 + breathY);
        ctx.bezierCurveTo(-28, -34 + breathY, -29, -8, -10, -4);
        ctx.lineTo(18, -4);
        ctx.bezierCurveTo(26, -12, 23, -34 + breathY, 15, -47 + breathY);
        ctx.closePath();
      },
      bodyGrad,
      function () {
        ctx.strokeStyle = '#c9752f';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-25, -31 + breathY); ctx.quadraticCurveTo(-15, -28 + breathY, -10, -25 + breathY);
        ctx.moveTo(-27, -21 + breathY); ctx.quadraticCurveTo(-16, -18 + breathY, -11, -16 + breathY);
        ctx.moveTo(-25, -12 + breathY); ctx.quadraticCurveTo(-16, -10, -11, -9);
        ctx.stroke();
        ctx.fillStyle = '#fcf4e4';
        ctx.beginPath();
        ctx.moveTo(-6, -47 + breathY);
        ctx.bezierCurveTo(-12, -38 + breathY, -10, -29 + breathY, -3, -24 + breathY);
        ctx.lineTo(-4, -18 + breathY);
        ctx.quadraticCurveTo(3, -12 + breathY, 8, -18 + breathY);
        ctx.quadraticCurveTo(15, -12 + breathY, 19, -22 + breathY);
        ctx.bezierCurveTo(22, -31 + breathY, 19, -40 + breathY, 14, -47 + breathY);
        ctx.closePath();
        ctx.fill();
      },
      2.05
    );

    // Front legs seamlessly blending into chest fur + white paws with toe lines
    [[-8, 1], [6, 16]].forEach(function (lg) {
      ctx.save();
      ctx.fillStyle = '#f2b56e';
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1.85;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lg[0], -28 + breathY);
      ctx.quadraticCurveTo(lg[0] - 1.5, -15 + breathY, lg[0] - 0.5, -5);
      ctx.lineTo(lg[1], -5);
      ctx.quadraticCurveTo(lg[1] + 1, -15 + breathY, lg[1], -28 + breathY);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(lg[0], -28 + breathY);
      ctx.quadraticCurveTo(lg[0] - 1.5, -15 + breathY, lg[0] - 0.5, -5);
      ctx.moveTo(lg[1], -5);
      ctx.quadraticCurveTo(lg[1] + 1, -15 + breathY, lg[1], -28 + breathY);
      ctx.stroke();
      ctx.restore();
    });
    drawToeFoot(ctx, -3.5, -4, 7.6, 4.9, '#fcf5e6', '#e4d6bf', 2);
    drawToeFoot(ctx, 12, -4, 7.6, 4.9, '#fcf5e6', '#e4d6bf', 2);

    const hy = breathY * 0.9;
    // Perky pink-lined ears
    fillClipStroke(ctx, function () {
      ctx.moveTo(-21, -69 + hy);
      ctx.quadraticCurveTo(-24, -84 + hy, -19, -91 + hy);
      ctx.quadraticCurveTo(-10, -86 + hy, -3, -78 + hy);
      ctx.closePath();
    }, '#efa95d', function () {
      ctx.fillStyle = '#f7bbb8';
      ctx.beginPath(); ctx.moveTo(-18, -72 + hy); ctx.lineTo(-17.5, -85 + hy); ctx.lineTo(-7.5, -77 + hy); ctx.closePath(); ctx.fill();
    }, 2.0);
    fillClipStroke(ctx, function () {
      ctx.moveTo(7, -78 + hy);
      ctx.quadraticCurveTo(16, -86 + hy, 25, -91 + hy);
      ctx.quadraticCurveTo(28, -83 + hy, 25, -67 + hy);
      ctx.closePath();
    }, '#f2b166', function () {
      ctx.fillStyle = '#f7bbb8';
      ctx.beginPath(); ctx.moveTo(11, -76 + hy); ctx.lineTo(22, -85 + hy); ctx.lineTo(21.5, -71 + hy); ctx.closePath(); ctx.fill();
    }, 2.0);

    // Sculpted fluffy kitten head with cheek fur tufts
    const headGrad = ctx.createLinearGradient(-26, -82, 26, -42);
    headGrad.addColorStop(0, '#f7c482');
    headGrad.addColorStop(0.58, '#eeab5f');
    headGrad.addColorStop(1, '#d88c42');
    fillClipStroke(
      ctx,
      function () {
        ctx.moveTo(0, -81 + hy);
        ctx.bezierCurveTo(15, -81 + hy, 26, -73 + hy, 27, -61 + hy);
        ctx.lineTo(31, -56 + hy);
        ctx.quadraticCurveTo(28, -51 + hy, 25, -52 + hy);
        ctx.lineTo(27, -48 + hy);
        ctx.bezierCurveTo(20, -40 + hy, -12, -39 + hy, -23, -48 + hy);
        ctx.lineTo(-27, -52 + hy);
        ctx.quadraticCurveTo(-24, -56 + hy, -27, -61 + hy);
        ctx.bezierCurveTo(-25, -73 + hy, -14, -81 + hy, 0, -81 + hy);
        ctx.closePath();
      },
      headGrad,
      function () {
        ctx.fillStyle = '#fdf5e6';
        ctx.beginPath(); ctx.ellipse(5, -47 + hy, 12.5, 8.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#c8732d';
        [[-3, -81, 0, -69], [3, -82, 4, -68], [9, -81, 8, -70]].forEach(function (st) {
          ctx.beginPath();
          ctx.ellipse((st[0] + st[2]) * 0.5, (st[1] + st[3]) * 0.5 + hy, 2.0, 5.8, (st[2] - st[0]) * 0.08, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.strokeStyle = '#c8732d';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-26, -57 + hy); ctx.lineTo(-17, -56 + hy);
        ctx.moveTo(-24, -51 + hy); ctx.lineTo(-16, -51.5 + hy);
        ctx.moveTo(27, -57 + hy); ctx.lineTo(19, -56 + hy);
        ctx.stroke();
      },
      2.05
    );

    drawGlossyEye(ctx, -6, -59 + hy, 4.7, 5.2, { blink: blink, iris: '#462c1e' });
    drawGlossyEye(ctx, 13.5, -59 + hy, 4.9, 5.4, { blink: blink, iris: '#462c1e' });
    drawSoftBlush(ctx, -14, -52 + hy, 4.8, 2.9, 'rgba(239, 128, 128, 0.44)');
    drawSoftBlush(ctx, 20.5, -52 + hy, 4.6, 2.8, 'rgba(239, 128, 128, 0.44)');
    ctx.fillStyle = '#e58695';
    ctx.strokeStyle = '#7e4047';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(2.0, -53.2 + hy);
    ctx.quadraticCurveTo(5.0, -54.2 + hy, 8.0, -53.2 + hy);
    ctx.lineTo(5.0, -49.6 + hy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#5e4535';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(-14, -51 + hy); ctx.quadraticCurveTo(-24, -53 + hy, -33, -51 + hy);
    ctx.moveTo(-14, -48 + hy); ctx.quadraticCurveTo(-25, -47 + hy, -32, -43 + hy);
    ctx.moveTo(20, -51 + hy); ctx.quadraticCurveTo(30, -53 + hy, 37, -51 + hy);
    ctx.moveTo(20, -48 + hy); ctx.quadraticCurveTo(30, -47 + hy, 36, -43 + hy);
    ctx.stroke();

    if (wearsGlasses) {
      drawAnimalGlasses(ctx, -6, -59 + hy, 13.5, -59 + hy, 8.2, 7.6);
    }
    drawWSmileOrOpen(ctx, 5.0, -47.2 + hy, speech.mouthOpen || 0, speech.phase, '#6c4234', {
      halfW: 5.4, dip: 2.9, openW: 6.2, openH: 4.8
    });
  }

  // 3. PIG — chubby pastel-pink baby piglet with folded floppy ears, split hooves, curly tail & 3D snout
  function drawPig(ctx, t, speech, blink, wearsGlasses) {
    const breathY = Math.sin(t * 2.9) * 1.4;

    // Curly pink spring tail
    ctx.save();
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 5.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-24, -18);
    ctx.bezierCurveTo(-34, -16, -38, -26, -31, -29);
    ctx.bezierCurveTo(-26, -31, -25, -24, -31, -22);
    ctx.quadraticCurveTo(-37, -19, -39, -24);
    ctx.stroke();
    ctx.strokeStyle = '#f4b0ad';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();

    const drawHoof = function (hx, hy) {
      fillClipStroke(ctx, function () {
        ctx.moveTo(hx - 6.5, hy - 5);
        ctx.lineTo(hx + 6.5, hy - 5);
        ctx.quadraticCurveTo(hx + 7.5, hy + 2, hx + 2, hy + 2.5);
        ctx.lineTo(hx + 0.5, hy - 1.5);
        ctx.lineTo(hx - 1.5, hy + 2.5);
        ctx.quadraticCurveTo(hx - 7.5, hy + 2, hx - 6.5, hy - 5);
        ctx.closePath();
      }, '#9c6864', null, 1.8);
    };

    // Chubby seated piglet body
    const bodyGrad = ctx.createLinearGradient(-28, -50, 24, -4);
    bodyGrad.addColorStop(0, '#ffd9d5');
    bodyGrad.addColorStop(0.55, '#f8bfba');
    bodyGrad.addColorStop(1, '#eaa49f');
    fillClipStroke(
      ctx,
      function () {
        ctx.moveTo(-16, -46 + breathY);
        ctx.bezierCurveTo(-31, -34 + breathY, -32, -8, -14, -4);
        ctx.lineTo(18, -4);
        ctx.bezierCurveTo(28, -10, 27, -34 + breathY, 17, -46 + breathY);
        ctx.closePath();
      },
      bodyGrad,
      function () {
        ctx.fillStyle = 'rgba(255, 246, 244, 0.45)';
        ctx.beginPath(); ctx.ellipse(8, -24 + breathY, 12, 16, 0, 0, Math.PI * 2); ctx.fill();
      },
      2.05
    );

    ctx.strokeStyle = '#c8837e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-13, -15 + breathY, 10.5, Math.PI * 0.72, Math.PI * 1.48);
    ctx.stroke();
    drawHoof(-19, -5);

    [[-6, 4, -1], [9, 19, 14.5]].forEach(function (lg) {
      ctx.save();
      ctx.fillStyle = '#f8c3be';
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1.85;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lg[0], -28 + breathY);
      ctx.quadraticCurveTo(lg[0] - 1, -15, lg[0], -7);
      ctx.lineTo(lg[1], -7);
      ctx.quadraticCurveTo(lg[1] + 1, -15, lg[1], -28 + breathY);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(lg[0], -28 + breathY);
      ctx.quadraticCurveTo(lg[0] - 1, -15, lg[0], -7);
      ctx.moveTo(lg[1], -7);
      ctx.quadraticCurveTo(lg[1] + 1, -15, lg[1], -28 + breathY);
      ctx.stroke();
      ctx.restore();
      drawHoof(lg[2], -4);
    });

    const hy = breathY * 0.9;
    fillClipStroke(ctx, function () {
      ctx.moveTo(-16, -73 + hy);
      ctx.bezierCurveTo(-24, -84 + hy, -31, -76 + hy, -29, -61 + hy);
      ctx.quadraticCurveTo(-21, -63 + hy, -15, -65 + hy);
      ctx.closePath();
    }, '#f3b2ae', function () {
      ctx.fillStyle = '#e59493';
      ctx.beginPath(); ctx.moveTo(-19, -71 + hy); ctx.lineTo(-27, -64 + hy); ctx.lineTo(-18, -66 + hy); ctx.closePath(); ctx.fill();
    }, 2.0);
    fillClipStroke(ctx, function () {
      ctx.moveTo(15, -74 + hy);
      ctx.bezierCurveTo(24, -84 + hy, 31, -75 + hy, 28, -61 + hy);
      ctx.quadraticCurveTo(20, -64 + hy, 15, -65 + hy);
      ctx.closePath();
    }, '#f7bcb8', function () {
      ctx.fillStyle = '#e59493';
      ctx.beginPath(); ctx.moveTo(18, -71 + hy); ctx.lineTo(26, -64 + hy); ctx.lineTo(17, -66 + hy); ctx.closePath(); ctx.fill();
    }, 2.0);

    const headGrad = ctx.createLinearGradient(-24, -80, 26, -40);
    headGrad.addColorStop(0, '#ffe0dc');
    headGrad.addColorStop(0.55, '#fac4bf');
    headGrad.addColorStop(1, '#eeaba5');
    fillClipStroke(ctx, function () {
      ctx.moveTo(2, -79 + hy);
      ctx.bezierCurveTo(18, -79 + hy, 28, -68 + hy, 27, -54 + hy);
      ctx.bezierCurveTo(27, -41 + hy, 14, -36 + hy, 2, -36 + hy);
      ctx.bezierCurveTo(-13, -36 + hy, -24, -43 + hy, -24, -56 + hy);
      ctx.bezierCurveTo(-24, -69 + hy, -12, -79 + hy, 2, -79 + hy);
      ctx.closePath();
    }, headGrad, null, 2.05);

    drawGlossyEye(ctx, -4.5, -59 + hy, 3.6, 4.1, { blink: blink, iris: '#3d2a24' });
    drawGlossyEye(ctx, 13.5, -59 + hy, 3.8, 4.3, { blink: blink, iris: '#3d2a24' });
    ctx.strokeStyle = '#99605b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-4.5, -66 + hy, 3.8, Math.PI * 1.15, Math.PI * 1.8);
    ctx.moveTo(10, -67 + hy);
    ctx.arc(13.5, -66 + hy, 3.8, Math.PI * 1.2, Math.PI * 1.85);
    ctx.stroke();
    drawSoftBlush(ctx, -13, -51 + hy, 5.2, 3.2, 'rgba(235, 118, 120, 0.4)');
    drawSoftBlush(ctx, 20.5, -51 + hy, 4.8, 3.0, 'rgba(235, 118, 120, 0.4)');

    fillClipStroke(ctx, function () {
      ctx.ellipse(6.5, -50.5 + hy, 10.6, 7.3, 0, 0, Math.PI * 2);
    }, '#f29ea0', function () {
      ctx.fillStyle = 'rgba(255, 224, 224, 0.48)';
      ctx.beginPath(); ctx.ellipse(4.5, -54 + hy, 4.8, 2.0, -0.15, 0, Math.PI * 2); ctx.fill();
    }, 1.9);
    ctx.fillStyle = '#7e3f43';
    ctx.beginPath();
    ctx.ellipse(3.0, -50.2 + hy, 1.9, 2.8, 0.12, 0, Math.PI * 2);
    ctx.ellipse(10.0, -50.2 + hy, 1.9, 2.8, -0.12, 0, Math.PI * 2);
    ctx.fill();

    if (wearsGlasses) {
      drawAnimalGlasses(ctx, -4.5, -59 + hy, 13.5, -59 + hy, 7.6, 7.0);
    }
    drawWSmileOrOpen(ctx, 5.5, -40.8 + hy, speech.mouthOpen || 0, speech.phase, '#854544', {
      halfW: 5.5, dip: 2.2, openW: 6.8, openH: 4.8
    });
  }

  // 4. BUNNY — fluffy cream bunny with one tall ear, one adorably bent ear, tucked paws & cotton tail
  function drawBunny(ctx, t, speech, blink, wearsGlasses) {
    const breathY = Math.sin(t * 3.2) * 1.4;
    const earBob = Math.sin(t * 3.6) * 0.06;

    // Fluffy cotton tail
    fillClipStroke(ctx, function () {
      ctx.arc(-20, -14 + breathY * 0.4, 8.8, 0, Math.PI * 2);
    }, '#fffdf8', null, 1.9);

    // Upright sitting bunny body
    const bodyGrad = ctx.createLinearGradient(-22, -48, 20, -4);
    bodyGrad.addColorStop(0, '#fffdf8');
    bodyGrad.addColorStop(0.65, '#f6efe2');
    bodyGrad.addColorStop(1, '#e7dcc8');
    fillClipStroke(
      ctx,
      function () {
        ctx.moveTo(-12, -48 + breathY);
        ctx.bezierCurveTo(-24, -36 + breathY, -25, -10, -14, -4);
        ctx.lineTo(14, -4);
        ctx.bezierCurveTo(22, -12, 20, -34 + breathY, 12, -48 + breathY);
        ctx.closePath();
      },
      bodyGrad,
      function () {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(7, -24 + breathY, 10, 17, 0, 0, Math.PI * 2); ctx.fill();
      },
      2.0
    );

    drawToeFoot(ctx, -11, -4, 9.2, 4.8, '#fffcf5', '#e4d8c2', 1);
    drawToeFoot(ctx, 10, -4, 9.8, 5.0, '#fffcf5', '#e4d8c2', 1);
    ctx.strokeStyle = '#c8baa2';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(-6, -15 + breathY, 9, Math.PI * 0.72, Math.PI * 1.45); ctx.stroke();

    // Soft curved little front arms tucked gently near chest
    ctx.save();
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.8;
    ctx.fillStyle = '#fffcf5';
    ctx.beginPath();
    ctx.moveTo(-6, -34 + breathY);
    ctx.quadraticCurveTo(-8, -24 + breathY, -1, -21 + breathY);
    ctx.quadraticCurveTo(5, -20 + breathY, 3, -27 + breathY);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(15, -34 + breathY);
    ctx.quadraticCurveTo(17, -24 + breathY, 10, -21 + breathY);
    ctx.quadraticCurveTo(5, -20 + breathY, 7, -27 + breathY);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const hy = breathY * 0.9;
    // Tall straight ear
    ctx.save();
    ctx.translate(9, -74 + hy);
    ctx.rotate(0.14 + earBob * 0.7);
    fillClipStroke(ctx, function () {
      ctx.moveTo(-6.8, 2);
      ctx.bezierCurveTo(-9.5, -14, -7.2, -32, 0.5, -35);
      ctx.bezierCurveTo(8.2, -32, 9.0, -14, 6.2, 2);
      ctx.closePath();
    }, '#fbf6ec', function () {
      ctx.fillStyle = '#f2bab8';
      ctx.beginPath(); ctx.ellipse(0, -16, 3.8, 13.5, 0, 0, Math.PI * 2); ctx.fill();
    }, 2.0);
    ctx.restore();

    // Adorably bent/flopped ear
    ctx.save();
    ctx.translate(-8, -73 + hy);
    ctx.rotate(-0.18 - earBob);
    fillClipStroke(ctx, function () {
      ctx.moveTo(-5, 2);
      ctx.bezierCurveTo(-11, -12, -16, -24, -22, -21);
      ctx.bezierCurveTo(-28, -17, -30, -5, -26, 2);
      ctx.quadraticCurveTo(-21, -2, -16, -12);
      ctx.quadraticCurveTo(-10, -14, -3, 2);
      ctx.closePath();
    }, '#fbf6ec', function () {
      ctx.fillStyle = '#f2bab8';
      ctx.beginPath(); ctx.ellipse(-19, -12, 4.2, 8.2, 0.55, 0, Math.PI * 2); ctx.fill();
    }, 2.0);
    ctx.restore();

    const headGrad = ctx.createLinearGradient(-22, -78, 22, -40);
    headGrad.addColorStop(0, '#fffdf9');
    headGrad.addColorStop(0.65, '#f6efe2');
    headGrad.addColorStop(1, '#e8dcc8');
    fillClipStroke(ctx, function () {
      ctx.moveTo(2, -78 + hy);
      ctx.bezierCurveTo(16, -78 + hy, 24, -67 + hy, 23, -55 + hy);
      ctx.lineTo(26, -51 + hy);
      ctx.quadraticCurveTo(22, -45 + hy, 16, -42 + hy);
      ctx.bezierCurveTo(7, -38 + hy, -12, -39 + hy, -20, -47 + hy);
      ctx.lineTo(-24, -52 + hy);
      ctx.bezierCurveTo(-22, -66 + hy, -12, -78 + hy, 2, -78 + hy);
      ctx.closePath();
    }, headGrad, null, 2.05);

    drawGlossyEye(ctx, -4.5, -57 + hy, 4.5, 5.2, { blink: blink, iris: '#38261e' });
    drawGlossyEye(ctx, 13.0, -57 + hy, 4.7, 5.4, { blink: blink, iris: '#38261e' });
    drawSoftBlush(ctx, -13, -50 + hy, 5.0, 3.0, 'rgba(241, 146, 148, 0.44)');
    drawSoftBlush(ctx, 19.5, -50 + hy, 4.6, 2.8, 'rgba(241, 146, 148, 0.44)');
    ctx.fillStyle = '#eb95a4';
    ctx.beginPath();
    ctx.ellipse(5.5, -51.5 + hy, 2.8, 2.0, 0, 0, Math.PI * 2);
    ctx.fill();

    if (wearsGlasses) {
      drawAnimalGlasses(ctx, -4.5, -57 + hy, 13.0, -57 + hy, 8.0, 7.6);
    }
    drawWSmileOrOpen(ctx, 5.5, -47.0 + hy, speech.mouthOpen || 0, speech.phase, '#6c4740', {
      halfW: 4.8, dip: 2.5, openW: 5.8, openH: 4.8
    });
  }

  // 5. OWL — plump tawny-brown owl with scalloped feathers, heart facial disc, ear tufts & golden eyes
  function drawOwl(ctx, t, speech, blink, wearsGlasses) {
    const breathY = Math.sin(t * 2.8) * 1.2;
    const wingBob = Math.sin(t * (speech.talking ? 9 : 3.2)) * 0.08;

    fillClipStroke(ctx, function () {
      ctx.moveTo(-22, -18 + breathY);
      ctx.lineTo(-33, -10);
      ctx.quadraticCurveTo(-24, -4, -12, -12 + breathY);
      ctx.closePath();
    }, '#8b6442', null, 1.9);

    const drawTalon = function (tx) {
      fillClipStroke(ctx, function () {
        ctx.moveTo(tx - 3, -9);
        ctx.lineTo(tx - 9, -2); ctx.quadraticCurveTo(tx - 8, 1.5, tx - 5, -0.5);
        ctx.lineTo(tx, -3);
        ctx.lineTo(tx + 0.5, 1.5); ctx.quadraticCurveTo(tx + 3, 2.5, tx + 3.5, -1);
        ctx.lineTo(tx + 8, 0.5); ctx.quadraticCurveTo(tx + 10, -1, tx + 6, -4);
        ctx.lineTo(tx + 3, -9);
        ctx.closePath();
      }, '#e5a744', null, 1.65);
    };
    drawTalon(-8);
    drawTalon(10);

    // Far wing tucked smoothly behind shoulder
    fillClipStroke(ctx, function () {
      ctx.ellipse(21, -34 + breathY, 7.2, 18, -0.18 + wingBob, 0, Math.PI * 2);
    }, '#825b3b', null, 1.9);

    // Plump feathered owl torso with scalloped cream belly plumage
    const bodyGrad = ctx.createLinearGradient(-26, -68, 28, -8);
    bodyGrad.addColorStop(0, '#c0966b');
    bodyGrad.addColorStop(0.55, '#9d724c');
    bodyGrad.addColorStop(1, '#795436');
    fillClipStroke(
      ctx,
      function () {
        ctx.moveTo(-22, -58 + breathY);
        ctx.bezierCurveTo(-31, -40 + breathY, -28, -10, 1, -7);
        ctx.bezierCurveTo(28, -10, 31, -40 + breathY, 23, -58 + breathY);
        ctx.closePath();
      },
      bodyGrad,
      function () {
        ctx.fillStyle = '#f8eed9';
        ctx.beginPath(); ctx.ellipse(4, -27 + breathY, 20, 26, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#b4875d';
        ctx.lineWidth = 1.65;
        ctx.lineCap = 'round';
        [[-6, -34], [4, -34], [14, -34], [-10, -25], [0, -25], [10, -25], [-5, -16], [5, -16]].forEach(function (fp) {
          ctx.beginPath();
          ctx.arc(fp[0], fp[1] + breathY, 4.4, 0.22, Math.PI - 0.22);
          ctx.stroke();
        });
      },
      2.05
    );

    // Layered scalloped near wing
    ctx.save();
    ctx.translate(-17, -45 + breathY);
    ctx.rotate(0.14 - wingBob);
    fillClipStroke(
      ctx,
      function () {
        ctx.moveTo(4, -4);
        ctx.bezierCurveTo(-14, 0, -18, 22, -4, 34);
        ctx.quadraticCurveTo(6, 30, 8, 12);
        ctx.closePath();
      },
      '#996f4a',
      function () {
        ctx.strokeStyle = '#6d4a2e';
        ctx.lineWidth = 1.5;
        for (let row = 0; row < 4; row++) {
          const fy = 4 + row * 7.2;
          for (let col = -1; col <= 1; col++) {
            ctx.beginPath();
            ctx.arc(col * 5.2 - 3, fy, 4.2, 0.15, Math.PI - 0.15);
            ctx.stroke();
          }
        }
      },
      1.95
    );
    ctx.restore();

    const hy = breathY * 0.9;
    fillClipStroke(
      ctx,
      function () {
        ctx.moveTo(-22, -74 + hy);
        ctx.lineTo(-27, -92 + hy);
        ctx.quadraticCurveTo(-16, -84 + hy, -8, -81 + hy);
        ctx.quadraticCurveTo(2, -84 + hy, 12, -81 + hy);
        ctx.quadraticCurveTo(20, -84 + hy, 29, -92 + hy);
        ctx.lineTo(24, -74 + hy);
        ctx.bezierCurveTo(30, -61 + hy, 25, -45 + hy, 2, -44 + hy);
        ctx.bezierCurveTo(-22, -45 + hy, -28, -61 + hy, -22, -74 + hy);
        ctx.closePath();
      },
      '#aa8058',
      function () {
        ctx.fillStyle = '#fbf2de';
        ctx.beginPath();
        ctx.moveTo(4, -70 + hy);
        ctx.bezierCurveTo(10, -80 + hy, 24, -75 + hy, 22, -61 + hy);
        ctx.bezierCurveTo(20, -48 + hy, 8, -46 + hy, 4, -46 + hy);
        ctx.bezierCurveTo(0, -46 + hy, -15, -48 + hy, -17, -61 + hy);
        ctx.bezierCurveTo(-19, -75 + hy, -2, -80 + hy, 4, -70 + hy);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#926742';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-14, -76 + hy); ctx.quadraticCurveTo(-4, -79 + hy, 4, -71 + hy);
        ctx.quadraticCurveTo(11, -79 + hy, 21, -76 + hy);
        ctx.stroke();
      },
      2.05
    );

    drawGlossyEye(ctx, -5.0, -62.5 + hy, 5.4, 5.6, { blink: blink, ring: '#f2c14e', ringStroke: '#66482c', ringLw: 1.4, iris: '#241914' });
    drawGlossyEye(ctx, 13.5, -62.5 + hy, 5.6, 5.8, { blink: blink, ring: '#f2c14e', ringStroke: '#66482c', ringLw: 1.4, iris: '#241914' });
    drawSoftBlush(ctx, -12, -54 + hy, 4.4, 2.5, 'rgba(232, 138, 128, 0.36)');
    drawSoftBlush(ctx, 19.5, -54 + hy, 4.4, 2.5, 'rgba(232, 138, 128, 0.36)');

    if (wearsGlasses) {
      drawAnimalGlasses(ctx, -5.0, -62.5 + hy, 13.5, -62.5 + hy, 9.0, 9.0);
    }

    const gap = Math.max(0, (speech.mouthOpen || 0) * 6.0);
    fillClipStroke(ctx, function () {
      ctx.moveTo(1.0, -59 + hy);
      ctx.quadraticCurveTo(4.8, -61.5 + hy, 8.2, -59 + hy);
      ctx.lineTo(4.6, -50.5 + hy);
      ctx.closePath();
    }, '#efc054', null, 1.7);
    if (gap > 0.7) {
      fillClipStroke(ctx, function () {
        ctx.moveTo(1.8, -54 + hy + gap * 0.25);
        ctx.lineTo(7.4, -54 + hy + gap * 0.25);
        ctx.lineTo(4.6, -48.5 + hy + gap);
        ctx.closePath();
      }, '#c47d2a', null, 1.5);
    }
  }

  // 6. DOG — honey-golden retriever puppy with red collar, gold tag, floppy ears & wagging tail
  function drawDog(ctx, t, speech, blink, wearsGlasses) {
    const breathY = Math.sin(t * 3.1) * 1.3;
    const wag = Math.sin(t * 11) * 6.0;

    // Fluffy curved golden wagging tail with soft cream tip
    fillClipStroke(
      ctx,
      function () {
        ctx.moveTo(-16, -15);
        ctx.bezierCurveTo(-28, -14, -36 + wag * 0.5, -24, -30 + wag, -37);
        ctx.quadraticCurveTo(-21 + wag * 0.45, -29, -15, -22);
        ctx.closePath();
      },
      '#e6b771',
      function () {
        ctx.fillStyle = '#fcf2de';
        ctx.beginPath(); ctx.ellipse(-29 + wag * 0.9, -34, 6.2, 7.2, -0.35, 0, Math.PI * 2); ctx.fill();
      },
      1.95
    );

    drawToeFoot(ctx, -18, -5, 9.0, 5.2, '#f9f0dd', '#dfd0b4', 1);

    // Seated honey-golden puppy body with re-traced outer contour
    const bodyGrad = ctx.createLinearGradient(-24, -46, 22, -4);
    bodyGrad.addColorStop(0, '#f4cf8e');
    bodyGrad.addColorStop(0.62, '#e3ae63');
    bodyGrad.addColorStop(1, '#c99047');
    fillClipStroke(
      ctx,
      function () {
        ctx.moveTo(-16, -45 + breathY);
        ctx.bezierCurveTo(-28, -32 + breathY, -28, -8, -10, -4);
        ctx.lineTo(18, -4);
        ctx.bezierCurveTo(25, -12, 23, -32 + breathY, 15, -45 + breathY);
        ctx.closePath();
      },
      bodyGrad,
      function () {
        ctx.fillStyle = '#fcf4e3';
        ctx.beginPath();
        ctx.moveTo(-6, -44 + breathY);
        ctx.bezierCurveTo(-12, -34 + breathY, -10, -24 + breathY, 0, -19 + breathY);
        ctx.quadraticCurveTo(6, -13 + breathY, 11, -19 + breathY);
        ctx.bezierCurveTo(20, -23 + breathY, 21, -35 + breathY, 14, -44 + breathY);
        ctx.closePath();
        ctx.fill();
      },
      2.05
    );

    [[-7, 3, -2.5], [7, 18, 13]].forEach(function (lg) {
      ctx.save();
      ctx.fillStyle = '#efd091';
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1.85;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lg[0], -27 + breathY);
      ctx.quadraticCurveTo(lg[0] - 1, -15, lg[0], -5);
      ctx.lineTo(lg[1], -5);
      ctx.quadraticCurveTo(lg[1] + 1, -15, lg[1], -27 + breathY);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(lg[0], -27 + breathY);
      ctx.quadraticCurveTo(lg[0] - 1, -15, lg[0], -5);
      ctx.moveTo(lg[1], -5);
      ctx.quadraticCurveTo(lg[1] + 1, -15, lg[1], -27 + breathY);
      ctx.stroke();
      ctx.restore();
      drawToeFoot(ctx, lg[2], -4, 7.6, 4.9, '#fcf5e6', '#e3d4bc', 2);
    });

    // Red leather collar + shiny gold tag
    ctx.save();
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 9.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, -43 + breathY);
    ctx.quadraticCurveTo(4, -37 + breathY, 17, -43 + breathY);
    ctx.stroke();
    ctx.strokeStyle = '#d8544b';
    ctx.lineWidth = 5.4;
    ctx.stroke();
    ctx.fillStyle = '#f2c752';
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(8.5, -34 + breathY, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff5bd';
    ctx.beginPath(); ctx.arc(7.0, -35.6 + breathY, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    const hy = breathY * 0.9;
    const earBob = Math.sin(t * 3.8) * 0.05;
    ctx.save();
    ctx.translate(-16, -71 + hy);
    ctx.rotate(0.22 + earBob);
    fillClipStroke(ctx, function () {
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-14, 2, -18, 19, -11, 28);
      ctx.quadraticCurveTo(-2, 31, 4, 22);
      ctx.closePath();
    }, '#cb924c', null, 1.95);
    ctx.restore();

    ctx.save();
    ctx.translate(18, -71 + hy);
    ctx.rotate(-0.2 - earBob);
    fillClipStroke(ctx, function () {
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(14, 2, 18, 19, 11, 28);
      ctx.quadraticCurveTo(2, 31, -4, 22);
      ctx.closePath();
    }, '#d69d55', null, 1.95);
    ctx.restore();

    const headGrad = ctx.createLinearGradient(-22, -82, 24, -42);
    headGrad.addColorStop(0, '#f8dc9d');
    headGrad.addColorStop(0.58, '#edc074');
    headGrad.addColorStop(1, '#d39c54');
    fillClipStroke(
      ctx,
      function () {
        ctx.moveTo(-4, -81 + hy);
        ctx.lineTo(1, -85 + hy);
        ctx.lineTo(5, -81 + hy);
        ctx.bezierCurveTo(19, -81 + hy, 25, -69 + hy, 23, -55 + hy);
        ctx.bezierCurveTo(24, -43 + hy, 12, -39 + hy, 2, -39 + hy);
        ctx.bezierCurveTo(-13, -39 + hy, -23, -45 + hy, -22, -57 + hy);
        ctx.bezierCurveTo(-22, -71 + hy, -13, -81 + hy, -4, -81 + hy);
        ctx.closePath();
      },
      headGrad,
      function () {
        ctx.fillStyle = '#fcf3e0';
        ctx.beginPath(); ctx.ellipse(5.5, -49 + hy, 13.0, 9.8, 0, 0, Math.PI * 2); ctx.fill();
      },
      2.05
    );

    drawGlossyEye(ctx, -4.5, -60.5 + hy, 4.4, 4.9, { blink: blink, iris: '#3a261c' });
    drawGlossyEye(ctx, 13.5, -60.5 + hy, 4.6, 5.1, { blink: blink, iris: '#3a261c' });
    ctx.strokeStyle = '#996c38';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-4.5, -68 + hy, 4.2, Math.PI * 1.15, Math.PI * 1.8);
    ctx.moveTo(9.8, -69 + hy);
    ctx.arc(13.5, -68 + hy, 4.2, Math.PI * 1.2, Math.PI * 1.85);
    ctx.stroke();
    drawSoftBlush(ctx, -13, -52 + hy, 4.8, 2.8, 'rgba(239, 132, 128, 0.4)');
    drawSoftBlush(ctx, 20, -52 + hy, 4.6, 2.7, 'rgba(239, 132, 128, 0.4)');

    ctx.fillStyle = '#33241f';
    ctx.beginPath(); ctx.ellipse(5.5, -52.5 + hy, 5.4, 3.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath(); ctx.ellipse(4.0, -53.8 + hy, 2.0, 1.0, -0.2, 0, Math.PI * 2); ctx.fill();

    if (wearsGlasses) {
      drawAnimalGlasses(ctx, -4.5, -60.5 + hy, 13.5, -60.5 + hy, 8.0, 7.5);
    }
    drawWSmileOrOpen(ctx, 5.5, -45.2 + hy, speech.mouthOpen || 0, speech.phase, '#6c4230', {
      halfW: 6.2, dip: 2.7, openW: 6.8, openH: 5.4
    });
  }

  // 7. DUCK — cheerful fluffy buttercup-yellow duckling with lifted scalloped wings & orange bill
  function drawDuck(ctx, t, speech, blink, wearsGlasses) {
    const breathY = Math.sin(t * 3.4) * 1.4;
    const flap = Math.sin(t * (speech.talking ? 12 : 4.2)) * 0.14;

    const drawDuckFoot = function (fx, flipX) {
      ctx.save();
      ctx.translate(fx, -2);
      ctx.scale(flipX, 1);
      fillClipStroke(ctx, function () {
        ctx.moveTo(-4, -9);
        ctx.lineTo(-4, -2);
        ctx.quadraticCurveTo(-2, 0, -10, 3);
        ctx.quadraticCurveTo(0, 6, 12, 3);
        ctx.quadraticCurveTo(6, -1, 4, -2);
        ctx.lineTo(4, -9);
        ctx.closePath();
      }, '#f09440', null, 1.85);
      ctx.restore();
    };
    drawDuckFoot(-9, -1);
    drawDuckFoot(11, 1);

    const drawWing = function (wx, wy, flipX, rot) {
      ctx.save();
      ctx.translate(wx, wy + breathY);
      ctx.scale(flipX, 1);
      ctx.rotate(rot);
      fillClipStroke(ctx, function () {
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(10, -14, 24, -18);
        ctx.quadraticCurveTo(22, -9, 26, -6);
        ctx.quadraticCurveTo(18, -1, 20, 3);
        ctx.quadraticCurveTo(10, 7, 0, 8);
        ctx.closePath();
      }, '#ffe26d', null, 1.9);
      ctx.restore();
    };
    drawWing(-16, -29, -1, -0.18 + flap);
    drawWing(18, -29, 1, -0.18 + flap);

    const bodyGrad = ctx.createLinearGradient(-24, -46, 22, -6);
    bodyGrad.addColorStop(0, '#fff29c');
    bodyGrad.addColorStop(0.55, '#ffe066');
    bodyGrad.addColorStop(1, '#ebc042');
    fillClipStroke(
      ctx,
      function () {
        ctx.moveTo(-14, -44 + breathY);
        ctx.bezierCurveTo(-24, -36 + breathY, -28, -20, -24, -15);
        ctx.quadraticCurveTo(-20, -10, -12, -9);
        ctx.bezierCurveTo(6, -6, 24, -12, 22, -30 + breathY);
        ctx.bezierCurveTo(21, -40 + breathY, 15, -45 + breathY, 10, -45 + breathY);
        ctx.closePath();
      },
      bodyGrad,
      function () {
        ctx.fillStyle = 'rgba(255, 252, 220, 0.56)';
        ctx.beginPath(); ctx.ellipse(5, -24 + breathY, 13, 14, 0, 0, Math.PI * 2); ctx.fill();
      },
      2.05
    );

    const hy = breathY * 0.9;
    const headGrad = ctx.createLinearGradient(-18, -86, 22, -42);
    headGrad.addColorStop(0, '#fff5a6');
    headGrad.addColorStop(0.58, '#ffe26a');
    headGrad.addColorStop(1, '#efc246');
    fillClipStroke(ctx, function () {
      ctx.moveTo(-2, -79 + hy);
      ctx.lineTo(-4, -85 + hy);
      ctx.lineTo(1, -82 + hy);
      ctx.lineTo(5, -88 + hy);
      ctx.lineTo(8, -80 + hy);
      ctx.lineTo(12, -84 + hy);
      ctx.lineTo(11, -77 + hy);
      ctx.bezierCurveTo(23, -72 + hy, 25, -54 + hy, 18, -45 + hy);
      ctx.bezierCurveTo(10, -39 + hy, -12, -40 + hy, -18, -49 + hy);
      ctx.bezierCurveTo(-23, -59 + hy, -16, -77 + hy, -2, -79 + hy);
      ctx.closePath();
    }, headGrad, null, 2.05);

    drawGlossyEye(ctx, -1.5, -60.5 + hy, 4.4, 5.1, { blink: blink, iris: '#38251a' });
    drawGlossyEye(ctx, 13.5, -60.5 + hy, 4.2, 4.8, { blink: blink, iris: '#38251a' });
    drawSoftBlush(ctx, -10, -52 + hy, 4.6, 2.7, 'rgba(241, 132, 118, 0.42)');
    drawSoftBlush(ctx, 18, -51 + hy, 3.8, 2.2, 'rgba(241, 132, 118, 0.36)');

    if (wearsGlasses) {
      drawAnimalGlasses(ctx, -1.5, -60.5 + hy, 13.5, -60.5 + hy, 7.6, 7.2);
    }

    const gap = Math.max(0, (speech.mouthOpen || 0) * 6.5);
    fillClipStroke(ctx, function () {
      ctx.moveTo(4, -54 + hy);
      ctx.quadraticCurveTo(16, -59 + hy, 27, -52.5 + hy);
      ctx.quadraticCurveTo(18, -47.5 + hy, 4, -50 + hy);
      ctx.closePath();
    }, '#f2953d', null, 1.85);
    if (gap > 0.6) {
      fillClipStroke(ctx, function () {
        ctx.moveTo(6, -49.5 + hy);
        ctx.quadraticCurveTo(16, -45 + hy + gap * 1.1, 24, -49 + hy + gap * 0.4);
        ctx.quadraticCurveTo(15, -47 + hy, 6, -49.5 + hy);
        ctx.closePath();
      }, '#c45b38', null, 1.65);
    }
    ctx.fillStyle = '#994b1e';
    ctx.beginPath(); ctx.ellipse(15, -54.5 + hy, 1.2, 0.75, -0.2, 0, Math.PI * 2); ctx.fill();
  }

  function drawTransformedAnimal(ctx, animalId, x, y, faceDir, t, opts) {
    const P = window.LydiaGame.Art.Primitives;
    const o = opts || {};
    const speech = o.speech || { talking: false, mouthOpen: 0, phase: 0 };
    const dir = faceDir >= 0 ? 1 : -1;
    const time = t || 0;
    const talkHop = speech.talking ? Math.abs(Math.sin(time * 9.5)) * -4.2 : 0;
    const hop = talkHop + (o.extraHop || 0);
    const blink = isBlinking(time, animalId.length * 0.7);
    const wearsGlasses = Boolean(o.wearsGlasses);
    const wearsCrown = Boolean(o.wearsCrown);

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 4, 34, 9.5, 0.24);
    ctx.translate(x, y + hop);
    ctx.scale(dir, 1);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    switch (animalId) {
      case 'frog': drawFrog(ctx, time, speech, blink, wearsGlasses, wearsCrown); break;
      case 'cat': drawCat(ctx, time, speech, blink, wearsGlasses); break;
      case 'pig': drawPig(ctx, time, speech, blink, wearsGlasses); break;
      case 'bunny': drawBunny(ctx, time, speech, blink, wearsGlasses); break;
      case 'owl': drawOwl(ctx, time, speech, blink, wearsGlasses); break;
      case 'dog': drawDog(ctx, time, speech, blink, wearsGlasses); break;
      case 'duck':
      default: drawDuck(ctx, time, speech, blink, wearsGlasses); break;
    }

    ctx.restore();
  }

  window.LydiaGame.Art.Animals = {
    drawTransformedAnimal: drawTransformedAnimal
  };
})();
