(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Art = window.LydiaGame.Art || {};

  const GENTLE_MOUTH_OPTS = {
    openBaseW: 3.6, openAmpW: 1.35,
    openBaseH: 0.65, openAmpH: 3.3,
    openOffsetY: 0.3,
    openFill: '#9c4048', tongueFill: '#e28088',
    tongueY: 0.84, tongueW: 0.64, tongueH: 0.44, openLw: 1.5,
    closedCurve: 'quad',
    happyLw: 2.0, happyHalfW: 5.5, happyTopY: -0.3, happySag: 3.6,
    smileLw: 1.9, smileHalfW: 4.7, smileTopY: -0.1, smileSag: 2.4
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

  function traceGarmentTorso(ctx, g) {
    const topY = g.topY;
    const botY = g.botY;
    const neckHalfW = g.neckHalfW != null ? g.neckHalfW : 12.5;
    const shHalfW = g.shHalfW;
    const shDrop = g.shDrop != null ? g.shDrop : 11;
    const midHalfW = g.midHalfW != null ? g.midHalfW : shHalfW * 0.94;
    const hemHalfW = g.hemHalfW != null ? g.hemHalfW : shHalfW * 0.92;
    const hemArc = g.hemArc != null ? g.hemArc : 3.0;
    const midY = topY + (botY - topY) * 0.54;

    ctx.beginPath();
    ctx.moveTo(-neckHalfW, topY);
    ctx.quadraticCurveTo(0, topY - 1.6, neckHalfW, topY);
    ctx.bezierCurveTo(
      neckHalfW + (shHalfW - neckHalfW) * 0.56, topY + shDrop * 0.24,
      shHalfW, topY + shDrop * 0.68,
      shHalfW, topY + shDrop + 5
    );
    ctx.bezierCurveTo(shHalfW + 0.6, midY - 4, midHalfW, midY + 11, hemHalfW, botY - 3.0);
    ctx.quadraticCurveTo(hemHalfW * 0.55, botY + hemArc, 0, botY + hemArc);
    ctx.quadraticCurveTo(-hemHalfW * 0.55, botY + hemArc, -hemHalfW, botY - 2.2);
    ctx.bezierCurveTo(-midHalfW, midY + 11, -shHalfW - 0.6, midY - 4, -shHalfW, topY + shDrop + 5);
    ctx.bezierCurveTo(
      -shHalfW, topY + shDrop * 0.68,
      -(neckHalfW + (shHalfW - neckHalfW) * 0.56), topY + shDrop * 0.24,
      -neckHalfW, topY
    );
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
      const frozen = Skel.applyFrozenPose(poseKey, targetPose, resolveOpts && resolveOpts.t, 'adult', Boolean(c.talking));
      finalKey = frozen.poseKey;
      finalPose = frozen.targetPose;
    } else if (isScanned && Skel && typeof Skel.applyScannedPose === 'function') {
      const scanned = Skel.applyScannedPose(poseKey, targetPose, resolveOpts && resolveOpts.t, 'adult', Boolean(c.talking));
      finalKey = scanned.poseKey;
      finalPose = scanned.targetPose;
    } else if (isTied && Skel && typeof Skel.applyBoundPose === 'function') {
      const bound = Skel.applyBoundPose(poseKey, targetPose, resolveOpts && resolveOpts.t, 'adult', Boolean(c.talking));
      finalKey = bound.poseKey;
      finalPose = bound.targetPose;
    }
    return Skel.resolvePose(o.state, id, finalKey, finalPose, resolveOpts);
  }

  function resolveAdultNpcRig(t, pose, opts, cfg) {
    const Skel = window.LydiaGame.Skeleton;
    const o = opts || {};
    const charId = o.charId || cfg.charId;
    const walking = Boolean(o.walking);
    const walkPhase = o.walkPhase || 0;
    const speech = o.speech || (o.state ? Skel.getSpeakerSpeech(o.state, charId) : { talking: false, mouthOpen: 0, energy: 0, phase: 0 });
    const breath = Skel.getBreathing(t, cfg.breathSeed || 1.3);
    const talk = Skel.getTalkingMotion(speech, t, cfg.talkSeed || 1.7);
    const magicEffect = walking ? null : getCharMagicEffect(o.state, charId);
    const isSleepMagic = magicEffect === 'aurora';
    const blinkPeriod = cfg.blinkPeriod || 4.2;
    const blink = isSleepMagic || (t % blinkPeriod) > (blinkPeriod - 0.14);
    const shYBase = cfg.shYBase != null ? cfg.shYBase : -190;
    const shY = shYBase + breath.shoulderLift * 0.6;
    const activePose = pose || 'idle';

    const gait = walking
      ? Skel.computeWalkGait(walkPhase, {
          preset: 'adult',
          forwardDir: 1,
          farHandCenterX: 20,
          nearHandCenterX: -20,
          farHandY: -134,
          nearHandY: -134
        })
      : null;

    const isSeated = !gait && activePose === 'sit';
    const isWave = !gait && (activePose === 'wave' || activePose === 'happy');
    const targetPelvisDrop = gait ? gait.pelvisDrop : (isSeated ? 40 : 0);
    const targetFarFoot = gait
      ? gait.farFoot
      : isSeated
      ? { x: 40, y: -12, footAngle: 0.04 }
      : { x: 10, y: -10, footAngle: 0 };
    const targetNearFoot = gait
      ? gait.nearFoot
      : isSeated
      ? { x: 28, y: -10, footAngle: 0 }
      : { x: -9, y: -10, footAngle: 0 };

    let farHandTarget;
    let nearHandTarget;
    if (gait) {
      farHandTarget = gait.farHand;
      nearHandTarget = gait.nearHand;
    } else if (isSleepMagic) {
      const snore = Math.sin(t * 3.1);
      farHandTarget = { x: 24, y: -126 + snore * 2, bendDir: -1 };
      nearHandTarget = { x: -20, y: -126 - snore * 2, bendDir: -1 };
    } else if (isSeated) {
      farHandTarget = { x: 44, y: -152 + Math.sin(t * 5.2) * 3, bendDir: -1 };
      nearHandTarget = { x: 32, y: -146 + Math.cos(t * 5.2) * 2.5, bendDir: -1 };
    } else if (isWave) {
      farHandTarget = { x: 56 + Math.sin(t * 6.0) * 7, y: -232, bendDir: -1 };
      nearHandTarget = { x: -25 - breath.armDrift * 7, y: -138, bendDir: -1 };
    } else if (speech.talking) {
      farHandTarget = { x: 48, y: -162 - talk.elbowFlex * 11 + talk.gestureWave * 0.7, bendDir: -1 };
      nearHandTarget = { x: 4 + talk.elbowFlex * 7, y: -156 - talk.gestureWave * 0.5, bendDir: -1 };
    } else {
      farHandTarget = { x: 27 + breath.armDrift * 12, y: -136, bendDir: -1 };
      nearHandTarget = { x: -24 - breath.armDrift * 9, y: -136, bendDir: -1 };
    }

    const poseSpec = {
      pelvisDrop: targetPelvisDrop,
      upperOffsetY: breath.chestRise + talk.torsoBounce * 0.65 + targetPelvisDrop,
      torsoTilt: isSleepMagic
        ? 0.055 + Math.sin(t * 3.1) * 0.025
        : talk.torsoLean * 0.78 + (gait ? gait.torsoTilt : 0),
      headAngle: isSleepMagic
        ? 0.24 + Math.sin(t * 3.1) * 0.065
        : breath.headTilt + talk.headNod,
      farFoot: targetFarFoot,
      nearFoot: targetNearFoot,
      farHand: farHandTarget,
      nearHand: nearHandTarget
    };

    const poseKey = (walking ? 'walk' : activePose) + (speech.talking ? '_talk' : '');
    const resolved = resolveCharacterPose(
      o,
      charId,
      poseKey,
      poseSpec,
      { t: t, duration: walking ? 0.22 : (speech.talking ? 0.34 : 0.4) },
      { walking: walking, forceTied: activePose === 'tied', talking: speech.talking }
    );

    return {
      pose: activePose,
      speech: speech,
      breath: breath,
      talk: talk,
      blink: blink,
      shY: shY,
      resolved: resolved
    };
  }

  function drawAdultIKLegs(ctx, hipY, farFoot, nearFoot, style) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const legLen = style.legLen || 46.5;
    const r0 = style.r0 != null ? style.r0 : 9.0;
    const r1 = style.r1 != null ? style.r1 : 8.0;
    const r2 = style.r2 != null ? style.r2 : 7.0;
    const farHipX = style.farHipX != null ? style.farHipX : 10;
    const nearHipX = style.nearHipX != null ? style.nearHipX : -9;
    const shoeW = style.shoeW || 26;
    const shoeH = style.shoeH || 13.5;

    function drawOne(hipX, foot, fill, shade, shoeFill, soleFill, isFar) {
      const straightStand = Math.abs(foot.x - hipX) <= 1.5 && Math.abs(foot.footAngle || 0) <= 0.02 && foot.y >= -10.5;
      const ik = straightStand
        ? { midX: (hipX + foot.x) * 0.5, midY: (hipY + foot.y) * 0.5, endX: foot.x, endY: foot.y }
        : Skel.solveTwoBoneIK(hipX, hipY, foot.x, foot.y, legLen, legLen, 1);
      Rig2D.drawJointedLimb(ctx, hipX, hipY, ik.midX, ik.midY, ik.endX, ik.endY, r0, r1, r2, fill, shade, INK, 2.05);
      if (!isFar && typeof style.drawThighMark === 'function') {
        style.drawThighMark(ctx, (hipX + ik.midX) * 0.5, (hipY + ik.midY) * 0.5);
      }
      ctx.save();
      ctx.translate(ik.endX, ik.endY - 2);
      ctx.rotate(foot.footAngle || 0);
      P.fillStrokeRounded(ctx, -9.5, -1, shoeW, shoeH, 6.2, shoeFill, INK, 1.95);
      if (soleFill) {
        ctx.fillStyle = soleFill;
        ctx.fillRect(-8.2, shoeH - 5.2, shoeW - 2.6, 3.6);
      }
      if (style.shoeAccent) {
        ctx.fillStyle = style.shoeAccent;
        ctx.beginPath();
        ctx.ellipse(5, 3.5, 4.2, 2.0, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawOne(farHipX, farFoot, style.farFill, style.farShade, style.shoeFar, style.soleFar, true);
    drawOne(nearHipX, nearFoot, style.nearFill, style.nearShade, style.shoeNear, style.soleNear, false);
  }

  // Draws bare forearm starting safely INSIDE the short sleeve so bare skin NEVER peeks out above the shoulder!
  function drawBareArmBelowSleeve(ctx, shX, shY, ik, r0, r1, r2, fill, shade, ink) {
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const dx = ik.midX - shX;
    const dy = ik.midY - shY;
    const len = Math.hypot(dx, dy) || 1;
    const insetFrac = Math.min(0.46, 11.5 / len);
    const startX = shX + dx * insetFrac;
    const startY = shY + dy * insetFrac;
    Rig2D.drawJointedLimb(ctx, startX, startY, ik.midX, ik.midY, ik.endX, ik.endY, r0 * 0.94, r1, r2, fill, shade, ink, 2.0);
  }

  // Draws a clean short summer sleeve with a full rounded shoulder dome and crisp continuous top INK outline!
  function drawShortSleeve(ctx, shX, shY, ik, sleeveFill, trimColor, isFar, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const o = opts || {};
    const dx = ik.midX - shX;
    const dy = ik.midY - shY;
    const len = Math.hypot(dx, dy) || 1;
    const sleeveLen = Math.min(len * (o.lenRatio != null ? o.lenRatio : 0.76), o.maxLen != null ? o.maxLen : 22.5);
    const halfW = o.halfW != null ? o.halfW : 9.8;
    const endW = o.endW != null ? o.endW : 10.6;
    const ang = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(shX, shY);
    ctx.rotate(ang);
    ctx.fillStyle = sleeveFill;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.05;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // Full rounded shoulder cap extending smoothly over the shoulder root (-halfW - 1.5)
    // so both near & far sleeves have crisp dark upper shoulder outlines and zero exposed skin!
    ctx.beginPath();
    ctx.moveTo(-2.2, -halfW);
    ctx.quadraticCurveTo(sleeveLen * 0.48, -(halfW + 0.6), sleeveLen, -endW);
    ctx.quadraticCurveTo(sleeveLen + 2.5, 0, sleeveLen, endW);
    ctx.quadraticCurveTo(sleeveLen * 0.48, halfW + 0.6, -2.2, halfW);
    ctx.bezierCurveTo(-(halfW + 1.8), halfW * 0.88, -(halfW + 1.8), -halfW * 0.88, -2.2, -halfW);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (trimColor) {
      ctx.strokeStyle = trimColor;
      ctx.lineWidth = 1.85;
      ctx.beginPath();
      ctx.moveTo(sleeveLen - 2.8, -(endW - 1.4));
      ctx.lineTo(sleeveLen - 2.8, endW - 1.4);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Draws gentle, warm picture-book elderly character lines (crow's-feet smile crinkles, soft cheek smile folds, subtle brow/forehead warmth)
  function drawElderSmileLines(ctx, cfg) {
    const c = cfg || {};
    const leftEyeX = c.leftEyeX != null ? c.leftEyeX : -1.5;
    const rightEyeX = c.rightEyeX != null ? c.rightEyeX : 15.8;
    const eyeY = c.eyeY != null ? c.eyeY : -246;
    const mouthX = c.mouthX != null ? c.mouthX : 7.8;
    const mouthY = c.mouthY != null ? c.mouthY : -232;
    const col = c.color || 'rgba(156, 102, 76, 0.58)';
    const softCol = c.softColor || 'rgba(156, 102, 76, 0.38)';

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Warm crow's-feet laugh crinkles at outer eye corners
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    // Near outer eye crinkles
    ctx.moveTo(leftEyeX - 5.2, eyeY - 0.6);
    ctx.lineTo(leftEyeX - 9.0, eyeY - 2.0);
    ctx.moveTo(leftEyeX - 5.2, eyeY + 1.2);
    ctx.lineTo(leftEyeX - 8.8, eyeY + 2.6);
    // Far outer eye crinkles
    ctx.moveTo(rightEyeX + 4.8, eyeY - 0.6);
    ctx.lineTo(rightEyeX + 8.0, eyeY - 1.8);
    ctx.moveTo(rightEyeX + 4.8, eyeY + 1.2);
    ctx.lineTo(rightEyeX + 7.8, eyeY + 2.4);
    ctx.stroke();

    // Soft warm under-eye smile creases
    ctx.strokeStyle = softCol;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 3.6, eyeY + 4.4);
    ctx.quadraticCurveTo(leftEyeX, eyeY + 5.6, leftEyeX + 3.4, eyeY + 4.2);
    ctx.moveTo(rightEyeX - 3.2, eyeY + 4.2);
    ctx.quadraticCurveTo(rightEyeX, eyeY + 5.5, rightEyeX + 3.4, eyeY + 4.2);
    ctx.stroke();

    // Gentle nasolabial smile-fold lines (法令纹) framing the cheerful cheeks
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(mouthX - 7.5, mouthY - 6.6);
    ctx.quadraticCurveTo(mouthX - 11.4, mouthY - 1.6, mouthX - 9.6, mouthY + 3.2);
    ctx.moveTo(mouthX + 7.8, mouthY - 6.6);
    ctx.quadraticCurveTo(mouthX + 11.2, mouthY - 1.6, mouthX + 9.4, mouthY + 3.2);
    ctx.stroke();

    // Subtle soft forehead expression line (optional, especially warm on grandpas)
    if (c.foreheadLine) {
      ctx.strokeStyle = softCol;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(mouthX - 9.5, eyeY - 13.8);
      ctx.quadraticCurveTo(mouthX, eyeY - 15.2, mouthX + 9.5, eyeY - 13.8);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * 1. Fuxing HSR Train Conductor (乘务员姐姐)
   * Crisp navy uniform with crimson-gold collar trim, silk ribbon scarf, golden badge, and neat HSR cap.
   */
  function drawTrainConductor(ctx, x, y, faceDir, pose, t, opts) {
    withOptionalSkinMagic(ctx, x, y, t, opts, 'conductor', function (o) {
      const INK = window.LydiaGame.Constants.INK;
      const P = window.LydiaGame.Art.Primitives;
      const Rig2D = window.LydiaGame.Art.Rig2D;
      const Skel = window.LydiaGame.Skeleton;
      const dir = faceDir == null ? -1 : (faceDir >= 0 ? 1 : -1);

      const rig = resolveAdultNpcRig(t, pose, o, {
        charId: 'conductor',
        breathSeed: 0.9,
        talkSeed: 1.4,
        blinkPeriod: 3.9,
        shYBase: -190
      });
      const speech = rig.speech;
      const breath = rig.breath;
      const blink = rig.blink;
      const shY = rig.shY;
      const resolved = rig.resolved;

      ctx.save();
      P.drawShadowEllipse(ctx, x, y + 6, 36, 9.5, 0.23);
      ctx.translate(x, y);
      ctx.scale(dir, 1);

      const skinNear = '#fce0c8';
      const skinFar = '#ecc8ae';
      const skinShade = '#dfb89b';
      const hairMain = '#282124';
      const hairDeep = '#1b1619';
      const navyMain = '#223862';
      const navyShade = '#18294a';
      const navyFar = '#1a2d50';
      const crimson = '#c8343e';
      const gold = '#f2c85b';

      // Neat tailored navy slacks + glossy navy flats
      drawAdultIKLegs(ctx, -104 + resolved.pelvisDrop, resolved.farFoot, resolved.nearFoot, {
        legLen: 46.2, r0: 8.2, r1: 7.4, r2: 6.5,
        shoeW: 25, shoeH: 13,
        farFill: navyFar, farShade: '#111e38',
        nearFill: navyMain, nearShade: navyShade,
        shoeFar: '#16233d', shoeNear: '#1e3054',
        soleFar: '#2e3f61', soleNear: '#3b4f75',
        shoeAccent: gold
      });

      // Upper body frame
      ctx.save();
      ctx.translate(0, -104 + resolved.upperOffsetY);
      ctx.rotate(resolved.torsoTilt);
      ctx.translate(0, 104);

      // Far arm (+20) — navy uniform short sleeve with gold trim
      const farArmIK = Skel.solveLimbTarget(20, shY, resolved.farHand, 28, 27, -1);
      Rig2D.drawJointedLimb(ctx, 20, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 7.2, 6.2, 5.4, skinFar, '#d4ae92', INK, 2.0);
      drawHand(ctx, farArmIK.endX, farArmIK.endY, 7.4, skinFar, INK);
      drawShortSleeve(ctx, 20, shY, farArmIK, navyFar, gold, true);

      // Tailored HSR navy uniform blazer + crimson-gold collar & silk scarf
      ctx.save();
      ctx.translate(0, -104);
      ctx.scale(breath.chestScaleX, breath.chestScaleY);
      ctx.translate(0, 104);

      const traceUniform = function () {
        traceGarmentTorso(ctx, {
          topY: -208, botY: -96, neckHalfW: 11.5, shHalfW: 25.5, shDrop: 10.5,
          midHalfW: 22.5, hemHalfW: 25.5, hemArc: 3.2
        });
      };

      fillClipStroke(ctx, traceUniform, navyMain, function () {
        ctx.fillStyle = navyShade;
        ctx.fillRect(-30, -210, 14, 120);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-8, -195); ctx.quadraticCurveTo(-5, -145, -9, -100);
        ctx.moveTo(13, -195); ctx.quadraticCurveTo(11, -145, 14, -100);
        ctx.stroke();
        ctx.fillStyle = crimson;
        ctx.fillRect(-28, -104, 56, 4.5);
        ctx.fillStyle = gold;
        ctx.fillRect(-28, -106, 56, 2.0);
        ctx.fillStyle = '#fffdf8';
        ctx.beginPath();
        ctx.moveTo(-4.5, -208);
        ctx.lineTo(11.5, -208);
        ctx.lineTo(3.5, -172);
        ctx.closePath();
        ctx.fill();
      }, 2.15, INK);

      // Crimson-and-gold lapel collar trim
      ctx.strokeStyle = crimson;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-5.5, -206);
      ctx.lineTo(3.5, -171);
      ctx.lineTo(12.2, -206);
      ctx.stroke();
      ctx.strokeStyle = gold;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-7.2, -205);
      ctx.lineTo(3.5, -168.5);
      ctx.lineTo(13.8, -205);
      ctx.stroke();

      // Cheerful crimson-gold silk attendant bow/scarf at neck
      ctx.fillStyle = crimson;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(3.5, -198);
      ctx.lineTo(14.5, -191);
      ctx.lineTo(11.0, -184);
      ctx.lineTo(3.5, -193);
      ctx.lineTo(-4.5, -186);
      ctx.lineTo(-7.5, -193);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.arc(3.5, -195.5, 3.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Double gold uniform buttons + tiny winged Fuxing gold name badge
      ctx.fillStyle = gold;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      [[-2.5, -156], [8.5, -156], [-2.5, -138], [8.5, -138]].forEach(function (pt) {
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      P.fillStrokeRounded(ctx, 9.5, -176, 10.5, 5.2, 2, gold, INK, 1.1);

      ctx.restore(); // torso breathing

      // Near arm (-19)
      const nearArmIK = Skel.solveLimbTarget(-19, shY, resolved.nearHand, 28, 27, -1);
      Rig2D.drawJointedLimb(ctx, -19, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 7.2, 6.2, 5.4, skinNear, '#e4bc9e', INK, 2.0, { openStart: true });
      drawShortSleeve(ctx, -19, shY, nearArmIK, navyMain, gold, false);
      drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 7.4, skinNear, INK);

      // Head facing +x
      ctx.save();
      ctx.translate(0, -214 + breath.headBob);
      ctx.rotate(resolved.headAngle);
      ctx.translate(0, 214);

      P.fillStrokeRounded(ctx, -6.8, -225, 13.6, 20, 4.5, skinNear, INK, 1.85);
      ctx.fillStyle = skinShade;
      ctx.fillRect(-6, -224, 12, 4.5);

      // Neat low professional hair bun behind head
      ctx.fillStyle = hairDeep;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(-25.5, -242, 11.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = crimson;
      ctx.beginPath();
      ctx.ellipse(-22, -248, 5.5, 3.2, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = skinNear;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(-18.5, -246, 4.4, 6.4, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = skinNear;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.15;
      ctx.beginPath();
      ctx.ellipse(4, -247, 23.0, 25.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hairMain;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(0, -254, 27.2, Math.PI - 0.16, 0.12, false);
      ctx.quadraticCurveTo(24.5, -253, 21.5, -245);
      ctx.quadraticCurveTo(16.0, -261, 3.5, -265);
      ctx.quadraticCurveTo(-11.5, -264, -17.5, -247);
      ctx.quadraticCurveTo(-23.0, -244, -27.0, -250);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crisp Fuxing HSR Attendant Cap
      ctx.save();
      ctx.translate(1.5, -276);
      ctx.rotate(-0.08);
      fillClipStroke(ctx, function () {
        ctx.moveTo(-22, 6);
        ctx.quadraticCurveTo(-20, -13, 0, -14);
        ctx.quadraticCurveTo(22, -13, 23, 6);
        ctx.quadraticCurveTo(0, 10, -22, 6);
        ctx.closePath();
      }, navyMain, function () {
        ctx.fillStyle = crimson;
        ctx.fillRect(-25, 0.5, 50, 5.2);
        ctx.fillStyle = gold;
        ctx.fillRect(-25, -1.2, 50, 1.8);
      }, 2.0, INK);
      ctx.fillStyle = gold;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(6, -5.5, 5.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      const eyesClosed = blink || (rig.pose === 'happy' && !speech.talking);
      Rig2D.drawStorybookFace(ctx, {
        brows: {
          color: '#34262b', lw: 1.65,
          curves: [[-6.8, -255.0, -1.8, -257.2, 3.0, -255.2], [10.6, -255.2, 15.2, -257.2, 19.6, -254.6]]
        },
        blush: { color: 'rgba(238, 152, 144, 0.30)', ovals: [[-4.5, -238.5, 4.4, 2.5], [19.2, -238.5, 4.2, 2.5]] },
        eyes: {
          color: '#22181c', closed: eyesClosed, closedY: -247.0, closedR: 3.9, closedLw: 2.15,
          centers: [[-1.5, -247.4, -0.03], [15.6, -247.4, 0.03]],
          rx: 3.1, ry: 2.4, catchlightR: 1.0, catchOffsetX: 0.85, catchOffsetY: -0.8
        },
        nose: { color: '#cb9078', lw: 1.4, x: 7.8, y: -241.5, r: 1.8 },
        mouth: {
          x: 7.6, y: -235.2,
          style: rig.pose === 'happy' ? 'happy' : 'smile',
          open: speech.mouthOpen,
          phase: speech.phase,
          color: '#bf5458',
          opts: GENTLE_MOUTH_OPTS
        }
      });

      ctx.restore(); // head
      ctx.restore(); // upper body
      ctx.restore(); // root
    });
  }

  /**
   * 2. Chinese Grandpa (爷爷 / grandpa) — faithfully modeled after photo-3.jpg (right)!
   * Soft dark-charcoal/salt-and-pepper short hair with light wispy strands across forehead,
   * sleek rimless/thin-frame rectangular glasses, relaxed sage-gray / light olive-beige scoop-neck
   * short-sleeve summer T-shirt (#bcbba9) + comfortable dark/khaki summer trousers.
   */
  function drawGrandpa(ctx, x, y, faceDir, pose, t, opts) {
    withOptionalSkinMagic(ctx, x, y, t, opts, 'grandpa', function (o) {
      const INK = window.LydiaGame.Constants.INK;
      const P = window.LydiaGame.Art.Primitives;
      const Rig2D = window.LydiaGame.Art.Rig2D;
      const Skel = window.LydiaGame.Skeleton;
      const dir = faceDir == null ? 1 : (faceDir >= 0 ? 1 : -1);

      const rig = resolveAdultNpcRig(t, pose, o, {
        charId: 'grandpa',
        breathSeed: 2.1,
        talkSeed: 2.5,
        blinkPeriod: 4.4,
        shYBase: -188
      });
      const speech = rig.speech;
      const breath = rig.breath;
      const blink = rig.blink;
      const shY = rig.shY;
      const resolved = rig.resolved;

      ctx.save();
      P.drawShadowEllipse(ctx, x, y + 6, 40, 10, 0.24);
      ctx.translate(x, y);
      ctx.scale(dir, 1);

      const skinNear = '#f2c8aa';
      const skinFar = '#e0b394';
      const skinShade = '#d2a282';
      const hairSilver = '#89909c';
      const hairDeep = '#676e7a';
      const hairSheen = '#cfd5de';
      const teeMain = '#bcbba9';
      const teeFar = '#a7a694';
      const teeShade = '#a4a391';
      const teeTrim = '#9a9987';
      const pantNear = '#565852';
      const pantFar = '#454742';

      // Comfortable charcoal-khaki summer trousers + casual dark walking loafers
      drawAdultIKLegs(ctx, -104 + resolved.pelvisDrop, resolved.farFoot, resolved.nearFoot, {
        legLen: 46.5, r0: 10.0, r1: 8.8, r2: 7.5,
        shoeW: 28.0, shoeH: 13.8,
        farHipX: 11, nearHipX: -10,
        farFill: pantFar, farShade: '#363833',
        nearFill: pantNear, nearShade: '#454742',
        shoeFar: '#3d3936', shoeNear: '#4d4844',
        soleFar: '#dcd8cf', soleNear: '#f0ece2'
      });

      // Upper body
      ctx.save();
      ctx.translate(0, -104 + resolved.upperOffsetY);
      ctx.rotate(resolved.torsoTilt);
      ctx.translate(0, 104);

      // Far arm (+22) — relaxed drop-shoulder sage-gray short sleeve + bare forearm (starts inside sleeve!)
      const farArmIK = Skel.solveLimbTarget(22, shY, resolved.farHand, 29, 28, -1);
      drawBareArmBelowSleeve(ctx, 22, shY, farArmIK, 7.8, 6.8, 5.9, skinFar, '#cf9e7e', INK);
      drawHand(ctx, farArmIK.endX, farArmIK.endY, 8.0, skinFar, INK);
      drawShortSleeve(ctx, 22, shY, farArmIK, teeFar, teeTrim, true, { lenRatio: 0.78, maxLen: 24.5, halfW: 10.4, endW: 11.4 });

      // Relaxed sage-gray / light olive-beige scoop-neck short-sleeve summer T-shirt
      ctx.save();
      ctx.translate(0, -104);
      ctx.scale(breath.chestScaleX, breath.chestScaleY);
      ctx.translate(0, 104);

      const traceGrandpaTee = function () {
        traceGarmentTorso(ctx, {
          topY: -207, botY: -96, neckHalfW: 14.5, shHalfW: 29.5, shDrop: 12.0,
          midHalfW: 30.2, hemHalfW: 29.0, hemArc: 3.6
        });
      };

      fillClipStroke(ctx, traceGrandpaTee, teeMain, function () {
        ctx.fillStyle = teeShade;
        ctx.fillRect(-35, -210, 15, 122);
        // Gentle relaxed cotton drape folds (matching photo-3!)
        ctx.strokeStyle = 'rgba(116, 115, 98, 0.34)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-6, -182); ctx.quadraticCurveTo(-8, -144, -4, -102);
        ctx.moveTo(10, -176); ctx.quadraticCurveTo(13, -140, 8, -102);
        ctx.stroke();
        // Open scoop neckline showing warm skin collarbone
        ctx.fillStyle = skinNear;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.ellipse(3.5, -206, 14.2, 11.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Soft ribbed scoop-neck collar piping
        ctx.strokeStyle = teeTrim;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(3.5, -206, 15.2, 0.12, Math.PI - 0.12);
        ctx.stroke();
      }, 2.15, INK);

      ctx.restore(); // torso breathing

      // Near arm (-21) — relaxed drop-shoulder sage-gray short sleeve + bare forearm (zero exposed shoulder skin!)
      const nearArmIK = Skel.solveLimbTarget(-21, shY, resolved.nearHand, 29, 28, -1);
      drawBareArmBelowSleeve(ctx, -21, shY, nearArmIK, 7.8, 6.8, 5.9, skinNear, '#dba988', INK);
      drawShortSleeve(ctx, -21, shY, nearArmIK, teeMain, teeTrim, false, { lenRatio: 0.78, maxLen: 24.5, halfW: 10.4, endW: 11.4 });
      drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 8.0, skinNear, INK);

      // Head
      ctx.save();
      ctx.translate(0, -213 + breath.headBob);
      ctx.rotate(resolved.headAngle);
      ctx.translate(0, 213);

      // Neck
      P.fillStrokeRounded(ctx, -8.8, -224, 17.6, 22, 5, skinNear, INK, 1.85);
      ctx.fillStyle = skinShade;
      ctx.fillRect(-7.8, -223, 15.6, 5);

      // Warm kind rounder elder face matching photo-3
      ctx.fillStyle = skinNear;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(4.5, -247, 25.4, 26.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Near ear
      ctx.fillStyle = skinNear;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.ellipse(-20.6, -246, 5.0, 7.4, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Warm silver-gray / salt-and-pepper elder short hair swept lightly across forehead
      fillClipStroke(ctx, function () {
        ctx.moveTo(-21.0, -251);
        ctx.bezierCurveTo(-24.5, -271, -11, -283, 6.5, -282);
        ctx.bezierCurveTo(22.5, -281, 30.5, -269, 27.5, -257);
        ctx.quadraticCurveTo(18, -269, 3, -271);
        ctx.quadraticCurveTo(-11, -269, -17.5, -251);
        ctx.closePath();
      }, hairSilver, function () {
        ctx.fillStyle = hairDeep;
        ctx.fillRect(-25, -284, 56, 10);
        // Bright silver elder hair streaks at crown & temples
        ctx.strokeStyle = hairSheen;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-14, -273);
        ctx.quadraticCurveTo(4, -279, 20, -271);
        ctx.moveTo(-19, -261);
        ctx.quadraticCurveTo(-14, -266, -8, -265);
        ctx.stroke();
      }, 1.95, INK);

      // Soft silvery wispy forehead hair strands (authentic detail from photo-3!)
      ctx.strokeStyle = hairDeep;
      ctx.lineWidth = 1.65;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-6, -271); ctx.quadraticCurveTo(-8.5, -263, -5.5, -258);
      ctx.moveTo(4, -272); ctx.quadraticCurveTo(1.5, -265, 3.5, -260);
      ctx.stroke();

      // Warm elder smile crinkles, cheek smile folds & gentle forehead line
      drawElderSmileLines(ctx, {
        leftEyeX: -1.5,
        rightEyeX: 16.2,
        eyeY: -247.2,
        mouthX: 8.0,
        mouthY: -233.2,
        foreheadLine: true
      });

      const eyesClosed = blink || (rig.pose === 'happy' && !speech.talking);
      Rig2D.drawStorybookFace(ctx, {
        brows: {
          color: '#7a808a', lw: 1.9,
          curves: [[-7.2, -255.2, -1.6, -257.4, 3.4, -255.4], [10.6, -255.4, 15.8, -257.4, 21.0, -255.0]]
        },
        blush: { color: 'rgba(232, 148, 126, 0.25)', ovals: [[-5.2, -238.5, 4.6, 2.5], [20.6, -238.5, 4.5, 2.5]] },
        eyes: {
          color: '#241b1a', closed: eyesClosed, closedY: -247.0, closedR: 4.0, closedLw: 2.15,
          centers: [[-1.5, -247.2, 0], [16.2, -247.2, 0]],
          rx: 3.0, ry: 2.3, catchlightR: 1.0, catchOffsetX: 0.85, catchOffsetY: -0.8
        },
        nose: { color: '#c48d6f', lw: 1.5, x: 8.2, y: -240.5, r: 2.3 },
        mouth: {
          x: 8.0, y: -233.2,
          style: rig.pose === 'happy' ? 'happy' : 'smile',
          open: speech.mouthOpen,
          phase: speech.phase,
          color: '#aa5d54',
          opts: GENTLE_MOUTH_OPTS
        }
      });

      // Signature sleek rimless / ultra-thin rectangular glasses (photo-3!)
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.20)';
      ctx.strokeStyle = 'rgba(136, 142, 152, 0.72)';
      ctx.lineWidth = 1.2;
      P.roundedRect(ctx, -9.8, -252.8, 15.8, 10.6, 3.2);
      ctx.fill();
      ctx.stroke();
      P.roundedRect(ctx, 8.8, -252.8, 15.8, 10.6, 3.2);
      ctx.fill();
      ctx.stroke();
      // Crisp thin metallic silver bridge & side temple wire
      ctx.strokeStyle = '#9aa0aa';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(6.0, -248.2);
      ctx.quadraticCurveTo(7.4, -249.6, 8.8, -248.2);
      ctx.moveTo(-9.8, -248.4);
      ctx.lineTo(-20.4, -247.2);
      ctx.stroke();
      // Subtle specular glass gleam
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.70)';
      ctx.lineWidth = 1.3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7.2, -250.6); ctx.lineTo(-3.6, -250.6);
      ctx.moveTo(11.4, -250.6); ctx.lineTo(15.0, -250.6);
      ctx.stroke();
      ctx.restore();

      ctx.restore(); // head
      ctx.restore(); // upper body
      ctx.restore(); // root
    });
  }

  /**
   * 3. Chinese Grandma (奶奶 / grandma) — modeled after photo-3.jpg (left) with warm elderly charm!
   * Elegant silver-frosted salt-and-pepper hair neatly gathered into a classic low elder bun,
   * gentle elder smile lines, black ribbed V-neck short-sleeve top (#232328) with
   * delicate thin silver pendant necklace + warm camel/khaki pants (#cbb088).
   */
  function drawGrandma(ctx, x, y, faceDir, pose, t, opts) {
    withOptionalSkinMagic(ctx, x, y, t, opts, 'grandma', function (o) {
      const INK = window.LydiaGame.Constants.INK;
      const P = window.LydiaGame.Art.Primitives;
      const Rig2D = window.LydiaGame.Art.Rig2D;
      const Skel = window.LydiaGame.Skeleton;
      const dir = faceDir == null ? 1 : (faceDir >= 0 ? 1 : -1);

      const rig = resolveAdultNpcRig(t, pose, o, {
        charId: 'grandma',
        breathSeed: 3.2,
        talkSeed: 3.6,
        blinkPeriod: 4.0,
        shYBase: -186
      });
      const speech = rig.speech;
      const breath = rig.breath;
      const blink = rig.blink;
      const shY = rig.shY;
      const resolved = rig.resolved;

      ctx.save();
      P.drawShadowEllipse(ctx, x, y + 6, 36, 9.5, 0.23);
      ctx.translate(x, y);
      ctx.scale(dir * 0.97, 0.97);

      const skinNear = '#fce0cb';
      const skinFar = '#ebc8b1';
      const skinShade = '#dfb89f';
      const hairMain = '#7a7e88';
      const hairDeep = '#5b5f69';
      const hairSheen = '#c7cdd6';
      const topMain = '#232328';
      const topFar = '#1a1a1f';
      const topShade = '#17171c';
      const pantNear = '#cbb088';
      const pantFar = '#b69c75';

      // Warm camel/khaki summer pants + sleek dark flats
      drawAdultIKLegs(ctx, -103 + resolved.pelvisDrop, resolved.farFoot, resolved.nearFoot, {
        legLen: 46.0, r0: 8.5, r1: 7.6, r2: 6.7,
        shoeW: 25.5, shoeH: 13.0,
        farFill: pantFar, farShade: '#a18863',
        nearFill: pantNear, nearShade: '#b69c75',
        shoeFar: '#272428', shoeNear: '#353137',
        soleFar: '#efe9df', soleNear: '#fffdf8',
        shoeAccent: '#d9c4a3'
      });

      // Upper body
      ctx.save();
      ctx.translate(0, -103 + resolved.upperOffsetY);
      ctx.rotate(resolved.torsoTilt);
      ctx.translate(0, 103);

      // Far arm (+20) — sleek black ribbed short sleeve + bare forearm (starts inside sleeve!)
      const farArmIK = Skel.solveLimbTarget(20, shY, resolved.farHand, 27, 26, -1);
      drawBareArmBelowSleeve(ctx, 20, shY, farArmIK, 7.0, 6.1, 5.4, skinFar, '#d5b098', INK);
      drawHand(ctx, farArmIK.endX, farArmIK.endY, 7.3, skinFar, INK);
      drawShortSleeve(ctx, 20, shY, farArmIK, topFar, '#36363e', true, { lenRatio: 0.74, maxLen: 22.0 });

      // Black ribbed V-neck short-sleeve top + delicate silver pendant necklace
      ctx.save();
      ctx.translate(0, -103);
      ctx.scale(breath.chestScaleX, breath.chestScaleY);
      ctx.translate(0, 103);

      const traceGrandmaTop = function () {
        traceGarmentTorso(ctx, {
          topY: -204, botY: -98, neckHalfW: 12.0, shHalfW: 25.5, shDrop: 10.5,
          midHalfW: 24.0, hemHalfW: 25.0, hemArc: 3.0
        });
      };

      fillClipStroke(ctx, traceGrandmaTop, topMain, function () {
        ctx.fillStyle = topShade;
        ctx.fillRect(-30, -206, 13, 114);
        // Subtle vertical knit rib texture lines across the black top
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
        ctx.lineWidth = 1.25;
        for (let rx = -18; rx <= 20; rx += 5.5) {
          ctx.beginPath();
          ctx.moveTo(rx, -200);
          ctx.lineTo(rx, -98);
          ctx.stroke();
        }
        // Graceful V-neck cutout showing collarbone
        ctx.fillStyle = skinNear;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-7.5, -205);
        ctx.lineTo(13.5, -205);
        ctx.lineTo(3.8, -171);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }, 2.15, INK);

      // Delicate thin silver chain necklace + tiny sparkling silver pendant (photo-3!)
      ctx.strokeStyle = '#d8dee6';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-4.8, -204);
      ctx.quadraticCurveTo(3.8, -178, 11.4, -204);
      ctx.stroke();
      ctx.fillStyle = '#f2f6fb';
      ctx.strokeStyle = '#7e8794';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(3.8, -182.5, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore(); // torso breathing

      // Near arm (-19) — zero exposed shoulder skin & crisp top outline!
      const nearArmIK = Skel.solveLimbTarget(-19, shY, resolved.nearHand, 27, 26, -1);
      drawBareArmBelowSleeve(ctx, -19, shY, nearArmIK, 7.0, 6.1, 5.4, skinNear, '#e4bda4', INK);
      drawShortSleeve(ctx, -19, shY, nearArmIK, topMain, '#36363e', false, { lenRatio: 0.74, maxLen: 22.0 });
      drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 7.3, skinNear, INK);

      // Head
      ctx.save();
      ctx.translate(0, -210 + breath.headBob);
      ctx.rotate(resolved.headAngle);
      ctx.translate(0, 210);

      // Neck
      P.fillStrokeRounded(ctx, -6.8, -221, 13.6, 21, 4.5, skinNear, INK, 1.85);
      ctx.fillStyle = skinShade;
      ctx.fillRect(-5.8, -220, 11.6, 4.5);

      // Classic neatly gathered silver-gray low elder bun (低发髻) behind head!
      ctx.fillStyle = hairDeep;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(-25.5, -242, 11.5, 11.0, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = hairSheen;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(-26.5, -243, 6.2, Math.PI * 0.9, Math.PI * 1.8);
      ctx.stroke();
      // Elegant jade-pearl hair clasp at bun base
      ctx.fillStyle = '#c8e6dc';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(-18.8, -245, 3.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Warm kind elder oval face
      ctx.fillStyle = skinNear;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.15;
      ctx.beginPath();
      ctx.ellipse(4.5, -244, 22.8, 25.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Near ear + small classic pearl stud earring
      ctx.fillStyle = skinNear;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(-18.2, -243, 4.3, 6.2, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fffaf0';
      ctx.strokeStyle = '#9aa0aa';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(-18.0, -237.8, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Graceful silver-salt-and-pepper swept-back hair with crown volume & silver streaks
      fillClipStroke(ctx, function () {
        ctx.moveTo(-20.0, -246);
        ctx.bezierCurveTo(-26, -267, -10, -280, 6.5, -278);
        ctx.bezierCurveTo(22.5, -277, 29.5, -264, 25.5, -248);
        ctx.quadraticCurveTo(21, -262, 6, -267);
        ctx.quadraticCurveTo(-11, -267, -17.5, -246);
        ctx.closePath();
      }, hairMain, function () {
        ctx.strokeStyle = hairSheen;
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-14, -268);
        ctx.quadraticCurveTo(3, -275, 18, -267);
        ctx.moveTo(-18, -256);
        ctx.quadraticCurveTo(-10, -264, 2, -266);
        ctx.stroke();
      }, 2.0, INK);

      // Soft silvery framing strands at temple & forehead edge
      ctx.strokeStyle = hairDeep;
      ctx.lineWidth = 1.65;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-16.5, -252);
      ctx.quadraticCurveTo(-21.5, -238, -16.5, -224);
      ctx.moveTo(22.0, -253);
      ctx.quadraticCurveTo(26.0, -243, 23.0, -234);
      ctx.stroke();

      // Warm elder crow's-feet & gentle cheek smile lines
      drawElderSmileLines(ctx, {
        leftEyeX: -1.4,
        rightEyeX: 15.6,
        eyeY: -244.6,
        mouthX: 7.8,
        mouthY: -232.0
      });

      const eyesClosed = blink || (rig.pose === 'happy' && !speech.talking);
      Rig2D.drawStorybookFace(ctx, {
        brows: {
          color: '#727680', lw: 1.65,
          curves: [[-6.8, -252.5, -1.8, -255.2, 3.2, -253.0], [10.6, -253.0, 15.6, -255.2, 20.0, -252.2]]
        },
        blush: { color: 'rgba(238, 156, 150, 0.28)', ovals: [[-4.6, -235.5, 4.4, 2.5], [19.4, -235.5, 4.3, 2.5]] },
        eyes: {
          color: '#22181c', closed: eyesClosed, closedY: -244.4, closedR: 3.9, closedLw: 2.1,
          centers: [[-1.4, -244.6, -0.02], [15.6, -244.6, 0.02]],
          rx: 3.1, ry: 2.25, catchlightR: 1.0, catchOffsetX: 0.85, catchOffsetY: -0.8
        },
        nose: { color: '#cb907a', lw: 1.4, x: 7.8, y: -238.5, r: 1.85 },
        mouth: {
          x: 7.8, y: -232.0,
          style: rig.pose === 'happy' ? 'happy' : 'smile',
          open: speech.mouthOpen,
          phase: speech.phase,
          color: '#bf6565',
          opts: GENTLE_MOUTH_OPTS
        }
      });

      ctx.restore(); // head
      ctx.restore(); // upper body
      ctx.restore(); // root
    });
  }

  /**
   * 4. Chinese Maternal Grandpa (姥爷 / waigong) — faithfully modeled after photo-2.jpg!
   * Short neat dark-black hair (slightly receding/swept at front), super warm beaming smile
   * with happy eye crinkles, NO glasses, deep navy-blue short-sleeve crew-neck summer T-shirt (#232c45)
   * with subtle silver-gray graphic motif on chest + black casual/athletic trousers (#21242b).
   */
  function drawMaternalGrandpa(ctx, x, y, faceDir, pose, t, opts) {
    withOptionalSkinMagic(ctx, x, y, t, opts, 'waigong', function (o) {
      const INK = window.LydiaGame.Constants.INK;
      const P = window.LydiaGame.Art.Primitives;
      const Rig2D = window.LydiaGame.Art.Rig2D;
      const Skel = window.LydiaGame.Skeleton;
      const dir = faceDir == null ? -1 : (faceDir >= 0 ? 1 : -1);

      const rig = resolveAdultNpcRig(t, pose, o, {
        charId: 'waigong',
        breathSeed: 1.6,
        talkSeed: 2.8,
        blinkPeriod: 4.5,
        shYBase: -192
      });
      const speech = rig.speech;
      const breath = rig.breath;
      const blink = rig.blink;
      const shY = rig.shY;
      const resolved = rig.resolved;

      ctx.save();
      P.drawShadowEllipse(ctx, x, y + 6, 39, 10, 0.24);
      ctx.translate(x, y);
      ctx.scale(dir, 1);

      const skinNear = '#efc3a0';
      const skinFar = '#dda986';
      const skinShade = '#ce9a78';
      const hairSilver = '#7d838e';
      const hairDeep = '#5d636e';
      const hairSheen = '#c8ced8';
      const navyMain = '#232c45';
      const navyFar = '#1a2236';
      const navyShade = '#192035';
      const pantNear = '#21242b';
      const pantFar = '#171a20';

      // Black casual/athletic summer trousers with subtle silver sport emblem + dark casual sneakers
      drawAdultIKLegs(ctx, -106 + resolved.pelvisDrop, resolved.farFoot, resolved.nearFoot, {
        legLen: 47.4, r0: 9.8, r1: 8.6, r2: 7.3,
        shoeW: 28.0, shoeH: 13.8,
        farHipX: 11, nearHipX: -10,
        farFill: pantFar, farShade: '#101217',
        nearFill: pantNear, nearShade: '#171a20',
        shoeFar: '#272b33', shoeNear: '#333844',
        soleFar: '#dedce0', soleNear: '#f4f3f6',
        drawThighMark: function (c, tx, ty) {
          c.strokeStyle = '#9ea6b5';
          c.lineWidth = 1.6;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(tx - 3.5, ty + 1.5);
          c.quadraticCurveTo(tx + 1.5, ty - 2.5, tx + 6.5, ty + 1.2);
          c.stroke();
        }
      });

      // Upper body
      ctx.save();
      ctx.translate(0, -106 + resolved.upperOffsetY);
      ctx.rotate(resolved.torsoTilt);
      ctx.translate(0, 106);

      // Far arm (+21) — deep navy short sleeve + warm tanned bare forearm (starts inside sleeve!)
      const farArmIK = Skel.solveLimbTarget(21, shY, resolved.farHand, 29, 28, -1);
      drawBareArmBelowSleeve(ctx, 21, shY, farArmIK, 7.8, 6.8, 5.9, skinFar, '#ca9876', INK);
      drawHand(ctx, farArmIK.endX, farArmIK.endY, 8.0, skinFar, INK);
      drawShortSleeve(ctx, 21, shY, farArmIK, navyFar, '#323e5e', true);

      // Deep navy-blue short-sleeve crew-neck summer T-shirt with silver-gray chest emblem (photo-2!)
      ctx.save();
      ctx.translate(0, -106);
      ctx.scale(breath.chestScaleX, breath.chestScaleY);
      ctx.translate(0, 106);

      const traceWaigongTee = function () {
        traceGarmentTorso(ctx, {
          topY: -210, botY: -100, neckHalfW: 13.0, shHalfW: 28.5, shDrop: 11.0,
          midHalfW: 27.6, hemHalfW: 26.8, hemArc: 3.0
        });
      };

      fillClipStroke(ctx, traceWaigongTee, navyMain, function () {
        ctx.fillStyle = navyShade;
        ctx.fillRect(-33, -212, 15, 120);
        // Subtle silver-gray stylized leaping wolf / dynamic wing graphic motif across chest!
        ctx.strokeStyle = '#9aa6bc';
        ctx.fillStyle = 'rgba(154, 166, 188, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-10, -172);
        ctx.quadraticCurveTo(2, -180, 17, -175);
        ctx.lineTo(12, -169);
        ctx.quadraticCurveTo(3, -171, -4, -164);
        ctx.lineTo(9, -162);
        ctx.quadraticCurveTo(0, -158, -11, -163);
        ctx.closePath();
        ctx.fill();
        // Tiny clean geometric accent underline beneath emblem
        ctx.beginPath();
        ctx.moveTo(-8, -155);
        ctx.lineTo(14, -155);
        ctx.stroke();
      }, 2.15, INK);

      // Ribbed navy crew-neck collar
      ctx.fillStyle = '#1b2338';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.ellipse(3.5, -208.5, 13.2, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = skinShade;
      ctx.beginPath();
      ctx.ellipse(3.5, -209.2, 9.2, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore(); // torso breathing

      // Near arm (-20) — zero exposed shoulder skin & crisp top outline!
      const nearArmIK = Skel.solveLimbTarget(-20, shY, resolved.nearHand, 29, 28, -1);
      drawBareArmBelowSleeve(ctx, -20, shY, nearArmIK, 7.8, 6.8, 5.9, skinNear, '#d8a683', INK);
      drawShortSleeve(ctx, -20, shY, nearArmIK, navyMain, '#323e5e', false);
      drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 8.0, skinNear, INK);

      // Head
      ctx.save();
      ctx.translate(0, -216 + breath.headBob);
      ctx.rotate(resolved.headAngle);
      ctx.translate(0, 216);

      // Neck
      P.fillStrokeRounded(ctx, -8.5, -227, 17, 20, 4.8, skinNear, INK, 1.85);
      ctx.fillStyle = skinShade;
      ctx.fillRect(-7.5, -226, 15, 5);

      // Warm cheerful elder oval face (NO glasses!)
      ctx.fillStyle = skinNear;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(4.5, -250, 24.4, 26.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Near ear
      ctx.fillStyle = skinNear;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.ellipse(-20.0, -249, 4.9, 7.4, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Short neat salt-and-pepper / silver-gray elder hair (receding high forehead & silver temples)
      fillClipStroke(ctx, function () {
        ctx.moveTo(-20.4, -253);
        ctx.bezierCurveTo(-24, -275, -10, -287, 6, -286);
        ctx.bezierCurveTo(20, -285, 28, -275, 26.5, -264);
        // Slightly receding high front hairline
        ctx.quadraticCurveTo(18, -276, 5, -275);
        ctx.quadraticCurveTo(-5, -278, -12, -267);
        ctx.quadraticCurveTo(-16, -262, -17.5, -252);
        ctx.closePath();
      }, hairSilver, function () {
        ctx.fillStyle = hairDeep;
        ctx.fillRect(-25, -287, 54, 9);
        ctx.strokeStyle = hairSheen;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-12, -279);
        ctx.quadraticCurveTo(4, -284, 17, -277);
        ctx.moveTo(-18, -263);
        ctx.quadraticCurveTo(-14, -267, -10, -265);
        ctx.stroke();
      }, 2.0, INK);

      // Warm elder crow's-feet laugh crinkles, cheek smile folds & forehead line!
      drawElderSmileLines(ctx, {
        leftEyeX: -1.6,
        rightEyeX: 15.8,
        eyeY: -250.4,
        mouthX: 7.8,
        mouthY: -237.2,
        foreheadLine: true
      });

      const eyesClosed = blink || (rig.pose === 'happy' && !speech.talking);
      Rig2D.drawStorybookFace(ctx, {
        brows: {
          color: '#737882', lw: 2.1,
          curves: [[-7.6, -258.5, -1.8, -261.2, 3.6, -258.6], [10.4, -258.6, 15.8, -261.2, 21.0, -258.2]]
        },
        blush: { color: 'rgba(232, 140, 118, 0.28)', ovals: [[-5.4, -241.5, 4.6, 2.5], [20.4, -241.5, 4.5, 2.5]] },
        eyes: {
          color: '#221818', closed: eyesClosed, closedY: -250.2, closedR: 4.1, closedLw: 2.2,
          centers: [[-1.6, -250.4, 0], [15.8, -250.4, 0]],
          rx: 3.1, ry: 2.2, catchlightR: 1.0, catchOffsetX: 0.85, catchOffsetY: -0.75
        },
        nose: { color: '#be8666', lw: 1.55, x: 7.8, y: -243.6, r: 2.3 }
      });

      // Signature beaming warm open-tooth smile at rest + smooth lip-sync when talking (photo-2!)
      if (speech.mouthOpen <= 0.05) {
        ctx.save();
        ctx.fillStyle = '#fffdf8';
        ctx.strokeStyle = '#9a5349';
        ctx.lineWidth = 1.65;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        const mw = rig.pose === 'happy' ? 9.0 : 8.2;
        const mh = rig.pose === 'happy' ? 4.8 : 4.0;
        ctx.moveTo(7.8 - mw, -237.2);
        ctx.quadraticCurveTo(7.8, -236.2, 7.8 + mw, -237.2);
        ctx.quadraticCurveTo(7.8, -237.2 + mh * 1.9, 7.8 - mw, -237.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        Rig2D.drawExpressiveMouth(ctx, 7.8, -237.2, rig.pose === 'happy' ? 'happy' : 'smile', speech.mouthOpen, '#9a5349', Object.assign({}, GENTLE_MOUTH_OPTS, { phase: speech.phase }));
      }

      ctx.restore(); // head
      ctx.restore(); // upper body
      ctx.restore(); // root
    });
  }

  /**
   * 5. Chinese Maternal Grandma (姥姥 / waipo) — modeled after photo-1.jpg with warm elderly charm!
   * Soft silver-frosted wavy bob hair with gentle wispy forehead bangs, warm round cheeks
   * & elder smile crinkles, relaxed soft blush-oatmeal short-sleeve summer T-shirt (#e3d7d1)
   * + comfortable summer pants.
   */
  function drawMaternalGrandma(ctx, x, y, faceDir, pose, t, opts) {
    withOptionalSkinMagic(ctx, x, y, t, opts, 'waipo', function (o) {
      const INK = window.LydiaGame.Constants.INK;
      const P = window.LydiaGame.Art.Primitives;
      const Rig2D = window.LydiaGame.Art.Rig2D;
      const Skel = window.LydiaGame.Skeleton;
      const dir = faceDir == null ? -1 : (faceDir >= 0 ? 1 : -1);

      const rig = resolveAdultNpcRig(t, pose, o, {
        charId: 'waipo',
        breathSeed: 2.6,
        talkSeed: 3.3,
        blinkPeriod: 3.8,
        shYBase: -184
      });
      const speech = rig.speech;
      const breath = rig.breath;
      const blink = rig.blink;
      const shY = rig.shY;
      const resolved = rig.resolved;

      ctx.save();
      P.drawShadowEllipse(ctx, x, y + 6, 38, 9.5, 0.23);
      ctx.translate(x, y);
      ctx.scale(dir * 0.96, 0.96);

      const skinNear = '#f7d8c0';
      const skinFar = '#e5c1a6';
      const skinShade = '#d8b296';
      const hairSilver = '#7a7b84';
      const hairDeep = '#5b5d66';
      const hairSheen = '#c8ced8';
      const teeMain = '#e3d7d1';
      const teeFar = '#cfc1ba';
      const teeShade = '#d1c2bb';
      const teeStitch = '#bfb0a8';
      const pantNear = '#646266';
      const pantFar = '#525054';

      // Comfortable summer trousers + soft casual flats
      drawAdultIKLegs(ctx, -102 + resolved.pelvisDrop, resolved.farFoot, resolved.nearFoot, {
        legLen: 45.5, r0: 9.0, r1: 8.0, r2: 7.0,
        shoeW: 25.5, shoeH: 13.0,
        farFill: pantFar, farShade: '#424044',
        nearFill: pantNear, nearShade: '#525054',
        shoeFar: '#7d6864', shoeNear: '#947c77',
        soleFar: '#f2ece6', soleNear: '#fffdf8'
      });

      // Upper body
      ctx.save();
      ctx.translate(0, -102 + resolved.upperOffsetY);
      ctx.rotate(resolved.torsoTilt);
      ctx.translate(0, 102);

      // Fluffy silver-frosted wavy shoulder-length back hair curtain (behind shoulders/torso!)
      ctx.fillStyle = hairDeep;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.15;
      ctx.beginPath();
      ctx.moveTo(-25, -258);
      ctx.bezierCurveTo(-40, -242, -41, -214, -33, -196);
      ctx.quadraticCurveTo(-24, -184, -12, -189);
      ctx.quadraticCurveTo(3, -184, 18, -190);
      ctx.quadraticCurveTo(31, -188, 34, -206);
      ctx.bezierCurveTo(37, -224, 34, -248, 22, -262);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Far arm (+21) — relaxed oversized blush-oatmeal short sleeve + bare forearm (starts inside sleeve!)
      const farArmIK = Skel.solveLimbTarget(21, shY, resolved.farHand, 27, 26, -1);
      drawBareArmBelowSleeve(ctx, 21, shY, farArmIK, 7.2, 6.3, 5.5, skinFar, '#d2ad92', INK);
      drawHand(ctx, farArmIK.endX, farArmIK.endY, 7.4, skinFar, INK);
      drawShortSleeve(ctx, 21, shY, farArmIK, teeFar, teeStitch, true, { lenRatio: 0.78, maxLen: 24.5, halfW: 10.6, endW: 11.6 });

      // Relaxed soft blush-oatmeal / warm pale beige short-sleeve summer T-shirt (#e3d7d1, photo-1!)
      ctx.save();
      ctx.translate(0, -102);
      ctx.scale(breath.chestScaleX, breath.chestScaleY);
      ctx.translate(0, 102);

      const traceWaipoTee = function () {
        traceGarmentTorso(ctx, {
          topY: -203, botY: -94, neckHalfW: 13.0, shHalfW: 28.5, shDrop: 11.5,
          midHalfW: 29.2, hemHalfW: 28.8, hemArc: 3.6
        });
      };

      fillClipStroke(ctx, traceWaipoTee, teeMain, function () {
        ctx.fillStyle = teeShade;
        ctx.fillRect(-34, -206, 15, 118);
        // Subtle horizontal yoke seam line & soft relaxed folds matching photo-1!
        ctx.strokeStyle = 'rgba(150, 134, 128, 0.45)';
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.moveTo(-28, -172);
        ctx.quadraticCurveTo(2, -169, 28, -173);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(150, 134, 128, 0.28)';
        ctx.beginPath();
        ctx.moveTo(-6, -152); ctx.quadraticCurveTo(3, -148, 18, -155);
        ctx.moveTo(-10, -126); ctx.quadraticCurveTo(4, -122, 19, -128);
        ctx.stroke();
      }, 2.15, INK);

      // Soft ribbed crew-neck collar in blush-oatmeal
      ctx.fillStyle = teeShade;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.ellipse(3.5, -201.5, 13.5, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = skinNear;
      ctx.beginPath();
      ctx.ellipse(3.5, -202.2, 9.6, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore(); // torso breathing

      // Near arm (-20) — zero exposed shoulder skin & crisp top outline!
      const nearArmIK = Skel.solveLimbTarget(-20, shY, resolved.nearHand, 27, 26, -1);
      drawBareArmBelowSleeve(ctx, -20, shY, nearArmIK, 7.2, 6.3, 5.5, skinNear, '#dfb89d', INK);
      drawShortSleeve(ctx, -20, shY, nearArmIK, teeMain, teeStitch, false, { lenRatio: 0.78, maxLen: 24.5, halfW: 10.6, endW: 11.6 });
      drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 7.4, skinNear, INK);

      // Head
      ctx.save();
      ctx.translate(0, -208 + breath.headBob);
      ctx.rotate(resolved.headAngle);
      ctx.translate(0, 208);

      // Neck
      P.fillStrokeRounded(ctx, -7.4, -219, 14.8, 20, 4.5, skinNear, INK, 1.85);
      ctx.fillStyle = skinShade;
      ctx.fillRect(-6.4, -218, 12.8, 4.5);

      // Warm round smiling elder Waipo face (photo-1!)
      ctx.fillStyle = skinNear;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.15;
      ctx.beginPath();
      ctx.ellipse(4.5, -242, 24.2, 25.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Fluffy wavy silver-frosted salt-and-pepper crown + soft wispy side-parted forehead bangs & wavy curls!
      fillClipStroke(ctx, function () {
        ctx.moveTo(-26, -214);
        ctx.bezierCurveTo(-36, -228, -36, -254, -26, -268);
        ctx.bezierCurveTo(-16, -280, 4, -283, 18, -276);
        ctx.bezierCurveTo(30, -270, 34, -254, 30, -236);
        ctx.quadraticCurveTo(26, -252, 20, -258);
        // Soft wispy parted bangs across forehead
        ctx.quadraticCurveTo(14, -264, 8, -257);
        ctx.quadraticCurveTo(2, -267, -5, -257);
        ctx.quadraticCurveTo(-13, -254, -18, -242);
        ctx.quadraticCurveTo(-22, -228, -26, -214);
        ctx.closePath();
      }, hairSilver, function () {
        ctx.strokeStyle = hairSheen;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-20, -265);
        ctx.quadraticCurveTo(-2, -276, 16, -267);
        ctx.moveTo(-29, -245);
        ctx.quadraticCurveTo(-24, -256, -16, -250);
        ctx.moveTo(-28, -230);
        ctx.quadraticCurveTo(-25, -236, -20, -232);
        ctx.stroke();
      }, 2.0, INK);

      // Warm elder crow's-feet & gentle cheek smile lines
      drawElderSmileLines(ctx, {
        leftEyeX: -1.5,
        rightEyeX: 15.8,
        eyeY: -242.6,
        mouthX: 7.8,
        mouthY: -230.0
      });

      const eyesClosed = blink || (rig.pose === 'happy' && !speech.talking);
      Rig2D.drawStorybookFace(ctx, {
        brows: {
          color: '#72757f', lw: 1.7,
          curves: [[-7.0, -250.2, -1.8, -252.6, 3.2, -250.4], [10.6, -250.4, 15.6, -252.6, 20.2, -249.8]]
        },
        blush: { color: 'rgba(238, 152, 142, 0.34)', ovals: [[-5.0, -233.5, 4.8, 2.8], [19.8, -233.5, 4.6, 2.8]] },
        eyes: {
          color: '#22181a', closed: eyesClosed, closedY: -242.4, closedR: 4.0, closedLw: 2.15,
          centers: [[-1.5, -242.6, -0.02], [15.8, -242.6, 0.02]],
          rx: 3.1, ry: 2.35, catchlightR: 1.0, catchOffsetX: 0.85, catchOffsetY: -0.8
        },
        nose: { color: '#c88d76', lw: 1.45, x: 7.8, y: -236.6, r: 2.0 },
        mouth: {
          x: 7.8, y: -230.0,
          style: rig.pose === 'happy' ? 'happy' : 'smile',
          open: speech.mouthOpen,
          phase: speech.phase,
          color: '#b85c56',
          opts: GENTLE_MOUTH_OPTS
        }
      });

      ctx.restore(); // head
      ctx.restore(); // upper body
      ctx.restore(); // root
    });
  }

  window.LydiaGame.Art.Level9Characters = {
    drawTrainConductor: drawTrainConductor,
    drawGrandpa: drawGrandpa,
    drawGrandma: drawGrandma,
    drawMaternalGrandpa: drawMaternalGrandpa,
    drawMaternalGrandma: drawMaternalGrandma
  };
})();
