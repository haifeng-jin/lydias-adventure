(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Art = window.LydiaGame.Art || {};

  function traceTaperedCapsule(ctx, x1, y1, x2, y2, r1, r2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const d = Math.hypot(dx, dy);
    ctx.beginPath();
    if (d <= Math.abs(r1 - r2) + 0.05) {
      if (r1 >= r2) {
        ctx.arc(x1, y1, r1, 0, Math.PI * 2);
      } else {
        ctx.arc(x2, y2, r2, 0, Math.PI * 2);
      }
      return;
    }
    const a = Math.atan2(dy, dx);
    const ratio = Math.max(-0.999, Math.min(0.999, (r1 - r2) / d));
    const beta = Math.asin(ratio);
    const startAng = a + Math.PI / 2 - beta;
    const endAng = a - Math.PI / 2 + beta;
    ctx.arc(x1, y1, r1, startAng, endAng, false);
    ctx.arc(x2, y2, r2, endAng, startAng, false);
    ctx.closePath();
  }

  function drawShadeRibbon(ctx, ax, ay, bx, by, ra, rb, scaleA, scaleB, rScaleA, rScaleB) {
    const nx = -(by - ay);
    const ny = bx - ax;
    const len = Math.hypot(nx, ny) || 1;
    const offX = (nx / len) * (ra * 0.36);
    const offY = (ny / len) * (ra * 0.36);
    traceTaperedCapsule(
      ctx,
      ax + offX * scaleA, ay + offY * scaleA,
      bx + offX * scaleB, by + offY * scaleB,
      ra * rScaleA, rb * rScaleB
    );
    ctx.fill();
  }

  /**
   * Solid ink silhouette behind the torso for a seamless open-shoulder arm joint.
   * Keeps the outer shoulder outline continuous while hiding the inner half behind the torso fill.
   */
  function drawShoulderOutline(ctx, x0, y0, r0, stroke, lw) {
    const lineW = lw == null ? 2.1 : lw;
    ctx.fillStyle = stroke || window.LydiaGame.Constants.INK;
    ctx.beginPath();
    ctx.arc(x0, y0, r0 + lineW, 0, Math.PI * 2);
    ctx.fill();
  }

  function fillOpenStartUpperInk(ctx, x0, y0, x1, y1, r0, r1, lineW, startInset) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const d = Math.hypot(dx, dy);
    if (d <= 0.5) {
      ctx.beginPath();
      ctx.arc(x1, y1, r1 + lineW, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    const inset = Math.min(startInset, d * 0.45);
    const sx = x0 + (dx / d) * inset;
    const sy = y0 + (dy / d) * inset;
    const rs = r0 + (r1 - r0) * (inset / d);
    const rem = d - inset;
    const a = Math.atan2(dy, dx);
    const ratio = Math.max(-0.999, Math.min(0.999, (rs - r1) / rem));
    const beta = Math.asin(ratio);
    const startAng = a + Math.PI / 2 - beta;
    const endAng = a - Math.PI / 2 + beta;

    ctx.beginPath();
    ctx.moveTo(sx + Math.cos(startAng) * (rs + lineW), sy + Math.sin(startAng) * (rs + lineW));
    ctx.lineTo(sx + Math.cos(endAng) * (rs + lineW), sy + Math.sin(endAng) * (rs + lineW));
    ctx.arc(x1, y1, r1 + lineW, endAng, startAng, false);
    ctx.closePath();
    ctx.fill();

    const tipR = lineW * 0.5;
    [startAng, endAng].forEach(function (ang) {
      ctx.beginPath();
      ctx.arc(sx + Math.cos(ang) * (rs + tipR), sy + Math.sin(ang) * (rs + tipR), tipR, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  /**
   * Seamless 2-segment jointed limb (no intersecting ink seam at knee/elbow!).
   * Optional shadeFill paints a subtle soft cel-shadow strip along the inner/back half.
   * Optional opts.openStart omits the ink cap at (x0, y0) so sleeves blend seamlessly into torso clothes.
   */
  function drawJointedLimb(ctx, x0, y0, x1, y1, x2, y2, r0, r1, r2, fill, shadeFill, stroke, lw, opts) {
    const lineW = lw == null ? 2.1 : lw;
    const inkCol = stroke || window.LydiaGame.Constants.INK;
    const o = opts || {};

    ctx.fillStyle = inkCol;
    if (o.openStart) {
      const startInset = o.startInset != null ? o.startInset : r0 * 0.2;
      fillOpenStartUpperInk(ctx, x0, y0, x1, y1, r0, r1, lineW, startInset);
    } else {
      traceTaperedCapsule(ctx, x0, y0, x1, y1, r0 + lineW, r1 + lineW);
      ctx.fill();
    }
    traceTaperedCapsule(ctx, x1, y1, x2, y2, r1 + lineW, r2 + lineW);
    ctx.fill();

    ctx.fillStyle = fill;
    traceTaperedCapsule(ctx, x0, y0, x1, y1, r0, r1);
    ctx.fill();
    traceTaperedCapsule(ctx, x1, y1, x2, y2, r1, r2);
    ctx.fill();

    if (shadeFill) {
      ctx.save();
      ctx.fillStyle = shadeFill;
      drawShadeRibbon(ctx, x0, y0, x1, y1, r0, r1, 1.0, 0.85, 0.48, 0.45);
      drawShadeRibbon(ctx, x1, y1, x2, y2, r1, r2, 0.85, 0.65, 0.44, 0.42);
      ctx.restore();
    }
  }

  /**
   * Lip-synced expressive mouth renderer with soft rounded contours, smooth
   * tongue fade-in, subtle vowel-shape modulation, and exact path re-tracing
   * before stroking the outer lip outline.
   */
  function drawExpressiveMouth(ctx, cx, cy, style, mouthOpen, strokeColor, opts) {
    const o = opts || {};
    const lineCol = strokeColor || '#b95a50';
    const mo = Math.max(0, Math.min(1, mouthOpen || 0));

    if (mo > 0.05) {
      const t = Math.min(1, (mo - 0.05) / 0.95);
      const openE = Math.pow(t, 0.85);
      const vowelWave = o.phase != null
        ? Math.sin(o.phase * 7.2) * 0.5 + Math.sin(o.phase * 4.1 + 1.2) * 0.5
        : 0;
      const widthMod = 1 - vowelWave * 0.12 * openE;
      const heightMod = 1 + vowelWave * 0.08 * openE;

      const w = ((o.openBaseW != null ? o.openBaseW : 3.8) + openE * (o.openAmpW != null ? o.openAmpW : 1.45)) * widthMod;
      const h = ((o.openBaseH != null ? o.openBaseH : 0.7) + openE * (o.openAmpH != null ? o.openAmpH : 3.8)) * heightMod;
      const defaultOffY = o.closedCurve === 'quad' ? 0.35 : (style === 'worried' ? 1.8 : 1.2);
      const worried = style === 'worried';
      const cornerY = worried ? h * 0.28 : -h * 0.06;

      function traceOpenMouth() {
        ctx.beginPath();
        if (worried) {
          const upperMidY = -h * 0.32;
          const lowerY = cornerY + h * 0.72;
          ctx.moveTo(-w, cornerY);
          ctx.bezierCurveTo(-w * 0.55, upperMidY, w * 0.55, upperMidY, w, cornerY);
          ctx.bezierCurveTo(w * 0.78, lowerY, -w * 0.78, lowerY, -w, cornerY);
        } else {
          const upperCtrlY = cornerY + (1 - openE) * (h * 0.32) - openE * (h * 0.14);
          const lowerCtrlY = cornerY + h * 1.18;
          ctx.moveTo(-w, cornerY);
          ctx.bezierCurveTo(-w * 0.52, upperCtrlY, w * 0.52, upperCtrlY, w, cornerY);
          ctx.bezierCurveTo(w * 0.78, lowerCtrlY, -w * 0.78, lowerCtrlY, -w, cornerY);
        }
        ctx.closePath();
      }

      ctx.save();
      ctx.translate(cx, cy + (o.openOffsetY != null ? o.openOffsetY : defaultOffY));
      traceOpenMouth();
      ctx.fillStyle = o.openFill || '#9a3e46';
      ctx.fill();

      const tongueAlpha = Math.max(0, Math.min(1, (t - 0.22) / 0.36));
      if (tongueAlpha > 0.01) {
        ctx.save();
        traceOpenMouth();
        ctx.clip();
        ctx.globalAlpha = tongueAlpha * 0.9;
        ctx.fillStyle = o.tongueFill || '#e27d85';
        ctx.beginPath();
        ctx.ellipse(
          0,
          cornerY + h * (o.tongueY != null ? o.tongueY : 0.84),
          w * (o.tongueW != null ? o.tongueW : 0.64),
          Math.max(0.85, h * (o.tongueH != null ? o.tongueH : 0.44)),
          0, 0, Math.PI * 2
        );
        ctx.fill();
        ctx.restore();
      }

      // Re-trace mouth contour because ctx.restore() does not restore the Canvas path
      traceOpenMouth();
      ctx.strokeStyle = o.openStroke || lineCol;
      ctx.lineWidth = o.openLw != null ? o.openLw : 1.55;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.strokeStyle = lineCol;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (o.closedCurve === 'quad') {
      const happy = style === 'happy';
      ctx.lineWidth = happy ? (o.happyLw || 2.0) : (o.smileLw || 1.85);
      const hw = happy ? (o.happyHalfW || 5.1) : (o.smileHalfW || 4.3);
      const sy = cy + (happy ? (o.happyTopY != null ? o.happyTopY : -0.3) : (o.smileTopY != null ? o.smileTopY : -0.1));
      const sag = happy ? (o.happySag != null ? o.happySag : 3.2) : (o.smileSag != null ? o.smileSag : 2.1);
      ctx.moveTo(cx - hw, sy);
      ctx.quadraticCurveTo(cx, cy + sag, cx + hw, sy);
    } else {
      ctx.lineWidth = o.closedLw != null ? o.closedLw : (style === 'happy' ? 2.4 : 2.2);
      if (style === 'happy') {
        ctx.arc(cx, cy, o.happyR || 7.2, 0.14, Math.PI - 0.14);
      } else if (style === 'worried') {
        ctx.arc(cx, cy + 5.5, 4.8, Math.PI + 0.35, Math.PI * 2 - 0.35);
      } else if (style === 'remind') {
        ctx.arc(cx, cy + 0.5, 5.0, 0.18, Math.PI - 0.18);
      } else {
        ctx.arc(cx, cy, o.smileR || 5.6, 0.15, Math.PI - 0.15);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Shared data-driven storybook face renderer preserving exact per-character
   * coordinates, radii, colors, tilt angles, catchlights, and blink arcs.
   */
  function drawStorybookFace(ctx, spec) {
    // 1. Eyebrows
    if (spec.brows) {
      const b = spec.brows;
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.lw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < b.curves.length; i++) {
        const c = b.curves[i];
        ctx.moveTo(c[0], c[1]);
        ctx.quadraticCurveTo(c[2], c[3], c[4], c[5]);
      }
      ctx.stroke();
    }

    // 2. Cheek blush ovals
    if (spec.blush) {
      const bl = spec.blush;
      ctx.fillStyle = bl.color;
      ctx.beginPath();
      for (let i = 0; i < bl.ovals.length; i++) {
        const ov = bl.ovals[i];
        if (i > 0) ctx.moveTo(ov[0] + ov[2], ov[1]);
        ctx.ellipse(ov[0], ov[1], ov[2], ov[3], 0, 0, Math.PI * 2);
      }
      ctx.fill();
    }

    // 3. Eyes (blink arcs OR open tilted ellipses with catchlights)
    if (spec.eyes) {
      const e = spec.eyes;
      const lx = e.lookX || 0;
      const ly = e.lookY || 0;
      ctx.fillStyle = e.color;
      ctx.strokeStyle = e.color;
      if (e.closed) {
        ctx.lineWidth = e.closedLw || 2.3;
        ctx.lineCap = 'round';
        for (let i = 0; i < e.centers.length; i++) {
          const pt = e.centers[i];
          ctx.beginPath();
          ctx.arc(pt[0], e.closedY != null ? e.closedY : pt[1], e.closedR, Math.PI * 1.12, Math.PI * 1.88);
          ctx.stroke();
        }
      } else {
        ctx.beginPath();
        for (let i = 0; i < e.centers.length; i++) {
          const pt = e.centers[i];
          ctx.ellipse(pt[0] + lx, pt[1] + ly, e.rx, e.ry, pt[2] || 0, 0, Math.PI * 2);
        }
        ctx.fill();
        if (e.catchlightR) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          const ox = e.catchOffsetX != null ? e.catchOffsetX : 1.1;
          const oy = e.catchOffsetY != null ? e.catchOffsetY : -0.9;
          for (let i = 0; i < e.centers.length; i++) {
            const pt = e.centers[i];
            ctx.arc(pt[0] + ox + lx, pt[1] + oy + ly, e.catchlightR, 0, Math.PI * 2);
          }
          ctx.fill();
        }
      }
    }

    // 4. Nose arc
    if (spec.nose) {
      const n = spec.nose;
      ctx.strokeStyle = n.color;
      ctx.lineWidth = n.lw || 1.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, n.a0 != null ? n.a0 : 0.25, n.a1 != null ? n.a1 : Math.PI - 0.35);
      ctx.stroke();
    }

    // 5. Optional mouth
    if (spec.mouth) {
      const m = spec.mouth;
      const mOpts = m.phase != null ? Object.assign({}, m.opts || {}, { phase: m.phase }) : m.opts;
      drawExpressiveMouth(ctx, m.x, m.y, m.style, m.open, m.color, mOpts);
    }
  }

  window.LydiaGame.Art.Rig2D = {
    drawShoulderOutline: drawShoulderOutline,
    drawJointedLimb: drawJointedLimb,
    drawExpressiveMouth: drawExpressiveMouth,
    drawStorybookFace: drawStorybookFace
  };
})();
