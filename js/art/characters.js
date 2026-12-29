(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Art = window.LydiaGame.Art || {};

  function drawLydia(ctx, state, t, carriedItems) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Props = window.LydiaGame.Art.Props;

    const lydia = state.lydia;
    if (lydia.animState === 'inCar' || state.phase === 'complete') return;

    const items = carriedItems || {};
    const walking = lydia.animState === 'walk';
    const picking = lydia.animState === 'pickup';
    const happy = lydia.animState === 'happy';
    const eating = lydia.animState === 'eat';
    const sliding = lydia.animState === 'slide';
    const swinging = lydia.animState === 'swing';

    let drawX = lydia.x;
    let drawY = C.WALK_Y;
    if (sliding) {
      const p = Math.min(1, lydia.animTimer / 1.1);
      drawX = 258 + p * 90;
      drawY = 445 + p * 145;
    }

    const stride = walking ? Math.sin(lydia.walkPhase) : 0;
    const bob = walking
      ? Math.abs(Math.cos(lydia.walkPhase)) * -6
      : happy
      ? Math.abs(Math.sin(t * 7)) * -9
      : eating
      ? Math.abs(Math.sin(t * 8)) * -4
      : sliding || swinging
      ? 0
      : Math.sin(t * 2.6) * 1.8;
    const blink = (t % 3.4) > 3.26;

    ctx.save();
    if (!sliding && !swinging) {
      P.drawShadowEllipse(ctx, drawX, C.WALK_Y + 6, walking ? 31 : 28, 9, 0.25);
    }

    if (swinging) {
      const ang = Math.sin(t * 5.2) * 0.42;
      ctx.translate(560, 268);
      ctx.rotate(ang);
      ctx.translate(0, 258);
    } else {
      ctx.translate(drawX, drawY + bob);
    }
    ctx.scale(lydia.faceDir >= 0 ? 1 : -1, 1);

    // Far-side & near-side legs, white socks & Mary Jane shoes
    // (Far leading leg +6 drawn FIRST behind; near viewer-side leg -6 drawn SECOND in front!)
    const legSwing = walking ? stride * 18 : 0;
    [
      { lx: 6, swingSign: -1, shoeColor: '#d25641' },
      { lx: -6, swingSign: 1, shoeColor: '#e06d53' }
    ].forEach(function (leg) {
      ctx.save();
      ctx.translate(leg.lx, -64);
      ctx.rotate(leg.swingSign * legSwing * 0.025);
      P.fillStrokeRounded(ctx, -7, 0, 14, 48, 6, '#ffe0c7', INK, 2.1);
      P.fillStrokeRounded(ctx, -8, 28, 16, 20, 4, '#fffdf8', INK, 1.8);
      P.fillStrokeRounded(ctx, -8, 46, 24, 15, 7, leg.shoeColor, INK, 2.1);
      ctx.restore();
    });

    // Backpack worn on her back once carried (behind torso & near arm)
    if (items.backpack && !sliding && !swinging) {
      ctx.save();
      ctx.translate(-26, -112);
      ctx.rotate(-0.08 + (walking ? Math.sin(lydia.walkPhase * 2) * 0.04 : 0));
      Props.drawBackpack(ctx, 0, 0, 0.55);
      ctx.restore();
    }

    // Far/leading arm (+14) — drawn BEHIND the torso!
    ctx.save();
    ctx.translate(14, -126);
    if (happy && !items.artwork) {
      ctx.rotate(-2.05 + Math.sin(t * 9) * 0.22);
    } else {
      ctx.rotate(walking ? stride * 0.45 : -0.14);
    }
    P.fillStrokeRounded(ctx, -7, -2, 13, 40, 6, '#d96249', INK, 2.1);
    ctx.fillStyle = '#ffe0c7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 39, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Pleated navy skirt
    ctx.fillStyle = '#384c6b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-21, -86);
    ctx.lineTo(21, -86);
    ctx.lineTo(31, -50);
    ctx.lineTo(-31, -50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, -84);
    ctx.lineTo(-14, -52);
    ctx.moveTo(0, -84);
    ctx.lineTo(0, -52);
    ctx.moveTo(10, -84);
    ctx.lineTo(14, -52);
    ctx.stroke();

    // Warm coral cardigan + cream Peter Pan collar + tiny wooden buttons
    P.fillStrokeRounded(ctx, -23, -138, 46, 56, 15, '#e06d53', INK, 2.4);
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-6, -136, 9, 5.5, 0.3, 0, Math.PI * 2);
    ctx.ellipse(6, -136, 9, 5.5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbf5e8';
    ctx.beginPath();
    ctx.arc(4, -120, 2.2, 0, Math.PI * 2);
    ctx.arc(4, -106, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Backpack shoulder strap when carrying backpack
    if (items.backpack && !sliding && !swinging) {
      ctx.strokeStyle = '#384c6b';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12, -136);
      ctx.lineTo(-14, -92);
      ctx.stroke();
    }

    // Near/viewer-side arm (-14) — drawn IN FRONT OF the torso (+ carried item)!
    ctx.save();
    ctx.translate(-14, -126);
    if (picking) {
      ctx.rotate(-1.1);
    } else if (eating) {
      ctx.rotate(-1.18);
    } else if (happy && items.artwork) {
      ctx.rotate(-1.32 + Math.sin(t * 9) * 0.14);
    } else if (happy) {
      ctx.rotate(1.95 - Math.sin(t * 9) * 0.2);
    } else if (items.artwork) {
      ctx.rotate(-0.98 + (walking ? Math.sin(lydia.walkPhase) * 0.1 : 0));
    } else if (items.lunch || items.ball || items.paper || items.crayons) {
      ctx.rotate(-0.56 + (walking ? Math.sin(lydia.walkPhase) * 0.14 : 0));
    } else {
      ctx.rotate(walking ? -stride * 0.48 : 0.08);
    }
    P.fillStrokeRounded(ctx, -7, -2, 13, 40, 6, '#e06d53', INK, 2.1);
    ctx.fillStyle = '#ffe0c7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 39, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (eating) {
      P.fillStrokeRounded(ctx, -2, 34, 24, 18, 4, '#f8e6b8', INK, 1.8);
      ctx.fillStyle = '#e06d53';
      ctx.fillRect(0, 41, 20, 4);
    } else if (items.artwork) {
      ctx.save();
      ctx.translate(10, 46);
      ctx.rotate(1.0);
      Props.drawSunflowerPainting(ctx, 0, 0, 0.48);
      ctx.restore();
    } else if (items.ball) {
      Props.drawBall(ctx, 8, 48, 15);
    } else if (items.lunch) {
      ctx.save();
      ctx.translate(6, 54);
      ctx.rotate(0.56 + (walking ? Math.sin(lydia.walkPhase) * -0.14 : 0));
      Props.drawLunchBox(ctx, 0, 0, 0.42);
      ctx.restore();
    } else if (items.crayons) {
      P.fillStrokeRounded(ctx, -4, 38, 22, 18, 3, '#f2b84b', INK, 1.6);
      ctx.fillStyle = '#e06d53';
      ctx.fillRect(-1, 32, 4, 8);
      ctx.fillStyle = '#6f9e85';
      ctx.fillRect(5, 30, 4, 10);
      ctx.fillStyle = '#5d86ad';
      ctx.fillRect(11, 33, 4, 7);
    } else if (items.paper) {
      P.fillStrokeRounded(ctx, -4, 34, 24, 28, 2, '#fffdf8', INK, 1.6);
    }
    ctx.restore();

    // Neck
    P.fillStrokeRounded(ctx, -6, -148, 12, 14, 4, '#ffe0c7', INK, 1.8);

    // Hair buns + upper bob silhouette (cleanly above chin — NO black chin ring!)
    ctx.fillStyle = '#3a2a2e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(-25, -196, 12.5, 0, Math.PI * 2);
    ctx.arc(21, -196, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hair ties
    ctx.fillStyle = '#f2b84b';
    ctx.beginPath();
    ctx.arc(-18, -187, 4.4, 0, Math.PI * 2);
    ctx.arc(15, -187, 4.4, 0, Math.PI * 2);
    ctx.fill();

    // Back hair tucked neatly behind ears & neck (doesn't protrude under chin!)
    ctx.fillStyle = '#3a2a2e';
    ctx.beginPath();
    ctx.arc(-2, -177, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Soft bob side locks behind ear
    ctx.beginPath();
    ctx.ellipse(-20, -166, 11, 16, 0.12, 0, Math.PI * 2);
    ctx.fill();

    // Cute ear
    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(-18, -166, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Face
    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(3, -169, 25.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Unified top hair cap + soft fringe bangs (completely seamless!)
    ctx.fillStyle = '#3a2a2e';
    ctx.beginPath();
    ctx.arc(-2, -177, 29.2, Math.PI - 0.14, -0.05, false);
    ctx.quadraticCurveTo(18, -173, 8, -178);
    ctx.quadraticCurveTo(0, -171, -9, -178);
    ctx.quadraticCurveTo(-18, -172, -30, -173);
    ctx.closePath();
    ctx.fill();

    // Golden hair clip
    P.fillStrokeRounded(ctx, 13, -183, 12, 5, 2.5, '#f2b84b', INK, 1.2);

    // Rosy cheeks
    ctx.fillStyle = 'rgba(235, 134, 124, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-7, -160, 5.2, 3.2, 0, 0, Math.PI * 2);
    ctx.ellipse(19, -160, 5.2, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Expressive eyes
    ctx.fillStyle = INK;
    ctx.strokeStyle = INK;
    if (blink || happy || eating) {
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-2, -168, 4.4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(14.5, -168, 4.4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-2, -168, 3.6, 0, Math.PI * 2);
      ctx.arc(14.5, -168, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-1, -169.5, 1.25, 0, Math.PI * 2);
      ctx.arc(15.5, -169.5, 1.25, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cheerful smile
    ctx.strokeStyle = '#c45e53';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(6.5, -160, happy || eating ? 7.2 : 5.2, 0.15, Math.PI - 0.15);
    ctx.stroke();

    ctx.restore();
  }

  function drawMom(ctx, x, y, faceDir, pose, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const breath = Math.sin(t * 2.2) * 1.8;
    const blink = (t % 4.1) > 3.96;

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 38, 10, 0.24);
    ctx.translate(x, y);
    ctx.scale(faceDir >= 0 ? 1 : -1, 1);

    // Legs (far leg +2 first, near leg -18 second) & flats
    P.fillStrokeRounded(ctx, 2, -108, 16, 98, 7, '#47627d', INK, 2.3);
    P.fillStrokeRounded(ctx, 0, -14, 26, 14, 7, '#7c4839', INK, 2.1);
    P.fillStrokeRounded(ctx, -18, -108, 16, 98, 7, '#4f6c89', INK, 2.3);
    P.fillStrokeRounded(ctx, -20, -14, 26, 14, 7, '#8c5342', INK, 2.1);

    ctx.translate(0, breath);

    // Back shoulder-length flowing hair behind torso/neck (NO chin ring!)
    ctx.fillStyle = '#3d2c31';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.ellipse(-10, -234, 24, 34, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Far/leading arm (+18, gesture) — drawn BEHIND torso!
    ctx.save();
    ctx.translate(18, -192);
    if (pose === 'remind') {
      ctx.rotate(-0.95 + Math.sin(t * 4) * 0.08);
    } else if (pose === 'happy' || pose === 'wave') {
      ctx.rotate(-1.8 + Math.sin(t * 6) * 0.22);
    } else {
      ctx.rotate(-0.18 + Math.sin(t * 2) * 0.05);
    }
    P.fillStrokeRounded(ctx, -8, -4, 16, 58, 8, '#628e77', INK, 2.2);
    ctx.fillStyle = '#fde0c8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 56, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (pose === 'remind') {
      ctx.beginPath();
      ctx.moveTo(2, 62);
      ctx.lineTo(5, 74);
      ctx.stroke();
    }
    ctx.restore();

    // Torso: sage cardigan + cream tee
    P.fillStrokeRounded(ctx, -28, -210, 56, 114, 18, '#6f9e85', INK, 2.5);
    P.fillStrokeRounded(ctx, -12, -208, 24, 104, 6, '#fbf5e8', INK, 1.8);
    ctx.fillStyle = '#c98c24';
    ctx.beginPath();
    ctx.arc(-16, -168, 3, 0, Math.PI * 2);
    ctx.arc(-16, -146, 3, 0, Math.PI * 2);
    ctx.fill();

    // Near/viewer-side arm (-18) — drawn IN FRONT OF torso!
    ctx.save();
    ctx.translate(-18, -190);
    ctx.rotate(pose === 'happy' ? 0.55 : 0.14);
    P.fillStrokeRounded(ctx, -8, -4, 16, 56, 8, '#6f9e85', INK, 2.2);
    ctx.fillStyle = '#fde0c8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 54, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Slender neck
    P.fillStrokeRounded(ctx, -7, -225, 14, 19, 5, '#fde0c8', INK, 1.9);

    // Hair crown behind upper head (clean chin!)
    ctx.fillStyle = '#3d2c31';
    ctx.beginPath();
    ctx.arc(-1, -254, 29, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#fde0c8';
    ctx.beginPath();
    ctx.arc(4, -247, 25.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Unified top hair cap + side-sweeping bangs (completely seamless!)
    ctx.fillStyle = '#3d2c31';
    ctx.beginPath();
    ctx.arc(-1, -254, 28.2, Math.PI - 0.18, -0.08, false);
    ctx.quadraticCurveTo(10, -251, -6, -254);
    ctx.quadraticCurveTo(-16, -242, -22, -228);
    ctx.closePath();
    ctx.fill();

    // Cheeks
    ctx.fillStyle = 'rgba(232, 136, 128, 0.36)';
    ctx.beginPath();
    ctx.ellipse(15, -239, 5.5, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = INK;
    ctx.strokeStyle = INK;
    if (blink || pose === 'happy') {
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, -247, 4.4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(15, -247, 4.4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, -247, 3, 0, Math.PI * 2);
      ctx.arc(15, -247, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Warm mouth
    ctx.strokeStyle = '#b95a50';
    ctx.lineWidth = 2.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(8, -237, pose === 'remind' ? 5.2 : 7.2, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();
  }

  function drawTeacherMeng(ctx, x, y, faceDir, pose, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const breath = Math.sin(t * 2.1) * 1.8;
    const blink = (t % 4.4) > 4.26;

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 36, 10, 0.24);
    ctx.translate(x, y);
    ctx.scale(faceDir >= 0 ? 1 : -1, 1);

    // Legs (far leg +2 first, near leg -17 second) & flats
    P.fillStrokeRounded(ctx, 2, -104, 15, 92, 7, '#eac9b0', INK, 2.1);
    P.fillStrokeRounded(ctx, 0, -14, 24, 14, 7, '#4f6285', INK, 2.1);
    P.fillStrokeRounded(ctx, -17, -104, 15, 92, 7, '#f5d7c1', INK, 2.1);
    P.fillStrokeRounded(ctx, -18, -14, 24, 14, 7, '#5a6e94', INK, 2.1);

    ctx.translate(0, breath);

    // Far/leading arm (+22, gentle wave) — drawn BEHIND torso!
    ctx.save();
    ctx.translate(22, -188);
    ctx.rotate(pose === 'wave' || pose === 'happy' ? -1.8 + Math.sin(t * 6) * 0.2 : -0.2);
    P.fillStrokeRounded(ctx, -8, -4, 16, 56, 8, '#efe3cb', INK, 2.2);
    ctx.fillStyle = '#fde0c8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 54, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Dusty-blue dress + warm cream cardigan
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

    // Near/viewer-side arm (-22) — drawn IN FRONT OF torso!
    ctx.save();
    ctx.translate(-22, -188);
    ctx.rotate(0.18);
    P.fillStrokeRounded(ctx, -8, -4, 16, 54, 8, '#fbf1dc', INK, 2.2);
    ctx.fillStyle = '#fde0c8';
    ctx.beginPath();
    ctx.arc(0, 52, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Slender neck
    P.fillStrokeRounded(ctx, -7, -224, 14, 18, 5, '#fde0c8', INK, 1.9);

    // Neat bun + upper hair silhouette (clean chin!)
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

    // Head
    ctx.fillStyle = '#fde0c8';
    ctx.beginPath();
    ctx.arc(4, -246, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Unified top hair cap + soft side bangs (zero gap!)
    ctx.fillStyle = '#33252a';
    ctx.beginPath();
    ctx.arc(-1, -254, 27.2, Math.PI - 0.16, -0.06, false);
    ctx.quadraticCurveTo(10, -249, -8, -253);
    ctx.quadraticCurveTo(-18, -248, -26, -248);
    ctx.closePath();
    ctx.fill();

    // Blush
    ctx.fillStyle = 'rgba(232, 136, 128, 0.34)';
    ctx.beginPath();
    ctx.ellipse(16, -238, 5, 3, 0, 0, Math.PI * 2);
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

    // Eyes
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

    // Warm smile
    ctx.strokeStyle = '#b95a50';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(8, -235, 6.2, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();
  }

  function drawMsSonali(ctx, x, y, faceDir, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const breath = Math.sin(t * 2.0) * 1.8;
    const blink = (t % 4.6) > 4.46;

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 36, 10, 0.24);
    ctx.translate(x, y);
    ctx.scale(faceDir >= 0 ? 1 : -1, 1);

    // Legs (far leg +2 first, near leg -17 second) & flats
    P.fillStrokeRounded(ctx, 2, -104, 15, 92, 7, '#b97e55', INK, 2.1);
    P.fillStrokeRounded(ctx, 0, -14, 24, 14, 7, '#5c344e', INK, 2.1);
    P.fillStrokeRounded(ctx, -17, -104, 15, 92, 7, '#c6895f', INK, 2.1);
    P.fillStrokeRounded(ctx, -18, -14, 24, 14, 7, '#6b3e5b', INK, 2.1);

    ctx.translate(0, breath);

    // Long wavy dark hair flowing behind shoulders (cleanly behind neck — NO chin ring!)
    ctx.fillStyle = '#241a1d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.ellipse(-12, -220, 22, 42, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Far/leading waving arm (+22) — drawn BEHIND torso!
    ctx.save();
    ctx.translate(22, -188);
    ctx.rotate(-1.8 + Math.sin(t * 5.2) * 0.18);
    P.fillStrokeRounded(ctx, -8, -4, 16, 56, 8, '#8a4f73', INK, 2.2);
    ctx.fillStyle = '#c6895f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 54, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Warm plum tunic + golden draped scarf
    ctx.fillStyle = '#9b5b82';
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

    // Lanyard & badge
    ctx.strokeStyle = '#fbf5e8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-8, -200);
    ctx.lineTo(-2, -162);
    ctx.lineTo(6, -200);
    ctx.stroke();
    P.fillStrokeRounded(ctx, -11, -164, 18, 22, 3, '#fffdf8', INK, 1.5);

    // Near/viewer-side arm (-22) — drawn IN FRONT OF torso!
    ctx.save();
    ctx.translate(-22, -188);
    ctx.rotate(0.18);
    P.fillStrokeRounded(ctx, -8, -4, 16, 54, 8, '#9b5b82', INK, 2.2);
    ctx.fillStyle = '#c6895f';
    ctx.beginPath();
    ctx.arc(0, 52, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Neck
    P.fillStrokeRounded(ctx, -7, -224, 14, 18, 5, '#c6895f', INK, 1.9);

    // Hair crown behind upper head (clean chin!)
    ctx.fillStyle = '#241a1d';
    ctx.beginPath();
    ctx.arc(-1, -254, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#c6895f';
    ctx.beginPath();
    ctx.arc(4, -246, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Unified top hair cap + sweeping dark bangs (zero gap!)
    ctx.fillStyle = '#241a1d';
    ctx.beginPath();
    ctx.arc(-1, -254, 27.2, Math.PI - 0.18, -0.06, false);
    ctx.quadraticCurveTo(10, -251, -7, -253);
    ctx.quadraticCurveTo(-16, -240, -23, -226);
    ctx.closePath();
    ctx.fill();

    // Warm bindi + eyes + smile
    ctx.fillStyle = '#c94c4c';
    ctx.beginPath();
    ctx.arc(8, -257, 2.2, 0, Math.PI * 2);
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
    ctx.strokeStyle = '#6c2d35';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(8, -235, 6.8, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();
  }

  function drawYuanYuan(ctx, x, y, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const bounce = Math.abs(Math.sin(t * 2.6)) * -2.8;
    const blink = (t % 3.8) > 3.66;

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 28, 9, 0.22);
    ctx.translate(x, y + bounce);

    // Legs & shoes
    P.fillStrokeRounded(ctx, -14, -58, 12, 46, 5, '#ffe0c7', INK, 2.1);
    P.fillStrokeRounded(ctx, 2, -58, 12, 46, 5, '#ffe0c7', INK, 2.1);
    P.fillStrokeRounded(ctx, -16, -14, 20, 14, 6, '#3d8c84', INK, 2);
    P.fillStrokeRounded(ctx, 2, -14, 20, 14, 6, '#3d8c84', INK, 2);

    // Cream pleated skirt + mint-teal sweater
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

    // Waving hand
    ctx.save();
    ctx.translate(-20, -114);
    ctx.rotate(2.0 + Math.sin(t * 5.2) * 0.2);
    P.fillStrokeRounded(ctx, -6, -2, 12, 36, 6, '#5fb3a9', INK, 2);
    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(0, 35, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Holding a wooden toy block
    ctx.save();
    ctx.translate(20, -114);
    ctx.rotate(-0.3);
    P.fillStrokeRounded(ctx, -6, -2, 12, 34, 6, '#5fb3a9', INK, 2);
    P.fillStrokeRounded(ctx, -8, 28, 20, 20, 3, '#f2b84b', INK, 1.8);
    ctx.restore();

    // Neck
    P.fillStrokeRounded(ctx, -6, -138, 12, 12, 4, '#ffe0c7', INK, 1.8);

    // Twin puffs hair (cleanly positioned ABOVE chin!)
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

    // Upper hair crown
    ctx.fillStyle = '#332429';
    ctx.beginPath();
    ctx.arc(0, -166, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(0, -157, 23.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Unified top hair cap + bangs (zero gap!)
    ctx.fillStyle = '#332429';
    ctx.beginPath();
    ctx.arc(0, -166, 26.2, Math.PI - 0.14, 0.14, false);
    ctx.quadraticCurveTo(11, -159, 0, -164);
    ctx.quadraticCurveTo(-12, -159, -26, -162);
    ctx.closePath();
    ctx.fill();

    // Cheeks + eyes + smile
    ctx.fillStyle = 'rgba(235, 134, 124, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-11, -149, 4.8, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(11, -149, 4.8, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    if (blink) {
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
    ctx.strokeStyle = '#c45e53';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -148, 5.6, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();
  }

  function drawJoyce(ctx, x, y, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const bounce = Math.abs(Math.sin(t * 2.4 + 1.1)) * -2.8;
    const blink = (t % 4.1) > 3.96;

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 28, 9, 0.22);
    ctx.translate(x, y + bounce);

    // Legs & shoes
    P.fillStrokeRounded(ctx, -14, -58, 12, 46, 5, '#ffe0c7', INK, 2.1);
    P.fillStrokeRounded(ctx, 2, -58, 12, 46, 5, '#ffe0c7', INK, 2.1);
    P.fillStrokeRounded(ctx, -16, -14, 20, 14, 6, '#7b66a8', INK, 2);
    P.fillStrokeRounded(ctx, 2, -14, 20, 14, 6, '#7b66a8', INK, 2);

    // Lavender sweater dress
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

    // Arms holding an open picture book
    P.fillStrokeRounded(ctx, -26, -110, 12, 34, 6, '#9e8ac7', INK, 2);
    P.fillStrokeRounded(ctx, 14, -110, 12, 34, 6, '#9e8ac7', INK, 2);
    P.fillStrokeRounded(ctx, -22, -96, 44, 24, 3, '#fffdf8', INK, 2);
    ctx.strokeStyle = '#7b66a8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -96);
    ctx.lineTo(0, -72);
    ctx.stroke();

    // Neck
    P.fillStrokeRounded(ctx, -6, -138, 12, 12, 4, '#ffe0c7', INK, 1.8);

    // Side braids hanging cleanly outside cheeks
    P.fillStrokeRounded(ctx, -30, -158, 11, 40, 5.5, '#3b292e', INK, 2);
    P.fillStrokeRounded(ctx, 19, -158, 11, 40, 5.5, '#3b292e', INK, 2);

    // Upper hair crown (no chin ring!)
    ctx.fillStyle = '#3b292e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -166, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(0, -157, 23.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Unified top hair cap + bangs + golden hairband (zero gap!)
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

    // Cheeks + eyes + smile
    ctx.fillStyle = 'rgba(235, 134, 124, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-11, -149, 4.8, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(11, -149, 4.8, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    if (blink) {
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
    ctx.strokeStyle = '#c45e53';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -148, 5.6, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();
  }

  function drawClassmate(ctx, x, y, helped, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Props = window.LydiaGame.Art.Props;
    const bounce = helped ? Math.abs(Math.sin(t * 5.2)) * -7 : Math.sin(t * 2.4) * 1.5;

    ctx.save();
    P.drawShadowEllipse(ctx, x, y + 6, 28, 9, 0.22);
    ctx.translate(x, y + bounce);

    // Legs & sneakers
    P.fillStrokeRounded(ctx, -14, -58, 12, 46, 5, '#4c6c8a', INK, 2.1);
    P.fillStrokeRounded(ctx, 2, -58, 12, 46, 5, '#4c6c8a', INK, 2.1);
    P.fillStrokeRounded(ctx, -16, -14, 20, 14, 6, '#f2b84b', INK, 2);
    P.fillStrokeRounded(ctx, 2, -14, 20, 14, 6, '#f2b84b', INK, 2);

    // Far/leading waving arm (-20) — drawn BEHIND torso!
    ctx.save();
    ctx.translate(-20, -112);
    ctx.rotate(helped ? 2.1 + Math.sin(t * 7) * 0.2 : 0.55 + Math.sin(t * 3) * 0.1);
    P.fillStrokeRounded(ctx, -6, -2, 12, 36, 6, '#e8c266', INK, 2);
    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(0, 35, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Striped yellow-white tee
    P.fillStrokeRounded(ctx, -22, -124, 44, 68, 14, '#f6d27a', INK, 2.4);
    ctx.fillStyle = '#fbf5e8';
    ctx.fillRect(-20, -104, 40, 10);
    ctx.fillRect(-20, -84, 40, 10);

    // Near/viewer-side arm (+18) — drawn IN FRONT OF torso!
    ctx.save();
    ctx.translate(18, -112);
    ctx.rotate(-0.18);
    P.fillStrokeRounded(ctx, -6, -2, 12, 36, 6, '#f6d27a', INK, 2);
    ctx.fillStyle = '#ffe0c7';
    ctx.beginPath();
    ctx.arc(0, 35, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (helped) {
      Props.drawBall(ctx, -34, -84, 17);
    }

    // Neck
    P.fillStrokeRounded(ctx, -6, -135, 12, 12, 4, '#ffe0c7', INK, 1.8);

    // Hair & face (no black chin ring!)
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

    // Cute baseball cap
    P.fillStrokeRounded(ctx, -26, -184, 52, 18, 9, '#5d86ad', INK, 2.2);
    P.fillStrokeRounded(ctx, -34, -172, 26, 8, 4, '#5d86ad', INK, 2);

    // Cheeks + eyes + expression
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
    ctx.strokeStyle = '#c45e53';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (helped) {
      ctx.arc(-2, -146, 6.2, 0.1, Math.PI - 0.1);
    } else {
      ctx.arc(-2, -142, 4.8, Math.PI + 0.35, Math.PI * 2 - 0.35);
    }
    ctx.stroke();
    ctx.restore();
  }

  window.LydiaGame.Art.Characters = {
    drawLydia: drawLydia,
    drawMom: drawMom,
    drawTeacherMeng: drawTeacherMeng,
    drawMsSonali: drawMsSonali,
    drawYuanYuan: drawYuanYuan,
    drawJoyce: drawJoyce,
    drawClassmate: drawClassmate
  };
})();
