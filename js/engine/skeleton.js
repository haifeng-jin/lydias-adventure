(function () {
  window.LydiaGame = window.LydiaGame || {};

  const DEFAULT_TRANSITION_DURATION = 0.34;
  const TWO_PI = Math.PI * 2;

  function clamp01(v) {
    return v <= 0 ? 0 : v >= 1 ? 1 : v;
  }

  function lerp(a, b, u) {
    return a + (b - a) * u;
  }

  function lerpAngle(a, b, u) {
    const diff = ((b - a + Math.PI * 3) % TWO_PI) - Math.PI;
    return a + diff * u;
  }

  const EASING = {
    linear: function (u) {
      return clamp01(u);
    },
    smoothstep: function (u) {
      const t = clamp01(u);
      return t * t * (3 - 2 * t);
    },
    easeOutCubic: function (u) {
      const t = clamp01(u);
      return 1 - Math.pow(1 - t, 3);
    },
    easeInOutCubic: function (u) {
      const t = clamp01(u);
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }
  };

  const BOUND_POSE_PRESETS = {
    adult: {
      farHand: { x: 14, y: -136, bendDir: -1 },
      nearHand: { x: -10, y: -138, bendDir: -1 },
      wiggleAmp: 0.025,
      wiggleFreq: 7.5
    },
    childFront: {
      leftHand: { x: -16, y: -82, bendDir: -1 },
      rightHand: { x: 16, y: -82, bendDir: 1 },
      wiggleAmp: 0.028,
      wiggleFreq: 7.5
    },
    childSide: {
      farHand: { x: -16, y: -80, bendDir: 1 },
      nearHand: { x: 16, y: -80, bendDir: -1 },
      zeroHop: true,
      wiggleAmp: 0.028,
      wiggleFreq: 7.5
    }
  };

  const FROZEN_POSE_PRESETS = {
    adult: {
      farHand: { x: 24, y: -158, bendDir: -1 },
      nearHand: { x: 6, y: -156, bendDir: -1 },
      wiggleAmp: 0.012,
      wiggleFreq: 28
    },
    childFront: {
      leftHand: { x: -22, y: -96, bendDir: -1 },
      rightHand: { x: 22, y: -96, bendDir: 1 },
      wiggleAmp: 0.014,
      wiggleFreq: 28
    },
    childSide: {
      farHand: { x: 18, y: -98, bendDir: -1 },
      nearHand: { x: 6, y: -94, bendDir: -1 },
      zeroHop: true,
      wiggleAmp: 0.014,
      wiggleFreq: 28
    }
  };

  const SCANNED_POSE_PRESETS = {
    adult: {
      farHand: { x: 34, y: -148, bendDir: -1 },
      nearHand: { x: -30, y: -148, bendDir: -1 },
      wiggleAmp: 0.008,
      wiggleFreq: 14
    },
    childFront: {
      leftHand: { x: -30, y: -90, bendDir: -1 },
      rightHand: { x: 30, y: -90, bendDir: 1 },
      wiggleAmp: 0.009,
      wiggleFreq: 14
    },
    childSide: {
      farHand: { x: 24, y: -92, bendDir: -1 },
      nearHand: { x: -20, y: -92, bendDir: -1 },
      zeroHop: true,
      wiggleAmp: 0.009,
      wiggleFreq: 14
    }
  };

  function applyStatusPose(presets, keyPrefix, poseKey, targetPose, t, presetName, isTalking) {
    const preset = presets[presetName] || presets.adult;
    const nextPose = Object.assign({}, targetPose, {
      torsoTilt: (targetPose.torsoTilt || 0) + Math.sin((t || 0) * preset.wiggleFreq) * preset.wiggleAmp
    });
    if (preset.farHand) nextPose.farHand = Object.assign({}, preset.farHand);
    if (preset.nearHand) nextPose.nearHand = Object.assign({}, preset.nearHand);
    if (preset.leftHand) nextPose.leftHand = Object.assign({}, preset.leftHand);
    if (preset.rightHand) nextPose.rightHand = Object.assign({}, preset.rightHand);
    if (preset.zeroHop && nextPose.hop != null) nextPose.hop = 0;
    return {
      poseKey: isTalking ? keyPrefix + '_talk' : keyPrefix,
      targetPose: nextPose
    };
  }

  function applyBoundPose(poseKey, targetPose, t, presetName, isTalking) {
    return applyStatusPose(BOUND_POSE_PRESETS, 'tied', poseKey, targetPose, t, presetName, isTalking);
  }

  function applyFrozenPose(poseKey, targetPose, t, presetName, isTalking) {
    return applyStatusPose(FROZEN_POSE_PRESETS, 'frozen', poseKey, targetPose, t, presetName, isTalking);
  }

  function applyScannedPose(poseKey, targetPose, t, presetName, isTalking) {
    return applyStatusPose(SCANNED_POSE_PRESETS, 'scanned', poseKey, targetPose, t, presetName, isTalking);
  }

  /**
   * Analytical law-of-cosines 2-bone IK solver in Canvas coords (+x forward, +y down).
   * bendDir >= 0: knee bends FORWARD (+x)
   * bendDir <  0: elbow bends BACKWARD (-x)
   */
  function evalTwoBoneFK(rootX, rootY, ang1, ang2, L1, L2) {
    const midX = rootX + Math.cos(ang1) * L1;
    const midY = rootY + Math.sin(ang1) * L1;
    const endX = midX + Math.cos(ang2) * L2;
    const endY = midY + Math.sin(ang2) * L2;
    return { midX: midX, midY: midY, endX: endX, endY: endY, ang1: ang1, ang2: ang2 };
  }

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
    return evalTwoBoneFK(rootX, rootY, ang1, ang2, L1, L2);
  }

  /**
   * Solve a limb target object ({ x, y, bendDir }). When blending across a bendDir
   * sign flip, interpolates joint angles via FK to keep exact bone lengths with zero pop.
   */
  function solveLimbTarget(rootX, rootY, target, L1, L2, defaultBendDir) {
    if (target && target._fkBlend) {
      const b = target._fkBlend;
      const fromBend = b.from.bendDir != null ? b.from.bendDir : defaultBendDir;
      const toBend = b.to.bendDir != null ? b.to.bendDir : defaultBendDir;
      const ikFrom = solveTwoBoneIK(rootX, rootY, b.from.x, b.from.y, L1, L2, fromBend);
      const ikTo = solveTwoBoneIK(rootX, rootY, b.to.x, b.to.y, L1, L2, toBend);
      return evalTwoBoneFK(
        rootX, rootY,
        lerpAngle(ikFrom.ang1, ikTo.ang1, b.alpha),
        lerpAngle(ikFrom.ang2, ikTo.ang2, b.alpha),
        L1, L2
      );
    }
    const bendDir = target && target.bendDir != null ? target.bendDir : defaultBendDir;
    return solveTwoBoneIK(rootX, rootY, target.x, target.y, L1, L2, bendDir);
  }

  /**
   * Realistic stance/swing foot trajectory for a single walking leg.
   * Swing half (0..PI): arches forward off the ground.
   * Stance half (PI..2PI): planted linearly front -> back at groundY.
   */
  function computeWalkFootTarget(phase, strideLen, liftHeight, groundY) {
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

  const WALK_PRESETS = {
    adult: {
      strideLen: 26,
      liftHeight: 18,
      groundY: -10,
      pelvisBase: 3.5,
      pelvisAmp: 6.0,
      farSwingAmp: 20,
      nearSwingAmp: 20,
      armLiftFwd: 10,
      armLiftBack: 2,
      torsoLean: 0.04
    },
    child: {
      strideLen: 19,
      liftHeight: 13,
      groundY: -10,
      pelvisBase: 2.8,
      pelvisAmp: 5.5,
      farSwingAmp: 17,
      nearSwingAmp: 19,
      armLiftFwd: 8,
      armLiftBack: 2,
      torsoLean: 0.04
    }
  };

  /**
   * Unified walking gait solver shared by all humanoid skeletons (adults, Lydia, child NPCs).
   * Produces counter-phase foot trajectories, anatomically phased pelvis bounce (lowest at
   * wide stance, highest at mid-stance passing), forward lean, and counter-phase arm targets
   * with orientation-correct elbow bendDir (-forwardDir).
   */
  function computeWalkGait(walkPhase, cfg) {
    const c = cfg || {};
    const preset = WALK_PRESETS[c.preset] || WALK_PRESETS.child;
    const phase = walkPhase || 0;
    const forwardDir = c.forwardDir != null ? (c.forwardDir >= 0 ? 1 : -1) : 1;

    const strideLen = c.strideLen != null ? c.strideLen : preset.strideLen;
    const liftHeight = c.liftHeight != null ? c.liftHeight : preset.liftHeight;
    const groundY = c.groundY != null ? c.groundY : preset.groundY;
    const pelvisBase = c.pelvisBase != null ? c.pelvisBase : preset.pelvisBase;
    const pelvisAmp = c.pelvisAmp != null ? c.pelvisAmp : preset.pelvisAmp;

    const farSwingAmp = c.farSwingAmp != null
      ? c.farSwingAmp
      : (c.armSwingAmp != null ? c.armSwingAmp : preset.farSwingAmp);
    const nearSwingAmp = c.nearSwingAmp != null
      ? c.nearSwingAmp
      : (c.armSwingAmp != null ? c.armSwingAmp : preset.nearSwingAmp);
    const farLiftFwd = c.farArmLiftFwd != null
      ? c.farArmLiftFwd
      : (c.armLiftFwd != null ? c.armLiftFwd : preset.armLiftFwd);
    const nearLiftFwd = c.nearArmLiftFwd != null
      ? c.nearArmLiftFwd
      : (c.armLiftFwd != null ? c.armLiftFwd : preset.armLiftFwd);
    const armLiftBack = c.armLiftBack != null ? c.armLiftBack : preset.armLiftBack;
    const torsoLean = c.torsoLean != null ? c.torsoLean : preset.torsoLean;

    const farHandCenterX = c.farHandCenterX != null ? c.farHandCenterX : forwardDir * 16;
    const nearHandCenterX = c.nearHandCenterX != null ? c.nearHandCenterX : -forwardDir * 14;
    const farHandY = c.farHandY != null ? c.farHandY : (c.handY != null ? c.handY : -80);
    const nearHandY = c.nearHandY != null ? c.nearHandY : (c.handY != null ? c.handY : -80);

    // At phase=0 far leg is back (-strideLen) and near leg is forward (+strideLen):
    // armSwing = -cos(phase) = -1 => far arm swings forward (+1), near arm swings back (-1).
    const armSwing = -Math.cos(phase);
    const farForward = -armSwing;
    const nearForward = armSwing;
    const elbowBendDir = -forwardDir;

    // Pelvis is lowest at wide double-support (phase = 0, PI) and highest at passing (PI/2, 3PI/2).
    const pelvisDrop = pelvisBase - Math.sin(Math.abs(Math.sin(phase)) * Math.PI * 0.5) * pelvisAmp;

    return {
      armSwing: armSwing,
      forwardDir: forwardDir,
      elbowBendDir: elbowBendDir,
      pelvisDrop: pelvisDrop,
      torsoTilt: forwardDir * torsoLean,
      farFoot: computeWalkFootTarget(phase, strideLen, liftHeight, groundY),
      nearFoot: computeWalkFootTarget(phase + Math.PI, strideLen, liftHeight, groundY),
      farHand: {
        x: farHandCenterX + forwardDir * farForward * farSwingAmp,
        y: farHandY - Math.max(0, farForward) * farLiftFwd - Math.max(0, -farForward) * armLiftBack,
        bendDir: elbowBendDir
      },
      nearHand: {
        x: nearHandCenterX + forwardDir * nearForward * nearSwingAmp,
        y: nearHandY - Math.max(0, nearForward) * nearLiftFwd - Math.max(0, -nearForward) * armLiftBack,
        bendDir: elbowBendDir
      }
    };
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

  function isPlainObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function clonePose(pose) {
    if (!isPlainObject(pose)) return pose;
    const out = {};
    const keys = Object.keys(pose);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (k.charAt(0) === '_') continue;
      const val = pose[k];
      if (isPlainObject(val)) {
        out[k] = clonePose(val);
      } else {
        out[k] = val;
      }
    }
    return out;
  }

  function blendPose(fromPose, toPose, alpha) {
    const out = {};
    const keys = Object.keys(toPose);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (k.charAt(0) === '_') continue;
      const toVal = toPose[k];
      const fromVal = fromPose ? fromPose[k] : undefined;

      if (typeof toVal === 'number' && typeof fromVal === 'number') {
        out[k] = lerp(fromVal, toVal, alpha);
      } else if (isPlainObject(toVal) && isPlainObject(fromVal)) {
        const sub = {};
        const subKeys = Object.keys(toVal);
        for (let j = 0; j < subKeys.length; j++) {
          const sk = subKeys[j];
          if (sk.charAt(0) === '_') continue;
          const sTo = toVal[sk];
          const sFrom = fromVal[sk];
          if (sk === 'bendDir') {
            sub[sk] = sTo;
          } else if (typeof sTo === 'number' && typeof sFrom === 'number') {
            sub[sk] = lerp(sFrom, sTo, alpha);
          } else {
            sub[sk] = sTo;
          }
        }
        if (
          fromVal.bendDir != null &&
          toVal.bendDir != null &&
          fromVal.bendDir !== toVal.bendDir &&
          alpha > 0.001 &&
          alpha < 0.999
        ) {
          sub._fkBlend = {
            from: clonePose(fromVal),
            to: clonePose(toVal),
            alpha: alpha
          };
        }
        out[k] = sub;
      } else {
        out[k] = isPlainObject(toVal) ? clonePose(toVal) : toVal;
      }
    }
    return out;
  }

  function createPoseStore() {
    return { entries: {} };
  }

  function resetPoseStore(state) {
    if (!state) return;
    state.skeleton = createPoseStore();
  }

  /**
   * General interrupt-safe pose-to-pose transition resolver for any character skeleton.
   * Smoothly blends numeric bone values and nested joint targets ({ x, y, bendDir, footAngle })
   * across a configurable duration & easing curve whenever poseKey changes.
   */
  function resolvePose(state, charId, poseKey, targetPose, options) {
    const opts = options || {};
    const t = opts.t || 0;
    const duration = opts.duration != null ? opts.duration : DEFAULT_TRANSITION_DURATION;
    const easeName = opts.ease || 'easeInOutCubic';
    const snap = Boolean(opts.snap);

    if (!state || !charId) {
      return targetPose;
    }

    if (!state.skeleton) {
      state.skeleton = createPoseStore();
    }
    if (!state.skeleton.entries) {
      state.skeleton.entries = {};
    }

    let entry = state.skeleton.entries[charId];
    if (snap || !entry || t < entry.lastTime - 0.001 || (t - entry.lastTime) > 0.6) {
      state.skeleton.entries[charId] = {
        poseKey: poseKey,
        fromPose: clonePose(targetPose),
        currentPose: clonePose(targetPose),
        startTime: t,
        duration: 0,
        ease: easeName,
        lastTime: t,
        progress: 1
      };
      return targetPose;
    }

    if (entry.poseKey !== poseKey) {
      entry.fromPose = clonePose(entry.currentPose);
      entry.poseKey = poseKey;
      entry.startTime = t;
      entry.duration = Math.max(0.01, duration);
      entry.ease = easeName;
    }

    const elapsed = Math.max(0, t - entry.startTime);
    const rawU = entry.duration > 0 ? clamp01(elapsed / entry.duration) : 1;
    const easeFn = EASING[entry.ease] || EASING.easeInOutCubic;
    const alpha = easeFn(rawU);

    const resolved = rawU >= 1 ? targetPose : blendPose(entry.fromPose, targetPose, alpha);
    entry.currentPose = clonePose(resolved);
    entry.lastTime = t;
    entry.progress = rawU;
    return resolved;
  }

  window.LydiaGame.Skeleton = {
    DEFAULT_TRANSITION_DURATION: DEFAULT_TRANSITION_DURATION,
    clamp01: clamp01,
    lerp: lerp,
    lerpAngle: lerpAngle,
    EASING: EASING,
    BOUND_POSE_PRESETS: BOUND_POSE_PRESETS,
    FROZEN_POSE_PRESETS: FROZEN_POSE_PRESETS,
    SCANNED_POSE_PRESETS: SCANNED_POSE_PRESETS,
    applyBoundPose: applyBoundPose,
    applyFrozenPose: applyFrozenPose,
    applyScannedPose: applyScannedPose,
    solveTwoBoneIK: solveTwoBoneIK,
    solveLimbTarget: solveLimbTarget,
    computeWalkFootTarget: computeWalkFootTarget,
    WALK_PRESETS: WALK_PRESETS,
    computeWalkGait: computeWalkGait,
    getBreathing: getBreathing,
    getSpeakerSpeech: getSpeakerSpeech,
    getTalkingMotion: getTalkingMotion,
    clonePose: clonePose,
    blendPose: blendPose,
    createPoseStore: createPoseStore,
    resetPoseStore: resetPoseStore,
    resolvePose: resolvePose
  };
})();
