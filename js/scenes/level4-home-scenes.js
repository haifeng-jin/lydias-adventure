(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Scenes = window.LydiaGame.Scenes || {};

  function drawSteamingDish(ctx, cx, cy, kind, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    if (kind === 'soup') {
      // Cozy ceramic soup pot with golden tomato-egg soup
      P.fillStrokeRounded(ctx, -28, -8, 56, 20, 9, '#e07a5f', INK, 1.9);
      ctx.fillStyle = '#fff3c4';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, -8, 25, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tomato & egg bits + green scallions
      ctx.fillStyle = '#e25b4d';
      ctx.beginPath();
      ctx.arc(-9, -8, 3.2, 0, Math.PI * 2);
      ctx.arc(8, -7, 3.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6fb06b';
      ctx.beginPath();
      ctx.arc(0, -9, 2.2, 0, Math.PI * 2);
      ctx.arc(-3, -6, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'dumplings') {
      // Oval warm porcelain platter with plump golden dumplings & broccoli
      ctx.fillStyle = '#fffdf7';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 2, 32, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      [[-14, -2], [-2, -4], [11, -2], [-7, 3], [6, 3]].forEach(function (d) {
        ctx.fillStyle = '#f8e6bd';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(d[0], d[1], 7.5, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      // Cute green broccoli florets
      ctx.fillStyle = '#63a65d';
      ctx.beginPath();
      ctx.arc(-20, 2, 4.2, 0, Math.PI * 2);
      ctx.arc(20, 1, 4.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'milk') {
      // Cozy warm ceramic milk mug on wooden coaster
      P.fillStrokeRounded(ctx, -14, 10, 28, 5, 2.5, '#c69368', INK, 1.3);
      P.fillStrokeRounded(ctx, -10, -10, 20, 21, 5, '#fffaf0', INK, 1.8);
      ctx.fillStyle = '#f2b8a2';
      ctx.fillRect(-8.5, -1, 17, 5);
      // Little heart on mug
      ctx.fillStyle = '#e06d53';
      ctx.beginPath();
      ctx.arc(-1.8, 1.5, 1.8, 0, Math.PI * 2);
      ctx.arc(1.8, 1.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(10.5, 0, 5, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
    }
    // Gentle rising warm steam wisps
    ctx.strokeStyle = 'rgba(255, 252, 240, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    for (let s = -1; s <= 1; s++) {
      const sx = s * 9;
      const sway = Math.sin(t * 2.6 + s * 1.3) * 3;
      ctx.beginPath();
      ctx.moveTo(sx, -15);
      ctx.quadraticCurveTo(sx + sway, -24, sx - sway * 0.6, -33);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPlaceSetting(ctx, x, y, eaten) {
    const INK = window.LydiaGame.Constants.INK;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (!eaten) {
      ctx.fillStyle = '#fff9e6';
      ctx.beginPath();
      ctx.arc(0, -1.5, 8.5, Math.PI, 0);
      ctx.fill();
    }
    // Little wooden chopsticks beside bowl
    ctx.strokeStyle = '#9a6e4a';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(17, -4); ctx.lineTo(25, 5);
    ctx.moveTo(20, -4); ctx.lineTo(28, 5);
    ctx.stroke();
    ctx.restore();
  }

  /* -------------------------------------------------------------
   * ROOM 1: Evening Family Kitchen & Dinner Table
   * ----------------------------------------------------------- */
  function drawDiningKitchen(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const P = window.LydiaGame.Art.Primitives;
    const Props = window.LydiaGame.Art.Props;
    const Chars = window.LydiaGame.Art.Characters;
    const Skel = window.LydiaGame.Skeleton;
    const World = window.LydiaGame.World;
    const plot = state.plot || {};

    // Warm golden-evening kitchen walls
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 520);
    wallGrad.addColorStop(0, '#edd9bc');
    wallGrad.addColorStop(1, '#e3caa4');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, WIDTH, 520);

    // Checkered soft mint backsplash behind counter
    const bx = 430, by = 345, bw = 490, bh = 86;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 17; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#f7f1e6' : '#cfe2d7';
        ctx.fillRect(bx + c * 29, by + r * 29, 29, 29);
      }
    }
    ctx.strokeStyle = 'rgba(110, 130, 120, 0.28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, bw, bh);

    // Ceiling trim & checkered tile floor
    ctx.fillStyle = '#fff5e4';
    ctx.fillRect(0, 0, WIDTH, 24);
    P.drawTileFloor(ctx, 520, '#dfd4c2', '#cbd8d0');

    // Warm glowing evening pendant lamps
    P.drawCeilingLamp(ctx, 550, 44, '#e07a5f');
    P.drawCeilingLamp(ctx, 845, 48, '#f0be7a');
    // Extra warm golden evening light pool over dinner table
    const pool = ctx.createRadialGradient(805, 460, 20, 805, 470, 270);
    pool.addColorStop(0, 'rgba(255, 224, 148, 0.24)');
    pool.addColorStop(1, 'rgba(255, 224, 148, 0)');
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.arc(805, 470, 270, 0, Math.PI * 2);
    ctx.fill();

    // Stairs UP doorway on left (matches hitbox {46,212,174,310})
    P.fillStrokeRounded(ctx, 46, 212, 174, 310, 14, '#fff7ec', INK, 2.8);
    ctx.save();
    P.roundedRect(ctx, 62, 228, 142, 294, 6);
    ctx.clip();
    const stGrad = ctx.createLinearGradient(62, 228, 62, 522);
    stGrad.addColorStop(0, '#ffe6b3');
    stGrad.addColorStop(0.5, '#dcd6cf');
    stGrad.addColorStop(1, '#c8bca9');
    ctx.fillStyle = stGrad;
    ctx.fillRect(62, 228, 142, 294);
    P.fillStrokeRounded(ctx, 84, 240, 98, 76, 10, '#fff2d0', '#c9b79e', 1.8);
    for (let i = 6; i >= 0; i--) {
      const inset = i * 3.5;
      const sx = 62 + inset;
      const sw = 142 - inset * 2;
      const sy = 522 - (i + 1) * 30;
      ctx.fillStyle = i % 2 === 0 ? '#f0e7d8' : '#e7dcc8';
      ctx.fillRect(sx, sy + 9, sw, 21);
      P.fillStrokeRounded(ctx, sx - 2, sy, sw + 4, 10, 2, '#c8925e', INK, 1.5);
      const rw = sw * 0.44;
      ctx.fillStyle = '#e07a5f';
      ctx.fillRect(133 - rw / 2, sy + 1, rw, 29);
    }
    ctx.restore();
    P.roundedRect(ctx, 62, 228, 142, 294, 6);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    if (plot.milkDrunk) {
      P.drawSparkles(ctx, 133, 355, 58, t);
    }

    // Starry Twilight Kitchen Window (right-center wall)
    P.drawClippedWindow(ctx, 706, 148, 188, 160, 'evening', t);

    // Retro Coral Wall Clock showing 6:30 PM!
    ctx.save();
    ctx.translate(562, 197);
    P.fillStrokeRounded(ctx, -42, -42, 84, 84, 42, '#e2745a', INK, 2.5);
    ctx.fillStyle = '#fffbf0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 33, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-8, 15); // 6:30 hour hand (halfway between 6 & 7)
    ctx.moveTo(0, 0); ctx.lineTo(0, 25);  // :30 minute hand
    ctx.stroke();
    ctx.fillStyle = '#f2c15a';
    ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Sage-Green Shaker Kitchen Countertop & Stove
    P.fillStrokeRounded(ctx, 442, 442, 464, 118, 4, '#8db49c', INK, 2.2);
    P.fillStrokeRounded(ctx, 432, 424, 484, 19, 4, '#e8be86', INK, 2.2);
    [454, 680].forEach(function (bayX) {
      P.fillStrokeRounded(ctx, bayX, 451, 214, 24, 3, '#9ec3ac', '#5f846e', 1.6);
      P.fillStrokeRounded(ctx, bayX, 480, 104, 62, 3, '#9ec3ac', '#5f846e', 1.6);
      P.fillStrokeRounded(ctx, bayX + 110, 480, 104, 62, 3, '#9ec3ac', '#5f846e', 1.6);
    });

    // Pastel Cream Retro Refrigerator on left (matches Level 1 kitchen silhouette)
    P.drawShadowEllipse(ctx, 338, 566, 78, 12, 0.18);
    P.fillStrokeRounded(ctx, 268, 232, 140, 326, 18, '#f8f2e4', INK, 2.4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(268, 344); ctx.lineTo(408, 344); ctx.stroke();
    P.fillStrokeRounded(ctx, 384, 272, 10, 46, 5, '#d5c8b6', INK, 1.5);
    P.fillStrokeRounded(ctx, 384, 372, 10, 62, 5, '#d5c8b6', INK, 1.5);
    // Lydia's sunflower drawing pinned on fridge with magnet!
    Props.drawSunflowerPainting(ctx, 324, 288, 0.44);

    // Counter Items: Tableware stack (before set) OR Warm Milk Mug (after dinner)
    if (!plot.tableSet && !plot.holdingTableware) {
      P.drawSparkles(ctx, 496, 405, 42, t);
      ctx.save();
      ctx.translate(496, 412);
      P.fillStrokeRounded(ctx, -18, -8, 36, 16, 6, '#fffaf0', INK, 1.8);
      P.fillStrokeRounded(ctx, -15, -15, 30, 11, 5, '#f2b8a2', INK, 1.6);
      ctx.strokeStyle = '#9a6e4a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-22, -14); ctx.lineTo(20, -21);
      ctx.moveTo(-22, -10); ctx.lineTo(20, -16);
      ctx.stroke();
      ctx.restore();
    }
    if (plot.dinnerDone && !plot.milkDrunk) {
      P.drawSparkles(ctx, 496, 404, 46, t);
      drawSteamingDish(ctx, 496, 410, 'milk', t);
    }

    // Steaming soup pot beside Mom on counter before Mom serves it
    if (!plot.momServed) {
      drawSteamingDish(ctx, 640, 412, 'soup', t);
    }

    // Garage door on right (closed for evening)
    Props.drawInteriorDoor(ctx, 1072, 222, 164, 300, '#8ba896', 'left');

    // Family Oak Dining Table (foreground-center-right, hitbox {660,445,250,150})
    P.drawShadowEllipse(ctx, 795, 586, 134, 15, 0.22);
    // Warm wooden chairs flanking table
    [682, 888].forEach(function (cx) {
      P.fillStrokeRounded(ctx, cx - 18, 456, 36, 22, 6, '#d9a46d', INK, 1.8);
      P.fillStrokeRounded(ctx, cx - 16, 476, 7, 94, 3, '#a9774d', INK, 1.6);
      P.fillStrokeRounded(ctx, cx + 9, 476, 7, 94, 3, '#a9774d', INK, 1.6);
    });
    // Table legs & warm scalloped tablecloth runner
    P.fillStrokeRounded(ctx, 692, 502, 14, 78, 3, '#a9774d', INK, 2.0);
    P.fillStrokeRounded(ctx, 886, 502, 14, 78, 3, '#a9774d', INK, 2.0);
    P.fillStrokeRounded(ctx, 668, 480, 254, 24, 7, '#d9a46d', INK, 2.3);
    // Cream gingham center table runner
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, 704, 480, 182, 34, 6);
    }, '#fff8ec', INK, 1.8, function () {
      ctx.fillStyle = '#f2b8a2';
      for (let gx = 704; gx < 890; gx += 22) {
        ctx.fillRect(gx, 480, 11, 11);
        ctx.fillRect(gx + 11, 491, 11, 11);
        ctx.fillRect(gx, 502, 11, 12);
      }
    });

    // Sparkles on table when ready to set or ready to eat together!
    if (plot.holdingTableware || (plot.tableSet && plot.momServed && plot.dadServed && !plot.dinnerDone)) {
      P.drawSparkles(ctx, 795, 464, 72, t);
    }

    // Dishes & place settings on dining table
    if (plot.tableSet) {
      drawPlaceSetting(ctx, 718, 474, plot.dinnerDone);
      drawPlaceSetting(ctx, 795, 478, plot.dinnerDone);
      drawPlaceSetting(ctx, 872, 474, plot.dinnerDone);
    }
    if (plot.momServed && !plot.dinnerDone) {
      drawSteamingDish(ctx, 760, 464, 'soup', t);
    }
    if (plot.dadServed && !plot.dinnerDone) {
      drawSteamingDish(ctx, 836, 466, 'dumplings', t);
    }

    // Mom & Dad in kitchen (strictly single-location checked!)
    if (World && World.isCharacterInRoom(state, 'mom', 'dining_kitchen')) {
      const mc = state.characters.mom;
      const mx = mc && mc.x != null ? mc.x : 585;
      const mFace = mc && mc.faceDir != null ? mc.faceDir : 1;
      const mPose = (mc && mc.pose) || 'idle';
      if (plot.tableSet && !plot.momServed) P.drawSparkles(ctx, mx, 430, 56, t);
      Chars.drawCharacterWithSkinMagic(ctx, state, 'mom', mx, C.WALK_Y, t, function () {
        Chars.drawMom(ctx, mx, C.WALK_Y, mFace, mPose, t, {
          state: state,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'mom') : null
        });
      });
    }

    if (World && World.isCharacterInRoom(state, 'dad', 'dining_kitchen')) {
      const dc = state.characters.dad;
      const dx = dc && dc.x != null ? dc.x : 968;
      const dFace = dc && dc.faceDir != null ? dc.faceDir : -1;
      const dPose = (dc && dc.pose) || 'idle';
      if (plot.tableSet && plot.momServed && !plot.dadServed) P.drawSparkles(ctx, dx, 430, 56, t);
      Chars.drawCharacterWithSkinMagic(ctx, state, 'dad', dx, C.WALK_Y, t, function () {
        Chars.drawDad(ctx, dx, C.WALK_Y, dFace, dPose, t, {
          state: state,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'dad') : null
        });
      });
    }

    P.drawDustMotes(ctx, t, 360, 1020);
  }

  /* -------------------------------------------------------------
   * ROOM 2: Starry Night Bedroom (Bedtime Story & Sleep!)
   * ----------------------------------------------------------- */
  function drawBedroomNight(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const HEIGHT = C.HEIGHT;
    const P = window.LydiaGame.Art.Primitives;
    const Props = window.LydiaGame.Art.Props;
    const Chars = window.LydiaGame.Art.Characters;
    const Skel = window.LydiaGame.Skeleton;
    const World = window.LydiaGame.World;
    const plot = state.plot || {};

    // Cozy twilight-tinted sage-lavender bedroom walls
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 520);
    wallGrad.addColorStop(0, '#9cb0b8');
    wallGrad.addColorStop(0.75, '#c2cdcc');
    wallGrad.addColorStop(1, '#d8ccba');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, WIDTH, 520);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    for (let x = 0; x < WIDTH; x += 64) ctx.fillRect(x, 0, 28, 385);
    ctx.fillStyle = '#e6dccb';
    ctx.fillRect(0, 385, WIDTH, 135);
    ctx.strokeStyle = '#bfb09a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 385); ctx.lineTo(WIDTH, 385); ctx.stroke();

    // Warm wood floor & braided oval rug
    P.drawWoodFloor(ctx, 520);
    ctx.save();
    ctx.translate(620, 616);
    ctx.fillStyle = '#d7aa96';
    ctx.strokeStyle = '#b46f57';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, 0, 224, 40, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ebd5c4';
    ctx.beginPath(); ctx.ellipse(0, 0, 168, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    P.drawCeilingLamp(ctx, 540, 40, '#e8b672');
    P.drawBunting(ctx, 84, 412, 66, 22, ['#d98672', '#e8ba58', '#7ca892', '#a894c4']);

    // Starry Night Window with glowing crescent moon & soft moonlight beam (hitbox {640,145,194,215})
    const wx = 646, wy = 148, ww = 184, wh = 200;
    P.drawClippedWindow(ctx, wx, wy, ww, wh, 'night', t, { showSill: false });
    // Soft peach curtains with tie-backs
    const sway = Math.sin(t * 1.1) * 3.5;
    [-1, 1].forEach(function (side) {
      const outerX = side < 0 ? wx - 20 : wx + ww + 20;
      const innerX = side < 0 ? wx + 28 : wx + ww - 28;
      const tieX = side < 0 ? wx - 5 : wx + ww + 5;
      const sOff = side < 0 ? sway : -sway;
      ctx.fillStyle = '#e5bfb0';
      ctx.strokeStyle = '#a46e5a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(outerX, wy - 6);
      ctx.lineTo(innerX, wy - 6);
      ctx.quadraticCurveTo(tieX + side * -10 + sOff * 0.4, wy + 110, tieX + side * -4, wy + 140);
      ctx.quadraticCurveTo(innerX + sOff, wy + 180, innerX - side * 4 + sOff, wy + wh + 22);
      ctx.lineTo(outerX + side * 6 + sOff * 0.35, wy + wh + 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    P.fillStrokeRounded(ctx, wx - 34, wy - 14, ww + 68, 8, 4, '#9a6e4a', INK, 1.8);
    P.fillStrokeRounded(ctx, wx - 16, wy + wh + 6, ww + 32, 13, 5, '#f2e8d8', INK, 2);
    P.drawSunbeam(ctx, wx + 10, wy + 10, wx + ww - 10, 620, -140, '190, 214, 255', 0.13);

    // Cozy Bedtime Bookshelf (hitbox {492,292,118,266})
    P.drawShadowEllipse(ctx, 550, 560, 58, 10, 0.18);
    P.fillStrokeRounded(ctx, 502, 296, 98, 258, 6, '#b8855b', INK, 2.2);
    P.fillStrokeRounded(ctx, 497, 290, 108, 11, 4, '#cc9a6e', INK, 2.0);
    Props.drawPottedPlant(ctx, 550, 266, 0.65);
    const bCols = ['#e06d53', '#6f9e85', '#f2b84b', '#5d86ad', '#c88fb0'];
    for (let r = 0; r < 3; r++) {
      const sy = 316 + r * 72;
      P.fillStrokeRounded(ctx, 511, sy, 80, 58, 3, '#7d5336', null);
      for (let b = 0; b < 5; b++) {
        const bh = 38 + ((r + b) % 3) * 6;
        P.fillStrokeRounded(ctx, 516 + b * 14, sy + 56 - bh, 12, bh, 2, bCols[(b + r) % bCols.length], INK, 1.3);
      }
    }
    // Sparkling Bedtime Storybook on top-center shelf when ready to pick!
    if (plot.teethBrushed && !plot.hasBedtimeBook && !plot.storyRead) {
      P.drawSparkles(ctx, 551, 348, 44, t);
      Props.drawStorybook(ctx, 551, 352, 0.78);
    }

    // Unified Bathroom Door (matches hitbox {872,222,130,300})
    Props.drawInteriorDoor(ctx, 872, 222, 130, 300, '#7cb4be', 'right');
    P.drawLabelBox(ctx, 896, 366, 82, 26, '卫生间', {
      radius: 8, fill: '#fffaf0', stroke: INK, lw: 1.6, font: '800 14px ' + C.FONT_FAMILY
    });
    if (!plot.teethBrushed) {
      P.drawSparkles(ctx, 937, 345, 52, t);
    }

    // Descending Stairwell on right (matches hitbox {1054,212,180,310})
    P.fillStrokeRounded(ctx, 1054, 212, 180, 310, 14, '#f5ecdd', INK, 2.8);
    ctx.save();
    P.roundedRect(ctx, 1070, 228, 148, 294, 6);
    ctx.clip();
    const dGrad = ctx.createLinearGradient(1070, 228, 1218, 522);
    dGrad.addColorStop(0, '#c8c4be');
    dGrad.addColorStop(1, '#e8cda0');
    ctx.fillStyle = dGrad;
    ctx.fillRect(1070, 228, 148, 294);
    for (let i = 0; i < 6; i++) {
      const sx = 1070 + i * 24;
      const sy = 426 + i * 16;
      P.fillStrokeRounded(ctx, sx - 2, sy, 28, 8, 2, '#c8925e', INK, 1.5);
      ctx.fillStyle = '#e07a5f';
      ctx.fillRect(sx + 4, sy + 1.5, 18, 4.5);
    }
    ctx.restore();
    P.roundedRect(ctx, 1070, 228, 148, 294, 6);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Cozy Nightstand + Warm Glowing Amber Bedside Lamp (hitbox {375,410,92,162})
    P.drawShadowEllipse(ctx, 417, 574, 42, 10, 0.2);
    P.fillStrokeRounded(ctx, 378, 488, 78, 82, 6, '#bd895e', INK, 2.2);
    P.fillStrokeRounded(ctx, 374, 484, 86, 10, 3.5, '#d19d70', INK, 2.0);
    P.fillStrokeRounded(ctx, 386, 502, 62, 26, 4, '#ddb187', '#8c5f3d', 1.5);
    // Warm amber bedside lamp
    const lampAlpha = Math.max(0.12, 0.44 - (plot.sleepDim || 0) * 0.45);
    const lampGlow = ctx.createRadialGradient(417, 456, 6, 417, 460, 118);
    lampGlow.addColorStop(0, 'rgba(255, 226, 142, ' + lampAlpha.toFixed(3) + ')');
    lampGlow.addColorStop(1, 'rgba(255, 226, 142, 0)');
    ctx.fillStyle = lampGlow;
    ctx.beginPath(); ctx.arc(417, 460, 118, 0, Math.PI * 2); ctx.fill();
    P.fillStrokeRounded(ctx, 408, 476, 18, 8, 3, '#c98c24', INK, 1.5);
    P.fillStrokeRounded(ctx, 414, 462, 6, 16, 2, '#d8a84e', INK, 1.4);
    ctx.fillStyle = '#ffebb5';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(398, 464); ctx.lineTo(405, 438); ctx.lineTo(429, 438); ctx.lineTo(436, 464);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Cozy Wooden Bed (hitbox {95,395,270,175})
    P.drawShadowEllipse(ctx, 228, 578, 148, 18, 0.24);
    P.fillStrokeRounded(ctx, 94, 352, 24, 218, 6, '#b88256', INK, 2.3);
    P.fillStrokeRounded(ctx, 342, 448, 20, 122, 6, '#b88256', INK, 2.3);
    [[106, 346, 13], [352, 442, 10]].forEach(function (fn) {
      ctx.fillStyle = '#cd9669'; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(fn[0], fn[1], fn[2], 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    P.fillStrokeRounded(ctx, 114, 475, 232, 82, 10, '#f5eee0', INK, 2.3);
    P.fillStrokeRounded(ctx, 108, 520, 244, 34, 6, '#b88256', INK, 2.3);
    P.fillStrokeRounded(ctx, 120, 434, 84, 46, 16, '#fffdf8', INK, 2.1);

    // Plush Bunny tucked on left side of pillow
    Props.drawPlushBunny(ctx, 142, 432, 0.86);

    // If Lydia is tucked into bed (reading story or asleep), render HER EXACT SELECTED SKIN nestled on the pillow!
    if (state.lydia && state.lydia.animState === 'sleep') {
      ctx.save();
      ctx.beginPath();
      ctx.rect(112, 370, 234, 152);
      ctx.clip();
      const prevSleep = state.lydia.sleepInBed;
      const prevX = state.lydia.x;
      const prevFace = state.lydia.faceDir;
      state.lydia.sleepInBed = true;
      state.lydia.x = 0;
      state.lydia.faceDir = 1;
      ctx.translate(292, 488);
      ctx.rotate(-Math.PI * 0.43);
      ctx.scale(0.88, 0.88);
      ctx.translate(0, -C.WALK_Y);
      Chars.drawLydia(ctx, state, t, {});
      state.lydia.sleepInBed = prevSleep;
      state.lydia.x = prevX;
      state.lydia.faceDir = prevFace;
      ctx.restore();
    }

    // Stitched Patchwork Quilt tucked cleanly OVER mattress (and over sleeping Lydia!)
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.roundRect(184, 458, 164, 74, 14);
    }, '#e28f7b', INK, 2.3, function () {
      ctx.fillStyle = '#eec286'; ctx.fillRect(240, 458, 52, 38);
      ctx.fillStyle = '#92bea8'; ctx.fillRect(292, 494, 58, 40);
      ctx.fillStyle = '#efe7da'; ctx.fillRect(184, 494, 56, 40);
      ctx.fillStyle = '#efcab6'; ctx.fillRect(240, 494, 52, 40);
      ctx.strokeStyle = 'rgba(120, 74, 60, 0.36)';
      ctx.lineWidth = 1.3;
      ctx.setLineDash([4, 3.5]);
      ctx.beginPath();
      ctx.moveTo(240, 458); ctx.lineTo(240, 532);
      ctx.moveTo(292, 458); ctx.lineTo(292, 532);
      ctx.moveTo(184, 494); ctx.lineTo(348, 494);
      ctx.stroke();
      ctx.setLineDash([]);
      P.fillStrokeRounded(ctx, 180, 456, 16, 78, 6, '#fffdf7', INK, 1.8);
    });

    if (plot.teethBrushed && plot.hasBedtimeBook && !plot.storyRead) {
      P.drawSparkles(ctx, 232, 455, 62, t);
    }

    // Mom sitting/standing lovingly beside the bed reading bedtime story!
    if (World && World.isCharacterInRoom(state, 'mom', 'bedroom_night')) {
      const mc = state.characters.mom;
      const mx = mc && mc.x != null ? mc.x : 445;
      const mFace = mc && mc.faceDir != null ? mc.faceDir : -1;
      const mPose = (mc && mc.pose) || 'idle';
      Chars.drawCharacterWithSkinMagic(ctx, state, 'mom', mx, C.WALK_Y, t, function () {
        Chars.drawMom(ctx, mx, C.WALK_Y, mFace, mPose, t, {
          state: state,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'mom') : null
        });
      });
      // Open storybook floating warmly in Mom's hands while she reads!
      if (plot.readingStory) {
        Props.drawStorybook(ctx, mx - 38, C.WALK_Y - 126 + Math.sin(t * 2.2) * 2, 0.68);
      }
    }

    // Gentle sleepy Zzz & dream stars floating up once Lydia falls asleep!
    if (plot.sleeping || plot.sleepDim > 0.02) {
      const dim = Math.min(0.58, plot.sleepDim || 0);
      ctx.fillStyle = 'rgba(18, 22, 54, ' + dim.toFixed(3) + ')';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      // Floating glowing Zzz + golden dream stars
      ctx.save();
      ctx.font = '800 26px ' + C.FONT_FAMILY;
      ctx.textAlign = 'center';
      for (let zi = 0; zi < 3; zi++) {
        const zp = ((t * 0.45 + zi * 0.33) % 1);
        const zx = 212 + Math.sin(zp * 5 + zi) * 18 + zi * 12;
        const zy = 410 - zp * 130;
        const za = Math.sin(zp * Math.PI);
        ctx.globalAlpha = za * 0.92;
        ctx.fillStyle = '#ffe994';
        ctx.fillText(zi === 1 ? 'Z' : 'z', zx, zy);
        P.drawFourPointStar(ctx, zx + 26, zy - 12, 6 * za + 2, '#fff5c4');
      }
      ctx.restore();
    }
  }

  /* -------------------------------------------------------------
   * ROOM 3: Cozy Bubble Bathroom (Toothbrushing Routine!)
   * ----------------------------------------------------------- */
  function drawBathroom(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const P = window.LydiaGame.Art.Primitives;
    const Props = window.LydiaGame.Art.Props;
    const plot = state.plot || {};

    // Pastel aqua-cream checkered bathroom wall tiles
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 520);
    wallGrad.addColorStop(0, '#ddf0f5');
    wallGrad.addColorStop(1, '#eef6f8');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, WIDTH, 520);
    // Lower tile wainscot
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 34; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#f8fcfe' : '#cde7ef';
        ctx.fillRect(c * 38, 355 + r * 34, 38, 34);
      }
    }
    ctx.strokeStyle = '#9ec6d4';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 355); ctx.lineTo(WIDTH, 355); ctx.stroke();

    // Pastel tiled floor + cloud-shaped bathmat
    P.drawTileFloor(ctx, 520, '#e3f0f4', '#cde1e8');
    P.drawCeilingLamp(ctx, 525, 38, '#8ecae6');
    P.drawCeilingLamp(ctx, 990, 38, '#f5c2a8');

    // Fluffy cloud bathmat under sink
    ctx.save();
    ctx.fillStyle = '#fff9f2';
    ctx.strokeStyle = '#b4cfd9';
    ctx.lineWidth = 2.2;
    const matPuffs = [[465, 594, 34], [520, 590, 42], [575, 594, 34], [492, 602, 32], [548, 602, 32]];
    P.drawCircleCluster(ctx, matPuffs, '#b4cfd9', 2.4);
    P.drawCircleCluster(ctx, matPuffs, '#fffaf3', 0);
    ctx.restore();

    // Left unified door back to bedroom (hitbox {44,222,130,300})
    Props.drawInteriorDoor(ctx, 44, 222, 130, 300, '#c7a4c9', 'right');
    if (plot.teethBrushed) {
      P.drawSparkles(ctx, 110, 355, 52, t);
    }

    // Arched Brass Vanity Mirror & Pearl Wall Sconces (hitbox {446,125,152,190})
    [422, 622].forEach(function (sx) {
      const sg = ctx.createRadialGradient(sx, 218, 4, sx, 218, 52);
      sg.addColorStop(0, 'rgba(255, 240, 178, 0.5)');
      sg.addColorStop(1, 'rgba(255, 240, 178, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sx, 218, 52, 0, Math.PI * 2); ctx.fill();
      P.fillStrokeRounded(ctx, sx - 5, 224, 10, 16, 4, '#d8a84e', INK, 1.5);
      ctx.fillStyle = '#fff9dc';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(sx, 216, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    P.drawClippedShape(ctx, function () {
      P.archPath(ctx, 452, 130, 140, 180, 70);
    }, '#e2b659', INK, 2.4, function () {
      ctx.fillStyle = '#f5d27b';
      ctx.fillRect(452, 130, 70, 180);
    });
    P.drawClippedShape(ctx, function () {
      P.archPath(ctx, 462, 140, 120, 160, 60);
    }, '#d9f2fa', INK, 1.8, function () {
      const mg = ctx.createLinearGradient(462, 140, 582, 300);
      mg.addColorStop(0, '#f3fbff');
      mg.addColorStop(0.55, '#d5eef8');
      mg.addColorStop(1, '#c3e2ef');
      ctx.fillStyle = mg;
      ctx.fillRect(462, 140, 120, 160);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.beginPath();
      ctx.moveTo(476, 140); ctx.lineTo(504, 140);
      ctx.lineTo(472, 300); ctx.lineTo(454, 300);
      ctx.closePath(); ctx.fill();
    });

    // Porcelain Pedestal Sink + Chrome Faucet + Pink Toothbrush Cup (hitbox {425,335,195,215})
    P.drawShadowEllipse(ctx, 522, 558, 72, 11, 0.18);
    // Pedestal column
    P.fillStrokeRounded(ctx, 494, 422, 56, 132, 10, '#f6f9fb', INK, 2.2);
    P.fillStrokeRounded(ctx, 480, 538, 84, 18, 6, '#eef4f7', INK, 2.0);
    // Basin bowl
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(436, 386);
      ctx.lineTo(608, 386);
      ctx.quadraticCurveTo(604, 434, 522, 434);
      ctx.quadraticCurveTo(440, 434, 436, 386);
      ctx.closePath();
    }, '#ffffff', INK, 2.3, function () {
      ctx.fillStyle = '#ddeaf0';
      ctx.fillRect(436, 412, 172, 24);
    });
    P.fillStrokeRounded(ctx, 428, 378, 188, 12, 6, '#ffffff', INK, 2.2);
    // Curved chrome faucet
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(522, 378); ctx.quadraticCurveTo(522, 344, 538, 356);
    ctx.stroke();
    ctx.strokeStyle = '#d4dde4';
    ctx.lineWidth = 4.5;
    ctx.stroke();
    // Toothbrush & mint toothpaste cup on right of sink!
    if (!plot.teethBrushed) {
      P.drawSparkles(ctx, 578, 355, 42, t);
    }
    ctx.save();
    ctx.translate(578, 376);
    // Pink toothbrush sticking out
    ctx.save();
    ctx.rotate(-0.22);
    P.fillStrokeRounded(ctx, -3, -38, 6, 26, 2.5, '#f28aa8', INK, 1.4);
    P.fillStrokeRounded(ctx, -3, -43, 8, 7, 2, '#e8fbff', INK, 1.2);
    ctx.restore();
    // Mint toothpaste tube
    ctx.save();
    ctx.rotate(0.2);
    P.fillStrokeRounded(ctx, 0, -34, 9, 22, 3, '#7cc9b6', INK, 1.4);
    ctx.restore();
    // Pastel ceramic cup
    P.fillStrokeRounded(ctx, -11, -18, 22, 20, 5, '#ffe8b6', INK, 1.7);
    ctx.restore();
    // Cute wooden toddler step stool tucked in front-left of sink
    P.fillStrokeRounded(ctx, 434, 526, 62, 12, 4, '#d9a673', INK, 1.8);
    P.fillStrokeRounded(ctx, 442, 538, 10, 22, 3, '#b88256', INK, 1.6);
    P.fillStrokeRounded(ctx, 478, 538, 10, 22, 3, '#b88256', INK, 1.6);

    // Towel Rail with fluffy peach & mint towels
    P.fillStrokeRounded(ctx, 676, 336, 114, 7, 3.5, '#d8a84e', INK, 1.6);
    P.fillStrokeRounded(ctx, 690, 340, 38, 66, 6, '#f6c2b0', INK, 1.9);
    P.fillStrokeRounded(ctx, 738, 340, 38, 58, 6, '#a8d8c8', INK, 1.9);

    // Cozy Clawfoot Bubble Bathtub + Yellow Rubber Ducky (hitbox {835,365,345,190})
    P.drawShadowEllipse(ctx, 1005, 558, 162, 16, 0.2);
    // Frothy tub bubbles & floating yellow rubber ducky
    const tubBubbles = [
      [885, 424, 24], [928, 418, 28], [974, 420, 26], [1024, 418, 29],
      [1074, 422, 26], [1118, 426, 22], [952, 408, 18], [1048, 406, 20]
    ];
    P.drawCircleCluster(ctx, tubBubbles, '#9fd0e2', 2);
    P.drawCircleCluster(ctx, tubBubbles, '#f7fdff', 0);
    // Yellow Rubber Ducky bobbing in bubbles!
    const duckY = 408 + Math.sin(t * 2.8) * 3;
    ctx.save();
    ctx.translate(1012, duckY);
    ctx.fillStyle = '#ffd54f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(0, 6, 17, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-9, -6, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f08642';
    ctx.beginPath(); ctx.ellipse(-19, -5, 5.5, 3.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-12, -8, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Sculpted white porcelain clawfoot tub body
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(846, 430);
      ctx.lineTo(1164, 430);
      ctx.quadraticCurveTo(1160, 536, 1094, 536);
      ctx.lineTo(916, 536);
      ctx.quadraticCurveTo(850, 536, 846, 430);
      ctx.closePath();
    }, '#ffffff', INK, 2.5, function () {
      const tg = ctx.createLinearGradient(0, 430, 0, 536);
      tg.addColorStop(0, '#ffffff');
      tg.addColorStop(0.7, '#eef6fa');
      tg.addColorStop(1, '#d3e4ec');
      ctx.fillStyle = tg;
      ctx.fillRect(846, 430, 318, 106);
    });
    P.fillStrokeRounded(ctx, 836, 422, 338, 15, 7, '#ffffff', INK, 2.3);
    // Brass claw feet
    [906, 1104].forEach(function (fx) {
      P.fillStrokeRounded(ctx, fx - 12, 534, 24, 18, 7, '#e2b659', INK, 1.8);
    });

    // Floating soap bubbles drifting playfully above the tub
    for (let i = 0; i < 6; i++) {
      const p = ((t * 0.25 + i * 0.17) % 1);
      const bx = 900 + i * 42 + Math.sin(t * 2 + i) * 14;
      const by = 400 - p * 165;
      const br = 5 + (i % 3) * 3;
      ctx.save();
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.78;
      ctx.fillStyle = 'rgba(224, 248, 255, 0.55)';
      ctx.strokeStyle = '#92d2ea';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }

  function render(ctx, state, t) {
    if (state.currentRoom === 'bedroom_night') drawBedroomNight(ctx, state, t);
    else if (state.currentRoom === 'bathroom') drawBathroom(ctx, state, t);
    else drawDiningKitchen(ctx, state, t);
  }

  window.LydiaGame.Scenes.Level4Home = {
    render: render
  };
})();
