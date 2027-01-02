(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Art = window.LydiaGame.Art || {};

  const GENTLE_MOUTH_OPTS = {
    openBaseW: 3.6, openAmpW: 1.35,
    openBaseH: 0.65, openAmpH: 3.4,
    openOffsetY: 0.45,
    openFill: '#9c4048', tongueFill: '#e28088',
    tongueY: 0.84, tongueW: 0.64, tongueH: 0.44, openLw: 1.5,
    closedCurve: 'quad',
    happyLw: 2.0, happyHalfW: 5.5, happyTopY: -0.3, happySag: 3.6,
    smileLw: 1.9, smileHalfW: 4.6, smileTopY: -0.1, smileSag: 2.5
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
    ctx.lineWidth = lineWidth != null ? lineWidth : 2.15;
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
    const neckHalfW = g.neckHalfW != null ? g.neckHalfW : 12;
    const shHalfW = g.shHalfW;
    const shDrop = g.shDrop != null ? g.shDrop : 11;
    const midHalfW = g.midHalfW != null ? g.midHalfW : shHalfW * 0.92;
    const hemHalfW = g.hemHalfW != null ? g.hemHalfW : shHalfW * 0.94;
    const hemArc = g.hemArc != null ? g.hemArc : 2.8;
    const midY = topY + (botY - topY) * 0.54;

    ctx.beginPath();
    ctx.moveTo(-neckHalfW, topY);
    ctx.quadraticCurveTo(0, topY - 1.6, neckHalfW, topY);
    ctx.bezierCurveTo(
      neckHalfW + (shHalfW - neckHalfW) * 0.56, topY + shDrop * 0.24,
      shHalfW, topY + shDrop * 0.68,
      shHalfW, topY + shDrop + 5
    );
    ctx.bezierCurveTo(shHalfW + 0.5, midY - 4, midHalfW, midY + 10, hemHalfW, botY - 2.6);
    ctx.quadraticCurveTo(hemHalfW * 0.55, botY + hemArc, 0, botY + hemArc);
    ctx.quadraticCurveTo(-hemHalfW * 0.55, botY + hemArc, -hemHalfW, botY - 2.6);
    ctx.bezierCurveTo(-midHalfW, midY + 10, -shHalfW - 0.5, midY - 4, -shHalfW, topY + shDrop + 5);
    ctx.bezierCurveTo(
      -shHalfW, topY + shDrop * 0.68,
      -(neckHalfW + (shHalfW - neckHalfW) * 0.56), topY + shDrop * 0.24,
      -neckHalfW, topY
    );
    ctx.closePath();
  }

  function resolveAdultNpcRig(t, pose, opts, cfg) {
    const Skel = window.LydiaGame.Skeleton;
    const o = opts || {};
    const charId = o.charId || cfg.charId;
    const walking = Boolean(o.walking);
    const walkPhase = o.walkPhase || 0;
    const speech = o.speech || (o.state ? Skel.getSpeakerSpeech(o.state, charId) : { talking: false, mouthOpen: 0, energy: 0, phase: 0 });
    const breath = Skel.getBreathing(t, cfg.breathSeed);
    const talk = Skel.getTalkingMotion(speech, t, cfg.talkSeed);
    const magicEffect = walking ? null : getCharMagicEffect(o.state, charId);
    const isSleepMagic = magicEffect === 'aurora';
    const blink = isSleepMagic || (cfg.blinkPeriod ? (t % cfg.blinkPeriod) > (cfg.blinkPeriod - 0.14) : false);
    const shY = (cfg.shYBase != null ? cfg.shYBase : -190) + breath.shoulderLift * 0.6;

    const footRestFar = cfg.footRestFar || { x: 8, y: -10, footAngle: 0 };
    const footRestNear = cfg.footRestNear || { x: -8, y: -10, footAngle: 0 };
    const farRest = cfg.farRest || { x: 26, y: -136 };
    const nearRest = cfg.nearRest || { x: -24, y: -136 };
    const farWave = cfg.farWave || { x: 58, y: -234 };
    const farTalk = cfg.farTalk || { x: 50, y: -164 };
    const nearTalk = cfg.nearTalk || { x: 2, y: -156 };

    const gait = walking
      ? Skel.computeWalkGait(walkPhase, {
          preset: 'adult',
          forwardDir: 1,
          farHandCenterX: 20,
          nearHandCenterX: -20,
          farHandY: farRest.y + 2,
          nearHandY: nearRest.y + 2
        })
      : null;

    let farHandTarget;
    let nearHandTarget;
    if (gait) {
      farHandTarget = gait.farHand;
      nearHandTarget = gait.nearHand;
    } else if (isSleepMagic) {
      const snore = Math.sin(t * 3.1);
      farHandTarget = { x: farRest.x - 4, y: farRest.y + 10 + snore * 2, bendDir: -1 };
      nearHandTarget = { x: nearRest.x + 4, y: nearRest.y + 10 - snore * 2, bendDir: -1 };
    } else if (pose === 'wave' || pose === 'happy') {
      farHandTarget = { x: farWave.x + Math.sin(t * 6.0) * 8, y: farWave.y, bendDir: -1 };
      nearHandTarget = { x: nearRest.x - breath.armDrift * 8, y: nearRest.y - 4, bendDir: -1 };
    } else if (pose === 'remind') {
      farHandTarget = { x: 58, y: farRest.y - 24 + Math.sin(t * 4.2) * 5, bendDir: -1 };
      nearHandTarget = { x: nearRest.x - breath.armDrift * 8, y: nearRest.y, bendDir: -1 };
    } else if (speech.talking) {
      farHandTarget = { x: farTalk.x, y: farTalk.y - talk.elbowFlex * 11 + talk.gestureWave * 0.75, bendDir: -1 };
      nearHandTarget = { x: nearTalk.x + talk.elbowFlex * 7, y: nearTalk.y - talk.gestureWave * 0.5, bendDir: -1 };
    } else {
      farHandTarget = { x: farRest.x + breath.armDrift * 12, y: farRest.y, bendDir: -1 };
      nearHandTarget = { x: nearRest.x - breath.armDrift * 10, y: nearRest.y, bendDir: -1 };
    }

    const poseSpec = {
      pelvisDrop: gait ? gait.pelvisDrop : 0,
      upperOffsetY: breath.chestRise + talk.torsoBounce * 0.65 + (gait ? gait.pelvisDrop : 0),
      torsoTilt: isSleepMagic ? (0.055 + Math.sin(t * 3.1) * 0.025) : (talk.torsoLean * 0.78 + (gait ? gait.torsoTilt : 0)),
      headAngle: isSleepMagic ? (0.24 + Math.sin(t * 3.1) * 0.065) : (breath.headTilt + talk.headNod),
      farFoot: gait ? gait.farFoot : footRestFar,
      nearFoot: gait ? gait.nearFoot : footRestNear,
      farHand: farHandTarget,
      nearHand: nearHandTarget
    };

    const poseKey = (walking ? 'walk' : (pose || 'idle')) + (speech.talking ? '_talk' : '');
    let finalKey = poseKey;
    let finalPose = poseSpec;
    const isFrozen = !walking && magicEffect === 'elsa';
    const isScanned = !walking && !isFrozen && magicEffect === 'rainbow';
    const isTied = !walking && !isFrozen && !isScanned && (pose === 'tied' || magicEffect === 'rapunzel');

    if (isFrozen && Skel && typeof Skel.applyFrozenPose === 'function') {
      const fr = Skel.applyFrozenPose(poseKey, poseSpec, t, 'adult', speech.talking);
      finalKey = fr.poseKey;
      finalPose = fr.targetPose;
    } else if (isScanned && Skel && typeof Skel.applyScannedPose === 'function') {
      const sc = Skel.applyScannedPose(poseKey, poseSpec, t, 'adult', speech.talking);
      finalKey = sc.poseKey;
      finalPose = sc.targetPose;
    } else if (isTied && Skel && typeof Skel.applyBoundPose === 'function') {
      const bd = Skel.applyBoundPose(poseKey, poseSpec, t, 'adult', speech.talking);
      finalKey = bd.poseKey;
      finalPose = bd.targetPose;
    }

    const resolved = Skel.resolvePose(o.state, charId, finalKey, finalPose, {
      t: t,
      duration: walking ? 0.22 : (speech.talking ? 0.34 : 0.4)
    });

    return {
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

  function drawGoldStarBadge(ctx, cx, cy, outerR, ink) {
    const innerR = outerR * 0.46;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffd857';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.25;
    ctx.lineJoin = 'round';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff8cf';
    ctx.beginPath();
    ctx.arc(-outerR * 0.16, -outerR * 0.16, outerR * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * SFO Female Check-in & Gate Agent (地勤姐姐)
   * Crisp navy blazer, sky-blue neck scarf, golden wing lapel pin, neat warm chestnut bun,
   * warm storybook Rig2D proportions matching drawMom / drawTeacherMeng.
   */
  function drawAirportAgent(ctx, x, y, faceDir, pose, t, opts) {
    withOptionalSkinMagic(ctx, x, y, t, opts, 'airportAgent', function (o) {
      const INK = window.LydiaGame.Constants.INK;
      const P = window.LydiaGame.Art.Primitives;
      const Rig2D = window.LydiaGame.Art.Rig2D;
      const Skel = window.LydiaGame.Skeleton;
      const dir = faceDir != null ? faceDir : -1;

      const rig = resolveAdultNpcRig(t, pose, o, {
        charId: 'airportAgent',
        breathSeed: 1.6,
        talkSeed: 1.9,
        blinkPeriod: 4.3,
        shYBase: -190,
        footRestFar: { x: 7, y: -10, footAngle: 0 },
        footRestNear: { x: -7, y: -10, footAngle: 0 },
        farRest: { x: 26, y: -136 },
        nearRest: { x: -23, y: -136 },
        farWave: { x: 58, y: -234 }
      });
      const speech = rig.speech;
      const breath = rig.breath;
      const blink = rig.blink;
      const shY = rig.shY;
      const resolved = rig.resolved;

      ctx.save();
      if (!o.noShadow) {
        P.drawShadowEllipse(ctx, x, y + 6, 36, 9.5, 0.23);
      }
      ctx.translate(x, y);
      ctx.scale(dir >= 0 ? 1 : -1, 1);

      const hairMain = '#4e3328';
      const hairDeep = '#38231b';
      const hairGloss = '#785241';
      const blazerMain = '#253f67';
      const blazerFar = '#1c3152';
      const blazerShade = '#182b48';
      const blazerHi = 'rgba(130, 174, 232, 0.20)';
      const skirtMain = '#20375b';
      const skirtShade = '#172945';
      const scarfMain = '#6ec8f5';
      const scarfLight = '#b7e8ff';
      const scarfDark = '#449fd2';
      const goldPin = '#f6ca45';
      const skinNear = '#fce0c7';
      const skinFar = '#eed0b6';

      // IK legs + tailored navy flats (unless completely hidden behind counter)
      const hipY = -104 + resolved.pelvisDrop;
      function drawAgentLeg(hipX, foot, fill, shade, shoeCol) {
        const straight = Math.abs(foot.x - hipX) <= 1.5 && Math.abs(foot.footAngle || 0) <= 0.02 && foot.y >= -10.5;
        const ik = straight
          ? { midX: (hipX + foot.x) * 0.5, midY: (hipY + foot.y) * 0.5, endX: foot.x, endY: foot.y }
          : Skel.solveTwoBoneIK(hipX, hipY, foot.x, foot.y, 47.2, 47.2, 1);
        Rig2D.drawJointedLimb(ctx, hipX, hipY, ik.midX, ik.midY, ik.endX, ik.endY, 7.5, 6.7, 6.0, fill, shade, INK, 2.05);
        ctx.save();
        ctx.translate(ik.endX, ik.endY - 2);
        ctx.rotate(foot.footAngle || 0);
        P.fillStrokeRounded(ctx, -9, 0, 24, 14, 7, shoeCol, INK, 2.0);
        ctx.fillStyle = goldPin;
        ctx.fillRect(4.5, 3, 5.5, 3);
        ctx.restore();
      }
      drawAgentLeg(7, resolved.farFoot, '#eac9b0', '#dbb598', '#1a2c4a');
      drawAgentLeg(-7, resolved.nearFoot, '#f5d7c1', '#e6c3a8', '#243c63');

      // Upper body group
      ctx.save();
      ctx.translate(0, -104 + resolved.upperOffsetY);
      ctx.rotate(resolved.torsoTilt);
      ctx.translate(0, 104);

      // Far arm (+20) — BEHIND torso
      const farArmIK = Skel.solveLimbTarget(20, shY, resolved.farHand, 28, 27, -1);
      Rig2D.drawJointedLimb(ctx, 20, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 7.8, 6.8, 6.0, blazerFar, blazerShade, INK, 2.05);
      // Subtle crisp white shirt cuff peeking at wrist
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(farArmIK.endX, farArmIK.endY, 6.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawHand(ctx, farArmIK.endX, farArmIK.endY, 7.8, skinFar, INK);

      // Optional crisp A20 boarding pass held in far hand (shared canonical Props.drawBoardingPass)!
      if (o.holdingBoardingPass) {
        const Props = window.LydiaGame.Art && window.LydiaGame.Art.Props;
        ctx.save();
        ctx.translate(farArmIK.endX + 10, farArmIK.endY - 8);
        ctx.rotate(-0.22);
        if (Props && typeof Props.drawBoardingPass === 'function') {
          Props.drawBoardingPass(ctx, 0, 0, 1.0);
        } else {
          P.fillStrokeRounded(ctx, -14, -10, 28, 18, 3, '#fffdf5', INK, 1.5);
          ctx.fillStyle = '#4aa8e0';
          ctx.fillRect(-13, -9, 26, 5);
          ctx.fillStyle = '#f2b84b';
          ctx.fillRect(-10, -1, 11, 3.5);
        }
        ctx.restore();
      }

      // Torso: tailored navy skirt + crisp navy airline blazer + sky-blue scarf
      Rig2D.drawShoulderOutline(ctx, -20, shY, 7.8, INK, 2.05);
      ctx.save();
      ctx.translate(0, -104);
      ctx.scale(breath.chestScaleX, breath.chestScaleY);
      ctx.translate(0, 104);

      // Tailored navy pencil/A-line airline skirt
      fillClipStroke(ctx, function () {
        ctx.beginPath();
        ctx.moveTo(-22, -132);
        ctx.lineTo(22, -132);
        ctx.lineTo(31, -67);
        ctx.lineTo(-31, -67);
        ctx.closePath();
      }, skirtMain, function () {
        ctx.fillStyle = skirtShade;
        ctx.fillRect(-34, -134, 18, 70);
        ctx.fillStyle = blazerHi;
        ctx.fillRect(10, -130, 14, 58);
      }, 2.2, INK);

      // Crisp navy blazer jacket
      fillClipStroke(ctx, function () {
        traceGarmentTorso(ctx, {
          topY: -209, botY: -124, neckHalfW: 11.5, shHalfW: 26.8, shDrop: 10.5,
          midHalfW: 24.2, hemHalfW: 26.4, hemArc: 3.0
        });
      }, blazerMain, function () {
        ctx.fillStyle = blazerShade;
        ctx.fillRect(-30, -212, 15, 94);
        ctx.fillStyle = blazerHi;
        ctx.fillRect(11, -204, 15, 68);
        // Subtle blazer waist seam
        ctx.strokeStyle = 'rgba(12, 22, 38, 0.36)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-18, -148);
        ctx.quadraticCurveTo(2, -144, 21, -148);
        ctx.stroke();
      }, 2.25, INK);

      // Crisp white inner blouse V-front
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-9, -208);
      ctx.lineTo(12, -208);
      ctx.lineTo(3, -176);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tailored navy blazer lapels
      ctx.fillStyle = '#2d4b7a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-11, -208);
      ctx.lineTo(-18, -190);
      ctx.lineTo(-11, -186);
      ctx.lineTo(2, -174);
      ctx.lineTo(-5, -206);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(14, -208);
      ctx.lineTo(20, -190);
      ctx.lineTo(13, -186);
      ctx.lineTo(4, -174);
      ctx.lineTo(10, -206);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Two polished gold blazer buttons
      ctx.fillStyle = goldPin;
      ctx.strokeStyle = '#9b6e16';
      ctx.lineWidth = 1.0;
      [-162, -146].forEach(function (by) {
        ctx.beginPath();
        ctx.arc(3.5, by, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Golden airline wings lapel pin on front chest!
      ctx.save();
      ctx.translate(14.5, -176);
      ctx.fillStyle = goldPin;
      ctx.strokeStyle = '#8b6012';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(-7.5, -1.5);
      ctx.lineTo(7.5, -1.5);
      ctx.lineTo(4.5, 2.2);
      ctx.lineTo(-4.5, 2.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Iconic sky-blue SFO airline neck scarf with crisp stripe & fluttering side ribbon bow!
      fillClipStroke(ctx, function () {
        ctx.beginPath();
        ctx.moveTo(-11, -210);
        ctx.quadraticCurveTo(2, -202, 13, -209);
        ctx.lineTo(12, -201);
        ctx.quadraticCurveTo(2, -194, -10, -201);
        ctx.closePath();
      }, scarfMain, function () {
        ctx.strokeStyle = scarfLight;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-10, -205);
        ctx.quadraticCurveTo(2, -199, 13, -205);
        ctx.stroke();
      }, 1.5, INK);

      // Fluttering scarf tails at side knot
      const flutter = Math.sin(t * 2.6) * 1.4;
      fillClipStroke(ctx, function () {
        ctx.beginPath();
        ctx.moveTo(9, -203);
        ctx.quadraticCurveTo(20, -198, 22 + flutter, -184);
        ctx.lineTo(14 + flutter * 0.7, -181);
        ctx.quadraticCurveTo(13, -192, 6, -199);
        ctx.closePath();
      }, scarfMain, function () {
        ctx.fillStyle = scarfDark;
        ctx.fillRect(6, -200, 6, 20);
        ctx.strokeStyle = scarfLight;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(11, -200);
        ctx.lineTo(18 + flutter * 0.8, -184);
        ctx.stroke();
      }, 1.45, INK);

      // Scarf knot pearl/rosette
      ctx.fillStyle = scarfLight;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(9.5, -202, 4.4, 3.4, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore(); // torso breathing

      // Near arm (-20) — IN FRONT OF torso, seamless open shoulder
      const nearArmIK = Skel.solveLimbTarget(-20, shY, resolved.nearHand, 28, 27, -1);
      Rig2D.drawJointedLimb(ctx, -20, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 7.8, 6.8, 6.0, blazerMain, blazerShade, INK, 2.05, { openStart: true });
      drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 7.8, skinNear, INK);

      // Head group
      ctx.save();
      ctx.translate(0, -214 + breath.headBob);
      ctx.rotate(resolved.headAngle);
      ctx.translate(0, 214);

      // Neck
      P.fillStrokeRounded(ctx, -6.8, -225, 13.6, 18, 5, skinNear, INK, 1.85);

      // Neat airline chignon low hair bun behind head + sky-blue ribbon accent
      ctx.fillStyle = hairDeep;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.ellipse(-28.5, -242, 12.2, 12.8, -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Sky-blue bun ribbon clip
      ctx.fillStyle = scarfMain;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(-21.5, -247, 4.2, 7.5, 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Main hair crown volume
      ctx.fillStyle = hairMain;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.15;
      ctx.beginPath();
      ctx.ellipse(-1, -252, 29.8, 29.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Near ear + tiny pearl earring
      ctx.fillStyle = skinNear;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.85;
      ctx.beginPath();
      ctx.arc(-19.0, -245.5, 5.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = '#9c9285';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(-19.2, -241.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Warm oval storybook face
      ctx.fillStyle = skinNear;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.15;
      ctx.beginPath();
      ctx.ellipse(4, -247, 24.0, 26.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Smooth side-parted warm chestnut hair framing forehead (zero hairline gap!)
      ctx.fillStyle = hairMain;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.85;
      ctx.beginPath();
      ctx.arc(-0.5, -255, 29.4, Math.PI - 0.12, 0.08, false);
      ctx.quadraticCurveTo(27.5, -250, 24.5, -240);
      ctx.quadraticCurveTo(21.5, -257, 11.5, -264.5);
      ctx.quadraticCurveTo(4.0, -267.5, -4.0, -263.5);
      ctx.quadraticCurveTo(-15.0, -257.5, -20.5, -242);
      ctx.quadraticCurveTo(-27.5, -242, -29.8, -251);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Warm glossy hair sheen
      ctx.strokeStyle = hairGloss;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14, -268);
      ctx.quadraticCurveTo(-2, -274, 12, -269);
      ctx.stroke();

      // Warm smiling storybook face with lip-sync
      const eyesClosed = blink || (pose === 'happy' && !speech.talking);
      Rig2D.drawStorybookFace(ctx, {
        brows: {
          color: '#483028', lw: 1.6,
          curves: [[-7.2, -255.2, -2.0, -257.5, 3.2, -255.5], [10.8, -255.5, 15.8, -257.5, 20.5, -255.0]]
        },
        blush: { color: 'rgba(240, 156, 146, 0.30)', ovals: [[-4.8, -238.5, 4.4, 2.5], [19.5, -238.5, 4.4, 2.5]] },
        eyes: {
          color: '#241b20', closed: eyesClosed, closedY: -247.2, closedR: 4.0, closedLw: 2.2,
          centers: [[-1.6, -247.6, -0.03], [16.0, -247.6, 0.03]],
          rx: 3.0, ry: 2.35, catchlightR: 1.0, catchOffsetX: 0.85, catchOffsetY: -0.8
        },
        nose: { color: '#cf957b', lw: 1.4, x: 7.8, y: -241.5, r: 1.9 },
        mouth: {
          x: 7.8, y: -235.2,
          style: (pose === 'happy' || pose === 'wave') ? 'happy' : 'smile',
          open: speech.mouthOpen,
          phase: speech.phase,
          color: '#c25e58',
          opts: GENTLE_MOUTH_OPTS
        }
      });

      ctx.restore(); // head
      ctx.restore(); // upper body
      ctx.restore(); // root
    });
  }

  /**
   * Friendly Male TSA Security Officer (安检警官叔叔)
   * Crisp light-blue uniform shirt with dark-navy epaulettes & tie, golden star badge,
   * dark-navy trousers, polished shoes, and navy peaked officer cap.
   */
  function drawSecurityOfficer(ctx, x, y, faceDir, pose, t, opts) {
    withOptionalSkinMagic(ctx, x, y, t, opts, 'securityOfficer', function (o) {
      const INK = window.LydiaGame.Constants.INK;
      const P = window.LydiaGame.Art.Primitives;
      const Rig2D = window.LydiaGame.Art.Rig2D;
      const Skel = window.LydiaGame.Skeleton;
      const dir = faceDir != null ? faceDir : -1;

      const rig = resolveAdultNpcRig(t, pose, o, {
        charId: 'securityOfficer',
        breathSeed: 2.4,
        talkSeed: 2.8,
        blinkPeriod: 4.5,
        shYBase: -198,
        footRestFar: { x: 11, y: -10, footAngle: 0 },
        footRestNear: { x: -10, y: -10, footAngle: 0 },
        farRest: { x: 29, y: -142 },
        nearRest: { x: -26, y: -142 },
        farWave: { x: 60, y: -244 },
        farTalk: { x: 52, y: -168 },
        nearTalk: { x: 4, y: -160 }
      });
      const speech = rig.speech;
      const breath = rig.breath;
      const blink = rig.blink;
      const shY = rig.shY;
      const resolved = rig.resolved;

      ctx.save();
      if (!o.noShadow) {
        P.drawShadowEllipse(ctx, x, y + 6, 40, 10.5, 0.24);
      }
      ctx.translate(x, y);
      ctx.scale(dir >= 0 ? 1 : -1, 1);

      const hairMain = '#352722';
      const skinNear = '#f4cca9';
      const skinFar = '#e2b895';
      const skinShade = '#d4a682';
      const shirtMain = '#92c9ee';
      const shirtFar = '#79b5df';
      const shirtShade = '#6aa5cf';
      const navyDark = '#1f3352';
      const navyMid = '#294269';
      const navyFar = '#192942';
      const shoeMain = '#2a303a';
      const shoeFar = '#20252e';

      // IK legs: tailored navy uniform trousers + polished dark shoes
      const hipY = -106 + resolved.pelvisDrop;
      function drawOfficerLeg(hipX, foot, fill, shade, shoeCol) {
        const straight = Math.abs(foot.x - hipX) <= 1.5 && Math.abs(foot.footAngle || 0) <= 0.02 && foot.y >= -10.5;
        const ik = straight
          ? { midX: (hipX + foot.x) * 0.5, midY: (hipY + foot.y) * 0.5, endX: foot.x, endY: foot.y }
          : Skel.solveTwoBoneIK(hipX, hipY, foot.x, foot.y, 48.0, 48.0, 1);
        Rig2D.drawJointedLimb(ctx, hipX, hipY, ik.midX, ik.midY, ik.endX, ik.endY, 10.0, 8.6, 7.2, fill, shade, INK, 2.1);
        ctx.save();
        ctx.translate(ik.endX, ik.endY - 2);
        ctx.rotate(foot.footAngle || 0);
        P.fillStrokeRounded(ctx, -10.5, -1.5, 29.5, 14.5, 6.2, shoeCol, INK, 2.0);
        // Glossy polished dress-shoe toe highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.beginPath();
        ctx.ellipse(9.5, 3.2, 6.2, 2.2, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      drawOfficerLeg(11, resolved.farFoot, navyFar, '#142034', shoeFar);
      drawOfficerLeg(-10, resolved.nearFoot, navyMid, navyDark, shoeMain);

      // Upper body group
      ctx.save();
      ctx.translate(0, -106 + resolved.upperOffsetY);
      ctx.rotate(resolved.torsoTilt);
      ctx.translate(0, 106);

      // Far arm (+21) — BEHIND torso, light-blue uniform sleeve + navy cuff band
      const farArmIK = Skel.solveLimbTarget(21, shY, resolved.farHand, 30, 29, -1);
      Rig2D.drawJointedLimb(ctx, 21, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 8.8, 7.7, 6.7, shirtFar, shirtShade, INK, 2.1);
      drawHand(ctx, farArmIK.endX, farArmIK.endY, 8.4, skinFar, INK);

      // Torso: crisp light-blue TSA uniform shirt + navy tie + golden star badge + utility belt
      Rig2D.drawShoulderOutline(ctx, -21, shY, 8.8, INK, 2.1);
      ctx.save();
      ctx.translate(0, -106);
      ctx.scale(breath.chestScaleX, breath.chestScaleY);
      ctx.translate(0, 106);

      fillClipStroke(ctx, function () {
        traceGarmentTorso(ctx, {
          topY: -216, botY: -104, neckHalfW: 13.0, shHalfW: 31.2, shDrop: 12.0,
          midHalfW: 29.0, hemHalfW: 27.6, hemArc: 3.0
        });
      }, shirtMain, function () {
        // Cel shading & sunlight sheen
        ctx.fillStyle = shirtShade;
        ctx.fillRect(-36, -218, 18, 120);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.30)';
        ctx.fillRect(12, -212, 18, 82);
        // Dark-navy shoulder epaulettes
        ctx.fillStyle = navyDark;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        P.fillStrokeRounded(ctx, -31, -211, 16, 6.5, 2.5, navyDark, INK, 1.4);
        P.fillStrokeRounded(ctx, 14, -211, 17, 6.5, 2.5, navyDark, INK, 1.4);
        // Front center button placket
        ctx.strokeStyle = 'rgba(42, 74, 108, 0.34)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(4, -206);
        ctx.lineTo(4, -118);
        ctx.stroke();
        // Two uniform breast pockets
        P.fillStrokeRounded(ctx, -19, -182, 15, 16, 2.5, '#7cb8e2', 'rgba(40, 68, 98, 0.55)', 1.3);
        P.fillStrokeRounded(ctx, 10, -182, 15, 16, 2.5, '#7cb8e2', 'rgba(40, 68, 98, 0.55)', 1.3);
        // Navy utility belt tucked cleanly at waist
        ctx.fillStyle = navyDark;
        ctx.fillRect(-32, -119, 64, 12);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-32, -119); ctx.lineTo(32, -119);
        ctx.moveTo(-32, -107); ctx.lineTo(32, -107);
        ctx.stroke();
      }, 2.3, INK);

      // Silver belt buckle
      P.fillStrokeRounded(ctx, -1, -118.5, 11.5, 10.5, 2.2, '#e2e9ef', INK, 1.5);
      ctx.fillStyle = '#9aa8b6';
      ctx.fillRect(2.2, -115.5, 5, 4.5);

      // Crisp shirt collar + dark-navy uniform tie
      ctx.fillStyle = '#a9d7f5';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-12, -216);
      ctx.lineTo(1, -206);
      ctx.lineTo(-9, -199);
      ctx.lineTo(-16, -207);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(16, -216);
      ctx.lineTo(5, -206);
      ctx.lineTo(14, -199);
      ctx.lineTo(20, -207);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Navy tie
      ctx.fillStyle = navyDark;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -208);
      ctx.lineTo(6.8, -208);
      ctx.lineTo(8.5, -135);
      ctx.lineTo(3.4, -125);
      ctx.lineTo(-1.5, -135);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Shiny golden 5-point officer star badge pinned above chest pocket!
      drawGoldStarBadge(ctx, 17.5, -190, 7.6, INK);

      ctx.restore(); // torso breathing

      // Near arm (-21) — IN FRONT OF torso, seamless open shoulder + arm patch
      const nearArmIK = Skel.solveLimbTarget(-21, shY, resolved.nearHand, 30, 29, -1);
      Rig2D.drawJointedLimb(ctx, -21, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 8.8, 7.7, 6.7, shirtMain, shirtShade, INK, 2.1, { openStart: true });
      // Tiny navy TSA shoulder shield patch on near upper sleeve
      ctx.fillStyle = navyDark;
      ctx.strokeStyle = '#ffd857';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(-20.5, shY + 11, 3.8, 5.2, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 8.4, skinNear, INK);

      // Head group
      ctx.save();
      ctx.translate(0, -220 + breath.headBob);
      ctx.rotate(resolved.headAngle);
      ctx.translate(0, 220);

      // Neck
      P.fillStrokeRounded(ctx, -8, -230, 16, 20, 5, skinNear, INK, 1.9);
      ctx.fillStyle = skinShade;
      ctx.fillRect(-7, -229, 14, 5.2);

      // Warm friendly 3/4 face matching Dad's friendly storybook proportions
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

      // Near ear
      ctx.fillStyle = skinNear;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.ellipse(-20.2, -253.0, 4.8, 7.4, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Short neat dark-brown side hair peeking cleanly beneath the cap
      ctx.fillStyle = hairMain;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-20.5, -258);
      ctx.lineTo(-22.5, -274);
      ctx.lineTo(-14.5, -274);
      ctx.lineTo(-15.8, -258);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crisp navy TSA Officer Peaked Cap with gold band, gold badge & glossy visor!
      // Cap visor (peaked brim projecting forward +x)
      ctx.fillStyle = '#142034';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-18, -271);
      ctx.quadraticCurveTo(10, -273, 39, -267);
      ctx.quadraticCurveTo(32, -261, 14, -263);
      ctx.quadraticCurveTo(-8, -265, -21, -267);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Subtle visor shine
      ctx.strokeStyle = 'rgba(180, 214, 248, 0.36)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(12, -268.5);
      ctx.quadraticCurveTo(22, -268, 30, -266.5);
      ctx.stroke();

      // Cap crown body
      fillClipStroke(ctx, function () {
        ctx.beginPath();
        ctx.moveTo(-22, -269);
        ctx.lineTo(-28, -291);
        ctx.quadraticCurveTo(4, -304, 34, -289);
        ctx.lineTo(25, -269);
        ctx.quadraticCurveTo(4, -272, -22, -269);
        ctx.closePath();
      }, navyMid, function () {
        ctx.fillStyle = navyDark;
        ctx.fillRect(-30, -304, 22, 38);
        // Dark-navy cap band
        ctx.fillStyle = '#15243b';
        ctx.fillRect(-26, -277, 56, 10);
        // Golden braid trim above visor
        ctx.fillStyle = '#ffd857';
        ctx.fillRect(-23, -273, 50, 3.2);
      }, 2.15, INK);

      // Tiny golden officer emblem star on front of cap
      drawGoldStarBadge(ctx, 11, -284, 5.2, INK);

      // Warm friendly eyes, rosy cheeks & cheerful smile with lip-sync
      const eyesClosed = blink || (pose === 'happy' && !speech.talking);
      Rig2D.drawStorybookFace(ctx, {
        brows: {
          color: '#342520', lw: 2.0,
          curves: [[-8.2, -262.0, -2.0, -264.5, 3.6, -262.2], [10.6, -262.2, 16.4, -264.5, 22.0, -261.8]]
        },
        blush: { color: 'rgba(235, 148, 128, 0.28)', ovals: [[-5.0, -244.5, 4.4, 2.4], [20.4, -244.5, 4.3, 2.4]] },
        eyes: {
          color: '#231b1b', closed: eyesClosed, closedY: -253.5, closedR: 4.1, closedLw: 2.2,
          centers: [[-1.6, -253.8, 0], [16.2, -253.8, 0]],
          rx: 3.1, ry: 2.45, catchlightR: 1.0, catchOffsetX: 0.9, catchOffsetY: -0.8
        },
        nose: { color: '#c48d6d', lw: 1.5, x: 8.0, y: -246.8, r: 2.1 },
        mouth: {
          x: 8.0, y: -239.2,
          style: (pose === 'happy' || pose === 'wave') ? 'happy' : 'smile',
          open: speech.mouthOpen,
          phase: speech.phase,
          color: '#9c544a',
          opts: GENTLE_MOUTH_OPTS
        }
      });

      ctx.restore(); // head
      ctx.restore(); // upper body
      ctx.restore(); // root
    });
  }

  window.LydiaGame.Art.Level7Characters = {
    drawAirportAgent: drawAirportAgent,
    drawSecurityOfficer: drawSecurityOfficer
  };
})();
