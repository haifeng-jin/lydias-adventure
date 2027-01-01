(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Art = window.LydiaGame.Art || {};

  const GENTLE_MOUTH_OPTS = {
    openBaseW: 3.3, openAmpW: 1.25,
    openBaseH: 0.6, openAmpH: 3.2,
    openOffsetY: 0.25,
    openFill: '#9c4048', tongueFill: '#e28088',
    tongueY: 0.84, tongueW: 0.64, tongueH: 0.44, openLw: 1.45,
    closedCurve: 'quad',
    happyLw: 2.0, happyHalfW: 5.1, happyTopY: -0.3, happySag: 3.2,
    smileLw: 1.85, smileHalfW: 4.3, smileTopY: -0.1, smileSag: 2.1
  };

  function getActiveSkinEgg(state) {
    const plot = state && state.plot;
    return (plot && (plot.skinEgg || plot.rapunzelEgg)) || null;
  }

  function getCharMagicEffect(state, charId) {
    const egg = getActiveSkinEgg(state);
    if (!egg || egg.charId !== charId || (egg.wrapProgress || 0) <= 0.12) return null;
    return egg.kind || 'rapunzel';
  }

  function withOptionalSkinMagic(ctx, x, y, t, opts, defaultCharId, drawFn) {
    const o = opts || {};
    const Chars = window.LydiaGame.Art && window.LydiaGame.Art.Characters;
    if (
      o.withSkinMagic &&
      !o._insideSkinMagic &&
      o.state &&
      Chars &&
      typeof Chars.drawCharacterWithSkinMagic === 'function'
    ) {
      const charId = o.charId || defaultCharId;
      Chars.drawCharacterWithSkinMagic(ctx, o.state, charId, x, y, t, function () {
        drawFn(Object.assign({}, o, { _insideSkinMagic: true }));
      });
      return;
    }
    drawFn(o);
  }

  // Safely fill, optionally clip & paint interior details, then re-trace & stroke the outer contour.
  function fillClipStroke(ctx, traceFn, fillStyle, insideFn, lineWidth, strokeColor) {
    const INK = window.LydiaGame.Constants.INK;
    ctx.beginPath();
    traceFn();
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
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
    ctx.strokeStyle = strokeColor || INK;
    ctx.lineWidth = lineWidth != null ? lineWidth : 2.1;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function drawHand(ctx, x, y, r, fill, ink) {
    ctx.fillStyle = fill;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  function drawRibbedCuff(ctx, x, y, ang, fill, ink) {
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    P.fillStrokeRounded(ctx, -4.5, -5.6, 6.2, 11.2, 2.5, fill, ink, 1.5);
    ctx.restore();
  }

  function traceGarmentTorso(ctx, g) {
    const topY = g.topY;
    const botY = g.botY;
    const neckHalfW = g.neckHalfW != null ? g.neckHalfW : 11;
    const shHalfW = g.shHalfW;
    const shDrop = g.shDrop != null ? g.shDrop : 9.5;
    const midHalfW = g.midHalfW != null ? g.midHalfW : shHalfW * 0.94;
    const hemHalfW = g.hemHalfW != null ? g.hemHalfW : shHalfW * 0.90;
    const ribY = g.ribH ? botY - g.ribH : null;
    const blouseOut = g.blouseOut != null ? g.blouseOut : 2.4;
    const hemArc = g.hemArc != null ? g.hemArc : 2.6;
    const midY = topY + (botY - topY) * 0.54;

    ctx.beginPath();
    ctx.moveTo(-neckHalfW, topY);
    ctx.quadraticCurveTo(0, topY - 1.6, neckHalfW, topY);
    ctx.bezierCurveTo(
      neckHalfW + (shHalfW - neckHalfW) * 0.56, topY + shDrop * 0.24,
      shHalfW, topY + shDrop * 0.68,
      shHalfW, topY + shDrop + 5
    );

    if (ribY != null) {
      ctx.bezierCurveTo(shHalfW + 1.0, midY - 6, midHalfW + blouseOut, ribY - 12, midHalfW + blouseOut * 0.5, ribY);
      ctx.quadraticCurveTo(hemHalfW + 1.2, ribY + (botY - ribY) * 0.55, hemHalfW, botY - 2.2);
    } else {
      ctx.bezierCurveTo(shHalfW + 0.5, midY - 4, midHalfW, midY + 11, hemHalfW, botY - 3.0);
    }

    ctx.quadraticCurveTo(hemHalfW * 0.55, botY + hemArc, 0, botY + hemArc);
    ctx.quadraticCurveTo(-hemHalfW * 0.55, botY + hemArc, -hemHalfW, botY - 2.2);

    if (ribY != null) {
      ctx.quadraticCurveTo(-hemHalfW - 1.2, ribY + (botY - ribY) * 0.55, -(midHalfW + blouseOut * 0.5), ribY);
      ctx.bezierCurveTo(-(midHalfW + blouseOut), ribY - 12, -(shHalfW + 1.0), midY - 6, -shHalfW, topY + shDrop + 5);
    } else {
      ctx.bezierCurveTo(-midHalfW, midY + 11, -shHalfW - 0.5, midY - 4, -shHalfW, topY + shDrop + 5);
    }

    ctx.bezierCurveTo(
      -shHalfW, topY + shDrop * 0.68,
      -(neckHalfW + (shHalfW - neckHalfW) * 0.56), topY + shDrop * 0.24,
      -neckHalfW, topY
    );
    ctx.closePath();
  }

  function traceTaperedCapsule(ctx, x1, y1, x2, y2, r1, r2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const d = Math.hypot(dx, dy);
    ctx.beginPath();
    if (d <= Math.abs(r1 - r2) + 0.05) {
      ctx.arc(r1 >= r2 ? x1 : x2, r1 >= r2 ? y1 : y2, Math.max(r1, r2), 0, Math.PI * 2);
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

  function resolveCharacterPose(opts, charId, poseKey, targetPose, resolveOpts, cfg) {
    const Skel = window.LydiaGame.Skeleton;
    const o = opts || {};
    const c = cfg || {};
    const id = o.charId || charId;
    const effect = c.walking ? null : getCharMagicEffect(o.state, id);
    const isFrozen = !c.walking && (c.forceFrozen || effect === 'elsa');
    const isScanned = !c.walking && !isFrozen && (c.forceScanned || effect === 'rainbow');
    const isTied = !c.walking && !isFrozen && !isScanned && (c.forceTied || effect === 'rapunzel');
    let finalKey = poseKey;
    let finalPose = targetPose;
    if (isFrozen && Skel && typeof Skel.applyFrozenPose === 'function') {
      const frozen = Skel.applyFrozenPose(poseKey, targetPose, resolveOpts && resolveOpts.t, c.boundPreset || 'child', Boolean(c.talking));
      finalKey = frozen.poseKey;
      finalPose = frozen.targetPose;
    } else if (isScanned && Skel && typeof Skel.applyScannedPose === 'function') {
      const scanned = Skel.applyScannedPose(poseKey, targetPose, resolveOpts && resolveOpts.t, c.boundPreset || 'child', Boolean(c.talking));
      finalKey = scanned.poseKey;
      finalPose = scanned.targetPose;
    } else if (isTied && Skel && typeof Skel.applyBoundPose === 'function') {
      const bound = Skel.applyBoundPose(poseKey, targetPose, resolveOpts && resolveOpts.t, c.boundPreset || 'child', Boolean(c.talking));
      finalKey = bound.poseKey;
      finalPose = bound.targetPose;
    }
    return Skel.resolvePose(o.state, id, finalKey, finalPose, resolveOpts);
  }

  function resolveChildNpcRig(t, opts, cfg) {
    const Skel = window.LydiaGame.Skeleton;
    const o = opts || {};
    const pose = o.pose || cfg.pose || 'idle';
    const charId = o.charId || cfg.charId;
    const walking = Boolean(o.walking);
    const walkPhase = o.walkPhase || 0;
    const speech = o.speech || (o.state ? Skel.getSpeakerSpeech(o.state, charId) : { talking: false, mouthOpen: 0, energy: 0, phase: 0 });
    const breath = Skel.getBreathing(t, cfg.breathSeed);
    const talk = Skel.getTalkingMotion(speech, t, cfg.talkSeed);
    const magicEffect = walking ? null : getCharMagicEffect(o.state, charId);
    const isSleepMagic = magicEffect === 'aurora';
    const blink = isSleepMagic || (cfg.blinkPeriod ? (t % cfg.blinkPeriod) > (cfg.blinkPeriod - 0.14) : false);
    const shY = (cfg.shYBase != null ? cfg.shYBase : -114) + breath.shoulderLift * 0.6;

    const gait = walking
      ? Skel.computeWalkGait(walkPhase, {
          preset: 'child',
          forwardDir: 1,
          farHandCenterX: cfg.farWalkX != null ? cfg.farWalkX : 15,
          nearHandCenterX: cfg.nearWalkX != null ? cfg.nearWalkX : -14,
          farHandY: cfg.walkHandY != null ? cfg.walkHandY : -78,
          nearHandY: cfg.walkHandY != null ? cfg.walkHandY : -78
        })
      : null;

    const isHiding = !gait && pose === 'hiding';
    const isSlide = !gait && pose === 'slide';
    const isHappy = !gait && (pose === 'happy' || pose === 'wave' || pose === 'slide');
    const targetPelvisDrop = gait ? gait.pelvisDrop : (isSlide ? 16 : (isHiding ? 7.5 : 0));
    const targetFarFoot = gait
      ? gait.farFoot
      : isSlide
      ? { x: 38, y: -32, footAngle: 0.34 }
      : isHiding
      ? { x: 10, y: -10, footAngle: 0 }
      : { x: 8, y: -10, footAngle: 0 };
    const targetNearFoot = gait
      ? gait.nearFoot
      : isSlide
      ? { x: 28, y: -27, footAngle: 0.30 }
      : isHiding
      ? { x: -9, y: -10, footAngle: 0 }
      : { x: -8, y: -10, footAngle: 0 };

    let farHandTarget;
    let nearHandTarget;
    if (gait) {
      farHandTarget = gait.farHand;
      nearHandTarget = gait.nearHand;
    } else if (isSleepMagic) {
      const snore = Math.sin(t * 3.1);
      farHandTarget = { x: 18, y: -70 + snore * 2, bendDir: -1 };
      nearHandTarget = { x: -16, y: -70 - snore * 2, bendDir: -1 };
    } else if (isSlide) {
      // Joyful seated slide pose with both arms cheering up!
      farHandTarget = { x: 30, y: -148 + Math.sin(t * 8) * 3, bendDir: -1 };
      nearHandTarget = { x: -32, y: -146 + Math.cos(t * 8) * 3, bendDir: 1 };
    } else if (isHiding) {
      // Cute hide-and-seek crouching peek pose (hands tucked up near chest/chin)
      const peekShift = Math.sin(t * 2.8 + cfg.breathSeed) * 2.0;
      farHandTarget = { x: 24 + peekShift, y: -112 - (speech.talking ? talk.elbowFlex * 5 : 0), bendDir: -1 };
      nearHandTarget = { x: 9, y: -104 + peekShift * 0.5, bendDir: -1 };
    } else if (typeof cfg.getIdleHands === 'function') {
      const h = cfg.getIdleHands(pose, breath, talk, speech, t);
      farHandTarget = h.farHand;
      nearHandTarget = h.nearHand;
    } else {
      farHandTarget = isHappy
        ? { x: 39 + Math.sin(t * 6.0) * 6, y: -144, bendDir: -1 }
        : speech.talking
        ? { x: 35 + talk.elbowFlex * 4, y: -108 - talk.elbowFlex * 9 + talk.gestureWave * 0.6, bendDir: -1 }
        : { x: 24 + breath.armDrift * 9, y: -78, bendDir: -1 };
      nearHandTarget = isHappy
        ? { x: -25 - Math.sin(t * 6.0) * 3, y: -96, bendDir: -1 }
        : speech.talking
        ? { x: 3 + talk.elbowFlex * 5, y: -94 - talk.gestureWave * 0.45, bendDir: -1 }
        : { x: -23 - breath.armDrift * 8, y: -78, bendDir: -1 };
    }

    const hopTarget = (!gait && !isSleepMagic && !isSlide && pose === 'happy' && !magicEffect)
      ? -Math.abs(Math.sin(t * 5.2 + cfg.breathSeed)) * 4.5
      : 0;

    const poseSpec = {
      pelvisDrop: targetPelvisDrop,
      hop: hopTarget,
      upperOffsetY: breath.chestRise * 0.78 + talk.torsoBounce * 0.65 + targetPelvisDrop,
      torsoTilt: isSleepMagic
        ? 0.055 + Math.sin(t * 3.1) * 0.025
        : isSlide
        ? -0.16
        : isHiding
        ? 0.085 + talk.torsoLean * 0.5
        : talk.torsoLean * 0.78 + (gait ? gait.torsoTilt : 0),
      headAngle: isSleepMagic
        ? 0.24 + Math.sin(t * 3.1) * 0.065
        : isHiding
        ? -0.05 + Math.sin(t * 2.1 + cfg.breathSeed) * 0.03 + talk.headNod
        : breath.headTilt + talk.headNod,
      farFoot: targetFarFoot,
      nearFoot: targetNearFoot,
      farHand: farHandTarget,
      nearHand: nearHandTarget
    };

    const poseKey = (walking ? 'walk' : pose) + (speech.talking ? '_talk' : '');
    const resolved = resolveCharacterPose(
      o,
      charId,
      poseKey,
      poseSpec,
      { t: t, duration: walking ? 0.20 : (speech.talking ? 0.32 : 0.38), snap: isSlide },
      { walking: walking, forceTied: pose === 'tied', talking: speech.talking, boundPreset: 'child' }
    );

    return {
      pose: pose,
      walking: walking,
      walkPhase: walkPhase,
      speech: speech,
      breath: breath,
      talk: talk,
      blink: blink,
      shY: shY,
      magicEffect: magicEffect,
      resolved: resolved
    };
  }

  function drawChildIKLegs(ctx, hipY, farFoot, nearFoot, style) {
    const INK = window.LydiaGame.Constants.INK;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const legLen = style.legLen || 24.4;
    const r0 = style.r0 != null ? style.r0 : 6.4;
    const r1 = style.r1 != null ? style.r1 : 5.8;
    const r2 = style.r2 != null ? style.r2 : 5.2;
    const farHipX = style.farHipX != null ? style.farHipX : 8;
    const nearHipX = style.nearHipX != null ? style.nearHipX : -8;

    function drawOne(hipX, foot, fill, shade, isFar) {
      const straightStand = Math.abs(foot.x - hipX) <= 1.5 && Math.abs(foot.footAngle || 0) <= 0.02 && foot.y >= -10.5 && hipY <= -57.5;
      const ik = straightStand
        ? { midX: (hipX + foot.x) * 0.5, midY: (hipY + foot.y) * 0.5, endX: foot.x, endY: foot.y, ang1: Math.PI / 2, ang2: Math.PI / 2 }
        : Skel.solveTwoBoneIK(hipX, hipY, foot.x, foot.y, legLen, legLen, 1);
      Rig2D.drawJointedLimb(ctx, hipX, hipY, ik.midX, ik.midY, ik.endX, ik.endY, r0, r1, r2, fill, shade, INK, 2.0);
      if (typeof style.drawCuff === 'function') {
        style.drawCuff(ctx, ik, isFar);
      }
      if (typeof style.drawShoe === 'function') {
        ctx.save();
        ctx.translate(ik.endX, ik.endY - 2);
        ctx.rotate(foot.footAngle || 0);
        style.drawShoe(ctx, foot, ik, isFar);
        ctx.restore();
      }
    }

    drawOne(farHipX, farFoot, style.farFill, style.farShade, true);
    drawOne(nearHipX, nearFoot, style.nearFill, style.nearShade, false);
  }

  // Draws horizontal stripes clipped neatly across a 2-segment jointed sleeve!
  function drawStripedArmStripes(ctx, x0, y0, x1, y1, x2, y2, r0, r1, r2, stripeCol, shadeCol) {
    ctx.save();
    // Clip to upper + lower arm interior capsules
    ctx.beginPath();
    function addCap(ax, ay, bx, by, ra, rb) {
      const dx = bx - ax;
      const dy = by - ay;
      const d = Math.hypot(dx, dy);
      if (d <= Math.abs(ra - rb) + 0.05) {
        ctx.arc(ra >= rb ? ax : bx, ra >= rb ? ay : by, Math.max(ra, rb), 0, Math.PI * 2);
        return;
      }
      const a = Math.atan2(dy, dx);
      const beta = Math.asin(Math.max(-0.999, Math.min(0.999, (ra - rb) / d)));
      const sA = a + Math.PI / 2 - beta;
      const eA = a - Math.PI / 2 + beta;
      ctx.moveTo(ax + Math.cos(sA) * ra, ay + Math.sin(sA) * ra);
      ctx.arc(ax, ay, ra, sA, eA, false);
      ctx.arc(bx, by, rb, eA, sA, false);
      ctx.closePath();
    }
    addCap(x0, y0, x1, y1, r0 - 0.3, r1 - 0.3);
    addCap(x1, y1, x2, y2, r1 - 0.3, r2 - 0.3);
    ctx.clip();

    function paintSegmentBands(ax, ay, bx, by, fracList, bandLen) {
      const ang = Math.atan2(by - ay, bx - ax);
      const segL = Math.hypot(bx - ax, by - ay);
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(ang);
      ctx.fillStyle = stripeCol;
      for (let i = 0; i < fracList.length; i++) {
        const cx = segL * fracList[i];
        ctx.fillRect(cx - bandLen * 0.5, -14, bandLen, 28);
      }
      ctx.restore();
    }

    paintSegmentBands(x0, y0, x1, y1, [0.22, 0.76], 6.4);
    paintSegmentBands(x1, y1, x2, y2, [0.34, 0.84], 5.8);

    if (shadeCol) {
      ctx.fillStyle = shadeCol;
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      const nx = -(y2 - y0);
      const ny = x2 - x0;
      const l = Math.hypot(nx, ny) || 1;
      const ox = (nx / l) * 3.0;
      const oy = (ny / l) * 3.0;
      ctx.moveTo(x0 + ox, y0 + oy);
      ctx.lineTo(x1 + ox, y1 + oy);
      ctx.lineTo(x2 + ox, y2 + oy);
      ctx.lineWidth = 5.5;
      ctx.strokeStyle = shadeCol;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function drawMiniBearPatch(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale || 1, scale || 1);

    // Cute round brown bear ears
    ctx.fillStyle = '#8b5a34';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(-4.6, -4.6, 2.4, 0, Math.PI * 2);
    ctx.arc(4.6, -4.6, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bear head
    ctx.fillStyle = '#a36c41';
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.2, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cream snout oval
    ctx.fillStyle = '#ebd2b1';
    ctx.beginPath();
    ctx.ellipse(0, 1.4, 3.1, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tiny eyes & nose
    ctx.fillStyle = '#2d1e18';
    ctx.beginPath();
    ctx.arc(-2.2, -0.7, 0.8, 0, Math.PI * 2);
    ctx.arc(2.2, -0.7, 0.8, 0, Math.PI * 2);
    ctx.arc(0, 0.7, 0.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /**
   * 番番 (Fanfan) — 4-5yo East Asian boy matching Sherry/Joyce child proportions.
   * Short cropped black-brown hair with short bangs, cute slightly prominent ears,
   * thick burgundy-maroon & cream-white striped crewneck sweatshirt with tiny brown bear patch,
   * relaxed dark navy pants, and dark navy & cream sneakers.
   */
  function drawFanfan(ctx, x, y, t, opts) {
    withOptionalSkinMagic(ctx, x, y, t, opts, 'fanfan', function (o) {
      const INK = window.LydiaGame.Constants.INK;
      const P = window.LydiaGame.Art.Primitives;
      const Rig2D = window.LydiaGame.Art.Rig2D;
      const Skel = window.LydiaGame.Skeleton;
      const faceDir = o.faceDir != null ? o.faceDir : -1;

      const rig = resolveChildNpcRig(t, o, {
        charId: 'fanfan',
        breathSeed: 2.7,
        talkSeed: 3.1,
        blinkPeriod: 4.0,
        shYBase: -114,
        farWalkX: 16,
        nearWalkX: -15,
        walkHandY: -78
      });
      const speech = rig.speech;
      const breath = rig.breath;
      const blink = rig.blink;
      const shY = rig.shY;
      const resolved = rig.resolved;
      const pose = rig.pose;

      ctx.save();
      if (!o.noShadow && pose !== 'slide') {
        P.drawShadowEllipse(ctx, x, y + 6, 28, 9, 0.22);
      }
      ctx.translate(x, y + (resolved.hop || 0));
      ctx.scale((faceDir >= 0 ? 1 : -1) * 1.06, 1.06);

      const hairMain = '#261f1d';
      const hairDeep = '#1a1514';
      const hairGloss = '#4f433f';
      const skinNear = '#f4cfa8';
      const skinFar = '#e2ba92';
      const skinShade = '#d6ac83';
      const earInner = '#c99770';
      const stripeMaroon = '#6d1f30';
      const stripeMaroonFar = '#5a1827';
      const stripeCream = '#f5efe4';
      const stripeCreamFar = '#e5ddd0';
      const ribCream = '#eae1d2';
      const ribCreamFar = '#d9cfbe';
      const pantNear = '#313d52';
      const pantFar = '#263042';
      const pantShade = '#202938';

      // IK legs: relaxed dark navy pants + dark navy & cream sneakers
      drawChildIKLegs(ctx, -58 + resolved.pelvisDrop, resolved.farFoot, resolved.nearFoot, {
        legLen: 24.4,
        r0: 6.8, r1: 6.2, r2: 5.5,
        farHipX: 8, nearHipX: -8,
        farFill: pantFar, farShade: pantShade,
        nearFill: pantNear, nearShade: pantFar,
        drawCuff: function (c, ik, isFar) {
          const cx = ik.midX + (ik.endX - ik.midX) * 0.84;
          const cy = ik.midY + (ik.endY - ik.midY) * 0.84;
          c.save();
          c.translate(cx, cy);
          c.rotate(ik.ang2 - Math.PI / 2);
          P.fillStrokeRounded(c, -6.4, -2.5, 12.8, 5.2, 2.2, isFar ? '#222b3b' : '#2b364a', INK, 1.35);
          c.restore();
        },
        drawShoe: function (c, foot, ik, isFar) {
          const shoeCol = isFar ? '#263042' : '#323f56';
          P.fillStrokeRounded(c, -8.8, -2.2, 22.0, 14.0, 6.2, shoeCol, INK, 1.95);
          // Cream outsole
          c.fillStyle = '#f4efe4';
          c.beginPath();
          c.roundRect(-7.6, 8.2, 19.6, 3.6, 1.8);
          c.fill();
          // Cream rounded toe cap
          c.fillStyle = '#f4efe4';
          c.beginPath();
          c.ellipse(9.5, 5.2, 4.4, 3.2, 0.12, 0, Math.PI * 2);
          c.fill();
          // Cute cream velcro straps across instep
          c.strokeStyle = '#efe8da';
          c.lineWidth = 1.6;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(0.2, 1.2); c.lineTo(5.6, 3.2);
          c.moveTo(2.4, -0.5); c.lineTo(7.4, 1.4);
          c.stroke();
        }
      });

      // Upper body group
      ctx.save();
      ctx.translate(0, -58 + resolved.upperOffsetY);
      ctx.rotate(resolved.torsoTilt);
      ctx.translate(0, 58);

      // Far arm (+16) — BEHIND torso, striped burgundy/cream sleeve + cream ribbed cuff
      const farArmIK = Skel.solveLimbTarget(16, shY, resolved.farHand, 19, 18, -1);
      Rig2D.drawJointedLimb(ctx, 16, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 7.0, 6.2, 5.4, stripeCreamFar, '#d7cebe', INK, 2.0);
      drawStripedArmStripes(ctx, 16, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 7.0, 6.2, 5.4, stripeMaroonFar, '#3d0e1a');
      drawRibbedCuff(ctx, farArmIK.endX, farArmIK.endY, farArmIK.ang2, ribCreamFar, INK);
      drawHand(ctx, farArmIK.endX, farArmIK.endY, 5.9, skinFar, INK);

      // Torso: relaxed oversized burgundy & cream wide-striped crewneck sweatshirt
      Rig2D.drawShoulderOutline(ctx, -15, shY, 7.0, INK, 2.0);
      ctx.save();
      ctx.translate(0, -58);
      ctx.scale(breath.chestScaleX, breath.chestScaleY);
      ctx.translate(0, 58);

      // Subtle navy pant hip bridge tucked cleanly beneath sweater hem so legs join smoothly
      ctx.fillStyle = pantNear;
      ctx.beginPath();
      ctx.roundRect(-15.5, -67, 31, 11, 5);
      ctx.fill();

      const traceFanfanSweater = function () {
        traceGarmentTorso(ctx, {
          topY: -129, botY: -62.5, neckHalfW: 11.2, shHalfW: 24.4, shDrop: 9.0,
          midHalfW: 23.6, hemHalfW: 21.8, ribH: 7.8, blouseOut: 2.8, hemArc: 2.5
        });
      };

      fillClipStroke(ctx, traceFanfanSweater, stripeCream, function () {
        // Wide horizontal burgundy-maroon stripes following natural gentle torso curve
        ctx.fillStyle = stripeMaroon;
        const stripeYs = [-129.5, -110.0, -91.5, -75.0];
        const stripeHs = [10.8, 10.5, 9.8, 7.2];
        for (let i = 0; i < stripeYs.length; i++) {
          const sy = stripeYs[i];
          const sh = stripeHs[i];
          ctx.beginPath();
          ctx.moveTo(-30, sy);
          ctx.quadraticCurveTo(0, sy + 2.4, 30, sy);
          ctx.lineTo(30, sy + sh);
          ctx.quadraticCurveTo(0, sy + sh + 2.4, -30, sy + sh);
          ctx.closePath();
          ctx.fill();
        }
        // Soft cel-shading on back (-x) side & warm highlight on front chest
        ctx.fillStyle = 'rgba(48, 22, 30, 0.16)';
        ctx.fillRect(-28, -132, 13.5, 76);
        ctx.fillStyle = 'rgba(255, 252, 245, 0.18)';
        ctx.fillRect(10, -126, 15, 56);
        // Cream ribbed bottom hem cuff
        ctx.fillStyle = ribCream;
        ctx.fillRect(-26, -70.3, 52, 12);
        ctx.strokeStyle = 'rgba(72, 54, 48, 0.36)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(-25, -70.3);
        ctx.quadraticCurveTo(0, -68.4, 25, -70.3);
        ctx.stroke();
        ctx.lineWidth = 1.0;
        for (let rx = -18; rx <= 18; rx += 4.5) {
          ctx.beginPath();
          ctx.moveTo(rx, -69.5);
          ctx.lineTo(rx, -61.5);
          ctx.stroke();
        }
      }, 2.2, INK);

      // Cream ribbed crewneck collar
      ctx.fillStyle = ribCream;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(2.5, -127.0, 12.6, 5.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = skinShade;
      ctx.beginPath();
      ctx.ellipse(2.5, -128.0, 8.2, 2.9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny cute brown bear patch on left/front chest (+x side)
      drawMiniBearPatch(ctx, 10.5, -106.5, 0.88);

      ctx.restore(); // torso breathing scale

      // Near arm (-15) — IN FRONT OF torso, seamless open shoulder + striped sleeve!
      const nearArmIK = Skel.solveLimbTarget(-15, shY, resolved.nearHand, 19, 18, -1);
      Rig2D.drawJointedLimb(ctx, -15, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 7.0, 6.2, 5.4, stripeCream, '#e4dac9', INK, 2.0, { openStart: true });
      drawStripedArmStripes(ctx, -15, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 7.0, 6.2, 5.4, stripeMaroon, '#4a1220');
      drawRibbedCuff(ctx, nearArmIK.endX, nearArmIK.endY, nearArmIK.ang2, ribCream, INK);
      drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 5.9, skinNear, INK);

      // 3/4 Head facing +x: short cropped black-brown hair, cute slightly prominent ears, calm bright eyes
      ctx.save();
      ctx.translate(0, -134 + breath.headBob);
      ctx.rotate(resolved.headAngle);
      ctx.translate(0, 134);

      // Neck
      P.fillStrokeRounded(ctx, -5.8, -139, 11.6, 13, 4.2, skinNear, INK, 1.85);
      ctx.fillStyle = skinShade;
      ctx.fillRect(-5.0, -138.2, 10.0, 3.8);

      // Cute peeking far-side slightly prominent ear (behind face contour on +x side!)
      ctx.fillStyle = skinFar;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.ellipse(22.2, -152.5, 4.4, 6.4, 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Close-cropped back skull silhouette
      ctx.fillStyle = hairDeep;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.05;
      ctx.beginPath();
      ctx.moveTo(-21.2, -156.5);
      ctx.bezierCurveTo(-24.0, -172.0, -18.5, -189.5, 1.0, -191.2);
      ctx.bezierCurveTo(18.5, -192.2, 26.8, -179.0, 24.5, -163.5);
      ctx.lineTo(-19.5, -154.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Soft sculpted child 3/4 face
      ctx.fillStyle = skinNear;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-18.8, -161.5);
      ctx.bezierCurveTo(-19.2, -183.0, 21.2, -183.0, 22.8, -161.0);
      ctx.bezierCurveTo(23.8, -147.0, 17.2, -133.5, 2.8, -133.2);
      ctx.bezierCurveTo(-11.2, -133.2, -19.5, -143.5, -18.8, -161.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cute slightly prominent near-side ear (seamless cheek join: NO black outline on the face-connecting side!)
      ctx.fillStyle = skinNear;
      ctx.beginPath();
      ctx.ellipse(-20.4, -152.2, 5.4, 7.2, -0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.95;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(-20.4, -152.2, 5.4, 7.2, -0.14, Math.PI * 0.44, Math.PI * 1.56);
      ctx.stroke();
      ctx.strokeStyle = earInner;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(-20.0, -152.2, 2.9, Math.PI * 0.55, Math.PI * 1.55);
      ctx.stroke();

      // Short cropped dark black-brown hair cap + soft organic short forehead bangs (zero hairline gap!)
      ctx.fillStyle = hairMain;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.95;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-19.6, -159.5);
      ctx.bezierCurveTo(-23.5, -172.0, -18.2, -189.8, 1.0, -191.5);
      ctx.bezierCurveTo(17.5, -192.5, 26.2, -180.5, 23.6, -166.8);
      // Soft organic short bangs matching photo-1 & concept art (curved micro-tufts, stays well above brows)
      ctx.quadraticCurveTo(21.0, -168.8, 18.8, -166.4);
      ctx.quadraticCurveTo(16.0, -169.8, 12.8, -167.0);
      ctx.quadraticCurveTo(9.8, -170.2, 6.4, -166.8);
      ctx.quadraticCurveTo(3.2, -170.5, -0.5, -166.8);
      ctx.quadraticCurveTo(-4.0, -170.0, -7.8, -166.6);
      ctx.quadraticCurveTo(-11.2, -169.2, -14.2, -166.2);
      ctx.quadraticCurveTo(-16.8, -163.5, -17.6, -157.8);
      ctx.lineTo(-19.6, -159.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle warm brown-black hair sheen arc
      ctx.strokeStyle = hairGloss;
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-11.5, -181.5);
      ctx.quadraticCurveTo(1.5, -185.5, 13.5, -181.0);
      ctx.stroke();

      // Calm bright eyes, gentle brows, soft blush & warm smile with lip-sync
      const eyesClosed = blink || (pose === 'happy' && !speech.talking && (t % 2.4) > 2.05);
      Rig2D.drawStorybookFace(ctx, {
        brows: {
          color: '#342724', lw: 1.75,
          curves: [[-7.4, -161.2, -3.5, -163.0, 0.2, -161.4], [9.2, -161.4, 13.0, -163.0, 16.5, -161.0]]
        },
        blush: { color: 'rgba(235, 146, 128, 0.28)', ovals: [[-5.8, -147.8, 4.2, 2.4], [15.4, -147.8, 4.0, 2.4]] },
        eyes: {
          color: '#201718', closed: eyesClosed, closedY: -155.4, closedR: 3.8, closedLw: 2.2,
          centers: [[-3.3, -155.4, -0.02], [12.7, -155.4, 0.02]],
          rx: 3.2, ry: 2.65, catchlightR: 1.05, catchOffsetX: 0.9, catchOffsetY: -0.85
        },
        nose: { color: '#c48d6e', lw: 1.4, x: 5.3, y: -150.4, r: 1.7 },
        mouth: {
          x: 5.0, y: -144.4,
          style: pose === 'happy' ? 'happy' : 'smile',
          open: speech.mouthOpen,
          phase: speech.phase,
          color: '#ad5e55',
          opts: Object.assign({}, GENTLE_MOUTH_OPTS, { smileHalfW: 3.9, smileSag: 1.85, smileLw: 1.85 })
        }
      });

      ctx.restore(); // head
      ctx.restore(); // upper body
      ctx.restore(); // root
    });
  }

  function drawCaramelEmblem(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale || 1, scale || 1);
    ctx.strokeStyle = '#f7ebd5';
    ctx.fillStyle = '#f7ebd5';

    // Outer scalloped vintage crest ring
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
    ctx.stroke();

    // Inner delicate dashed-dot ring
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 8.1, Math.sin(a) * 8.1, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center stylized 6-petal cream botanical rosette
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(3.3, 0, 2.2, 1.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Subtle curved ribbon flourishes top & bottom
    ctx.lineWidth = 1.15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 13.0, -Math.PI * 0.72, -Math.PI * 0.28);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 13.0, Math.PI * 0.28, Math.PI * 0.72);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * 琳琳 (Linlin) — 4-5yo East Asian girl matching Sherry/Joyce child proportions.
   * Glossy straight jet-black shoulder-length bob with short blunt bangs, rosy round cheeks,
   * joyful smiling eyes, warm caramel-ochre long-sleeve tee with cream circular emblem print,
   * soft dusty-lavender jogger pants with darker purple ankle cuffs, and white perforated Crocs clogs.
   */
  function drawLinlin(ctx, x, y, t, opts) {
    withOptionalSkinMagic(ctx, x, y, t, opts, 'linlin', function (o) {
      const INK = window.LydiaGame.Constants.INK;
      const P = window.LydiaGame.Art.Primitives;
      const Rig2D = window.LydiaGame.Art.Rig2D;
      const Skel = window.LydiaGame.Skeleton;
      const faceDir = o.faceDir != null ? o.faceDir : -1;

      const rig = resolveChildNpcRig(t, o, {
        charId: 'linlin',
        breathSeed: 4.6,
        talkSeed: 4.2,
        blinkPeriod: 3.7,
        shYBase: -114,
        farWalkX: 15,
        nearWalkX: -14,
        walkHandY: -78
      });
      const speech = rig.speech;
      const breath = rig.breath;
      const blink = rig.blink;
      const shY = rig.shY;
      const resolved = rig.resolved;
      const pose = rig.pose;
      const hairSway = rig.walking ? Math.sin(rig.walkPhase) * 2.4 : Math.sin(t * 1.8 + 0.6) * 0.7;

      ctx.save();
      if (!o.noShadow && pose !== 'slide') {
        P.drawShadowEllipse(ctx, x, y + 6, 28, 9, 0.22);
      }
      ctx.translate(x, y + (resolved.hop || 0));
      ctx.scale((faceDir >= 0 ? 1 : -1) * 1.05, 1.05);

      const hairMain = '#1b181d';
      const hairDeep = '#110f13';
      const hairGloss = '#4d4652';
      const skinNear = '#fbe0ca';
      const skinFar = '#ebd0b9';
      const skinShade = '#e2c2a8';
      const topMain = '#a85a12';
      const topFar = '#8e490d';
      const topShade = '#82410a';
      const topRib = '#985010';
      const topRibFar = '#7d400b';
      const pantNear = '#bda6bc';
      const pantFar = '#a68fa5';
      const pantShade = '#9b839a';
      const cuffNear = '#7f6c82';
      const cuffFar = '#6c5a6e';

      // IK legs: dusty-lavender jogger pants + darker purple ribbed cuffs + white perforated Crocs clogs
      drawChildIKLegs(ctx, -58 + resolved.pelvisDrop, resolved.farFoot, resolved.nearFoot, {
        legLen: 24.4,
        r0: 6.7, r1: 6.0, r2: 5.2,
        farHipX: 8, nearHipX: -8,
        farFill: pantFar, farShade: pantShade,
        nearFill: pantNear, nearShade: '#a890a8',
        drawCuff: function (c, ik, isFar) {
          const cx = ik.midX + (ik.endX - ik.midX) * 0.80;
          const cy = ik.midY + (ik.endY - ik.midY) * 0.80;
          c.save();
          c.translate(cx, cy);
          c.rotate(ik.ang2 - Math.PI / 2);
          P.fillStrokeRounded(c, -6.2, -3.2, 12.4, 6.6, 2.5, isFar ? cuffFar : cuffNear, INK, 1.45);
          // Subtle rib ticks on jogger cuff
          c.strokeStyle = 'rgba(54, 40, 58, 0.35)';
          c.lineWidth = 0.9;
          c.beginPath();
          c.moveTo(-2.5, -2.2); c.lineTo(-2.5, 2.4);
          c.moveTo(2.5, -2.2); c.lineTo(2.5, 2.4);
          c.stroke();
          c.restore();
        },
        drawShoe: function (c, foot, ik, isFar) {
          // Chunky rounded white perforated Crocs clog!
          const clogFill = isFar ? '#ebe7dd' : '#faf8f2';
          const soleFill = isFar ? '#dcd6ca' : '#e9e4d8';
          fillClipStroke(c, function () {
            c.moveTo(-9.0, 2.5);
            c.bezierCurveTo(-9.2, -3.0, -2.0, -4.2, 5.2, -2.8);
            c.bezierCurveTo(11.8, -1.6, 14.4, 2.6, 13.8, 7.2);
            c.quadraticCurveTo(13.2, 11.4, 8.8, 11.6);
            c.lineTo(-5.8, 11.6);
            c.quadraticCurveTo(-9.4, 11.2, -9.0, 2.5);
            c.closePath();
          }, clogFill, function () {
            // Subtle molded midsole band
            c.fillStyle = soleFill;
            c.fillRect(-10, 7.6, 26, 4.6);
            c.strokeStyle = 'rgba(130, 122, 112, 0.45)';
            c.lineWidth = 1.0;
            c.beginPath();
            c.moveTo(-9, 7.6);
            c.lineTo(14, 7.6);
            c.stroke();
          }, 1.9, INK);

          // Signature Crocs ventilation holes on toe box
          c.fillStyle = '#6f6965';
          [[3.2, 1.2], [7.2, 1.4], [10.4, 3.0], [5.0, 4.4], [8.8, 5.0]].forEach(function (pt) {
            c.beginPath();
            c.arc(pt[0], pt[1], 1.05, 0, Math.PI * 2);
            c.fill();
          });

          // Crocs heel strap + tiny side rivet button
          c.strokeStyle = isFar ? '#cfc8ba' : '#e2dcd0';
          c.lineWidth = 2.4;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(-1.0, 2.2);
          c.quadraticCurveTo(-8.2, 1.8, -8.5, 6.2);
          c.stroke();
          c.strokeStyle = INK;
          c.lineWidth = 1.05;
          c.beginPath();
          c.arc(-1.0, 2.2, 1.6, 0, Math.PI * 2);
          c.fillStyle = '#d4decc';
          c.fill();
          c.stroke();
        }
      });

      // Upper body group
      ctx.save();
      ctx.translate(0, -58 + resolved.upperOffsetY);
      ctx.rotate(resolved.torsoTilt);
      ctx.translate(0, 58);

      // Far arm (+15) — BEHIND torso
      const farArmIK = Skel.solveLimbTarget(15, shY, resolved.farHand, 19, 18, -1);
      Rig2D.drawJointedLimb(ctx, 15, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 6.8, 6.0, 5.2, topFar, topShade, INK, 2.0);
      drawRibbedCuff(ctx, farArmIK.endX, farArmIK.endY, farArmIK.ang2, topRibFar, INK);
      drawHand(ctx, farArmIK.endX, farArmIK.endY, 5.8, skinFar, INK);

      // Torso: caramel-ochre long-sleeve crewneck sweatshirt with circular cream vintage emblem print
      Rig2D.drawShoulderOutline(ctx, -14, shY, 6.8, INK, 2.0);
      ctx.save();
      ctx.translate(0, -58);
      ctx.scale(breath.chestScaleX, breath.chestScaleY);
      ctx.translate(0, 58);

      // Soft lavender pant hip bridge tucked cleanly beneath caramel sweater hem
      ctx.fillStyle = pantNear;
      ctx.beginPath();
      ctx.roundRect(-15.5, -68, 31, 11.5, 5);
      ctx.fill();

      const traceLinlinTop = function () {
        traceGarmentTorso(ctx, {
          topY: -129, botY: -64.0, neckHalfW: 11.0, shHalfW: 23.6, shDrop: 8.8,
          midHalfW: 22.8, hemHalfW: 21.0, ribH: 7.4, blouseOut: 2.5, hemArc: 2.4
        });
      };

      fillClipStroke(ctx, traceLinlinTop, topMain, function () {
        // Warm amber shading & cozy sunlit front highlight
        ctx.fillStyle = topShade;
        ctx.fillRect(-27, -131, 13.5, 72);
        ctx.fillStyle = 'rgba(255, 224, 168, 0.20)';
        ctx.fillRect(9, -125, 14, 52);
        // Subtle knit drape fold above hem
        ctx.strokeStyle = 'rgba(84, 38, 6, 0.30)';
        ctx.lineWidth = 1.25;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-12, -77); ctx.quadraticCurveTo(3, -74.5, 15, -78);
        ctx.stroke();
        // Ribbed waist band
        ctx.fillStyle = topRib;
        ctx.fillRect(-25, -71.4, 50, 12);
        ctx.strokeStyle = 'rgba(72, 32, 6, 0.38)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-24, -71.4);
        ctx.quadraticCurveTo(0, -69.5, 24, -71.4);
        ctx.stroke();
      }, 2.2, INK);

      // Caramel crewneck collar
      ctx.fillStyle = topRib;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.55;
      ctx.beginPath();
      ctx.ellipse(2.5, -127.0, 12.2, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = skinShade;
      ctx.beginPath();
      ctx.ellipse(2.5, -128.0, 8.0, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cream-white circular vintage emblem print centered on 3/4 chest (+3.5)
      drawCaramelEmblem(ctx, 3.8, -96.5, 1.05);

      ctx.restore(); // torso scale

      // Near arm (-14) — IN FRONT OF torso, seamless open shoulder!
      const nearArmIK = Skel.solveLimbTarget(-14, shY, resolved.nearHand, 19, 18, -1);
      Rig2D.drawJointedLimb(ctx, -14, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 6.8, 6.0, 5.2, topMain, topShade, INK, 2.0, { openStart: true });
      drawRibbedCuff(ctx, nearArmIK.endX, nearArmIK.endY, nearArmIK.ang2, topRib, INK);
      drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 5.8, skinNear, INK);

      // 3/4 Head facing +x: glossy straight jet-black shoulder-length bob + short blunt bangs + rosy cheeks
      ctx.save();
      ctx.translate(0, -134 + breath.headBob);
      ctx.rotate(resolved.headAngle);
      ctx.translate(0, 134);

      // Glossy shoulder-length jet-black bob back curtain (curves gently inward around shoulders!)
      fillClipStroke(ctx, function () {
        ctx.moveTo(-26.0, -167.0);
        ctx.bezierCurveTo(-28.0, -187.0, -12.0, -194.2, 2.0, -193.8);
        ctx.bezierCurveTo(21.5, -193.2, 29.8, -179.0, 28.5, -158.0);
        // Far bob side tapering cleanly down to shoulder level
        ctx.bezierCurveTo(28.0, -144.0, 29.8 + hairSway * 0.4, -131.0, 24.5 + hairSway * 0.5, -122.0);
        ctx.quadraticCurveTo(18.0 + hairSway * 0.3, -124.5, 16.5, -133.0);
        ctx.lineTo(-17.0, -133.0);
        // Near bob curtain flaring slightly then curving softly inward at shoulder
        ctx.quadraticCurveTo(-22.5 - hairSway * 0.3, -122.5, -29.5 - hairSway * 0.7, -123.5);
        ctx.bezierCurveTo(-34.2 - hairSway * 0.7, -133.5, -31.5 - hairSway * 0.3, -152.0, -26.0, -167.0);
        ctx.closePath();
      }, hairDeep, null, 2.1, INK);

      // Neck
      P.fillStrokeRounded(ctx, -5.5, -138, 11, 12, 4, skinNear, INK, 1.8);

      // Adorable plump round-cheeked 3/4 face (matching photo-2.jpg & Joyce's storybook cheeks!)
      ctx.fillStyle = skinNear;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-18.5, -162.0);
      ctx.bezierCurveTo(-18.5, -183.0, 21.5, -183.0, 23.0, -161.0);
      ctx.bezierCurveTo(25.0, -146.5, 18.2, -132.5, 2.6, -132.2);
      ctx.bezierCurveTo(-12.6, -132.2, -20.5, -143.5, -18.5, -162.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sleek front-framing bob side locks + crown dome + short blunt straight bangs (zero gap!)
      ctx.fillStyle = hairMain;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      // Start at bottom tip of near side lock (curving inward gracefully at chin/shoulder)
      ctx.moveTo(-27.8 - hairSway * 0.55, -124.2);
      ctx.bezierCurveTo(-32.8 - hairSway * 0.5, -137.5, -31.2, -155.5, -26.6, -169.5);
      ctx.bezierCurveTo(-24.2, -186.5, -10.5, -194.2, 2.0, -193.8);
      ctx.bezierCurveTo(20.5, -193.2, 29.2, -179.5, 28.0, -158.0);
      // Far cheek framing lock curving neatly down to chin
      ctx.bezierCurveTo(27.5, -145.5, 27.0 + hairSway * 0.3, -133.5, 22.8 + hairSway * 0.4, -127.0);
      ctx.quadraticCurveTo(21.2, -137.0, 22.4, -152.5);
      ctx.quadraticCurveTo(22.4, -160.0, 19.6, -164.8);
      // Short blunt straight bangs across forehead with subtle fine strand notches
      ctx.lineTo(14.5, -164.8);
      ctx.lineTo(13.2, -168.0);
      ctx.lineTo(11.8, -164.6);
      ctx.lineTo(3.6, -164.6);
      ctx.lineTo(2.4, -168.2);
      ctx.lineTo(1.2, -164.6);
      ctx.lineTo(-7.2, -164.8);
      ctx.lineTo(-8.5, -167.8);
      ctx.lineTo(-9.8, -164.8);
      ctx.lineTo(-16.2, -164.5);
      // Near cheek framing lock sweeping down past cheek to shoulder tip
      ctx.bezierCurveTo(-18.8, -154.0, -19.2, -140.0, -16.8 - hairSway * 0.25, -129.0);
      ctx.quadraticCurveTo(-21.5 - hairSway * 0.4, -124.2, -27.8 - hairSway * 0.55, -124.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glossy twin jet-black hair shine ribbons across bob crown & side lock
      ctx.strokeStyle = hairGloss;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14.5, -177.5);
      ctx.quadraticCurveTo(1.0, -182.5, 16.0, -176.5);
      ctx.moveTo(-24.8, -157.5);
      ctx.quadraticCurveTo(-26.5, -145.5, -24.5 - hairSway * 0.3, -135.5);
      ctx.stroke();

      // Bright joyful smiling eyes, warm rosy round cheeks, cheerful laugh/smile with lip-sync!
      const joyfulSquint = pose === 'happy' && !speech.talking;
      const eyesClosed = blink || joyfulSquint;
      Rig2D.drawStorybookFace(ctx, {
        brows: {
          color: '#2c2228', lw: 1.45,
          curves: [[-7.2, -160.8, -3.5, -163.0, 0.2, -161.0], [9.2, -161.0, 13.0, -163.0, 16.4, -160.8]]
        },
        blush: { color: 'rgba(242, 132, 136, 0.40)', ovals: [[-5.8, -146.8, 5.0, 3.0], [15.8, -146.8, 4.8, 3.0]] },
        eyes: {
          color: '#1e161a', closed: eyesClosed, closedY: -154.6, closedR: 4.1, closedLw: 2.3,
          centers: [[-3.2, -155.2, -0.04], [12.8, -155.2, 0.04]],
          rx: 3.35, ry: 2.8, catchlightR: 1.15, catchOffsetX: 0.9, catchOffsetY: -0.9
        },
        nose: { color: '#d2977e', lw: 1.3, x: 5.5, y: -150.2, r: 1.55 },
        mouth: {
          x: 5.2, y: -144.6,
          style: pose === 'hiding' ? 'smile' : 'happy',
          open: speech.mouthOpen,
          phase: speech.phase,
          color: '#b85c58',
          opts: Object.assign({}, GENTLE_MOUTH_OPTS, { happyHalfW: 5.4, happySag: 3.5, happyLw: 2.05 })
        }
      });

      ctx.restore(); // head
      ctx.restore(); // upper body
      ctx.restore(); // root
    });
  }

  // Computes Miso's local brass harness D-ring position (plus optional dynamic bob if t/opts supplied)
  function computeMisoMotion(t, opts) {
    const o = opts || {};
    const walking = Boolean(o.walking);
    const walkPhase = o.walkPhase || 0;
    const magicEffect = walking ? null : getCharMagicEffect(o.state, o.charId || 'miso');
    const isSleep = magicEffect === 'aurora';
    const isFrozen = magicEffect === 'elsa';
    const isBound = magicEffect === 'rapunzel';

    const breathY = isSleep ? Math.sin(t * 2.8) * 1.4 : Math.sin(t * 3.0 + 0.8) * 1.1;
    const walkBob = walking ? -Math.abs(Math.sin(walkPhase)) * 3.2 : 0;
    const shiverX = isFrozen ? Math.sin(t * 28) * 1.1 : (isBound ? Math.sin(t * 7.5) * 1.4 : 0);
    const bodyY = breathY + walkBob;
    const bodyTilt = walking ? Math.sin(walkPhase * 2) * 0.022 : 0;
    return {
      walking: walking,
      walkPhase: walkPhase,
      magicEffect: magicEffect,
      isSleep: isSleep,
      isFrozen: isFrozen,
      isBound: isBound,
      breathY: breathY,
      walkBob: walkBob,
      shiverX: shiverX,
      bodyY: bodyY,
      bodyTilt: bodyTilt
    };
  }

  const MISO_SCALE = 1.52;

  function getHarnessRingPos(x, y, faceDir, t, opts) {
    const dir = faceDir == null ? 1 : (faceDir >= 0 ? 1 : -1);
    const m = t != null ? computeMisoMotion(t, opts) : { bodyY: 0, shiverX: 0 };
    // Exact center of brass D-ring mounted atop Miso's pink harness vest (scaled to adult Labrador size)
    const localX = (-4.5 + m.shiverX) * MISO_SCALE;
    const localY = (-62.0 + m.bodyY) * MISO_SCALE;
    return {
      x: x + dir * localX,
      y: y + localY
    };
  }

  function drawUsFlagPatch(ctx, cx, cy, w, h, faceDir) {
    const INK = window.LydiaGame.Constants.INK;
    ctx.save();
    ctx.translate(cx, cy);
    // Keep canton visually upper-left even when mirrored!
    if (faceDir < 0) ctx.scale(-1, 1);

    const x0 = -w * 0.5;
    const y0 = -h * 0.5;
    // White cloth base
    ctx.fillStyle = '#fffdf8';
    ctx.fillRect(x0, y0, w, h);

    // 7 crisp red/white stripes (4 red bars)
    const stripeH = h / 7;
    ctx.fillStyle = '#cf3744';
    for (let i = 0; i < 7; i += 2) {
      ctx.fillRect(x0, y0 + i * stripeH, w, stripeH + 0.15);
    }

    // Navy-blue canton on upper-left
    const cw = w * 0.46;
    const ch = stripeH * 4;
    ctx.fillStyle = '#294885';
    ctx.fillRect(x0, y0, cw, ch);

    // Crisp miniature white star dots in canton
    ctx.fillStyle = '#fffdf8';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        ctx.arc(x0 + 1.45 + c * (cw - 2.9) / 2, y0 + 1.15 + r * (ch - 2.3) / 2, 0.58, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Clean stitched patch border
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.25;
    ctx.strokeRect(x0, y0, w, h);
    ctx.restore();
  }

  function drawDogPaw(ctx, px, py, angle, furFill, furShade, ink) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(angle || 0);
    fillClipStroke(ctx, function () {
      ctx.moveTo(-4.5, -2.2);
      ctx.quadraticCurveTo(2.0, -3.5, 7.6, -1.0);
      ctx.quadraticCurveTo(9.4, 1.4, 7.2, 3.2);
      ctx.lineTo(-4.0, 3.2);
      ctx.quadraticCurveTo(-6.2, 1.8, -4.5, -2.2);
      ctx.closePath();
    }, furFill, function () {
      ctx.fillStyle = furShade;
      ctx.fillRect(-7, 0.8, 17, 3.5);
    }, 1.75, ink);
    // Cute subtle toe creases
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(3.4, 0.2); ctx.lineTo(4.0, 2.8);
    ctx.moveTo(6.0, 0.4); ctx.lineTo(6.4, 2.7);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Miso — friendly adult white/cream Labrador Retriever (~126px tall, scaled 1.52x to match child stature)
   * wearing a snug pink dog harness vest (#f084a8) with a crisp US flag patch & brass D-ring,
   * smooth 4-leg diagonal walking cycle, wagging tail, blinking & barking/talking mouth!
   */
  function drawMiso(ctx, x, y, faceDir, t, opts) {
    withOptionalSkinMagic(ctx, x, y, t, opts, 'miso', function (o) {
      const INK = window.LydiaGame.Constants.INK;
      const P = window.LydiaGame.Art.Primitives;
      const Skel = window.LydiaGame.Skeleton;
      const Rig2D = window.LydiaGame.Art.Rig2D;
      const dir = faceDir == null ? 1 : (faceDir >= 0 ? 1 : -1);
      const charId = o.charId || 'miso';
      const speech = o.speech || (o.state ? Skel.getSpeakerSpeech(o.state, charId) : { talking: false, mouthOpen: 0, energy: 0, phase: 0 });
      const m = computeMisoMotion(t, o);
      const blink = m.isSleep || ((t + 1.3) % 3.9) > 3.76;

      ctx.save();
      P.drawShadowEllipse(ctx, x, y + 5, 56, 11.5, 0.22);
      ctx.translate(x + dir * m.shiverX * MISO_SCALE, y);
      ctx.scale(dir * MISO_SCALE, MISO_SCALE);

      const furMain = '#faf3e4';
      const furLight = '#fffdf8';
      const furShade = '#e7d7bc';
      const furFar = '#ece0cb';
      const furFarShade = '#d8c4a5';
      const earWarm = '#f1e1c4';
      const earShade = '#dec8a5';
      const pinkVest = '#f084a8';
      const pinkShade = '#d8668d';
      const pinkLight = '#f9acc6';
      const pinkTrim = '#c9547d';
      const buckleCol = '#4a434d';

      // Quadruped 4-leg foot solver (diagonal trot: frontNear + backFar vs frontFar + backNear)
      function dogFootTarget(baseX, phaseOffset, stride, lift) {
        if (!m.walking) {
          return { x: baseX, y: -3.0, ang: 0 };
        }
        const u = (((m.walkPhase + phaseOffset) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        if (u < Math.PI) {
          const s = u / Math.PI;
          return {
            x: baseX - stride + s * stride * 2,
            y: -3.0 - Math.sin(s * Math.PI) * lift,
            ang: Math.sin(s * Math.PI * 2) * 0.22
          };
        }
        const s = (u - Math.PI) / Math.PI;
        return {
          x: baseX + stride - s * stride * 2,
          y: -3.0,
          ang: 0
        };
      }

      const backFarFoot = dogFootTarget(-20.0, 0, 13.0, 7.5);
      const frontFarFoot = dogFootTarget(19.5, Math.PI, 13.5, 8.5);
      const backNearFoot = dogFootTarget(-27.0, Math.PI, 13.5, 8.5);
      const frontNearFoot = dogFootTarget(12.8, 0, 13.5, 8.5);

      function drawQuadLeg(rootX, rootY, foot, L1, L2, bendDir, r0, r1, r2, fill, shade, openStart, isFront) {
        let ik;
        if (!m.walking && isFront) {
          // Proud straight vertical Labrador foreleg when standing!
          ik = {
            midX: (rootX + foot.x) * 0.5 - 0.6,
            midY: (rootY + foot.y) * 0.5,
            endX: foot.x,
            endY: foot.y
          };
        } else if (!m.walking && !isFront) {
          // Natural subtle angled Labrador hind hock when standing!
          ik = {
            midX: (rootX + foot.x) * 0.5 - 4.2,
            midY: (rootY + foot.y) * 0.5 + 0.5,
            endX: foot.x,
            endY: foot.y
          };
        } else {
          ik = Skel.solveTwoBoneIK(rootX, rootY, foot.x, foot.y, L1, L2, bendDir);
        }
        Rig2D.drawJointedLimb(ctx, rootX, rootY, ik.midX, ik.midY, ik.endX, ik.endY, r0, r1, r2, fill, shade, INK, 1.85, openStart ? { openStart: true, startInset: r0 * 0.45 } : null);
        drawDogPaw(ctx, ik.endX, ik.endY, foot.ang, fill, shade, INK);
      }

      // 1. Far legs (behind body, slightly warmer shaded cream)
      drawQuadLeg(-19.0, -33.5 + m.bodyY, backFarFoot, 16.5, 16.5, -1, 5.8, 4.3, 3.5, furFar, furFarShade, false, false);
      drawQuadLeg(18.5, -34.0 + m.bodyY, frontFarFoot, 16.5, 16.5, -1, 5.4, 4.1, 3.5, furFar, furFarShade, false, true);

      // Body frame lifted 5.5px for sleek graceful Labrador leg length!
      ctx.save();
      ctx.translate(0, -39.5 + m.bodyY);
      ctx.rotate(m.bodyTilt);
      ctx.translate(0, 34);

      // 2. Cheerful wagging Labrador otter-tail (-x rump)
      const wagSpeed = (speech.talking || o.pose === 'happy') ? 12.0 : (m.walking ? 8.5 : 6.2);
      const wagAmp = m.isSleep ? 0.04 : (m.isFrozen ? 0.02 : ((speech.talking || o.pose === 'happy') ? 0.30 : 0.18));
      const wagAng = Math.sin(t * wagSpeed) * wagAmp;
      ctx.save();
      ctx.translate(-30.5, -42.5);
      ctx.rotate(wagAng);
      fillClipStroke(ctx, function () {
        ctx.moveTo(2.0, -3.2);
        ctx.bezierCurveTo(-11.0, -5.5, -20.5, -14.0, -24.5, -24.5);
        ctx.quadraticCurveTo(-26.8, -22.5, -24.8, -16.0);
        ctx.bezierCurveTo(-21.5, -6.5, -12.5, 2.5, 1.5, 4.5);
        ctx.closePath();
      }, furMain, function () {
        ctx.fillStyle = furShade;
        ctx.beginPath();
        ctx.moveTo(-22, -14);
        ctx.quadraticCurveTo(-12, 0, 2, 3);
        ctx.lineTo(2, 6);
        ctx.lineTo(-24, -6);
        ctx.closePath();
        ctx.fill();
      }, 1.9, INK);
      ctx.restore();

      // 3. Organic Labrador body silhouette (chest, back, haunch, soft belly tuck)
      const traceBody = function () {
        ctx.moveTo(-28.5, -46.5);
        // Back & withers
        ctx.bezierCurveTo(-14.0, -51.5, 4.0, -51.5, 19.5, -49.5);
        // Muscular warm Labrador chest sweeping down to front leg
        ctx.bezierCurveTo(28.5, -47.5, 31.5, -36.0, 26.5, -25.0);
        ctx.bezierCurveTo(21.5, -17.5, 10.5, -17.0, 2.0, -19.5);
        // Gentle belly tuck back to hind thigh
        ctx.bezierCurveTo(-8.5, -21.8, -18.0, -21.0, -25.0, -23.5);
        // Rounded rump & thigh contour
        ctx.bezierCurveTo(-34.5, -26.5, -35.8, -41.5, -28.5, -46.5);
        ctx.closePath();
      };
      fillClipStroke(ctx, traceBody, furMain, function () {
        // Soft sunlit ivory highlight along upper back
        ctx.fillStyle = furLight;
        ctx.beginPath();
        ctx.ellipse(-2, -47.5, 24, 5.5, -0.04, 0, Math.PI * 2);
        ctx.fill();
        // Warm biscuit cel-shading under belly & lower rump
        ctx.fillStyle = furShade;
        ctx.beginPath();
        ctx.ellipse(-4, -20.5, 28, 7.2, -0.06, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-29, -34, 7.5, 12.5, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }, 2.05, INK);

      // 4. Near hind thigh + near front leg (drawn in world-y-aligned local space so paws plant cleanly at y=0!)
      ctx.fillStyle = furMain;
      ctx.beginPath();
      ctx.ellipse(-24.5, -29.0, 9.5, 10.5, -0.15, 0, Math.PI * 2);
      ctx.fill();
      // Local foot y offset compensates for the -5.5px body lift so paws rest cleanly on ground baseline y=0
      const nearBackLocal = { x: backNearFoot.x, y: backNearFoot.y + 5.5 - m.bodyY, ang: backNearFoot.ang };
      const nearFrontLocal = { x: frontNearFoot.x, y: frontNearFoot.y + 5.5 - m.bodyY, ang: frontNearFoot.ang };
      drawQuadLeg(-24.5, -28.0, nearBackLocal, 16.5, 16.5, -1, 6.2, 4.5, 3.7, furMain, furShade, true, false);
      drawQuadLeg(12.8, -28.5, nearFrontLocal, 16.5, 16.5, -1, 5.6, 4.2, 3.7, furMain, furShade, true, true);

      // 5. Snug pink Labrador harness vest (#f084a8) with chest yoke, girth strap, buckle, US flag patch & brass D-ring!
      // Brass D-ring mounted on top of the back saddle (exact anchor for getHarnessRingPos!)
      ctx.save();
      ctx.translate(-4.5, -54.0);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(0, 0.5, 4.2, Math.PI, 0, false);
      ctx.stroke();
      ctx.strokeStyle = '#e5b84b';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, 0.5, 4.2, Math.PI, 0, false);
      ctx.stroke();
      ctx.restore();

      // Pink belly girth strap dropping under ribcage
      fillClipStroke(ctx, function () {
        ctx.moveTo(-10.5, -35.0);
        ctx.lineTo(-4.5, -35.0);
        ctx.quadraticCurveTo(-4.0, -25.0, -5.8, -19.0);
        ctx.lineTo(-11.2, -19.5);
        ctx.quadraticCurveTo(-10.0, -25.5, -10.5, -35.0);
        ctx.closePath();
      }, pinkShade, null, 1.7, INK);

      // Dark buckle on girth strap
      P.fillStrokeRounded(ctx, -11.4, -29.0, 7.6, 4.8, 1.5, buckleCol, INK, 1.3);

      // Main pink contoured saddle & front chest yoke
      const traceHarness = function () {
        ctx.moveTo(-13.5, -50.2);
        // Back saddle top curving forward to neck base
        ctx.bezierCurveTo(-4.0, -52.2, 7.5, -52.0, 17.5, -49.2);
        // Front chest strap sweeping down across chest
        ctx.bezierCurveTo(26.5, -46.2, 29.8, -36.5, 25.2, -26.8);
        ctx.quadraticCurveTo(21.5, -23.0, 17.5, -24.5);
        // Cutout curving cleanly around near front shoulder!
        ctx.bezierCurveTo(18.5, -31.5, 13.5, -37.2, 6.2, -36.0);
        ctx.bezierCurveTo(-1.0, -34.8, -7.5, -32.0, -14.5, -34.0);
        ctx.bezierCurveTo(-17.8, -38.8, -17.0, -46.5, -13.5, -50.2);
        ctx.closePath();
      };
      fillClipStroke(ctx, traceHarness, pinkVest, function () {
        // Upper soft highlight & lower curved shadow on padded pink vest
        ctx.fillStyle = pinkLight;
        ctx.globalAlpha = 0.48;
        ctx.beginPath();
        ctx.ellipse(2, -48.5, 16, 4.2, 0.05, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = pinkShade;
        ctx.beginPath();
        ctx.ellipse(19.5, -30.5, 9, 10, 0.2, 0, Math.PI * 2);
        ctx.fill();
        // Delicate stitched seam trim along harness edge
        ctx.strokeStyle = pinkTrim;
        ctx.lineWidth = 1.1;
        ctx.setLineDash([2.4, 2.0]);
        ctx.beginPath();
        ctx.moveTo(-12.2, -47.5);
        ctx.quadraticCurveTo(3.5, -49.5, 17.0, -46.2);
        ctx.stroke();
        ctx.setLineDash([]);
      }, 1.9, INK);

      // Small pink D-ring fabric loop tab on top edge
      P.fillStrokeRounded(ctx, -8.0, -52.8, 7.0, 4.0, 1.8, pinkShade, INK, 1.35);

      // Crisp miniature US Flag patch stitched neatly on the side of the pink vest!
      drawUsFlagPatch(ctx, -5.2, -42.2, 13.8, 8.6, dir);

      // 6. Friendly expressive Labrador Retriever Head (tilts slightly with breath/talk/sleep)
      const headTilt = m.isSleep
        ? 0.24 + Math.sin(t * 2.8) * 0.04
        : (speech.talking ? Math.sin(speech.phase * 6.5) * 0.055 : Math.sin(t * 1.9) * 0.025);
      const earBounce = m.walking ? Math.sin(m.walkPhase * 2) * 0.07 : (speech.talking ? speech.mouthOpen * 0.06 : 0);

      ctx.save();
      ctx.translate(22.5, -50.0);
      ctx.rotate(headTilt);

      // Far floppy ear peeking behind right/front edge of skull
      fillClipStroke(ctx, function () {
        ctx.moveTo(9.0, -18.5);
        ctx.bezierCurveTo(16.0, -16.5, 18.5, -7.0, 14.5, 1.0);
        ctx.quadraticCurveTo(10.0, 2.5, 7.0, -4.5);
        ctx.closePath();
      }, earShade, null, 1.75, INK);

      // Fluffy neck ruff transitioning into sculpted Labrador skull & broad warm muzzle
      const traceHead = function () {
        ctx.moveTo(-11.5, -3.5);
        // Back of head & warm rounded Labrador crown (reaches y ~ -27.5 => world y ~ -77.5!)
        ctx.bezierCurveTo(-15.5, -14.0, -10.5, -26.5, 1.5, -27.2);
        ctx.bezierCurveTo(10.5, -27.6, 15.8, -22.2, 16.5, -15.2);
        // Gentle bridge of nose out to rounded friendly Labrador snout
        ctx.bezierCurveTo(21.5, -13.5, 25.2, -10.0, 24.5, -4.8);
        ctx.bezierCurveTo(23.8, 0.5, 18.5, 3.8, 11.2, 3.8);
        // Soft jaw & furry cheek back to neck
        ctx.bezierCurveTo(3.0, 4.2, -6.5, 3.5, -11.5, -3.5);
        ctx.closePath();
      };
      fillClipStroke(ctx, traceHead, furMain, function () {
        ctx.fillStyle = furLight;
        ctx.beginPath();
        ctx.ellipse(2.0, -22.5, 10.5, 4.2, -0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = furShade;
        ctx.beginPath();
        ctx.ellipse(4.5, 1.8, 13.5, 3.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }, 2.0, INK);

      // Warm dark Labrador eyes + bright catchlights (or peaceful blink/sleep arc)
      function drawDogEye(ex, ey, rx, ry) {
        if (blink) {
          ctx.strokeStyle = '#2e201b';
          ctx.lineWidth = 2.0;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(ex, ey + 0.5, rx * 1.05, Math.PI * 1.12, Math.PI * 1.88);
          ctx.stroke();
          return;
        }
        ctx.fillStyle = '#281b17';
        ctx.beginPath();
        ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex + rx * 0.25, ey - ry * 0.28, Math.max(0.95, rx * 0.38), 0, Math.PI * 2);
        ctx.fill();
      }
      drawDogEye(4.2, -14.8, 2.55, 2.85);
      drawDogEye(14.8, -14.4, 2.2, 2.55);

      // Subtle warm brow dots
      ctx.fillStyle = '#d8be98';
      ctx.beginPath();
      ctx.ellipse(3.6, -19.2, 2.2, 1.0, -0.15, 0, Math.PI * 2);
      ctx.ellipse(14.2, -18.8, 1.9, 0.9, 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Glossy dark-chocolate Labrador nose
      ctx.fillStyle = '#362622';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(19.5, -10.8);
      ctx.bezierCurveTo(22.5, -11.4, 25.4, -9.8, 24.8, -7.2);
      ctx.bezierCurveTo(24.2, -5.0, 21.0, -4.6, 19.2, -6.4);
      ctx.bezierCurveTo(18.0, -8.0, 18.0, -10.2, 19.5, -10.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.50)';
      ctx.beginPath();
      ctx.ellipse(21.4, -9.2, 1.6, 0.85, -0.25, 0, Math.PI * 2);
      ctx.fill();

      // Happy smiling dog mouth + barking/talking animated tongue when speaking!
      const mo = speech.mouthOpen || 0;
      if (mo > 0.08) {
        const openH = 2.6 + mo * 5.2;
        ctx.fillStyle = '#8f3942';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(10.0, -2.0);
        ctx.quadraticCurveTo(16.2, -1.0, 21.2, -3.2);
        ctx.quadraticCurveTo(18.5, -1.5 + openH, 13.5, -1.2 + openH);
        ctx.quadraticCurveTo(10.2, -1.0 + openH * 0.65, 10.0, -2.0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Cute pink wagging/barking dog tongue
        ctx.fillStyle = '#f0899a';
        ctx.strokeStyle = '#a84a5a';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(15.6, -1.2 + openH * 0.78, 3.2, Math.max(1.8, openH * 0.42), 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        // Classic happy smiling Labrador grin curve
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.75;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(21.4, -5.8);
        ctx.quadraticCurveTo(21.0, -1.8, 16.5, -1.2);
        ctx.quadraticCurveTo(11.8, -0.6, 8.8, -3.2);
        ctx.stroke();
        // Little happy peeking pink tongue tip when happy pose
        if (o.pose === 'happy') {
          ctx.fillStyle = '#f28c9c';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          ctx.ellipse(15.5, 0.5, 2.5, 2.2, 0.1, 0, Math.PI);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Near velvety triangular floppy Labrador ear (drooping warmly beside cheek with gentle motion)
      ctx.save();
      ctx.translate(-5.8, -20.5);
      ctx.rotate(earBounce);
      fillClipStroke(ctx, function () {
        ctx.moveTo(3.5, -1.5);
        ctx.bezierCurveTo(-4.5, -3.5, -11.5, 4.5, -9.8, 15.8);
        ctx.quadraticCurveTo(-7.2, 22.0, -2.0, 19.5);
        ctx.bezierCurveTo(3.8, 16.5, 6.2, 5.5, 3.5, -1.5);
        ctx.closePath();
      }, earWarm, function () {
        ctx.fillStyle = earShade;
        ctx.beginPath();
        ctx.ellipse(-4.5, 13.0, 6.0, 8.5, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }, 1.85, INK);
      ctx.restore();

      ctx.restore(); // head
      ctx.restore(); // body frame
      ctx.restore(); // root
    });
  }

  // Helper to resolve Miso's Owner rig so both drawMisoOwner and getOwnerLeashHandPos share identical hand coordinates!
  function resolveOwnerRig(t, pose, opts) {
    const Skel = window.LydiaGame.Skeleton;
    const o = opts || {};
    const charId = o.charId || 'miso_owner';
    const walking = Boolean(o.walking);
    const walkPhase = o.walkPhase || 0;
    const holdingLeash = Boolean(o.holdingLeash);
    const speech = o.speech || (o.state ? Skel.getSpeakerSpeech(o.state, charId) : { talking: false, mouthOpen: 0, energy: 0, phase: 0 });
    const breath = Skel.getBreathing(t, 2.4);
    const talk = Skel.getTalkingMotion(speech, t, 2.8);
    const magicEffect = walking ? null : getCharMagicEffect(o.state, charId);
    const isSleepMagic = magicEffect === 'aurora';
    const blink = isSleepMagic || ((t + 0.7) % 4.4) > 4.26;
    const shY = -198 + breath.shoulderLift * 0.6;

    const gait = walking
      ? Skel.computeWalkGait(walkPhase, {
          preset: 'adult',
          forwardDir: 1,
          farHandCenterX: 22,
          nearHandCenterX: -20,
          farHandY: -138,
          nearHandY: -138
        })
      : null;

    const targetPelvisDrop = gait ? gait.pelvisDrop : 0;
    const targetFarFoot = gait ? gait.farFoot : { x: 12, y: -10, footAngle: 0 };
    const targetNearFoot = gait ? gait.nearFoot : { x: -10, y: -10, footAngle: 0 };

    // Near hand holds leash slightly forward at natural hip height so leash grip stays cleanly in front of torso!
    const leashHoldBob = walking ? Math.sin(walkPhase * 2) * 3.0 : breath.armDrift * 10;
    const leashHandTarget = {
      x: 16 + (walking ? Math.cos(walkPhase) * 4.5 : 0),
      y: -124 + leashHoldBob,
      bendDir: -1
    };

    let farHandTarget;
    let nearHandTarget;
    if (gait) {
      farHandTarget = gait.farHand;
      nearHandTarget = holdingLeash ? leashHandTarget : gait.nearHand;
    } else if (isSleepMagic) {
      const snore = Math.sin(t * 3.1);
      farHandTarget = { x: 24, y: -130 + snore * 2, bendDir: -1 };
      nearHandTarget = { x: -20, y: -130 - snore * 2, bendDir: -1 };
    } else {
      if (pose === 'wave' || pose === 'happy') {
        farHandTarget = { x: 60 + Math.sin(t * 6.0) * 8, y: -244, bendDir: -1 };
      } else if (speech.talking) {
        farHandTarget = { x: 52, y: -168 - talk.elbowFlex * 12 + talk.gestureWave * 0.8, bendDir: -1 };
      } else {
        farHandTarget = { x: 29 + breath.armDrift * 14, y: -140, bendDir: -1 };
      }

      if (holdingLeash) {
        nearHandTarget = leashHandTarget;
      } else if (speech.talking) {
        nearHandTarget = { x: 4 + talk.elbowFlex * 8, y: -160 - talk.gestureWave * 0.55, bendDir: -1 };
      } else {
        nearHandTarget = { x: -27 - breath.armDrift * 10, y: -140, bendDir: -1 };
      }
    }

    const poseSpec = {
      pelvisDrop: targetPelvisDrop,
      upperOffsetY: breath.chestRise + talk.torsoBounce * 0.65 + targetPelvisDrop,
      torsoTilt: isSleepMagic ? 0.055 + Math.sin(t * 3.1) * 0.025 : (talk.torsoLean * 0.8 + (gait ? gait.torsoTilt : 0)),
      headAngle: isSleepMagic ? 0.24 + Math.sin(t * 3.1) * 0.065 : (breath.headTilt + talk.headNod),
      farFoot: targetFarFoot,
      nearFoot: targetNearFoot,
      farHand: farHandTarget,
      nearHand: nearHandTarget
    };

    const poseKey = (walking ? 'walk' : (pose || 'idle')) + (holdingLeash ? '_leash' : '') + (speech.talking ? '_talk' : '');
    const resolved = resolveCharacterPose(
      o,
      charId,
      poseKey,
      poseSpec,
      { t: t, duration: walking ? 0.22 : (speech.talking ? 0.34 : 0.4) },
      { walking: walking, forceTied: pose === 'tied', talking: speech.talking, boundPreset: 'adult' }
    );

    const nearArmIK = Skel.solveLimbTarget(-21, shY, resolved.nearHand, 30, 29, -1);

    return {
      walking: walking,
      holdingLeash: holdingLeash,
      speech: speech,
      breath: breath,
      talk: talk,
      blink: blink,
      shY: shY,
      resolved: resolved,
      nearArmIK: nearArmIK
    };
  }

  function getOwnerLeashHandPos(x, y, faceDir, pose, t, opts) {
    const dir = faceDir == null ? 1 : (faceDir >= 0 ? 1 : -1);
    const rig = resolveOwnerRig(t || 0, pose || 'idle', Object.assign({ holdingLeash: true }, opts || {}));
    const res = rig.resolved;
    const ik = rig.nearArmIK;
    // Transform local hand point through upper-body pivot at (0, -106)
    const pivotY = -106;
    const dx = ik.endX;
    const dy = ik.endY - pivotY;
    const cosT = Math.cos(res.torsoTilt);
    const sinT = Math.sin(res.torsoTilt);
    const rx = dx * cosT - dy * sinT;
    const ry = dx * sinT + dy * cosT + pivotY + res.upperOffsetY;
    return {
      x: x + dir * rx,
      y: y + ry
    };
  }

  // Draws woodland olive/khaki/brown camo blotches clipped smoothly onto a 2-segment adult IK leg!
  function drawCamoPatternOnLeg(ctx, hipX, hipY, ik, r0, r1, r2, isFar) {
    ctx.save();
    ctx.beginPath();
    function addSeg(ax, ay, bx, by, ra, rb) {
      const dx = bx - ax;
      const dy = by - ay;
      const d = Math.hypot(dx, dy);
      if (d <= Math.abs(ra - rb) + 0.05) {
        ctx.arc(ra >= rb ? ax : bx, ra >= rb ? ay : by, Math.max(ra, rb), 0, Math.PI * 2);
        return;
      }
      const a = Math.atan2(dy, dx);
      const beta = Math.asin(Math.max(-0.999, Math.min(0.999, (ra - rb) / d)));
      const sA = a + Math.PI / 2 - beta;
      const eA = a - Math.PI / 2 + beta;
      ctx.moveTo(ax + Math.cos(sA) * ra, ay + Math.sin(sA) * ra);
      ctx.arc(ax, ay, ra, sA, eA, false);
      ctx.arc(bx, by, rb, eA, sA, false);
      ctx.closePath();
    }
    addSeg(hipX, hipY, ik.midX, ik.midY, r0 - 0.3, r1 - 0.3);
    addSeg(ik.midX, ik.midY, ik.endX, ik.endY, r1 - 0.3, r2 - 0.3);
    ctx.clip();

    const darkGreen = isFar ? '#39442c' : '#465436';
    const khakiTan = isFar ? '#8d8560' : '#a99f73';
    const earthBrown = isFar ? '#594732' : '#6c563d';

    function paintSegmentPatches(ax, ay, bx, by, patches) {
      const ang = Math.atan2(by - ay, bx - ax);
      const len = Math.hypot(bx - ax, by - ay);
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(ang);
      for (let i = 0; i < patches.length; i++) {
        const pt = patches[i];
        const px = len * pt[0];
        const py = pt[1];
        const rx = pt[2];
        const ry = pt[3];
        ctx.fillStyle = pt[5];
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(pt[4]);
        // Organic irregular two-lobe woodland camouflage blotch
        ctx.beginPath();
        ctx.moveTo(-rx, -ry * 0.25);
        ctx.bezierCurveTo(-rx * 0.85, -ry * 1.15, rx * 0.1, -ry * 0.95, rx * 0.35, -ry * 0.55);
        ctx.bezierCurveTo(rx * 0.95, -ry * 0.85, rx * 1.2, ry * 0.15, rx * 0.72, ry * 0.78);
        ctx.bezierCurveTo(rx * 0.25, ry * 1.15, -rx * 0.35, ry * 0.65, -rx * 0.75, ry * 0.88);
        ctx.bezierCurveTo(-rx * 1.15, ry * 0.55, -rx * 1.1, 0.0, -rx, -ry * 0.25);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    paintSegmentPatches(hipX, hipY, ik.midX, ik.midY, [
      [0.24, -4.2, 8.2, 4.6, 0.2, darkGreen],
      [0.44, 4.0, 7.4, 4.0, -0.3, khakiTan],
      [0.64, -2.5, 6.8, 4.3, 0.35, earthBrown],
      [0.84, 3.4, 7.6, 4.2, -0.2, darkGreen]
    ]);
    paintSegmentPatches(ik.midX, ik.midY, ik.endX, ik.endY, [
      [0.20, -3.4, 6.8, 3.8, -0.25, khakiTan],
      [0.46, 3.2, 7.4, 4.2, 0.28, darkGreen],
      [0.70, -2.6, 6.4, 3.8, -0.2, earthBrown],
      [0.88, 2.2, 5.6, 3.4, 0.15, khakiTan]
    ]);
    ctx.restore();
  }

  function drawOwnerCamoLegs(ctx, hipY, farFoot, nearFoot) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const legLen = 48.05;
    const r0 = 10.4;
    const r1 = 8.9;
    const r2 = 7.4;
    const shoeW = 29.5;
    const shoeH = 14.5;

    function drawOne(hipX, foot, baseFill, shadeFill, cuffFill, shoeFill, soleFill, accentFill, isFar) {
      const straightStand = Math.abs(foot.x - hipX) <= 1.5 && Math.abs(foot.footAngle || 0) <= 0.02 && foot.y >= -10.5;
      const ik = straightStand
        ? { midX: (hipX + foot.x) * 0.5, midY: (hipY + foot.y) * 0.5, endX: foot.x, endY: foot.y }
        : Skel.solveTwoBoneIK(hipX, hipY, foot.x, foot.y, legLen, legLen, 1);

      Rig2D.drawJointedLimb(ctx, hipX, hipY, ik.midX, ik.midY, ik.endX, ik.endY, r0, r1, r2, baseFill, shadeFill, INK, 2.1);
      drawCamoPatternOnLeg(ctx, hipX, hipY, ik, r0, r1, r2, isFar);

      // Subtle cargo pocket detail on outer near thigh
      if (!isFar) {
        const ang1 = Math.atan2(ik.midY - hipY, ik.midX - hipX);
        const px = hipX + (ik.midX - hipX) * 0.48;
        const py = hipY + (ik.midY - hipY) * 0.48;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang1 - Math.PI / 2);
        ctx.strokeStyle = 'rgba(42, 46, 30, 0.55)';
        ctx.lineWidth = 1.25;
        P.roundedRect(ctx, -6.5, -6.5, 11.5, 13.0, 2.0);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-6.5, -2.5);
        ctx.lineTo(5.0, -2.5);
        ctx.stroke();
        ctx.restore();
      }

      // Pant cuff at ankle
      const ang2 = Math.atan2(ik.endY - ik.midY, ik.endX - ik.midX);
      ctx.save();
      ctx.translate(ik.endX, ik.endY - 3);
      ctx.rotate(ang2 - Math.PI / 2);
      P.fillStrokeRounded(ctx, -r2 - 0.8, -3.2, (r2 + 0.8) * 2, 6.2, 2.6, cuffFill, INK, 1.5);
      ctx.restore();

      // Casual athletic sneakers (warm olive-taupe & cream outsole)
      ctx.save();
      ctx.translate(ik.endX, ik.endY - 2);
      ctx.rotate(foot.footAngle || 0);
      P.fillStrokeRounded(ctx, -10.5, -2, shoeW, shoeH, 6.5, shoeFill, INK, 2.0);
      ctx.fillStyle = soleFill;
      ctx.fillRect(-9.5, shoeH - 6, shoeW - 2, 4);
      ctx.fillStyle = accentFill;
      ctx.beginPath();
      ctx.ellipse(2, shoeH - 9.5, 6.8, 2.3, -0.18, 0, Math.PI * 2);
      ctx.fill();
      if (!isFar) {
        ctx.strokeStyle = '#efeae0';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(3, 0); ctx.lineTo(9, 3);
        ctx.moveTo(7, 0); ctx.lineTo(12.5, 3);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawOne(12, farFoot, '#5f6846', '#4d5638', '#525b3c', '#827c68', '#e5e1d7', '#615c4d', true);
    drawOne(-10, nearFoot, '#707a53', '#5c6543', '#616b47', '#9c957e', '#f5f2ea', '#736d5b', false);
  }

  function drawShortTeeSleeve(ctx, shX, shY, armIK, isFar) {
    const INK = window.LydiaGame.Constants.INK;
    const ang = Math.atan2(armIK.midY - shY, armIK.midX - shX);
    const fillCol = isFar ? '#c4c9ce' : '#dcdfe3';
    const shadeCol = isFar ? '#b1b7bd' : '#c6cbd0';
    ctx.save();
    ctx.translate(shX, shY);
    ctx.rotate(ang);
    // Rounded shoulder cap extending well over the bare-arm root (-9.5) so zero bare skin peeks above the sleeve!
    fillClipStroke(ctx, function () {
      ctx.moveTo(-2.5, -10.0);
      ctx.quadraticCurveTo(9.5, -10.6, 22.0, -8.8);
      ctx.lineTo(22.0, 8.8);
      ctx.quadraticCurveTo(9.5, 10.6, -2.5, 10.0);
      ctx.bezierCurveTo(-11.8, 9.2, -11.8, -9.2, -2.5, -10.0);
      ctx.closePath();
    }, fillCol, function () {
      ctx.fillStyle = shadeCol;
      ctx.fillRect(-12, 3.0, 36, 9);
      // Clean hem stitch near sleeve cuff
      ctx.strokeStyle = 'rgba(92, 98, 106, 0.42)';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(18.8, -8.6);
      ctx.lineTo(18.8, 8.6);
      ctx.stroke();
    }, 1.95, INK);
    ctx.restore();
  }

  /**
   * Miso's Owner — friendly adult East Asian male matching Dad proportions.
   * Crisp flat-top buzz-cut black hair (平头), NO glasses, warm open smile,
   * dark-navy/charcoal quilted puffer vest (羽绒马甲) over light heather-grey short-sleeve T-shirt (短袖),
   * olive-green woodland camouflage pants (迷彩裤), casual sneakers, optional leash-holding arm pose!
   */
  function drawMisoOwner(ctx, x, y, faceDir, pose, t, opts) {
    withOptionalSkinMagic(ctx, x, y, t, opts, 'miso_owner', function (o) {
      const INK = window.LydiaGame.Constants.INK;
      const P = window.LydiaGame.Art.Primitives;
      const Rig2D = window.LydiaGame.Art.Rig2D;
      const Skel = window.LydiaGame.Skeleton;
      const dir = faceDir == null ? 1 : (faceDir >= 0 ? 1 : -1);

      const rig = resolveOwnerRig(t, pose, o);
      const speech = rig.speech;
      const breath = rig.breath;
      const blink = rig.blink;
      const shY = rig.shY;
      const resolved = rig.resolved;

      ctx.save();
      P.drawShadowEllipse(ctx, x, y + 6, 40, 10.5, 0.25);
      ctx.translate(x, y);
      ctx.scale(dir, 1);

      const hairMain = '#202126';
      const hairFade = '#3f424a';
      const hairHighlight = '#4f535d';
      const skinNear = '#f0c5a2';
      const skinFar = '#dea985';
      const skinShadow = '#d19e7a';
      const earInner = '#c58f6a';
      const noseStroke = '#b88262';
      const teeMain = '#dcdfe3';
      const teeShade = '#c4c9cf';
      const vestMain = '#303948';
      const vestShade = '#232a37';
      const vestLight = '#465266';
      const vestSeam = '#1b202b';

      // 1. Camouflage IK pants + casual sneakers
      drawOwnerCamoLegs(ctx, -106 + resolved.pelvisDrop, resolved.farFoot, resolved.nearFoot);

      // 2. Upper body frame
      ctx.save();
      ctx.translate(0, -106 + resolved.upperOffsetY);
      ctx.rotate(resolved.torsoTilt);
      ctx.translate(0, 106);

      // Far arm (+21) — bare arm below light-grey short-sleeve T-shirt, BEHIND torso
      const farArmIK = Skel.solveLimbTarget(21, shY, resolved.farHand, 30, 29, -1);
      Rig2D.drawJointedLimb(ctx, 21, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 7.6, 6.7, 5.8, skinFar, '#cf9975', INK, 2.0);
      drawHand(ctx, farArmIK.endX, farArmIK.endY, 8.2, skinFar, INK);
      drawShortTeeSleeve(ctx, 21, shY, farArmIK, true);

      // Torso: Light-grey crewneck T-shirt layered cleanly under quilted dark-navy puffer vest!
      ctx.save();
      ctx.translate(0, -106);
      ctx.scale(breath.chestScaleX, breath.chestScaleY);
      ctx.translate(0, 106);

      // Inner light heather-grey crewneck T-shirt body
      const traceInnerTee = function () {
        traceGarmentTorso(ctx, {
          topY: -215, botY: -104.5, neckHalfW: 13.5, shHalfW: 28.5, shDrop: 11.5,
          midHalfW: 26.5, hemHalfW: 25.0, blouseOut: 1.5, hemArc: 2.8
        });
      };
      fillClipStroke(ctx, traceInnerTee, teeMain, function () {
        ctx.fillStyle = teeShade;
        ctx.fillRect(-32, -216, 16, 118);
        // Subtle vertical tee drape lines down center chest
        ctx.strokeStyle = 'rgba(130, 138, 148, 0.35)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(2.0, -180); ctx.quadraticCurveTo(0.5, -148, 2.5, -112);
        ctx.moveTo(8.5, -172); ctx.quadraticCurveTo(9.5, -144, 7.5, -114);
        ctx.stroke();
        // Ribbed T-shirt crew collar
        ctx.fillStyle = teeShade;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(3, -214.5, 14.5, 6.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }, 2.1, INK);

      // Warm neck/collarbone inside T-shirt neckline
      ctx.fillStyle = skinShadow;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.ellipse(3, -214.2, 10.4, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Quilted puffy dark-navy/charcoal sleeveless puffer vest panels (left/near & right/far sides open in center!)
      // Stand-up quilted collar wrap around back/sides of neck
      fillClipStroke(ctx, function () {
        ctx.moveTo(-17.5, -212.0);
        ctx.quadraticCurveTo(-19.5, -224.0, -11.5, -227.0);
        ctx.quadraticCurveTo(2.0, -224.0, 15.5, -226.5);
        ctx.quadraticCurveTo(21.5, -222.5, 19.5, -211.5);
        ctx.quadraticCurveTo(14.5, -218.0, 2.0, -217.5);
        ctx.quadraticCurveTo(-11.0, -218.0, -17.5, -212.0);
        ctx.closePath();
      }, vestShade, null, 2.0, INK);

      // Helper to render one puffy baffled puffer vest front panel (scalloped quilted outer edge + horizontal baffle seams!)
      function drawVestPanel(isNear) {
        const tracePanel = function () {
          if (isNear) {
            // Near/left chest panel (from outer left -29 to center-left zipper edge -3.5)
            ctx.moveTo(-15.5, -218.5);
            ctx.lineTo(-27.0, -210.5);
            // Softly scalloped puffy baffle contour down outer shoulder/side
            ctx.bezierCurveTo(-32.2, -203.0, -32.2, -193.0, -29.2, -187.5);
            ctx.bezierCurveTo(-32.8, -180.5, -32.8, -169.5, -29.5, -163.5);
            ctx.bezierCurveTo(-32.8, -156.5, -32.8, -145.5, -29.2, -139.5);
            ctx.bezierCurveTo(-32.2, -132.5, -31.8, -121.0, -28.0, -114.5);
            ctx.quadraticCurveTo(-26.5, -106.5, -21.0, -105.0);
            ctx.lineTo(-4.5, -104.2);
            ctx.quadraticCurveTo(-3.2, -104.5, -3.5, -109.0);
            ctx.lineTo(-4.2, -202.0);
            ctx.quadraticCurveTo(-8.5, -212.0, -15.5, -218.5);
            ctx.closePath();
          } else {
            // Far/right chest panel (from center-right zipper edge +12.5 to outer right +31)
            ctx.moveTo(15.5, -218.0);
            ctx.lineTo(25.5, -210.0);
            ctx.bezierCurveTo(30.5, -203.0, 31.2, -193.0, 28.5, -187.5);
            ctx.bezierCurveTo(32.0, -180.5, 32.0, -169.5, 28.8, -163.5);
            ctx.bezierCurveTo(32.0, -156.5, 31.8, -145.5, 28.5, -139.5);
            ctx.bezierCurveTo(31.2, -132.5, 30.5, -121.0, 27.2, -114.5);
            ctx.quadraticCurveTo(25.5, -106.5, 20.5, -105.0);
            ctx.lineTo(12.2, -104.2);
            ctx.quadraticCurveTo(11.0, -104.8, 11.2, -109.0);
            ctx.lineTo(11.8, -202.0);
            ctx.quadraticCurveTo(13.5, -211.0, 15.5, -218.0);
            ctx.closePath();
          }
        };

        fillClipStroke(ctx, tracePanel, isNear ? vestMain : vestShade, function () {
          // Soft vertical shadow along back edge of near panel
          if (isNear) {
            ctx.fillStyle = vestShade;
            ctx.fillRect(-35, -220, 11, 120);
          }
          // Puffy horizontal quilted baffle chambers: soft highlight strip + dark quilted stitch seam
          const baffleYs = [-187.5, -163.5, -139.5, -115.5];
          for (let i = 0; i < baffleYs.length; i++) {
            const by = baffleYs[i];
            ctx.fillStyle = isNear ? vestLight : 'rgba(92, 108, 134, 0.32)';
            ctx.globalAlpha = isNear ? 0.34 : 0.28;
            ctx.fillRect(-34, by - 19, 68, 5.5);
            ctx.globalAlpha = 1;

            ctx.strokeStyle = vestSeam;
            ctx.lineWidth = 1.75;
            ctx.beginPath();
            ctx.moveTo(-34, by);
            ctx.quadraticCurveTo(isNear ? -16 : 20, by + 2.2, 34, by);
            ctx.stroke();
          }
          // Angled welt hand-warmer pocket slit
          ctx.strokeStyle = vestSeam;
          ctx.lineWidth = 2.0;
          ctx.lineCap = 'round';
          ctx.beginPath();
          if (isNear) {
            ctx.moveTo(-21.5, -131.0);
            ctx.lineTo(-14.5, -114.0);
          } else {
            ctx.moveTo(23.0, -131.0);
            ctx.lineTo(18.0, -114.0);
          }
          ctx.stroke();
        }, 2.2, INK);

        // Subtle silver zipper track along inner front edge
        ctx.strokeStyle = '#687385';
        ctx.lineWidth = 1.3;
        ctx.setLineDash([2.2, 2.0]);
        ctx.beginPath();
        if (isNear) {
          ctx.moveTo(-5.8, -198.0);
          ctx.lineTo(-5.2, -106.5);
        } else {
          ctx.moveTo(13.2, -198.0);
          ctx.lineTo(12.6, -106.5);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      drawVestPanel(false);
      drawVestPanel(true);

      ctx.restore(); // torso scale

      // Near arm (-21) — bare arm below light-grey short-sleeve T-shirt, IN FRONT OF torso!
      const nearArmIK = rig.nearArmIK;
      Rig2D.drawJointedLimb(ctx, -21, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 7.6, 6.7, 5.8, skinNear, '#daa782', INK, 2.0, { openStart: true });
      drawShortTeeSleeve(ctx, -21, shY, nearArmIK, false);
      drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 8.2, skinNear, INK);

      // Subtle curled fingers wrapping the leash strap when holdingLeash is true
      if (rig.holdingLeash) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.45;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(nearArmIK.endX + 1.5, nearArmIK.endY + 0.5, 4.0, -0.4, Math.PI * 0.85);
        ctx.stroke();
      }

      // 3. Head facing +x: Crisp flat-top / buzz-cut black hair (平头), NO glasses, warm friendly smile!
      ctx.save();
      ctx.translate(0, -220 + breath.headBob);
      ctx.rotate(resolved.headAngle);
      ctx.translate(0, 220);

      // Neck
      P.fillStrokeRounded(ctx, -8.5, -230, 17, 20, 5, skinNear, INK, 1.9);
      ctx.fillStyle = skinShadow;
      ctx.fillRect(-7.5, -229, 15, 5.5);

      // Friendly sculpted oval-athletic 3/4 adult face
      ctx.fillStyle = skinNear;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-19.5, -258);
      ctx.bezierCurveTo(-20.5, -279, -7, -284, 5, -284);
      ctx.bezierCurveTo(21, -284, 29, -271, 28, -253);
      ctx.bezierCurveTo(27.2, -237, 15.8, -226.5, 4.5, -226.2);
      ctx.bezierCurveTo(-7.5, -226.2, -19, -236.5, -19.5, -258);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Clean visible near-side ear
      ctx.fillStyle = skinNear;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.95;
      ctx.beginPath();
      ctx.ellipse(-20.2, -253.0, 4.8, 7.6, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = earInner;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(-19.9, -253.0, 2.7, Math.PI * 0.55, Math.PI * 1.55);
      ctx.stroke();

      // Signature crisp flat-top buzz-cut hair (平头): straight horizontal crown + tightly faded sides!
      const traceFlatTop = function () {
        ctx.moveTo(-19.8, -257.5);
        // Tight straight vertical back/side rising cleanly to flat-top corner
        ctx.lineTo(-21.2, -274.0);
        ctx.quadraticCurveTo(-21.5, -286.5, -14.5, -288.5);
        // Crisp straight horizontal flat-top silhouette!
        ctx.quadraticCurveTo(3.0, -290.5, 19.5, -288.2);
        ctx.quadraticCurveTo(25.8, -286.8, 25.8, -279.0);
        ctx.lineTo(25.5, -272.5);
        // Clean straight buzz-cut forehead hairline
        ctx.quadraticCurveTo(10.0, -275.0, -6.5, -273.5);
        ctx.quadraticCurveTo(-13.5, -272.5, -15.8, -264.5);
        ctx.lineTo(-16.8, -257.0);
        ctx.closePath();
      };
      fillClipStroke(ctx, traceFlatTop, hairMain, function () {
        // Subtle closely-buzzed faded temple/side gradient (authentic crew-cut / 平头 fade!)
        ctx.fillStyle = hairFade;
        ctx.fillRect(-23, -273, 12, 18);
        // Crisp subtle brush-cut texture highlight along flat top
        ctx.strokeStyle = hairHighlight;
        ctx.lineWidth = 1.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-12.0, -285.2);
        ctx.lineTo(14.5, -284.8);
        ctx.stroke();
      }, 1.95, INK);

      // Subtle short brush-cut texture ticks along the crisp flat-top edge
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-10.5, -288.6); ctx.lineTo(-11.0, -290.1);
      ctx.moveTo(-2.0, -289.4); ctx.lineTo(-2.2, -290.8);
      ctx.moveTo(7.5, -289.2); ctx.lineTo(7.8, -290.6);
      ctx.stroke();

      // Warm friendly facial features — NO GLASSES!
      const eyesClosed = blink || (pose === 'happy' && !speech.talking);
      Rig2D.drawStorybookFace(ctx, {
        brows: {
          color: '#222026', lw: 2.25,
          curves: [[-8.6, -263.8, -2.2, -266.2, 3.8, -263.8], [10.6, -263.8, 16.4, -266.2, 22.0, -263.4]]
        },
        blush: { color: 'rgba(232, 146, 124, 0.24)', ovals: [[-5.0, -244.5, 4.4, 2.4], [20.4, -244.5, 4.2, 2.4]] },
        eyes: {
          color: '#221a1a', closed: eyesClosed, closedY: -253.8, closedR: 4.1, closedLw: 2.2,
          centers: [[-1.6, -254.0, 0], [16.2, -254.0, 0]],
          rx: 3.15, ry: 2.55, catchlightR: 1.05, catchOffsetX: 0.9, catchOffsetY: -0.8
        },
        nose: { color: noseStroke, lw: 1.55, x: 8.0, y: -247.0, r: 2.25 }
      });

      // Warm friendly smile (bright open grin at rest, smooth lip-sync when speaking)
      const mouthMode = pose === 'happy' ? 'happy' : 'smile';
      if (speech.mouthOpen <= 0.05) {
        ctx.save();
        ctx.fillStyle = '#fffdf8';
        ctx.strokeStyle = '#9a544a';
        ctx.lineWidth = 1.65;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        const mw = pose === 'happy' ? 8.2 : 7.3;
        const mh = pose === 'happy' ? 4.3 : 3.3;
        ctx.moveTo(8.0 - mw, -239.4);
        ctx.quadraticCurveTo(8.0, -238.6, 8.0 + mw, -239.4);
        ctx.quadraticCurveTo(8.0, -239.4 + mh * 1.9, 8.0 - mw, -239.4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        Rig2D.drawExpressiveMouth(ctx, 8.0, -239.4, mouthMode, speech.mouthOpen, '#9a544a', {
          openStroke: '#8d4a42',
          openFill: '#9a3e46',
          tongueFill: '#e27d85',
          openBaseW: 4.4,
          openAmpW: 1.5,
          openBaseH: 0.72,
          openAmpH: 3.6,
          openOffsetY: 0.55,
          openLw: 1.6,
          phase: speech.phase
        });
      }

      ctx.restore(); // head
      ctx.restore(); // upper body
      ctx.restore(); // root
    });
  }

  /**
   * Realistic curved catenary dog leash connecting owner's hand to Miso's pink vest brass D-ring!
   */
  function drawMisoLeash(ctx, handX, handY, collarX, collarY, t) {
    const INK = window.LydiaGame.Constants.INK;
    const dx = collarX - handX;
    const dy = collarY - handY;
    const dist = Math.hypot(dx, dy);

    // Natural slack increases when hand & dog are closer, tightens gently as they stretch apart
    const slack = Math.max(12, Math.min(72, 165 - dist * 0.52));
    const sway = Math.sin((t || 0) * 3.1) * Math.min(4.2, slack * 0.08);
    const midX = (handX + collarX) * 0.5 + sway * 0.45;
    const groundCapY = Math.max(handY, collarY) + 42;
    const midY = Math.min(groundCapY, Math.max(handY, collarY) + slack * 0.62 + sway * 0.5);

    // Subtle hanging grip handle loop dangling lightly beside owner's hand
    const loopSide = dx >= 0 ? -1 : 1;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const traceHandleLoop = function () {
      ctx.beginPath();
      ctx.moveTo(handX, handY);
      ctx.bezierCurveTo(
        handX + loopSide * 14, handY + 12,
        handX + loopSide * 10, handY + 34,
        handX + loopSide * 2, handY + 26
      );
      ctx.quadraticCurveTo(handX - loopSide * 2, handY + 16, handX, handY);
    };

    // Outline + woven taupe-brown nylon strap for handle loop
    traceHandleLoop();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.4;
    ctx.stroke();
    traceHandleLoop();
    ctx.strokeStyle = '#7e6a5c';
    ctx.lineWidth = 2.7;
    ctx.stroke();

    // Main catenary leash curve (hand -> Miso's brass D-ring)
    const traceMainLeash = function () {
      ctx.beginPath();
      ctx.moveTo(handX, handY);
      ctx.quadraticCurveTo(midX, midY, collarX, collarY);
    };

    // 1. Crisp storybook dark ink casing
    traceMainLeash();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.6;
    ctx.stroke();

    // 2. Warm woven nylon leash body
    traceMainLeash();
    ctx.strokeStyle = '#857061';
    ctx.lineWidth = 2.9;
    ctx.stroke();

    // 3. Delicate lighter weave highlight down center
    traceMainLeash();
    ctx.strokeStyle = 'rgba(235, 220, 204, 0.45)';
    ctx.lineWidth = 1.0;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    // 4. Brass swivel snap-hook clip right at Miso's vest D-ring
    const clipAng = Math.atan2(midY - collarY, midX - collarX);
    ctx.save();
    ctx.translate(collarX, collarY);
    ctx.rotate(clipAng);
    ctx.fillStyle = '#e5b84b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.roundRect(-2.0, -2.5, 9.5, 5.0, 2.2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff3be';
    ctx.beginPath();
    ctx.arc(2.8, -0.6, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  window.LydiaGame.Art.Level6Characters = {
    drawFanfan: drawFanfan,
    drawLinlin: drawLinlin,
    drawMiso: drawMiso,
    getHarnessRingPos: getHarnessRingPos,
    drawMisoOwner: drawMisoOwner,
    getOwnerLeashHandPos: getOwnerLeashHandPos,
    drawMisoLeash: drawMisoLeash
  };
})();
