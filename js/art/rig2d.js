(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Art = window.LydiaGame.Art || {};

  /**
   * Analytical law-of-cosines 2-bone IK solver in Canvas coords (+x forward, +y down).
   * bendDir >= 0: knee bends FORWARD (+x)
   * bendDir <  0: elbow bends BACKWARD (-x)
   */
  function solveTwoBoneIK(rootX, rootY, targetX, targetY, L1, L2, bendDir) {
    const dx = targetX - rootX;
    const dy = targetY - rootY;
    const rawD = Math.hypot(dx, dy);
    const minD = Math.abs(L1 - L2) + 0.5;
    const maxD = L1 + L2 - 0.5;
    const d = Math.max(minD, Math.min(maxD, rawD || minD));
    const baseAng = Math.atan2(dy, dx);
    const cosA = Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)));
    const alpha = Math.acos(cosA);
    const ang1 = bendDir >= 0 ? baseAng - alpha : baseAng + alpha;
    const midX = rootX + Math.cos(ang1) * L1;
    const midY = rootY + Math.sin(ang1) * L1;
    const ang2 = Math.atan2(targetY - midY, targetX - midX);
    const endX = midX + Math.cos(ang2) * L2;
    const endY = midY + Math.sin(ang2) * L2;
    return { midX: midX, midY: midY, endX: endX, endY: endY, ang1: ang1, ang2: ang2 };
  }

  /**
   * Realistic stance/swing foot trajectory for a single walking leg.
   * Swing half (0..PI): arches forward off the ground.
   * Stance half (PI..2PI): planted linearly front -> back at groundY.
   */
  function computeWalkFootTarget(phase, strideLen, liftHeight, groundY) {
    const TWO_PI = Math.PI * 2;
    const u = ((phase % TWO_PI) + TWO_PI) % TWO_PI;
    if (u < Math.PI) {
      const s = u / Math.PI;
      return {
        x: -strideLen + s * 2 * strideLen,
        y: groundY - Math.sin(s * Math.PI) * liftHeight,
        footAngle: Math.sin(s * Math.PI * 2) * 0.16
      };
    }
    const s = (u - Math.PI) / Math.PI;
    return {
      x: strideLen - s * 2 * strideLen,
      y: groundY,
      footAngle: 0
    };
  }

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

  function drawTaperedSegment(ctx, x1, y1, x2, y2, r1, r2, fill, stroke, lw) {
    const lineW = lw == null ? 2.1 : lw;
    if (stroke && lineW > 0) {
      traceTaperedCapsule(ctx, x1, y1, x2, y2, r1 + lineW, r2 + lineW);
      ctx.fillStyle = stroke;
      ctx.fill();
    }
    if (fill) {
      traceTaperedCapsule(ctx, x1, y1, x2, y2, r1, r2);
      ctx.fillStyle = fill;
      ctx.fill();
    }
  }

  /**
   * Seamless 2-segment jointed limb (no intersecting ink seam at knee/elbow!).
   * Optional shadeFill paints a subtle soft cel-shadow strip along the inner/back half.
   */
  function drawJointedLimb(ctx, x0, y0, x1, y1, x2, y2, r0, r1, r2, fill, shadeFill, stroke, lw) {
    const lineW = lw == null ? 2.1 : lw;
    const inkCol = stroke || window.LydiaGame.Constants.INK;

    // Pass 1: Continuous outer ink silhouette
    ctx.fillStyle = inkCol;
    traceTaperedCapsule(ctx, x0, y0, x1, y1, r0 + lineW, r1 + lineW);
    ctx.fill();
    traceTaperedCapsule(ctx, x1, y1, x2, y2, r1 + lineW, r2 + lineW);
    ctx.fill();

    // Pass 2: Continuous inner base fill (merges cleanly across joint)
    ctx.fillStyle = fill;
    traceTaperedCapsule(ctx, x0, y0, x1, y1, r0, r1);
    ctx.fill();
    traceTaperedCapsule(ctx, x1, y1, x2, y2, r1, r2);
    ctx.fill();

    // Optional soft cel-shade ribbon inside limb silhouette
    if (shadeFill) {
      ctx.save();
      ctx.fillStyle = shadeFill;
      const n0x = -(y1 - y0);
      const n0y = x1 - x0;
      const l0 = Math.hypot(n0x, n0y) || 1;
      const off0x = (n0x / l0) * (r0 * 0.36);
      const off0y = (n0y / l0) * (r0 * 0.36);
      traceTaperedCapsule(ctx, x0 + off0x, y0 + off0y, x1 + off0x * 0.85, y1 + off0y * 0.85, r0 * 0.48, r1 * 0.45);
      ctx.fill();

      const n1x = -(y2 - y1);
      const n1y = x2 - x1;
      const l1 = Math.hypot(n1x, n1y) || 1;
      const off1x = (n1x / l1) * (r1 * 0.36);
      const off1y = (n1y / l1) * (r1 * 0.36);
      traceTaperedCapsule(ctx, x1 + off1x * 0.85, y1 + off1y * 0.85, x2 + off1x * 0.65, y2 + off1y * 0.65, r1 * 0.44, r2 * 0.42);
      ctx.fill();
      ctx.restore();
    }
  }

  /**
   * Multi-harmonic organic breathing (slightly slower exhale than inhale, ~3.0s period).
   */
  function getBreathing(t, seed) {
    const s = seed || 0;
    const raw = 0.5 + 0.5 * Math.sin(t * 2.1 + s);
    const breath = Math.pow(raw, 1.35);
    const delayed = Math.pow(0.5 + 0.5 * Math.sin(t * 2.1 + s - 0.45), 1.35);
    return {
      breath: breath,
      chestRise: -2.6 * breath,
      shoulderLift: -1.8 * breath,
      chestScaleX: 1 + 0.022 * breath,
      chestScaleY: 1 + 0.018 * breath,
      headBob: -1.3 * delayed,
      headTilt: Math.sin(t * 1.05 + s * 1.7) * 0.026,
      armDrift: (breath - 0.5) * 0.07
    };
  }

  /**
   * Null-safe reader for active speaker speech & lip-sync state.
   */
  function getSpeakerSpeech(state, speakerId) {
    if (
      state &&
      state.speech &&
      state.speech.speaker === speakerId &&
      (state.speech.talking || state.speech.mouthOpen > 0.02)
    ) {
      return {
        talking: Boolean(state.speech.talking),
        mouthOpen: state.speech.mouthOpen || 0,
        energy: state.speech.energy || 0,
        phase: state.speech.phase || 0
      };
    }
    return { talking: false, mouthOpen: 0, energy: 0, phase: 0 };
  }

  /**
   * Expressive conversational body language driven by speech energy & mouth openness.
   */
  function getTalkingMotion(speech, t, seed) {
    if (!speech || (!speech.talking && speech.mouthOpen <= 0.02)) {
      return { headNod: 0, torsoBounce: 0, torsoLean: 0, gestureWave: 0, elbowFlex: 0 };
    }
    const e = speech.energy || 0;
    const mo = speech.mouthOpen || 0;
    const s = seed || 0;
    const p = speech.phase || t;
    return {
      headNod: (Math.sin(p * 6.8 + s) * 0.045 + mo * 0.032) * e,
      torsoBounce: -(Math.abs(Math.sin(p * 5.2 + s * 0.7)) * 2.2) * e,
      torsoLean: Math.sin(p * 3.1 + s) * 0.028 * e,
      gestureWave: Math.sin(p * 7.4 + s * 1.3) * 8.5 * e,
      elbowFlex: (0.45 + 0.55 * Math.sin(p * 5.6 + s)) * e
    };
  }

  /**
   * Lip-synced expressive mouth renderer.
   * When mouthOpen > 0.08: organic talking oval + pink tongue hint.
   * Otherwise: closed storybook smile/remind/worried/happy arc.
   */
  function drawExpressiveMouth(ctx, cx, cy, style, mouthOpen, strokeColor) {
    const lineCol = strokeColor || '#b95a50';
    const mo = Math.max(0, Math.min(1, mouthOpen || 0));

    if (mo > 0.08) {
      // Friendly smiling D-shaped open talking mouth (not a surprised "O"!)
      const w = 5.4 + mo * 3.0;
      const h = 2.0 + mo * 5.4;
      ctx.save();
      ctx.translate(cx, cy - 0.5);
      ctx.beginPath();
      ctx.moveTo(-w, 0);
      ctx.quadraticCurveTo(0, 0.8, w, 0);
      ctx.bezierCurveTo(w, h * 1.15, -w, h * 1.15, -w, 0);
      ctx.closePath();
      ctx.fillStyle = '#a84448';
      ctx.fill();

      if (mo > 0.32) {
        ctx.save();
        ctx.clip();
        ctx.fillStyle = '#e88088';
        ctx.beginPath();
        ctx.ellipse(0, h * 0.92, w * 0.72, h * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 1.9;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = style === 'happy' ? 2.4 : 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (style === 'happy') {
      ctx.arc(cx, cy, 7.2, 0.14, Math.PI - 0.14);
    } else if (style === 'worried') {
      ctx.arc(cx, cy + 5.5, 4.8, Math.PI + 0.35, Math.PI * 2 - 0.35);
    } else if (style === 'remind') {
      ctx.arc(cx, cy + 0.5, 5.0, 0.18, Math.PI - 0.18);
    } else {
      ctx.arc(cx, cy, 5.6, 0.15, Math.PI - 0.15);
    }
    ctx.stroke();
    ctx.restore();
  }

  window.LydiaGame.Art.Rig2D = {
    solveTwoBoneIK: solveTwoBoneIK,
    computeWalkFootTarget: computeWalkFootTarget,
    drawTaperedSegment: drawTaperedSegment,
    drawJointedLimb: drawJointedLimb,
    getBreathing: getBreathing,
    getSpeakerSpeech: getSpeakerSpeech,
    getTalkingMotion: getTalkingMotion,
    drawExpressiveMouth: drawExpressiveMouth
  };
})();
