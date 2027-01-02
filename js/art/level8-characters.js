(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Art = window.LydiaGame.Art || {};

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

  function resolveAdultFlightRig(t, pose, opts, charId) {
    const Skel = window.LydiaGame.Skeleton;
    const o = opts || {};
    const id = o.charId || charId || 'flightAttendant';
    const walking = Boolean(o.walking);
    const walkPhase = o.walkPhase || 0;
    const speech = o.speech || (o.state ? Skel.getSpeakerSpeech(o.state, id) : { talking: false, mouthOpen: 0, energy: 0, phase: 0 });
    const breath = Skel.getBreathing(t, 2.3);
    const talk = Skel.getTalkingMotion(speech, t, 2.9);
    const magicEffect = walking ? null : getCharMagicEffect(o.state, id);
    const isSleepMagic = magicEffect === 'aurora';
    const blink = isSleepMagic || ((t % 4.3) > 4.16);
    const shY = -190 + breath.shoulderLift * 0.6;

    const gait = walking
      ? Skel.computeWalkGait(walkPhase, {
          preset: 'adult',
          forwardDir: 1,
          farHandCenterX: 20,
          nearHandCenterX: -20
        })
      : null;

    const isPushCart = pose === 'pushCart';
    const isWave = !gait && !isPushCart && (pose === 'wave' || pose === 'happy');
    const isServe = !gait && !isPushCart && pose === 'serve';

    let farHandTarget;
    let nearHandTarget;
    if (isPushCart) {
      // Both hands firmly grip the meal cart push bar while feet actively walk!
      const bob = gait ? gait.pelvisDrop * 0.45 : Math.sin(t * 3.0) * 1.5;
      farHandTarget = { x: 46, y: -152 + bob, bendDir: -1 };
      nearHandTarget = { x: 34, y: -146 + bob, bendDir: -1 };
    } else if (gait) {
      farHandTarget = gait.farHand;
      nearHandTarget = gait.nearHand;
    } else if (isSleepMagic) {
      const snore = Math.sin(t * 3.0);
      farHandTarget = { x: 24, y: -130 + snore * 2.5, bendDir: -1 };
      nearHandTarget = { x: -20, y: -130 - snore * 2.5, bendDir: -1 };
    } else if (isServe) {
      farHandTarget = { x: 48, y: -158 + Math.sin(t * 3.2) * 2.5, bendDir: -1 };
      nearHandTarget = { x: 18, y: -154 + Math.cos(t * 3.2) * 2.0, bendDir: -1 };
    } else if (isWave) {
      farHandTarget = { x: 54 + Math.sin(t * 6.2) * 6.5, y: -232 + Math.cos(t * 6.2) * 3.0, bendDir: -1 };
      nearHandTarget = { x: -24 - breath.armDrift * 6, y: -138, bendDir: -1 };
    } else if (speech.talking) {
      farHandTarget = { x: 46 + talk.elbowFlex * 5, y: -162 - talk.elbowFlex * 10 + talk.gestureWave * 0.8, bendDir: -1 };
      nearHandTarget = { x: 4 + talk.elbowFlex * 5, y: -156 - talk.gestureWave * 0.5, bendDir: -1 };
    } else {
      // Poised welcoming flight-attendant clasp in front
      farHandTarget = { x: 26 + breath.armDrift * 7, y: -136, bendDir: -1 };
      nearHandTarget = { x: -12 - breath.armDrift * 5, y: -136, bendDir: -1 };
    }

    const targetPose = {
      pelvisDrop: gait ? gait.pelvisDrop : 0,
      upperOffsetY: breath.chestRise + talk.torsoBounce + (gait ? gait.pelvisDrop : 0),
      torsoTilt: isSleepMagic
        ? 0.05 + Math.sin(t * 3.0) * 0.022
        : talk.torsoLean + (isPushCart ? 0.075 : (gait ? gait.torsoTilt : (isServe ? 0.05 : 0))),
      headAngle: isSleepMagic
        ? 0.22 + Math.sin(t * 3.0) * 0.055
        : breath.headTilt + talk.headNod + (isWave ? -0.04 : 0),
      farFoot: gait ? gait.farFoot : { x: 9, y: -10, footAngle: 0 },
      nearFoot: gait ? gait.nearFoot : { x: -9, y: -10, footAngle: 0 },
      farHand: farHandTarget,
      nearHand: nearHandTarget
    };

    const poseKey = walking ? 'walk' : (pose || 'idle') + (speech.talking ? '_talk' : '');
    let finalKey = poseKey;
    let finalPose = targetPose;
    if (!walking && magicEffect === 'elsa' && Skel && typeof Skel.applyFrozenPose === 'function') {
      const frozen = Skel.applyFrozenPose(poseKey, targetPose, t, 'adult', Boolean(speech.talking));
      finalKey = frozen.poseKey;
      finalPose = frozen.targetPose;
    } else if (!walking && magicEffect === 'rainbow' && Skel && typeof Skel.applyScannedPose === 'function') {
      const scanned = Skel.applyScannedPose(poseKey, targetPose, t, 'adult', Boolean(speech.talking));
      finalKey = scanned.poseKey;
      finalPose = scanned.targetPose;
    } else if (!walking && magicEffect === 'rapunzel' && Skel && typeof Skel.applyBoundPose === 'function') {
      const bound = Skel.applyBoundPose(poseKey, targetPose, t, 'adult', Boolean(speech.talking));
      finalKey = bound.poseKey;
      finalPose = bound.targetPose;
    }

    const resolved = Skel.resolvePose(o.state, id, finalKey, finalPose, {
      t: t,
      duration: walking ? 0.22 : 0.28
    });

    return {
      speech: speech,
      breath: breath,
      blink: blink,
      shY: shY,
      resolved: resolved,
      isSleepMagic: isSleepMagic
    };
  }

  function drawFlightShoe(ctx, x, y, angle, shoeFill, strapFill, ink) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle || 0);
    // Low cabin Mary-Jane heel silhouette
    ctx.fillStyle = shoeFill;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-10, -2);
    ctx.quadraticCurveTo(-11, 8, -9, 10);
    ctx.lineTo(-2, 10);
    ctx.lineTo(0, 7.5);
    ctx.lineTo(14, 10);
    ctx.quadraticCurveTo(21, 9.5, 20, 4.5);
    ctx.quadraticCurveTo(18, -1, 8, -2);
    ctx.quadraticCurveTo(0, -1, -10, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cute instep strap
    ctx.strokeStyle = strapFill;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(2, -1);
    ctx.quadraticCurveTo(5, 3, 9, 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawFlightAttendantCore(ctx, x, y, faceDir, pose, t, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const time = t || 0;
    const dir = faceDir >= 0 ? 1 : -1;

    const rig = resolveAdultFlightRig(time, pose, opts, 'flightAttendant');
    const speech = rig.speech;
    const breath = rig.breath;
    const blink = rig.blink;
    const shY = rig.shY;
    const resolved = rig.resolved;

    // Warm storybook flight attendant palette: navy tailored uniform + coral-red silk neckerchief + silver wing pin
    const navyMain = '#293e66';
    const navyFar = '#1f3050';
    const navyShade = '#1c2b48';
    const navyHighlight = '#3b5587';
    const coralMain = '#e85d52';
    const coralDeep = '#c43e36';
    const coralLight = '#ff988a';
    const shirtWhite = '#fffaf4';
    const tightsNear = '#f4d6be';
    const tightsFar = '#e2bfa5';
    const skinNear = '#fde0c8';
    const skinFar = '#efcdb3';
    const hairMain = '#37282b';
    const hairDeep = '#261b1d';
    const hairShine = '#634a4f';
    const goldAccent = '#f4c752';
    const silverWing = '#eef4fa';

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 36, 9.5, 0.24);
    ctx.translate(x, y);
    ctx.scale(dir, 1);

    // 1. Legs (2-bone IK in warm beige tights + neat navy cabin shoes)
    const hipY = -98 + resolved.pelvisDrop;
    const farLeg = Skel.solveLimbTarget(9, hipY, resolved.farFoot, 44.5, 44.5, 1);
    Rig2D.drawJointedLimb(ctx, 9, hipY, farLeg.midX, farLeg.midY, farLeg.endX, farLeg.endY, 7.6, 6.4, 5.2, tightsFar, '#d2ad92', INK, 2.0);
    drawFlightShoe(ctx, farLeg.endX, farLeg.endY, resolved.farFoot.footAngle, navyFar, '#324872', INK);

    const nearLeg = Skel.solveLimbTarget(-8, hipY, resolved.nearFoot, 44.5, 44.5, 1);
    Rig2D.drawJointedLimb(ctx, -8, hipY, nearLeg.midX, nearLeg.midY, nearLeg.endX, nearLeg.endY, 7.8, 6.6, 5.4, tightsNear, '#e4c1a6', INK, 2.0);
    drawFlightShoe(ctx, nearLeg.endX, nearLeg.endY, resolved.nearFoot.footAngle, navyMain, coralMain, INK);

    // 2. Upper body frame (breathing + gentle talk lean)
    ctx.save();
    ctx.translate(0, -104 + resolved.upperOffsetY);
    ctx.rotate(resolved.torsoTilt);
    ctx.translate(0, 104);

    // Tailored navy A-line cabin skirt with subtle coral hem piping
    fillClipStroke(ctx, function () {
      ctx.moveTo(-22, -112);
      ctx.lineTo(22, -112);
      ctx.bezierCurveTo(28, -94, 30, -76, 30, -64);
      ctx.quadraticCurveTo(0, -58, -29, -64);
      ctx.bezierCurveTo(-29, -76, -27, -94, -22, -112);
      ctx.closePath();
    }, navyMain, function () {
      // Soft back fold shade
      ctx.fillStyle = navyShade;
      ctx.fillRect(-32, -114, 17, 58);
      // Warm coral-red trim stripe along skirt hem
      ctx.strokeStyle = coralMain;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-30, -68);
      ctx.quadraticCurveTo(0, -62.5, 31, -68);
      ctx.stroke();
      // Subtle tailored seam line
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(6, -110);
      ctx.lineTo(9, -63);
      ctx.stroke();
    }, 2.2, INK);

    // 3. Far arm (+17) with 2-bone IK — BEHIND torso
    const farArm = Skel.solveLimbTarget(17, shY, resolved.farHand, 27.5, 26.5, -1);
    Rig2D.drawJointedLimb(ctx, 17, shY, farArm.midX, farArm.midY, farArm.endX, farArm.endY, 7.6, 6.6, 5.8, navyFar, navyShade, INK, 2.0);
    // Crisp coral cuff accent on far wrist
    ctx.strokeStyle = coralDeep;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(farArm.endX - 4, farArm.endY - 3);
    ctx.lineTo(farArm.endX + 3, farArm.endY + 3);
    ctx.stroke();
    drawHand(ctx, farArm.endX, farArm.endY, 7.6, skinFar, INK);

    // 4. Tailored Navy Cabin Blazer Torso
    Rig2D.drawShoulderOutline(ctx, -17, shY, 7.6, INK, 2.05);
    ctx.save();
    ctx.translate(0, -104);
    ctx.scale(breath.chestScaleX, breath.chestScaleY);
    ctx.translate(0, 104);

    fillClipStroke(ctx, function () {
      ctx.moveTo(-11, -208);
      ctx.quadraticCurveTo(0, -210, 11, -208);
      ctx.bezierCurveTo(19, -206, 26, -198, 25, -184);
      ctx.bezierCurveTo(24, -162, 20, -142, 24, -116);
      ctx.quadraticCurveTo(12, -106, 0, -107);
      ctx.quadraticCurveTo(-13, -106, -24, -116);
      ctx.bezierCurveTo(-20, -142, -24, -162, -25, -184);
      ctx.bezierCurveTo(-26, -198, -19, -206, -11, -208);
      ctx.closePath();
    }, navyMain, function () {
      // Cel-shaded back shadow + front sheen
      ctx.fillStyle = navyShade;
      ctx.fillRect(-30, -212, 16, 110);
      ctx.fillStyle = navyHighlight;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(8, -204, 14, 82);
      ctx.globalAlpha = 1;

      // Crisp white inner blouse V-front
      ctx.fillStyle = shirtWhite;
      ctx.beginPath();
      ctx.moveTo(-7, -209);
      ctx.lineTo(13, -209);
      ctx.lineTo(4, -168);
      ctx.closePath();
      ctx.fill();

      // Coral-red tailored waist belt trim
      ctx.fillStyle = coralMain;
      ctx.fillRect(-26, -133, 52, 8);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-26, -133);
      ctx.lineTo(26, -133);
      ctx.moveTo(-26, -125);
      ctx.lineTo(26, -125);
      ctx.stroke();
    }, 2.25, INK);

    // Blazer notched lapels
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.65;
    ctx.fillStyle = navyHighlight;
    ctx.beginPath();
    ctx.moveTo(-8, -206);
    ctx.lineTo(-14, -185);
    ctx.lineTo(4, -166);
    ctx.lineTo(-2, -192);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(13, -206);
    ctx.lineTo(18, -186);
    ctx.lineTo(4, -166);
    ctx.lineTo(9, -192);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Two gleaming gold blazer buttons + belt buckle
    [[-154], [-141]].forEach(function (btn) {
      ctx.fillStyle = goldAccent;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(4, btn[0], 2.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    P.fillStrokeRounded(ctx, 0.5, -133.5, 7, 9, 2, goldAccent, INK, 1.3);

    // Gleaming Silver Wing Pin on blazer lapel!
    ctx.save();
    ctx.translate(14, -178);
    ctx.fillStyle = silverWing;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-7.5, -2.2);
    ctx.lineTo(7.5, -2.2);
    ctx.lineTo(5.2, 2.2);
    ctx.lineTo(-5.2, 2.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = goldAccent;
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Coral-Red Silk Neckerchief tied gracefully at collar!
    fillClipStroke(ctx, function () {
      ctx.moveTo(-10, -208);
      ctx.quadraticCurveTo(2, -200, 12, -207);
      ctx.quadraticCurveTo(14, -197, 8, -194);
      ctx.quadraticCurveTo(2, -190, -10, -196);
      ctx.closePath();
    }, coralMain, function () {
      ctx.strokeStyle = coralLight;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-7, -203);
      ctx.quadraticCurveTo(2, -198, 10, -202);
      ctx.stroke();
    }, 1.75, INK);

    // Fluttering neckerchief silk tails on side
    ctx.fillStyle = coralMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(7, -197);
    ctx.quadraticCurveTo(17, -189, 15, -176);
    ctx.quadraticCurveTo(9, -180, 4, -194);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = coralLight;
    ctx.beginPath();
    ctx.arc(7, -197, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore(); // torso breathing

    // 5. Near arm (-17) with 2-bone IK — IN FRONT OF torso, seamless openStart shoulder
    const nearArm = Skel.solveLimbTarget(-17, shY, resolved.nearHand, 27.5, 26.5, -1);
    Rig2D.drawJointedLimb(ctx, -17, shY, nearArm.midX, nearArm.midY, nearArm.endX, nearArm.endY, 7.6, 6.6, 5.8, navyMain, navyShade, INK, 2.0, { openStart: true });
    // Coral cuff accent on near wrist
    const wristAng = Math.atan2(nearArm.endY - nearArm.midY, nearArm.endX - nearArm.midX);
    ctx.save();
    ctx.translate(nearArm.endX - Math.cos(wristAng) * 6, nearArm.endY - Math.sin(wristAng) * 6);
    ctx.rotate(wristAng);
    P.fillStrokeRounded(ctx, -2.5, -6.0, 5.2, 12.0, 2.0, coralMain, INK, 1.4);
    ctx.restore();
    drawHand(ctx, nearArm.endX, nearArm.endY, 7.6, skinNear, INK);

    // 6. Head + Tidily Styled Chignon Bun + Cabin Hat + Warm Smiling Face
    ctx.save();
    ctx.translate(0, -214 + breath.headBob);
    ctx.rotate(resolved.headAngle);
    ctx.translate(0, 214);

    // Slender neck
    P.fillStrokeRounded(ctx, -6.8, -225, 13.6, 19, 5, skinNear, INK, 1.9);

    // Neat low-back flight-attendant chignon hair bun (behind head on back-left)
    fillClipStroke(ctx, function () {
      ctx.ellipse(-29, -246, 12.5, 13.5, -0.2, 0, Math.PI * 2);
    }, hairDeep, function () {
      ctx.strokeStyle = hairShine;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(-30, -248, 7.5, -2.2, -0.3);
      ctx.stroke();
    }, 2.1, INK);

    // Cute coral-red ribbon bow clip securing the bun
    ctx.fillStyle = coralMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(-22, -254, 4.2, 6.2, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = goldAccent;
    ctx.beginPath();
    ctx.arc(-21, -252, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Smooth back hair crown volume
    ctx.fillStyle = hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(-1, -252, 29.5, 29.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Warm oval face
    ctx.fillStyle = skinNear;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.15;
    ctx.beginPath();
    ctx.ellipse(4, -247, 24.4, 25.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Small pearl stud earring on visible ear
    ctx.fillStyle = skinNear;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.ellipse(-19, -245, 4.4, 6.2, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(-19, -239.5, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sleek side-swept flight attendant bangs (zero hairline gap!)
    ctx.fillStyle = hairMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.85;
    ctx.beginPath();
    ctx.arc(0, -255, 29.2, Math.PI - 0.1, 0.12, false);
    ctx.quadraticCurveTo(28.5, -246, 25.5, -236);
    ctx.quadraticCurveTo(19.0, -254, 7.0, -263);
    ctx.quadraticCurveTo(-4.0, -265, -16.5, -250);
    ctx.quadraticCurveTo(-22.5, -241, -23.5, -232);
    ctx.quadraticCurveTo(-29.5, -240, -29.2, -252);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glossy hair highlight arc
    ctx.strokeStyle = hairShine;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-15, -263);
    ctx.quadraticCurveTo(-5, -271, 6, -270);
    ctx.stroke();

    // Stylish Navy Pillbox / Overseas Cabin Cap perched neatly on top
    ctx.save();
    ctx.translate(-3, -277);
    ctx.rotate(-0.14);
    fillClipStroke(ctx, function () {
      ctx.moveTo(-19, 6);
      ctx.quadraticCurveTo(-18, -11, -7, -14);
      ctx.lineTo(13, -12);
      ctx.quadraticCurveTo(21, -8, 21, 5);
      ctx.quadraticCurveTo(2, 10, -19, 6);
      ctx.closePath();
    }, navyMain, function () {
      ctx.fillStyle = navyShade;
      ctx.fillRect(-22, -16, 15, 26);
      // Coral + gold band along cap brim
      ctx.fillStyle = coralMain;
      ctx.fillRect(-22, 0.5, 45, 4.5);
      ctx.fillStyle = goldAccent;
      ctx.fillRect(-22, -1.2, 45, 1.8);
    }, 1.9, INK);
    // Tiny golden wing badge centered on cap front
    ctx.fillStyle = goldAccent;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(2, -6.5);
    ctx.lineTo(12, -6.5);
    ctx.lineTo(10, -3.2);
    ctx.lineTo(4, -3.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Warm friendly storybook eyes, brows, and rosy cheeks
    Rig2D.drawStorybookFace(ctx, {
      brows: {
        color: '#483436', lw: 1.6,
        curves: [[-7.5, -257.2, -1.8, -259.4, 3.6, -257.4], [11.2, -257.4, 16.5, -259.2, 21.4, -256.8]]
      },
      blush: { color: 'rgba(240, 148, 138, 0.34)', ovals: [[-4.8, -238.2, 4.5, 2.5], [20.2, -238.2, 4.5, 2.5]] },
      eyes: {
        color: '#2a1f22', closed: blink || pose === 'happy', closedY: -247.6, closedR: 4.1, closedLw: 2.2,
        centers: [[-1.5, -247.8, 0], [15.8, -247.8, 0]],
        rx: 2.9, ry: 2.5, catchlightR: 1.0, catchOffsetX: 0.95, catchOffsetY: -0.85
      }
    });

    // Soft button nose hint
    ctx.strokeStyle = '#cf957b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(7.6, -241.4, 1.9, 0.25, Math.PI - 0.35);
    ctx.stroke();

    // Warm welcoming coral-rose smile (lip-synced!)
    const mouthStyle = pose === 'happy' || pose === 'wave' ? 'happy' : 'smile';
    Rig2D.drawExpressiveMouth(ctx, 8.0, -235.6, mouthStyle, speech.mouthOpen, '#c75252', {
      openOffsetY: 1.3,
      phase: speech.phase
    });

    ctx.restore(); // head
    ctx.restore(); // upper body
    ctx.restore(); // root
  }

  function drawFlightAttendant(ctx, x, y, faceDir, pose, t, opts) {
    withOptionalSkinMagic(ctx, x, y, t, opts, 'flightAttendant', function (innerOpts) {
      drawFlightAttendantCore(ctx, x, y, faceDir, pose, t, innerOpts);
    });
  }

  window.LydiaGame.Art.Level8Characters = {
    drawFlightAttendant: drawFlightAttendant
  };
})();
