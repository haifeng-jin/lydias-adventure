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

  function drawLydiaGentleMouth(ctx, cx, cy, style, mouthOpen, strokeColor) {
    const lineCol = strokeColor || '#b86b64';
    const mo = Math.max(0, Math.min(1, mouthOpen || 0));
    if (mo > 0.08) {
      const w = 4.2 + mo * 2.2;
      const h = 1.6 + mo * 4.0;
      ctx.save();
      ctx.translate(cx, cy - 0.3);
      ctx.beginPath();
      ctx.moveTo(-w, 0);
      ctx.quadraticCurveTo(0, 0.5, w, 0);
      ctx.bezierCurveTo(w, h * 1.1, -w, h * 1.1, -w, 0);
      ctx.closePath();
      ctx.fillStyle = '#a84b4e';
      ctx.fill();
      if (mo > 0.32) {
        ctx.save();
        ctx.clip();
        ctx.fillStyle = '#e8868d';
        ctx.beginPath();
        ctx.ellipse(0, h * 0.9, w * 0.7, h * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 1.7;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = style === 'happy' ? 2.0 : 1.85;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (style === 'happy') {
      ctx.moveTo(cx - 5.1, cy - 0.3);
      ctx.quadraticCurveTo(cx, cy + 3.2, cx + 5.1, cy - 0.3);
    } else {
      ctx.moveTo(cx - 4.3, cy - 0.1);
      ctx.quadraticCurveTo(cx, cy + 2.1, cx + 4.3, cy - 0.1);
    }
    ctx.stroke();
    ctx.restore();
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

  function drawLydia(ctx, state, t, carriedItems) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Props = window.LydiaGame.Art.Props;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;

    const lydia = state.lydia;
    if (lydia.animState === 'inCar' || state.phase === 'complete') return;

    const items = carriedItems || {};
    const walking = lydia.animState === 'walk';
    const picking = lydia.animState === 'pickup';
    const happy = lydia.animState === 'happy';
    const eating = lydia.animState === 'eat';
    const sliding = lydia.animState === 'slide';
    const swinging = lydia.animState === 'swing';

    const speech = Skel.getSpeakerSpeech(state, 'lydia');
    const breath = Skel.getBreathing(t, 0.2);
    const talk = Skel.getTalkingMotion(speech, t, 0.4);
    const motion = lydia.motion || { speedNorm: 0, lean: 0, hairLag: 0, skirtSway: 0 };

    const dirSign = lydia.faceDir >= 0 ? 1 : -1;
    let drawX = lydia.x;
    let drawY = C.WALK_Y;
    if (sliding) {
      const p = Math.min(1, lydia.animTimer / 1.1);
      drawX = 258 + p * 90;
      drawY = 445 + p * 145;
    }

    const blink = (t % 3.4) > 3.26;
    const swingAng = Math.sin(t * 5.2) * 0.42;

    // 1. Target pelvis vertical motion (standing legs relaxed & straight; walk/pickup crouch bend smoothly!)
    let targetPelvisDrop = breath.chestRise * 0.28 + talk.torsoBounce * 0.3;
    if (walking) {
      targetPelvisDrop = 2.8 - Math.sin(Math.abs(Math.sin(lydia.walkPhase)) * Math.PI * 0.5) * 6.5;
    } else if (picking) {
      const p = Math.max(0, Math.min(1, lydia.animTimer / 0.48));
      targetPelvisDrop = 1.0 + Math.sin(p * Math.PI) * 14;
    } else if (happy) {
      targetPelvisDrop = -Math.abs(Math.sin(t * 7)) * 9;
    } else if (sliding || swinging) {
      targetPelvisDrop = 0;
    }

    // 2. Target foot positions (far leg +6 directly under hip when standing, near leg -6)
    const groundY = -10;
    const strideLen = 20;
    const liftHeight = 13;
    const targetFarFoot = walking
      ? Skel.computeWalkFootTarget(lydia.walkPhase, strideLen, liftHeight, groundY)
      : sliding
      ? { x: 22, y: -26, footAngle: 0.22 }
      : swinging
      ? { x: 18, y: -24, footAngle: 0.16 }
      : happy
      ? { x: 6, y: groundY - Math.abs(Math.sin(t * 7)) * 6, footAngle: 0.08 }
      : { x: 6, y: groundY, footAngle: 0 };

    const targetNearFoot = walking
      ? Skel.computeWalkFootTarget(lydia.walkPhase + Math.PI, strideLen, liftHeight, groundY)
      : sliding
      ? { x: 15, y: -23, footAngle: 0.2 }
      : swinging
      ? { x: 11, y: -21, footAngle: 0.15 }
      : happy
      ? { x: -6, y: groundY - Math.abs(Math.sin(t * 7)) * 6, footAngle: -0.04 }
      : { x: -6, y: groundY, footAngle: 0 };

    // Subtle cursor look-tracking when idle
    let lookX = 0;
    let lookY = 0;
    if (state.pointer && state.pointer.active && lydia.animState === 'idle' && !speech.talking && !sliding && !swinging) {
      const pdx = (state.pointer.x - drawX) * dirSign;
      const pdy = state.pointer.y - (drawY - 170);
      const dist = Math.hypot(pdx, pdy) || 1;
      lookX = Math.max(-1.7, Math.min(1.7, (pdx / dist) * 1.9));
      lookY = Math.max(-1.1, Math.min(1.1, (pdy / dist) * 1.2));
    }

    // 3. Target torso, head & arm kinematics in torso-local coords
    const targetTorsoTilt = motion.lean + talk.torsoLean + (picking ? 0.16 : 0) + (eating ? 0.05 : 0);
    const targetHeadAngle = breath.headTilt + talk.headNod + lookY * 0.03;
    const armSwing = walking ? -Math.cos(lydia.walkPhase) : 0;

    let farHandTarget = { x: 20 + breath.armDrift * 12, y: -27, bendDir: -1 };
    if (swinging) {
      farHandTarget = { x: 14, y: -96, bendDir: -1 };
    } else if (sliding) {
      farHandTarget = { x: 30, y: -96, bendDir: -1 };
    } else if (happy && !items.artwork) {
      farHandTarget = { x: 30, y: -96 + Math.sin(t * 9) * 4, bendDir: -1 };
    } else if (walking) {
      farHandTarget = { x: 14 - armSwing * 18, y: -26 - Math.max(0, -armSwing) * 8, bendDir: -1 };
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
    if (swinging) {
      nearHandTarget = { x: -4, y: -96, bendDir: -1 };
    } else if (sliding) {
      nearHandTarget = { x: -34, y: -94, bendDir: 1 };
    } else if (picking) {
      nearHandTarget = { x: 24, y: -14, bendDir: -1 };
    } else if (eating) {
      nearHandTarget = { x: 14, y: -66 + Math.sin(t * 9) * 3.5, bendDir: -1 };
    } else if (items.artwork) {
      nearHandTarget = { x: 22, y: -48 + (happy ? Math.sin(t * 7) * -5 : breath.chestRise * 0.4), bendDir: -1 };
    } else if (happy) {
      nearHandTarget = { x: -26, y: -96 + Math.sin(t * 9) * 4, bendDir: 1 };
    } else if (items.lunch || items.ball || items.paper || items.crayons) {
      nearHandTarget = { x: 11 + armSwing * 4, y: -28 + (walking ? Math.abs(armSwing) * -3 : breath.chestRise * 0.35), bendDir: -1 };
    } else if (speech.talking) {
      nearHandTarget = {
        x: 4 + talk.elbowFlex * 8,
        y: -46 - talk.elbowFlex * 8 - talk.gestureWave * 0.65,
        bendDir: -1
      };
    } else if (walking) {
      nearHandTarget = { x: -12 + armSwing * 20, y: -26 - Math.max(0, armSwing) * 9, bendDir: -1 };
    }

    // 4. Smooth engine-level pose transition (idle <-> talk <-> walk <-> happy <-> pickup)
    const carryProp = Boolean(items.lunch || items.ball || items.paper || items.crayons);
    let poseKey = 'idle';
    let transDur = 0.38;
    if (swinging) {
      poseKey = 'swing';
    } else if (sliding) {
      poseKey = 'slide';
    } else if (picking) {
      poseKey = 'pickup';
      transDur = 0.18;
    } else if (eating) {
      poseKey = 'eat';
      transDur = 0.32;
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
      'lydia',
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
      { t: t, duration: transDur, snap: sliding || swinging }
    );

    const hipY = -64 + pose.pelvisDrop;
    const farFoot = pose.farFoot;
    const nearFoot = pose.nearFoot;
    const farLegIK = Skel.solveTwoBoneIK(6, hipY, farFoot.x, farFoot.y, 27.2, 27.2, 1);
    const nearLegIK = Skel.solveTwoBoneIK(-6, hipY, nearFoot.x, nearFoot.y, 27.2, 27.2, 1);

    ctx.save();
    if (!sliding && !swinging) {
      const shadowScale = happy ? 0.86 : 1;
      P.drawShadowEllipse(ctx, drawX, C.WALK_Y + 6, (walking ? 31 : 28) * shadowScale, 9 * shadowScale, 0.25);
    }

    if (swinging) {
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
    const sweatMain = '#edd8ee';
    const sweatShade = '#d6badb';
    const sweatRib = '#e0c2e5';
    const skirtMain = '#f6c3d1';
    const skirtShade = '#e3a2b5';
    const skinMain = '#ffe2cb';
    const skinFar = '#f2ceb4';

    // Draw Far leg BEHIND, Near leg IN FRONT (cream leggings + pastel rose sneakers)
    drawLeggingsLeg(ctx, 6, hipY, farLegIK, farFoot.footAngle, '#eae0ce', '#dad0bd', '#c86f8e', INK, 7.3, 6.2, 5.5);
    drawLeggingsLeg(ctx, -6, hipY, nearLegIK, nearFoot.footAngle, '#f8f2e4', '#e8dec9', '#e38ca8', INK, 7.3, 6.2, 5.5);

    // Torso Frame (pivots cleanly at pelvis with smoothly transitioned lean)
    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(pose.torsoTilt);

    // Long flowing dark back hair (behind backpack/shoulders, gentle spring sway!)
    const hairLag = motion.hairLag * 0.55 + (walking ? Math.sin(lydia.walkPhase) * 3.0 : 0);
    ctx.fillStyle = hairDeep;
    ctx.strokeStyle = INK;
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

    // Backpack worn behind torso with gentle spring bounce
    if (items.backpack && !sliding && !swinging) {
      ctx.save();
      ctx.translate(-26 + motion.hairLag * 0.25, -48 + breath.chestRise * 0.35);
      ctx.rotate(-0.08 + motion.hairLag * 0.014 + (walking ? Math.sin(lydia.walkPhase * 2) * 0.035 : 0));
      Props.drawBackpack(ctx, 0, 0, 0.55);
      ctx.restore();
    }

    // Arm kinematics in torso-local coords (shoulder around y = -62)
    const shY = -62 + breath.shoulderLift + (walking ? Math.sin(lydia.walkPhase * 2) * 1.2 : 0);

    // Far arm (+14) — BEHIND torso
    const farArmIK = Skel.solveLimbTarget(14, shY, pose.farHand, 18.5, 18.5, -1);
    Rig2D.drawJointedLimb(ctx, 14, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 6.8, 6.0, 5.4, '#dec5e0', '#cbb0cf', INK, 2.0);
    drawRibbedCuff(ctx, farArmIK.endX, farArmIK.endY, farArmIK.ang2, '#cfb1d4', INK);
    drawHand(ctx, farArmIK.endX, farArmIK.endY, 6.1, skinFar, INK);

    // Pastel blush-pink ruffled polka-dot skirt with dynamic sway
    const skirtSw = motion.skirtSway + (walking ? armSwing * 3.5 : 0);
    const flare = walking ? Math.abs(armSwing) * 4 : 0;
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

    ctx.fillStyle = skirtMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    traceSkirtPath();
    ctx.fill();

    ctx.save();
    traceSkirtPath();
    ctx.clip();
    ctx.fillStyle = skirtShade;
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

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    traceSkirtPath();
    ctx.stroke();

    // Pastel lavender-pink crewneck sweatshirt torso
    ctx.save();
    ctx.translate(0, -22);
    ctx.scale(breath.chestScaleX, breath.chestScaleY);
    ctx.translate(0, 22);

    P.fillStrokeRounded(ctx, -24, -74, 48, 56, 15.5, sweatMain, INK, 2.35);

    ctx.save();
    P.roundedRect(ctx, -24, -74, 48, 56, 15.5);
    ctx.clip();
    ctx.fillStyle = sweatShade;
    ctx.fillRect(-26, -74, 15, 58);
    ctx.fillStyle = 'rgba(255, 248, 255, 0.42)';
    ctx.fillRect(10, -72, 13, 44);
    ctx.fillStyle = sweatRib;
    ctx.fillRect(-25, -24, 50, 7);
    ctx.strokeStyle = 'rgba(148, 112, 156, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-24, -24);
    ctx.lineTo(24, -24);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.fillStyle = sweatRib;
    ctx.beginPath();
    ctx.ellipse(2, -74, 12.5, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#faf3fa';
    ctx.strokeStyle = INK;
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

    // Near arm (-14) — IN FRONT OF torso (+ carried props!)
    const nearArmIK = Skel.solveLimbTarget(-14, shY, pose.nearHand, 18.5, 18.5, -1);
    Rig2D.drawJointedLimb(ctx, -14, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 6.8, 6.0, 5.4, sweatMain, sweatShade, INK, 2.0);
    drawRibbedCuff(ctx, nearArmIK.endX, nearArmIK.endY, nearArmIK.ang2, sweatRib, INK);
    drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 6.2, skinMain, INK);

    // Carried props anchored cleanly to the near hand!
    const hx = nearArmIK.endX;
    const hy = nearArmIK.endY;
    if (eating) {
      ctx.save();
      ctx.translate(hx + 6, hy - 4);
      ctx.rotate(-0.22);
      P.fillStrokeRounded(ctx, -10, -8, 22, 16, 4, '#f8e6b8', INK, 1.8);
      ctx.fillStyle = '#e06d53';
      ctx.fillRect(-8, -1, 18, 4);
      ctx.restore();
    } else if (items.artwork) {
      Props.drawSunflowerPainting(ctx, hx + 16, hy - 8, 0.48);
    } else if (items.ball) {
      Props.drawBall(ctx, hx + 10, hy + 2, 15);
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

    // Side-swept dark back hair draping softly behind ear & shoulder
    ctx.fillStyle = hairColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-2, -113, 30.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Natural half-up crown volume (soft gathered curve tucked snugly — NO twin buns)
    const crownLagX = motion.hairLag * 0.22;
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
    ctx.strokeStyle = INK;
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
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(-21, -121.5, 3.8, 2.3, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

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

    // Delicate soft forward hair strand framing far cheek edge
    ctx.fillStyle = hairColor;
    ctx.strokeStyle = INK;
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
    ctx.strokeStyle = INK;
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

    // Soft gentle eyebrows peeking beneath bangs
    ctx.strokeStyle = '#3b2b2f';
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7.2, -107.4);
    ctx.quadraticCurveTo(-2.5, -108.9, 1.8, -107.5);
    ctx.moveTo(10.8, -107.5);
    ctx.quadraticCurveTo(15.2, -108.9, 19.6, -107.3);
    ctx.stroke();

    // Soft low-contrast peach cheek blush
    ctx.fillStyle = 'rgba(236, 172, 154, 0.27)';
    ctx.beginPath();
    ctx.ellipse(-7.0, -93.8, 4.1, 2.4, 0, 0, Math.PI * 2);
    ctx.ellipse(18.6, -93.8, 4.0, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm slightly almond-soft smiling dark eyes (with subtle cursor look tracking)
    ctx.fillStyle = '#241b20';
    ctx.strokeStyle = '#241b20';
    if (blink || happy || eating) {
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-2.5, -101.2, 4.3, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(14.8, -101.2, 4.3, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(-2.5 + lookX, -102.0 + lookY, 3.7, 2.6, -0.05, 0, Math.PI * 2);
      ctx.ellipse(14.8 + lookX, -102.0 + lookY, 3.7, 2.6, 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-1.4 + lookX, -102.9 + lookY, 1.1, 0, Math.PI * 2);
      ctx.arc(15.9 + lookX, -102.9 + lookY, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tiny sweet button nose hint
    ctx.strokeStyle = '#d39a82';
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(7.6, -98.0, 2.0, 0.25, Math.PI - 0.35);
    ctx.stroke();

    // Smaller, gentler lip-synced mouth (or chewing rhythm while eating!)
    const mouthOpen = eating
      ? Math.max(0, Math.sin(t * 11) * 0.45)
      : speech.mouthOpen;
    drawLydiaGentleMouth(ctx, 6.8, -90.6, happy || eating ? 'happy' : 'smile', mouthOpen, '#b86b64');

    ctx.restore(); // head
    ctx.restore(); // torso
    ctx.restore(); // root
  }

  function drawMom(ctx, x, y, faceDir, pose, t, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const o = opts || {};
    const speech = o.speech || { talking: false, mouthOpen: 0, energy: 0, phase: 0 };
    const breath = Skel.getBreathing(t, 1.1);
    const talk = Skel.getTalkingMotion(speech, t, 1.5);
    const blink = (t % 4.1) > 3.96;

    const shY = -190 + breath.shoulderLift * 0.6;
    let farHandTarget = { x: 26 + breath.armDrift * 14, y: -136, bendDir: -1 };
    if (pose === 'remind') {
      farHandTarget = { x: 58, y: -158 + Math.sin(t * 4) * 5, bendDir: -1 };
    } else if (pose === 'happy' || pose === 'wave') {
      farHandTarget = { x: 56 + Math.sin(t * 6) * 8, y: -236, bendDir: -1 };
    } else if (speech.talking) {
      farHandTarget = { x: 48, y: -162 - talk.elbowFlex * 12 + talk.gestureWave * 0.8, bendDir: -1 };
    }

    let nearHandTarget = { x: -24 - breath.armDrift * 10, y: -136, bendDir: -1 };
    if (pose === 'happy') {
      nearHandTarget = { x: -34, y: -144, bendDir: -1 };
    } else if (speech.talking) {
      nearHandTarget = { x: 2 + talk.elbowFlex * 8, y: -156 - talk.gestureWave * 0.55, bendDir: -1 };
    }

    const poseKey = (pose || 'idle') + (speech.talking ? '_talk' : '');
    const resolved = Skel.resolvePose(
      o.state,
      o.charId || 'mom',
      poseKey,
      {
        upperOffsetY: breath.chestRise + talk.torsoBounce * 0.65,
        torsoTilt: talk.torsoLean * 0.8,
        headAngle: breath.headTilt + talk.headNod,
        farHand: farHandTarget,
        nearHand: nearHandTarget
      },
      { t: t, duration: speech.talking ? 0.34 : 0.4 }
    );

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 38, 10, 0.24);
    ctx.translate(x, y);
    ctx.scale(faceDir >= 0 ? 1 : -1, 1);

    // Colors inspired by real-life Mom photo + cozy Lululemon athleisure set
    const hairMain = '#684433';
    const hairDeep = '#4f3326';
    const hairLight = '#895e47';
    const setMain = '#7f9888';
    const setFar = '#6d8576';
    const setShade = '#667d6f';
    const setRib = '#728b7b';
    const bagBlack = '#35333a';
    const bagStrap = '#2a282e';
    const frameOlive = '#878362';
    const skinNear = '#fde0c8';
    const skinFar = '#f0cfb5';

    // Planted legs: matching relaxed athleisure trousers + sporty sneakers (far leg +2 first, near leg -18 second)
    // Far leg & sneaker
    P.fillStrokeRounded(ctx, 2, -108, 17, 94, 7.5, setFar, INK, 2.2);
    P.fillStrokeRounded(ctx, 2, -20, 17, 7, 3, '#617769', INK, 1.5);
    P.fillStrokeRounded(ctx, -1, -14, 27, 14, 6.5, '#e6e2da', INK, 2.0);
    ctx.fillStyle = '#9c9489';
    ctx.fillRect(0, -4, 25, 4);
    ctx.fillStyle = setFar;
    ctx.fillRect(1, -12, 7, 6);
    // Near leg & sneaker
    P.fillStrokeRounded(ctx, -18, -108, 17, 94, 7.5, setMain, INK, 2.2);
    P.fillStrokeRounded(ctx, -18, -20, 17, 7, 3, setRib, INK, 1.5);
    P.fillStrokeRounded(ctx, -21, -14, 27, 14, 6.5, '#f6f3ec', INK, 2.0);
    ctx.fillStyle = '#b0a79b';
    ctx.fillRect(-20, -4, 25, 4);
    ctx.fillStyle = setMain;
    ctx.fillRect(-19, -12, 7, 6);
    // Crisp sneaker lace accents
    ctx.strokeStyle = '#c9c2b8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-6, -12); ctx.lineTo(0, -9);
    ctx.moveTo(-2, -12); ctx.lineTo(3, -9);
    ctx.stroke();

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
    Rig2D.drawJointedLimb(ctx, 18, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 8.2, 7.2, 6.4, setFar, setShade, INK, 2.1);
    drawHand(ctx, farArmIK.endX, farArmIK.endY, 8.0, skinFar, INK);
    if (pose === 'remind') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(farArmIK.endX + 3, farArmIK.endY - 4);
      ctx.lineTo(farArmIK.endX + 10, farArmIK.endY - 12);
      ctx.stroke();
    }

    // Torso: comfortable zipped hoodie + Lululemon Everywhere Belt Bag crossbody
    ctx.save();
    ctx.translate(0, -104);
    ctx.scale(breath.chestScaleX, breath.chestScaleY);
    ctx.translate(0, 104);

    // Draped relaxed hood behind shoulders/collar
    ctx.fillStyle = setShade;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(-6, -206, 26, 12, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Main relaxed zipped hoodie body
    P.fillStrokeRounded(ctx, -29, -208, 58, 108, 18, setMain, INK, 2.4);

    ctx.save();
    P.roundedRect(ctx, -29, -208, 58, 108, 18);
    ctx.clip();
    // Subtle cel-shade back edge & soft front sheen
    ctx.fillStyle = setShade;
    ctx.fillRect(-31, -208, 16, 110);
    ctx.fillStyle = 'rgba(232, 244, 236, 0.22)';
    ctx.fillRect(13, -204, 15, 76);
    // Ribbed bottom hem cuff
    ctx.fillStyle = setRib;
    ctx.fillRect(-30, -111, 60, 12);
    ctx.strokeStyle = 'rgba(58, 76, 65, 0.28)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-29, -111);
    ctx.lineTo(29, -111);
    ctx.stroke();
    // Subtle kangaroo pocket curve along lower front
    ctx.strokeStyle = 'rgba(58, 76, 65, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-19, -142);
    ctx.quadraticCurveTo(-17, -124, -4, -122);
    ctx.moveTo(20, -142);
    ctx.quadraticCurveTo(18, -124, 9, -122);
    ctx.stroke();
    ctx.restore();

    // Cream inner tee peek at open collar V + full-length metallic silver zipper
    ctx.fillStyle = '#fbf5e8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-5, -208);
    ctx.lineTo(13, -208);
    ctx.lineTo(5, -191);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Silver zipper line + cute pull tab
    ctx.strokeStyle = '#d7dad8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(5, -191);
    ctx.lineTo(5, -101);
    ctx.stroke();
    ctx.strokeStyle = '#7b807d';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(5, -191);
    ctx.lineTo(5, -101);
    ctx.stroke();
    P.fillStrokeRounded(ctx, 2.5, -187, 5, 9, 2, '#e8ebea', '#565c58', 1.1);

    // Hoodie drawstrings
    ctx.strokeStyle = '#edf2ee';
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-1, -199); ctx.lineTo(-2, -175);
    ctx.moveTo(10, -199); ctx.lineTo(11, -176);
    ctx.stroke();

    // Signature Lululemon Everywhere Belt Bag worn crossbody (clipped neatly to hoodie silhouette!)
    ctx.save();
    P.roundedRect(ctx, -29, -208, 58, 108, 18);
    ctx.clip();
    ctx.strokeStyle = bagStrap;
    ctx.lineWidth = 8.4;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(-22, -206);
    ctx.lineTo(31, -138);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-20, -207);
    ctx.lineTo(32, -140);
    ctx.stroke();
    ctx.restore();

    // Sleek rectangular nylon pouch aligned naturally along the strap across her chest
    ctx.save();
    ctx.translate(4, -172);
    ctx.rotate(0.72);
    P.fillStrokeRounded(ctx, -18.5, -10.5, 37, 21, 7.5, bagBlack, INK, 1.9);
    // Subtle nylon sheen & silver zipper line
    ctx.fillStyle = '#4a4850';
    ctx.beginPath();
    ctx.ellipse(0, -5, 13, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c8ccce';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-13.5, -0.8);
    ctx.lineTo(13.5, -0.8);
    ctx.stroke();
    // Tiny zipper pull + iconic subtle curved silver emblem badge on corner
    ctx.fillStyle = '#e6e8ea';
    ctx.fillRect(7.5, -3.2, 4.5, 4.8);
    ctx.strokeStyle = '#f0f2f4';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.arc(-9.5, 4.8, 2.6, Math.PI * 0.85, Math.PI * 0.15, false);
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // Near/viewer-side arm (-18) with 2-bone IK — IN FRONT OF torso
    const nearArmIK = Skel.solveLimbTarget(-18, shY, resolved.nearHand, 28, 27, -1);
    Rig2D.drawJointedLimb(ctx, -18, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 8.2, 7.2, 6.4, setMain, setShade, INK, 2.1);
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

    // Subtle delicate eyebrows above glasses
    ctx.strokeStyle = '#5a3f32';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8.5, -257.5);
    ctx.quadraticCurveTo(-2.5, -259.6, 3.0, -257.8);
    ctx.moveTo(11.0, -257.8);
    ctx.quadraticCurveTo(16.8, -259.6, 22.0, -257.2);
    ctx.stroke();

    // Soft low-contrast peach blush on both cheeks
    ctx.fillStyle = 'rgba(235, 168, 150, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-5.0, -238.2, 4.4, 2.5, 0, 0, Math.PI * 2);
    ctx.ellipse(20.0, -238.2, 4.4, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm smiling eyes behind glasses
    ctx.fillStyle = '#2a201f';
    ctx.strokeStyle = '#2a201f';
    if (blink || pose === 'happy') {
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-1.8, -247.5, 4.1, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(16.2, -247.5, 4.1, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(-1.8, -247.8, 2.9, 2.3, 0, 0, Math.PI * 2);
      ctx.ellipse(16.2, -247.8, 2.9, 2.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-0.9, -248.6, 0.95, 0, Math.PI * 2);
      ctx.arc(17.1, -248.6, 0.95, 0, Math.PI * 2);
      ctx.fill();
    }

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

    Rig2D.drawExpressiveMouth(ctx, 8.0, -236.0, pose === 'remind' ? 'remind' : pose === 'happy' ? 'happy' : 'smile', speech.mouthOpen, '#b86258');
    ctx.restore(); // head
    ctx.restore(); // upper body
    ctx.restore(); // root
  }

  function drawTeacherMeng(ctx, x, y, faceDir, pose, t, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const o = opts || {};
    const walking = Boolean(o.walking);
    const walkPhase = o.walkPhase || 0;
    const speech = o.speech || { talking: false, mouthOpen: 0, energy: 0, phase: 0 };
    const breath = Skel.getBreathing(t, 2.3);
    const talk = Skel.getTalkingMotion(speech, t, 2.1);
    const blink = (t % 4.4) > 4.26;

    const targetPelvisDrop = walking ? 2.5 - Math.abs(Math.cos(walkPhase)) * 5 : 0;
    const targetFarFoot = walking
      ? Skel.computeWalkFootTarget(walkPhase, 22, 13, -10)
      : { x: 6, y: -10, footAngle: 0 };
    const targetNearFoot = walking
      ? Skel.computeWalkFootTarget(walkPhase + Math.PI, 22, 13, -10)
      : { x: -6, y: -10, footAngle: 0 };

    const armSwing = walking ? -Math.cos(walkPhase) : 0;
    const shY = -188 + breath.shoulderLift * 0.6;
    let farHandTarget = { x: 28 + breath.armDrift * 14, y: -136, bendDir: -1 };
    if (walking) {
      farHandTarget = { x: 20 - armSwing * 20, y: -134, bendDir: -1 };
    } else if (pose === 'wave' || pose === 'happy') {
      farHandTarget = { x: 60 + Math.sin(t * 6) * 8, y: -232, bendDir: -1 };
    } else if (speech.talking) {
      farHandTarget = { x: 52, y: -164 - talk.elbowFlex * 12 + talk.gestureWave * 0.8, bendDir: -1 };
    }

    let nearHandTarget = { x: -24 - breath.armDrift * 10, y: -136, bendDir: -1 };
    if (walking) {
      nearHandTarget = { x: -20 + armSwing * 20, y: -134, bendDir: -1 };
    } else if (speech.talking) {
      nearHandTarget = { x: 4 + talk.elbowFlex * 8, y: -158 - talk.gestureWave * 0.55, bendDir: -1 };
    }

    const poseKey = (walking ? 'walk' : (pose || 'idle')) + (speech.talking ? '_talk' : '');
    const resolved = Skel.resolvePose(
      o.state,
      o.charId || 'teacher',
      poseKey,
      {
        pelvisDrop: targetPelvisDrop,
        upperOffsetY: breath.chestRise + talk.torsoBounce * 0.65 + targetPelvisDrop,
        torsoTilt: talk.torsoLean * 0.8 + (walking ? 0.04 : 0),
        headAngle: breath.headTilt + talk.headNod,
        farFoot: targetFarFoot,
        nearFoot: targetNearFoot,
        farHand: farHandTarget,
        nearHand: nearHandTarget
      },
      { t: t, duration: walking ? 0.22 : speech.talking ? 0.34 : 0.4 }
    );

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 36, 10, 0.24);
    ctx.translate(x, y);
    ctx.scale(faceDir >= 0 ? 1 : -1, 1);

    // Legs: straight relaxed stance when standing still; real 2-bone IK stride when walking!
    const hipY = -104 + resolved.pelvisDrop;
    const farLegIK = Skel.solveTwoBoneIK(6, hipY, resolved.farFoot.x, resolved.farFoot.y, 47.2, 47.2, 1);
    const nearLegIK = Skel.solveTwoBoneIK(-6, hipY, resolved.nearFoot.x, resolved.nearFoot.y, 47.2, 47.2, 1);

    Rig2D.drawJointedLimb(ctx, 6, hipY, farLegIK.midX, farLegIK.midY, farLegIK.endX, farLegIK.endY, 7.6, 6.8, 6.2, '#eac9b0', '#dbb598', INK, 2.1);
    P.fillStrokeRounded(ctx, farLegIK.endX - 9, farLegIK.endY - 2, 24, 14, 7, '#4f6285', INK, 2.1);
    Rig2D.drawJointedLimb(ctx, -6, hipY, nearLegIK.midX, nearLegIK.midY, nearLegIK.endX, nearLegIK.endY, 7.6, 6.8, 6.2, '#f5d7c1', '#e6c3a8', INK, 2.1);
    P.fillStrokeRounded(ctx, nearLegIK.endX - 9, nearLegIK.endY - 2, 24, 14, 7, '#5a6e94', INK, 2.1);

    // Upper body with breathing, walk bob & talking tilt
    ctx.save();
    ctx.translate(0, -104 + resolved.upperOffsetY);
    ctx.rotate(resolved.torsoTilt);
    ctx.translate(0, 104);

    // Far/leading arm (+22) with 2-bone IK — BEHIND torso
    const farArmIK = Skel.solveLimbTarget(22, shY, resolved.farHand, 28, 27, -1);
    Rig2D.drawJointedLimb(ctx, 22, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 7.6, 6.8, 6.0, '#efe3cb', '#ded1b8', INK, 2.1);
    drawHand(ctx, farArmIK.endX, farArmIK.endY, 8.2, '#f3d2b6', INK);

    // Dusty-blue dress + warm cream cardigan with breathing scale
    ctx.save();
    ctx.translate(0, -104);
    ctx.scale(breath.chestScaleX, breath.chestScaleY);
    ctx.translate(0, 104);
    ctx.fillStyle = '#5a789c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-25, -206);
    ctx.lineTo(25, -206);
    ctx.lineTo(36, -68);
    ctx.lineTo(-36, -68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    P.fillStrokeRounded(ctx, -29, -206, 20, 108, 10, '#fbf1dc', INK, 2.2);
    P.fillStrokeRounded(ctx, 9, -206, 20, 108, 10, '#fbf1dc', INK, 2.2);

    // Lanyard & teacher ID badge
    ctx.strokeStyle = '#e06d53';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-8, -206);
    ctx.lineTo(0, -162);
    ctx.lineTo(8, -206);
    ctx.stroke();
    P.fillStrokeRounded(ctx, -9, -164, 18, 22, 3, '#fffdf8', INK, 1.5);
    ctx.fillStyle = '#f2b84b';
    ctx.fillRect(-5, -158, 10, 6);
    ctx.restore();

    // Near/viewer-side arm (-22) with 2-bone IK — IN FRONT OF torso
    const nearArmIK = Skel.solveLimbTarget(-22, shY, resolved.nearHand, 28, 27, -1);
    Rig2D.drawJointedLimb(ctx, -22, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 7.6, 6.8, 6.0, '#fbf1dc', '#e8dcc2', INK, 2.1);
    drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 8.2, '#fde0c8', INK);

    // Head with breathing delay & conversational nod
    ctx.save();
    ctx.translate(0, -214 + breath.headBob);
    ctx.rotate(resolved.headAngle);
    ctx.translate(0, 214);

    P.fillStrokeRounded(ctx, -7, -224, 14, 18, 5, '#fde0c8', INK, 1.9);

    ctx.fillStyle = '#33252a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(-20, -271, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-1, -254, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fde0c8';
    ctx.beginPath();
    ctx.arc(4, -246, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Seamless unified top hair cap + bangs
    ctx.fillStyle = '#33252a';
    ctx.beginPath();
    ctx.arc(-1, -254, 27.2, Math.PI - 0.16, -0.06, false);
    ctx.quadraticCurveTo(10, -249, -8, -253);
    ctx.quadraticCurveTo(-18, -248, -26, -248);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(232, 136, 128, 0.34)';
    ctx.beginPath();
    ctx.ellipse(-5.0, -237, 4.8, 2.9, 0, 0, Math.PI * 2);
    ctx.ellipse(20.5, -237, 4.8, 2.9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Round glasses
    ctx.strokeStyle = '#6c523e';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(-1, -247, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(16.5, -247, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(7, -247);
    ctx.lineTo(8.5, -247);
    ctx.stroke();

    ctx.fillStyle = INK;
    if (blink || pose === 'happy') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-1, -247, 3.8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(16.5, -247, 3.8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-1, -247, 2.7, 0, Math.PI * 2);
      ctx.arc(16.5, -247, 2.7, 0, Math.PI * 2);
      ctx.fill();
    }

    Rig2D.drawExpressiveMouth(ctx, 8, -235, pose === 'happy' ? 'happy' : 'smile', speech.mouthOpen, '#b95a50');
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
    const speech = o.speech || { talking: false, mouthOpen: 0, energy: 0, phase: 0 };
    const breath = Skel.getBreathing(t, 3.1);
    const talk = Skel.getTalkingMotion(speech, t, 3.0);
    const blink = (t % 4.6) > 4.46;

    const shY = -188 + breath.shoulderLift * 0.6;
    const farHandTarget = speech.talking
      ? { x: 54, y: -168 - talk.elbowFlex * 12 + talk.gestureWave * 0.8, bendDir: -1 }
      : { x: 60 + Math.sin(t * 5.2) * 7, y: -230, bendDir: -1 };
    const nearHandTarget = speech.talking
      ? { x: 4 + talk.elbowFlex * 8, y: -158 - talk.gestureWave * 0.55, bendDir: -1 }
      : { x: -24 - breath.armDrift * 10, y: -136, bendDir: -1 };

    const resolved = Skel.resolvePose(
      o.state,
      o.charId || 'sonali',
      speech.talking ? 'talk' : 'wave',
      {
        upperOffsetY: breath.chestRise + talk.torsoBounce * 0.65,
        torsoTilt: talk.torsoLean * 0.8,
        headAngle: breath.headTilt + talk.headNod,
        farHand: farHandTarget,
        nearHand: nearHandTarget
      },
      { t: t, duration: speech.talking ? 0.36 : 0.42 }
    );

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 36, 10, 0.24);
    ctx.translate(x, y);
    ctx.scale(faceDir >= 0 ? 1 : -1, 1);

    // Planted legs (far leg +2 first, near leg -17 second)
    P.fillStrokeRounded(ctx, 2, -104, 15, 92, 7, '#b97e55', INK, 2.1);
    P.fillStrokeRounded(ctx, 0, -14, 24, 14, 7, '#5c344e', INK, 2.1);
    P.fillStrokeRounded(ctx, -17, -104, 15, 92, 7, '#c6895f', INK, 2.1);
    P.fillStrokeRounded(ctx, -18, -14, 24, 14, 7, '#6b3e5b', INK, 2.1);

    ctx.save();
    ctx.translate(0, -104 + resolved.upperOffsetY);
    ctx.rotate(resolved.torsoTilt);
    ctx.translate(0, 104);

    // Long wavy dark hair flowing behind shoulders
    ctx.fillStyle = '#241a1d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.ellipse(-12, -220, 22, 42, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Far/leading waving arm (+22) with 2-bone IK — BEHIND torso
    const farArmIK = Skel.solveLimbTarget(22, shY, resolved.farHand, 28, 27, -1);
    Rig2D.drawJointedLimb(ctx, 22, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 7.6, 6.8, 6.0, '#8a4f73', '#754161', INK, 2.1);
    drawHand(ctx, farArmIK.endX, farArmIK.endY, 8.2, '#b97e55', INK);

    // Warm plum tunic + golden draped scarf
    ctx.save();
    ctx.translate(0, -104);
    ctx.scale(breath.chestScaleX, breath.chestScaleY);
    ctx.translate(0, 104);
    ctx.fillStyle = '#9b5b82';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(-26, -206);
    ctx.lineTo(26, -206);
    ctx.lineTo(36, -68);
    ctx.lineTo(-36, -68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    P.fillStrokeRounded(ctx, -20, -210, 40, 19, 9, '#f2b84b', INK, 2);
    P.fillStrokeRounded(ctx, 4, -196, 14, 48, 6, '#f2b84b', INK, 1.9);

    ctx.strokeStyle = '#fbf5e8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-8, -200);
    ctx.lineTo(-2, -162);
    ctx.lineTo(6, -200);
    ctx.stroke();
    P.fillStrokeRounded(ctx, -11, -164, 18, 22, 3, '#fffdf8', INK, 1.5);
    ctx.restore();

    // Near/viewer-side arm (-22) with 2-bone IK — IN FRONT OF torso
    const nearArmIK = Skel.solveLimbTarget(-22, shY, resolved.nearHand, 28, 27, -1);
    Rig2D.drawJointedLimb(ctx, -22, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 7.6, 6.8, 6.0, '#9b5b82', '#844b6d', INK, 2.1);
    drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 8.2, '#c6895f', INK);

    // Head with breathing delay & conversational nod
    ctx.save();
    ctx.translate(0, -214 + breath.headBob);
    ctx.rotate(resolved.headAngle);
    ctx.translate(0, 214);

    P.fillStrokeRounded(ctx, -7, -224, 14, 18, 5, '#c6895f', INK, 1.9);

    ctx.fillStyle = '#241a1d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(-1, -254, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#c6895f';
    ctx.beginPath();
    ctx.arc(4, -246, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Seamless unified top hair cap + sweeping dark bangs
    ctx.fillStyle = '#241a1d';
    ctx.beginPath();
    ctx.arc(-1, -254, 27.2, Math.PI - 0.18, -0.06, false);
    ctx.quadraticCurveTo(10, -251, -7, -253);
    ctx.quadraticCurveTo(-16, -240, -23, -226);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#c94c4c';
    ctx.beginPath();
    ctx.arc(8, -257, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(218, 108, 102, 0.34)';
    ctx.beginPath();
    ctx.ellipse(-5.0, -237.5, 4.8, 2.9, 0, 0, Math.PI * 2);
    ctx.ellipse(20.5, -237.5, 4.8, 2.9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = INK;
    if (blink) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-1, -247, 4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(16.5, -247, 4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-1, -247, 2.8, 0, Math.PI * 2);
      ctx.arc(16.5, -247, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    Rig2D.drawExpressiveMouth(ctx, 8, -235, 'smile', speech.mouthOpen, '#6c2d35');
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
    const holdingBlock = o.holdingProp !== false;
    const speech = o.speech || { talking: false, mouthOpen: 0, energy: 0, phase: 0 };
    const breath = Skel.getBreathing(t, 4.0);
    const talk = Skel.getTalkingMotion(speech, t, 3.8);
    const blink = (t % 3.8) > 3.66;

    const shY = -114 + breath.shoulderLift * 0.6;
    const leftHandTarget = holdingBlock
      ? (speech.talking
          ? { x: -46 + Math.sin(speech.phase * 6.5) * 6, y: -136 - talk.elbowFlex * 8, bendDir: 1 }
          : { x: -46 + Math.sin(t * 5.2) * 6, y: -146, bendDir: 1 })
      : (speech.talking
          ? { x: -44 + Math.sin(speech.phase * 6.5) * 6, y: -136 - talk.elbowFlex * 8, bendDir: 1 }
          : { x: -36 + Math.sin(t * 4.2) * 5, y: -134, bendDir: 1 });

    // Natural block-cradling arm: elbow bends outward (+1), hand cradles underside in front of right waist/chest
    const rightHandTarget = holdingBlock
      ? {
          x: 13,
          y: -89 + breath.armDrift * 8 + (speech.talking ? -talk.elbowFlex * 5 : 0),
          bendDir: 1
        }
      : (speech.talking
          ? { x: 34 + talk.elbowFlex * 5, y: -96 - talk.gestureWave * 0.55, bendDir: -1 }
          : { x: 27 + breath.armDrift * 10, y: -80, bendDir: -1 });

    const poseKey = (holdingBlock ? 'block_' : 'free_') + (speech.talking ? 'talk' : 'idle');
    const resolved = Skel.resolvePose(
      o.state,
      o.charId || 'sherry',
      poseKey,
      {
        upperOffsetY: breath.chestRise * 0.78 + talk.torsoBounce * 0.65,
        torsoTilt: talk.torsoLean * 0.8,
        headAngle: breath.headTilt + talk.headNod,
        leftHand: leftHandTarget,
        rightHand: rightHandTarget
      },
      { t: t, duration: speech.talking ? 0.34 : 0.4 }
    );

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 28, 9, 0.22);
    ctx.translate(x, y);

    // Planted legs & shoes
    P.fillStrokeRounded(ctx, -14, -58, 12, 46, 5, '#ffe0c7', INK, 2.1);
    P.fillStrokeRounded(ctx, 2, -58, 12, 46, 5, '#ffe0c7', INK, 2.1);
    P.fillStrokeRounded(ctx, -16, -14, 20, 14, 6, '#3d8c84', INK, 2);
    P.fillStrokeRounded(ctx, 2, -14, 20, 14, 6, '#3d8c84', INK, 2);

    ctx.save();
    ctx.translate(0, -58 + resolved.upperOffsetY);
    ctx.rotate(resolved.torsoTilt);
    ctx.translate(0, 58);

    // Cream pleated skirt + mint-teal sweater with breathing scale
    ctx.save();
    ctx.translate(0, -58);
    ctx.scale(breath.chestScaleX, breath.chestScaleY);
    ctx.translate(0, 58);
    ctx.fillStyle = '#fbf5e8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-20, -82);
    ctx.lineTo(20, -82);
    ctx.lineTo(28, -50);
    ctx.lineTo(-28, -50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    P.fillStrokeRounded(ctx, -22, -128, 44, 52, 14, '#5fb3a9', INK, 2.4);
    P.drawFourPointStar(ctx, 0, -104, 6, '#fff4bf');
    ctx.restore();

    // Left waving arm (-20) with 2-bone IK
    const leftArmIK = Skel.solveLimbTarget(-20, shY, resolved.leftHand, 19, 18, 1);
    Rig2D.drawJointedLimb(ctx, -20, shY, leftArmIK.midX, leftArmIK.midY, leftArmIK.endX, leftArmIK.endY, 6.0, 5.2, 4.7, '#5fb3a9', '#4d9b92', INK, 2.0);
    drawHand(ctx, leftArmIK.endX, leftArmIK.endY, 6.2, '#ffe0c7', INK);

    // Right arm (+20): cradles wooden block in classroom, completely free on playground!
    const rightArmIK = Skel.solveLimbTarget(20, shY, resolved.rightHand, holdingBlock ? 18 : 19, holdingBlock ? 17 : 18, holdingBlock ? 1 : -1);
    Rig2D.drawJointedLimb(ctx, 20, shY, rightArmIK.midX, rightArmIK.midY, rightArmIK.endX, rightArmIK.endY, 6.0, 5.2, 4.7, '#5fb3a9', '#4d9b92', INK, 2.0);
    if (holdingBlock) {
      // Wooden toy block nestled cleanly on top of Sherry's cupped palm
      ctx.save();
      ctx.translate(rightArmIK.endX - 1, rightArmIK.endY - 9);
      ctx.rotate(-0.07);
      P.fillStrokeRounded(ctx, -8.5, -8.5, 17, 17, 3, '#f2b84b', INK, 1.8);
      ctx.fillStyle = '#f8d57e';
      ctx.fillRect(-6, -6, 12, 4);
      ctx.fillStyle = '#e06d53';
      ctx.fillRect(-3, -1, 6, 6);
      ctx.restore();
      // Supporting peach hand visible cradling lower edge of block
      drawHand(ctx, rightArmIK.endX, rightArmIK.endY, 5.8, '#ffe0c7', INK);
    } else {
      drawHand(ctx, rightArmIK.endX, rightArmIK.endY, 6.0, '#ffe0c7', INK);
    }

    // Head with breathing delay & talking nod
    ctx.save();
    ctx.translate(0, -134 + breath.headBob);
    ctx.rotate(resolved.headAngle);
    ctx.translate(0, 134);

    P.fillStrokeRounded(ctx, -6, -138, 12, 12, 4, '#ffe0c7', INK, 1.8);

    ctx.fillStyle = '#332429';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-25, -184, 11.5, 0, Math.PI * 2);
    ctx.arc(25, -184, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f49bb4';
    ctx.beginPath();
    ctx.arc(-18, -177, 4.4, 0, Math.PI * 2);
    ctx.arc(18, -177, 4.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#332429';
    ctx.beginPath();
    ctx.arc(0, -166, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(0, -157, 23.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Seamless unified top hair cap + bangs
    ctx.fillStyle = '#332429';
    ctx.beginPath();
    ctx.arc(0, -166, 26.2, Math.PI - 0.14, 0.14, false);
    ctx.quadraticCurveTo(11, -159, 0, -164);
    ctx.quadraticCurveTo(-12, -159, -26, -162);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(235, 134, 124, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-11, -149, 4.8, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(11, -149, 4.8, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    if (blink) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-8, -156, 3.8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(8, -156, 3.8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-8, -156, 3.1, 0, Math.PI * 2);
      ctx.arc(8, -156, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-7, -157.2, 1.1, 0, Math.PI * 2);
      ctx.arc(9, -157.2, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    Rig2D.drawExpressiveMouth(ctx, 0, -148, 'smile', speech.mouthOpen, '#c45e53');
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
    const holdingBook = o.holdingProp !== false;
    const speech = o.speech || { talking: false, mouthOpen: 0, energy: 0, phase: 0 };
    const breath = Skel.getBreathing(t, 5.2);
    const talk = Skel.getTalkingMotion(speech, t, 4.9);
    const blink = (t % 4.1) > 3.96;

    const bookLiftTarget = breath.armDrift * 10 + (speech.talking ? -talk.elbowFlex * 5 : 0);
    const shY = -112 + breath.shoulderLift * 0.6;
    const leftHandTarget = holdingBook
      ? { x: -19, y: -84 + bookLiftTarget, bendDir: 1 }
      : (speech.talking
          ? { x: -34 - talk.elbowFlex * 5, y: -96 - talk.gestureWave * 0.55, bendDir: 1 }
          : { x: -27 - breath.armDrift * 10, y: -80, bendDir: 1 });
    const rightHandTarget = holdingBook
      ? { x: 19, y: -84 + bookLiftTarget, bendDir: -1 }
      : (speech.talking
          ? { x: 34 + talk.elbowFlex * 5, y: -96 + talk.gestureWave * 0.55, bendDir: -1 }
          : { x: 27 + breath.armDrift * 10, y: -80, bendDir: -1 });

    const poseKey = (holdingBook ? 'book_' : 'free_') + (speech.talking ? 'talk' : 'idle');
    const resolved = Skel.resolvePose(
      o.state,
      o.charId || 'joyce',
      poseKey,
      {
        upperOffsetY: breath.chestRise * 0.78 + talk.torsoBounce * 0.65,
        torsoTilt: talk.torsoLean * 0.75,
        headAngle: breath.headTilt + talk.headNod,
        bookLift: bookLiftTarget,
        leftHand: leftHandTarget,
        rightHand: rightHandTarget
      },
      { t: t, duration: speech.talking ? 0.34 : 0.4 }
    );

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 28, 9, 0.22);
    ctx.translate(x, y);

    // Planted legs & shoes
    P.fillStrokeRounded(ctx, -14, -58, 12, 46, 5, '#ffe0c7', INK, 2.1);
    P.fillStrokeRounded(ctx, 2, -58, 12, 46, 5, '#ffe0c7', INK, 2.1);
    P.fillStrokeRounded(ctx, -16, -14, 20, 14, 6, '#7b66a8', INK, 2);
    P.fillStrokeRounded(ctx, 2, -14, 20, 14, 6, '#7b66a8', INK, 2);

    ctx.save();
    ctx.translate(0, -58 + resolved.upperOffsetY);
    ctx.rotate(resolved.torsoTilt);
    ctx.translate(0, 58);

    // Lavender sweater dress with breathing expansion
    ctx.save();
    ctx.translate(0, -58);
    ctx.scale(breath.chestScaleX, breath.chestScaleY);
    ctx.translate(0, 58);
    ctx.fillStyle = '#9e8ac7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-22, -128);
    ctx.lineTo(22, -128);
    ctx.lineTo(30, -50);
    ctx.lineTo(-30, -50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    P.fillStrokeRounded(ctx, -10, -126, 20, 10, 4, '#fffdf8', INK, 1.5);
    ctx.restore();

    // Bent 2-bone IK arms: hold picture book in classroom, completely free on playground!
    const bookLift = resolved.bookLift;
    const armL1 = holdingBook ? 17 : 18;
    const armL2 = holdingBook ? 16 : 17;
    const leftArmIK = Skel.solveLimbTarget(-22, shY, resolved.leftHand, armL1, armL2, 1);
    const rightArmIK = Skel.solveLimbTarget(22, shY, resolved.rightHand, armL1, armL2, -1);
    Rig2D.drawJointedLimb(ctx, -22, shY, leftArmIK.midX, leftArmIK.midY, leftArmIK.endX, leftArmIK.endY, 5.8, 5.0, 4.6, '#9e8ac7', '#8672b0', INK, 2.0);
    Rig2D.drawJointedLimb(ctx, 22, shY, rightArmIK.midX, rightArmIK.midY, rightArmIK.endX, rightArmIK.endY, 5.8, 5.0, 4.6, '#9e8ac7', '#8672b0', INK, 2.0);
    if (holdingBook) {
      P.fillStrokeRounded(ctx, -22, -96 + bookLift, 44, 24, 3, '#fffdf8', INK, 2);
      ctx.strokeStyle = '#7b66a8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -96 + bookLift);
      ctx.lineTo(0, -72 + bookLift);
      ctx.stroke();
      drawHand(ctx, leftArmIK.endX, leftArmIK.endY, 5.2, '#ffe0c7', INK);
      drawHand(ctx, rightArmIK.endX, rightArmIK.endY, 5.2, '#ffe0c7', INK);
    } else {
      drawHand(ctx, leftArmIK.endX, leftArmIK.endY, 5.8, '#ffe0c7', INK);
      drawHand(ctx, rightArmIK.endX, rightArmIK.endY, 5.8, '#ffe0c7', INK);
    }

    // Head with breathing delay & conversational nod
    ctx.save();
    ctx.translate(0, -134 + breath.headBob);
    ctx.rotate(resolved.headAngle);
    ctx.translate(0, 134);

    P.fillStrokeRounded(ctx, -6, -138, 12, 12, 4, '#ffe0c7', INK, 1.8);

    // Side braids hanging cleanly outside cheeks
    P.fillStrokeRounded(ctx, -30, -158, 11, 40, 5.5, '#3b292e', INK, 2);
    P.fillStrokeRounded(ctx, 19, -158, 11, 40, 5.5, '#3b292e', INK, 2);

    ctx.fillStyle = '#3b292e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -166, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(0, -157, 23.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Seamless unified top hair cap + bangs + golden hairband
    ctx.fillStyle = '#3b292e';
    ctx.beginPath();
    ctx.arc(0, -166, 26.2, Math.PI - 0.14, 0.14, false);
    ctx.quadraticCurveTo(11, -159, 0, -165);
    ctx.quadraticCurveTo(-12, -159, -26, -162);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f2b84b';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.arc(0, -164, 24.5, Math.PI + 0.3, Math.PI * 2 - 0.3);
    ctx.stroke();

    ctx.fillStyle = 'rgba(235, 134, 124, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-11, -149, 4.8, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(11, -149, 4.8, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    if (blink) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-8, -156, 3.8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(8, -156, 3.8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-8, -156, 3.1, 0, Math.PI * 2);
      ctx.arc(8, -156, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-7, -157.2, 1.1, 0, Math.PI * 2);
      ctx.arc(9, -157.2, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    Rig2D.drawExpressiveMouth(ctx, 0, -148, 'smile', speech.mouthOpen, '#c45e53');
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
    const speech = o.speech || { talking: false, mouthOpen: 0, energy: 0, phase: 0 };
    const breath = Skel.getBreathing(t, 6.1);
    const talk = Skel.getTalkingMotion(speech, t, 5.7);

    const shY = -112 + breath.shoulderLift * 0.6;
    let farHandTarget = { x: -38, y: -88 + Math.sin(t * 3) * 4, bendDir: 1 };
    if (helped) {
      farHandTarget = { x: -46 + Math.sin(t * 7) * 6, y: -144, bendDir: 1 };
    } else if (speech.talking) {
      farHandTarget = { x: -44, y: -116 - talk.elbowFlex * 10 + talk.gestureWave * 0.7, bendDir: 1 };
    }
    let nearHandTarget = { x: 24 + breath.armDrift * 10, y: -78, bendDir: -1 };
    if (speech.talking) {
      nearHandTarget = { x: 28, y: -96 - talk.gestureWave * 0.5, bendDir: -1 };
    }

    const poseKey = (helped ? 'helped' : 'worried') + (speech.talking ? '_talk' : '');
    const resolved = Skel.resolvePose(
      o.state,
      o.charId || 'friend',
      poseKey,
      {
        hop: helped ? -Math.abs(Math.sin(t * 5.2)) * 7 : 0,
        upperOffsetY: breath.chestRise * 0.78 + talk.torsoBounce * 0.65,
        torsoTilt: talk.torsoLean * 0.8,
        headAngle: breath.headTilt + talk.headNod,
        farHand: farHandTarget,
        nearHand: nearHandTarget
      },
      { t: t, duration: speech.talking ? 0.34 : 0.4 }
    );

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 28, 9, 0.22);
    ctx.translate(x, y + resolved.hop);

    // Planted legs & sneakers
    P.fillStrokeRounded(ctx, -14, -58, 12, 46, 5, '#4c6c8a', INK, 2.1);
    P.fillStrokeRounded(ctx, 2, -58, 12, 46, 5, '#4c6c8a', INK, 2.1);
    P.fillStrokeRounded(ctx, -16, -14, 20, 14, 6, '#f2b84b', INK, 2);
    P.fillStrokeRounded(ctx, 2, -14, 20, 14, 6, '#f2b84b', INK, 2);

    ctx.save();
    ctx.translate(0, -58 + resolved.upperOffsetY);
    ctx.rotate(resolved.torsoTilt);
    ctx.translate(0, 58);

    // Far/leading waving arm (-20) with 2-bone IK — BEHIND torso
    const farArmIK = Skel.solveLimbTarget(-20, shY, resolved.farHand, 19, 18, 1);
    Rig2D.drawJointedLimb(ctx, -20, shY, farArmIK.midX, farArmIK.midY, farArmIK.endX, farArmIK.endY, 6.0, 5.2, 4.7, '#e8c266', '#d6b054', INK, 2.0);
    drawHand(ctx, farArmIK.endX, farArmIK.endY, 6.0, '#f3cfb4', INK);

    // Striped yellow-white tee with breathing expansion
    ctx.save();
    ctx.translate(0, -58);
    ctx.scale(breath.chestScaleX, breath.chestScaleY);
    ctx.translate(0, 58);
    P.fillStrokeRounded(ctx, -22, -124, 44, 68, 14, '#f6d27a', INK, 2.4);
    ctx.fillStyle = '#fbf5e8';
    ctx.fillRect(-20, -104, 40, 10);
    ctx.fillRect(-20, -84, 40, 10);
    ctx.restore();

    // Near/viewer-side arm (+18) with 2-bone IK — IN FRONT OF torso
    const nearArmIK = Skel.solveLimbTarget(18, shY, resolved.nearHand, 19, 18, -1);
    Rig2D.drawJointedLimb(ctx, 18, shY, nearArmIK.midX, nearArmIK.midY, nearArmIK.endX, nearArmIK.endY, 6.0, 5.2, 4.7, '#f6d27a', '#e2bc61', INK, 2.0);
    drawHand(ctx, nearArmIK.endX, nearArmIK.endY, 6.0, '#ffe0c7', INK);

    if (helped) {
      Props.drawBall(ctx, -34, -84, 17);
    }

    // Head with breathing delay & conversational nod
    ctx.save();
    ctx.translate(0, -132 + breath.headBob);
    ctx.rotate(resolved.headAngle);
    ctx.translate(0, 132);

    P.fillStrokeRounded(ctx, -6, -135, 12, 12, 4, '#ffe0c7', INK, 1.8);

    ctx.fillStyle = '#402e2f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(2, -162, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(-2, -154, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    P.fillStrokeRounded(ctx, -26, -184, 52, 18, 9, '#5d86ad', INK, 2.2);
    P.fillStrokeRounded(ctx, -34, -172, 26, 8, 4, '#5d86ad', INK, 2);

    ctx.fillStyle = 'rgba(235, 134, 124, 0.36)';
    ctx.beginPath();
    ctx.ellipse(-13, -147, 4.5, 2.6, 0, 0, Math.PI * 2);
    ctx.ellipse(9, -147, 4.5, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-10, -154, 3, 0, Math.PI * 2);
    ctx.arc(6, -154, 3, 0, Math.PI * 2);
    ctx.fill();

    Rig2D.drawExpressiveMouth(ctx, -2, -146, helped ? 'happy' : 'worried', speech.mouthOpen, '#c45e53');
    ctx.restore(); // head
    ctx.restore(); // upper body
    ctx.restore(); // root
  }

  window.LydiaGame.Art.Characters = {
    drawLydia: drawLydia,
    drawMom: drawMom,
    drawTeacherMeng: drawTeacherMeng,
    drawMsSonali: drawMsSonali,
    drawSherry: drawSherry,
    drawJoyce: drawJoyce,
    drawClassmate: drawClassmate
  };
})();
