(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Art = window.LydiaGame.Art || {};

  function drawHand(ctx, x, y, r, fill, ink) {
    ctx.fillStyle = fill;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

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

  function drawFillStrokeThenClip(ctx, traceFn, fill, stroke, lw, innerFn) {
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    traceFn();
    ctx.fill();
    ctx.stroke();
    ctx.save();
    traceFn();
    ctx.clip();
    innerFn();
    ctx.restore();
  }

  // Organic illustrated storybook garment torso silhouette (replaces boxy rounded rectangles!).
  // Renders sloping shoulders, gentle chest/waist drape, optional ribbed-hem blousing, and softly curved hem.
  function traceGarmentTorso(ctx, g) {
    const topY = g.topY;
    const botY = g.botY;
    const neckHalfW = g.neckHalfW != null ? g.neckHalfW : 12;
    const shHalfW = g.shHalfW;
    const shDrop = g.shDrop != null ? g.shDrop : 11;
    const midHalfW = g.midHalfW != null ? g.midHalfW : shHalfW * 0.94;
    const hemHalfW = g.hemHalfW != null ? g.hemHalfW : shHalfW * 0.90;
    const ribY = g.ribH ? botY - g.ribH : null;
    const blouseOut = g.blouseOut != null ? g.blouseOut : 2.6;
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

    if (ribY != null) {
      ctx.bezierCurveTo(shHalfW + 1.0, midY - 6, midHalfW + blouseOut, ribY - 13, midHalfW + blouseOut * 0.5, ribY);
      ctx.quadraticCurveTo(hemHalfW + 1.2, ribY + (botY - ribY) * 0.55, hemHalfW, botY - 2.2);
    } else {
      ctx.bezierCurveTo(shHalfW + 0.5, midY - 4, midHalfW, midY + 11, hemHalfW, botY - 3.0);
    }

    ctx.quadraticCurveTo(hemHalfW * 0.55, botY + hemArc, 0, botY + hemArc);
    ctx.quadraticCurveTo(-hemHalfW * 0.55, botY + hemArc, -hemHalfW, botY - 2.2);

    if (ribY != null) {
      ctx.quadraticCurveTo(-hemHalfW - 1.2, ribY + (botY - ribY) * 0.55, -(midHalfW + blouseOut * 0.5), ribY);
      ctx.bezierCurveTo(-(midHalfW + blouseOut), ribY - 13, -(shHalfW + 1.0), midY - 6, -shHalfW, topY + shDrop + 5);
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

  function drawTeacherLanyard(ctx, strapColor, badgeStripeColor, topLeftX, topRightX, badgeX, badgeW, badgeH, strapLw) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.strokeStyle = strapColor;
    ctx.lineWidth = strapLw;
    ctx.beginPath();
    ctx.moveTo(topLeftX, topLeftX === -10 && strapColor === '#e06d53' ? -204 : -198);
    ctx.lineTo(-3, -162);
    ctx.lineTo(topRightX, topLeftX === -10 && strapColor === '#e06d53' ? -204 : -198);
    ctx.stroke();
    P.fillStrokeRounded(ctx, badgeX, -164, badgeW, badgeH, 3, '#fffdf8', INK, 1.5);
    ctx.fillStyle = badgeStripeColor;
    ctx.fillRect(badgeX + 3.5, -158, badgeW - 7, 5.5);
  }

  function getActiveSkinEgg(state) {
    const plot = state && state.plot;
    return (plot && (plot.skinEgg || plot.rapunzelEgg)) || null;
  }

  function getCharMagicEffect(state, charId) {
    const egg = getActiveSkinEgg(state);
    if (!egg || egg.charId !== charId || (egg.wrapProgress || 0) <= 0.12) return null;
    return egg.kind || 'rapunzel';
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
      const frozen = Skel.applyFrozenPose(
        poseKey,
        targetPose,
        resolveOpts && resolveOpts.t,
        c.boundPreset || 'adult',
        Boolean(c.talking)
      );
      finalKey = frozen.poseKey;
      finalPose = frozen.targetPose;
    } else if (isScanned && Skel && typeof Skel.applyScannedPose === 'function') {
      const scanned = Skel.applyScannedPose(
        poseKey,
        targetPose,
        resolveOpts && resolveOpts.t,
        c.boundPreset || 'adult',
        Boolean(c.talking)
      );
      finalKey = scanned.poseKey;
      finalPose = scanned.targetPose;
    } else if (isTied && Skel && typeof Skel.applyBoundPose === 'function') {
      const bound = Skel.applyBoundPose(
        poseKey,
        targetPose,
        resolveOpts && resolveOpts.t,
        c.boundPreset || 'adult',
        Boolean(c.talking)
      );
      finalKey = bound.poseKey;
      finalPose = bound.targetPose;
    }
    return Skel.resolvePose(o.state, id, finalKey, finalPose, resolveOpts);
  }

  const RIG_PRESETS = {
    adult: {
      walkPreset: 'adult',
      boundPreset: 'adult',
      shYBase: -188,
      footRestFar: { x: 6, y: -10, footAngle: 0 },
      footRestNear: { x: -6, y: -10, footAngle: 0 },
      farRest: { x: 28, y: -136 },
      nearRest: { x: -24, y: -136 },
      farWave: { x: 60, y: -232 },
      farTalk: { x: 52, y: -164 },
      nearTalk: { x: 4, y: -158 },
      farWalkX: 20,
      nearWalkX: -20,
      upperBreathScale: 1.0,
      walkDur: 0.22
    },
    child: {
      walkPreset: 'child',
      boundPreset: 'child',
      shYBase: -114,
      footRestFar: { x: 8, y: -10, footAngle: 0 },
      footRestNear: { x: -8, y: -10, footAngle: 0 },
      farRest: { x: 20, y: -79 },
      nearRest: { x: -16, y: -79 },
      farWave: { x: 42, y: -144 },
      farTalk: { x: 36, y: -108 },
      nearTalk: { x: 4, y: -96 },
      farWalkX: 15,
      nearWalkX: -14,
      walkHandY: -78,
      upperBreathScale: 0.78,
      walkDur: 0.20
    }
  };

  /**
   * Single unified humanoid rig resolver shared by every NPC (adults & children).
   * All characters live in canonical 3/4 side-view space (+x = forward, mirrored at the
   * root via ctx.scale(faceDir >= 0 ? 1 : -1, 1)) with farHand behind torso, nearHand in
   * front, elbow bendDir = -1, and walking kinematics delegated to Skeleton.computeWalkGait.
   */
  function resolveHumanoidRig(t, pose, opts, cfg) {
    const Skel = window.LydiaGame.Skeleton;
    const o = opts || {};
    const preset = RIG_PRESETS[cfg.preset] || RIG_PRESETS.adult;
    const charId = o.charId || cfg.charId;
    const walking = Boolean(o.walking);
    const walkPhase = o.walkPhase || 0;
    const speech = o.speech || (o.state ? Skel.getSpeakerSpeech(o.state, charId) : { talking: false, mouthOpen: 0, energy: 0, phase: 0 });
    const breath = Skel.getBreathing(t, cfg.breathSeed);
    const talk = Skel.getTalkingMotion(speech, t, cfg.talkSeed);
    const magicEffect = walking ? null : getCharMagicEffect(o.state, charId);
    const isSleepMagic = magicEffect === 'aurora';
    const blink = isSleepMagic || (cfg.blinkPeriod ? (t % cfg.blinkPeriod) > (cfg.blinkPeriod - 0.14) : false);

    const footRestFar = cfg.footRestFar || preset.footRestFar;
    const footRestNear = cfg.footRestNear || preset.footRestNear;
    const shYBase = cfg.shYBase != null ? cfg.shYBase : preset.shYBase;
    const shY = shYBase + breath.shoulderLift * 0.6;
    const farRest = cfg.farRest || preset.farRest;
    const nearRest = cfg.nearRest || preset.nearRest;
    const farWave = cfg.farWave || preset.farWave;
    const farTalk = cfg.farTalk || preset.farTalk;
    const nearTalk = cfg.nearTalk || preset.nearTalk;
    const waveOnHappy = cfg.waveOnHappy !== false;
    const waveFreq = cfg.waveFreq || 6;

    const gait = walking
      ? Skel.computeWalkGait(walkPhase, {
          preset: preset.walkPreset,
          forwardDir: 1,
          farHandCenterX: cfg.farWalkX != null ? cfg.farWalkX : preset.farWalkX,
          nearHandCenterX: cfg.nearWalkX != null ? cfg.nearWalkX : preset.nearWalkX,
          farHandY: cfg.walkHandY != null ? cfg.walkHandY : (preset.walkHandY != null ? preset.walkHandY : farRest.y + 2),
          nearHandY: cfg.walkHandY != null ? cfg.walkHandY : (preset.walkHandY != null ? preset.walkHandY : nearRest.y + 2),
          farSwingAmp: cfg.farSwingAmp,
          nearSwingAmp: cfg.nearSwingAmp
        })
      : null;

    const isSeated = !gait && pose === 'sit';
    const targetPelvisDrop = gait ? gait.pelvisDrop : (isSeated ? 42 : 0);
    const targetFarFoot = gait
      ? gait.farFoot
      : isSeated
      ? { x: 42, y: -12, footAngle: 0.04 }
      : { x: footRestFar.x, y: footRestFar.y, footAngle: footRestFar.footAngle || 0 };
    const targetNearFoot = gait
      ? gait.nearFoot
      : isSeated
      ? { x: 30, y: -10, footAngle: 0 }
      : { x: footRestNear.x, y: footRestNear.y, footAngle: footRestNear.footAngle || 0 };

    let farHandTarget;
    let nearHandTarget;
    if (gait) {
      farHandTarget = gait.farHand;
      nearHandTarget = gait.nearHand;
    } else if (isSleepMagic) {
      const snoreBreath = Math.sin(t * 3.1);
      farHandTarget = { x: farRest.x - 4, y: farRest.y + 10 + snoreBreath * 2, bendDir: -1 };
      nearHandTarget = { x: nearRest.x + 4, y: nearRest.y + 10 - snoreBreath * 2, bendDir: -1 };
    } else if (isSeated) {
      farHandTarget = { x: 46, y: -154 + Math.sin(t * 6.5) * 4, bendDir: -1 };
      nearHandTarget = { x: 34, y: -148 + Math.cos(t * 6.5) * 3, bendDir: -1 };
    } else if (typeof cfg.getIdleHands === 'function') {
      const idleHands = cfg.getIdleHands(breath, talk, speech);
      farHandTarget = idleHands.farHand;
      nearHandTarget = idleHands.nearHand;
    } else {
      farHandTarget = { x: farRest.x + breath.armDrift * 14, y: farRest.y, bendDir: -1 };
      if (pose === 'remind') {
        farHandTarget = { x: 58, y: farRest.y - 22 + Math.sin(t * 4) * 5, bendDir: -1 };
      } else if (pose === 'wave' || (waveOnHappy && pose === 'happy')) {
        farHandTarget = { x: farWave.x + Math.sin(t * waveFreq) * 8, y: farWave.y, bendDir: -1 };
      } else if (speech.talking) {
        farHandTarget = { x: farTalk.x, y: farTalk.y - talk.elbowFlex * 12 + talk.gestureWave * 0.8, bendDir: -1 };
      }

      nearHandTarget = { x: nearRest.x - breath.armDrift * 10, y: nearRest.y, bendDir: -1 };
      if (pose === 'happy' && cfg.nearHappy) {
        nearHandTarget = { x: cfg.nearHappy.x, y: cfg.nearHappy.y, bendDir: -1 };
      } else if (speech.talking) {
        nearHandTarget = { x: nearTalk.x + talk.elbowFlex * 8, y: nearTalk.y - talk.gestureWave * 0.55, bendDir: -1 };
      }
    }

    const leanFactor = cfg.talkLeanFactor != null ? cfg.talkLeanFactor : 0.8;
    const poseSpec = {
      pelvisDrop: targetPelvisDrop,
      upperOffsetY: breath.chestRise * preset.upperBreathScale + talk.torsoBounce * 0.65 + targetPelvisDrop,
      torsoTilt: isSleepMagic ? (0.055 + Math.sin(t * 3.1) * 0.025) : (talk.torsoLean * leanFactor + (gait ? gait.torsoTilt : 0)),
      headAngle: isSleepMagic ? (0.24 + Math.sin(t * 3.1) * 0.065) : (breath.headTilt + talk.headNod),
      farFoot: targetFarFoot,
      nearFoot: targetNearFoot,
      farHand: farHandTarget,
      nearHand: nearHandTarget
    };

    if (typeof cfg.extendPose === 'function') {
      cfg.extendPose(poseSpec, breath, talk, speech);
    }

    const posePrefix = walking ? 'walk' : (cfg.idlePosePrefix || pose || 'idle');
    const poseKey = posePrefix + (speech.talking ? '_talk' : '');
    const resolved = resolveCharacterPose(
      o,
      charId,
      poseKey,
      poseSpec,
      { t: t, duration: walking ? preset.walkDur : (speech.talking ? 0.34 : 0.4) },
      { walking: walking, forceTied: pose === 'tied', talking: speech.talking, boundPreset: cfg.boundPreset || preset.boundPreset }
    );

    return {
      walking: walking, walkPhase: walkPhase, speech: speech,
      breath: breath, talk: talk, blink: blink, shY: shY, resolved: resolved
    };
  }

  function resolveAdultRig(t, pose, opts, cfg) {
    return resolveHumanoidRig(t, pose, opts, Object.assign({ preset: 'adult' }, cfg));
  }

  function resolveWalkingAdultRig(t, pose, opts, cfg) {
    return resolveHumanoidRig(t, pose, opts, Object.assign({ preset: 'adult', waveOnHappy: true }, cfg));
  }

  function resolveChildRig(t, opts, cfg) {
    return resolveHumanoidRig(t, cfg.pose || 'idle', opts, Object.assign({ preset: 'child' }, cfg));
  }

  function drawAdultIKLegsWithFlats(ctx, hipY, farFoot, nearFoot, style) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const farHipX = style.farHipX != null ? style.farHipX : 6;
    const nearHipX = style.nearHipX != null ? style.nearHipX : -6;
    const legLen = style.legLen || 47.2;

    function drawOne(hipX, foot, fill, shade, shoeFill) {
      const straightStand = Math.abs(foot.x - hipX) <= 1.5 && Math.abs(foot.footAngle || 0) <= 0.02 && foot.y >= -10.5;
      const ik = straightStand
        ? { midX: (hipX + foot.x) * 0.5, midY: (hipY + foot.y) * 0.5, endX: foot.x, endY: foot.y }
        : Skel.solveTwoBoneIK(hipX, hipY, foot.x, foot.y, legLen, legLen, 1);
      Rig2D.drawJointedLimb(ctx, hipX, hipY, ik.midX, ik.midY, ik.endX, ik.endY, style.r0, style.r1, style.r2, fill, shade, INK, 2.1);
      ctx.save();
      ctx.translate(ik.endX, ik.endY - 2);
      ctx.rotate(foot.footAngle || 0);
      P.fillStrokeRounded(ctx, -9, 0, 24, 14, 7, shoeFill, INK, 2.0);
      if (style.dotColor) {
        ctx.fillStyle = style.dotColor;
        ctx.beginPath();
        ctx.arc(5, 7, 1.9, 0, Math.PI * 2);
        ctx.fill();
      } else if (style.bowColor) {
        ctx.fillStyle = style.bowColor;
        ctx.fillRect(4, 3, 5, 3);
      }
      ctx.restore();
    }

    drawOne(farHipX, farFoot, style.farFill, style.farShade, style.shoeFar);
    drawOne(nearHipX, nearFoot, style.nearFill, style.nearShade, style.shoeNear);
  }

  function drawAdultIKLegsWithSneakers(ctx, hipY, farFoot, nearFoot, style) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const legLen = style.legLen || 47.5;
    const r0 = style.r0 || 9.0;
    const r1 = style.r1 || 8.0;
    const r2 = style.r2 || 7.2;
    const shoeW = style.shoeW || 28;
    const shoeH = style.shoeH || 14;

    function drawOne(hipX, foot, fill, shade, cuffFill, shoeFill, soleFill, accentFill, laceCol, shineAlpha) {
      const straightStand = Math.abs(foot.x - hipX) <= 1.5 && Math.abs(foot.footAngle || 0) <= 0.02 && foot.y >= -10.5;
      const ik = straightStand
        ? { midX: (hipX + foot.x) * 0.5, midY: (hipY + foot.y) * 0.5, endX: foot.x, endY: foot.y }
        : Skel.solveTwoBoneIK(hipX, hipY, foot.x, foot.y, legLen, legLen, 1);
      Rig2D.drawJointedLimb(ctx, hipX, hipY, ik.midX, ik.midY, ik.endX, ik.endY, r0, r1, r2, fill, shade, INK, 2.1);
      if (shineAlpha > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, ' + shineAlpha + ')';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(hipX - 2, hipY + 12);
        ctx.lineTo(ik.midX - 1.5, ik.midY - 6);
        ctx.stroke();
        ctx.restore();
      }
      const ang = Math.atan2(ik.endY - ik.midY, ik.endX - ik.midX);
      ctx.save();
      ctx.translate(ik.endX, ik.endY - 3);
      ctx.rotate(ang - Math.PI / 2);
      P.fillStrokeRounded(ctx, -r2 - 0.8, -3.2, (r2 + 0.8) * 2, 6.4, 2.8, cuffFill, INK, 1.5);
      ctx.restore();

      ctx.save();
      ctx.translate(ik.endX, ik.endY - 2);
      ctx.rotate(foot.footAngle || 0);
      P.fillStrokeRounded(ctx, -10.5, -2, shoeW, shoeH, 6.5, shoeFill, INK, 2.0);
      ctx.fillStyle = soleFill;
      ctx.fillRect(-9.5, shoeH - 6, shoeW - 2, 4);
      if (style.toeTipCol) {
        ctx.fillStyle = style.toeTipCol;
        ctx.beginPath();
        ctx.ellipse(shoeW - 14.5, shoeH - 4.2, 4.2, 2.4, -0.15, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = accentFill;
      ctx.beginPath();
      ctx.ellipse(2, shoeH - 9.5, 6.8, 2.3, -0.18, 0, Math.PI * 2);
      ctx.fill();
      if (laceCol) {
        ctx.strokeStyle = laceCol;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(3, 0); ctx.lineTo(9, 3);
        ctx.moveTo(7, 0); ctx.lineTo(12.5, 3);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawOne(style.farHipX, farFoot, style.farFill, style.farShade, style.farCuff, style.shoeFar, style.soleFar, style.accentFar, null, 0);
    drawOne(style.nearHipX, nearFoot, style.nearFill, style.nearShade, style.nearCuff, style.shoeNear, style.soleNear, style.accentNear, style.laceCol, style.shineAlpha || 0);
  }

  /**
   * Shared 2-bone IK knee-bending leg renderer for child characters in canonical +x = forward space.
   */
  function drawChildIKLegs(ctx, hipY, farFoot, nearFoot, style) {
    const INK = window.LydiaGame.Constants.INK;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const legLen = style.legLen || 24.4;
    const r0 = style.r0 != null ? style.r0 : 6.3;
    const r1 = style.r1 != null ? style.r1 : 5.7;
    const r2 = style.r2 != null ? style.r2 : 5.1;
    const farHipX = style.farHipX != null ? style.farHipX : 8;
    const nearHipX = style.nearHipX != null ? style.nearHipX : -8;

    function drawOne(hipX, foot, fill, shade, isFar) {
      const straightStand = Math.abs(foot.x - hipX) <= 1.5 && Math.abs(foot.footAngle || 0) <= 0.02 && foot.y >= -10.5;
      const ik = straightStand
        ? { midX: (hipX + foot.x) * 0.5, midY: (hipY + foot.y) * 0.5, endX: foot.x, endY: foot.y, ang1: Math.PI / 2, ang2: Math.PI / 2 }
        : Skel.solveTwoBoneIK(hipX, hipY, foot.x, foot.y, legLen, legLen, 1);
      Rig2D.drawJointedLimb(ctx, hipX, hipY, ik.midX, ik.midY, ik.endX, ik.endY, r0, r1, r2, fill, shade, INK, 2.0);
      if (typeof style.drawShinOverlay === 'function') {
        style.drawShinOverlay(ctx, ik, isFar);
      }
      if (typeof style.drawKneeOverlay === 'function') {
        style.drawKneeOverlay(ctx, ik, isFar);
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

  function drawRibbedCuff(ctx, x, y, ang, fill, ink) {
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    P.fillStrokeRounded(ctx, -4.5, -5.6, 6.2, 11.2, 2.5, fill, ink, 1.5);
    ctx.restore();
  }

  function drawRoseSneaker(ctx, x, y, angle, color, soleColor, ink) {
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle || 0);
    P.fillStrokeRounded(ctx, -9, -1, 26, 14, 6.5, color, ink, 2.0);
    ctx.fillStyle = soleColor;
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
    ctx.restore();
  }

  function drawLeggingsLeg(ctx, hipX, hipY, ik, footAngle, fill, shade, shoeColor, ink, rHip, rKnee, rAnkle) {
    const Rig2D = window.LydiaGame.Art.Rig2D;
    Rig2D.drawJointedLimb(ctx, hipX, hipY, ik.midX, ik.midY, ik.endX, ik.endY, rHip, rKnee, rAnkle, fill, shade, ink, 2.05);
    drawRoseSneaker(ctx, ik.endX, ik.endY - 2, footAngle, shoeColor, '#fffdf8', ink);
  }

  function drawBunnyPatch(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    const furMain = '#b798c4';
    const furDark = '#9879a8';
    const innerEar = '#f4c7d6';
    const bowBlue = '#7ab8df';
    const bowCenter = '#f2a7bc';

    ctx.fillStyle = furMain;
    ctx.strokeStyle = furDark;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-4.5, -13, 3.6, 8.8, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(4.8, -12, 3.5, 8.2, 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = innerEar;
    ctx.beginPath();
    ctx.ellipse(-4.2, -12.8, 1.8, 5.8, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(4.6, -11.8, 1.7, 5.2, 0.34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = furMain;
    ctx.strokeStyle = furDark;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, 8.5, 7.6, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8eef9';
    ctx.beginPath();
    ctx.ellipse(0.5, 9.2, 4.2, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = furMain;
    ctx.strokeStyle = furDark;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, -0.5, 8.4, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8f0f6';
    ctx.beginPath();
    ctx.ellipse(0.6, 1.4, 4.5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#47364c';
    ctx.beginPath();
    ctx.arc(-2.6, -1.2, 1.0, 0, Math.PI * 2);
    ctx.arc(3.5, -1.2, 1.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#df8da8';
    ctx.beginPath();
    ctx.arc(0.6, 0.7, 1.05, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(4.6, -6.4);
    ctx.rotate(0.28);
    ctx.fillStyle = bowBlue;
    ctx.strokeStyle = '#528db3';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(-3.6, 0, 3.8, 2.5, -0.25, 0, Math.PI * 2);
    ctx.ellipse(3.6, 0, 3.8, 2.5, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = bowCenter;
    ctx.beginPath();
    ctx.arc(0, 0, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.arc(-8.5, -5.5, 0.85, 0, Math.PI * 2);
    ctx.arc(9.2, 3.0, 0.85, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function fillFlowingRainbowBands(ctx, bands, xMin, xMax, yTop, yBot, swayBottom) {
    const count = bands.length;
    const bandW = (xMax - xMin) / count;
    const yMid = (yTop + yBot) * 0.5;
    for (let i = 0; i < count; i++) {
      const x0 = xMin + i * bandW;
      const x1 = x0 + bandW + 0.8;
      ctx.fillStyle = bands[i];
      ctx.beginPath();
      ctx.moveTo(x0, yTop);
      ctx.lineTo(x1, yTop);
      ctx.quadraticCurveTo(x1 + swayBottom * 0.45, yMid, x1 + swayBottom, yBot);
      ctx.lineTo(x0 + swayBottom, yBot);
      ctx.quadraticCurveTo(x0 + swayBottom * 0.45, yMid, x0, yTop);
      ctx.closePath();
      ctx.fill();
    }
    // Soft glossy hair-sheen highlight ribbons
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < count; i += 2) {
      const hx = xMin + (i + 0.5) * bandW;
      ctx.beginPath();
      ctx.moveTo(hx, yTop + 6);
      ctx.quadraticCurveTo(hx + swayBottom * 0.45, yMid, hx + swayBottom * 0.9, yBot - 6);
      ctx.stroke();
    }
  }

  function drawRainbowBraid(ctx, cfg) {
    const INK = window.LydiaGame.Constants.INK;
    const colors = ['#ff96c5', '#f9e45b', '#80dbd8', '#f2cf7e', '#ff96c5', '#f9e45b', '#80dbd8'];
    const links = cfg.links || 7;
    const hw = cfg.halfW || 5.4;
    const len = cfg.length || 60;
    const sway = cfg.swayX || 0;
    const stepY = len / links;
    const off = cfg.colorOffset || 0;

    ctx.save();
    ctx.translate(cfg.x, cfg.y);

    // Multicolored wispy tassels peeking beneath the butterfly hair clip
    const tailX = sway;
    const tailY = len;
    const tasselColors = ['#ff96c5', '#f9e45b', '#80dbd8'];
    tasselColors.forEach(function (col, i) {
      const tx = (i - 1) * (hw * 0.55);
      ctx.fillStyle = col;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(tailX + tx - 2.0, tailY - 2);
      ctx.quadraticCurveTo(tailX + tx + sway * 0.14, tailY + 7, tailX + tx * 1.18 + sway * 0.22, tailY + 11.5);
      ctx.quadraticCurveTo(tailX + tx + 2.4, tailY + 6, tailX + tx + 2.0, tailY - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Woven staggered criss-cross oval braid links (top -> bottom)
    for (let i = 0; i < links; i++) {
      const p = (i + 0.5) / links;
      const side = i % 2 === 0 ? -1 : 1;
      const lx = sway * p * p + side * hw * 0.22;
      const ly = i * stepY + stepY * 0.5;
      const col = colors[(i + off) % colors.length];
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(side * 0.42);
      ctx.fillStyle = col;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.ellipse(0, 0, hw * 0.88, stepY * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.44)';
      ctx.beginPath();
      ctx.ellipse(-side * 0.8, -1.2, hw * 0.34, stepY * 0.20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Cute butterfly hair clip securing the braid end (pink near / orange far)
    ctx.save();
    ctx.translate(tailX, tailY - 3.5);
    ctx.rotate(Math.atan2(sway * 0.25, 18) * -0.5);
    ctx.fillStyle = cfg.clipColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.25;
    // Upper wing lobes
    ctx.beginPath();
    ctx.ellipse(-4.6, -2.0, 4.4, 3.0, -0.35, 0, Math.PI * 2);
    ctx.ellipse(4.6, -2.0, 4.4, 3.0, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Lower wing lobes
    ctx.beginPath();
    ctx.ellipse(-3.6, 2.2, 3.2, 2.4, 0.32, 0, Math.PI * 2);
    ctx.ellipse(3.6, 2.2, 3.2, 2.4, -0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Inner bright wing highlight spots
    ctx.fillStyle = cfg.clipInner;
    ctx.beginPath();
    ctx.arc(-4.5, -2.0, 1.5, 0, Math.PI * 2);
    ctx.arc(4.5, -2.0, 1.5, 0, Math.PI * 2);
    ctx.fill();
    // Tiny butterfly body
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(0, 0.2, 1.3, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawPrincessTiara(ctx, cx, cy, tilt) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt || 0);

    // Ornate 5-peak scalloped silver filigree tiara silhouette (tallest peak at y = -24)
    const silverGrad = ctx.createLinearGradient(-22, -24, 22, 2);
    silverGrad.addColorStop(0, '#eef4fa');
    silverGrad.addColorStop(0.28, '#ffffff');
    silverGrad.addColorStop(0.56, '#dce4ef');
    silverGrad.addColorStop(0.84, '#f5f9fd');
    silverGrad.addColorStop(1, '#b6c3d4');

    const traceCrown = function () {
      ctx.beginPath();
      ctx.moveTo(-21, 0);
      ctx.quadraticCurveTo(-22.5, -6, -19.5, -10.5);
      ctx.quadraticCurveTo(-15.5, -10, -14.0, -7.5);
      ctx.quadraticCurveTo(-12.5, -14, -9.8, -17.5);
      ctx.quadraticCurveTo(-7.2, -16.5, -6.2, -12.0);
      ctx.quadraticCurveTo(-3.6, -21, 0, -24.0);
      ctx.quadraticCurveTo(3.6, -21, 6.2, -12.0);
      ctx.quadraticCurveTo(7.2, -16.5, 9.8, -17.5);
      ctx.quadraticCurveTo(12.5, -14, 14.0, -7.5);
      ctx.quadraticCurveTo(15.5, -10, 19.5, -10.5);
      ctx.quadraticCurveTo(22.5, -6, 21, 0);
      ctx.quadraticCurveTo(0, 4.2, -21, 0);
      ctx.closePath();
    };

    ctx.fillStyle = silverGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.65;
    ctx.lineJoin = 'round';
    traceCrown();
    ctx.fill();
    ctx.stroke();

    // Inner scalloped filigree highlight line & silver rhinestone dots
    ctx.strokeStyle = 'rgba(130, 148, 170, 0.55)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-17, -2.0);
    ctx.quadraticCurveTo(0, 1.5, 17, -2.0);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    [[-15.5, -4.8], [-11, -10], [-7.5, -6.2], [7.5, -6.2], [11, -10], [15.5, -4.8], [-3.8, -14.5], [3.8, -14.5]].forEach(function (pt) {
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 1.15, 0, Math.PI * 2);
      ctx.fill();
    });

    // Hot-pink gemstone beads tipping all 5 crown peaks
    [
      [-19.5, -10.6, 2.0],
      [-9.8, -17.6, 2.15],
      [0, -24.0, 2.5],
      [9.8, -17.6, 2.15],
      [19.5, -10.6, 2.0]
    ].forEach(function (g) {
      ctx.fillStyle = '#ee1f8f';
      ctx.strokeStyle = '#8b0d52';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(g[0], g[1], g[2], 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffd1e8';
      ctx.beginPath();
      ctx.arc(g[0] - g[2] * 0.28, g[1] - g[2] * 0.28, g[2] * 0.36, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4 small hot-pink gems along the curved tiara base band
    [[-13.2, -1.8], [-6.8, -0.4], [6.8, -0.4], [13.2, -1.8]].forEach(function (b) {
      ctx.fillStyle = '#ee1f8f';
      ctx.strokeStyle = '#8b0d52';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(b[0], b[1], 1.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Prominent central oval hot-pink magenta jewel
    ctx.fillStyle = '#9e0e5d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.ellipse(0, -8.5, 5.4, 4.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ee1f8f';
    ctx.beginPath();
    ctx.ellipse(0, -8.8, 4.2, 3.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffc4e2';
    ctx.beginPath();
    ctx.ellipse(-1.4, -9.9, 1.8, 1.0, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Sparkling tiny 4-point star glint on the tiara shoulder
    P.drawFourPointStar(ctx, -12.5, -18.5, 3.4, '#fffdf5');
    ctx.restore();
  }

  const LYDIA_RAINBOW_BANDS = ['#ff96c5', '#f9e45b', '#80dbd8', '#f2cf7e', '#c7a2f4', '#ff96c5'];

  function drawLydiaBackHair(ctx, isClassic, hairLag, hairDeep, ink) {
    if (isClassic) {
      ctx.fillStyle = hairDeep;
      ctx.strokeStyle = ink;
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
      return;
    }
    const traceBackHair = function () {
      ctx.beginPath();
      ctx.moveTo(-25, -88);
      ctx.bezierCurveTo(-35, -70, -35 + hairLag * 0.6, -52, -28 + hairLag, -37);
      ctx.quadraticCurveTo(-18 + hairLag * 0.85, -31, -8 + hairLag * 0.55, -36);
      ctx.quadraticCurveTo(4 + hairLag * 0.35, -32, 18 + hairLag * 0.25, -39);
      ctx.quadraticCurveTo(25, -55, 21, -86);
      ctx.closePath();
    };
    ctx.fillStyle = '#f2cf7e';
    traceBackHair();
    ctx.fill();
    ctx.save();
    traceBackHair();
    ctx.clip();
    fillFlowingRainbowBands(ctx, LYDIA_RAINBOW_BANDS, -38, 28, -90, -30, hairLag);
    ctx.fillStyle = 'rgba(80, 50, 95, 0.14)';
    ctx.fillRect(-38, -90, 68, 62);
    ctx.restore();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    traceBackHair();
    ctx.stroke();
  }

  function drawSnowflake(ctx, cx, cy, r, color, lw) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw || 1.3;
    ctx.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      ctx.save();
      ctx.rotate((k * Math.PI) / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.stroke();
      const by = -r * 0.62;
      const bl = r * 0.32;
      ctx.beginPath();
      ctx.moveTo(-bl, by - bl * 0.58);
      ctx.lineTo(0, by);
      ctx.lineTo(bl, by - bl * 0.58);
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1.0, r * 0.16), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPrincessFlat(ctx, x, y, angle, color, sheenColor, ink) {
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle || 0);
    // Cute rounded ballet flat matching drawRoseSneaker footprint & sole bottom (y = +13)
    P.fillStrokeRounded(ctx, -9, 0, 26, 13, 6.2, color, ink, 1.95);
    // Soft pale curved instep cutout
    ctx.fillStyle = sheenColor;
    ctx.beginPath();
    ctx.ellipse(2.0, 2.6, 8.2, 3.2, -0.05, 0, Math.PI * 2);
    ctx.fill();
    // Subtle dark inner sole rim & glossy toe glint
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-5.5, 11.2);
    ctx.lineTo(13.0, 11.2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.ellipse(12.2, 5.4, 3.4, 2.0, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLaceCuff(ctx, x, y, ang, fill, ink) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = fill;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-5.0, -6.2);
    ctx.lineTo(1.2, -6.5);
    ctx.quadraticCurveTo(4.0, -4.4, 1.5, -2.4);
    ctx.quadraticCurveTo(4.2, -0.4, 1.5, 1.6);
    ctx.quadraticCurveTo(4.0, 3.6, 1.2, 6.2);
    ctx.lineTo(-5.0, 5.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawPointedIceCuff(ctx, x, y, ang, fill, ink) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = fill;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-4.8, -5.6);
    ctx.lineTo(2.4, -3.2);
    ctx.lineTo(5.6, 0);
    ctx.lineTo(2.4, 3.2);
    ctx.lineTo(-4.8, 5.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawPuffShoulder(ctx, x, y, mainFill, stripeFill, ink) {
    ctx.save();
    ctx.translate(x, y);
    const tracePuff = function () {
      ctx.beginPath();
      ctx.ellipse(0, 0, 10.6, 9.2, -0.14, 0, Math.PI * 2);
    };
    ctx.fillStyle = mainFill;
    tracePuff();
    ctx.fill();
    ctx.save();
    tracePuff();
    ctx.clip();
    // Classic Tangled soft pink puffed-sleeve vertical stripes
    ctx.strokeStyle = stripeFill;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    [-4.8, 0, 4.8].forEach(function (sx) {
      ctx.beginPath();
      ctx.moveTo(sx - 1, -10);
      ctx.quadraticCurveTo(sx + 1.4, 0, sx - 0.5, 10);
      ctx.stroke();
    });
    // Soft glossy top puff highlight
    ctx.fillStyle = 'rgba(255, 248, 255, 0.36)';
    ctx.beginPath();
    ctx.ellipse(2.5, -4.5, 5.2, 2.8, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.85;
    tracePuff();
    ctx.stroke();
    ctx.restore();
  }

  function drawElsaBraid(ctx, cfg) {
    const INK = window.LydiaGame.Constants.INK;
    const links = cfg.links || 8;
    const hwTop = cfg.halfW || 6.8;
    const len = cfg.length || 58;
    const sway = cfg.swayX || 0;
    const curveX = cfg.curveX != null ? cfg.curveX : 10;
    const stepY = len / links;
    const shades = ['#fbf4d9', '#f0e3bb', '#e3d19f'];

    ctx.save();
    ctx.translate(cfg.x, cfg.y);

    // Tapered wispy platinum tail below last braid link
    const endX = curveX + sway;
    const endY = len;
    ctx.fillStyle = '#f5ebc8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(endX - 3.6, endY - 2);
    ctx.quadraticCurveTo(endX - 2.0 + sway * 0.25, endY + 8, endX + 1.5 + sway * 0.32, endY + 13.5);
    ctx.quadraticCurveTo(endX + 4.4 + sway * 0.15, endY + 6.5, endX + 3.4, endY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Woven staggered tapered platinum-blonde braid links
    for (let i = 0; i < links; i++) {
      const p = (i + 0.5) / links;
      const side = i % 2 === 0 ? -1 : 1;
      const taper = 1 - p * 0.44;
      const hw = hwTop * taper;
      const lx = curveX * p * p + sway * p * p + side * hw * 0.24;
      const ly = i * stepY + stepY * 0.5;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(side * 0.44 - 0.16 * (1 - p));
      ctx.fillStyle = shades[i % shades.length];
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(0, 0, hw * 0.92, stepY * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Silky ivory strand sheen
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.beginPath();
      ctx.ellipse(-side * 0.7, -1.1, hw * 0.36, stepY * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Two tiny sparkling ice-blue snowflake hair accents tucked into the braid
    drawSnowflake(ctx, curveX * 0.36 + sway * 0.25 + 1.5, len * 0.46, 3.6, '#d9f6ff', 1.0);
    drawSnowflake(ctx, endX - 0.4, endY - 1.5, 3.4, '#8de2ff', 1.05);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(endX - 0.4, endY - 1.5, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawWizardWand(ctx, hx, hy, casting, t, ink) {
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(casting ? -0.45 + Math.sin(t * 14) * 0.1 : 0.28);
    // Wooden wand taper with subtle carved handle rings
    ctx.fillStyle = '#6f4729';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, -2.5);
    ctx.lineTo(28, -1.3);
    ctx.lineTo(28, 1.3);
    ctx.lineTo(-4, 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Carved handle collar + gold band
    ctx.fillStyle = '#4f2f1a';
    ctx.beginPath();
    ctx.roundRect(-5, -3.2, 11, 6.4, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e5b73b';
    ctx.fillRect(5, -2.4, 2.4, 4.8);
    // Luminous starlight tip when casting (tiny warm glint at idle)
    if (casting) {
      const glow = ctx.createRadialGradient(29, 0, 1, 29, 0, 17);
      glow.addColorStop(0, 'rgba(255, 252, 214, 0.95)');
      glow.addColorStop(0.45, 'rgba(232, 168, 255, 0.65)');
      glow.addColorStop(1, 'rgba(232, 168, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(29, 0, 17, 0, Math.PI * 2);
      ctx.fill();
      P.drawFourPointStar(ctx, 29, 0, 7.2 + Math.sin(t * 18) * 1.6, '#fff8c8');
    } else {
      P.drawFourPointStar(ctx, 28.5, 0, 2.8, '#ffe98c');
    }
    ctx.restore();
  }

  function drawMaryJaneShoe(ctx, x, y, footAngle, ink) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(footAngle || 0);
    ctx.fillStyle = '#2b252c';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(4.5, 2.5, 11.2, 5.2, 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Glossy toe highlight
    ctx.fillStyle = '#534957';
    ctx.beginPath();
    ctx.ellipse(7.5, 0.9, 4.2, 1.5, 0.1, 0, Math.PI * 2);
    ctx.fill();
    // Strap + tiny silver buckle dot
    ctx.strokeStyle = '#3d353e';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0.5, -2.0);
    ctx.lineTo(1.8, 3.8);
    ctx.stroke();
    ctx.fillStyle = '#d9c98a';
    ctx.beginPath();
    ctx.arc(1.2, 0.8, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLydiaLegs(ctx, skin, hipY, farLegIK, nearLegIK, farFoot, nearFoot, ink) {
    const Rig2D = window.LydiaGame.Art.Rig2D;
    if (skin === 'wizard') {
      Rig2D.drawJointedLimb(ctx, 6, hipY, farLegIK.midX, farLegIK.midY, farLegIK.endX, farLegIK.endY, 7.0, 5.9, 5.2, '#3c3e46', '#2f3138', ink, 2.0);
      drawMaryJaneShoe(ctx, farLegIK.endX, farLegIK.endY - 2, farFoot.footAngle, ink);
      Rig2D.drawJointedLimb(ctx, -6, hipY, nearLegIK.midX, nearLegIK.midY, nearLegIK.endX, nearLegIK.endY, 7.0, 5.9, 5.2, '#4b4d56', '#3c3e46', ink, 2.0);
      drawMaryJaneShoe(ctx, nearLegIK.endX, nearLegIK.endY - 2, nearFoot.footAngle, ink);
      return;
    }
    if (skin === 'rapunzel') {
      Rig2D.drawJointedLimb(ctx, 6, hipY, farLegIK.midX, farLegIK.midY, farLegIK.endX, farLegIK.endY, 7.0, 5.9, 5.2, '#f2ceb4', '#e4bc9f', ink, 2.0);
      drawPrincessFlat(ctx, farLegIK.endX, farLegIK.endY - 2, farFoot.footAngle, '#8d3ba3', '#d49ce3', ink);
      Rig2D.drawJointedLimb(ctx, -6, hipY, nearLegIK.midX, nearLegIK.midY, nearLegIK.endX, nearLegIK.endY, 7.0, 5.9, 5.2, '#ffe2cb', '#f0ccb0', ink, 2.0);
      drawPrincessFlat(ctx, nearLegIK.endX, nearLegIK.endY - 2, nearFoot.footAngle, '#b456c9', '#eec7fa', ink);
      return;
    }
    if (skin === 'elsa') {
      Rig2D.drawJointedLimb(ctx, 6, hipY, farLegIK.midX, farLegIK.midY, farLegIK.endX, farLegIK.endY, 7.0, 5.9, 5.2, '#dceff8', '#c4dfee', ink, 2.0);
      drawPrincessFlat(ctx, farLegIK.endX, farLegIK.endY - 2, farFoot.footAngle, '#48a7cc', '#c9f1ff', ink);
      Rig2D.drawJointedLimb(ctx, -6, hipY, nearLegIK.midX, nearLegIK.midY, nearLegIK.endX, nearLegIK.endY, 7.0, 5.9, 5.2, '#ebf6fc', '#d4e9f5', ink, 2.0);
      drawPrincessFlat(ctx, nearLegIK.endX, nearLegIK.endY - 2, nearFoot.footAngle, '#6fd0ef', '#eefcff', ink);
      return;
    }
    if (skin === 'aurora') {
      Rig2D.drawJointedLimb(ctx, 6, hipY, farLegIK.midX, farLegIK.midY, farLegIK.endX, farLegIK.endY, 7.0, 5.9, 5.2, '#efd6e0', '#dfbecb', ink, 2.0);
      drawPrincessFlat(ctx, farLegIK.endX, farLegIK.endY - 2, farFoot.footAngle, '#c23b72', '#f7bdd7', ink);
      Rig2D.drawJointedLimb(ctx, -6, hipY, nearLegIK.midX, nearLegIK.midY, nearLegIK.endX, nearLegIK.endY, 7.0, 5.9, 5.2, '#fbe8f0', '#ecd0dc', ink, 2.0);
      drawPrincessFlat(ctx, nearLegIK.endX, nearLegIK.endY - 2, nearFoot.footAngle, '#e35c95', '#ffe1ef', ink);
      return;
    }
    // Default classic/rainbow leggings + pastel rose sneakers
    drawLeggingsLeg(ctx, 6, hipY, farLegIK, farFoot.footAngle, '#eae0ce', '#dad0bd', '#c86f8e', ink, 7.3, 6.2, 5.5);
    drawLeggingsLeg(ctx, -6, hipY, nearLegIK, nearFoot.footAngle, '#f8f2e4', '#e8dec9', '#e38ca8', ink, 7.3, 6.2, 5.5);
  }

  function drawLydiaBackLayer(ctx, skin, hairLag, skirtSw, hairDeep, ink, compact) {
    const P = window.LydiaGame.Art.Primitives;
    if (skin === 'aurora') {
      // Aurora's voluminous sunlit golden wavy hair cascading down behind her shoulders into spiral curled ringlets!
      const sway = hairLag * 0.65 + skirtSw * 0.22;
      const botY = compact ? -14 : -4;
      const traceAuroraBack = function () {
        ctx.beginPath();
        ctx.moveTo(-24, -88);
        ctx.bezierCurveTo(-40, -68, -42 + sway * 0.3, -38, -36 + sway * 0.45, botY - 8);
        ctx.bezierCurveTo(-42 + sway * 0.52, botY + 4, -26 + sway * 0.45, botY + 12, -16 + sway * 0.35, botY + 4);
        ctx.quadraticCurveTo(-8 + sway * 0.28, botY + 12, 4 + sway * 0.2, botY + 5);
        ctx.quadraticCurveTo(18 + sway * 0.14, botY + 8, 22 + sway * 0.1, botY - 8);
        ctx.bezierCurveTo(28, -34, 26, -66, 18, -86);
        ctx.closePath();
      };
      const aurGrad = ctx.createLinearGradient(-42, -88, 22, botY + 10);
      aurGrad.addColorStop(0, '#ffe16b');
      aurGrad.addColorStop(0.5, '#f5c236');
      aurGrad.addColorStop(1, '#d6941a');
      ctx.fillStyle = aurGrad;
      traceAuroraBack();
      ctx.fill();
      ctx.save();
      traceAuroraBack();
      ctx.clip();
      // Sculpted curled ringlet shadow waves
      ctx.strokeStyle = 'rgba(176, 108, 16, 0.38)';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      [-28, -16, -2, 10].forEach(function (ox) {
        ctx.beginPath();
        ctx.moveTo(ox, -82);
        ctx.bezierCurveTo(ox - 8 + sway * 0.2, -52, ox + 5 + sway * 0.35, -30, ox - 8 + sway * 0.45, botY + 4);
        ctx.stroke();
      });
      // Sunlit golden highlight ribbons
      ctx.strokeStyle = 'rgba(255, 250, 214, 0.62)';
      ctx.lineWidth = 3.0;
      [-23, -8, 13].forEach(function (ox) {
        ctx.beginPath();
        ctx.moveTo(ox, -78);
        ctx.bezierCurveTo(ox - 6 + sway * 0.2, -48, ox + 4 + sway * 0.32, -32, ox - 5 + sway * 0.4, botY - 2);
        ctx.stroke();
      });
      ctx.restore();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.1;
      traceAuroraBack();
      ctx.stroke();
      // Inner curl swirl accent at the lower back ringlet
      ctx.strokeStyle = '#c48114';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(-24 + sway * 0.42, botY - 1, 5.8, 0.2, Math.PI * 1.45);
      ctx.stroke();
      return;
    }
    if (skin === 'rapunzel') {
      const botY = compact ? 24 : 57;
      const sway = hairLag * 0.8 + skirtSw * 0.35;
      const traceGoldHair = function () {
        ctx.beginPath();
        ctx.moveTo(-25, -88);
        ctx.bezierCurveTo(-40, -64, -46 + sway * 0.35, -18, -44 + sway * 0.5, botY - 20);
        ctx.bezierCurveTo(-56 + sway * 0.55, botY - 12, -59 + sway * 0.6, botY + 2, -40 + sway * 0.5, botY + 3);
        ctx.quadraticCurveTo(-24 + sway * 0.4, botY + 4, -10 + sway * 0.25, botY - 4);
        ctx.quadraticCurveTo(4 + sway * 0.18, botY - 1, 18 + sway * 0.14, botY - 8);
        ctx.bezierCurveTo(26 + sway * 0.1, botY - 26, 26, -62, 20, -86);
        ctx.closePath();
      };
      const goldGrad = ctx.createLinearGradient(-46, -88, 22, botY);
      goldGrad.addColorStop(0, '#fae068');
      goldGrad.addColorStop(0.45, '#f3c43c');
      goldGrad.addColorStop(1, '#de9b1d');
      ctx.fillStyle = goldGrad;
      traceGoldHair();
      ctx.fill();
      ctx.save();
      traceGoldHair();
      ctx.clip();
      // Flowing darker-gold wave shadows
      ctx.strokeStyle = 'rgba(168, 106, 16, 0.34)';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      [-32, -20, -8, 6].forEach(function (ox) {
        ctx.beginPath();
        ctx.moveTo(ox, -84);
        ctx.bezierCurveTo(ox - 10 + sway * 0.2, -32, ox - 8 + sway * 0.45, botY - 28, ox - 14 + sway * 0.5, botY + 2);
        ctx.stroke();
      });
      // Glossy sunlit lemon-gold highlight ribbons
      ctx.strokeStyle = 'rgba(255, 252, 220, 0.58)';
      ctx.lineWidth = 3.2;
      [-26, -13, 12].forEach(function (ox) {
        ctx.beginPath();
        ctx.moveTo(ox, -80);
        ctx.bezierCurveTo(ox - 8 + sway * 0.2, -36, ox - 5 + sway * 0.4, botY - 30, ox - 10 + sway * 0.46, botY - 6);
        ctx.stroke();
      });
      ctx.fillStyle = 'rgba(120, 74, 14, 0.12)';
      ctx.fillRect(-62, -90, 26, botY + 95);
      ctx.restore();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.1;
      traceGoldHair();
      ctx.stroke();
      // Tiny Tangled magic sparkles along the cascade
      P.drawFourPointStar(ctx, -38 + sway * 0.3, -24, 3.6, '#fffdf0');
      P.drawFourPointStar(ctx, -45 + sway * 0.5, botY - 12, 3.2, '#fffdf0');
      if (!compact) P.drawFourPointStar(ctx, -28 + sway * 0.4, botY - 3, 2.8, '#fff7cf');
      return;
    }

    if (skin === 'elsa') {
      // Soft tucked platinum nape base behind her neck
      ctx.fillStyle = '#e4d7ab';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(-6, -77, 16, 11, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Long shimmering translucent ice-blue cape billowing from shoulders
      const botY = compact ? 22 : 57;
      const capeSway = hairLag * 0.65 + skirtSw * 0.45;
      const traceCape = function () {
        ctx.beginPath();
        ctx.moveTo(-19, -70);
        ctx.bezierCurveTo(-38, -42, -52 + capeSway * 0.5, 4, -58 + capeSway * 0.72, botY - 3);
        ctx.quadraticCurveTo(-40 + capeSway * 0.55, botY + 6, -20 + capeSway * 0.38, botY - 1);
        ctx.quadraticCurveTo(0 + capeSway * 0.24, botY + 5, 18 + capeSway * 0.16, botY - 6);
        ctx.quadraticCurveTo(22, -32, 16, -68);
        ctx.closePath();
      };
      const capeGrad = ctx.createLinearGradient(-56, -72, 18, botY);
      capeGrad.addColorStop(0, 'rgba(130, 214, 248, 0.66)');
      capeGrad.addColorStop(0.55, 'rgba(164, 228, 255, 0.46)');
      capeGrad.addColorStop(1, 'rgba(216, 246, 255, 0.36)');
      ctx.fillStyle = capeGrad;
      traceCape();
      ctx.fill();

      ctx.save();
      traceCape();
      ctx.clip();
      // Sheer translucent fold shimmer ribbons
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.lineWidth = 3.0;
      ctx.lineCap = 'round';
      [-28, -40, -14].forEach(function (ox) {
        ctx.beginPath();
        ctx.moveTo(-14, -64);
        ctx.quadraticCurveTo(ox + capeSway * 0.3, -4, ox - 8 + capeSway * 0.6, botY + 2);
        ctx.stroke();
      });
      // Delicate white snowflake motifs on the flowing ice cape
      drawSnowflake(ctx, -32 + capeSway * 0.32, -16, 5.2, 'rgba(255, 255, 255, 0.85)', 1.2);
      drawSnowflake(ctx, -43 + capeSway * 0.54, botY - 18, 6.2, 'rgba(255, 255, 255, 0.90)', 1.25);
      if (!compact) {
        drawSnowflake(ctx, -24 + capeSway * 0.4, botY - 12, 4.4, 'rgba(255, 255, 255, 0.78)', 1.1);
      }
      ctx.restore();

      ctx.strokeStyle = 'rgba(68, 146, 186, 0.72)';
      ctx.lineWidth = 1.9;
      traceCape();
      ctx.stroke();
      P.drawFourPointStar(ctx, -46 + capeSway * 0.5, botY - 30, 3.0, '#f4fdff');
      return;
    }

    if (skin === 'wizard') {
      // Voluminous wavy chestnut-brown curls cascading behind shoulders
      const hairBotY = compact ? 10 : 28;
      const sway = hairLag * 0.7 + skirtSw * 0.25;
      const traceCurls = function () {
        ctx.beginPath();
        ctx.moveTo(-24, -88);
        ctx.bezierCurveTo(-40, -68, -42 + sway * 0.3, -44, -36 + sway * 0.35, -24);
        ctx.bezierCurveTo(-45 + sway * 0.45, -8, -42 + sway * 0.5, hairBotY - 10, -28 + sway * 0.45, hairBotY);
        ctx.quadraticCurveTo(-16 + sway * 0.35, hairBotY + 5, -4 + sway * 0.22, hairBotY - 3);
        ctx.quadraticCurveTo(10 + sway * 0.16, hairBotY + 4, 22 + sway * 0.14, hairBotY - 12);
        ctx.bezierCurveTo(30 + sway * 0.1, -28, 28, -62, 21, -86);
        ctx.closePath();
      };
      const chestGrad = ctx.createLinearGradient(-40, -88, 24, hairBotY);
      chestGrad.addColorStop(0, '#9c7143');
      chestGrad.addColorStop(0.5, '#825a33');
      chestGrad.addColorStop(1, '#634123');
      ctx.fillStyle = chestGrad;
      traceCurls();
      ctx.fill();
      ctx.save();
      traceCurls();
      ctx.clip();
      ctx.strokeStyle = 'rgba(198, 152, 92, 0.44)';
      ctx.lineWidth = 3.0;
      ctx.lineCap = 'round';
      [-26, -12, 6].forEach(function (ox) {
        ctx.beginPath();
        ctx.moveTo(ox, -82);
        ctx.bezierCurveTo(ox - 8 + sway * 0.2, -48, ox + 4 + sway * 0.35, -20, ox - 8 + sway * 0.42, hairBotY);
        ctx.stroke();
      });
      ctx.strokeStyle = 'rgba(72, 44, 20, 0.35)';
      ctx.lineWidth = 2.4;
      [-32, -18].forEach(function (ox) {
        ctx.beginPath();
        ctx.moveTo(ox, -80);
        ctx.bezierCurveTo(ox + 6 + sway * 0.2, -48, ox - 6 + sway * 0.38, -22, ox + 2 + sway * 0.44, hairBotY - 2);
        ctx.stroke();
      });
      ctx.restore();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.1;
      traceCurls();
      ctx.stroke();

      // Open black Hogwarts-style wizard robe back drape behind skirt
      const robeBotY = compact ? 22 : 44;
      const traceRobeBack = function () {
        ctx.beginPath();
        ctx.moveTo(-21, -70);
        ctx.bezierCurveTo(-33, -36, -39 + skirtSw * 0.48, 2, -42 + skirtSw * 0.65, robeBotY);
        ctx.quadraticCurveTo(-18 + skirtSw * 0.45, robeBotY + 5, 4 + skirtSw * 0.3, robeBotY - 1);
        ctx.quadraticCurveTo(24 + skirtSw * 0.25, robeBotY + 4, 34 + skirtSw * 0.22, robeBotY - 4);
        ctx.bezierCurveTo(34, -8, 26, -42, 18, -68);
        ctx.closePath();
      };
      const robeGrad = ctx.createLinearGradient(-38, -70, 32, robeBotY);
      robeGrad.addColorStop(0, '#2a2933');
      robeGrad.addColorStop(0.6, '#1c1b23');
      robeGrad.addColorStop(1, '#141319');
      ctx.fillStyle = robeGrad;
      traceRobeBack();
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.1;
      traceRobeBack();
      ctx.stroke();
      return;
    }

    drawLydiaBackHair(ctx, skin === 'classic', hairLag, hairDeep, ink);
  }

  function drawLydiaArm(ctx, skin, isNear, shX, shY, armIK, skinCol, ink) {
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const opts = isNear ? { openStart: true } : undefined;
    if (skin === 'rapunzel') {
      const main = isNear ? '#f5bce2' : '#e2a4cc';
      const shade = isNear ? '#dfa0ca' : '#ca8cb5';
      Rig2D.drawJointedLimb(ctx, shX, shY, armIK.midX, armIK.midY, armIK.endX, armIK.endY, 6.4, 5.6, 5.0, main, shade, ink, 1.95, opts);
      drawLaceCuff(ctx, armIK.endX, armIK.endY, armIK.ang2, '#fff9fc', ink);
      drawHand(ctx, armIK.endX, armIK.endY, isNear ? 6.1 : 6.0, skinCol, ink);
      if (isNear) {
        drawPuffShoulder(ctx, shX, shY - 2, '#c87be0', '#f8cef0', ink);
      }
      return;
    }
    if (skin === 'elsa') {
      const main = isNear ? '#c2e3f9' : '#a8cde8';
      const shade = isNear ? '#9fc8e8' : '#8cb6d8';
      Rig2D.drawJointedLimb(ctx, shX, shY, armIK.midX, armIK.midY, armIK.endX, armIK.endY, 6.4, 5.6, 5.0, main, shade, ink, 1.95, opts);
      // Tiny frosty shimmer dots along the sheer ice sleeve
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.arc((armIK.midX + armIK.endX) * 0.5, (armIK.midY + armIK.endY) * 0.5, 1.15, 0, Math.PI * 2);
      ctx.arc(armIK.midX * 0.65 + shX * 0.35, armIK.midY * 0.65 + shY * 0.35, 1.05, 0, Math.PI * 2);
      ctx.fill();
      drawPointedIceCuff(ctx, armIK.endX, armIK.endY, armIK.ang2, '#dbf1ff', ink);
      drawHand(ctx, armIK.endX, armIK.endY, isNear ? 6.1 : 6.0, skinCol, ink);
      return;
    }
    if (skin === 'aurora') {
      const main = isNear ? '#efa1c5' : '#da88ae';
      const shade = isNear ? '#d67fa8' : '#be6991';
      Rig2D.drawJointedLimb(ctx, shX, shY, armIK.midX, armIK.midY, armIK.endX, armIK.endY, 6.3, 5.5, 4.9, main, shade, ink, 1.95, opts);
      drawPointedIceCuff(ctx, armIK.endX, armIK.endY, armIK.ang2, '#fbd6e7', ink);
      drawHand(ctx, armIK.endX, armIK.endY, isNear ? 6.1 : 6.0, skinCol, ink);
      return;
    }
    if (skin === 'wizard') {
      const main = isNear ? '#292831' : '#1f1e26';
      const shade = '#18171e';
      Rig2D.drawJointedLimb(ctx, shX, shY, armIK.midX, armIK.midY, armIK.endX, armIK.endY, 7.2, 6.9, 6.6, main, shade, ink, 1.95, opts);
      // Subtle flared black wizard robe sleeve cuff
      ctx.save();
      ctx.translate(armIK.endX, armIK.endY);
      ctx.rotate(armIK.ang2);
      ctx.fillStyle = isNear ? '#32313c' : '#24232c';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-6, -6.2);
      ctx.lineTo(2, -7.8);
      ctx.lineTo(2, 7.8);
      ctx.lineTo(-6, 6.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawHand(ctx, armIK.endX, armIK.endY, isNear ? 6.1 : 6.0, skinCol, ink);
      return;
    }
    const main = isNear ? '#edd8ee' : '#dec5e0';
    const shade = isNear ? '#d6badb' : '#cbb0cf';
    const cuff = isNear ? '#e0c2e5' : '#cfb1d4';
    Rig2D.drawJointedLimb(ctx, shX, shY, armIK.midX, armIK.midY, armIK.endX, armIK.endY, 6.8, 6.0, 5.4, main, shade, ink, 2.0, opts);
    drawRibbedCuff(ctx, armIK.endX, armIK.endY, armIK.ang2, cuff, ink);
    drawHand(ctx, armIK.endX, armIK.endY, isNear ? 6.2 : 6.1, skinCol, ink);
  }

  function drawLydiaSkirt(ctx, skin, skirtSw, flare, compact, ink) {
    const P = window.LydiaGame.Art.Primitives;
    if (skin === 'rapunzel') {
      const skirtBotY = compact ? 28 : 48;
      const sxL = -35 + skirtSw * 0.65 - flare;
      const sxR = 36 + skirtSw * 0.65 + flare;

      // Delicate white-lavender scalloped lace underskirt peeking beneath purple gown hem
      ctx.fillStyle = '#fbf0ff';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(sxL + 2, skirtBotY - 6);
      ctx.lineTo(sxR - 2, skirtBotY - 6);
      ctx.lineTo(sxR + 1, skirtBotY + 1.5);
      const lCount = 7;
      const lSpan = sxR - sxL + 2;
      for (let i = lCount; i > 0; i--) {
        const x0 = sxL - 1 + (lSpan * i) / lCount;
        const x1 = sxL - 1 + (lSpan * (i - 1)) / lCount;
        ctx.quadraticCurveTo((x0 + x1) * 0.5, skirtBotY + 7.2, x1, skirtBotY + 1.5);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const traceGown = function () {
        ctx.beginPath();
        ctx.moveTo(-18, -24);
        ctx.lineTo(18, -24);
        ctx.quadraticCurveTo(28 + skirtSw * 0.3, 6, sxR, skirtBotY - 3);
        const count = 5;
        const span = sxR - sxL;
        for (let i = count; i > 0; i--) {
          const x0 = sxL + (span * i) / count;
          const x1 = sxL + (span * (i - 1)) / count;
          ctx.quadraticCurveTo((x0 + x1) * 0.5, skirtBotY + 2.8, x1, skirtBotY - 3);
        }
        ctx.quadraticCurveTo(-27 + skirtSw * 0.3, 6, -18, -24);
        ctx.closePath();
      };
      const gownGrad = ctx.createLinearGradient(-34, -24, 34, skirtBotY);
      gownGrad.addColorStop(0, '#c872df');
      gownGrad.addColorStop(0.5, '#a84cc4');
      gownGrad.addColorStop(1, '#822e9f');
      ctx.fillStyle = gownGrad;
      traceGown();
      ctx.fill();

      ctx.save();
      traceGown();
      ctx.clip();
      // Deep royal-purple shadow fold on far/back side
      ctx.fillStyle = 'rgba(72, 18, 98, 0.24)';
      ctx.beginPath();
      ctx.moveTo(-22, -24);
      ctx.lineTo(-4, -24);
      ctx.lineTo(-10 + skirtSw * 0.4, skirtBotY + 6);
      ctx.lineTo(sxL - 8, skirtBotY + 6);
      ctx.closePath();
      ctx.fill();
      // Draped Tangled waist-to-hip princess fold seams
      ctx.strokeStyle = 'rgba(248, 208, 255, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10, -22);
      ctx.quadraticCurveTo(-18 + skirtSw * 0.35, 10, -21 + skirtSw * 0.55, skirtBotY);
      ctx.moveTo(4, -22);
      ctx.quadraticCurveTo(10 + skirtSw * 0.3, 12, 13 + skirtSw * 0.55, skirtBotY);
      ctx.moveTo(14, -22);
      ctx.quadraticCurveTo(22 + skirtSw * 0.3, -2, sxR - 2, 12);
      ctx.stroke();
      // Glittering pink-lavender lotus & scroll hem border
      const bandY = skirtBotY - 12;
      ctx.fillStyle = 'rgba(246, 174, 240, 0.55)';
      ctx.strokeStyle = 'rgba(255, 232, 252, 0.72)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(sxL + 2, skirtBotY - 3);
      for (let i = 0; i < 3; i++) {
        const bx = sxL + 13 + i * 22 + skirtSw * 0.45;
        ctx.quadraticCurveTo(bx - 6, bandY + 1, bx, bandY - 6);
        ctx.quadraticCurveTo(bx + 6, bandY + 1, bx + 11, skirtBotY - 3);
      }
      ctx.stroke();
      // Soft pink floral lotus petal dots along lower skirt
      ctx.fillStyle = 'rgba(252, 206, 248, 0.78)';
      [-21, 0, 21].forEach(function (fx) {
        const cx = fx + skirtSw * 0.5;
        const cy = skirtBotY - 8;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 3.2, 5.4, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - 4.4, cy + 1.8, 2.5, 4.2, -0.55, 0, Math.PI * 2);
        ctx.ellipse(cx + 4.4, cy + 1.8, 2.5, 4.2, 0.55, 0, Math.PI * 2);
        ctx.fill();
      });
      // Soft princess shimmer sparkles
      P.drawFourPointStar(ctx, 14 + skirtSw * 0.4, 4, 2.8, '#fff7ff');
      P.drawFourPointStar(ctx, -14 + skirtSw * 0.45, skirtBotY - 22, 2.4, '#fff7ff');
      ctx.restore();

      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      traceGown();
      ctx.stroke();
      return;
    }

    if (skin === 'elsa') {
      const skirtBotY = compact ? 28 : 48;
      const sxL = -31 + skirtSw * 0.6 - flare;
      const sxR = 31 + skirtSw * 0.6 + flare;
      const traceIceGown = function () {
        ctx.beginPath();
        ctx.moveTo(-17, -24);
        ctx.lineTo(17, -24);
        ctx.quadraticCurveTo(25 + skirtSw * 0.25, 8, sxR, skirtBotY - 1);
        ctx.quadraticCurveTo(0 + skirtSw * 0.55, skirtBotY + 4.5, sxL, skirtBotY - 1);
        ctx.quadraticCurveTo(-24 + skirtSw * 0.25, 8, -17, -24);
        ctx.closePath();
      };
      const iceGrad = ctx.createLinearGradient(-28, -24, 30, skirtBotY);
      iceGrad.addColorStop(0, '#5ad0f2');
      iceGrad.addColorStop(0.55, '#1fa3d4');
      iceGrad.addColorStop(1, '#157fb4');
      ctx.fillStyle = iceGrad;
      traceIceGown();
      ctx.fill();

      ctx.save();
      traceIceGown();
      ctx.clip();
      // Deep aqua back fold shadow
      ctx.fillStyle = 'rgba(10, 74, 114, 0.24)';
      ctx.beginPath();
      ctx.moveTo(-20, -24);
      ctx.lineTo(-4, -24);
      ctx.lineTo(-9 + skirtSw * 0.4, skirtBotY + 8);
      ctx.lineTo(sxL - 8, skirtBotY + 8);
      ctx.closePath();
      ctx.fill();
      // Luminous diagonal ice-crystal light sheen
      ctx.fillStyle = 'rgba(220, 248, 255, 0.30)';
      ctx.beginPath();
      ctx.moveTo(4, -24);
      ctx.lineTo(16, -24);
      ctx.lineTo(24 + skirtSw * 0.45, skirtBotY + 4);
      ctx.lineTo(2 + skirtSw * 0.45, skirtBotY + 4);
      ctx.closePath();
      ctx.fill();
      // Subtle translucent white hem frosting
      ctx.fillStyle = 'rgba(224, 248, 255, 0.38)';
      ctx.fillRect(sxL - 4, skirtBotY - 4, sxR - sxL + 8, 9);
      // Sparkling Frozen snowflake patterns on lower gown
      drawSnowflake(ctx, 13 + skirtSw * 0.52, skirtBotY - 12, 7.2, 'rgba(255, 255, 255, 0.88)', 1.3);
      drawSnowflake(ctx, -11 + skirtSw * 0.46, skirtBotY - 16, 5.2, 'rgba(226, 249, 255, 0.80)', 1.15);
      if (!compact) {
        drawSnowflake(ctx, 2 + skirtSw * 0.32, 4, 4.2, 'rgba(226, 249, 255, 0.65)', 1.05);
      }
      // Subtle glistening ice-glitter dots
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      [[-4, -12], [10, -10], [18, -2], [-16, 6], [6, 18], [20, 24]].forEach(function (pt) {
        if (pt[1] < skirtBotY - 6) {
          ctx.beginPath();
          ctx.arc(pt[0] + skirtSw * 0.32, pt[1], 1.25, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      ctx.restore();

      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      traceIceGown();
      ctx.stroke();
      return;
    }

    if (skin === 'aurora') {
      const skirtBotY = compact ? 29 : 49;
      const sxL = -36 + skirtSw * 0.62 - flare;
      const sxR = 36 + skirtSw * 0.62 + flare;
      const traceAuroraGown = function () {
        ctx.beginPath();
        ctx.moveTo(-17, -24);
        ctx.lineTo(17, -24);
        ctx.bezierCurveTo(26 + skirtSw * 0.25, 2, 34 + skirtSw * 0.45, skirtBotY - 12, sxR, skirtBotY - 1);
        ctx.quadraticCurveTo(14 + skirtSw * 0.52, skirtBotY + 5, 0 + skirtSw * 0.52, skirtBotY + 2);
        ctx.quadraticCurveTo(-16 + skirtSw * 0.52, skirtBotY + 6, sxL, skirtBotY - 1);
        ctx.bezierCurveTo(-33 + skirtSw * 0.42, skirtBotY - 12, -25 + skirtSw * 0.22, 2, -17, -24);
        ctx.closePath();
      };
      const gownGrad = ctx.createLinearGradient(-34, -24, 34, skirtBotY);
      gownGrad.addColorStop(0, '#f086b5');
      gownGrad.addColorStop(0.52, '#df6399');
      gownGrad.addColorStop(1, '#bd4278');
      ctx.fillStyle = gownGrad;
      traceAuroraGown();
      ctx.fill();

      ctx.save();
      traceAuroraGown();
      ctx.clip();
      // Deep rose-pink draped fold shadow on back/left pleats
      ctx.fillStyle = 'rgba(136, 30, 76, 0.22)';
      ctx.beginPath();
      ctx.moveTo(-22, -24);
      ctx.lineTo(-6, -24);
      ctx.lineTo(-14 + skirtSw * 0.45, skirtBotY + 8);
      ctx.lineTo(sxL - 8, skirtBotY + 8);
      ctx.closePath();
      ctx.fill();
      // Luminous satin light sheen down front folds
      ctx.fillStyle = 'rgba(255, 224, 238, 0.34)';
      ctx.beginPath();
      ctx.moveTo(2, -24);
      ctx.lineTo(14, -24);
      ctx.lineTo(24 + skirtSw * 0.5, skirtBotY + 6);
      ctx.lineTo(4 + skirtSw * 0.48, skirtBotY + 6);
      ctx.closePath();
      ctx.fill();
      // Crisp satin pleat drape lines
      ctx.strokeStyle = 'rgba(156, 44, 92, 0.36)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10, -10); ctx.quadraticCurveTo(-18 + skirtSw * 0.3, 18, -24 + skirtSw * 0.55, skirtBotY + 2);
      ctx.moveTo(10, -10); ctx.quadraticCurveTo(18 + skirtSw * 0.32, 18, 25 + skirtSw * 0.55, skirtBotY + 2);
      ctx.stroke();

      // Aurora's iconic lighter pastel blush-pink pointed V-peplum hip panels!
      const peplumGrad = ctx.createLinearGradient(-22, -24, 22, 6);
      peplumGrad.addColorStop(0, '#fbd0e3');
      peplumGrad.addColorStop(1, '#f1a1c6');
      ctx.fillStyle = peplumGrad;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.moveTo(-21, -24);
      ctx.lineTo(21, -24);
      ctx.quadraticCurveTo(25 + skirtSw * 0.16, -6, 22 + skirtSw * 0.22, 4);
      ctx.quadraticCurveTo(11 + skirtSw * 0.16, -6, 1.5 + skirtSw * 0.12, -13);
      ctx.quadraticCurveTo(-10 + skirtSw * 0.14, -5, -22 + skirtSw * 0.2, 4);
      ctx.quadraticCurveTo(-24 + skirtSw * 0.14, -6, -21, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      traceAuroraGown();
      ctx.stroke();
      return;
    }

    if (skin === 'wizard') {
      const skirtBotY = compact ? 15 : 22;
      const sxL = -26 + skirtSw * 0.52 - flare;
      const sxR = 27 + skirtSw * 0.52 + flare;

      // Gray pleated school skirt
      const tracePleats = function () {
        ctx.beginPath();
        ctx.moveTo(-19, -23);
        ctx.lineTo(19, -23);
        ctx.lineTo(sxR, skirtBotY);
        ctx.quadraticCurveTo(skirtSw * 0.5, skirtBotY + 3.5, sxL, skirtBotY);
        ctx.closePath();
      };
      const skGrad = ctx.createLinearGradient(sxL, -23, sxR, skirtBotY);
      skGrad.addColorStop(0, '#6e727b');
      skGrad.addColorStop(0.5, '#878b94');
      skGrad.addColorStop(1, '#71757f');
      ctx.fillStyle = skGrad;
      tracePleats();
      ctx.fill();
      ctx.save();
      tracePleats();
      ctx.clip();
      ctx.strokeStyle = 'rgba(46, 48, 56, 0.55)';
      ctx.lineWidth = 1.6;
      [-13, -6, 1, 8, 15].forEach(function (px, idx) {
        ctx.beginPath();
        ctx.moveTo(px, -23);
        ctx.lineTo(px + (idx - 2) * 3.8 + skirtSw * 0.5, skirtBotY + 2);
        ctx.stroke();
      });
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fillRect(6, -22, 10, skirtBotY + 24);
      ctx.restore();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.1;
      tracePleats();
      ctx.stroke();

      // Open black wizard robe front panels framing the pleated skirt
      const robeBotY = compact ? 23 : 42;
      ctx.fillStyle = '#23222b';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-22, -26);
      ctx.lineTo(-10, -26);
      ctx.quadraticCurveTo(-16 + skirtSw * 0.45, 6, -21 + skirtSw * 0.58, robeBotY);
      ctx.quadraticCurveTo(-30 + skirtSw * 0.62, robeBotY + 2, -38 + skirtSw * 0.68, robeBotY - 2);
      ctx.quadraticCurveTo(-33 + skirtSw * 0.3, -2, -22, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#272631';
      ctx.beginPath();
      ctx.moveTo(22, -26);
      ctx.lineTo(13, -26);
      ctx.quadraticCurveTo(18 + skirtSw * 0.4, 6, 22 + skirtSw * 0.5, robeBotY - 1);
      ctx.quadraticCurveTo(29 + skirtSw * 0.55, robeBotY + 2, 34 + skirtSw * 0.58, robeBotY - 3);
      ctx.quadraticCurveTo(31 + skirtSw * 0.25, -4, 22, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      return;
    }

    // Default blush-pink ruffled polka-dot skirt
    const sxL = -32 + skirtSw * 0.55 - flare;
    const sxR = 32 + skirtSw * 0.55 + flare;
    const skirtBotY = 12.5;
    const traceSkirtPath = function () {
      ctx.beginPath();
      ctx.moveTo(-21, -22);
      ctx.lineTo(21, -22);
      ctx.lineTo(sxR, skirtBotY - 2);
      const count = 6;
      const span = sxR - sxL;
      for (let i = count; i > 0; i--) {
        const x0 = sxL + (span * i) / count;
        const x1 = sxL + (span * (i - 1)) / count;
        const xm = (x0 + x1) * 0.5;
        ctx.quadraticCurveTo(xm, skirtBotY + 5.2, x1, skirtBotY - 1.5);
      }
      ctx.closePath();
    };

    ctx.fillStyle = '#f6c3d1';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.3;
    traceSkirtPath();
    ctx.fill();

    ctx.save();
    traceSkirtPath();
    ctx.clip();
    ctx.fillStyle = '#e3a2b5';
    ctx.beginPath();
    ctx.moveTo(-22, -22);
    ctx.lineTo(-5, -22);
    ctx.lineTo(-9 + skirtSw * 0.35, skirtBotY + 8);
    ctx.lineTo(sxL - 4, skirtBotY + 8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 250, 252, 0.78)';
    const dots = [
      [-17, -11, 2.5], [-3, -13, 2.4], [11, -10, 2.6], [22, -14, 2.2],
      [-22, -1, 2.7], [-9, -1, 2.6], [5, 0, 2.5], [19, -1, 2.7],
      [-15, 8, 2.4], [0, 8, 2.5], [14, 7.5, 2.5], [26, 7, 2.2]
    ];
    dots.forEach(function (d) {
      ctx.beginPath();
      ctx.arc(d[0] + skirtSw * (0.2 + (d[1] + 20) * 0.008), d[1], d[2], 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.strokeStyle = 'rgba(182, 112, 134, 0.36)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-11, -20); ctx.lineTo(-15 + skirtSw * 0.4, skirtBotY);
    ctx.moveTo(0, -20);   ctx.lineTo(0 + skirtSw * 0.45, skirtBotY);
    ctx.moveTo(11, -20);  ctx.lineTo(15 + skirtSw * 0.5, skirtBotY);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.3;
    traceSkirtPath();
    ctx.stroke();
  }

  function drawLydiaTorso(ctx, skin, shY, breath, items, sliding, swinging, ink) {
    const P = window.LydiaGame.Art.Primitives;
    const Rig2D = window.LydiaGame.Art.Rig2D;

    if (skin === 'rapunzel') {
      // Far-side puff shoulder cap tucked cleanly behind bodice edge
      drawPuffShoulder(ctx, 14, shY - 2, '#b669cf', '#ecc0e6', ink);

      ctx.save();
      ctx.translate(0, -22);
      ctx.scale(breath.chestScaleX, breath.chestScaleY);
      ctx.translate(0, 22);

      // Contoured purple princess corset bodice
      const traceBodice = function () {
        ctx.beginPath();
        ctx.moveTo(-21, -72);
        ctx.lineTo(21, -72);
        ctx.quadraticCurveTo(20, -44, 18, -22);
        ctx.quadraticCurveTo(0, -17, -18, -22);
        ctx.quadraticCurveTo(-20, -44, -21, -72);
        ctx.closePath();
      };
      const bodGrad = ctx.createLinearGradient(-20, -72, 20, -20);
      bodGrad.addColorStop(0, '#c06ed8');
      bodGrad.addColorStop(0.55, '#a24abf');
      bodGrad.addColorStop(1, '#84319f');
      ctx.fillStyle = bodGrad;
      traceBodice();
      ctx.fill();

      ctx.save();
      traceBodice();
      ctx.clip();
      // Soft square neckline showing Lydia's warm skin chest
      ctx.fillStyle = '#ffe2cb';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-10.5, -75, 21, 15.5, 4);
      ctx.fill();
      ctx.stroke();
      // Delicate white scalloped lace trim along square neckline
      ctx.strokeStyle = '#fff9fc';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-11, -59.5);
      ctx.lineTo(11, -59.5);
      ctx.stroke();
      // Center pastel-pink corset panel
      ctx.fillStyle = '#f0b3df';
      ctx.strokeStyle = '#8d3699';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-7.2, -59.2);
      ctx.lineTo(8.8, -59.2);
      ctx.lineTo(5.6, -21);
      ctx.lineTo(-4.0, -21);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Criss-cross magenta ribbon corset lacing
      ctx.strokeStyle = '#cc4b9a';
      ctx.lineWidth = 1.55;
      for (let i = 0; i < 4; i++) {
        const y0 = -54 + i * 7.8;
        const y1 = y0 + 7.0;
        const lx = -5.6 + i * 0.55;
        const rx = 7.2 - i * 0.55;
        ctx.beginPath();
        ctx.moveTo(lx, y0);
        ctx.lineTo(rx, y1);
        ctx.moveTo(rx, y0);
        ctx.lineTo(lx, y1);
        ctx.stroke();
      }
      // Subtle glossy highlight on bodice sides
      ctx.fillStyle = 'rgba(255, 240, 255, 0.22)';
      ctx.fillRect(10, -68, 8, 42);
      ctx.restore();

      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      traceBodice();
      ctx.stroke();

      // Tiny pink ribbon bow at neckline center
      ctx.save();
      ctx.translate(0.8, -57.2);
      ctx.fillStyle = '#f48ec5';
      ctx.strokeStyle = '#993473';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(-4.0, 0, 3.6, 2.2, -0.35, 0, Math.PI * 2);
      ctx.ellipse(4.0, 0, 3.6, 2.2, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffb8df';
      ctx.beginPath();
      ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (items.backpack && !sliding && !swinging) {
        ctx.strokeStyle = '#384c6b';
        ctx.lineWidth = 5.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-13, -71);
        ctx.lineTo(-15, -28);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (skin === 'elsa') {
      Rig2D.drawShoulderOutline(ctx, -14, shY, 6.4, ink, 1.95);
      ctx.save();
      ctx.translate(0, -22);
      ctx.scale(breath.chestScaleX, breath.chestScaleY);
      ctx.translate(0, 22);

      // Sheer pale ice-blue upper yoke + contoured turquoise-cyan sweetheart bodice
      const traceBodice = function () {
        ctx.beginPath();
        ctx.moveTo(-21, -72);
        ctx.lineTo(21, -72);
        ctx.quadraticCurveTo(20, -44, 17, -22);
        ctx.quadraticCurveTo(0, -18, -17, -22);
        ctx.quadraticCurveTo(-20, -44, -21, -72);
        ctx.closePath();
      };
      ctx.fillStyle = '#d4eefc';
      traceBodice();
      ctx.fill();

      ctx.save();
      traceBodice();
      ctx.clip();
      // Sparkling turquoise-cyan sweetheart gown bodice
      const iceBodGrad = ctx.createLinearGradient(-18, -62, 18, -20);
      iceBodGrad.addColorStop(0, '#4ed0f5');
      iceBodGrad.addColorStop(0.55, '#22a6d6');
      iceBodGrad.addColorStop(1, '#1484ba');
      ctx.fillStyle = iceBodGrad;
      ctx.beginPath();
      ctx.moveTo(-23, -55);
      ctx.quadraticCurveTo(-8, -67, 1.5, -56);
      ctx.quadraticCurveTo(10, -67, 23, -55);
      ctx.lineTo(23, -16);
      ctx.lineTo(-23, -16);
      ctx.closePath();
      ctx.fill();
      // Crisp frosty-white sweetheart neckline highlight
      ctx.strokeStyle = 'rgba(240, 252, 255, 0.90)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-22, -55);
      ctx.quadraticCurveTo(-8, -67, 1.5, -56);
      ctx.quadraticCurveTo(10, -67, 22, -55);
      ctx.stroke();
      // Crystalline diamond shimmer facets across bodice
      ctx.fillStyle = 'rgba(232, 251, 255, 0.34)';
      [[-8, -42], [4, -46], [10, -34], [-2, -32], [1, -24]].forEach(function (d) {
        ctx.beginPath();
        ctx.moveTo(d[0], d[1] - 4.2);
        ctx.lineTo(d[0] + 3.4, d[1]);
        ctx.lineTo(d[0], d[1] + 4.2);
        ctx.lineTo(d[0] - 3.4, d[1]);
        ctx.closePath();
        ctx.fill();
      });
      // Center snowy glint
      P.drawFourPointStar(ctx, 1.5, -45, 3.6, '#ffffff');
      ctx.restore();

      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      traceBodice();
      ctx.stroke();

      if (items.backpack && !sliding && !swinging) {
        ctx.strokeStyle = '#384c6b';
        ctx.lineWidth = 5.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-13, -71);
        ctx.lineTo(-15, -28);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (skin === 'aurora') {
      Rig2D.drawShoulderOutline(ctx, -14, shY, 6.2, ink, 1.95);
      ctx.save();
      ctx.translate(0, -22);
      ctx.scale(breath.chestScaleX, breath.chestScaleY);
      ctx.translate(0, 22);

      // Soft warm skin neckline above the off-shoulder collar
      ctx.fillStyle = '#ffe2cb';
      ctx.beginPath();
      ctx.moveTo(-16, -72);
      ctx.lineTo(16, -72);
      ctx.lineTo(18, -56);
      ctx.lineTo(-18, -56);
      ctx.closePath();
      ctx.fill();

      // Fitted deep rose-berry satin corset bodice with pointed Basque waist V!
      const traceAuroraBodice = function () {
        ctx.beginPath();
        ctx.moveTo(-20, -64);
        ctx.quadraticCurveTo(0, -56, 20, -64);
        ctx.quadraticCurveTo(19, -42, 16, -24);
        ctx.lineTo(1.5, -14);
        ctx.lineTo(-16, -24);
        ctx.quadraticCurveTo(-19, -42, -20, -64);
        ctx.closePath();
      };
      const bodGrad = ctx.createLinearGradient(-18, -64, 18, -16);
      bodGrad.addColorStop(0, '#e34b80');
      bodGrad.addColorStop(0.55, '#c42e64');
      bodGrad.addColorStop(1, '#981d49');
      ctx.fillStyle = bodGrad;
      traceAuroraBodice();
      ctx.fill();

      ctx.save();
      traceAuroraBodice();
      ctx.clip();
      // Subtle vertical corset princess seams & front satin highlight
      ctx.fillStyle = 'rgba(255, 212, 228, 0.24)';
      ctx.beginPath();
      ctx.moveTo(-4, -62); ctx.lineTo(8, -62); ctx.lineTo(5, -14); ctx.lineTo(-2, -14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(128, 20, 58, 0.45)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-9, -60); ctx.quadraticCurveTo(-8, -42, -6, -21);
      ctx.moveTo(10, -60); ctx.quadraticCurveTo(9, -42, 7, -21);
      ctx.moveTo(1.5, -56); ctx.lineTo(1.5, -15);
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.1;
      traceAuroraBodice();
      ctx.stroke();

      // Aurora's iconic crisp white/ivory off-shoulder winged V-collar!
      const traceCollar = function () {
        ctx.beginPath();
        ctx.moveTo(-25, -67);
        ctx.quadraticCurveTo(-13, -64, 1.5, -56);
        ctx.quadraticCurveTo(15, -64, 25, -67);
        ctx.quadraticCurveTo(23, -57, 17, -55);
        ctx.quadraticCurveTo(8, -55, 1.5, -49);
        ctx.quadraticCurveTo(-6, -55, -17, -55);
        ctx.quadraticCurveTo(-23, -57, -25, -67);
        ctx.closePath();
      };
      const colGrad = ctx.createLinearGradient(0, -68, 0, -49);
      colGrad.addColorStop(0, '#ffffff');
      colGrad.addColorStop(0.75, '#f9f2f6');
      colGrad.addColorStop(1, '#e8d4df');
      ctx.fillStyle = colGrad;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.85;
      traceCollar();
      ctx.fill();
      ctx.stroke();

      // Delicate golden choker necklace & tiny heart pendant at collarbone!
      ctx.strokeStyle = '#d99e1a';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-8.5, -72);
      ctx.quadraticCurveTo(1, -67.5, 9.5, -72);
      ctx.stroke();
      ctx.fillStyle = '#ffe169';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(1.2, -64.5);
      ctx.lineTo(4.6, -68.2);
      ctx.lineTo(1.2, -70.2);
      ctx.lineTo(-2.2, -68.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (items.backpack && !sliding && !swinging) {
        ctx.strokeStyle = '#384c6b';
        ctx.lineWidth = 5.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-13, -71);
        ctx.lineTo(-15, -28);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (skin === 'wizard') {
      Rig2D.drawShoulderOutline(ctx, -14, shY, 6.8, ink, 2.0);
      ctx.save();
      ctx.translate(0, -22);
      ctx.scale(breath.chestScaleX, breath.chestScaleY);
      ctx.translate(0, 22);

      // Gray knitted V-neck school sweater vest with natural shoulder slope
      const traceWizVest = function () {
        traceGarmentTorso(ctx, {
          topY: -74, botY: -20, neckHalfW: 10.0, shHalfW: 22.0, shDrop: 8.0,
          midHalfW: 21.4, hemHalfW: 20.4, ribH: 6.5, blouseOut: 1.4, hemArc: 2.0
        });
      };
      ctx.fillStyle = '#8e929b';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      traceWizVest();
      ctx.fill();
      ctx.stroke();
      ctx.save();
      traceWizVest();
      ctx.clip();
      ctx.fillStyle = '#777b84';
      ctx.fillRect(-25, -73, 14, 56);
      // Burgundy & gold hem stripe trim
      ctx.fillStyle = '#912432';
      ctx.fillRect(-24, -27.5, 48, 4.2);
      ctx.fillStyle = '#e5b73b';
      ctx.fillRect(-24, -23.5, 48, 2.8);
      // Crisp white collared shirt inside V-neck
      ctx.fillStyle = '#faf8f3';
      ctx.beginPath();
      ctx.moveTo(-10, -75);
      ctx.lineTo(13, -75);
      ctx.lineTo(2, -48);
      ctx.closePath();
      ctx.fill();
      // Burgundy & gold V-neck sweater trim
      ctx.strokeStyle = '#912432';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-11, -74);
      ctx.lineTo(2, -47);
      ctx.lineTo(14, -74);
      ctx.stroke();
      ctx.strokeStyle = '#e5b73b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-13.5, -74);
      ctx.lineTo(2, -43.5);
      ctx.lineTo(16.5, -74);
      ctx.stroke();
      // White shirt collar wings
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-10, -73);
      ctx.lineTo(-1, -66);
      ctx.lineTo(-7, -60);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(13, -73);
      ctx.lineTo(4, -66);
      ctx.lineTo(10, -60);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Burgundy & gold striped school tie
      ctx.fillStyle = '#912432';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-1.8, -68);
      ctx.lineTo(4.6, -68);
      ctx.lineTo(5.6, -50);
      ctx.lineTo(1.5, -45);
      ctx.lineTo(-2.8, -50);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#e5b73b';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-2.2, -62.5); ctx.lineTo(5.0, -65.2);
      ctx.moveTo(-2.6, -56.5); ctx.lineTo(5.3, -59.5);
      ctx.moveTo(-2.4, -50.8); ctx.lineTo(5.4, -53.6);
      ctx.stroke();
      ctx.restore();

      // Open black wizard robe lapels on left & right shoulders
      ctx.fillStyle = '#24232c';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-24, -74);
      ctx.lineTo(-9, -73);
      ctx.lineTo(-7, -56);
      ctx.lineTo(-12, -20);
      ctx.lineTo(-24, -20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#292832';
      ctx.beginPath();
      ctx.moveTo(24, -74);
      ctx.lineTo(12, -73);
      ctx.lineTo(11, -56);
      ctx.lineTo(15, -20);
      ctx.lineTo(24, -20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Twin black robe frog-clasp closures
      ctx.strokeStyle = '#0e0d12';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      [-60, -51].forEach(function (cy) {
        ctx.beginPath();
        ctx.moveTo(-9, cy);
        ctx.lineTo(11, cy);
        ctx.stroke();
        ctx.fillStyle = '#3b3a47';
        ctx.beginPath();
        ctx.arc(-8, cy, 2.0, 0, Math.PI * 2);
        ctx.arc(10, cy, 2.0, 0, Math.PI * 2);
        ctx.fill();
      });

      // Miniature red-and-gold house shield crest on chest
      ctx.save();
      ctx.translate(16.5, -49);
      ctx.fillStyle = '#9b2432';
      ctx.strokeStyle = '#e5b73b';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-4.8, -5.2);
      ctx.lineTo(4.8, -5.2);
      ctx.lineTo(4.5, 1.5);
      ctx.quadraticCurveTo(0, 6.2, -4.5, 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f5d25c';
      ctx.beginPath();
      ctx.arc(0, -1, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (items.backpack && !sliding && !swinging) {
        ctx.strokeStyle = '#384c6b';
        ctx.lineWidth = 5.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-13, -71);
        ctx.lineTo(-15, -28);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // Default pastel lavender-pink crewneck sweatshirt torso
    const sweatMain = '#edd8ee';
    const sweatShade = '#d6badb';
    const sweatRib = '#e0c2e5';
    Rig2D.drawShoulderOutline(ctx, -14, shY, 6.8, ink, 2.0);
    ctx.save();
    ctx.translate(0, -22);
    ctx.scale(breath.chestScaleX, breath.chestScaleY);
    ctx.translate(0, 22);

    drawFillStrokeThenClip(ctx, function () {
      traceGarmentTorso(ctx, {
        topY: -75, botY: -20, neckHalfW: 10.0, shHalfW: 23.0, shDrop: 8.5,
        midHalfW: 22.4, hemHalfW: 20.6, ribH: 7.5, blouseOut: 2.2, hemArc: 2.3
      });
    }, sweatMain, ink, 2.3, function () {
      ctx.fillStyle = sweatShade;
      ctx.fillRect(-26, -76, 15, 60);
      ctx.fillStyle = 'rgba(255, 248, 255, 0.42)';
      ctx.fillRect(10, -72, 14, 44);
      ctx.fillStyle = sweatRib;
      ctx.fillRect(-25, -27.5, 50, 11);
      ctx.strokeStyle = 'rgba(148, 112, 156, 0.38)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-24, -27.5);
      ctx.quadraticCurveTo(0, -25.8, 24, -27.5);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(148, 112, 156, 0.25)';
      ctx.lineWidth = 1.05;
      for (let rx = -17; rx <= 17; rx += 4.5) {
        ctx.beginPath(); ctx.moveTo(rx, -26.8); ctx.lineTo(rx, -18.5); ctx.stroke();
      }
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.fillStyle = sweatRib;
      ctx.beginPath();
      ctx.ellipse(2, -74.5, 12.5, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    ctx.fillStyle = '#faf3fa';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(2, -74, 9.0, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Backpack strap sits behind the bunny patch so patch stays clearly visible
    if (items.backpack && !sliding && !swinging) {
      ctx.strokeStyle = '#384c6b';
      ctx.lineWidth = 5.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-13, -72);
      ctx.lineTo(-15, -28);
      ctx.stroke();
    }

    drawBunnyPatch(ctx, 5.2, -46.8, 0.96);
    ctx.restore();
  }

  function drawLydiaHeadBackHair(ctx, skin, hairLag, crownLagX, hairColor, hairGloss, ink) {
    if (skin === 'classic') {
      // Side-swept dark back hair draping softly behind ear & shoulder
      ctx.fillStyle = hairColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-2, -113, 30.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Natural half-up crown volume (soft gathered curve tucked snugly — NO twin buns)
      ctx.fillStyle = hairColor;
      ctx.beginPath();
      ctx.ellipse(-7 + crownLagX, -129.5, 22, 10.5, -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = hairGloss;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-4, -119, 21.5, Math.PI + 0.32, -0.55);
      ctx.stroke();

      // Soft sweeping side-back hair strand draping gracefully over back shoulder
      ctx.fillStyle = hairColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-24, -108);
      ctx.bezierCurveTo(-34, -90, -29 + hairLag * 0.45, -72, -20 + hairLag * 0.55, -56);
      ctx.quadraticCurveTo(-15 + hairLag * 0.35, -58, -14 + hairLag * 0.2, -74);
      ctx.quadraticCurveTo(-16, -94, -13, -104);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny dusty-lavender hair-tie accent peeking on half-up side tuck
      ctx.fillStyle = '#cfa0c4';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(-21, -121.5, 3.8, 2.3, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      return;
    }

    if (skin === 'rapunzel') {
      const goldDome = ctx.createLinearGradient(-28, -144, 24, -82);
      goldDome.addColorStop(0, '#fbe16a');
      goldDome.addColorStop(0.55, '#f2c13a');
      goldDome.addColorStop(1, '#d9981c');
      ctx.fillStyle = goldDome;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-2, -113, 30.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Thick sunlit golden back-shoulder lock framing ear
      ctx.fillStyle = '#efc036';
      ctx.beginPath();
      ctx.moveTo(-25, -108);
      ctx.bezierCurveTo(-37, -88, -35 + hairLag * 0.45, -66, -24 + hairLag * 0.5, -50);
      ctx.quadraticCurveTo(-14 + hairLag * 0.25, -54, -15, -80);
      ctx.quadraticCurveTo(-16, -96, -14, -106);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      return;
    }

    if (skin === 'elsa') {
      const platGrad = ctx.createLinearGradient(-28, -146, 26, -82);
      platGrad.addColorStop(0, '#fcf6df');
      platGrad.addColorStop(0.55, '#f0e3bb');
      platGrad.addColorStop(1, '#dac894');
      ctx.fillStyle = platGrad;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-2, -113, 30.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Elsa's sculpted swept-back high platinum wave crest (quiff)
      ctx.fillStyle = '#f8f0d4';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-24, -124);
      ctx.bezierCurveTo(-24 + crownLagX * 0.4, -146, 6 + crownLagX * 0.5, -150, 20, -135);
      ctx.bezierCurveTo(25, -128, 22, -120, 12, -122);
      ctx.quadraticCurveTo(-6, -128, -24, -124);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14, -136);
      ctx.quadraticCurveTo(0, -144, 12, -136);
      ctx.stroke();
      return;
    }

    if (skin === 'aurora') {
      // Sunlit golden-blonde hair dome + lush curled shoulder lock framing behind ear
      const aurDome = ctx.createLinearGradient(-28, -146, 26, -82);
      aurDome.addColorStop(0, '#ffe470');
      aurDome.addColorStop(0.55, '#f5c334');
      aurDome.addColorStop(1, '#d6951a');
      ctx.fillStyle = aurDome;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-2, -113, 30.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Curled golden shoulder ringlet lock behind ear
      ctx.fillStyle = '#f3bf32';
      ctx.beginPath();
      ctx.moveTo(-24, -108);
      ctx.bezierCurveTo(-38, -90, -37 + hairLag * 0.4, -70, -25 + hairLag * 0.45, -56);
      ctx.quadraticCurveTo(-15 + hairLag * 0.25, -58, -16, -78);
      ctx.quadraticCurveTo(-16, -94, -14, -106);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      return;
    }

    if (skin === 'wizard') {
      const chestGrad = ctx.createLinearGradient(-30, -144, 28, -80);
      chestGrad.addColorStop(0, '#ab7d4c');
      chestGrad.addColorStop(0.55, '#8c6239');
      chestGrad.addColorStop(1, '#6b4726');
      ctx.fillStyle = chestGrad;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-2, -113, 32.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Fluffy wavy curls framing ear & back shoulder
      ctx.fillStyle = '#855c34';
      ctx.beginPath();
      ctx.moveTo(-25, -112);
      ctx.bezierCurveTo(-39, -98, -36 + hairLag * 0.35, -78, -28 + hairLag * 0.45, -62);
      ctx.bezierCurveTo(-22 + hairLag * 0.3, -52, -13 + hairLag * 0.2, -56, -13, -76);
      ctx.quadraticCurveTo(-15, -96, -13, -108);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      return;
    }

    // Default rainbow dome
    const traceHeadBackHair = function () {
      ctx.beginPath();
      ctx.arc(-2, -113, 30.2, 0, Math.PI * 2);
    };
    ctx.fillStyle = '#f2cf7e';
    traceHeadBackHair();
    ctx.fill();
    ctx.save();
    traceHeadBackHair();
    ctx.clip();
    fillFlowingRainbowBands(ctx, LYDIA_RAINBOW_BANDS, -33, 30, -144, -82, hairLag * 0.2);
    ctx.restore();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    traceHeadBackHair();
    ctx.stroke();
  }

  function drawLydiaHeadFrontHair(ctx, skin, hairLag, hairColor, hairGloss, ink) {
    const P = window.LydiaGame.Art.Primitives;
    if (skin === 'classic') {
      // Delicate soft forward hair strand framing far cheek edge
      ctx.fillStyle = hairColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(24.0, -114);
      ctx.bezierCurveTo(30.5, -100, 29.8 + hairLag * 0.12, -85, 21.8 + hairLag * 0.18, -73);
      ctx.quadraticCurveTo(23.5 + hairLag * 0.1, -83, 23.0, -96);
      ctx.quadraticCurveTo(23.8, -106, 20.8, -112);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Seamless top hair cap + silky straight-across blunt forehead bangs
      ctx.fillStyle = hairColor;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(-1.5, -114, 29.8, Math.PI - 0.12, 0.04, false);
      ctx.quadraticCurveTo(28.0, -111.0, 24.5, -111.0);
      ctx.quadraticCurveTo(19.5, -110.5, 17.5, -110.8);
      ctx.quadraticCurveTo(16.6, -113.4, 15.8, -110.8);
      ctx.quadraticCurveTo(9.0, -110.2, 6.2, -110.7);
      ctx.quadraticCurveTo(5.3, -113.2, 4.5, -110.7);
      ctx.quadraticCurveTo(-2.5, -110.3, -5.8, -110.9);
      ctx.quadraticCurveTo(-6.6, -113.3, -7.4, -110.9);
      ctx.quadraticCurveTo(-17.8, -110.2, -22.2, -103.2);
      ctx.quadraticCurveTo(-28.0, -105.8, -30.6, -109.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glossy soft highlight band across the blunt bangs
      ctx.strokeStyle = hairGloss;
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12.5, -120.2);
      ctx.quadraticCurveTo(5, -122.4, 19.5, -119.8);
      ctx.stroke();
      return;
    }

    if (skin === 'rapunzel') {
      // Soft far-cheek cascading golden lock
      ctx.fillStyle = '#f3c33a';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(23.5, -115);
      ctx.bezierCurveTo(32.5, -100, 32.0 + hairLag * 0.14, -84, 23.0 + hairLag * 0.2, -71);
      ctx.quadraticCurveTo(25.2 + hairLag * 0.1, -83, 24.4, -96);
      ctx.quadraticCurveTo(24.8, -106, 21.0, -112);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Seamless voluminous side-parted sunlit golden top hair (zero forehead gap!)
      const traceGoldTop = function () {
        ctx.beginPath();
        ctx.arc(-1.5, -114, 30.8, Math.PI - 0.14, 0.08, false);
        ctx.quadraticCurveTo(26.5, -106.5, 22.0, -110.0);
        ctx.quadraticCurveTo(15.5, -120.5, 5.5, -124.0);
        ctx.quadraticCurveTo(-7.5, -120.0, -20.0, -106.0);
        ctx.quadraticCurveTo(-27.0, -105.0, -31.8, -109.5);
        ctx.closePath();
      };
      const topGrad = ctx.createLinearGradient(-28, -142, 26, -108);
      topGrad.addColorStop(0, '#fae26c');
      topGrad.addColorStop(0.55, '#f2c13a');
      topGrad.addColorStop(1, '#e19f20');
      ctx.fillStyle = topGrad;
      traceGoldTop();
      ctx.fill();
      ctx.save();
      traceGoldTop();
      ctx.clip();
      ctx.strokeStyle = 'rgba(176, 112, 16, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(5.5, -124.0);
      ctx.quadraticCurveTo(4.0, -132.0, 2.0, -140.0);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 253, 220, 0.72)';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-16.0, -121.0);
      ctx.quadraticCurveTo(-5.0, -131.0, 4.0, -129.0);
      ctx.moveTo(10.0, -128.0);
      ctx.quadraticCurveTo(17.5, -126.5, 22.5, -118.0);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.0;
      traceGoldTop();
      ctx.stroke();

      // Luminous golden strand curving softly past near ear/temple
      ctx.fillStyle = '#f4c642';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-22.5, -112);
      ctx.bezierCurveTo(-30.5, -102, -29.5 + hairLag * 0.14, -89, -20.5 + hairLag * 0.2, -79);
      ctx.quadraticCurveTo(-22.0, -92, -18.5, -106);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      P.drawFourPointStar(ctx, -12.0, -130.5, 3.0, '#fffdf2');
      P.drawFourPointStar(ctx, 18.0, -124.0, 2.5, '#fffdf2');
      return;
    }

    if (skin === 'elsa') {
      // Delicate far-temple platinum wisp
      ctx.fillStyle = '#f3e7c2';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(23.5, -116);
      ctx.quadraticCurveTo(28.5, -108, 25.0, -100);
      ctx.quadraticCurveTo(23.5, -108, 20.5, -114);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Seamless swept-back platinum-blonde hairline (zero forehead gap!)
      const traceElsaTop = function () {
        ctx.beginPath();
        ctx.arc(-1.5, -114, 30.5, Math.PI - 0.12, 0.08, false);
        ctx.quadraticCurveTo(26.0, -107.0, 21.8, -110.0);
        ctx.quadraticCurveTo(13.5, -121.0, 2.0, -124.2);
        ctx.quadraticCurveTo(-11.0, -121.0, -21.0, -106.5);
        ctx.quadraticCurveTo(-27.0, -105.5, -31.5, -109.5);
        ctx.closePath();
      };
      const elsaTopGrad = ctx.createLinearGradient(-28, -142, 26, -110);
      elsaTopGrad.addColorStop(0, '#fdf7e1');
      elsaTopGrad.addColorStop(0.55, '#f0e2b9');
      elsaTopGrad.addColorStop(1, '#decb98');
      ctx.fillStyle = elsaTopGrad;
      traceElsaTop();
      ctx.fill();
      ctx.save();
      traceElsaTop();
      ctx.clip();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = 3.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-16.0, -122.0);
      ctx.quadraticCurveTo(-4.0, -132.5, 10.0, -130.0);
      ctx.moveTo(8.0, -126.0);
      ctx.quadraticCurveTo(16.0, -125.0, 21.5, -117.5);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(176, 152, 106, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-4.0, -124.0);
      ctx.quadraticCurveTo(4.0, -134.0, 14.0, -135.0);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.0;
      traceElsaTop();
      ctx.stroke();

      // Iconic thick platinum-blonde over-the-shoulder side braid
      drawElsaBraid(ctx, {
        x: -20.5,
        y: -102,
        length: 56,
        halfW: 6.8,
        curveX: 11,
        swayX: hairLag * 0.36,
        links: 8
      });
      return;
    }

    if (skin === 'aurora') {
      // Far-cheek sunlit golden curled lock
      ctx.fillStyle = '#f2be32';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(22.5, -116);
      ctx.bezierCurveTo(32.5, -104, 31.0 + hairLag * 0.14, -89, 23.5 + hairLag * 0.2, -77);
      ctx.quadraticCurveTo(21.0 + hairLag * 0.1, -88, 23.0, -98);
      ctx.quadraticCurveTo(23.5, -107, 19.5, -113);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Seamless sunlit golden crown hairline + iconic Aurora curled bangs swoop (zero forehead gap!)
      const traceAuroraTop = function () {
        ctx.beginPath();
        ctx.arc(-1.5, -114, 30.8, Math.PI - 0.14, 0.10, false);
        // Sculpted plump curled bang wave sweeping gracefully right-to-left across forehead
        ctx.bezierCurveTo(29.5, -110, 26.5, -103, 18.5, -106);
        ctx.quadraticCurveTo(10.0, -113, 2.0, -117);
        ctx.quadraticCurveTo(-8.5, -114, -17.5, -104);
        ctx.quadraticCurveTo(-24.5, -102, -31.8, -109.5);
        ctx.closePath();
      };
      const aurTopGrad = ctx.createLinearGradient(-28, -144, 28, -104);
      aurTopGrad.addColorStop(0, '#ffea7a');
      aurTopGrad.addColorStop(0.5, '#f7c838');
      aurTopGrad.addColorStop(1, '#dd9e1e');
      ctx.fillStyle = aurTopGrad;
      traceAuroraTop();
      ctx.fill();
      ctx.save();
      traceAuroraTop();
      ctx.clip();
      // Glossy sunlit highlight wave along Aurora's curled bangs
      ctx.strokeStyle = 'rgba(255, 253, 224, 0.78)';
      ctx.lineWidth = 3.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14.0, -122.0);
      ctx.quadraticCurveTo(2.0, -132.0, 18.0, -122.0);
      ctx.moveTo(6.0, -116.5);
      ctx.quadraticCurveTo(16.0, -118.0, 23.0, -111.0);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.0;
      traceAuroraTop();
      ctx.stroke();

      // Sculpted curled golden bang swirl curl on the right temple (Aurora's trademark curl!)
      ctx.fillStyle = '#fad044';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(10.5, -118.5);
      ctx.bezierCurveTo(20.5, -126.5, 31.0, -118.5, 27.5, -109.0);
      ctx.bezierCurveTo(24.8, -103.5, 16.5, -104.5, 15.5, -110.0);
      ctx.quadraticCurveTo(19.5, -112.0, 20.5, -114.5);
      ctx.quadraticCurveTo(16.0, -116.5, 10.5, -118.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Tiny spiral crease inside bang curl
      ctx.strokeStyle = '#c88714';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(21.0, -111.8, 3.2, -0.4, Math.PI * 1.15);
      ctx.stroke();

      // Near-side golden curly framing lock
      ctx.fillStyle = '#f5c334';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-22.5, -109);
      ctx.bezierCurveTo(-30.5, -96, -29.5 + hairLag * 0.25, -80, -21.5 + hairLag * 0.3, -68);
      ctx.quadraticCurveTo(-15.5 + hairLag * 0.16, -78, -17.0, -92);
      ctx.quadraticCurveTo(-17.5, -102, -16.0, -107);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Iconic Royal Golden Sleeping Beauty Pointed Princess Tiara Crown!
      ctx.save();
      ctx.translate(1.5, -135.5);
      ctx.rotate(0.06);
      const crownGrad = ctx.createLinearGradient(-18, -22, 18, 4);
      crownGrad.addColorStop(0, '#fff29e');
      crownGrad.addColorStop(0.45, '#fbd248');
      crownGrad.addColorStop(1, '#d89b1a');
      const traceAuroraCrown = function () {
        ctx.beginPath();
        ctx.moveTo(-17.5, 2.5);
        ctx.quadraticCurveTo(-19.5, -4.5, -15.5, -10.5);
        ctx.quadraticCurveTo(-11.0, -9.5, -8.5, -6.5);
        ctx.quadraticCurveTo(-4.5, -16.5, 0, -21.5);
        ctx.quadraticCurveTo(4.5, -16.5, 8.5, -6.5);
        ctx.quadraticCurveTo(11.0, -9.5, 15.5, -10.5);
        ctx.quadraticCurveTo(19.5, -4.5, 17.5, 2.5);
        ctx.quadraticCurveTo(0, 6.2, -17.5, 2.5);
        ctx.closePath();
      };
      ctx.fillStyle = crownGrad;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.65;
      ctx.lineJoin = 'round';
      traceAuroraCrown();
      ctx.fill();
      ctx.stroke();
      // Delicate rose-pink oval gem & golden specular glint at center peak
      ctx.fillStyle = '#e84a86';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.ellipse(0, -5.5, 3.0, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(-0.9, -7.0, 1.0, 0, Math.PI * 2);
      ctx.fill();
      P.drawFourPointStar(ctx, 0, -17.0, 3.0, '#fffef2');
      ctx.restore();
      return;
    }

    if (skin === 'wizard') {
      // Wavy far-cheek chestnut lock
      ctx.fillStyle = '#8d6238';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(23.5, -115);
      ctx.bezierCurveTo(33.5, -102, 31.5 + hairLag * 0.12, -88, 25.0 + hairLag * 0.18, -73);
      ctx.quadraticCurveTo(21.5 + hairLag * 0.1, -84, 24.0, -96);
      ctx.quadraticCurveTo(24.5, -106, 20.5, -112);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Seamless voluminous chestnut crown + soft wispy Hermione bangs (zero hairline gap!)
      const traceWizHair = function () {
        ctx.beginPath();
        ctx.arc(-1.5, -114.5, 31.0, Math.PI - 0.16, 0.05, false);
        ctx.quadraticCurveTo(28.5, -111.0, 24.8, -111.0);
        ctx.quadraticCurveTo(19.0, -110.2, 16.5, -111.2);
        ctx.quadraticCurveTo(14.8, -114.0, 13.6, -111.0);
        ctx.quadraticCurveTo(7.0, -110.0, 3.8, -111.2);
        ctx.quadraticCurveTo(2.4, -114.2, 1.2, -111.2);
        ctx.quadraticCurveTo(-5.8, -110.0, -8.8, -111.0);
        ctx.quadraticCurveTo(-17.8, -110.0, -23.0, -102.5);
        ctx.quadraticCurveTo(-29.0, -105.0, -32.2, -109.2);
        ctx.closePath();
      };
      const topGrad = ctx.createLinearGradient(-28, -144, 26, -108);
      topGrad.addColorStop(0, '#b58652');
      topGrad.addColorStop(0.55, '#91663c');
      topGrad.addColorStop(1, '#714d2a');
      ctx.fillStyle = topGrad;
      traceWizHair();
      ctx.fill();
      ctx.save();
      traceWizHair();
      ctx.clip();
      ctx.strokeStyle = 'rgba(224, 186, 126, 0.58)';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14, -124);
      ctx.quadraticCurveTo(3, -128, 19, -121);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(84, 52, 24, 0.28)';
      ctx.lineWidth = 1.6;
      [-4, 8, 18].forEach(function (bx) {
        ctx.beginPath();
        ctx.moveTo(bx, -128);
        ctx.quadraticCurveTo(bx - 1, -118, bx + 1, -111);
        ctx.stroke();
      });
      ctx.restore();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.0;
      traceWizHair();
      ctx.stroke();

      // Wavy near-side chestnut curl framing back ear edge
      ctx.fillStyle = '#92673d';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-18.5, -112);
      ctx.bezierCurveTo(-28, -100, -29 + hairLag * 0.2, -84, -22 + hairLag * 0.3, -68);
      ctx.quadraticCurveTo(-15 + hairLag * 0.16, -74, -16, -92);
      ctx.quadraticCurveTo(-14, -104, -18.5, -112);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      return;
    }

    // Default rainbow princess front hair, side braids & tiara
    // Far-side woven rainbow braid with tangerine-orange butterfly clip
    drawRainbowBraid(ctx, {
      x: 23.5,
      y: -111,
      length: 58,
      halfW: 5.0,
      swayX: hairLag * 0.25,
      clipColor: '#ff8224',
      clipInner: '#ffbe6b',
      colorOffset: 2
    });

    // Seamless parted golden-rainbow top hair cap sweeping off forehead (zero hairline gap!)
    const traceTopHair = function () {
      ctx.beginPath();
      ctx.arc(-1.5, -114, 30.2, Math.PI - 0.14, 0.06, false);
      ctx.quadraticCurveTo(26.0, -106.0, 22.0, -108.5);
      ctx.quadraticCurveTo(15.0, -118.5, 6.0, -123.5);
      ctx.quadraticCurveTo(-7.0, -118.5, -19.5, -105.0);
      ctx.quadraticCurveTo(-26.5, -104.5, -31.2, -109.8);
      ctx.closePath();
    };
    ctx.fillStyle = '#f2cf7e';
    traceTopHair();
    ctx.fill();

    ctx.save();
    traceTopHair();
    ctx.clip();
    // Iconic pastel-pink crown-part glow right beneath the center of the tiara
    ctx.fillStyle = '#ff9ec9';
    ctx.beginPath();
    ctx.ellipse(5.5, -128.0, 14.5, 9.2, 0.05, 0, Math.PI * 2);
    ctx.fill();
    // Sunny yellow & mint-aqua streaks sweeping gracefully into both side braids
    ctx.fillStyle = '#f9e45b';
    ctx.beginPath();
    ctx.moveTo(-2, -142);
    ctx.quadraticCurveTo(-18, -126, -30, -105);
    ctx.lineTo(-21, -103);
    ctx.quadraticCurveTo(-11, -120, 4, -138);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(10, -142);
    ctx.quadraticCurveTo(21, -128, 29, -106);
    ctx.lineTo(22, -104);
    ctx.quadraticCurveTo(16, -120, 6, -138);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#80dbd8';
    ctx.beginPath();
    ctx.moveTo(-14, -142);
    ctx.quadraticCurveTo(-24, -128, -33, -108);
    ctx.lineTo(-26, -106);
    ctx.quadraticCurveTo(-18, -124, -8, -140);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(15, -140);
    ctx.quadraticCurveTo(24, -126, 30, -106);
    ctx.lineTo(26, -104);
    ctx.quadraticCurveTo(20, -122, 11, -138);
    ctx.closePath();
    ctx.fill();
    // Subtle soft part line & glossy hair highlights
    ctx.strokeStyle = '#c4896b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(6.0, -123.5);
    ctx.quadraticCurveTo(5.6, -130.0, 4.5, -136.0);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14.5, -122.0);
    ctx.quadraticCurveTo(-4, -129.0, 3.0, -127.0);
    ctx.moveTo(10.0, -126.5);
    ctx.quadraticCurveTo(17.5, -125.5, 22.0, -118.0);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.0;
    traceTopHair();
    ctx.stroke();

    // Near-side woven rainbow braid with magenta-pink butterfly clip
    drawRainbowBraid(ctx, {
      x: -21.5,
      y: -110,
      length: 62,
      halfW: 5.6,
      swayX: hairLag * 0.45,
      clipColor: '#e82c8b',
      clipInner: '#ff8ec6',
      colorOffset: 0
    });

    // Sparkling silver & hot-pink jeweled princess tiara
    drawPrincessTiara(ctx, 2.5, -132, 0.04);
  }

  function drawLydia(ctx, state, t, carriedItems) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Props = window.LydiaGame.Art.Props;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;

    const lydia = state.lydia;
    if (lydia.animState === 'inCar' || (state.phase === 'complete' && !lydia.sleepInBed)) return;
    if (lydia.animState === 'sleep' && !lydia.sleepInBed) return;
    if (lydia.animState === 'bath' && !lydia.inBathtub) return;

    const skin = (state && state.skin) || (lydia && lydia.skin) || 'classic';
    const isClassic = skin === 'classic';

    const items = carriedItems || {};
    const walking = lydia.animState === 'walk';
    const picking = lydia.animState === 'pickup';
    const happy = lydia.animState === 'happy';
    const eating = lydia.animState === 'eat';
    const seatedDinner = eating && items.eatFood === 'dumpling';
    if (seatedDinner && !lydia.seatedAtTable) return;
    const drinking = lydia.animState === 'drink';
    const brushing = lydia.animState === 'brush';
    const bathing = lydia.animState === 'bath';
    const sleeping = lydia.animState === 'sleep';
    const eyesAsleep = sleeping && (lydia.sleepEyesClosed !== false);
    const sliding = lydia.animState === 'slide';
    const swinging = lydia.animState === 'swing';
    const hairSwinging = lydia.animState === 'hairSwing';

    const speech = Skel.getSpeakerSpeech(state, 'lydia');
    const breath = Skel.getBreathing(t, 0.2);
    const talk = Skel.getTalkingMotion(speech, t, 0.4);
    const motion = lydia.motion || { speedNorm: 0, lean: 0, hairLag: 0, skirtSway: 0 };

    const dirSign = lydia.faceDir >= 0 ? 1 : -1;
    let drawX = lydia.x;
    let drawY = seatedDinner ? (C.WALK_Y - 14) : C.WALK_Y;
    if (sliding) {
      const p = Math.min(1, lydia.animTimer / 1.1);
      drawX = 258 + p * 90;
      drawY = 445 + p * 145;
    }

    const blink = eyesAsleep || (t % 3.4) > 3.26;
    const swingAng = Math.sin(t * 5.2) * 0.42;

    const groundY = -10;
    const walkGait = walking
      ? Skel.computeWalkGait(lydia.walkPhase, {
          preset: 'child',
          strideLen: 20,
          liftHeight: 13,
          groundY: groundY,
          pelvisBase: 2.8,
          pelvisAmp: 6.5,
          forwardDir: 1,
          farHandCenterX: 14,
          nearHandCenterX: -12,
          farSwingAmp: 18,
          nearSwingAmp: 20,
          handY: -26,
          farArmLiftFwd: 8,
          nearArmLiftFwd: 9,
          armLiftBack: 0,
          torsoLean: 0
        })
      : null;

    // 1. Target pelvis vertical motion (standing legs relaxed & straight; walk/pickup crouch bend smoothly!)
    let targetPelvisDrop = breath.chestRise * 0.28 + talk.torsoBounce * 0.3;
    if (walkGait) {
      targetPelvisDrop = walkGait.pelvisDrop;
    } else if (picking) {
      const p = Math.max(0, Math.min(1, lydia.animTimer / 0.48));
      targetPelvisDrop = 1.0 + Math.sin(p * Math.PI) * 14;
    } else if (happy) {
      targetPelvisDrop = -Math.abs(Math.sin(t * 7)) * 9;
    } else if (sliding || swinging || hairSwinging || sleeping) {
      targetPelvisDrop = 0;
    }

    // 2. Target foot positions (far leg +6 directly under hip when standing, near leg -6)
    const targetFarFoot = walkGait
      ? walkGait.farFoot
      : sliding
      ? { x: 22, y: -26, footAngle: 0.22 }
      : swinging || hairSwinging
      ? { x: 18, y: -24, footAngle: 0.16 }
      : happy
      ? { x: 6, y: groundY - Math.abs(Math.sin(t * 7)) * 6, footAngle: 0.08 }
      : { x: 6, y: groundY, footAngle: 0 };

    const targetNearFoot = walkGait
      ? walkGait.nearFoot
      : sliding
      ? { x: 15, y: -23, footAngle: 0.2 }
      : swinging || hairSwinging
      ? { x: 11, y: -21, footAngle: 0.15 }
      : happy
      ? { x: -6, y: groundY - Math.abs(Math.sin(t * 7)) * 6, footAngle: -0.04 }
      : { x: -6, y: groundY, footAngle: 0 };

    // Subtle cursor look-tracking when idle
    let lookX = 0;
    let lookY = 0;
    if (state.pointer && state.pointer.active && lydia.animState === 'idle' && !speech.talking && !sliding && !swinging && !hairSwinging && !sleeping) {
      const pdx = (state.pointer.x - drawX) * dirSign;
      const pdy = state.pointer.y - (drawY - 170);
      const dist = Math.hypot(pdx, pdy) || 1;
      lookX = Math.max(-1.7, Math.min(1.7, (pdx / dist) * 1.9));
      lookY = Math.max(-1.1, Math.min(1.1, (pdy / dist) * 1.2));
    }

    // 3. Target torso, head & arm kinematics in torso-local coords
    const targetTorsoTilt = sleeping
      ? 0
      : motion.lean + talk.torsoLean + (picking ? 0.16 : 0) + (eating || drinking ? 0.05 : 0);
    const targetHeadAngle = sleeping ? 0 : (breath.headTilt + talk.headNod + lookY * 0.03);
    const armSwing = walkGait ? walkGait.armSwing : 0;

    const poseId = (lydia && lydia.poseId) || 'lydia';
    const activeEgg = getActiveSkinEgg(state);
    const isCaster = !activeEgg || !activeEgg.casterId || activeEgg.casterId === poseId;
    const handCasting = Boolean(activeEgg && isCaster && (
      (skin === 'elsa' && activeEgg.kind === 'elsa' && (activeEgg.phase === 'cast' || activeEgg.phase === 'wrap')) ||
      (skin === 'aurora' && activeEgg.kind === 'aurora' && (activeEgg.phase === 'cast' || activeEgg.phase === 'wrap')) ||
      (skin === 'rainbow' && activeEgg.kind === 'rainbow' && activeEgg.phase !== 'release')
    ));
    const bombCastActive = Boolean(activeEgg && isCaster && skin === 'classic' && activeEgg.kind === 'classic' && activeEgg.phase === 'cast');
    const wizardCastActive = Boolean(activeEgg && isCaster && skin === 'wizard' && activeEgg.kind === 'wizard' && (activeEgg.phase === 'cast' || activeEgg.phase === 'wrap'));
    const bombCastP = bombCastActive ? Math.max(0, Math.min(1, activeEgg.castProgress || 0)) : 0;
    const bombPulling = bombCastActive && bombCastP < 0.35;
    const bombThrowing = bombCastActive && bombCastP >= 0.35;

    let farHandTarget = { x: 20 + breath.armDrift * 12, y: -27, bendDir: -1 };
    if (handCasting) {
      farHandTarget = { x: 42, y: -62 + Math.sin(t * 10) * 3, bendDir: -1 };
    } else if (wizardCastActive) {
      farHandTarget = { x: 16, y: -32, bendDir: -1 };
    } else if (bombThrowing) {
      farHandTarget = { x: -16, y: -38, bendDir: -1 };
    } else if (bombPulling) {
      farHandTarget = { x: 18, y: -26, bendDir: -1 };
    } else if (swinging || hairSwinging) {
      farHandTarget = { x: 14, y: -96, bendDir: -1 };
    } else if (sliding) {
      farHandTarget = { x: 30, y: -96, bendDir: -1 };
    } else if (drinking) {
      farHandTarget = { x: 16, y: -68 + Math.sin(t * 4.5) * 2.5, bendDir: -1 };
    } else if (sleeping) {
      farHandTarget = { x: 14, y: -56, bendDir: -1 };
    } else if (happy && !items.artwork) {
      farHandTarget = { x: 30, y: -96 + Math.sin(t * 9) * 4, bendDir: -1 };
    } else if (walkGait) {
      farHandTarget = walkGait.farHand;
    } else if (speech.talking) {
      farHandTarget = {
        x: 26 + Math.sin(speech.phase * 5.2) * 4 * speech.energy,
        y: -44 - talk.elbowFlex * 9 + talk.gestureWave * 0.65,
        bendDir: -1
      };
    } else if (picking) {
      farHandTarget = { x: 24, y: -38, bendDir: -1 };
    }

    let nearHandTarget = { x: -16 + breath.armDrift * 10, y: -25, bendDir: -1 };
    if (handCasting) {
      nearHandTarget = { x: 18, y: -56 + Math.cos(t * 8) * 2.5, bendDir: -1 };
    } else if (wizardCastActive) {
      nearHandTarget = { x: 26 + Math.cos(t * 11) * 5, y: -64 + Math.sin(t * 11) * 5, bendDir: -1 };
    } else if (bombPulling) {
      const u = bombCastP / 0.35;
      nearHandTarget = { x: -10 + u * 26, y: -18 - u * 38, bendDir: -1 };
    } else if (bombThrowing) {
      const u = Math.min(1, (bombCastP - 0.35) / 0.25);
      nearHandTarget = { x: 16 + u * 18, y: -56 - u * 8, bendDir: -1 };
    } else if (swinging || hairSwinging) {
      nearHandTarget = { x: -4, y: -96, bendDir: -1 };
    } else if (sliding) {
      nearHandTarget = { x: -34, y: -94, bendDir: 1 };
    } else if (picking) {
      nearHandTarget = { x: 24, y: -14, bendDir: -1 };
    } else if (eating) {
      nearHandTarget = { x: 14, y: -66 + Math.sin(t * 9) * 3.5, bendDir: -1 };
    } else if (drinking) {
      nearHandTarget = { x: 12, y: -68 + Math.sin(t * 4.5) * 3.0, bendDir: -1 };
    } else if (brushing) {
      nearHandTarget = { x: 2 + Math.sin(t * 16) * 4.2, y: -85 + Math.cos(t * 16) * 1.4, bendDir: -1 };
    } else if (bathing) {
      farHandTarget = { x: 14, y: -24, bendDir: -1 };
      nearHandTarget = { x: -12, y: -24, bendDir: -1 };
    } else if (sleeping) {
      nearHandTarget = { x: 8, y: -52, bendDir: -1 };
    } else if (items.artwork) {
      nearHandTarget = { x: 22, y: -48 + (happy ? Math.sin(t * 7) * -5 : breath.chestRise * 0.4), bendDir: -1 };
    } else if (happy) {
      nearHandTarget = { x: -26, y: -96 + Math.sin(t * 9) * 4, bendDir: 1 };
    } else if (items.storybook || items.lunch || items.ball || items.paper || items.crayons || items.tableware || items.milk || items.honey || items.feather || items.cloudPillow || items.windchime || items.hairRibbon) {
      nearHandTarget = { x: 11 + armSwing * 4, y: -28 + (walking ? Math.abs(armSwing) * -3 : breath.chestRise * 0.35), bendDir: -1 };
    } else if (speech.talking) {
      nearHandTarget = {
        x: 4 + talk.elbowFlex * 8,
        y: -46 - talk.elbowFlex * 8 - talk.gestureWave * 0.65,
        bendDir: -1
      };
    } else if (walkGait) {
      nearHandTarget = walkGait.nearHand;
    }

    // 4. Smooth engine-level pose transition (idle <-> talk <-> walk <-> happy <-> pickup)
    const carryProp = Boolean(items.storybook || items.lunch || items.ball || items.paper || items.crayons || items.tableware || items.milk || items.honey || items.feather || items.cloudPillow || items.windchime || items.hairRibbon);
    let poseKey = 'idle';
    let transDur = 0.38;
    if (swinging || hairSwinging) {
      poseKey = 'swing';
    } else if (sliding) {
      poseKey = 'slide';
    } else if (sleeping) {
      poseKey = 'sleep';
    } else if (bathing) {
      poseKey = 'bath';
    } else if (picking) {
      poseKey = 'pickup';
      transDur = 0.18;
    } else if (eating || drinking || brushing) {
      poseKey = lydia.animState;
      transDur = 0.28;
    } else if (happy && items.artwork) {
      poseKey = 'happy_art';
      transDur = 0.32;
    } else if (happy) {
      poseKey = 'happy';
      transDur = 0.32;
    } else if (walking && carryProp) {
      poseKey = 'walk_carry';
      transDur = 0.2;
    } else if (walking) {
      poseKey = 'walk';
      transDur = 0.2;
    } else if (speech.talking) {
      poseKey = 'talk';
      transDur = 0.34;
    } else if (items.artwork) {
      poseKey = 'idle_art';
      transDur = 0.38;
    } else if (carryProp) {
      poseKey = 'idle_carry';
      transDur = 0.38;
    }

    const pose = Skel.resolvePose(
      state,
      poseId,
      poseKey,
      {
        pelvisDrop: targetPelvisDrop,
        torsoTilt: targetTorsoTilt,
        headAngle: targetHeadAngle,
        farFoot: targetFarFoot,
        nearFoot: targetNearFoot,
        farHand: farHandTarget,
        nearHand: nearHandTarget
      },
      { t: t, duration: transDur, snap: sliding || swinging || hairSwinging || sleeping || bathing }
    );

    const hipY = -64 + pose.pelvisDrop;
    const farFoot = pose.farFoot;
    const nearFoot = pose.nearFoot;
    const farLegIK = Skel.solveTwoBoneIK(6, hipY, farFoot.x, farFoot.y, 27.2, 27.2, 1);
    const nearLegIK = Skel.solveTwoBoneIK(-6, hipY, nearFoot.x, nearFoot.y, 27.2, 27.2, 1);

    ctx.save();
    if (!sliding && !swinging && !hairSwinging && !sleeping && !bathing && !seatedDinner) {
      const shadowScale = happy ? 0.86 : 1;
      P.drawShadowEllipse(ctx, drawX, C.WALK_Y + 6, (walking ? 31 : 28) * shadowScale, 9 * shadowScale, 0.25);
    }

    if (hairSwinging) {
      const px = lydia.swingPivotX != null ? lydia.swingPivotX : 650;
      const py = lydia.swingPivotY != null ? lydia.swingPivotY : 210;
      const rad = lydia.swingRadius != null ? lydia.swingRadius : 295;
      const ang = lydia.swingAngle != null ? lydia.swingAngle : 0;
      ctx.translate(px, py);
      ctx.rotate(ang);
      // Shimmering golden Rapunzel braid rope anchored from Moon-Hook down to Lydia's crown!
      ctx.strokeStyle = INK;
      ctx.lineWidth = 10.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, rad - 154);
      ctx.stroke();
      ctx.strokeStyle = '#f5ca56';
      ctx.lineWidth = 7.0;
      ctx.stroke();
      // Woven braid ridges + golden ribbon bow tied near Moon-Hook
      ctx.strokeStyle = '#d39c2b';
      ctx.lineWidth = 1.6;
      for (let by = 18; by < rad - 160; by += 14) {
        ctx.beginPath();
        ctx.moveTo(-3, by);
        ctx.lineTo(3, by + 6);
        ctx.stroke();
      }
      // Pink silk bow from Dad's Golden Hair Ribbon fluttering on braid!
      ctx.fillStyle = '#ff7ea8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(-9, 24, 7.5, 4.5, -0.3, 0, Math.PI * 2);
      ctx.ellipse(9, 24, 7.5, 4.5, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe078';
      ctx.beginPath(); ctx.arc(0, 24, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.translate(0, rad);
    } else if (swinging) {
      ctx.translate(560, 268);
      ctx.rotate(swingAng);
      ctx.translate(0, 258);
    } else {
      ctx.translate(drawX, drawY);
    }
    ctx.scale(dirSign, 1);

    const hairColor = '#281f24';
    const hairDeep = '#1c1519';
    const hairGloss = '#554652';
    const skinMain = '#ffe2cb';
    const skinFar = '#f2ceb4';
    const compact = sliding || swinging || hairSwinging;

    // Draw Far leg BEHIND, Near leg IN FRONT (skin-specific leggings/shoes)
    drawLydiaLegs(ctx, skin, hipY, farLegIK, nearLegIK, farFoot, nearFoot, INK);

    // Torso Frame (pivots cleanly at pelvis with smoothly transitioned lean)
    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(pose.torsoTilt);

    // Long flowing back hair / translucent ice cape (gentle spring sway!)
    const hairLag = motion.hairLag * 0.55 + (walking ? Math.sin(lydia.walkPhase) * 3.0 : 0);
    const skirtSw = motion.skirtSway + (walking ? armSwing * 3.5 : 0);
    const flare = walking ? Math.abs(armSwing) * 4 : 0;
    drawLydiaBackLayer(ctx, skin, hairLag, skirtSw, hairDeep, INK, compact);

    // Backpack worn behind torso (true side view) with gentle spring bounce
    if (items.backpack && !sliding && !swinging && !hairSwinging && !sleeping) {
      ctx.save();
      ctx.translate(-27 + motion.hairLag * 0.25, -47 + breath.chestRise * 0.35);
      ctx.rotate(-0.08 + motion.hairLag * 0.014 + (walking ? Math.sin(lydia.walkPhase * 2) * 0.035 : 0));
      Props.drawBackpackSide(ctx, 0, 0, 0.56);
      ctx.restore();
    }

    // Arm kinematics in torso-local coords (shoulder around y = -62)
    const shY = -62 + breath.shoulderLift + (walking ? Math.sin(lydia.walkPhase * 2) * 1.2 : 0);

    // Far arm (+14) — BEHIND torso
    const farArmIK = Skel.solveLimbTarget(14, shY, pose.farHand, 18.5, 18.5, -1);
    drawLydiaArm(ctx, skin, false, 14, shY, farArmIK, skinFar, INK);

    // Skin-specific skirt / full princess gown with dynamic sway
    drawLydiaSkirt(ctx, skin, skirtSw, flare, compact, INK);

    // Skin-specific torso / bodice (+ backpack strap)
    drawLydiaTorso(ctx, skin, shY, breath, items, sliding, swinging || hairSwinging, INK);

    // Near arm (-14) — normally IN FRONT OF torso, and while brushing drawn IN FRONT OF face too!
    const nearArmIK = Skel.solveLimbTarget(-14, shY, pose.nearHand, 18.5, 18.5, -1);
    const hx = nearArmIK.endX;
    const hy = nearArmIK.endY;
    if (!brushing) {
      drawLydiaArm(ctx, skin, true, -14, shY, nearArmIK, skinMain, INK);
    }

    // Carried props anchored cleanly to the near hand (brushing toothbrush is drawn in front of face after head!)
    if (eating) {
      if (items.eatFood === 'dumpling') {
        // Plump golden crescent dumpling held gently with wooden chopsticks & steam curls!
        ctx.save();
        ctx.translate(hx + 4, hy - 3);
        ctx.rotate(-0.18);
        // Wooden chopsticks gripping the dumpling
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-10, 4); ctx.lineTo(13, -6);
        ctx.moveTo(-9, 8); ctx.lineTo(14, -1);
        ctx.stroke();
        ctx.strokeStyle = '#c98e55';
        ctx.lineWidth = 2.0;
        ctx.stroke();
        // Plump golden pan-fried dumpling with pleated crest & crispy seared belly
        ctx.fillStyle = '#fbe3a4';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(4, -3);
        ctx.quadraticCurveTo(13, -15, 22, -4);
        ctx.quadraticCurveTo(13, 3, 4, -3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e8a848';
        ctx.beginPath();
        ctx.ellipse(13, -2.5, 6.2, 2.2, 0.05, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c98c3a';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(9, -8); ctx.lineTo(10, -5.5);
        ctx.moveTo(13, -9.5); ctx.lineTo(13, -6.5);
        ctx.moveTo(17, -8); ctx.lineTo(16, -5.5);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 252, 240, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(12, -14); ctx.quadraticCurveTo(10, -19, 13, -23);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(hx + 6, hy - 4);
        ctx.rotate(-0.22);
        P.fillStrokeRounded(ctx, -10, -8, 22, 16, 4, '#f8e6b8', INK, 1.8);
        ctx.fillStyle = '#e06d53';
        ctx.fillRect(-8, -1, 18, 4);
        ctx.restore();
      }
    } else if (drinking) {
      // Cute warm ceramic milk mug with rising steam curls
      ctx.save();
      ctx.translate(hx + 6, hy - 3);
      ctx.rotate(-0.18);
      P.fillStrokeRounded(ctx, -8, -9, 16, 17, 4, '#fff7ec', INK, 1.8);
      ctx.fillStyle = '#f2b8a2';
      ctx.fillRect(-6.5, -1, 13, 4);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(8.5, -1, 4.2, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 252, 240, 0.78)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-3, -12); ctx.quadraticCurveTo(-5, -18, -2, -23);
      ctx.moveTo(3, -13); ctx.quadraticCurveTo(5, -19, 2, -24);
      ctx.stroke();
      ctx.restore();
    } else if (brushing) {
      // Drawn in front of face after head below!
    } else if (items.tableware) {
      ctx.save();
      ctx.translate(hx + 8, hy + 2);
      P.fillStrokeRounded(ctx, -12, -5, 24, 12, 5, '#fff9ee', INK, 1.6);
      ctx.fillStyle = '#e07a5f';
      ctx.fillRect(-10, -1, 20, 3);
      ctx.strokeStyle = '#a9774d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-9, -8); ctx.lineTo(14, -12);
      ctx.moveTo(-9, -5); ctx.lineTo(14, -8);
      ctx.stroke();
      ctx.restore();
    } else if (items.milk) {
      ctx.save();
      ctx.translate(hx + 7, hy + 1);
      P.fillStrokeRounded(ctx, -7, -8, 14, 16, 4, '#fff7ec', INK, 1.6);
      ctx.fillStyle = '#f2b8a2';
      ctx.fillRect(-5.5, -1, 11, 3.5);
      ctx.restore();
    } else if (items.honey) {
      ctx.save();
      ctx.translate(hx + 8, hy + 2);
      P.fillStrokeRounded(ctx, -9, -9, 18, 18, 5, '#f6c851', INK, 1.6);
      P.fillStrokeRounded(ctx, -10, -12, 20, 5, 2.5, '#e07a5f', INK, 1.4);
      ctx.restore();
    } else if (items.feather) {
      ctx.save();
      ctx.translate(hx + 8, hy - 2);
      ctx.rotate(-0.45);
      ctx.fillStyle = '#e8d4ff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, -4, 5.5, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (items.cloudPillow) {
      ctx.save();
      ctx.translate(hx + 10, hy + 2);
      ctx.rotate(walking ? Math.sin(lydia.walkPhase) * -0.08 : -0.06);
      const pg = ctx.createRadialGradient(-3, -4, 2, 0, 2, 16);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.7, '#f2f0fa');
      pg.addColorStop(1, '#d5d0e8');
      ctx.fillStyle = pg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-11, 5);
      ctx.bezierCurveTo(-16, 4, -16, -4, -10, -5);
      ctx.bezierCurveTo(-8, -11, 0, -12, 4, -7);
      ctx.bezierCurveTo(10, -10, 16, -5, 14, 1);
      ctx.bezierCurveTo(16, 6, 10, 9, 4, 8);
      ctx.bezierCurveTo(-1, 10, -8, 9, -11, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Lavender moon ribbon band & tiny bow
      ctx.strokeStyle = '#9c72c8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-2, -9);
      ctx.quadraticCurveTo(3, 0, 2, 8);
      ctx.stroke();
      ctx.fillStyle = '#c49cf0';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.ellipse(-2.5, -5, 4.2, 2.5, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(4.5, -4, 4.2, 2.5, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe078';
      ctx.beginPath(); ctx.arc(1.2, -2, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (items.windchime) {
      ctx.save();
      ctx.translate(hx + 8, hy + 4);
      ctx.fillStyle = '#9be2fa';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -6, 8, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#6ec6e6';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-4, -5); ctx.lineTo(-4, 7);
      ctx.moveTo(0, -5); ctx.lineTo(0, 10);
      ctx.moveTo(4, -5); ctx.lineTo(4, 7);
      ctx.stroke();
      ctx.restore();
    } else if (items.hairRibbon) {
      ctx.save();
      ctx.translate(hx + 8, hy + 1);
      ctx.fillStyle = '#f8cb53';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-5, 0, 6, 4, -0.3, 0, Math.PI * 2);
      ctx.ellipse(5, 0, 6, 4, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (items.artwork) {
      Props.drawSunflowerPainting(ctx, hx + 16, hy - 8, 0.48);
    } else if (items.ball) {
      Props.drawBall(ctx, hx + 10, hy + 2, 15);
    } else if (items.storybook) {
      ctx.save();
      ctx.translate(hx + 8, hy + 4);
      ctx.rotate(walking ? Math.sin(lydia.walkPhase) * -0.07 : -0.06);
      Props.drawStorybook(ctx, 0, 0, 0.56);
      ctx.restore();
    } else if (items.lunch) {
      ctx.save();
      ctx.translate(hx + 4, hy + 15);
      ctx.rotate(walking ? Math.sin(lydia.walkPhase) * -0.09 : 0);
      Props.drawLunchBox(ctx, 0, 0, 0.42);
      ctx.restore();
    } else if (items.crayons) {
      ctx.save();
      ctx.translate(hx + 8, hy + 2);
      P.fillStrokeRounded(ctx, -11, -6, 22, 18, 3, '#f2b84b', INK, 1.6);
      ctx.fillStyle = '#e06d53';
      ctx.fillRect(-8, -12, 4, 8);
      ctx.fillStyle = '#6f9e85';
      ctx.fillRect(-2, -14, 4, 10);
      ctx.fillStyle = '#5d86ad';
      ctx.fillRect(4, -11, 4, 7);
      ctx.restore();
    } else if (items.paper) {
      P.fillStrokeRounded(ctx, hx - 4, hy - 8, 22, 26, 2, '#fffdf8', INK, 1.6);
    } else if (skin === 'wizard' && !sliding && !swinging && !hairSwinging && !picking && !sleeping && !bathing) {
      drawWizardWand(ctx, hx, hy, wizardCastActive, t, INK);
    }

    // 4. Neck & Head (pivots gently with smoothly transitioned angle!)
    const headPivotY = -78 + breath.headBob;
    const headAngle = pose.headAngle;
    ctx.save();
    ctx.translate(0, headPivotY);
    ctx.rotate(headAngle);
    ctx.translate(0, 78);

    // Slender neck
    P.fillStrokeRounded(ctx, -6, -84, 12, 14, 4, skinMain, INK, 1.8);

    // Back-of-head hair dome (skin-specific)
    drawLydiaHeadBackHair(ctx, skin, hairLag, motion.hairLag * 0.22, hairColor, hairGloss, INK);

    // Cute ear
    ctx.fillStyle = skinMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(-18.5, -102.5, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Round face with fuller sweet chubby cheeks
    ctx.fillStyle = skinMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-18, -110);
    ctx.bezierCurveTo(-18, -131, 24, -131, 27, -110);
    ctx.bezierCurveTo(30.2, -96, 23.5, -80.5, 6.5, -80.0);
    ctx.bezierCurveTo(-10.5, -80.0, -22.2, -90.5, -18, -110);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Front hair, braids & tiara (skin-specific)
    drawLydiaHeadFrontHair(ctx, skin, hairLag, hairColor, hairGloss, INK);

    const mouthOpen = eating
      ? Math.max(0, Math.sin(t * 11) * 0.45)
      : brushing
      ? 0.28 + Math.abs(Math.sin(t * 16)) * 0.18
      : eyesAsleep
      ? 0
      : speech.mouthOpen;
    Rig2D.drawStorybookFace(ctx, {
      brows: {
        color: isClassic ? '#3b2b2f' : (skin === 'wizard' ? '#6b4c33' : (skin === 'aurora' ? '#9b7130' : '#8a6552')), lw: 1.5,
        curves: [[-7.2, -107.4, -2.5, -108.9, 1.8, -107.5], [10.8, -107.5, 15.2, -108.9, 19.6, -107.3]]
      },
      blush: { color: 'rgba(236, 172, 154, 0.27)', ovals: [[-7.0, -93.8, 4.1, 2.4], [18.6, -93.8, 4.0, 2.4]] },
      eyes: {
        color: '#241b20', closed: blink || happy || eating || drinking || eyesAsleep, closedY: -101.2, closedR: 4.3, closedLw: 2.4,
        centers: [[-2.5, -102.0, -0.05], [14.8, -102.0, 0.05]],
        rx: 3.7, ry: 2.6, lookX: lookX, lookY: lookY, catchlightR: 1.1
      },
      nose: { color: '#d39a82', lw: 1.5, x: 7.6, y: -98.0, r: 2.0 },
      mouth: { x: 6.8, y: -90.6, style: happy || eating || drinking || bathing || hairSwinging ? 'happy' : 'smile', open: mouthOpen, phase: speech.phase, color: '#b86b64', opts: GENTLE_MOUTH_OPTS }
    });

    ctx.restore(); // head

    // Foreground brushing hand, pink toothbrush & sparkling mint foam bubbles — cleanly IN FRONT OF face & mouth!
    if (brushing) {
      // Toothbrush held cleanly in hand with bristles brushing right over her mouth
      ctx.save();
      ctx.translate(hx + 2, hy - 3);
      ctx.rotate(-0.22);
      P.fillStrokeRounded(ctx, -12, -2.6, 26, 5.2, 2.4, '#f28aa8', INK, 1.6);
      P.fillStrokeRounded(ctx, 7, -8.0, 8.5, 6.0, 2.0, '#ffffff', INK, 1.4);
      // Soft foam puff right on bristles
      ctx.fillStyle = 'rgba(232, 252, 255, 0.94)';
      ctx.strokeStyle = '#7ec8e3';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(11, -9, 4.2, 0, Math.PI * 2);
      ctx.arc(14.5, -7, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      // Near arm & hand layered cleanly IN FRONT OF cheek gripping the toothbrush handle!
      drawLydiaArm(ctx, skin, true, -14, shY, nearArmIK, skinMain, INK);
      // Floating iridescent toothpaste foam bubbles drifting upward from mouth!
      for (let bi = 0; bi < 5; bi++) {
        const bx = hx + 9 + Math.sin(t * 7 + bi * 1.9) * 11;
        const by = hy - 12 - ((t * 28 + bi * 10) % 28);
        const br = 3.2 + (bi % 3) * 1.5;
        ctx.fillStyle = 'rgba(236, 253, 255, 0.9)';
        ctx.strokeStyle = '#7ec8e3';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    ctx.restore(); // torso
    ctx.restore(); // root
  }

  function drawMom(ctx, x, y, faceDir, pose, t, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const rig = resolveAdultRig(t, pose, opts, {
      charId: 'mom',
      breathSeed: 1.1,
      talkSeed: 1.5,
      blinkPeriod: 4.1,
      shYBase: -190,
      waveOnHappy: false,
      footRestFar: { x: 10, y: -10, footAngle: 0 },
      footRestNear: { x: -9, y: -10, footAngle: 0 },
      farRest: { x: 26, y: -136 },
      nearRest: { x: -24, y: -136 },
      farWave: { x: 56, y: -236 },
      farTalk: { x: 48, y: -162 },
      nearTalk: { x: 2, y: -156 },
      nearHappy: { x: -34, y: -144 }
    });
    const speech = rig.speech;
    const breath = rig.breath;
    const blink = rig.blink;
    const shY = rig.shY;
    const resolved = rig.resolved;

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 38, 10, 0.24);
    ctx.translate(x, y);
    ctx.scale(faceDir >= 0 ? 1 : -1, 1);

    // Colors inspired by real-life Mom photo: crisp white zip hoodie, near-black joggers, vibrant purple sneakers, VERY pale lavender slouchy crescent bag
    const hairMain = '#684433';
    const hairDeep = '#4f3326';
    const hairLight = '#895e47';
    const topMain = '#f8f6f2';
    const topFar = '#eae5dd';
    const topShade = '#e2ddd4';
    const topRib = '#ede9e2';
    const pantMain = '#2c2b32';
    const pantFar = '#212026';
    const shoePurple = '#8a46c9';
    const shoePurpleFar = '#6e34a3';
    const shoeAccent = '#c084f5';
    // Very pale sheer lavender (非常淡的淡紫色) matching the slouchy crescent bag photo
    const bagPale = '#f0e6f5';
    const bagShade = '#e1d1eb';
    const bagZip = '#cdb7dd';
    const bagStrap = '#efe6f4';
    const frameOlive = '#878362';
    const skinNear = '#fde0c8';
    const skinFar = '#f0cfb5';

    // IK legs: near-black relaxed joggers + vibrant purple sporty sneakers
    drawAdultIKLegsWithSneakers(ctx, -102 + resolved.pelvisDrop, resolved.farFoot, resolved.nearFoot, {
      legLen: 46.05, r0: 8.6, r1: 7.7, r2: 6.9,
      shoeW: 27, shoeH: 14,
      farHipX: 10, nearHipX: -9,
      farFill: pantFar, farShade: '#19181e', farCuff: '#1a191f',
      nearFill: pantMain, nearShade: '#212026', nearCuff: '#25242b',
      shoeFar: shoePurpleFar, soleFar: '#ece9e4', accentFar: '#a56ad8',
      shoeNear: shoePurple, soleNear: '#fbfaf7', accentNear: shoeAccent,
      laceCol: '#f3e9fc', shineAlpha: 0.08
    });

    // Breathing + talking upper body frame
    ctx.save();
    ctx.translate(0, -104 + resolved.upperOffsetY);
    ctx.rotate(resolved.torsoTilt);
    ctx.translate(0, 104);

    // Back wavy shoulder-length chestnut-brown hair
    ctx.fillStyle = hairDeep;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-24, -252);
    ctx.bezierCurveTo(-36, -234, -36, -212, -31, -194);
    ctx.quadraticCurveTo(-24, -180, -12, -184);
    ctx.quadraticCurveTo(0, -180, 14, -186);
    ctx.bezierCurveTo(28, -194, 30, -220, 22, -250);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Far/leading arm (+18) with 2-bone IK — BEHIND torso
    const farArmIK = Skel.solveLimbTarget(18, shY, resolved.farHand, 28, 27, -1);
    Rig2D.drawJointedLimb(ctx, 18, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 8.2, 7.2, 6.4, topFar, topShade, INK, 2.1);
    drawHand(ctx, farArmIK.endX, farArmIK.endY, 8.0, skinFar, INK);
    if (pose === 'remind') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(farArmIK.endX + 3, farArmIK.endY - 4);
      ctx.lineTo(farArmIK.endX + 10, farArmIK.endY - 12);
      ctx.stroke();
    }

    // Back-side strap segment wrapping behind torso to support the back corner of the crescent bag
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-44, -131);
      ctx.lineTo(-24, -155);
    }, bagStrap, 6.6, INK, 9.8, 'round');

    // Torso: crisp white relaxed zipped hoodie
    Rig2D.drawShoulderOutline(ctx, -18, shY, 8.2, INK, 2.1);
    ctx.save();
    ctx.translate(0, -104);
    ctx.scale(breath.chestScaleX, breath.chestScaleY);
    ctx.translate(0, 104);

    // Draped relaxed hood behind shoulders/collar
    ctx.fillStyle = topShade;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(-6, -206, 26, 12, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Main white relaxed zipped hoodie body with sloping shoulders, subtle waist shape & softly draped hem
    const traceMomHoodie = function () {
      traceGarmentTorso(ctx, {
        topY: -209, botY: -102, neckHalfW: 11.5, shHalfW: 27.5, shDrop: 12.0,
        midHalfW: 25.5, hemHalfW: 28.0, ribH: 11.0, blouseOut: 1.8, hemArc: 3.0
      });
    };
    drawFillStrokeThenClip(ctx, traceMomHoodie, topMain, INK, 2.35, function () {
      // Subtle warm-cool cel-shade back edge & crisp white front highlight
      ctx.fillStyle = topShade;
      ctx.fillRect(-32, -210, 16, 114);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(12, -204, 16, 78);
      // Ribbed bottom hem cuff following gentle hem curve
      ctx.fillStyle = topRib;
      ctx.fillRect(-32, -113, 64, 17);
      ctx.strokeStyle = 'rgba(90, 82, 76, 0.28)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-30, -113);
      ctx.quadraticCurveTo(0, -110.8, 30, -113);
      ctx.stroke();
      // Subtle kangaroo pocket curve along lower front
      ctx.strokeStyle = 'rgba(90, 82, 76, 0.30)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-19, -142);
      ctx.quadraticCurveTo(-17, -124, -4, -122);
      ctx.moveTo(20, -142);
      ctx.quadraticCurveTo(18, -124, 9, -122);
      ctx.stroke();
    });

    // Soft cream inner tee peek + full-length silver zipper
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-5, -209);
    ctx.lineTo(13, -209);
    ctx.lineTo(5, -191);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#c8ccca';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(5, -191); ctx.lineTo(5, -100);
    ctx.stroke();
    ctx.strokeStyle = '#8b908e';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(5, -191); ctx.lineTo(5, -100);
    ctx.stroke();
    P.fillStrokeRounded(ctx, 2.5, -187, 5, 9, 2, '#e8ebea', '#666c68', 1.1);

    // Hoodie drawstrings
    ctx.strokeStyle = '#dad4cc';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-1, -199); ctx.lineTo(-2, -175);
    ctx.moveTo(10, -199); ctx.lineTo(11, -176);
    ctx.stroke();

    // Very pale lavender crossbody strap draped diagonally across hoodie (clipped cleanly!)
    ctx.save();
    traceMomHoodie();
    ctx.clip();
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(20, -208);
      ctx.lineTo(-10, -132);
    }, bagStrap, 7.4, INK, 10.6, 'butt');
    ctx.restore();

    ctx.restore();

    // Soft slouchy pale-lavender crescent/hobo crossbody bag hanging naturally on her back-side hip!
    ctx.save();
    const traceCrescent = function () {
      ctx.beginPath();
      // Top seam perpendicular to the front diagonal strap so strap flows seamlessly into the bag
      ctx.moveTo(-12, -139);
      ctx.lineTo(-4, -135);
      // Gently rounded front-side edge staying behind centerline (never sticking out in front!)
      ctx.bezierCurveTo(2, -120, -2, -101, -17, -95);
      // Full slouchy rounded bottom belly hanging behind her back hip
      ctx.bezierCurveTo(-34, -88, -50, -98, -52, -116);
      // Rounded back-upper corner meeting the back-side strap
      ctx.quadraticCurveTo(-53, -128, -45, -134);
      // Softly dipped slouchy crescent top rim resting just beneath her near arm/hand
      ctx.quadraticCurveTo(-29, -118, -12, -139);
      ctx.closePath();
    };
    ctx.fillStyle = bagPale;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    traceCrescent();
    ctx.fill();

    // Clipped subtle pale lilac shading, gusset seam & curved zipper pocket
    ctx.save();
    traceCrescent();
    ctx.clip();
    // Soft shadow along lower rounded belly
    ctx.fillStyle = bagShade;
    ctx.beginPath();
    ctx.ellipse(-28, -93, 28, 10, -0.14, 0, Math.PI * 2);
    ctx.fill();
    // Soft nylon sheen near upper front-side curve
    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.beginPath();
    ctx.ellipse(-15, -118, 12, 4, -0.45, 0, Math.PI * 2);
    ctx.fill();
    // Subtle curved side-panel seam line
    ctx.strokeStyle = 'rgba(182, 158, 200, 0.55)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-14, -129);
    ctx.quadraticCurveTo(-8, -112, -15, -95);
    ctx.stroke();
    // Signature curved exterior zip pocket arcs & tiny pale-lilac pull tab
    ctx.strokeStyle = bagZip;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-16, -126);
    ctx.quadraticCurveTo(-8, -128, -2, -132);
    ctx.moveTo(-48, -121);
    ctx.quadraticCurveTo(-37, -114, -26, -114);
    ctx.stroke();
    ctx.fillStyle = '#c2acd4';
    ctx.fillRect(-13, -127, 2.8, 5.5);
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    traceCrescent();
    ctx.stroke();
    ctx.restore();

    // Near/viewer-side arm (-18) with 2-bone IK — IN FRONT OF torso and bag
    const nearArmIK = Skel.solveLimbTarget(-18, shY, resolved.nearHand, 28, 27, -1);
    Rig2D.drawJointedLimb(ctx, -18, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 8.2, 7.2, 6.4, topMain, topShade, INK, 2.1, { openStart: true });
    drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 8.0, skinNear, INK);

    // Head with breathing delay & conversational nod
    ctx.save();
    ctx.translate(0, -214 + breath.headBob);
    ctx.rotate(resolved.headAngle);
    ctx.translate(0, 214);

    // Slender neck
    P.fillStrokeRounded(ctx, -7, -225, 14, 19, 5, skinNear, INK, 1.9);

    // Full warm wavy chestnut hair volume behind head
    ctx.fillStyle = hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(-1, -252, 31.5, 30.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft side hair locks draping down around jaw/shoulders
    ctx.beginPath();
    ctx.moveTo(-26, -250);
    ctx.bezierCurveTo(-36, -234, -32, -214, -22, -206);
    ctx.quadraticCurveTo(-18, -216, -20, -236);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft warm oval face (matches Mom's sweet warm smile!)
    ctx.fillStyle = skinNear;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(4, -247, 25.0, 26.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Graceful parted chestnut hair sweeping outward (NO blunt bangs, zero hairline gap!)
    ctx.fillStyle = hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -255, 29.8, Math.PI - 0.14, 0.08, false);
    // Right front wave framing temple cleanly outside eye & glasses
    ctx.quadraticCurveTo(28.5, -246, 26.2, -232);
    ctx.quadraticCurveTo(22.0, -249, 12.0, -264);
    // Gentle soft off-center part right at forehead peak
    ctx.quadraticCurveTo(5.5, -267.5, -1.5, -264.5);
    // Left sweeping wave framing near cheek cleanly
    ctx.quadraticCurveTo(-15.5, -255, -23.5, -224);
    ctx.quadraticCurveTo(-30.5, -236, -29.8, -251);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm glossy hair highlights
    ctx.strokeStyle = hairLight;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-17, -262);
    ctx.quadraticCurveTo(-10, -271, -1, -272);
    ctx.moveTo(9, -270);
    ctx.quadraticCurveTo(18, -265, 22, -255);
    ctx.stroke();

    Rig2D.drawStorybookFace(ctx, {
      brows: {
        color: '#5a3f32', lw: 1.6,
        curves: [[-8.5, -257.5, -2.5, -259.6, 3.0, -257.8], [11.0, -257.8, 16.8, -259.6, 22.0, -257.2]]
      },
      blush: { color: 'rgba(235, 168, 150, 0.28)', ovals: [[-5.0, -238.2, 4.4, 2.5], [20.0, -238.2, 4.4, 2.5]] },
      eyes: {
        color: '#2a201f', closed: blink || pose === 'happy', closedY: -247.5, closedR: 4.1, closedLw: 2.2,
        centers: [[-1.8, -247.8, 0], [16.2, -247.8, 0]],
        rx: 2.9, ry: 2.3, catchlightR: 0.95, catchOffsetX: 0.9, catchOffsetY: -0.8
      }
    });

    // Stylish olive-taupe rounded-square glasses (matches photo!)
    ctx.strokeStyle = frameOlive;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    P.roundedRect(ctx, -10.6, -255.2, 17.6, 15.2, 6.2);
    ctx.stroke();
    P.roundedRect(ctx, 7.6, -255.2, 17.2, 15.2, 6.2);
    ctx.stroke();
    // Subtle bridge & temple arm
    ctx.beginPath();
    ctx.moveTo(6.8, -248.5);
    ctx.quadraticCurveTo(7.4, -249.6, 8.0, -248.5);
    ctx.moveTo(-10.6, -249.5);
    ctx.lineTo(-19.5, -248.2);
    ctx.stroke();

    // Subtle soft lens gleam
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-7.2, -252.0); ctx.lineTo(-3.8, -247.2);
    ctx.moveTo(11.0, -252.0); ctx.lineTo(14.4, -247.2);
    ctx.stroke();

    // Soft button nose hint
    ctx.strokeStyle = '#cf957b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(7.8, -241.5, 2.0, 0.25, Math.PI - 0.35);
    ctx.stroke();

    Rig2D.drawExpressiveMouth(ctx, 8.0, -236.0, pose === 'remind' ? 'remind' : pose === 'happy' ? 'happy' : 'smile', speech.mouthOpen, '#b86258', {
      openOffsetY: 1.4,
      phase: speech.phase
    });
    ctx.restore(); // head
    ctx.restore(); // upper body
    ctx.restore(); // root
  }

  function drawDad(ctx, x, y, faceDir, pose, t, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const rig = resolveAdultRig(t, pose, opts, {
      charId: 'dad',
      breathSeed: 1.9,
      talkSeed: 2.2,
      blinkPeriod: 4.3,
      shYBase: -198,
      waveOnHappy: false,
      footRestFar: { x: 12, y: -10, footAngle: 0 },
      footRestNear: { x: -10, y: -10, footAngle: 0 },
      farRest: { x: 29, y: -142 },
      nearRest: { x: -27, y: -142 },
      farWave: { x: 60, y: -246 },
      farTalk: { x: 52, y: -168 },
      nearTalk: { x: 4, y: -162 },
      nearHappy: { x: -34, y: -148 }
    });
    const speech = rig.speech;
    const breath = rig.breath;
    const blink = rig.blink;
    const shY = rig.shY;
    const resolved = rig.resolved;

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 40, 10.5, 0.25);
    ctx.translate(x, y);
    ctx.scale(faceDir >= 0 ? 1 : -1, 1);

    // Dad palette (matching photo): warm light-peach skin, short neat black hair,
    // thin round wire-frame glasses, relaxed slate-grey 'ch' crewneck, heather-grey joggers, slate running sneakers
    const hairMain = '#232428';
    const hairDeep = '#17181c';
    const hairHighlight = '#4e525c';
    const skinNear = '#f2c8a7';
    const skinFar = '#e0b390';
    const skinShadow = '#d4a480';
    const earInner = '#c89470';
    const noseStroke = '#bd8868';
    const glassRim = '#726c65';
    const glassSheen = '#b9b3aa';
    const sweatMain = '#869195';
    const sweatFar = '#737d81';
    const sweatShade = '#6d777b';
    const sweatRib = '#798488';
    const pantNear = '#9fa4ab';
    const pantFar = '#8b9097';
    const cuffNear = '#91969d';
    const cuffFar = '#7f848b';
    const shoeNear = '#4d5563';
    const shoeFar = '#3f4653';
    const shoeAccent = '#697282';
    const soleCol = '#f6f5f0';

    // IK legs: heathered medium-grey relaxed joggers (natural thigh-to-cuff taper) + dark slate-grey sneakers with gum toe tips
    drawAdultIKLegsWithSneakers(ctx, -106 + resolved.pelvisDrop, resolved.farFoot, resolved.nearFoot, {
      legLen: 48.05, r0: 10.2, r1: 8.6, r2: 6.8,
      shoeW: 29.5, shoeH: 14.5,
      farHipX: 12, nearHipX: -10,
      farFill: pantFar, farShade: '#797e86', farCuff: cuffFar,
      nearFill: pantNear, nearShade: '#8b9098', nearCuff: cuffNear,
      shoeFar: shoeFar, soleFar: '#e1e0da', accentFar: '#59616f',
      shoeNear: shoeNear, soleNear: soleCol, accentNear: shoeAccent,
      toeTipCol: '#a87b60',
      laceCol: '#88909d', shineAlpha: 0.14
    });

    // Breathing + talking upper body frame
    ctx.save();
    ctx.translate(0, -106 + resolved.upperOffsetY);
    ctx.rotate(resolved.torsoTilt);
    ctx.translate(0, 106);

    // Far/leading arm (+21) with 2-bone IK — BEHIND torso
    const farArmIK = Skel.solveLimbTarget(21, shY, resolved.farHand, 30, 29, -1);
    Rig2D.drawJointedLimb(ctx, 21, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 8.8, 7.8, 6.8, sweatFar, sweatShade, INK, 2.1);
    drawRibbedCuff(ctx, farArmIK.endX, farArmIK.endY, Math.atan2(farArmIK.endY - farArmIK.midY, farArmIK.endX - farArmIK.midX), sweatShade, INK);
    drawHand(ctx, farArmIK.endX, farArmIK.endY, 8.4, skinFar, INK);

    // Torso: relaxed oversized slate-grey crewneck sweatshirt with sloping shoulders, bloused drape & ribbed hem
    Rig2D.drawShoulderOutline(ctx, -21, shY, 8.8, INK, 2.1);
    ctx.save();
    ctx.translate(0, -106);
    ctx.scale(breath.chestScaleX, breath.chestScaleY);
    ctx.translate(0, 106);

    const traceDadSweatshirt = function () {
      traceGarmentTorso(ctx, {
        topY: -216, botY: -106, neckHalfW: 13.5, shHalfW: 31.0, shDrop: 12.5,
        midHalfW: 29.0, hemHalfW: 26.8, ribH: 12.5, blouseOut: 3.2, hemArc: 3.4
      });
    };
    drawFillStrokeThenClip(ctx, traceDadSweatshirt, sweatMain, INK, 2.35, function () {
      // Soft cel-shade back edge & subtle matte highlight on front chest
      ctx.fillStyle = sweatShade;
      ctx.fillRect(-35, -218, 19, 120);
      ctx.fillStyle = 'rgba(232, 240, 243, 0.24)';
      ctx.fillRect(13, -211, 18, 78);
      // Gentle relaxed sweatshirt drape crease lines above the ribbed hem
      ctx.strokeStyle = 'rgba(62, 70, 74, 0.30)';
      ctx.lineWidth = 1.55;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14, -130); ctx.quadraticCurveTo(4, -124, 21, -132);
      ctx.moveTo(-18, -121); ctx.quadraticCurveTo(2, -118, 17, -122);
      ctx.stroke();
      // Ribbed bottom hem cuff following the natural waist curve
      ctx.fillStyle = sweatRib;
      ctx.fillRect(-33, -118.5, 66, 18);
      ctx.strokeStyle = 'rgba(54, 62, 66, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-32, -118.5);
      ctx.quadraticCurveTo(0, -116.2, 32, -118.5);
      ctx.stroke();
      // Subtle vertical rib ticks along hem
      ctx.strokeStyle = 'rgba(54, 62, 66, 0.26)';
      ctx.lineWidth = 1.1;
      for (let rx = -22; rx <= 22; rx += 5.5) {
        ctx.beginPath();
        ctx.moveTo(rx, -117.2);
        ctx.lineTo(rx, -102.5);
        ctx.stroke();
      }
      // Crisp ribbed crewneck collar
      ctx.fillStyle = sweatRib;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(3, -215, 15.0, 7.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Inner ribbed crew neck opening showing warm neck/collarbone cleanly
    ctx.fillStyle = skinShadow;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(3, -214.4, 10.6, 4.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Iconic black gothic 'ch' emblem centered cleanly on the 3/4 chest (un-mirrored so text always reads forward)
    ctx.save();
    ctx.translate(4.5, -172);
    if (faceDir < 0) ctx.scale(-1, 1);
    ctx.fillStyle = '#23252a';
    // Stylized gothic 'c'
    ctx.beginPath();
    ctx.moveTo(-2.5, -6.5);
    ctx.lineTo(-7.2, -3.5);
    ctx.lineTo(-7.2, 4.2);
    ctx.lineTo(-2.2, 6.8);
    ctx.lineTo(-0.8, 4.8);
    ctx.lineTo(-4.4, 3.0);
    ctx.lineTo(-4.4, -2.5);
    ctx.lineTo(-1.2, -4.5);
    ctx.closePath();
    ctx.fill();
    // Stylized gothic 'h'
    ctx.beginPath();
    ctx.moveTo(0.8, -10.2);
    ctx.lineTo(3.4, -8.8);
    ctx.lineTo(3.4, -3.4);
    ctx.lineTo(7.4, -5.8);
    ctx.lineTo(9.4, -3.6);
    ctx.lineTo(9.4, 5.4);
    ctx.lineTo(6.0, 8.2);
    ctx.lineTo(5.6, 6.6);
    ctx.lineTo(6.8, 4.6);
    ctx.lineTo(6.8, -2.4);
    ctx.lineTo(3.4, -0.6);
    ctx.lineTo(3.4, 6.2);
    ctx.lineTo(0.8, 5.2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.restore(); // torso scale

    // Near/viewer-side arm (-21) with 2-bone IK — IN FRONT OF torso, seamless open shoulder!
    const nearArmIK = Skel.solveLimbTarget(-21, shY, resolved.nearHand, 30, 29, -1);
    Rig2D.drawJointedLimb(ctx, -21, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 8.8, 7.8, 6.8, sweatMain, sweatShade, INK, 2.1, { openStart: true });
    drawRibbedCuff(ctx, nearArmIK.endX, nearArmIK.endY, Math.atan2(nearArmIK.endY - nearArmIK.midY, nearArmIK.endX - nearArmIK.midX), sweatRib, INK);
    drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 8.4, skinNear, INK);

    // 3/4 Head facing +x: youthful friendly face, short clean black hair, thin round wire-frame glasses
    ctx.save();
    ctx.translate(0, -220 + breath.headBob);
    ctx.rotate(resolved.headAngle);
    ctx.translate(0, 220);

    // Neck
    P.fillStrokeRounded(ctx, -8, -230, 16, 20, 5, skinNear, INK, 1.9);
    ctx.fillStyle = skinShadow;
    ctx.fillRect(-7, -229, 14, 5.5);

    // Very tight close-cropped back skull hair (stops cleanly above ear, zero back/side bulge)
    ctx.fillStyle = hairDeep;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-20.2, -257.5);
    ctx.bezierCurveTo(-21.8, -269.0, -19.5, -284.5, -1.5, -288.0);
    ctx.bezierCurveTo(15.0, -290.2, 26.5, -281.5, 27.0, -267.5);
    ctx.lineTo(24.5, -258.0);
    ctx.lineTo(-18.5, -255.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Youthful warm oval-tapered 3/4 face (matching photo's slim friendly smile!)
    ctx.fillStyle = skinNear;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-19.5, -258);
    ctx.bezierCurveTo(-20.5, -280, -7, -284, 5, -284);
    ctx.bezierCurveTo(21, -284, 29, -271, 28, -253);
    ctx.bezierCurveTo(27.2, -237, 15.5, -226.5, 4.5, -226.2);
    ctx.bezierCurveTo(-7.5, -226.2, -19, -236.5, -19.5, -258);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Neat visible near-side ear with subtle inner contour (cleanly exposed beside short cropped side)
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

    // Crisp short-back-and-sides black hair (tight tapered sides above ear, neat side-swept top)
    ctx.fillStyle = hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.95;
    ctx.beginPath();
    ctx.moveTo(-20.4, -259.5);
    ctx.bezierCurveTo(-22.2, -270.0, -19.2, -285.2, -2.0, -288.8);
    ctx.bezierCurveTo(13.2, -291.5, 26.2, -283.8, 27.4, -270.2);
    ctx.quadraticCurveTo(27.8, -264.5, 26.0, -262.8);
    ctx.quadraticCurveTo(23.5, -270.2, 17.0, -274.5);
    ctx.quadraticCurveTo(11.2, -276.6, 6.8, -273.8);
    ctx.quadraticCurveTo(0.2, -277.4, -8.5, -273.8);
    ctx.quadraticCurveTo(-15.0, -270.8, -17.4, -262.5);
    ctx.lineTo(-17.8, -256.8);
    ctx.lineTo(-19.6, -257.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft charcoal hair sheen highlights
    ctx.strokeStyle = hairHighlight;
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12.5, -280.5);
    ctx.quadraticCurveTo(-4, -285.2, 5, -283.8);
    ctx.moveTo(13, -282.2);
    ctx.quadraticCurveTo(19.5, -279.8, 22.8, -274.0);
    ctx.stroke();

    // Warm storybook facial features matching Mom & Lydia's warm picture-book style
    const eyesClosed = blink || (pose === 'happy' && !speech.talking);
    Rig2D.drawStorybookFace(ctx, {
      brows: {
        color: '#252328', lw: 2.0,
        curves: [[-8.6, -263.8, -2.2, -266.2, 3.6, -263.8], [10.6, -263.8, 16.4, -266.2, 22.0, -263.4]]
      },
      blush: { color: 'rgba(232, 148, 126, 0.24)', ovals: [[-5.0, -244.5, 4.3, 2.3], [20.4, -244.5, 4.2, 2.3]] },
      eyes: {
        color: '#231b1b', closed: eyesClosed, closedY: -253.8, closedR: 4.1, closedLw: 2.2,
        centers: [[-1.6, -254.0, 0], [16.2, -254.0, 0]],
        rx: 3.1, ry: 2.4, catchlightR: 1.0, catchOffsetX: 0.9, catchOffsetY: -0.8
      }
    });

    // Signature thin round wire-frame glasses (matches photo!)
    ctx.strokeStyle = glassRim;
    ctx.lineWidth = 1.75;
    ctx.lineJoin = 'round';
    P.roundedRect(ctx, -10.8, -262.0, 17.8, 16.0, 7.6);
    ctx.stroke();
    P.roundedRect(ctx, 8.2, -262.0, 17.4, 16.0, 7.6);
    ctx.stroke();
    // Delicate metallic upper rim sheen
    ctx.strokeStyle = glassSheen;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-6.2, -261.2); ctx.lineTo(2.4, -261.2);
    ctx.moveTo(12.6, -261.2); ctx.lineTo(21.0, -261.2);
    ctx.stroke();
    // Delicate nose bridge & slim temple arm to near ear
    ctx.strokeStyle = glassRim;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.moveTo(6.9, -254.4);
    ctx.quadraticCurveTo(7.6, -255.8, 8.3, -254.4);
    ctx.moveTo(-10.8, -255.2);
    ctx.lineTo(-19.5, -254.0);
    ctx.stroke();
    // Subtle diagonal glass glare
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-6.8, -258.4); ctx.lineTo(-3.8, -253.6);
    ctx.moveTo(12.2, -258.4); ctx.lineTo(15.0, -253.6);
    ctx.stroke();

    // Soft friendly nose contour
    ctx.strokeStyle = noseStroke;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(8.0, -247.0, 2.2, 0.2, Math.PI - 0.3);
    ctx.stroke();

    // Warm cheerful smile (matches photo's bright friendly grin, smoothly lip-synced when talking!)
    const dadMouthMode = pose === 'happy' ? 'happy' : 'smile';
    if (speech.mouthOpen <= 0.05) {
      // Bright cheerful gentle closed/grin smile
      ctx.save();
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = '#9a544a';
      ctx.lineWidth = 1.65;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      const mw = pose === 'happy' ? 8.2 : 7.4;
      const mh = pose === 'happy' ? 4.4 : 3.4;
      ctx.moveTo(8.0 - mw, -239.4);
      ctx.quadraticCurveTo(8.0, -238.6, 8.0 + mw, -239.4);
      ctx.quadraticCurveTo(8.0, -239.4 + mh * 1.9, 8.0 - mw, -239.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      Rig2D.drawExpressiveMouth(ctx, 8.0, -239.4, dadMouthMode, speech.mouthOpen, '#9a544a', {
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
  }

  function drawTeacherMeng(ctx, x, y, faceDir, pose, t, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const rig = resolveWalkingAdultRig(t, pose, opts, {
      charId: 'teacher', breathSeed: 2.3, talkSeed: 2.1, blinkPeriod: 4.4, waveFreq: 6
    });
    const walking = rig.walking;
    const walkPhase = rig.walkPhase;
    const speech = rig.speech;
    const breath = rig.breath;
    const blink = rig.blink;
    const shY = rig.shY;
    const resolved = rig.resolved;

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 36, 10, 0.24);
    ctx.translate(x, y);
    ctx.scale(faceDir >= 0 ? 1 : -1, 1);

    const hairMain = '#261e22';
    const hairDeep = '#1b1519';
    const hairGloss = '#50454d';
    const cardMain = '#5b7ca1';
    const cardFar = '#4c6a8d';
    const cardShade = '#486688';
    const skirtMain = '#dcc19e';
    const skirtShade = '#c6a781';
    const flatMain = '#4e658a';
    const flatFar = '#405475';
    const skinNear = '#fce0c8';
    const skinFar = '#efd0b6';

    const hipY = -104 + resolved.pelvisDrop;
    drawAdultIKLegsWithFlats(ctx, hipY, resolved.farFoot, resolved.nearFoot, {
      r0: 7.6, r1: 6.8, r2: 6.2,
      farFill: '#eac9b0', farShade: '#dbb598',
      nearFill: '#f5d7c1', nearShade: '#e6c3a8',
      shoeFar: flatFar, shoeNear: flatMain, bowColor: '#fbf5e8'
    });

    // Upper body with breathing, walk bob & talking tilt
    ctx.save();
    ctx.translate(0, -104 + resolved.upperOffsetY);
    ctx.rotate(resolved.torsoTilt);
    ctx.translate(0, 104);

    // Long straight glossy dark hair flowing behind shoulders (sways subtly on walk!)
    const hairSway = walking ? Math.sin(walkPhase) * 3.5 : 0;
    ctx.fillStyle = hairDeep;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-25, -248);
    ctx.bezierCurveTo(-33, -222, -31 + hairSway * 0.5, -186, -24 + hairSway, -162);
    ctx.quadraticCurveTo(-8 + hairSway * 0.6, -154, 10 + hairSway * 0.3, -159);
    ctx.quadraticCurveTo(22, -166, 23, -198);
    ctx.lineTo(20, -246);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Far/leading arm (+22) with 2-bone IK — BEHIND torso
    const farArmIK = Skel.solveLimbTarget(22, shY, resolved.farHand, 28, 27, -1);
    Rig2D.drawJointedLimb(ctx, 22, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 7.6, 6.8, 6.0, cardFar, cardShade, INK, 2.1);
    drawHand(ctx, farArmIK.endX, farArmIK.endY, 8.0, skinFar, INK);

    // Lower warm camel-oat pleated midi skirt + tailored dusty slate-blue cardigan/vest
    Rig2D.drawShoulderOutline(ctx, -22, shY, 7.6, INK, 2.1);
    ctx.save();
    ctx.translate(0, -104);
    ctx.scale(breath.chestScaleX, breath.chestScaleY);
    ctx.translate(0, 104);

    // Camel-oat pleated midi skirt
    drawFillStrokeThenClip(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-24, -134);
      ctx.lineTo(24, -134);
      ctx.lineTo(36, -66);
      ctx.lineTo(-36, -66);
      ctx.closePath();
    }, skirtMain, INK, 2.3, function () {
      ctx.fillStyle = skirtShade;
      ctx.fillRect(-38, -136, 20, 72);
      ctx.strokeStyle = 'rgba(130, 98, 66, 0.34)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-12, -132); ctx.lineTo(-17, -68);
      ctx.moveTo(0, -132);   ctx.lineTo(0, -68);
      ctx.moveTo(12, -132);  ctx.lineTo(17, -68);
      ctx.stroke();
    });

    // Dusty slate-blue tailored cardigan/vest torso with sloping shoulders & gentle waist taper
    drawFillStrokeThenClip(ctx, function () {
      traceGarmentTorso(ctx, {
        topY: -209, botY: -131, neckHalfW: 11.5, shHalfW: 26.5, shDrop: 11,
        midHalfW: 24.5, hemHalfW: 26.5, hemArc: 2.6
      });
    }, cardMain, INK, 2.3, function () {
      ctx.fillStyle = cardShade;
      ctx.fillRect(-29, -210, 15, 84);
      ctx.fillStyle = 'rgba(220, 236, 252, 0.16)';
      ctx.fillRect(12, -204, 14, 58);
    });

    // Inner tailored V-neck lapel & cream blouse front strip
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-8, -208);
    ctx.lineTo(10, -208);
    ctx.lineTo(1, -187);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp white pointed shirt collar peeking neatly above neckline (matches photo!)
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-13, -210);
    ctx.lineTo(-1, -204);
    ctx.lineTo(-9, -195);
    ctx.lineTo(-17, -202);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(15, -210);
    ctx.lineTo(3, -204);
    ctx.lineTo(11, -195);
    ctx.lineTo(19, -202);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle pearl buttons down front center
    ctx.fillStyle = '#fbf5e8';
    ctx.strokeStyle = '#758fa8';
    ctx.lineWidth = 0.9;
    [[-181], [-164], [-147]].forEach(function (by) {
      ctx.beginPath();
      ctx.arc(1, by[0], 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Coral-red lanyard & teacher ID badge
    drawTeacherLanyard(ctx, '#e06d53', '#f2b84b', -10, 10, -11, 17, 21, 2.2);

    // Cute tiny golden sunflower lapel pin (warm nod to Lydia's sunflower artwork!)
    P.drawFlower(ctx, 15, -180, {
      petals: 6, dist: 3.8, rx: 2.3, ry: 2.3, angleOffset: 0,
      petalColor: '#f2b84b', centerColor: '#784e30', centerR: 2.7
    });

    ctx.restore();

    // Near/viewer-side arm (-22) with 2-bone IK — IN FRONT OF torso
    const nearArmIK = Skel.solveLimbTarget(-22, shY, resolved.nearHand, 28, 27, -1);
    Rig2D.drawJointedLimb(ctx, -22, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 7.6, 6.8, 6.0, cardMain, cardShade, INK, 2.1, { openStart: true });
    drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 8.0, skinNear, INK);

    // Head with breathing delay & conversational nod
    ctx.save();
    ctx.translate(0, -214 + breath.headBob);
    ctx.rotate(resolved.headAngle);
    ctx.translate(0, 214);

    // Neck
    P.fillStrokeRounded(ctx, -7, -224, 14, 18, 5, skinNear, INK, 1.9);

    // Long straight glossy dark hair volume tucked neatly behind ears (NO bun!)
    ctx.fillStyle = hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(-1, -252, 29.5, 29.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Smooth side drape behind ear toward shoulders
    ctx.beginPath();
    ctx.moveTo(-25, -246);
    ctx.quadraticCurveTo(-30, -222, -23, -206);
    ctx.quadraticCurveTo(-18, -214, -18, -236);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Small ear + pearl stud earring!
    ctx.fillStyle = skinNear;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(-19.2, -245.5, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8f4ec';
    ctx.strokeStyle = '#9c9285';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(-19.4, -241.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Graceful oval face
    ctx.fillStyle = skinNear;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(4, -247, 23.8, 26.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Clean open-forehead hairline (hair pulled neatly back off forehead — NO bangs, zero gap!)
    ctx.fillStyle = hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-0.5, -255, 29.0, Math.PI - 0.14, 0.08, false);
    ctx.quadraticCurveTo(26.5, -252, 23.8, -242);
    ctx.quadraticCurveTo(22.0, -259, 6.0, -267.5);
    ctx.quadraticCurveTo(-11.0, -266.5, -18.5, -248);
    ctx.quadraticCurveTo(-24.5, -242, -29.0, -248);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle glossy sheen along crown
    ctx.strokeStyle = hairGloss;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-1, -256, 22.0, Math.PI + 0.45, -0.5);
    ctx.stroke();

    Rig2D.drawStorybookFace(ctx, {
      brows: {
        color: '#382c30', lw: 1.6,
        curves: [[-7.0, -254.5, -2.0, -256.8, 3.0, -254.8], [10.8, -254.8, 15.6, -256.8, 20.0, -254.2]]
      },
      blush: { color: 'rgba(235, 168, 150, 0.27)', ovals: [[-4.8, -238.5, 4.2, 2.4], [19.5, -238.5, 4.2, 2.4]] },
      eyes: {
        color: '#241b20', closed: blink || pose === 'happy', closedY: -247.0, closedR: 4.0, closedLw: 2.2,
        centers: [[-1.5, -247.5, -0.04], [16.0, -247.5, 0.04]],
        rx: 3.0, ry: 2.2, catchlightR: 0.95, catchOffsetX: 0.8, catchOffsetY: -0.8
      },
      nose: { color: '#cf957b', lw: 1.4, x: 7.8, y: -241.5, r: 1.9 },
      mouth: {
        x: 7.6, y: -235.5, style: pose === 'happy' ? 'happy' : 'smile', open: speech.mouthOpen, phase: speech.phase, color: '#b56157',
        opts: { closedCurve: 'quad', happyLw: 1.9, smileLw: 1.9, happyHalfW: 5.8, happyTopY: -0.3, happySag: 4.0, smileHalfW: 4.8, smileTopY: 0, smileSag: 2.7 }
      }
    });
    ctx.restore(); // head
    ctx.restore(); // upper body
    ctx.restore(); // root
  }

  function drawMsSonali(ctx, x, y, faceDir, t, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const o = opts || {};
    const rig = resolveWalkingAdultRig(t, o.pose || 'wave', o, {
      charId: o.charId || 'sonali',
      breathSeed: 3.1,
      talkSeed: 3.0,
      blinkPeriod: 4.6,
      shYBase: -188,
      footRestFar: { x: 8, y: -10, footAngle: 0 },
      footRestNear: { x: -8, y: -10, footAngle: 0 },
      farWave: { x: 60, y: -230 },
      waveFreq: 5.2,
      farTalk: { x: 54, y: -168 },
      nearTalk: { x: 4, y: -158 }
    });
    const speech = rig.speech;
    const breath = rig.breath;
    const blink = rig.blink;
    const shY = rig.shY;
    const resolved = rig.resolved;

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 36, 10, 0.24);
    ctx.translate(x, y);
    ctx.scale(faceDir >= 0 ? 1 : -1, 1);

    // Rich South Asian storybook teacher palette
    const hairMain = '#241a1d';
    const hairGloss = '#504248';
    const skinNear = '#c6895f';
    const skinFar = '#b47850';
    const tunicMain = '#9b5b82';
    const tunicFar = '#864b6f';
    const tunicShade = '#7e4467';
    const scarfGold = '#f2b84b';
    const scarfShade = '#d69c34';
    const pantNear = '#f7f0e2';
    const pantFar = '#e5ddce';

    // IK legs: cream slim cropped trousers + warm embroidered plum-brown juttis/flats
    drawAdultIKLegsWithFlats(ctx, -104 + resolved.pelvisDrop, resolved.farFoot, resolved.nearFoot, {
      legLen: 47.2, r0: 7.8, r1: 7.2, r2: 6.6,
      farHipX: 8, nearHipX: -8,
      farFill: pantFar, farShade: '#d4cab8',
      nearFill: pantNear, nearShade: '#e3d9c6',
      shoeFar: '#5c344e', shoeNear: '#6b3e5b',
      dotColor: '#f2b84b'
    });

    ctx.save();
    ctx.translate(0, -104 + resolved.upperOffsetY);
    ctx.rotate(resolved.torsoTilt);
    ctx.translate(0, 104);

    // Long glossy wavy dark hair cascading behind one shoulder
    ctx.fillStyle = hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-24, -252);
    ctx.bezierCurveTo(-36, -230, -34, -196, -27, -172);
    ctx.quadraticCurveTo(-18, -162, -6, -168);
    ctx.quadraticCurveTo(10, -176, 14, -214);
    ctx.lineTo(16, -248);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Far/leading waving arm (+22) with 2-bone IK — BEHIND torso
    const farArmIK = Skel.solveLimbTarget(22, shY, resolved.farHand, 28, 27, -1);
    Rig2D.drawJointedLimb(ctx, 22, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 7.6, 6.8, 6.0, tunicFar, tunicShade, INK, 2.1);
    drawRibbedCuff(ctx, farArmIK.endX, farArmIK.endY, farArmIK.ang2, '#e6b24d', INK);
    drawHand(ctx, farArmIK.endX, farArmIK.endY, 8.0, skinFar, INK);

    // Warm plum embroidered kurta/tunic + golden border trim + marigold draped dupatta scarf
    Rig2D.drawShoulderOutline(ctx, -22, shY, 7.6, INK, 2.1);
    ctx.save();
    ctx.translate(0, -104);
    ctx.scale(breath.chestScaleX, breath.chestScaleY);
    ctx.translate(0, 104);
    drawFillStrokeThenClip(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-26, -206);
      ctx.lineTo(26, -206);
      ctx.lineTo(36, -66);
      ctx.lineTo(-36, -66);
      ctx.closePath();
    }, tunicMain, INK, 2.3, function () {
      ctx.fillStyle = tunicShade;
      ctx.fillRect(-38, -208, 22, 145);
      ctx.fillStyle = 'rgba(232, 190, 214, 0.16)';
      ctx.fillRect(14, -202, 16, 100);
      ctx.fillStyle = scarfGold;
      ctx.fillRect(-40, -79, 80, 6);
      ctx.fillStyle = '#fbf0cf';
      for (let dx = -30; dx <= 30; dx += 10) {
        ctx.beginPath(); ctx.arc(dx, -76, 1.8, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Subtle neckline & tiny golden embroidery diamonds down placket
    ctx.fillStyle = '#753f60';
    ctx.fillRect(-4, -202, 10, 38);
    ctx.fillStyle = scarfGold;
    [-193, -181, -169].forEach(function (ey) {
      ctx.beginPath(); ctx.arc(1, ey, 1.8, 0, Math.PI * 2); ctx.fill();
    });

    // Draped marigold scarf with soft shade & tiny cream fringe tassels
    P.fillStrokeRounded(ctx, -22, -210, 44, 18, 9, scarfGold, INK, 1.9);
    P.fillStrokeRounded(ctx, 5, -196, 15, 50, 6, scarfGold, INK, 1.8);
    ctx.fillStyle = scarfShade;
    ctx.fillRect(6, -194, 4, 46);
    ctx.strokeStyle = '#fff5d6';
    ctx.lineWidth = 1.6;
    [8, 12.5, 17].forEach(function (tx) {
      ctx.beginPath(); ctx.moveTo(tx, -146); ctx.lineTo(tx, -139); ctx.stroke();
    });

    // Teacher lanyard badge
    drawTeacherLanyard(ctx, '#fbf5e8', '#9b5b82', -10, 5, -12, 18, 22, 2.1);
    ctx.restore();

    // Near/viewer-side arm (-22) with 2-bone IK — IN FRONT OF torso
    const nearArmIK = Skel.solveLimbTarget(-22, shY, resolved.nearHand, 28, 27, -1);
    Rig2D.drawJointedLimb(ctx, -22, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 7.6, 6.8, 6.0, tunicMain, tunicShade, INK, 2.1, { openStart: true });
    drawRibbedCuff(ctx, nearArmIK.endX, nearArmIK.endY, nearArmIK.ang2, scarfGold, INK);
    drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 8.0, skinNear, INK);

    // Head with breathing delay & conversational nod
    ctx.save();
    ctx.translate(0, -214 + breath.headBob);
    ctx.rotate(resolved.headAngle);
    ctx.translate(0, 214);

    P.fillStrokeRounded(ctx, -7, -224, 14, 18, 5, skinNear, INK, 1.9);

    ctx.fillStyle = hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-1, -254, 29, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Small ear + sparkling gold hoop earring!
    ctx.fillStyle = skinNear;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.arc(-19.5, -245, 5.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#f2be49';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(-20.0, -237.5, 4.2, 0.25, Math.PI * 1.85); ctx.stroke();

    ctx.fillStyle = skinNear;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(4, -246, 24.5, 25.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Seamless unified top hair cap + graceful side-swept waves (zero gap!)
    ctx.fillStyle = hairMain;
    ctx.beginPath();
    ctx.arc(-1, -254, 28.0, Math.PI - 0.16, 0.06, false);
    ctx.quadraticCurveTo(18, -255, 8, -264);
    ctx.quadraticCurveTo(-8, -262, -16, -246);
    ctx.quadraticCurveTo(-22, -236, -28, -240);
    ctx.closePath();
    ctx.fill();

    // Subtle glossy hair highlight
    ctx.strokeStyle = hairGloss;
    ctx.lineWidth = 2.3;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-1, -256, 21.5, Math.PI + 0.4, -0.5); ctx.stroke();

    // Traditional tiny red bindi
    ctx.fillStyle = '#c94c4c';
    ctx.beginPath();
    ctx.arc(8.2, -257.2, 2.1, 0, Math.PI * 2);
    ctx.fill();

    Rig2D.drawStorybookFace(ctx, {
      brows: {
        color: '#241a1d', lw: 1.6,
        curves: [[-6.8, -253.8, -1.5, -256.0, 3.2, -254.0], [11.4, -254.0, 16.0, -256.0, 20.6, -253.6]]
      },
      blush: { color: 'rgba(218, 128, 114, 0.27)', ovals: [[-4.8, -238.0, 4.3, 2.5], [20.0, -238.0, 4.3, 2.5]] },
      eyes: {
        color: '#22181c', closed: blink, closedY: -247, closedR: 4.0, closedLw: 2.2,
        centers: [[-1.2, -247.3, -0.05], [16.4, -247.3, 0.05]],
        rx: 3.1, ry: 2.3, catchlightR: 0.95, catchOffsetX: 0.8, catchOffsetY: -0.8
      },
      nose: { color: '#8f5938', lw: 1.4, x: 8.0, y: -241.5, r: 1.9 },
      mouth: {
        x: 8.0, y: -235.5, style: 'smile', open: speech.mouthOpen, phase: speech.phase, color: '#6c2d35',
        opts: { closedCurve: 'quad', smileLw: 1.85, smileHalfW: 4.8, smileTopY: 0, smileSag: 2.7, openFill: '#7f2f38', tongueFill: '#c86b74' }
      }
    });
    ctx.restore(); // head
    ctx.restore(); // upper body
    ctx.restore(); // root
  }

  function drawSherry(ctx, x, y, t, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const o = opts || {};
    const faceDir = o.faceDir != null ? o.faceDir : -1;
    const walking = Boolean(o.walking);
    const holdingBlock = !walking && !getCharMagicEffect(o.state, o.charId || 'sherry') && o.holdingProp !== false;

    const rig = resolveChildRig(t, o, {
      charId: 'sherry',
      breathSeed: 4.0,
      talkSeed: 3.8,
      blinkPeriod: 3.8,
      shYBase: -114,
      farWalkX: 15,
      nearWalkX: -14,
      walkHandY: -78,
      idlePosePrefix: holdingBlock ? 'block' : 'free',
      getIdleHands: function (breath, talk, speech) {
        const farHand = holdingBlock
          ? (speech.talking
              ? { x: 42 + Math.sin(speech.phase * 6.5) * 5, y: -136 - talk.elbowFlex * 7, bendDir: -1 }
              : { x: 40 + Math.sin(t * 5.2) * 5, y: -144, bendDir: -1 })
          : (speech.talking
              ? { x: 40 + Math.sin(speech.phase * 6.5) * 5, y: -134 - talk.elbowFlex * 7, bendDir: -1 }
              : { x: 35 + Math.sin(t * 4.2) * 4, y: -134, bendDir: -1 });
        // Natural block-cradling near arm: elbow bends back (-1), hand cradles prop cleanly in front of chest
        const nearHand = holdingBlock
          ? {
              x: 14,
              y: -88 + breath.armDrift * 8 + (speech.talking ? -talk.elbowFlex * 5 : 0),
              bendDir: -1
            }
          : (speech.talking
              ? { x: 2 + talk.elbowFlex * 4, y: -92 - talk.gestureWave * 0.45, bendDir: -1 }
              : { x: -18 - breath.armDrift * 5, y: -79, bendDir: -1 });
        return { farHand: farHand, nearHand: nearHand };
      }
    });
    const speech = rig.speech;
    const breath = rig.breath;
    const blink = rig.blink;
    const shY = rig.shY;
    const resolved = rig.resolved;

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 28, 9, 0.22);
    ctx.translate(x, y);
    ctx.scale(faceDir >= 0 ? 1 : -1, 1);

    // Rich storybook Sherry: warm golden-ivory skin, low back ponytail + coral scrunchie, pastel mint cloud sweater + pleated oatmeal skirt
    const hairMain = '#2c2123';
    const hairDeep = '#201719';
    const hairGloss = '#544246';
    const skinNear = '#f6d7bd';
    const skinFar = '#e6c3a7';
    const skinShade = '#ddb99b';
    const sweatMain = '#89cbc3';
    const sweatShade = '#72b5ad';
    const sweatDeep = '#5ea199';
    const sweatRib = '#7dc1b9';
    const sweatRibFar = '#69aba3';
    const skirtMain = '#f3e5cb';
    const skirtShade = '#e2cfa9';
    const hairSway = walking ? Math.sin(rig.walkPhase) * 2.6 : Math.sin(t * 1.7) * 0.7;

    // Helper for tiny 5-point storybook stars on Sherry's sweater
    const drawMiniStar = function (cx, cy, outerR, innerR) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = -Math.PI / 2 + i * Math.PI / 5;
        const r = i % 2 === 0 ? outerR : innerR;
        if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
        else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
      }
      ctx.closePath();
      ctx.fillStyle = '#f8d568';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.05;
      ctx.stroke();
      ctx.restore();
    };

    // IK legs with white crew socks (two mint stripes) + mint-teal Mary Jane strap shoes
    drawChildIKLegs(ctx, -58 + resolved.pelvisDrop, resolved.farFoot, resolved.nearFoot, {
      legLen: 24.4,
      r0: 6.2, r1: 5.6, r2: 5.0,
      farHipX: 8, nearHipX: -8,
      farFill: skinFar, farShade: skinShade,
      nearFill: skinNear, nearShade: skinFar,
      drawShinOverlay: function (c, ik) {
        const sx1 = ik.midX + (ik.endX - ik.midX) * 0.28;
        const sy1 = ik.midY + (ik.endY - ik.midY) * 0.28;
        const sx2 = ik.midX + (ik.endX - ik.midX) * 0.96;
        const sy2 = ik.midY + (ik.endY - ik.midY) * 0.96;
        const dx = sx2 - sx1;
        const dy = sy2 - sy1;
        const len = Math.hypot(dx, dy);
        c.save();
        c.translate(sx1, sy1);
        c.rotate(Math.atan2(dy, dx) - Math.PI / 2);
        P.fillStrokeRounded(c, -6.1, -1, 12.2, len + 2, 3, '#fffdf7', INK, 1.5);
        c.fillStyle = '#79beb6';
        c.fillRect(-5.2, 2.0, 10.4, 1.7);
        c.fillRect(-5.2, 5.0, 10.4, 1.5);
        c.restore();
      },
      drawShoe: function (c, foot, ik, isFar) {
        const shoeCol = isFar ? '#5c9f98' : '#6db4ac';
        // Rounded Mary Jane shoe body
        P.fillStrokeRounded(c, -8.5, -2.5, 21.5, 14, 6.5, shoeCol, INK, 1.9);
        // Warm tan outsole
        c.fillStyle = '#dcc8a6';
        c.strokeStyle = INK;
        c.lineWidth = 1.2;
        c.beginPath();
        c.roundRect(-7.5, 8.2, 19.5, 3.6, 2);
        c.fill();
        c.stroke();
        // Rounded instep cutout showing white sock
        c.fillStyle = '#fffdf7';
        c.beginPath();
        c.ellipse(1.5, -1.0, 5.2, 3.6, 0, 0, Math.PI);
        c.fill();
        // Mary Jane strap across instep
        c.strokeStyle = INK;
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(-2.5, -1.2);
        c.quadraticCurveTo(1.8, 1.8, 6.2, -1.0);
        c.stroke();
      }
    });

    ctx.save();
    ctx.translate(0, -58 + resolved.upperOffsetY);
    ctx.rotate(resolved.torsoTilt);
    ctx.translate(0, 58);

    // Far/leading arm (+15) — BEHIND torso
    const farArmIK = Skel.solveLimbTarget(15, shY, resolved.farHand, 19, 18, -1);
    Rig2D.drawJointedLimb(ctx, 15, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 6.8, 6.0, 5.2, sweatShade, sweatDeep, INK, 2.0);
    drawRibbedCuff(ctx, farArmIK.endX, farArmIK.endY, farArmIK.ang2, sweatRibFar, INK);
    drawHand(ctx, farArmIK.endX, farArmIK.endY, 5.9, skinFar, INK);

    // Finely pleated oatmeal-cream A-line skirt + cozy pastel mint knit sweater
    Rig2D.drawShoulderOutline(ctx, -14, shY, 6.8, INK, 2.0);
    ctx.save();
    ctx.translate(0, -58);
    ctx.scale(breath.chestScaleX, breath.chestScaleY);
    ctx.translate(0, 58);

    // Soft flared pleated oatmeal skirt with gentle wavy scalloped hem
    drawFillStrokeThenClip(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-20, -83);
      ctx.lineTo(20, -83);
      ctx.quadraticCurveTo(25.5, -67, 31.5, -50.5);
      ctx.quadraticCurveTo(24, -46.8, 16, -49.2);
      ctx.quadraticCurveTo(8, -46.2, 0, -48.6);
      ctx.quadraticCurveTo(-8, -46.2, -16, -49.2);
      ctx.quadraticCurveTo(-24, -46.8, -31.5, -50.5);
      ctx.quadraticCurveTo(-25.5, -67, -20, -83);
      ctx.closePath();
    }, skirtMain, INK, 2.15, function () {
      ctx.fillStyle = skirtShade;
      ctx.fillRect(-32, -83, 15, 38);
      ctx.fillStyle = 'rgba(255, 250, 238, 0.42)';
      ctx.fillRect(10, -82, 14, 34);
      // Crisp vertical knife pleats fanning softly toward scalloped hem
      ctx.strokeStyle = 'rgba(154, 126, 90, 0.48)';
      ctx.lineWidth = 1.25;
      [-16.5, -11, -5.5, 0, 5.5, 11, 16.5].forEach(function (px) {
        ctx.beginPath();
        ctx.moveTo(px, -82);
        ctx.lineTo(px * 1.42, -47.5);
        ctx.stroke();
      });
    });

    // Cozy pastel mint-sage knit pullover with sloping shoulders, soft blousing & ribbed waistband
    drawFillStrokeThenClip(ctx, function () {
      traceGarmentTorso(ctx, {
        topY: -129, botY: -77.5, neckHalfW: 10.5, shHalfW: 22.8, shDrop: 8.5,
        midHalfW: 22.2, hemHalfW: 20.6, ribH: 8.0, blouseOut: 2.2, hemArc: 2.2
      });
    }, sweatMain, INK, 2.2, function () {
      ctx.fillStyle = sweatShade;
      ctx.fillRect(-26, -131, 13, 58);
      ctx.fillStyle = 'rgba(235, 255, 250, 0.28)';
      ctx.fillRect(9, -126, 13, 40);
      // Soft knit drape crease above ribbed hem
      ctx.strokeStyle = 'rgba(58, 108, 102, 0.26)';
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-11, -89); ctx.quadraticCurveTo(2, -86.5, 13, -90);
      ctx.stroke();
      // Ribbed bottom sweater hem with fine knit stitch lines
      ctx.fillStyle = sweatRib;
      ctx.fillRect(-25, -85.5, 50, 11.5);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-24, -85.5);
      ctx.quadraticCurveTo(0, -83.8, 24, -85.5);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(54, 96, 92, 0.42)';
      ctx.lineWidth = 1.1;
      for (let rx = -18; rx <= 18; rx += 4.2) {
        ctx.beginPath();
        ctx.moveTo(rx, -84.8);
        ctx.lineTo(rx, -76.0);
        ctx.stroke();
      }
    });

    // Ribbed crew neckline with fine knit rib marks (3/4 centered at +2.5)
    ctx.fillStyle = sweatRib;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(2.5, -127.0, 12.2, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(54, 96, 92, 0.45)';
    ctx.lineWidth = 1.05;
    [-6.5, -2.5, 2.5, 7.5, 11.0].forEach(function (nx) {
      ctx.beginPath();
      ctx.moveTo(nx, -124.8);
      ctx.lineTo(nx, -122.2);
      ctx.stroke();
    });
    ctx.fillStyle = skinNear;
    ctx.beginPath();
    ctx.ellipse(2.5, -128.0, 7.8, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Puffy outlined cream cloud + two cute golden 5-point stars (matching concept art!)
    ctx.save();
    ctx.fillStyle = '#fffbf2';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(-4.5, -96.5);
    ctx.bezierCurveTo(-8.8, -96.5, -9.2, -102.8, -4.4, -103.6);
    ctx.bezierCurveTo(-3.6, -109.0, 4.2, -110.2, 7.2, -105.4);
    ctx.bezierCurveTo(12.2, -105.8, 14.0, -98.8, 9.5, -96.8);
    ctx.quadraticCurveTo(3.0, -95.2, -4.5, -96.5);
    ctx.closePath();
    ctx.fill();
    // Subtle warm underside tint on cloud
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#efe2cc';
    ctx.fillRect(-10, -98.8, 25, 4);
    ctx.restore();
    ctx.stroke();
    // Two golden 5-point stars (upper-right & lower-left of cloud)
    drawMiniStar(12.8, -109.0, 3.7, 1.65);
    drawMiniStar(-7.2, -92.8, 3.1, 1.4);
    ctx.restore();

    ctx.restore(); // breathing chest

    // Near/viewer-side arm (-14) — IN FRONT OF torso (+ optional block/storybook)
    const nearL1 = holdingBlock ? 18 : 19;
    const nearL2 = holdingBlock ? 17 : 18;
    const nearArmIK = Skel.solveLimbTarget(-14, shY, resolved.nearHand, nearL1, nearL2, -1);
    Rig2D.drawJointedLimb(ctx, -14, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 6.8, 6.0, 5.2, sweatMain, sweatShade, INK, 2.0, { openStart: true });
    drawRibbedCuff(ctx, nearArmIK.endX, nearArmIK.endY, nearArmIK.ang2, sweatRib, INK);
    if (holdingBlock) {
      if (o.holdingBook) {
        ctx.save();
        ctx.translate(nearArmIK.endX + 4, nearArmIK.endY - 10);
        ctx.rotate(0.08);
        window.LydiaGame.Art.Props.drawStorybook(ctx, 0, 0, 0.52);
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(nearArmIK.endX + 4, nearArmIK.endY - 9);
        ctx.rotate(0.07);
        P.fillStrokeRounded(ctx, -8.5, -8.5, 17, 17, 3, '#f2b84b', INK, 1.8);
        ctx.fillStyle = '#f8d57e';
        ctx.fillRect(-6, -6, 12, 4);
        ctx.fillStyle = '#e06d53';
        ctx.fillRect(-3, -1, 6, 6);
        ctx.restore();
      }
      drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 5.8, skinNear, INK);
    } else {
      drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 5.9, skinNear, INK);
    }

    // 3/4 Head facing +x: Sherry's soft oval-heart face, wispy parted bangs, low back ponytail & coral scrunchie
    ctx.save();
    ctx.translate(0, -134 + breath.headBob);
    ctx.rotate(resolved.headAngle);
    ctx.translate(0, 134);

    P.fillStrokeRounded(ctx, -5.5, -138, 11, 12, 4, skinNear, INK, 1.8);

    // Neat low back ponytail (-x) with gentle sway & pastel coral scrunchie
    ctx.save();
    ctx.fillStyle = hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-24.5, -153);
    ctx.bezierCurveTo(-36 - hairSway * 0.4, -150, -40 - hairSway, -136, -34 - hairSway * 1.1, -124);
    ctx.quadraticCurveTo(-27 - hairSway * 0.7, -127, -26 - hairSway * 0.4, -134);
    ctx.quadraticCurveTo(-22, -141, -21, -147);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = hairGloss;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-29 - hairSway * 0.3, -146);
    ctx.quadraticCurveTo(-33 - hairSway * 0.6, -138, -31 - hairSway * 0.8, -131);
    ctx.stroke();
    // Coral scrunchie cuff
    ctx.fillStyle = '#f49bb4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(-24.5, -150.5, 4.6, 5.8, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Main hair dome (wraps smoothly around crown and front temple so face sits snugly inside hair)
    ctx.fillStyle = hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(0, -165.0, 27.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Viewer-side ear tucked cleanly beside face
    ctx.fillStyle = skinNear;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(-19.2, -152.5, 4.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#c89a7d';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(-18.9, -152.5, 2.2, 0.7, Math.PI * 1.4);
    ctx.stroke();

    // Sculpted soft oval-heart 3/4 face pulled snugly back into hair contour
    ctx.fillStyle = skinNear;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-18.2, -162);
    ctx.bezierCurveTo(-18.5, -183, 21.0, -183, 22.4, -161.5);
    ctx.bezierCurveTo(23.2, -148, 16.5, -133.8, 2.5, -133.5);
    ctx.bezierCurveTo(-11.0, -133.5, -19.2, -144, -18.2, -162);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Seamless crown hair cap + delicate airy wispy parted forehead bangs framing both temples
    ctx.fillStyle = hairMain;
    ctx.beginPath();
    ctx.arc(0, -165.2, 27.2, Math.PI - 0.14, 0.16, false);
    ctx.quadraticCurveTo(25.2, -157.0, 21.8, -154.5);
    ctx.quadraticCurveTo(21.5, -163.5, 16.8, -167.5);
    ctx.quadraticCurveTo(13.5, -162.5, 9.8, -161.2);
    ctx.quadraticCurveTo(10.0, -168.5, 5.2, -170.5);
    ctx.quadraticCurveTo(3.0, -163.5, -2.0, -162.2);
    ctx.quadraticCurveTo(-2.5, -169.0, -7.2, -170.5);
    ctx.quadraticCurveTo(-11.5, -163.5, -15.5, -161.0);
    ctx.quadraticCurveTo(-17.2, -164.5, -19.5, -155.5);
    ctx.quadraticCurveTo(-24.0, -156.5, -27.2, -161.5);
    ctx.closePath();
    ctx.fill();

    // Delicate loose wispy hair strands framing both ear and front cheek
    ctx.strokeStyle = hairMain;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-17.2, -154);
    ctx.quadraticCurveTo(-20.2, -145, -15.0, -139.5);
    ctx.moveTo(22.2, -156);
    ctx.quadraticCurveTo(23.8, -148.5, 20.8, -143.5);
    ctx.stroke();

    // Subtle dark-espresso crown highlight
    ctx.strokeStyle = hairGloss;
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12.0, -175.0);
    ctx.quadraticCurveTo(0, -179.0, 12.0, -175.0);
    ctx.stroke();

    // Sherry's expressive facial features shifted cleanly forward (+x) in 3/4 facing direction
    Rig2D.drawStorybookFace(ctx, {
      brows: {
        color: '#2e2224', lw: 1.65,
        curves: [[-7.2, -161.2, -3.5, -163.2, 0.0, -161.4], [9.4, -161.4, 12.8, -163.2, 16.0, -161.2]]
      },
      blush: { color: 'rgba(232, 156, 138, 0.28)', ovals: [[-6.0, -147.8, 4.0, 2.3], [15.4, -147.8, 3.8, 2.3]] },
      eyes: {
        color: '#21191c', closed: blink, closedY: -155.4, closedR: 3.8, closedLw: 2.2,
        centers: [[-3.4, -155.6, -0.07], [12.6, -155.6, 0.07]],
        rx: 3.2, ry: 2.3, catchlightR: 1.0, catchOffsetX: 0.9, catchOffsetY: -0.75
      },
      nose: { color: '#c48d72', lw: 1.4, x: 5.3, y: -150.8, r: 1.75 },
      mouth: {
        x: 4.8, y: -144.6, style: 'smile', open: speech.mouthOpen, phase: speech.phase, color: '#b4625b',
        opts: Object.assign({}, GENTLE_MOUTH_OPTS, { smileHalfW: 3.8, smileSag: 1.7, smileLw: 1.8 })
      }
    });
    ctx.restore(); // head
    ctx.restore(); // upper body
    ctx.restore(); // root
  }

  function drawJoyce(ctx, x, y, t, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const o = opts || {};
    const faceDir = o.faceDir != null ? o.faceDir : -1;
    const walking = Boolean(o.walking);
    const holdingBook = !walking && !getCharMagicEffect(o.state, o.charId || 'joyce') && o.holdingProp !== false;

    const rig = resolveChildRig(t, o, {
      charId: 'joyce',
      breathSeed: 5.2,
      talkSeed: 4.9,
      blinkPeriod: 4.1,
      shYBase: -114,
      farWalkX: 15,
      nearWalkX: -14,
      walkHandY: -80,
      farSwingAmp: 16,
      nearSwingAmp: 18,
      talkLeanFactor: 0.75,
      idlePosePrefix: holdingBook ? 'book' : 'free',
      getIdleHands: function (breath, talk, speech) {
        const bookLiftTarget = breath.armDrift * 10 + (speech.talking ? -talk.elbowFlex * 5 : 0);
        const farHand = holdingBook
          ? { x: 31, y: -86 + bookLiftTarget, bendDir: -1 }
          : (speech.talking
              ? { x: 33 + talk.elbowFlex * 3, y: -96 - talk.gestureWave * 0.45, bendDir: -1 }
              : { x: 20 + breath.armDrift * 6, y: -80, bendDir: -1 });
        const nearHand = holdingBook
          ? { x: 13, y: -82 + bookLiftTarget, bendDir: -1 }
          : (speech.talking
              ? { x: 2 + talk.elbowFlex * 3, y: -91 + talk.gestureWave * 0.4, bendDir: -1 }
              : { x: -17 - breath.armDrift * 6, y: -80, bendDir: -1 });
        return { farHand: farHand, nearHand: nearHand };
      },
      extendPose: function (poseSpec, breath, talk, speech) {
        poseSpec.bookLift = breath.armDrift * 10 + (speech.talking ? -talk.elbowFlex * 5 : 0);
      }
    });
    const speech = rig.speech;
    const breath = rig.breath;
    const blink = rig.blink;
    const shY = rig.shY;
    const resolved = rig.resolved;

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 28, 9, 0.22);
    ctx.translate(x, y);
    ctx.scale(faceDir >= 0 ? 1 : -1, 1);

    // Rich storybook Joyce: plump rosy cheeks, cheerful high ponytail + yellow bow, pastel lavender pinafore over cream puff-sleeve blouse + daisy pocket!
    const hairMain = '#36282a';
    const hairGloss = '#614b4f';
    const skinNear = '#fde0ca';
    const skinShade = '#ecc8ae';
    const skinFar = '#edd0b8';
    const skinDeep = '#ddb89c';
    const blouseMain = '#fff9ec';
    const blouseShade = '#efe2ca';
    const dressMain = '#c2aad8';
    const dressShade = '#ab90c4';
    const dressLight = '#d8c5eb';
    const ribbonGold = '#f2b84b';
    const hairSway = walking ? Math.sin(rig.walkPhase) * 3.0 : Math.sin(t * 1.9 + 1.0) * 0.9;

    // Short cream puff-sleeve helper oriented along the upper arm so bare forearms show below!
    const drawPuffBlouseSleeve = function (shX, shYPos, armIK, isFar) {
      const ang = Math.atan2(armIK.midY - shYPos, armIK.midX - shX);
      const fillCol = isFar ? blouseShade : blouseMain;
      const shadeCol = isFar ? '#e0d1b6' : blouseShade;
      ctx.save();
      ctx.translate(shX, shYPos);
      ctx.rotate(ang);
      // Fluffy puffed upper sleeve (extends ~13px down upper arm)
      ctx.fillStyle = fillCol;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-2, -6.4);
      ctx.bezierCurveTo(3.5, -11.5, 11.5, -10.5, 13.5, -6.0);
      ctx.quadraticCurveTo(14.8, 0, 13.5, 6.0);
      ctx.bezierCurveTo(11.5, 10.5, 3.5, 11.5, -2, 6.4);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = shadeCol;
      ctx.fillRect(-3, 2.5, 19, 10);
      // Soft vertical puff gather folds
      ctx.strokeStyle = 'rgba(155, 132, 105, 0.42)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(4, -7.5); ctx.quadraticCurveTo(7.5, -3.5, 11.5, -4.5);
      ctx.moveTo(4, 7.5); ctx.quadraticCurveTo(7.5, 3.5, 11.5, 4.5);
      ctx.stroke();
      ctx.restore();
      ctx.stroke();
      // Delicate ruffled cuff band around upper arm
      ctx.fillStyle = fillCol;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.roundRect(11.0, -6.4, 3.6, 12.8, 1.8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    // IK legs: warm cream tights + dusty-plum Mary Jane strap flats
    drawChildIKLegs(ctx, -58 + resolved.pelvisDrop, resolved.farFoot, resolved.nearFoot, {
      legLen: 24.4,
      r0: 6.2, r1: 5.6, r2: 5.0,
      farHipX: 8, nearHipX: -8,
      farFill: '#eae0cc', farShade: '#dad0ba',
      nearFill: '#f7f0de', nearShade: '#e8dec8',
      drawShoe: function (c, foot, ik, isFar) {
        const shoeCol = isFar ? '#835980' : '#9a6d97';
        P.fillStrokeRounded(c, -8.5, -2.5, 21, 14, 6.5, shoeCol, INK, 1.9);
        // Warm beige outsole
        c.fillStyle = '#d8c3a5';
        c.strokeStyle = INK;
        c.lineWidth = 1.2;
        c.beginPath();
        c.roundRect(-7.5, 8.2, 19.0, 3.6, 2);
        c.fill();
        c.stroke();
        // Rounded Mary Jane instep cutout showing cream tights
        c.fillStyle = isFar ? '#eae0cc' : '#f7f0de';
        c.beginPath();
        c.ellipse(1.5, -1.0, 5.2, 3.6, 0, 0, Math.PI);
        c.fill();
        // Curved plum Mary Jane strap across instep
        c.strokeStyle = INK;
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(-2.5, -1.2);
        c.quadraticCurveTo(1.8, 1.8, 6.2, -1.0);
        c.stroke();
      }
    });

    ctx.save();
    ctx.translate(0, -58 + resolved.upperOffsetY);
    ctx.rotate(resolved.torsoTilt);
    ctx.translate(0, 58);

    const armL1 = holdingBook ? 17.5 : 18;
    const armL2 = holdingBook ? 16.5 : 17;

    // Far/leading arm (+15) — bare forearm below cream puff sleeve, BEHIND torso
    const farArmIK = Skel.solveLimbTarget(15, shY, resolved.farHand, armL1, armL2, -1);
    Rig2D.drawJointedLimb(ctx, 15, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 5.5, 4.7, 4.3, skinFar, skinDeep, INK, 1.95);
    drawHand(ctx, farArmIK.endX, farArmIK.endY, holdingBook ? 5.2 : 5.7, skinFar, INK);
    drawPuffBlouseSleeve(15, shY - 1, farArmIK, true);

    // Layered pastel lavender pinafore dress over cream scalloped Peter Pan collar blouse
    ctx.save();
    ctx.translate(0, -58);
    ctx.scale(breath.chestScaleX, breath.chestScaleY);
    ctx.translate(0, 58);

    // Visible upper cream blouse yoke & tiny button placket beneath pinafore neckline
    P.fillStrokeRounded(ctx, -18, -129, 36, 20, 8, blouseMain, INK, 1.9);
    ctx.strokeStyle = 'rgba(155, 132, 105, 0.55)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(2.5, -124);
    ctx.lineTo(2.5, -112);
    ctx.stroke();
    ctx.fillStyle = '#e4d5bc';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(2.5, -119.5, 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(2.5, -115.0, 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Softly flared pastel lavender pinafore dress with U-scoop neckline & gentle wavy A-line hem!
    drawFillStrokeThenClip(ctx, function () {
      ctx.beginPath();
      // Left strap rising to shoulder, curving into pinafore bib scoop below collar
      ctx.moveTo(-17.5, -127.5);
      ctx.lineTo(-11.5, -127.5);
      ctx.quadraticCurveTo(-8.0, -113.5, 2.5, -113.5);
      ctx.quadraticCurveTo(13.0, -113.5, 14.5, -127.5);
      ctx.lineTo(19.0, -127.5);
      // Armhole scoops & gently flared A-line skirt sides
      ctx.quadraticCurveTo(20.5, -108, 22.0, -88);
      ctx.quadraticCurveTo(28.5, -70, 33.5, -51.0);
      // Soft wavy storybook skirt hem
      ctx.quadraticCurveTo(25.0, -46.2, 16.5, -49.2);
      ctx.quadraticCurveTo(8.0, -45.5, 0, -48.5);
      ctx.quadraticCurveTo(-8.0, -45.5, -16.5, -49.2);
      ctx.quadraticCurveTo(-25.0, -46.2, -33.5, -51.0);
      ctx.quadraticCurveTo(-28.5, -70, -22.0, -88);
      ctx.quadraticCurveTo(-20.5, -108, -17.5, -127.5);
      ctx.closePath();
    }, dressMain, INK, 2.2, function () {
      ctx.fillStyle = dressShade;
      ctx.fillRect(-35, -129, 17, 86);
      ctx.fillStyle = dressLight;
      ctx.globalAlpha = 0.42;
      ctx.fillRect(10, -125, 16, 60);
      ctx.globalAlpha = 1;
      // Soft gathered waist seam & gentle radiating skirt folds
      ctx.strokeStyle = 'rgba(98, 72, 134, 0.48)';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(-23, -88.5);
      ctx.quadraticCurveTo(0, -86.2, 23, -88.5);
      ctx.stroke();
      ctx.lineWidth = 1.15;
      [-15, -7.5, 1, 9.5, 16.5].forEach(function (px) {
        ctx.beginPath();
        ctx.moveTo(px, -87.5);
        ctx.quadraticCurveTo(px * 1.18, -68, px * 1.38, -48.5);
        ctx.stroke();
      });
    });

    // Cute rounded patch pocket on front skirt (+x) with outlined white daisy + green stem & leaves!
    ctx.save();
    ctx.fillStyle = '#cbb4e0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(7.5, -78.5);
    ctx.lineTo(21.5, -78.5);
    ctx.lineTo(21.5, -67.5);
    ctx.quadraticCurveTo(21.5, -61.5, 14.5, -61.5);
    ctx.quadraticCurveTo(7.5, -61.5, 7.5, -67.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Little green stem + two leaves
    ctx.strokeStyle = '#5c9158';
    ctx.lineWidth = 1.35;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(14.5, -69.0);
    ctx.lineTo(14.5, -63.5);
    ctx.stroke();
    ctx.fillStyle = '#7bb36d';
    ctx.beginPath();
    ctx.ellipse(12.2, -65.5, 2.3, 1.15, -0.45, 0, Math.PI * 2);
    ctx.ellipse(16.8, -65.5, 2.3, 1.15, 0.45, 0, Math.PI * 2);
    ctx.fill();
    // Outlined daisy flower
    P.drawFlower(ctx, 14.5, -71.5, {
      petals: 6, dist: 2.7, rx: 1.75, ry: 1.35, angleOffset: 0.2,
      petalColor: '#fffdf8', centerColor: '#f6cb52', centerR: 1.7
    });
    ctx.restore();

    // Delicate scalloped cream Peter Pan collar wrapping around neckline (3/4 shifted toward +x)
    ctx.save();
    ctx.fillStyle = blouseMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    // Left scalloped wing
    ctx.beginPath();
    ctx.moveTo(1.5, -125.5);
    ctx.quadraticCurveTo(-5.5, -130.5, -14.5, -127.0);
    ctx.quadraticCurveTo(-15.5, -122.0, -11.2, -121.2);
    ctx.quadraticCurveTo(-8.5, -118.5, -4.8, -120.5);
    ctx.quadraticCurveTo(-1.0, -118.2, 1.8, -122.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Right scalloped wing
    ctx.beginPath();
    ctx.moveTo(2.5, -125.5);
    ctx.quadraticCurveTo(9.5, -130.5, 17.0, -127.0);
    ctx.quadraticCurveTo(17.8, -122.0, 13.8, -121.2);
    ctx.quadraticCurveTo(11.2, -118.5, 7.8, -120.5);
    ctx.quadraticCurveTo(4.2, -118.2, 2.0, -122.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore(); // breathing chest

    // Open storybook held cleanly in 3/4 view between far & near hands
    const nearArmIK = Skel.solveLimbTarget(-14, shY, resolved.nearHand, armL1, armL2, -1);
    if (holdingBook) {
      const bookLift = resolved.bookLift;
      ctx.save();
      ctx.translate(23, -86 + bookLift);
      ctx.rotate(-0.10);
      P.fillStrokeRounded(ctx, -18, -12, 36, 23, 3, '#fffdf8', INK, 2);
      ctx.fillStyle = '#e5def5'; ctx.fillRect(-16, -10, 15, 19);
      ctx.fillStyle = '#f8e6bd'; ctx.fillRect(1, -10, 15, 19);
      ctx.strokeStyle = '#7b66a8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 11); ctx.stroke();
      ctx.fillStyle = '#9e8ac7'; ctx.fillRect(-13, -5, 9, 2); ctx.fillRect(-13, 0, 7, 2);
      ctx.fillStyle = '#e06d53'; ctx.beginPath(); ctx.arc(8.5, -1, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Near/viewer-side arm (-14) — bare forearm below cream puff sleeve, IN FRONT OF torso
    Rig2D.drawJointedLimb(ctx, -14, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 5.5, 4.7, 4.3, skinNear, skinShade, INK, 1.95);
    drawHand(ctx, nearArmIK.endX, nearArmIK.endY, holdingBook ? 5.2 : 5.7, skinNear, INK);
    drawPuffBlouseSleeve(-14, shY - 1, nearArmIK, false);

    // 3/4 Head facing +x: Joyce's super-cute plump rosy cheeks, big sparkling eyes, high ponytail + yellow bow
    ctx.save();
    ctx.translate(0, -134 + breath.headBob);
    ctx.rotate(resolved.headAngle);
    ctx.translate(0, 134);

    P.fillStrokeRounded(ctx, -5.5, -138, 11, 12, 4, skinNear, INK, 1.8);

    // Cheerful high back ponytail (-x) with bouncy sway & butter-yellow ribbon bow!
    ctx.save();
    ctx.fillStyle = hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-21, -177);
    ctx.bezierCurveTo(-34 - hairSway * 0.4, -184, -42 - hairSway, -171, -37 - hairSway * 1.1, -155);
    ctx.quadraticCurveTo(-32 - hairSway * 0.8, -158, -31 - hairSway * 0.6, -150);
    ctx.quadraticCurveTo(-24 - hairSway * 0.4, -156, -23, -166);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = hairGloss;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-27 - hairSway * 0.3, -174);
    ctx.quadraticCurveTo(-34 - hairSway * 0.6, -169, -33 - hairSway * 0.8, -160);
    ctx.stroke();
    // Butter-yellow ribbon bow perched at ponytail base
    ctx.save();
    ctx.translate(-22.0, -180.0);
    ctx.rotate(-0.55);
    ctx.fillStyle = ribbonGold;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(-5.2, 0, 5.4, 3.4, -0.22, 0, Math.PI * 2);
    ctx.ellipse(5.2, 0, 5.4, 3.4, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff3bf';
    ctx.beginPath();
    ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // Subtle short nape wisp tucked neatly behind lower hair dome
    ctx.strokeStyle = hairMain;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-16.5, -143.5);
    ctx.quadraticCurveTo(-19.0, -139.0, -16.2, -135.5);
    ctx.stroke();

    // Main hair dome (wraps smoothly around crown and front temple so face sits snugly inside hair)
    ctx.fillStyle = hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(0, -165.0, 27.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Small viewer-side ear tucked cleanly beside face
    ctx.fillStyle = skinNear;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(-19.2, -152.5, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sculpted 3/4 face pulled snugly back into hair with Joyce's cute plump rounded cheeks!
    ctx.fillStyle = skinNear;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-18.5, -162);
    ctx.bezierCurveTo(-18.5, -183, 21.5, -183, 22.8, -161);
    ctx.bezierCurveTo(24.8, -147.0, 18.2, -132.8, 2.6, -132.5);
    ctx.bezierCurveTo(-12.5, -132.5, -20.5, -143.5, -18.5, -162);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Seamless crown hair cap + Joyce's diagonal side-parted wispy forehead bangs framing both temples!
    ctx.fillStyle = hairMain;
    ctx.beginPath();
    ctx.arc(0, -165.2, 27.4, Math.PI - 0.14, 0.16, false);
    ctx.quadraticCurveTo(25.2, -157.0, 21.8, -154.5);
    ctx.quadraticCurveTo(21.2, -163.0, 15.8, -160.0);
    ctx.quadraticCurveTo(11.5, -166.5, 6.2, -171.0);
    ctx.quadraticCurveTo(2.5, -163.5, -2.5, -161.5);
    ctx.quadraticCurveTo(-5.5, -168.5, -10.5, -169.5);
    ctx.quadraticCurveTo(-15.5, -163.5, -19.2, -154.8);
    ctx.quadraticCurveTo(-24.0, -156.0, -27.4, -161.5);
    ctx.closePath();
    ctx.fill();

    // Delicate wispy side strands framing both ear and front cheek
    ctx.strokeStyle = hairMain;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-17.2, -153.5);
    ctx.quadraticCurveTo(-19.8, -145.5, -15.2, -140.0);
    ctx.moveTo(22.4, -156.0);
    ctx.quadraticCurveTo(24.0, -148.5, 21.2, -143.5);
    ctx.stroke();

    // Soft warm hair gloss highlight
    ctx.strokeStyle = hairGloss;
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12.0, -175.0);
    ctx.quadraticCurveTo(0, -178.5, 11.5, -175.0);
    ctx.stroke();

    // Joyce's radiant facial features shifted cleanly forward (+x) in 3/4 facing direction
    Rig2D.drawStorybookFace(ctx, {
      brows: {
        color: '#463437', lw: 1.35,
        curves: [[-7.0, -161.8, -3.6, -163.8, -0.1, -162.0], [9.4, -162.0, 12.8, -163.8, 16.2, -161.8]]
      },
      blush: { color: 'rgba(240, 146, 138, 0.34)', ovals: [[-5.8, -147.2, 4.6, 2.7], [15.8, -147.2, 4.4, 2.7]] },
      eyes: {
        color: '#231a1d', closed: blink, closedY: -155.4, closedR: 4.0, closedLw: 2.2,
        centers: [[-3.2, -155.6, -0.03], [12.8, -155.6, 0.03]],
        rx: 3.45, ry: 2.95, catchlightR: 1.15, catchOffsetX: 0.95, catchOffsetY: -0.95
      },
      nose: { color: '#d19880', lw: 1.3, x: 5.5, y: -150.6, r: 1.55 },
      mouth: {
        x: 5.1, y: -145.0, style: 'happy', open: speech.mouthOpen, phase: speech.phase, color: '#b8645d',
        opts: GENTLE_MOUTH_OPTS
      }
    });
    ctx.restore(); // head
    ctx.restore(); // upper body
    ctx.restore(); // root
  }

  function drawClassmate(ctx, x, y, helped, t, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Props = window.LydiaGame.Art.Props;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const o = opts || {};
    const faceDir = o.faceDir != null ? o.faceDir : -1;

    const rig = resolveChildRig(t, o, {
      charId: 'friend',
      breathSeed: 6.1,
      talkSeed: 5.7,
      shYBase: -112,
      farWalkX: 20,
      nearWalkX: -18,
      walkHandY: -76,
      farSwingAmp: 18,
      nearSwingAmp: 18,
      idlePosePrefix: helped ? 'helped' : 'worried',
      getIdleHands: function (breath, talk, speech) {
        if (helped) {
          const ballLift = breath.armDrift * 6 + (speech.talking ? -talk.elbowFlex * 5 : 0);
          return {
            farHand: { x: 27, y: -88 + ballLift, bendDir: -1 },
            nearHand: { x: 9, y: -84 + ballLift, bendDir: -1 }
          };
        }
        let farHand = { x: 25, y: -78 + Math.sin(t * 2.4) * 2, bendDir: -1 };
        if (speech.talking) {
          farHand = { x: 40, y: -112 - talk.elbowFlex * 8 + talk.gestureWave * 0.65, bendDir: -1 };
        }
        let nearHand = { x: -19 - breath.armDrift * 6, y: -77, bendDir: -1 };
        if (speech.talking) {
          nearHand = { x: -2 + talk.elbowFlex * 5, y: -96 - talk.gestureWave * 0.5, bendDir: -1 };
        }
        return { farHand: farHand, nearHand: nearHand };
      },
      extendPose: function (poseSpec) {
        poseSpec.hop = helped ? -Math.abs(Math.sin(t * 5.2)) * 7 : 0;
      }
    });
    const speech = rig.speech;
    const breath = rig.breath;
    const shY = rig.shY;
    const resolved = rig.resolved;

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 28, 9, 0.22);
    ctx.translate(x, y + resolved.hop);
    ctx.scale(faceDir >= 0 ? 1 : -1, 1);

    // Rich sporty classmate: tousled chestnut hair + striped rugby sweatshirt + patched denim joggers + mustard sneakers!
    const hairMain = '#54382b';
    const teeGold = '#f6d27a';
    const teeShade = '#e2bc61';
    const pantMain = '#4c6c8a';
    const pantFar = '#3f5c78';
    const capBlue = '#5d86ad';

    // IK legs in canonical +x = forward space
    drawChildIKLegs(ctx, -58 + resolved.pelvisDrop, resolved.farFoot, resolved.nearFoot, {
      legLen: 24.4,
      r0: 6.5, r1: 5.9, r2: 5.4,
      farHipX: 8, nearHipX: -8,
      farFill: pantFar, farShade: '#324a62',
      nearFill: pantMain, nearShade: '#3b5873',
      drawKneeOverlay: function (c, ik, isFar) {
        c.save();
        c.translate(ik.midX, ik.midY);
        c.rotate((ik.ang1 + ik.ang2) * 0.5 - Math.PI / 2);
        P.fillStrokeRounded(c, -4.3, -4.3, 8.6, 8.6, 2.5, isFar ? '#c6a278' : '#d4b084', INK, 1.1);
        c.restore();
      },
      drawShinOverlay: function (c, ik) {
        const cx = ik.midX + (ik.endX - ik.midX) * 0.80;
        const cy = ik.midY + (ik.endY - ik.midY) * 0.80;
        c.save();
        c.translate(cx, cy);
        c.rotate(ik.ang2 - Math.PI / 2);
        P.fillStrokeRounded(c, -7.2, -3.0, 14.4, 6.0, 2.5, '#7a98b3', INK, 1.4);
        c.restore();
      },
      drawShoe: function (c, foot, ik, isFar) {
        P.fillStrokeRounded(c, -8.5, -2, 21, 14, 6, isFar ? '#dca33a' : '#f2b84b', INK, 2.0);
        c.fillStyle = '#fffdf8';
        c.fillRect(-6.5, 8, 17, 4);
        c.fillRect(7.5, 3, 5, 5);
      }
    });

    ctx.save();
    ctx.translate(0, -58 + resolved.upperOffsetY);
    ctx.rotate(resolved.torsoTilt);
    ctx.translate(0, 58);

    // Far/leading arm (+20) — BEHIND torso and ball
    const farArmIK = Skel.solveLimbTarget(20, shY, resolved.farHand, 19, 18, -1);
    Rig2D.drawJointedLimb(ctx, 20, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 6.4, 5.5, 4.9, '#e8c266', '#d6b054', INK, 2.0);
    drawRibbedCuff(ctx, farArmIK.endX, farArmIK.endY, farArmIK.ang2, '#d4aa4d', INK);
    drawHand(ctx, farArmIK.endX, farArmIK.endY, 6.0, '#f3cfb4', INK);

    // Honey-yellow & cream striped rugby sweatshirt with collar, hem & tiny sporty crest
    Rig2D.drawShoulderOutline(ctx, -18, shY, 6.4, INK, 2.0);
    ctx.save();
    ctx.translate(0, -58);
    ctx.scale(breath.chestScaleX, breath.chestScaleY);
    ctx.translate(0, 58);
    const traceClassmateTop = function () {
      traceGarmentTorso(ctx, {
        topY: -125, botY: -57, neckHalfW: 9.5, shHalfW: 22.5, shDrop: 8.5,
        midHalfW: 22.0, hemHalfW: 20.5, ribH: 8.0, blouseOut: 2.0, hemArc: 2.4
      });
    };
    drawFillStrokeThenClip(ctx, traceClassmateTop, teeGold, INK, 2.25, function () {
      ctx.fillStyle = '#fbf5e8';
      ctx.fillRect(-25, -106, 50, 11);
      ctx.fillRect(-25, -84, 50, 11);
      ctx.fillStyle = 'rgba(130, 92, 24, 0.15)';
      ctx.fillRect(-25, -126, 13, 74);
      ctx.fillStyle = teeShade;
      ctx.fillRect(-25, -65, 50, 11);
      ctx.strokeStyle = 'rgba(120, 86, 24, 0.32)';
      ctx.lineWidth = 1.1;
      for (let rx = -17; rx <= 17; rx += 5) {
        ctx.beginPath(); ctx.moveTo(rx, -64.5); ctx.lineTo(rx, -56.5); ctx.stroke();
      }
    });
    // Crisp ribbed collar & tiny blue sporty crest badge
    ctx.fillStyle = '#fbf5e8'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(0, -123, 10.5, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = capBlue;
    ctx.beginPath(); ctx.arc(9, -113, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff5c2';
    ctx.beginPath(); ctx.arc(9, -113, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Near/viewer-side arm (-18) — solve IK before drawing ball so ball sits anchored between his hands!
    const nearArmIK = Skel.solveLimbTarget(-18, shY, resolved.nearHand, 19, 18, -1);

    // Ball cradled securely between far hand (behind) and near hand (in front) — never floating!
    if (helped) {
      const ballX = o.walking ? nearArmIK.endX + 6 : (farArmIK.endX + nearArmIK.endX) * 0.5 + 3;
      const ballY = o.walking ? nearArmIK.endY - 4 : (farArmIK.endY + nearArmIK.endY) * 0.5 - 3;
      Props.drawBall(ctx, ballX, ballY, 16.5);
    }

    // Near/viewer-side arm & hand drawn IN FRONT of ball so he visibly holds it!
    Rig2D.drawJointedLimb(ctx, -18, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 6.4, 5.5, 4.9, teeGold, teeShade, INK, 2.0, { openStart: true });
    drawRibbedCuff(ctx, nearArmIK.endX, nearArmIK.endY, nearArmIK.ang2, teeShade, INK);
    drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 6.0, '#ffe0c7', INK);

    // 3/4 Head facing +x with breathing delay & conversational nod
    ctx.save();
    ctx.translate(0, -132 + breath.headBob);
    ctx.rotate(resolved.headAngle);
    ctx.translate(0, 132);

    P.fillStrokeRounded(ctx, -6, -135, 12, 12, 4, '#ffe0c7', INK, 1.8);

    // Tousled warm chestnut-brown hair (no cap, seamless crown & cute cowlick tuft!)
    ctx.fillStyle = hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(-1, -161, 26.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute tiny cowlick tuft on top
    ctx.beginPath();
    ctx.moveTo(0, -186);
    ctx.quadraticCurveTo(-6, -194, -12, -185);
    ctx.quadraticCurveTo(-7, -187, -1, -185);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Small viewer-side ear tucked beside face
    ctx.fillStyle = '#ffe0c7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(-20.5, -152.5, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe0c7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(2, -154, 23.2, 22.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Unified top hair cap + layered tousled bangs (zero hairline gap, clears eyebrows!)
    ctx.fillStyle = hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(-0.5, -162, 26.2, Math.PI - 0.10, 0.14, false);
    ctx.quadraticCurveTo(21.5, -163.5, 17.5, -167.5);
    ctx.quadraticCurveTo(12.5, -163.0, 6.5, -168.0);
    ctx.quadraticCurveTo(1.5, -162.5, -4.5, -168.5);
    ctx.quadraticCurveTo(-8.5, -162.5, -13.5, -166.5);
    ctx.quadraticCurveTo(-17.5, -163.5, -19.2, -153.5);
    ctx.quadraticCurveTo(-23.5, -154, -26.5, -159.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle warm chestnut crown sheen
    ctx.strokeStyle = '#7a5543';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -163, 19.5, Math.PI + 0.45, -0.55);
    ctx.stroke();

    const isSad = Boolean(o.sad);
    Rig2D.drawStorybookFace(ctx, {
      brows: {
        color: '#3d2a20', lw: 1.5,
        curves: isSad
          ? [[-9.5, -159.2, -6.15, -160.3, -2.8, -161.4], [13.5, -159.2, 10.15, -160.3, 6.8, -161.4]]
          : [[-9.5, -160.2, -6, -162.0, -2.5, -160.2], [6.5, -160.2, 10, -162.0, 13.5, -160.2]]
      },
      blush: { color: 'rgba(236, 172, 154, 0.27)', ovals: [[-9, -147, 4.0, 2.3], [13, -147, 4.0, 2.3]] },
      eyes: {
        color: '#241b20', closed: false,
        centers: [[-6, -154.2, 0], [10, -154.2, 0]],
        rx: 3.1, ry: 2.5, catchlightR: 0.95, catchOffsetX: 0.9, catchOffsetY: -0.8
      },
      nose: { color: '#d39a82', lw: 1.3, x: 2, y: -150.2, r: 1.5 },
      mouth: {
        x: 2, y: -145.5, style: isSad ? 'worried' : (helped ? 'happy' : 'smile'), open: speech.mouthOpen, phase: speech.phase, color: '#b86b64',
        opts: { openBaseW: 3.4, openAmpW: 1.35, openBaseH: 0.65, openAmpH: 3.2, openOffsetY: isSad ? 1.8 : 1.5, openLw: 1.5 }
      }
    });
    ctx.restore(); // head
    ctx.restore(); // upper body
    ctx.restore(); // root
  }

  function drawMsSarah(ctx, x, y, faceDir, pose, t, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const rig = resolveWalkingAdultRig(t, pose, opts, {
      charId: 'sarah', breathSeed: 2.7, talkSeed: 2.5, blinkPeriod: 4.3, waveFreq: 5.8
    });
    const walking = rig.walking;
    const walkPhase = rig.walkPhase;
    const speech = rig.speech;
    const breath = rig.breath;
    const blink = rig.blink;
    const shY = rig.shY;
    const resolved = rig.resolved;

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 36, 10, 0.24);
    ctx.translate(x, y);
    ctx.scale(faceDir >= 0 ? 1 : -1, 1);

    const hairMain = '#23191d';
    const hairDeep = '#171014';
    const hairGloss = '#4c3e45';
    const skinNear = '#ecc0a1';
    const skinFar = '#dba988';
    const blouseMain = '#fff7ea';
    const blouseFar = '#efe4d3';
    const blouseShade = '#e6d9c4';
    const smockMain = '#759c74';
    const smockShade = '#5d825c';
    const smockPocket = '#88ad86';
    const pantNear = '#483e42';
    const pantFar = '#393034';
    const shoeNear = '#cf9240';
    const shoeFar = '#b57c32';

    const hipY = -104 + resolved.pelvisDrop;
    drawAdultIKLegsWithFlats(ctx, hipY, resolved.farFoot, resolved.nearFoot, {
      r0: 8.2, r1: 7.3, r2: 6.6,
      farFill: pantFar, farShade: '#2e2629',
      nearFill: pantNear, nearShade: pantFar,
      shoeFar: shoeFar, shoeNear: shoeNear, bowColor: '#fbf3e2'
    });

    // Upper body with breathing, walk bob & talking tilt
    ctx.save();
    ctx.translate(0, -104 + resolved.upperOffsetY);
    ctx.rotate(resolved.torsoTilt);
    ctx.translate(0, 104);

    // Lush voluminous dark wavy/curly hair cascading behind shoulders (sways gently when walking)
    const hairSway = walking ? Math.sin(walkPhase) * 3.8 : 0;
    ctx.fillStyle = hairDeep;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-26, -252);
    ctx.bezierCurveTo(-40, -234, -40 + hairSway * 0.4, -206, -34 + hairSway * 0.7, -186);
    ctx.bezierCurveTo(-38 + hairSway * 0.85, -172, -29 + hairSway, -158, -16 + hairSway * 0.7, -156);
    ctx.quadraticCurveTo(-2 + hairSway * 0.45, -150, 13 + hairSway * 0.25, -158);
    ctx.bezierCurveTo(26, -166, 29, -188, 25, -210);
    ctx.bezierCurveTo(29, -228, 26, -244, 21, -252);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Far/leading arm (+22) in cream blouse sleeve — BEHIND torso
    const farArmIK = Skel.solveLimbTarget(22, shY, resolved.farHand, 28, 27, -1);
    Rig2D.drawJointedLimb(ctx, 22, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 7.8, 7.0, 6.2, blouseFar, blouseShade, INK, 2.1);
    drawHand(ctx, farArmIK.endX, farArmIK.endY, 8.0, skinFar, INK);

    // Torso: cream long-sleeve blouse + olive-sage linen art apron smock with craft pocket & brushes!
    Rig2D.drawShoulderOutline(ctx, -22, shY, 7.8, INK, 2.1);
    ctx.save();
    ctx.translate(0, -104);
    ctx.scale(breath.chestScaleX, breath.chestScaleY);
    ctx.translate(0, 104);

    // Cream blouse base with sloping shoulders beneath linen smock
    const traceArtBlouse = function () {
      traceGarmentTorso(ctx, {
        topY: -209, botY: -162, neckHalfW: 11, shHalfW: 26, shDrop: 10,
        midHalfW: 25, hemHalfW: 24, hemArc: 2.0
      });
    };
    ctx.fillStyle = blouseMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    traceArtBlouse();
    ctx.fill();
    ctx.stroke();

    // Olive-sage A-line linen art pinafore/apron smock
    drawFillStrokeThenClip(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-22, -198);
      ctx.lineTo(22, -198);
      ctx.lineTo(34, -84);
      ctx.quadraticCurveTo(0, -78, -34, -84);
      ctx.closePath();
    }, smockMain, INK, 2.3, function () {
      ctx.fillStyle = smockShade;
      ctx.fillRect(-36, -200, 19, 125);
      ctx.fillStyle = 'rgba(232, 248, 226, 0.18)';
      ctx.fillRect(12, -196, 15, 92);
      ctx.strokeStyle = 'rgba(54, 82, 54, 0.25)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-12, -162); ctx.lineTo(-17, -84);
      ctx.moveTo(10, -162);  ctx.lineTo(14, -84);
      ctx.stroke();
    });

    // Twin linen apron shoulder straps over cream blouse
    P.fillStrokeRounded(ctx, -18, -209, 9, 18, 3, smockMain, INK, 1.7);
    P.fillStrokeRounded(ctx, 10, -209, 9, 18, 3, smockMain, INK, 1.7);
    // Cute wooden buttons attaching straps
    ctx.fillStyle = '#c28d52';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.arc(-13.5, -193, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(14.5, -193, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Gentle rounded cream collar peeking between straps
    ctx.strokeStyle = '#d8cbb6';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0.5, -207, 9.5, 0.25, Math.PI - 0.25);
    ctx.stroke();

    // Cute miniature wooden artist palette pin with 3 colorful paint dots on chest!
    ctx.save();
    ctx.translate(-9, -174);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#e5be8a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8.5, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e06d53'; ctx.beginPath(); ctx.arc(-3.5, -1.6, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2b84b'; ctx.beginPath(); ctx.arc(0.4, -2.5, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5d86ad'; ctx.beginPath(); ctx.arc(3.8, -0.4, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = smockMain; ctx.beginPath(); ctx.arc(-1.8, 2.2, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 3 colorful paintbrushes / crayons peeking out of front craft pocket!
    ctx.save();
    P.fillStrokeRounded(ctx, 2, -162, 5.2, 22, 2, '#e06d53', INK, 1.3);
    ctx.fillStyle = '#f5d08a'; ctx.fillRect(2.6, -162, 4.0, 5);
    P.fillStrokeRounded(ctx, 8.5, -165, 5.2, 25, 2, '#f2b84b', INK, 1.3);
    ctx.fillStyle = '#4c3e45'; ctx.fillRect(9.1, -165, 4.0, 5);
    P.fillStrokeRounded(ctx, 15, -160, 5.2, 20, 2, '#5d86ad', INK, 1.3);
    ctx.fillStyle = '#fff5d6'; ctx.fillRect(15.6, -160, 4.0, 4.5);
    ctx.restore();

    // Front linen craft pocket
    P.fillStrokeRounded(ctx, -2, -148, 26, 26, 5, smockPocket, INK, 1.8);
    ctx.strokeStyle = 'rgba(255, 250, 238, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(2, -143); ctx.lineTo(20, -143);
    ctx.stroke();

    // Waist tie ribbon knot on side edge
    ctx.fillStyle = '#537352';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(-25, -146, 5.5, 3.2, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // Near/viewer-side arm (-22) in cream blouse sleeve — IN FRONT OF torso
    const nearArmIK = Skel.solveLimbTarget(-22, shY, resolved.nearHand, 28, 27, -1);
    Rig2D.drawJointedLimb(ctx, -22, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 7.8, 7.0, 6.2, blouseMain, blouseShade, INK, 2.1, { openStart: true });
    drawRibbedCuff(ctx, nearArmIK.endX, nearArmIK.endY, nearArmIK.ang2, '#e6d9c4', INK);
    drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 8.0, skinNear, INK);

    // Head with breathing delay & conversational nod
    ctx.save();
    ctx.translate(0, -214 + breath.headBob);
    ctx.rotate(resolved.headAngle);
    ctx.translate(0, 214);

    // Neck
    P.fillStrokeRounded(ctx, -7, -224, 14, 18, 5, skinNear, INK, 1.9);

    // Full wavy dark hair dome volume behind head
    ctx.fillStyle = hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(-1, -252, 31.8, 30.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft wavy side locks framing jaw/shoulders
    ctx.beginPath();
    ctx.moveTo(-25, -248);
    ctx.bezierCurveTo(-37, -232, -35, -214, -27, -198);
    ctx.quadraticCurveTo(-21, -206, -21, -222);
    ctx.quadraticCurveTo(-18, -234, -19, -244);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Small ear + cute dangling pearl-drop earring (matches photo!)
    ctx.fillStyle = skinNear;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(-19.5, -245.5, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#c8c0b4';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-19.5, -240.5);
    ctx.lineTo(-19.5, -235.5);
    ctx.stroke();
    ctx.fillStyle = '#f8f2e8';
    ctx.strokeStyle = '#8b8075';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.ellipse(-19.5, -233.5, 2.7, 3.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Warm, friendly fuller round-oval face (matches photo!)
    ctx.fillStyle = skinNear;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(4, -246, 25.2, 25.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Seamless open-forehead center/soft-parted wavy dark hairline (zero bangs, zero gap!)
    ctx.fillStyle = hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.85;
    ctx.beginPath();
    ctx.arc(-0.5, -254.5, 30.8, Math.PI - 0.14, 0.1, false);
    ctx.bezierCurveTo(30.5, -242, 30.0, -226, 25.0, -218);
    ctx.quadraticCurveTo(22.0, -236, 17.5, -253);
    ctx.quadraticCurveTo(10.5, -267.5, 1.5, -266.0);
    ctx.quadraticCurveTo(-11.0, -265.0, -19.5, -245);
    ctx.quadraticCurveTo(-24.5, -230, -30.5, -244);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glossy wave highlight arcs across hair crown & side waves
    ctx.strokeStyle = hairGloss;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-1, -256, 23.0, Math.PI + 0.45, -0.52);
    ctx.moveTo(-29, -234);
    ctx.quadraticCurveTo(-32, -222, -27, -212);
    ctx.stroke();

    Rig2D.drawStorybookFace(ctx, {
      brows: {
        color: '#312328', lw: 1.65,
        curves: [[-7.2, -254.2, -2.0, -257.2, 3.0, -254.5], [11.0, -254.5, 16.0, -257.2, 20.8, -253.8]]
      },
      blush: { color: 'rgba(226, 146, 128, 0.27)', ovals: [[-4.6, -238.0, 4.4, 2.5], [20.0, -238.0, 4.4, 2.5]] },
      eyes: {
        color: '#22181c', closed: blink || pose === 'happy', closedY: -247.0, closedR: 4.1, closedLw: 2.2,
        centers: [[-1.4, -247.4, -0.04], [16.2, -247.4, 0.04]],
        rx: 3.1, ry: 2.35, catchlightR: 0.95, catchOffsetX: 0.8, catchOffsetY: -0.8
      },
      nose: { color: '#bd8363', lw: 1.4, x: 8.0, y: -241.5, r: 2.0 },
      mouth: {
        x: 8.0, y: -235.2, style: pose === 'happy' ? 'happy' : 'smile', open: speech.mouthOpen, phase: speech.phase, color: '#9e4c49',
        opts: { closedCurve: 'quad', happyLw: 2.0, smileLw: 2.0, happyHalfW: 7.2, happyTopY: -0.6, happySag: 5.4, smileHalfW: 6.2, smileTopY: -0.4, smileSag: 4.0, openBaseW: 4.3, openAmpW: 1.55, openBaseH: 0.7, openAmpH: 3.75, openLw: 1.6 }
      }
    });
    ctx.restore(); // head
    ctx.restore(); // upper body
    ctx.restore(); // root
  }

  const RAPUNZEL_BIND_COILS_ADULT = [
    { yOff: -114, tilt: 3.5, hw: 34 },
    { yOff: -129, tilt: -3.2, hw: 34 },
    { yOff: -144, tilt: 3.4, hw: 35 },
    { yOff: -159, tilt: -3.0, hw: 36 },
    { yOff: -174, tilt: 3.2, hw: 36 },
    { yOff: -188, tilt: -2.6, hw: 34 }
  ];

  const RAPUNZEL_BIND_COILS_CHILD = [
    { yOff: -66, tilt: 3.0, hw: 28 },
    { yOff: -81, tilt: -2.8, hw: 28 },
    { yOff: -96, tilt: 3.0, hw: 29 },
    { yOff: -111, tilt: -2.4, hw: 28 }
  ];

  function getRapunzelBindPreset(egg) {
    const isChild = egg && egg.size === 'child';
    return isChild
      ? { coils: RAPUNZEL_BIND_COILS_CHILD, goldLw: 9.8, inkLw: 13.6, backGoldLw: 9.0, backInkLw: 13.0 }
      : { coils: RAPUNZEL_BIND_COILS_ADULT, goldLw: 11.2, inkLw: 15.2, backGoldLw: 10.2, backInkLw: 14.5 };
  }

  function drawRapunzelHairBindBack(ctx, targetX, targetY, egg, t) {
    if (!egg) return;
    const INK = window.LydiaGame.Constants.INK;
    const wrapP = Math.max(0, Math.min(1, egg.wrapProgress || 0));
    if (wrapP <= 0.01) return;
    const preset = getRapunzelBindPreset(egg);
    const coils = preset.coils;
    const count = coils.length;

    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const cp = Math.max(0, Math.min(1, wrapP * count - i));
      if (cp <= 0.02) continue;
      const c = coils[i];
      const cy = targetY + c.yOff;
      const wiggle = Math.sin((t || 0) * 7.5 + i * 0.5) * 1.1;
      const hw = c.hw * (0.45 + 0.55 * cp);
      const yL = cy - c.tilt + wiggle;
      const yR = cy + c.tilt - wiggle;

      // Soft rounded golden hair loop peeking behind target's torso/arms
      ctx.strokeStyle = INK;
      ctx.lineWidth = preset.backInkLw;
      ctx.beginPath();
      ctx.moveTo(targetX - hw - 1, yL);
      ctx.quadraticCurveTo(targetX, cy - 8, targetX + hw + 1, yR);
      ctx.stroke();

      ctx.strokeStyle = '#d9981c';
      ctx.lineWidth = preset.backGoldLw;
      ctx.beginPath();
      ctx.moveTo(targetX - hw - 1, yL);
      ctx.quadraticCurveTo(targetX, cy - 8, targetX + hw + 1, yR);
      ctx.stroke();
    }
    ctx.restore();
  }

  function strokeGoldenHairStrand(ctx, traceFn, goldGrad, inkLw, goldLw, creaseFn, highlightFn) {
    const INK = window.LydiaGame.Constants.INK;
    ctx.strokeStyle = INK;
    ctx.lineWidth = inkLw;
    traceFn();
    ctx.stroke();

    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = goldLw;
    traceFn();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(168, 106, 16, 0.36)';
    ctx.lineWidth = 1.7;
    creaseFn();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 252, 220, 0.68)';
    ctx.lineWidth = 2.3;
    highlightFn();
    ctx.stroke();
  }

  function drawRapunzelHairBindFront(ctx, lydiaX, targetX, targetY, egg, t) {
    if (!egg) return;
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const castP = Math.max(0, Math.min(1, egg.castProgress || 0));
    const wrapP = Math.max(0, Math.min(1, egg.wrapProgress || 0));
    const time = t || 0;
    const preset = getRapunzelBindPreset(egg);
    const coils = preset.coils;
    const dir = targetX >= lydiaX ? 1 : -1;
    const midCoil = coils[Math.floor((coils.length - 1) / 2)];

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 1. Flowing sunlit golden hair tether connecting Lydia to the target (bidirectional!)
    if (castP > 0.01) {
      const startX = lydiaX - dir * 10;
      const startY = (egg && egg.casterY != null ? egg.casterY : C.WALK_Y) - 78;
      const endX = targetX - dir * (midCoil.hw - 4);
      const endY = targetY + midCoil.yOff;
      const curX = startX + (endX - startX) * castP;
      const curY = startY + (endY - startY) * castP;
      const waveAmp = egg.phase === 'cast' ? 28 * Math.sin(castP * Math.PI) : 6;
      const midWave = Math.sin(time * 14) * (egg.phase === 'cast' ? 10 : 3);
      const cp1X = startX + (curX - startX) * 0.34;
      const cp1Y = startY + 24 + waveAmp + midWave;
      const cp2X = startX + (curX - startX) * 0.72;
      const cp2Y = curY - 18 - waveAmp * 0.65 - midWave * 0.8;

      const goldGrad = ctx.createLinearGradient(startX, startY, curX, curY);
      goldGrad.addColorStop(0, '#fae068');
      goldGrad.addColorStop(0.5, '#f2c13a');
      goldGrad.addColorStop(1, '#de9b1d');

      strokeGoldenHairStrand(
        ctx,
        function () {
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.bezierCurveTo(cp1X, cp1Y, cp2X, cp2Y, curX, curY);
        },
        goldGrad,
        13.0,
        9.0,
        function () {
          ctx.beginPath();
          ctx.moveTo(startX, startY + 2);
          ctx.bezierCurveTo(cp1X, cp1Y + 2, cp2X, cp2Y + 2, curX, curY + 2);
        },
        function () {
          ctx.beginPath();
          ctx.moveTo(startX, startY - 2.2);
          ctx.bezierCurveTo(cp1X, cp1Y - 2.2, cp2X, cp2Y - 2.2, curX, curY - 2.2);
        }
      );

      // Glowing curly lasso loop tip during cast / release retraction
      if (wrapP < 0.2 && castP > 0.15) {
        const lx = curX + dir * 10;
        const ly = curY - 4;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 10.5;
        ctx.beginPath();
        ctx.ellipse(lx, ly, 15, 20, dir * 0.25, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#fae068';
        ctx.lineWidth = 6.8;
        ctx.beginPath();
        ctx.ellipse(lx, ly, 15, 20, dir * 0.25, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 253, 220, 0.72)';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.ellipse(lx - dir, ly - 1, 13, 18, dir * 0.25, Math.PI, Math.PI * 1.85);
        ctx.stroke();
      }

      // Shimmering sparkles flying along the golden hair tether
      const spX = startX + (curX - startX) * 0.55;
      const spY = (startY + curY) * 0.5 + midWave * 0.5;
      P.drawFourPointStar(ctx, spX, spY - 12, 4.0 + Math.sin(time * 9) * 1.0, '#fffdf0');
      P.drawFourPointStar(ctx, curX - dir * 8, curY + 12, 3.2, '#fff7cf');
    }

    // 2. Plush sunlit golden hair coils wrapping snugly across target's torso & pinned arms
    if (wrapP > 0.01) {
      const count = coils.length;
      for (let i = 0; i < count; i++) {
        const cp = Math.max(0, Math.min(1, wrapP * count - i));
        if (cp <= 0.02) continue;
        const c = coils[i];
        const cy = targetY + c.yOff;
        const wiggle = Math.sin(time * 7.5 + i * 0.5) * 1.1;
        const startX = targetX - dir * c.hw;
        const endX = startX + dir * c.hw * 2 * cp;
        const yL = cy - c.tilt + wiggle;
        const yR = yL + c.tilt * 2 * cp - wiggle * 2 * cp;
        const midX = (startX + endX) * 0.5;
        const midY = (yL + yR) * 0.5 + 7.2;

        const coilGrad = ctx.createLinearGradient(startX, yL - 6, endX, yR + 6);
        coilGrad.addColorStop(0, '#f3c43c');
        coilGrad.addColorStop(0.45, '#fae068');
        coilGrad.addColorStop(1, '#de9b1d');

        strokeGoldenHairStrand(
          ctx,
          function () {
            ctx.beginPath();
            ctx.moveTo(startX, yL);
            ctx.quadraticCurveTo(midX, midY, endX, yR);
          },
          coilGrad,
          preset.inkLw,
          preset.goldLw,
          function () {
            ctx.beginPath();
            ctx.moveTo(startX + dir, yL + 2.2);
            ctx.quadraticCurveTo(midX, midY + 2.2, endX - dir, yR + 2.2);
          },
          function () {
            ctx.beginPath();
            ctx.moveTo(startX + dir * 2, yL - 2.4);
            ctx.quadraticCurveTo(midX, midY - 2.4, endX - dir * 2, yR - 2.4);
          }
        );
      }

      // Twinkling magical golden stars around target when coiled
      if (wrapP > 0.45) {
        const sPulse = Math.sin(time * 8) * 1.1;
        const botY = targetY + coils[0].yOff;
        const topY = targetY + coils[coils.length - 1].yOff;
        const sideR = coils[coils.length - 1].hw + 3;
        P.drawFourPointStar(ctx, targetX + dir * sideR, topY + 6, 4.4 + sPulse, '#fffdf2');
        P.drawFourPointStar(ctx, targetX - dir * (sideR + 4), botY - 8, 3.6 - sPulse * 0.7, '#fff7cf');
        P.drawFourPointStar(ctx, targetX + dir * (sideR - 8), botY - 12, 3.0 + sPulse * 0.5, '#ffffff');
      }
    }

    ctx.restore();
  }

  const ELSA_ICE_PRESETS = {
    adult: { halfW: 52, height: 298, midY: -152, baseSpikeH: 38, snowR: 10.0 },
    child: { halfW: 44, height: 204, midY: -102, baseSpikeH: 28, snowR: 8.0 }
  };

  function traceIceCrystalBlock(ctx, cx, baseY, preset) {
    const hw = preset.halfW;
    const h = preset.height;
    const topY = baseY - h;
    ctx.beginPath();
    ctx.moveTo(cx - hw * 0.90, baseY);
    ctx.lineTo(cx - hw * 1.06, baseY - h * 0.24);
    ctx.lineTo(cx - hw * 1.02, baseY - h * 0.68);
    ctx.lineTo(cx - hw * 0.92, topY + h * 0.14);
    ctx.lineTo(cx - hw * 0.62, topY + 6);
    ctx.lineTo(cx - hw * 0.12, topY - 6);
    ctx.lineTo(cx + hw * 0.42, topY + 4);
    ctx.lineTo(cx + hw * 0.88, topY + h * 0.12);
    ctx.lineTo(cx + hw * 1.04, baseY - h * 0.64);
    ctx.lineTo(cx + hw * 1.06, baseY - h * 0.22);
    ctx.lineTo(cx + hw * 0.90, baseY);
    ctx.closePath();
  }

  function drawIceShardSpike(ctx, x, baseY, w, h, tilt, fill, stroke) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.rotate(tilt || 0);
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.8;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, 0);
    ctx.lineTo(-w * 0.22, -h * 0.72);
    ctx.lineTo(0, -h);
    ctx.lineTo(w * 0.26, -h * 0.68);
    ctx.lineTo(w * 0.5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Crisp frosty highlight ridge
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-w * 0.10, -h * 0.16);
    ctx.lineTo(0, -h * 0.88);
    ctx.stroke();
    ctx.restore();
  }

  function drawElsaIceFreezeBack(ctx, targetX, targetY, egg, t) {
    if (!egg) return;
    const wrapP = Math.max(0, Math.min(1, egg.wrapProgress || 0));
    const castP = Math.max(0, Math.min(1, egg.castProgress || 0));
    if (wrapP <= 0.01 && castP <= 0.05) return;
    const preset = ELSA_ICE_PRESETS[egg.size === 'child' ? 'child' : 'adult'];
    const time = t || 0;
    const baseY = targetY + 10;

    ctx.save();
    // Ground frost halo ring
    const ringScale = 0.35 + 0.65 * Math.max(wrapP, castP * 0.45);
    const haloGrad = ctx.createRadialGradient(targetX, baseY - 2, 4, targetX, baseY - 2, preset.halfW * 1.38 * ringScale);
    haloGrad.addColorStop(0, 'rgba(218, 250, 255, 0.72)');
    haloGrad.addColorStop(0.55, 'rgba(116, 214, 250, 0.42)');
    haloGrad.addColorStop(1, 'rgba(116, 214, 250, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.ellipse(targetX, baseY - 2, preset.halfW * 1.38 * ringScale, 15 * ringScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cool crystalline aura & back ice spikes rising behind target
    if (wrapP > 0.02) {
      const auraGrad = ctx.createRadialGradient(targetX, targetY + preset.midY, 12, targetX, targetY + preset.midY, preset.halfW * 1.6);
      auraGrad.addColorStop(0, 'rgba(205, 248, 255, ' + (0.42 * wrapP).toFixed(3) + ')');
      auraGrad.addColorStop(1, 'rgba(105, 206, 248, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.ellipse(targetX, targetY + preset.midY, preset.halfW * 1.55, preset.height * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();

      const spikeFill = 'rgba(148, 228, 255, 0.68)';
      const spikeInk = '#2e7ba3';
      const sh = preset.baseSpikeH * wrapP;
      drawIceShardSpike(ctx, targetX - preset.halfW * 0.88, baseY, 18, sh * 1.25, -0.32, spikeFill, spikeInk);
      drawIceShardSpike(ctx, targetX + preset.halfW * 0.88, baseY, 18, sh * 1.35, 0.30, spikeFill, spikeInk);
      drawIceShardSpike(ctx, targetX - preset.halfW * 0.65, baseY - preset.height * 0.52 * wrapP, 14, sh * 0.82, -0.58, spikeFill, spikeInk);
      drawIceShardSpike(ctx, targetX + preset.halfW * 0.68, baseY - preset.height * 0.58 * wrapP, 14, sh * 0.90, 0.56, spikeFill, spikeInk);
      // Tiny rotating snowflake halo peeking behind upper crystal edge
      if (wrapP > 0.55) {
        drawSnowflake(ctx, targetX - preset.halfW * 0.92, targetY + preset.midY - 24, preset.snowR * 0.9, 'rgba(235, 252, 255, 0.85)', 1.5);
        drawSnowflake(ctx, targetX + preset.halfW * 0.96, targetY + preset.midY + 12, preset.snowR * 0.8, 'rgba(235, 252, 255, 0.8)', 1.4);
      }
    }
    ctx.restore();
    void time;
  }

  function drawElsaIceFreezeFront(ctx, lydiaX, targetX, targetY, egg, t) {
    if (!egg) return;
    const C = window.LydiaGame.Constants;
    const P = window.LydiaGame.Art.Primitives;
    const castP = Math.max(0, Math.min(1, egg.castProgress || 0));
    const wrapP = Math.max(0, Math.min(1, egg.wrapProgress || 0));
    const time = t || 0;
    const preset = ELSA_ICE_PRESETS[egg.size === 'child' ? 'child' : 'adult'];
    const dir = targetX >= lydiaX ? 1 : -1;
    const baseY = targetY + 10;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 1. Swirling icy magic stream shooting from Elsa's extended hand during cast & wrap
    const showBeam = castP > 0.01 && (egg.phase === 'cast' || egg.phase === 'wrap' || (egg.phase === 'release' && wrapP <= 0.05));
    if (showBeam) {
      const startX = lydiaX + dir * 34;
      const startY = (egg && egg.casterY != null ? egg.casterY : C.WALK_Y) - 118;
      const endX = targetX - dir * (preset.halfW * 0.52);
      const endY = targetY + preset.midY + 6;
      const curX = startX + (endX - startX) * castP;
      const curY = startY + (endY - startY) * castP;
      const wave = Math.sin(time * 16) * (egg.phase === 'cast' ? 14 : 6);
      const cp1X = startX + (curX - startX) * 0.34;
      const cp1Y = startY - 16 + wave;
      const cp2X = startX + (curX - startX) * 0.72;
      const cp2Y = curY + 14 - wave * 0.8;

      const beamGrad = ctx.createLinearGradient(startX, startY, curX, curY);
      beamGrad.addColorStop(0, 'rgba(232, 252, 255, 0.95)');
      beamGrad.addColorStop(0.5, 'rgba(98, 214, 255, 0.86)');
      beamGrad.addColorStop(1, 'rgba(220, 250, 255, 0.92)');

      // Soft outer frost glow
      ctx.strokeStyle = 'rgba(130, 224, 255, 0.42)';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.bezierCurveTo(cp1X, cp1Y, cp2X, cp2Y, curX, curY);
      ctx.stroke();

      // Main cyan-ice magic ribbon
      ctx.strokeStyle = beamGrad;
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.bezierCurveTo(cp1X, cp1Y, cp2X, cp2Y, curX, curY);
      ctx.stroke();

      // Bright crisp inner swirl strand
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(startX, startY - 1);
      ctx.bezierCurveTo(cp1X, cp1Y - wave * 0.55, cp2X, cp2Y + wave * 0.5, curX, curY);
      ctx.stroke();

      // Magic snowflake burst at Elsa's casting hand & beam tip
      drawSnowflake(ctx, startX, startY, 7.5 + Math.sin(time * 12) * 1.4, '#ffffff', 1.6);
      drawSnowflake(ctx, curX, curY, 10.5 + Math.sin(time * 10) * 1.8, '#e8fbff', 1.8);
      P.drawFourPointStar(ctx, startX + (curX - startX) * 0.5, (startY + curY) * 0.5 + wave * 0.3, 4.8, '#ffffff');
      P.drawFourPointStar(ctx, startX + (curX - startX) * 0.78, (startY + curY) * 0.5 - 14, 3.8, '#dcf9ff');
    }

    // 2. Sculpted translucent faceted ice crystal rising smoothly over the target
    if (wrapP > 0.01) {
      const clipTopY = baseY - preset.height * wrapP - 6;
      ctx.save();
      ctx.beginPath();
      ctx.rect(targetX - preset.halfW * 1.5, clipTopY, preset.halfW * 3.0, preset.height * wrapP + 20);
      ctx.clip();

      // Translucent crystal body gradient (low opacity over center so NPC face stays crisp!)
      const iceGrad = ctx.createLinearGradient(targetX - preset.halfW, baseY - preset.height, targetX + preset.halfW, baseY);
      iceGrad.addColorStop(0, 'rgba(210, 248, 255, 0.44)');
      iceGrad.addColorStop(0.45, 'rgba(114, 212, 248, 0.28)');
      iceGrad.addColorStop(0.82, 'rgba(84, 188, 236, 0.38)');
      iceGrad.addColorStop(1, 'rgba(220, 250, 255, 0.52)');
      ctx.fillStyle = iceGrad;
      traceIceCrystalBlock(ctx, targetX, baseY, preset);
      ctx.fill();

      // Clipped diagonal glossy crystal sheen bands & internal prism facet ridges
      ctx.save();
      traceIceCrystalBlock(ctx, targetX, baseY, preset);
      ctx.clip();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.beginPath();
      ctx.moveTo(targetX - preset.halfW * 1.05, baseY - preset.height * 0.35);
      ctx.lineTo(targetX - preset.halfW * 0.15, baseY - preset.height * 1.05);
      ctx.lineTo(targetX + preset.halfW * 0.18, baseY - preset.height * 1.05);
      ctx.lineTo(targetX - preset.halfW * 0.72, baseY - preset.height * 0.20);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.beginPath();
      ctx.moveTo(targetX + preset.halfW * 0.22, baseY + 4);
      ctx.lineTo(targetX + preset.halfW * 1.08, baseY - preset.height * 0.52);
      ctx.lineTo(targetX + preset.halfW * 1.15, baseY - preset.height * 0.32);
      ctx.lineTo(targetX + preset.halfW * 0.52, baseY + 4);
      ctx.closePath();
      ctx.fill();

      // Subtle 3D prism facet lines along edges (keeps center clear around face)
      ctx.strokeStyle = 'rgba(240, 252, 255, 0.62)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(targetX - preset.halfW * 0.70, baseY - preset.height * 0.88);
      ctx.lineTo(targetX - preset.halfW * 0.56, baseY - preset.height * 0.56);
      ctx.lineTo(targetX - preset.halfW * 0.82, baseY);
      ctx.moveTo(targetX + preset.halfW * 0.68, baseY - preset.height * 0.90);
      ctx.lineTo(targetX + preset.halfW * 0.58, baseY - preset.height * 0.58);
      ctx.lineTo(targetX + preset.halfW * 0.82, baseY);
      ctx.stroke();

      // Frosted snow crust near bottom ankles
      const frostGrad = ctx.createLinearGradient(0, baseY - 38, 0, baseY);
      frostGrad.addColorStop(0, 'rgba(232, 252, 255, 0)');
      frostGrad.addColorStop(1, 'rgba(232, 252, 255, 0.58)');
      ctx.fillStyle = frostGrad;
      ctx.fillRect(targetX - preset.halfW * 1.2, baseY - 38, preset.halfW * 2.4, 40);
      ctx.restore();

      // Crisp faceted ice outline + bright inner frosty rim
      ctx.strokeStyle = '#256c91';
      ctx.lineWidth = 2.6;
      traceIceCrystalBlock(ctx, targetX, baseY, preset);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(245, 253, 255, 0.72)';
      ctx.lineWidth = 1.2;
      traceIceCrystalBlock(ctx, targetX, baseY + 1, {
        halfW: preset.halfW - 2.4,
        height: preset.height - 2.4,
        midY: preset.midY,
        baseSpikeH: preset.baseSpikeH
      });
      ctx.stroke();

      // Glowing rising frost freeze-line crest during wrap/release
      if (wrapP < 0.98) {
        const crestY = baseY - preset.height * wrapP;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(targetX - preset.halfW * 1.02, crestY);
        ctx.lineTo(targetX + preset.halfW * 1.02, crestY);
        ctx.stroke();
      }
      ctx.restore();

      // Foreground base frost crystal shards
      const fsh = preset.baseSpikeH * 0.78 * wrapP;
      drawIceShardSpike(ctx, targetX - preset.halfW * 0.74, baseY + 2, 16, fsh, -0.22, 'rgba(216, 250, 255, 0.78)', '#2a7094');
      drawIceShardSpike(ctx, targetX + preset.halfW * 0.76, baseY + 2, 16, fsh * 1.08, 0.24, 'rgba(182, 240, 255, 0.78)', '#2a7094');

      // Twinkling snowflakes & 4-point ice stars glittering around the frozen block
      if (wrapP > 0.35) {
        const pulse = Math.sin(time * 7.5) * 1.1;
        drawSnowflake(ctx, targetX + dir * (preset.halfW + 6), baseY - preset.height * 0.78, preset.snowR * 0.85, '#ffffff', 1.6);
        P.drawFourPointStar(ctx, targetX - dir * (preset.halfW + 5), baseY - preset.height * 0.62, 4.6 + pulse, '#ffffff');
        P.drawFourPointStar(ctx, targetX + dir * (preset.halfW * 0.88), baseY - preset.height * 0.30, 3.8 - pulse * 0.5, '#dffaff');
        P.drawFourPointStar(ctx, targetX - dir * (preset.halfW * 0.55), baseY - preset.height - 6, 4.2 + pulse * 0.7, '#eefcff');
      }
    }

    ctx.restore();
  }

  const RAINBOW_XRAY_PRESETS = {
    adult: {
      halfW: 52, height: 294, skullY: -244, skullR: 22,
      spineTop: -214, spineBot: -118, hipY: -114, kneeY: -62, footY: -12,
      shY: -192, armSpan: 34, ribW: 21, pelvisW: 20, boneLw: 5.0
    },
    child: {
      halfW: 43, height: 198, skullY: -158, skullR: 17.5,
      spineTop: -134, spineBot: -78, hipY: -75, kneeY: -42, footY: -12,
      shY: -124, armSpan: 26, ribW: 16.5, pelvisW: 15.5, boneLw: 4.1
    }
  };

  function drawRainbowXrayBack(ctx, targetX, targetY, egg, t) {
    if (!egg) return;
    const wrapP = Math.max(0, Math.min(1, egg.wrapProgress || 0));
    const castP = Math.max(0, Math.min(1, egg.castProgress || 0));
    if (wrapP <= 0.01 && castP <= 0.05) return;
    const preset = RAINBOW_XRAY_PRESETS[egg.size === 'child' ? 'child' : 'adult'];
    const baseY = targetY + 10;
    const ringScale = 0.35 + 0.65 * Math.max(wrapP, castP * 0.5);

    ctx.save();
    // Glowing cyan-mint scan ring on the floor beneath target
    const haloGrad = ctx.createRadialGradient(targetX, baseY - 2, 4, targetX, baseY - 2, preset.halfW * 1.35 * ringScale);
    haloGrad.addColorStop(0, 'rgba(134, 255, 228, 0.65)');
    haloGrad.addColorStop(0.55, 'rgba(64, 224, 238, 0.32)');
    haloGrad.addColorStop(1, 'rgba(64, 224, 238, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.ellipse(targetX, baseY - 2, preset.halfW * 1.35 * ringScale, 14 * ringScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft radiographic backlight aura
    if (wrapP > 0.02) {
      const auraGrad = ctx.createRadialGradient(targetX, baseY - preset.height * 0.5, 10, targetX, baseY - preset.height * 0.5, preset.halfW * 1.6);
      auraGrad.addColorStop(0, 'rgba(90, 248, 228, ' + (0.36 * wrapP).toFixed(3) + ')');
      auraGrad.addColorStop(1, 'rgba(60, 190, 235, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.ellipse(targetX, baseY - preset.height * 0.5, preset.halfW * 1.5, preset.height * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    void t;
  }

  function drawBoneSegment(ctx, x1, y1, x2, y2, lw, glowColor, boneColor) {
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = lw + 4.4;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = boneColor;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Cute rounded bone-joint balls
    ctx.fillStyle = boneColor;
    [[x1, y1], [x2, y2]].forEach(function (pt) {
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], lw * 0.62, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawCartoonSkeleton(ctx, cx, targetY, preset, t, talking) {
    const glow = 'rgba(92, 246, 224, 0.42)';
    const bone = '#f2ffff';
    const socket = '#092236';
    const lw = preset.boneLw;
    const isAdult = preset === RAINBOW_XRAY_PRESETS.adult;
    const shY = targetY + preset.shY;
    const spineTop = targetY + preset.spineTop;
    const spineBot = targetY + preset.spineBot;
    const hipY = targetY + preset.hipY;
    const kneeY = targetY + preset.kneeY;
    const footY = targetY + preset.footY;
    const skullY = targetY + preset.skullY;
    const r = preset.skullR;
    const jawDrop = talking ? (0.8 + Math.abs(Math.sin((t || 0) * 11)) * 3.8) : 0;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 1. Segmented spine vertebrae beads
    const vertCount = isAdult ? 6 : 5;
    for (let i = 0; i < vertCount; i++) {
      const vy = spineTop + (spineBot - spineTop) * (i / (vertCount - 1));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(cx, vy, lw * 1.45, lw * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = bone;
      ctx.beginPath();
      ctx.ellipse(cx, vy, lw * 0.95, lw * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    drawBoneSegment(ctx, cx, skullY + r * 0.95, cx, spineBot, lw * 0.88, glow, bone);

    // 2. Clavicles & 4 pairs of friendly symmetrical curved ribs
    drawBoneSegment(ctx, cx - preset.armSpan * 0.68, shY, cx + preset.armSpan * 0.68, shY, lw * 0.82, glow, bone);
    const ribCount = 4;
    for (let i = 0; i < ribCount; i++) {
      const ry = shY + 10 + i * (isAdult ? 12.5 : 8.5);
      const rw = preset.ribW * (0.94 + Math.sin((i / (ribCount - 1)) * Math.PI) * 0.16);
      const sag = isAdult ? 5.5 : 3.8;
      [-1, 1].forEach(function (side) {
        ctx.strokeStyle = glow;
        ctx.lineWidth = lw * 0.72 + 3.6;
        ctx.beginPath();
        ctx.moveTo(cx + side * 2, ry);
        ctx.quadraticCurveTo(cx + side * rw, ry - 2, cx + side * rw * 0.86, ry + sag);
        ctx.quadraticCurveTo(cx + side * rw * 0.4, ry + sag + 2.5, cx + side * 4, ry + sag + 1);
        ctx.stroke();

        ctx.strokeStyle = bone;
        ctx.lineWidth = lw * 0.68;
        ctx.beginPath();
        ctx.moveTo(cx + side * 2, ry);
        ctx.quadraticCurveTo(cx + side * rw, ry - 2, cx + side * rw * 0.86, ry + sag);
        ctx.quadraticCurveTo(cx + side * rw * 0.4, ry + sag + 2.5, cx + side * 4, ry + sag + 1);
        ctx.stroke();
      });
    }

    // 3. Cute rounded butterfly pelvis
    const pw = preset.pelvisW;
    const ph = isAdult ? 13 : 10;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(cx - pw * 0.45, hipY, pw * 0.56, ph * 1.15, -0.25, 0, Math.PI * 2);
    ctx.ellipse(cx + pw * 0.45, hipY, pw * 0.56, ph * 1.15, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bone;
    ctx.beginPath();
    ctx.ellipse(cx - pw * 0.42, hipY, pw * 0.46, ph * 0.85, -0.25, 0, Math.PI * 2);
    ctx.ellipse(cx + pw * 0.42, hipY, pw * 0.46, ph * 0.85, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = socket;
    ctx.beginPath();
    ctx.ellipse(cx - pw * 0.42, hipY + 1, pw * 0.16, ph * 0.28, -0.2, 0, Math.PI * 2);
    ctx.ellipse(cx + pw * 0.42, hipY + 1, pw * 0.16, ph * 0.28, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // 4. Arm bones (humerus + radius/ulna + cute tiny hand sparkle balls)
    const armShift = Math.sin((t || 0) * 14) * 1.2;
    [-1, 1].forEach(function (side) {
      const sx = cx + side * preset.armSpan * 0.68;
      const ex = cx + side * preset.armSpan * 1.02;
      const ey = shY + (isAdult ? 26 : 18) + armShift * side;
      const hx = cx + side * preset.armSpan * 0.90;
      const hy = shY + (isAdult ? 46 : 33);
      drawBoneSegment(ctx, sx, shY, ex, ey, lw * 0.78, glow, bone);
      drawBoneSegment(ctx, ex, ey, hx, hy, lw * 0.72, glow, bone);
      // Cute fanned finger dots
      ctx.fillStyle = bone;
      [-3, 0, 3].forEach(function (fo) {
        ctx.beginPath();
        ctx.arc(hx + side * 3 + fo * 0.4, hy + 3 + Math.abs(fo) * 0.4, lw * 0.28, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    // 5. Leg bones (femur + tibia + small foot bones)
    const legOff = isAdult ? 11.5 : 9;
    [-1, 1].forEach(function (side) {
      const lx = cx + side * legOff;
      drawBoneSegment(ctx, lx, hipY + 4, lx, kneeY, lw * 0.88, glow, bone);
      drawBoneSegment(ctx, lx, kneeY, lx, footY, lw * 0.82, glow, bone);
      drawBoneSegment(ctx, lx - 2, footY, lx + side * (isAdult ? 9 : 7), footY + 2, lw * 0.62, glow, bone);
    });

    // 6. Friendly cute cartoon skull (rounded dome, soft oval eye sockets, tiny nose, gentle jaw)
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, skullY, r + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bone;
    ctx.beginPath();
    ctx.arc(cx, skullY, r, 0, Math.PI * 2);
    ctx.fill();
    // Cute rounded chin/jaw (animates subtly while talking!)
    ctx.beginPath();
    ctx.roundRect(cx - r * 0.54, skullY + r * 0.42 + jawDrop * 0.5, r * 1.08, r * 0.58 + jawDrop * 0.4, r * 0.26);
    ctx.fill();

    // Big friendly oval eye sockets
    ctx.fillStyle = socket;
    const eyeRx = r * 0.25;
    const eyeRy = r * 0.29;
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.36, skullY - r * 0.04, eyeRx, eyeRy, -0.08, 0, Math.PI * 2);
    ctx.ellipse(cx + r * 0.36, skullY - r * 0.04, eyeRx, eyeRy, 0.08, 0, Math.PI * 2);
    ctx.fill();
    // Tiny cute cyan glint inside eye sockets so it reads playful, not spooky
    ctx.fillStyle = 'rgba(130, 255, 236, 0.72)';
    ctx.beginPath();
    ctx.arc(cx - r * 0.30, skullY - r * 0.14, r * 0.08, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.42, skullY - r * 0.14, r * 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Tiny soft heart/triangle nose dot
    ctx.fillStyle = socket;
    ctx.beginPath();
    ctx.moveTo(cx, skullY + r * 0.18);
    ctx.lineTo(cx - r * 0.10, skullY + r * 0.36);
    ctx.lineTo(cx + r * 0.10, skullY + r * 0.36);
    ctx.closePath();
    ctx.fill();

    // Cute toothy smile / open talking mouth line
    if (talking && jawDrop > 1.8) {
      ctx.fillStyle = socket;
      ctx.beginPath();
      ctx.roundRect(cx - r * 0.30, skullY + r * 0.50, r * 0.60, r * 0.24 + jawDrop * 0.45, 3);
      ctx.fill();
    } else {
      ctx.strokeStyle = socket;
      ctx.lineWidth = isAdult ? 2.0 : 1.7;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.30, skullY + r * 0.62);
      ctx.quadraticCurveTo(cx, skullY + r * 0.74, cx + r * 0.30, skullY + r * 0.62);
      ctx.stroke();
      for (let ti = -1; ti <= 1; ti++) {
        ctx.beginPath();
        ctx.moveTo(cx + ti * r * 0.14, skullY + r * 0.58);
        ctx.lineTo(cx + ti * r * 0.14, skullY + r * 0.72);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawRainbowXrayFront(ctx, lydiaX, targetX, targetY, egg, t) {
    if (!egg) return;
    const C = window.LydiaGame.Constants;
    const P = window.LydiaGame.Art.Primitives;
    const castP = Math.max(0, Math.min(1, egg.castProgress || 0));
    const wrapP = Math.max(0, Math.min(1, egg.wrapProgress || 0));
    const time = t || 0;
    const preset = RAINBOW_XRAY_PRESETS[egg.size === 'child' ? 'child' : 'adult'];
    const dir = targetX >= lydiaX ? 1 : -1;
    const baseY = targetY + 10;
    const topY = baseY - preset.height;
    const talking = Boolean(egg.phase === 'dialogue');

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 1. Hand X-ray emitter & fanning cyan-mint scanner cone
    const showBeam = castP > 0.01 && egg.phase !== 'release';
    if (showBeam) {
      const startX = lydiaX + dir * 34;
      const startY = (egg && egg.casterY != null ? egg.casterY : C.WALK_Y) - 118;
      const edgeX = targetX - dir * (preset.halfW * 0.96);
      const beamTopY = topY + 10;
      const beamBotY = baseY - 10;
      const curTopX = startX + (edgeX - startX) * castP;
      const curBotX = startX + (edgeX - startX) * castP;
      const curTopY = startY + (beamTopY - startY) * castP;
      const curBotY = startY + (beamBotY - startY) * castP;

      const coneGrad = ctx.createLinearGradient(startX, startY, curTopX, startY);
      coneGrad.addColorStop(0, 'rgba(128, 255, 224, 0.46)');
      coneGrad.addColorStop(0.55, 'rgba(84, 232, 255, 0.22)');
      coneGrad.addColorStop(1, 'rgba(84, 232, 255, 0.08)');
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(curTopX, curTopY);
      ctx.lineTo(curBotX, curBotY);
      ctx.closePath();
      ctx.fill();

      // Bright upper/lower beam edge rays
      ctx.strokeStyle = 'rgba(146, 255, 232, 0.72)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(curTopX, curTopY);
      ctx.moveTo(startX, startY);
      ctx.lineTo(curBotX, curBotY);
      ctx.stroke();

      // Travelling scanner pulse arcs inside the beam cone
      for (let i = 0; i < 3; i++) {
        const u = ((time * 1.4 + i / 3) % 1) * castP;
        if (u < 0.08) continue;
        const ax = startX + (edgeX - startX) * u;
        const halfH = ((beamBotY - beamTopY) * 0.5) * u;
        ctx.strokeStyle = 'rgba(210, 255, 246, ' + (0.65 * (1 - u * 0.65)).toFixed(3) + ')';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(ax, startY - halfH * 0.85);
        ctx.quadraticCurveTo(ax + dir * 10, startY, ax, startY + halfH * 0.85);
        ctx.stroke();
      }

      // Glowing concentric emitter ring + subtle pastel rainbow sparkle on Lydia's hand
      const pulse = 1 + Math.sin(time * 12) * 0.14;
      ctx.strokeStyle = 'rgba(116, 255, 224, 0.85)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(startX, startY, 10 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#e8fffb';
      ctx.beginPath();
      ctx.arc(startX, startY, 4.6, 0, Math.PI * 2);
      ctx.fill();
      P.drawFourPointStar(ctx, startX, startY - 12, 3.6, '#ff96c5');
      P.drawFourPointStar(ctx, startX + dir * 10, startY + 9, 3.2, '#f9e45b');
      P.drawFourPointStar(ctx, startX - dir * 8, startY + 7, 3.0, '#80dbd8');
    }

    // 2. Top-to-bottom X-ray radiographic film panel containing the cute glowing skeleton
    if (wrapP > 0.01) {
      const scanH = preset.height * wrapP;
      const panelX = targetX - preset.halfW;
      const panelW = preset.halfW * 2;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(panelX, topY, panelW, scanH, 14);
      ctx.clip();

      // Dark navy-teal radiographic film backdrop
      const filmGrad = ctx.createLinearGradient(panelX, topY, panelX + panelW, baseY);
      filmGrad.addColorStop(0, 'rgba(6, 24, 40, 0.84)');
      filmGrad.addColorStop(0.5, 'rgba(9, 38, 56, 0.82)');
      filmGrad.addColorStop(1, 'rgba(6, 24, 40, 0.86)');
      ctx.fillStyle = filmGrad;
      ctx.fillRect(panelX, topY, panelW, preset.height);

      // Faint cyan medical grid lines
      ctx.strokeStyle = 'rgba(84, 242, 218, 0.14)';
      ctx.lineWidth = 1.0;
      for (let gx = panelX + 16; gx < panelX + panelW; gx += 18) {
        ctx.beginPath();
        ctx.moveTo(gx, topY);
        ctx.lineTo(gx, baseY);
        ctx.stroke();
      }
      for (let gy = topY + 18; gy < baseY; gy += 18) {
        ctx.beginPath();
        ctx.moveTo(panelX, gy);
        ctx.lineTo(panelX + panelW, gy);
        ctx.stroke();
      }

      // Cute glowing cartoon skeleton inside X-ray panel
      drawCartoonSkeleton(ctx, targetX, targetY, preset, time, talking);

      // Tiny radiographic readout label in top-left corner
      ctx.fillStyle = 'rgba(130, 255, 228, 0.85)';
      ctx.font = '700 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('X-RAY', panelX + 10, topY + 16);

      ctx.restore();

      // Crisp cyan scanner border brackets [  ]
      const bLen = 14;
      ctx.strokeStyle = '#6ef7da';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      // Top-left & top-right
      ctx.moveTo(panelX, topY + bLen); ctx.lineTo(panelX, topY + 8); ctx.quadraticCurveTo(panelX, topY, panelX + 8, topY); ctx.lineTo(panelX + bLen, topY);
      ctx.moveTo(panelX + panelW - bLen, topY); ctx.lineTo(panelX + panelW - 8, topY); ctx.quadraticCurveTo(panelX + panelW, topY, panelX + panelW, topY + 8); ctx.lineTo(panelX + panelW, topY + bLen);
      // Bottom-left & bottom-right (tracks descending scan edge)
      const botY = topY + scanH;
      if (scanH > bLen * 1.4) {
        ctx.moveTo(panelX, botY - bLen); ctx.lineTo(panelX, botY - 8); ctx.quadraticCurveTo(panelX, botY, panelX + 8, botY); ctx.lineTo(panelX + bLen, botY);
        ctx.moveTo(panelX + panelW - bLen, botY); ctx.lineTo(panelX + panelW - 8, botY); ctx.quadraticCurveTo(panelX + panelW, botY, panelX + panelW, botY - 8); ctx.lineTo(panelX + panelW, botY - bLen);
      }
      ctx.stroke();

      // Bright horizontal scanning laser bar (rides scan front during wrap/release, sweeps gently during dialogue)
      const laserY = talking
        ? topY + 14 + (scanH - 28) * (0.5 + 0.5 * Math.sin(time * 2.8))
        : topY + scanH;
      ctx.strokeStyle = 'rgba(110, 255, 226, 0.45)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(panelX - 6, laserY);
      ctx.lineTo(panelX + panelW + 6, laserY);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(panelX - 4, laserY);
      ctx.lineTo(panelX + panelW + 4, laserY);
      ctx.stroke();
    }

    ctx.restore();
  }

  function isClassicTransformed(egg) {
    if (!egg || egg.kind !== 'classic') return false;
    if (egg.phase === 'dialogue') return true;
    if (egg.phase === 'wrap' && (egg.wrapProgress || 0) >= 0.45) return true;
    if (egg.phase === 'release' && (egg.timer || 0) < 0.30) return true;
    return false;
  }

  function isWizardTransformed(egg) {
    if (!egg || egg.kind !== 'wizard') return false;
    if (egg.phase === 'dialogue') return true;
    if (egg.phase === 'wrap' && (egg.wrapProgress || 0) >= 0.42) return true;
    if (egg.phase === 'release' && (egg.timer || 0) < 0.29) return true;
    return false;
  }

  function drawTransformedAnimal(ctx, animalId, x, y, faceDir, t, opts) {
    const Animals = window.LydiaGame.Art && window.LydiaGame.Art.Animals;
    if (Animals && typeof Animals.drawTransformedAnimal === 'function') {
      Animals.drawTransformedAnimal(ctx, animalId, x, y, faceDir, t, opts);
    }
  }

  function drawStarlightCloud(ctx, targetX, targetY, intensity, spread, t) {
    const P = window.LydiaGame.Art.Primitives;
    if (intensity <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, intensity);
    const midY = targetY - 68;
    const puffs = [
      [-30, -10, 26, '#fff7ff'], [0, -24, 34, '#f3dcff'], [32, -8, 28, '#fff6df'],
      [-24, 24, 26, '#fae4ff'], [24, 22, 26, '#ffefd0'], [0, 8, 36, '#ffffff']
    ];
    puffs.forEach(function (pf, i) {
      const wob = Math.sin((t || 0) * 6 + i * 1.4) * 4;
      ctx.fillStyle = pf[3];
      ctx.beginPath();
      ctx.arc(targetX + pf[0] * spread + wob, midY + pf[1] * spread, pf[2] * (0.85 + spread * 0.25), 0, Math.PI * 2);
      ctx.fill();
    });
    for (let s = 0; s < 6; s++) {
      const ang = (s / 6) * Math.PI * 2 + (t || 0) * 3.2;
      const rr = 38 * spread + (s % 2) * 14;
      P.drawFourPointStar(ctx, targetX + Math.cos(ang) * rr, midY + Math.sin(ang) * rr * 0.85, 6.5 - (s % 2) * 1.6, s % 2 === 0 ? '#ffe478' : '#ff9ecb');
    }
    ctx.restore();
  }

  function drawWizardSpellFront(ctx, casterX, targetX, targetY, egg, t) {
    if (!egg || egg.kind !== 'wizard') return;
    const C = window.LydiaGame.Constants;
    const P = window.LydiaGame.Art.Primitives;
    const casterY = egg.casterY != null ? egg.casterY : C.WALK_Y;
    const dir = targetX >= casterX ? 1 : -1;

    if (egg.phase === 'cast') {
      const p = Math.max(0, Math.min(1, egg.castProgress || 0));
      const sx = casterX + dir * 48;
      const sy = casterY - 134;
      const ex = targetX;
      const ey = targetY - 68;
      const bx = sx + (ex - sx) * p;
      const by = sy + (ey - sy) * p;
      ctx.save();
      ctx.strokeStyle = 'rgba(202, 128, 255, 0.72)';
      ctx.lineWidth = 8.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo((sx + bx) * 0.5, (sy + by) * 0.5 - 24 + Math.sin((t || 0) * 14) * 8, bx, by);
      ctx.stroke();
      ctx.strokeStyle = '#fff5b8';
      ctx.lineWidth = 3.2;
      ctx.stroke();
      // Orbiting sparkles along the beam head
      P.drawFourPointStar(ctx, bx, by, 10 + Math.sin((t || 0) * 18) * 2.5, '#fff8c8');
      for (let i = 1; i <= 3; i++) {
        const u = Math.max(0, p - i * 0.12);
        const tx = sx + (ex - sx) * u + Math.sin((t || 0) * 12 + i * 2) * 8;
        const ty = sy + (ey - sy) * u - Math.sin(u * Math.PI) * 16 + Math.cos((t || 0) * 10 + i) * 7;
        P.drawFourPointStar(ctx, tx, ty, 5.2 - i * 0.9, i % 2 === 0 ? '#e5a8ff' : '#ff9ecb');
      }
      // Subtle magic ring forming at target feet
      ctx.strokeStyle = 'rgba(255, 228, 120, 0.78)';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(targetX, targetY + 2, 18 + p * 26, 7 + p * 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (egg.phase === 'wrap') {
      const p = Math.max(0, Math.min(1, egg.wrapProgress || 0));
      drawStarlightCloud(ctx, targetX, targetY, Math.sin(p * Math.PI) * 1.15, 0.65 + p * 0.65, t);
      if (p < 0.25) {
        ctx.save();
        ctx.globalAlpha = 1 - p / 0.25;
        P.drawFourPointStar(ctx, targetX, targetY - 62, 42 + p * 110, '#ffe478');
        P.drawFourPointStar(ctx, targetX, targetY - 62, 24 + p * 68, '#ffffff');
        ctx.restore();
      }
      return;
    }

    if (egg.phase === 'dialogue') {
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const ang = (t || 0) * 2.2 + (i / 4) * Math.PI * 2;
        const px = targetX + Math.cos(ang) * 44;
        const py = targetY - 48 + Math.sin(ang) * 18;
        P.drawFourPointStar(ctx, px, py, 4.6 + Math.sin((t || 0) * 6 + i) * 1.2, i % 2 === 0 ? '#ffe478' : '#e5a8ff');
      }
      ctx.restore();
      return;
    }

    if (egg.phase === 'release') {
      const p = Math.max(0, Math.min(1, (egg.timer || 0) / 0.60));
      drawStarlightCloud(ctx, targetX, targetY, Math.sin(p * Math.PI) * 1.1, 0.62 + p * 0.68, t);
    }
  }

  function drawWeirdUncle(ctx, x, y, faceDir, t, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const o = opts || {};
    const rig = resolveAdultRig(t, o.pose || 'remind', o, {
      charId: 'uncle',
      breathSeed: 2.7,
      talkSeed: 3.4,
      blinkPeriod: 3.9,
      shYBase: -194,
      waveOnHappy: false,
      footRestFar: { x: 10, y: -10, footAngle: 0 },
      footRestNear: { x: -10, y: -10, footAngle: 0 },
      farRest: { x: 38, y: -176 },
      nearRest: { x: -26, y: -168 },
      farTalk: { x: 56, y: -182 },
      nearTalk: { x: -4, y: -176 }
    });
    const speech = rig.speech;
    const breath = rig.breath;
    const blink = rig.blink;
    const shY = rig.shY;
    const resolved = rig.resolved;
    const flusterWiggle = speech.talking ? Math.sin(speech.phase * 14) * 1.8 : Math.sin(t * 5.2) * 0.6;

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 40, 10.5, 0.24);
    ctx.translate(x, y);
    ctx.scale(faceDir >= 0 ? 1 : -1, 1);

    const skinNear = '#f4c7a6';
    const skinFar = '#e4b492';
    const hairGrey = '#7c7b82';
    const hairLight = '#a2a1aa';
    const mustacheCol = '#5a5861';
    const shirtCol = '#fffaf0';
    const shirtShade = '#ebe1cf';
    const vestMain = '#7a5c8a';
    const vestFar = '#644973';
    const vestGold = '#f2b84b';
    const bowtieCol = '#e06d53';
    const pantNear = '#6a6354';
    const pantFar = '#585245';
    const shoeNear = '#4a372b';
    const shoeFar = '#3b2b22';

    // IK legs: relaxed olive-brown trousers + classic brown oxfords
    drawAdultIKLegsWithSneakers(ctx, -104 + resolved.pelvisDrop, resolved.farFoot, resolved.nearFoot, {
      legLen: 47.5, r0: 9.0, r1: 8.0, r2: 7.2,
      shoeW: 28, shoeH: 14,
      farHipX: 10, nearHipX: -10,
      farFill: pantFar, farShade: '#4a453a', farCuff: '#524c40',
      nearFill: pantNear, nearShade: '#5d5749', nearCuff: '#625b4d',
      shoeFar: shoeFar, soleFar: '#b5a288', accentFar: '#594234',
      shoeNear: shoeNear, soleNear: '#c8b59a', accentNear: '#694e3c',
      laceCol: '#9a7a62', shineAlpha: 0.14
    });

    // Upper body frame with breathing + flustered talking bounce
    ctx.save();
    ctx.translate(0, -104 + resolved.upperOffsetY);
    ctx.rotate(resolved.torsoTilt);
    ctx.translate(0, 104);

    // Far raised flustered arm (+20)
    const farArmIK = Skel.solveLimbTarget(20, shY, resolved.farHand, 28, 27, -1);
    Rig2D.drawJointedLimb(ctx, 20, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 8.2, 7.2, 6.4, shirtShade, '#d8ceb9', INK, 2.1);
    drawRibbedCuff(ctx, farArmIK.endX, farArmIK.endY, farArmIK.ang2, shirtShade, INK);
    drawHand(ctx, farArmIK.endX, farArmIK.endY, 8.2, skinFar, INK);

    // Torso: cream button shirt + quirky plum argyle sweater vest + coral polka-dot bowtie
    Rig2D.drawShoulderOutline(ctx, -20, shY, 8.2, INK, 2.1);
    ctx.save();
    ctx.translate(0, -104);
    ctx.scale(breath.chestScaleX, breath.chestScaleY);
    ctx.translate(0, 104);
    drawFillStrokeThenClip(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-24, -202);
      ctx.lineTo(24, -202);
      ctx.quadraticCurveTo(32, -154, 29, -100);
      ctx.lineTo(-29, -100);
      ctx.quadraticCurveTo(-32, -154, -24, -202);
      ctx.closePath();
    }, vestMain, INK, 2.3, function () {
      // Soft back shading
      ctx.fillStyle = vestFar;
      ctx.fillRect(-34, -204, 18, 106);
      // Quirky mustard-gold argyle diamonds
      ctx.fillStyle = vestGold;
      ctx.globalAlpha = 0.78;
      [[-8, -162], [10, -162], [1, -138], [-8, -118], [10, -118]].forEach(function (d) {
        ctx.beginPath();
        ctx.moveTo(d[0], d[1] - 11);
        ctx.lineTo(d[0] + 8, d[1]);
        ctx.lineTo(d[0], d[1] + 11);
        ctx.lineTo(d[0] - 8, d[1]);
        ctx.closePath();
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      // Cream shirt V-neck cutout & crisp buttons
      ctx.fillStyle = shirtCol;
      ctx.beginPath();
      ctx.moveTo(-14, -204);
      ctx.lineTo(14, -204);
      ctx.lineTo(2, -168);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-13, -202);
      ctx.lineTo(2, -168);
      ctx.lineTo(14, -202);
      ctx.stroke();
      // Ribbed bottom hem + belt + brass buckle
      ctx.fillStyle = vestFar;
      ctx.fillRect(-32, -114, 64, 6);
      ctx.fillStyle = '#4a372b';
      ctx.fillRect(-32, -108, 64, 9);
      P.fillStrokeRounded(ctx, -5, -108.5, 13, 10, 2, vestGold, INK, 1.4);
    });

    // Cheerful coral polka-dot bowtie
    const bx = 2;
    const by = -194;
    ctx.fillStyle = bowtieCol;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - 12, by - 7);
    ctx.quadraticCurveTo(bx - 15, by, bx - 12, by + 7);
    ctx.closePath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + 12, by - 7);
    ctx.quadraticCurveTo(bx + 15, by, bx + 12, by + 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff6e5';
    ctx.beginPath();
    ctx.arc(bx - 7.5, by - 2, 1.6, 0, Math.PI * 2);
    ctx.arc(bx - 6.5, by + 3, 1.4, 0, Math.PI * 2);
    ctx.arc(bx + 7.5, by - 2, 1.6, 0, Math.PI * 2);
    ctx.arc(bx + 6.5, by + 3, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c8543d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(bx, by, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore(); // chest scale

    // Near arm (-20)
    const nearArmIK = Skel.solveLimbTarget(-20, shY, resolved.nearHand, 28, 27, -1);
    Rig2D.drawJointedLimb(ctx, -20, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 8.2, 7.2, 6.4, shirtCol, shirtShade, INK, 2.1, { openStart: true });
    drawRibbedCuff(ctx, nearArmIK.endX, nearArmIK.endY, nearArmIK.ang2, shirtShade, INK);
    drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 8.2, skinNear, INK);

    // Head with breathing lag + comical flustered tilt
    ctx.save();
    ctx.translate(0, -204 + breath.headBob);
    ctx.rotate(resolved.headAngle);
    ctx.translate(0, 204);

    // Neck
    P.fillStrokeRounded(ctx, -8.5, -214, 17, 17, 6, skinNear, INK, 2.0);

    // Poofy grey side hair tufts (behind head)
    ctx.fillStyle = hairGrey;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(-25, -238, 12, 0, Math.PI * 2);
    ctx.arc(-29, -226, 9.5, 0, Math.PI * 2);
    ctx.arc(24, -236, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Two goofy curly swoopy top hairs
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, -264);
    ctx.bezierCurveTo(-12, -280, 12, -282, 8, -268);
    ctx.moveTo(4, -263);
    ctx.bezierCurveTo(10, -275, 22, -272, 16, -262);
    ctx.stroke();

    // Main rounded friendly bald head
    ctx.fillStyle = skinNear;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.ellipse(0, -235, 27.5, 29.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Shiny glossy highlight on bald forehead
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-7, -253, 8.5, 4.2, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Cute rounded viewer-side ear
    ctx.fillStyle = skinNear;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(-25, -232, 6, 7.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Highlight on side tuft
    ctx.fillStyle = hairLight;
    ctx.beginPath();
    ctx.arc(-27, -240, 4, 0, Math.PI * 2);
    ctx.fill();

    // Soft rosy cheeks
    ctx.fillStyle = 'rgba(234, 128, 120, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-11, -222, 6.2, 4.0, 0, 0, Math.PI * 2);
    ctx.ellipse(18, -222, 5.4, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Expressive raised surprised eyebrows
    ctx.strokeStyle = '#4c4952';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, -248);
    ctx.quadraticCurveTo(-5, -254, 2, -249);
    ctx.moveTo(8, -249);
    ctx.quadraticCurveTo(15, -255, 22, -248);
    ctx.stroke();

    // Big thick comical round glasses + wide surprised eyes
    [[-3.5, 9.6], [16.0, 9.2]].forEach(function (g) {
      ctx.fillStyle = 'rgba(232, 248, 255, 0.48)';
      ctx.strokeStyle = '#2c2530';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(g[0], -234.5, g[1], 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Eye pupil
      ctx.fillStyle = INK;
      if (blink) {
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(g[0] - 3.5, -234);
        ctx.lineTo(g[0] + 3.5, -234);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(g[0] + 1.5, -234.5, 3.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(g[0] + 2.5, -235.8, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Lens glint
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(g[0] - 5, -239);
      ctx.lineTo(g[0] - 1, -241.5);
      ctx.stroke();
    });
    // Glasses bridge & arm
    ctx.strokeStyle = '#2c2530';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(5.8, -235);
    ctx.quadraticCurveTo(6.5, -237, 7.2, -235);
    ctx.moveTo(-13, -235);
    ctx.lineTo(-24, -233.5);
    ctx.stroke();

    // Big cute round rosy cartoon nose
    ctx.fillStyle = '#eb9f84';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(8.5, -225.5, 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.arc(7.0, -227.5, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Talking mouth under the mustache (lip-synced via shared Rig2D.drawExpressiveMouth!)
    Rig2D.drawExpressiveMouth(ctx, 7.5, -212.5, 'worried', speech.talking ? Math.max(0.18, speech.mouthOpen) : 0.22, '#2c2530', {
      phase: speech.phase,
      openBaseW: 4.4,
      openAmpW: 2.2,
      openBaseH: 1.6,
      openAmpH: 4.6
    });

    // Big goofy curly handlebar mustache (wiggles comically while speaking!)
    ctx.save();
    ctx.translate(7.5, -220.2 + flusterWiggle * 0.35);
    ctx.rotate(flusterWiggle * 0.025);
    ctx.fillStyle = mustacheCol;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(0, -1.5);
    ctx.bezierCurveTo(-6, -5, -16, -2, -19, 3.5);
    ctx.bezierCurveTo(-22, 7.5, -24, 1.5, -21, -2.5);
    ctx.bezierCurveTo(-20, 1.5, -15, 4, -9, 3.5);
    ctx.quadraticCurveTo(-3, 3.5, 0, 1.5);
    ctx.quadraticCurveTo(3, 3.5, 9, 3.5);
    ctx.bezierCurveTo(15, 4, 20, 1.5, 21, -2.5);
    ctx.bezierCurveTo(24, 1.5, 22, 7.5, 19, 3.5);
    ctx.bezierCurveTo(16, -2, 6, -5, 0, -1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = hairLight;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.quadraticCurveTo(-6, -1.8, -2, -0.5);
    ctx.moveTo(2, -0.5);
    ctx.quadraticCurveTo(6, -1.8, 11, 0);
    ctx.stroke();
    ctx.restore();

    // Comical blue sweat-drop on temple when flustered/talking
    const dropBob = Math.sin(t * 7) * 1.5;
    ctx.fillStyle = '#7ad7ff';
    ctx.strokeStyle = '#3d8cb8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-25, -260 + dropBob);
    ctx.quadraticCurveTo(-31, -250 + dropBob, -25, -248 + dropBob);
    ctx.quadraticCurveTo(-19, -250 + dropBob, -25, -260 + dropBob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore(); // head
    ctx.restore(); // upper body
    ctx.restore(); // root
  }

  function drawCartoonBomb(ctx, x, y, rot, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);

    // Silver fuse cap collar
    P.fillStrokeRounded(ctx, -6, -19, 12, 7, 2.5, '#9ea5ae', INK, 1.8);
    // Cute curved rope fuse
    ctx.strokeStyle = '#c89e64';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -19);
    ctx.quadraticCurveTo(6, -29, 14, -26);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Round glossy cartoon bomb body
    ctx.fillStyle = '#2d313a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 14.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Crisp cartoon crescent highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.beginPath();
    ctx.ellipse(-5, -5, 4.5, 2.6, -0.7, 0, Math.PI * 2);
    ctx.fill();

    // Fizzing yellow-orange star spark at tip of fuse
    const pulse = 0.8 + 0.35 * Math.abs(Math.sin((t || 0) * 26));
    P.drawFourPointStar(ctx, 14, -26, 7.5 * pulse, '#ff8e3c');
    P.drawFourPointStar(ctx, 14, -26, 4.2 * pulse, '#fff07c');

    ctx.restore();
  }

  function drawWhiteSmokeCloud(ctx, cx, baseY, intensity, spread, t, isChild) {
    if (intensity <= 0.01) return;
    const sc = isChild ? 0.82 : 1.0;
    const midY = baseY - (isChild ? 86 : 126);
    const drift = Math.sin((t || 0) * 3.8) * 4;
    const puffs = [
      { ox: 0, oy: 0, r: 68 },
      { ox: -36, oy: -12, r: 52 },
      { ox: 38, oy: -10, r: 54 },
      { ox: -28, oy: 42, r: 50 },
      { ox: 30, oy: 40, r: 50 },
      { ox: 0, oy: 66, r: 56 },
      { ox: -48, oy: 74, r: 44 },
      { ox: 48, oy: 74, r: 44 },
      { ox: -22, oy: -62, r: 56 },
      { ox: 24, oy: -60, r: 54 },
      { ox: 0, oy: -108, r: 58 },
      { ox: -42, oy: -42, r: 42 },
      { ox: 42, oy: -38, r: 40 }
    ];

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, intensity));
    // Soft pale-grey outer contour pass so cloud reads crisp on both bright & dark scenes
    ctx.fillStyle = 'rgba(182, 194, 208, 0.78)';
    puffs.forEach(function (pf, idx) {
      const px = cx + pf.ox * spread * sc + Math.sin(idx * 2.1 + (t || 0) * 3) * 3 + drift * 0.3;
      const py = midY + pf.oy * spread * sc;
      const r = (pf.r * (0.78 + 0.30 * spread) * sc) + 3.5;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    });
    // Fluffy pure white & cream inner cloud body
    puffs.forEach(function (pf, idx) {
      const px = cx + pf.ox * spread * sc + Math.sin(idx * 2.1 + (t || 0) * 3) * 3 + drift * 0.3;
      const py = midY + pf.oy * spread * sc;
      const r = pf.r * (0.78 + 0.30 * spread) * sc;
      ctx.fillStyle = idx % 3 === 0 ? '#ffffff' : (idx % 3 === 1 ? '#f5f7fa' : '#ebeff4');
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    });
    // Top bright specular cloud rim
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(cx - 8 * sc, midY - 78 * spread * sc, 26 * sc, 0, Math.PI * 2);
    ctx.arc(cx + 18 * sc, midY - 46 * spread * sc, 22 * sc, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawClassicBombFront(ctx, casterX, targetX, targetY, egg, t) {
    if (!egg || egg.kind !== 'classic') return;
    const C = window.LydiaGame.Constants;
    const P = window.LydiaGame.Art.Primitives;
    const casterY = egg.casterY != null ? egg.casterY : C.WALK_Y;
    const dir = targetX >= casterX ? 1 : -1;
    const isChild = egg.size === 'child';

    if (egg.phase === 'cast') {
      const p = Math.max(0, Math.min(1, egg.castProgress || 0));
      if (p < 0.35) {
        // Pull bomb out of Lydia's pocket up into throwing hand
        const u = p / 0.35;
        const bx = casterX + dir * (-8 + u * 28);
        const by = casterY - (80 + u * 36);
        drawCartoonBomb(ctx, bx, by, -0.25 + u * 0.45, t);
      } else {
        // Throw bomb in a clean spinning parabola to the ground beside target
        const u = (p - 0.35) / 0.65;
        const startX = casterX + dir * 24;
        const startY = casterY - 114;
        const landX = targetX - dir * 10;
        const landY = targetY - 6;
        const bx = startX + (landX - startX) * u;
        const arcH = Math.sin(u * Math.PI) * 92;
        const by = startY + (landY - startY) * u - arcH;
        // Little sparkle trail behind flying bomb
        for (let i = 1; i <= 3; i++) {
          const tu = Math.max(0, u - i * 0.06);
          const tx = startX + (landX - startX) * tu;
          const ty = startY + (landY - startY) * tu - Math.sin(tu * Math.PI) * 92;
          P.drawFourPointStar(ctx, tx, ty, (4.8 - i * 1.1), i === 1 ? '#fff07c' : '#ff9f4b');
        }
        drawCartoonBomb(ctx, bx, by, u * Math.PI * 3.5 * dir, t);
      }
      return;
    }

    if (egg.phase === 'wrap') {
      const p = Math.max(0, Math.min(1, egg.wrapProgress || 0));
      const intensity = Math.sin(p * Math.PI);
      const spread = 0.65 + p * 0.65;
      drawWhiteSmokeCloud(ctx, targetX, targetY, intensity * 1.18, spread, t, isChild);
      // Initial crisp cartoon "POOF" flash star right as bomb pops
      if (p < 0.25) {
        ctx.save();
        ctx.globalAlpha = 1 - p / 0.25;
        P.drawFourPointStar(ctx, targetX, targetY - 16, 46 + p * 120, '#fff4a3');
        P.drawFourPointStar(ctx, targetX, targetY - 16, 26 + p * 75, '#ffffff');
        ctx.restore();
      }
      return;
    }

    if (egg.phase === 'dialogue') {
      // Soft whimsical lingering white smoke puffs around Weird Uncle's feet
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const px = targetX + (i - 1.5) * 28 + Math.sin((t || 0) * 1.8 + i) * 5;
        const py = targetY - 4 - Math.abs(Math.sin((t || 0) * 1.4 + i * 1.3)) * 10;
        ctx.globalAlpha = 0.42;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px, py, 14 + (i % 2) * 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (egg.phase === 'release') {
      const p = Math.max(0, Math.min(1, (egg.timer || 0) / 0.60));
      const intensity = Math.sin(p * Math.PI);
      const spread = 0.62 + p * 0.68;
      drawWhiteSmokeCloud(ctx, targetX, targetY, intensity * 1.15, spread, t, false);
    }
  }

  function drawAuroraSleepBack(ctx, targetX, targetY, egg, t) {
    if (!egg) return;
    const P = window.LydiaGame.Art.Primitives;
    const wrapP = Math.max(0, Math.min(1, egg.wrapProgress || 0));
    const castP = Math.max(0, Math.min(1, egg.castProgress || 0));
    if (wrapP <= 0.01 && castP <= 0.05) return;
    const isChild = egg.size === 'child';
    const halfW = isChild ? 44 : 58;
    const midY = isChild ? -84 : -134;
    const height = isChild ? 168 : 244;
    const time = t || 0;
    const baseY = targetY + 10;

    ctx.save();
    // Soft rose-gold dreamy lullaby halo under feet
    const ringScale = 0.35 + 0.65 * Math.max(wrapP, castP * 0.45);
    const haloGrad = ctx.createRadialGradient(targetX, baseY - 2, 4, targetX, baseY - 2, halfW * 1.45 * ringScale);
    haloGrad.addColorStop(0, 'rgba(255, 224, 240, 0.72)');
    haloGrad.addColorStop(0.55, 'rgba(232, 134, 192, 0.36)');
    haloGrad.addColorStop(1, 'rgba(196, 150, 238, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.ellipse(targetX, baseY - 2, halfW * 1.45 * ringScale, 15 * ringScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dreamy pastel rose-lavender sleep cloud aura & golden crescent moon behind target!
    if (wrapP > 0.02) {
      const auraGrad = ctx.createRadialGradient(targetX, targetY + midY, 12, targetX, targetY + midY, halfW * 1.75);
      auraGrad.addColorStop(0, 'rgba(255, 214, 236, ' + (0.48 * wrapP).toFixed(3) + ')');
      auraGrad.addColorStop(0.6, 'rgba(208, 174, 246, ' + (0.28 * wrapP).toFixed(3) + ')');
      auraGrad.addColorStop(1, 'rgba(180, 146, 238, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.ellipse(targetX, targetY + midY, halfW * 1.65, height * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glowing golden dream crescent moon floating behind shoulder
      if (wrapP > 0.35 && typeof P.drawCrescentMoon === 'function') {
        const moonAlpha = Math.min(1, (wrapP - 0.35) / 0.45);
        ctx.save();
        ctx.globalAlpha = moonAlpha * 0.92;
        const moonX = targetX - halfW * 0.95;
        const moonY = targetY + midY - height * 0.24 + Math.sin(time * 2.2) * 4;
        P.drawCrescentMoon(ctx, moonX, moonY, isChild ? 13 : 16, {
          fill: '#ffe588',
          glow: 'rgba(255, 224, 130, 0.42)',
          glowRadius: 24,
          stroke: '#b57b18',
          lineWidth: 1.4
        });
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawAuroraSleepFront(ctx, lydiaX, targetX, targetY, egg, t) {
    if (!egg) return;
    const C = window.LydiaGame.Constants;
    const P = window.LydiaGame.Art.Primitives;
    const castP = Math.max(0, Math.min(1, egg.castProgress || 0));
    const wrapP = Math.max(0, Math.min(1, egg.wrapProgress || 0));
    const time = t || 0;
    const isChild = egg.size === 'child';
    const halfW = isChild ? 44 : 58;
    const midY = isChild ? -84 : -134;
    const headY = targetY - (isChild ? 142 : 228);
    const dir = targetX >= lydiaX ? 1 : -1;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 1. Swirling rose-pink & golden sleep-dust magic stream shooting from Aurora's outstretched hands (like Elsa!)
    const showBeam = castP > 0.01 && (egg.phase === 'cast' || egg.phase === 'wrap' || (egg.phase === 'release' && wrapP <= 0.05));
    if (showBeam) {
      const startX = lydiaX + dir * 34;
      const startY = (egg && egg.casterY != null ? egg.casterY : C.WALK_Y) - 118;
      const endX = targetX - dir * (halfW * 0.45);
      const endY = targetY + midY - 12;
      const curX = startX + (endX - startX) * castP;
      const curY = startY + (endY - startY) * castP;
      const wave = Math.sin(time * 14) * (egg.phase === 'cast' ? 16 : 7);
      const cp1X = startX + (curX - startX) * 0.34;
      const cp1Y = startY - 18 + wave;
      const cp2X = startX + (curX - startX) * 0.72;
      const cp2Y = curY + 14 - wave * 0.85;

      const beamGrad = ctx.createLinearGradient(startX, startY, curX, curY);
      beamGrad.addColorStop(0, 'rgba(255, 240, 178, 0.96)');
      beamGrad.addColorStop(0.48, 'rgba(255, 134, 192, 0.88)');
      beamGrad.addColorStop(1, 'rgba(222, 176, 255, 0.92)');

      // Soft dreamy pink-gold outer glow
      ctx.strokeStyle = 'rgba(255, 168, 214, 0.42)';
      ctx.lineWidth = 19;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.bezierCurveTo(cp1X, cp1Y, cp2X, cp2Y, curX, curY);
      ctx.stroke();

      // Main rose-gold magic ribbon
      ctx.strokeStyle = beamGrad;
      ctx.lineWidth = 7.8;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.bezierCurveTo(cp1X, cp1Y, cp2X, cp2Y, curX, curY);
      ctx.stroke();

      // Bright crisp inner golden stardust strand
      ctx.strokeStyle = 'rgba(255, 252, 232, 0.92)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(startX, startY - 1);
      ctx.bezierCurveTo(cp1X, cp1Y - wave * 0.55, cp2X, cp2Y + wave * 0.5, curX, curY);
      ctx.stroke();

      // Shimmering rose-gold starburst orb right at Aurora's casting palms & stream tip!
      const palmPulse = 1 + Math.sin(time * 14) * 0.16;
      P.drawFourPointStar(ctx, startX, startY, 9.5 * palmPulse, '#ffe680');
      P.drawFourPointStar(ctx, startX, startY, 5.2 * palmPulse, '#ffffff');
      P.drawFourPointStar(ctx, curX, curY, 8.2, '#ff9ec8');
      P.drawFourPointStar(ctx, curX, curY, 4.4, '#fffdf4');

      // Sparkling sleep-dust stars dancing along the magic stream
      for (let i = 1; i <= 4; i++) {
        const u = i / 5;
        const mu = 1 - u;
        const sx = mu * mu * mu * startX + 3 * mu * mu * u * cp1X + 3 * mu * u * u * cp2X + u * u * u * curX;
        const sy = mu * mu * mu * startY + 3 * mu * mu * u * cp1Y + 3 * mu * u * u * cp2Y + u * u * u * curY;
        const jitterY = Math.sin(time * 10 + i * 2.1) * 9;
        P.drawFourPointStar(ctx, sx, sy + jitterY, 3.6 + (i % 2) * 1.4, i % 2 === 0 ? '#ffe580' : '#ffb0d6');
      }
    }

    // 2. Asleep & Loud-Snoring Visuals: pulsing comic sleep bubble, bold rising Zzz, and booming snore sound-waves!
    if (wrapP > 0.22) {
      const sleepAlpha = Math.min(1, (wrapP - 0.22) / 0.55);
      const snoreCycle = 0.5 + 0.5 * Math.sin(time * 4.6); // Syncs visually with rhythmic loud snores!

      // Comic translucent sleep/snore bubble puffing in & out near mouth/nose!
      const bubX = targetX - dir * (isChild ? 16 : 22);
      const bubY = headY + (isChild ? 16 : 20);
      const bubR = (isChild ? 5.2 : 6.8) + snoreCycle * (isChild ? 7.2 : 9.4);
      ctx.save();
      ctx.globalAlpha = sleepAlpha * 0.88;
      const bg = ctx.createRadialGradient(bubX - bubR * 0.3, bubY - bubR * 0.3, 1, bubX, bubY, bubR);
      bg.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      bg.addColorStop(0.65, 'rgba(204, 236, 255, 0.56)');
      bg.addColorStop(1, 'rgba(164, 206, 248, 0.72)');
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#6da6d8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(bubX, bubY, bubR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(bubX - bubR * 0.32, bubY - bubR * 0.32, bubR * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Comic loud-snore vibrating sound-wave arcs radiating outward on each inhale peak!
      if (snoreCycle > 0.32) {
        const waveA = sleepAlpha * Math.min(1, (snoreCycle - 0.32) / 0.45);
        ctx.save();
        ctx.globalAlpha = waveA * 0.85;
        ctx.strokeStyle = '#e85b9a';
        ctx.lineWidth = 2.4;
        for (let wi = 0; wi < 2; wi++) {
          const wr = (isChild ? 16 : 22) + wi * 10 + snoreCycle * 8;
          ctx.beginPath();
          if (dir >= 0) {
            ctx.arc(targetX - 10, headY + 12, wr, Math.PI * 0.78, Math.PI * 1.24);
          } else {
            ctx.arc(targetX + 10, headY + 12, wr, -Math.PI * 0.24, Math.PI * 0.22);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // Big bold floating rose-gold "Zzz" & dreamy stars rising overhead!
      ctx.save();
      ctx.textAlign = 'center';
      for (let zi = 0; zi < 3; zi++) {
        const zp = (time * 0.56 + zi * 0.33) % 1;
        const zx = targetX + (zi - 1) * 14 + Math.sin(zp * 5.2 + zi) * 16;
        const zy = headY - 10 - zp * (isChild ? 78 : 98);
        const za = Math.sin(zp * Math.PI) * sleepAlpha;
        const fontSize = Math.round((zi === 2 ? 28 : (zi === 1 ? 23 : 18)) * (0.88 + 0.22 * snoreCycle));
        ctx.globalAlpha = za * 0.96;
        ctx.font = '900 ' + fontSize + 'px ' + C.FONT_FAMILY;
        ctx.strokeStyle = '#7a2552';
        ctx.lineWidth = 3.6;
        ctx.strokeText(zi === 0 ? 'z' : 'Z', zx, zy);
        ctx.fillStyle = zi % 2 === 0 ? '#ffe582' : '#ffb4d8';
        ctx.fillText(zi === 0 ? 'z' : 'Z', zx, zy);
        if (zi !== 1) {
          P.drawFourPointStar(ctx, zx + 18, zy - 10, 4.5 * za + 1.5, '#fff4b8');
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawCharacterWithSkinMagic(ctx, state, charId, targetX, targetY, t, drawCharFn) {
    const egg = getActiveSkinEgg(state);
    const active = Boolean(egg && egg.charId === charId);
    const casterX = egg && egg.casterX != null ? egg.casterX : state.lydia.x;
    if (active && egg.kind === 'classic') {
      if (isClassicTransformed(egg)) {
        const Skel = window.LydiaGame.Skeleton;
        drawWeirdUncle(ctx, targetX, targetY, casterX >= targetX ? 1 : -1, t, {
          state: state,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'uncle') : null
        });
      } else {
        drawCharFn();
      }
      drawClassicBombFront(ctx, casterX, targetX, targetY, egg, t);
      return;
    }
    if (active && egg.kind === 'wizard') {
      if (isWizardTransformed(egg)) {
        const Skel = window.LydiaGame.Skeleton;
        const aid = egg.animalId || 'frog';
        drawTransformedAnimal(ctx, aid, targetX, targetY, casterX >= targetX ? 1 : -1, t, {
          state: state,
          speech: Skel ? Skel.getSpeakerSpeech(state, aid) : null,
          wearsGlasses: charId === 'mom' || charId === 'dad'
        });
      } else {
        drawCharFn();
      }
      drawWizardSpellFront(ctx, casterX, targetX, targetY, egg, t);
      return;
    }
    if (active) {
      if (egg.kind === 'elsa') {
        drawElsaIceFreezeBack(ctx, targetX, targetY, egg, t);
      } else if (egg.kind === 'rainbow') {
        drawRainbowXrayBack(ctx, targetX, targetY, egg, t);
      } else if (egg.kind === 'aurora') {
        drawAuroraSleepBack(ctx, targetX, targetY, egg, t);
      } else {
        drawRapunzelHairBindBack(ctx, targetX, targetY, egg, t);
      }
    }
    drawCharFn();
    if (active) {
      if (egg.kind === 'elsa') {
        drawElsaIceFreezeFront(ctx, casterX, targetX, targetY, egg, t);
      } else if (egg.kind === 'rainbow') {
        drawRainbowXrayFront(ctx, casterX, targetX, targetY, egg, t);
      } else if (egg.kind === 'aurora') {
        drawAuroraSleepFront(ctx, casterX, targetX, targetY, egg, t);
      } else {
        drawRapunzelHairBindFront(ctx, casterX, targetX, targetY, egg, t);
      }
    }
  }

  window.LydiaGame.Art.Characters = {
    drawLydia: drawLydia,
    drawMom: drawMom,
    drawDad: drawDad,
    drawTeacherMeng: drawTeacherMeng,
    drawMsSarah: drawMsSarah,
    drawMsSonali: drawMsSonali,
    drawSherry: drawSherry,
    drawJoyce: drawJoyce,
    drawClassmate: drawClassmate,
    drawWeirdUncle: drawWeirdUncle,
    drawTransformedAnimal: drawTransformedAnimal,
    drawWizardSpellFront: drawWizardSpellFront,
    drawClassicBombFront: drawClassicBombFront,
    drawRapunzelHairBindBack: drawRapunzelHairBindBack,
    drawRapunzelHairBindFront: drawRapunzelHairBindFront,
    drawElsaIceFreezeBack: drawElsaIceFreezeBack,
    drawElsaIceFreezeFront: drawElsaIceFreezeFront,
    drawRainbowXrayBack: drawRainbowXrayBack,
    drawRainbowXrayFront: drawRainbowXrayFront,
    drawAuroraSleepBack: drawAuroraSleepBack,
    drawAuroraSleepFront: drawAuroraSleepFront,
    drawCharacterWithSkinMagic: drawCharacterWithSkinMagic,
    drawCharacterWithRapunzelBind: drawCharacterWithSkinMagic
  };
})();
