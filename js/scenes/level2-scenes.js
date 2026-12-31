(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Scenes = window.LydiaGame.Scenes || {};

  function getTimeOfDay(state) {
    const stage = state.plot ? state.plot.stage : 'maze';
    if (stage === 'pack_up') return 'sunset';
    if (stage === 'playground') return 'afternoon';
    if (stage === 'art_class' || stage === 'lunch_time') return 'noon';
    return 'morning';
  }

  function drawSunlitArchExit(ctx, x, y, w, h, tod, t, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const o = opts || {};
    const frameFill = o.frameFill || '#fff7ec';
    const frameR = o.frameRadius != null ? o.frameRadius : 14;
    const padX = o.padX != null ? o.padX : 16;
    const padTop = o.padTop != null ? o.padTop : 18;
    const ix = x + padX;
    const iy = y + padTop;
    const iw = w - padX * 2;
    const ih = h - padTop;
    const archR = o.archRadius != null ? o.archRadius : Math.min(46, iw / 2);

    P.fillStrokeRounded(ctx, x, y, w, h, frameR, frameFill, INK, 2.6);
    ctx.save();
    P.archPath(ctx, ix, iy, iw, ih, archR);
    ctx.clip();
    P.drawSkyAndClouds(ctx, ix, iy, iw, ih * (o.skyRatio || 0.65), tod, t, { showSun: false });
    if (o.foliage) {
      ctx.fillStyle = o.foliageColor;
      o.foliage.forEach(function (f) {
        ctx.beginPath();
        ctx.arc(ix + f[0], iy + f[1], f[2], 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      ctx.fillStyle = tod === 'sunset' ? '#658b52' : '#5e9e66';
      ctx.beginPath();
      ctx.arc(ix + iw * 0.22, iy + ih * 0.56, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ix + iw * 0.82, iy + ih * 0.52, 40, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = o.grassColor || (tod === 'sunset' ? '#7ea368' : '#8ac57d');
    ctx.fillRect(ix, iy + (o.grassTop != null ? o.grassTop : ih * 0.6), iw, o.grassH != null ? o.grassH : ih * 0.4);
    if (o.curvedPath) {
      ctx.fillStyle = '#e3d9c6';
      ctx.beginPath();
      ctx.moveTo(ix + 26, iy + ih);
      ctx.quadraticCurveTo(ix + 64, iy + 196, ix + 76, iy + 158);
      ctx.lineTo(ix + 102, iy + 158);
      ctx.quadraticCurveTo(ix + 112, iy + 198, ix + 146, iy + ih);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = '#ddd3c0';
      ctx.beginPath();
      ctx.moveTo(ix + iw * 0.14, iy + ih);
      ctx.lineTo(ix + iw * 0.36, iy + ih * 0.64);
      ctx.lineTo(ix + iw * 0.64, iy + ih * 0.64);
      ctx.lineTo(ix + iw * 0.86, iy + ih);
      ctx.closePath();
      ctx.fill();
    }
    if (o.showIronGate) {
      ctx.strokeStyle = '#3c4552';
      ctx.lineWidth = 3;
      for (let bar = 0; bar < 3; bar++) {
        ctx.beginPath();
        ctx.moveTo(ix + 8 + bar * 9, iy + 102);
        ctx.lineTo(ix + 8 + bar * 9, iy + ih);
        ctx.moveTo(ix + iw - 8 - bar * 9, iy + 102);
        ctx.lineTo(ix + iw - 8 - bar * 9, iy + ih);
        ctx.stroke();
      }
    }
    ctx.restore();
    P.archPath(ctx, ix, iy, iw, ih, archR);
    ctx.strokeStyle = INK;
    ctx.lineWidth = o.innerStrokeW || 2.2;
    ctx.stroke();
  }

  function drawWhiteboard(ctx, x, y, w, h, trayX, trayY, trayW, title, subtitle, titleColor, subColor, titleOffsetY, subOffsetY) {
    const C = window.LydiaGame.Constants;
    const P = window.LydiaGame.Art.Primitives;
    const cx = x + w / 2;
    P.fillStrokeRounded(ctx, x, y, w, h, 8, '#ffffff', '#8f7058', 5);
    P.fillStrokeRounded(ctx, trayX, trayY, trayW, 10, 3, '#b6835a', C.INK, 1.6);
    ctx.fillStyle = titleColor;
    ctx.font = '800 22px ' + C.FONT_FAMILY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, cx, y + titleOffsetY);
    ctx.font = '700 15px ' + C.FONT_FAMILY;
    ctx.fillStyle = subColor;
    ctx.fillText(subtitle, cx, y + subOffsetY);
  }

  function drawStorageCabinet(ctx, cfg) {
    const C = window.LydiaGame.Constants;
    const P = window.LydiaGame.Art.Primitives;
    const cx = cfg.x + cfg.w / 2;
    P.drawShadowEllipse(ctx, cfg.shadowX, 556, cfg.shadowRx, 10, 0.16);
    P.fillStrokeRounded(ctx, cfg.x, cfg.y, cfg.w, cfg.h, 8, cfg.bodyFill, C.INK, 2.5);
    P.drawLabelBox(ctx, cfg.plaqueX, cfg.plaqueY, cfg.plaqueW, cfg.plaqueH, cfg.label, {
      radius: 6, fill: '#fbf5e8', stroke: C.INK, lw: 1.8, font: '800 15px ' + C.FONT_FAMILY
    });
    P.fillStrokeRounded(ctx, cfg.nicheX, cfg.nicheY, cfg.nicheW, cfg.nicheH, 6, cfg.nicheFill, C.INK, 2);
  }

  function drawBulletinBoard(ctx, x, y, w, h) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    P.fillStrokeRounded(ctx, x, y, w, h, 8, '#b6835a', INK, 2.2);
    P.fillStrokeRounded(ctx, x + 8, y + 8, w - 16, h - 16, 4, '#c99c6e', null);
    // Cute pinned posters
    P.fillStrokeRounded(ctx, x + 16, y + 16, 36, 44, 3, '#fffdf5', INK, 1.3);
    ctx.fillStyle = '#e06d53';
    ctx.beginPath();
    ctx.arc(x + 34, y + 18, 3, 0, Math.PI * 2);
    ctx.fill();
    P.fillStrokeRounded(ctx, x + 60, y + 20, 42, 34, 3, '#d7ecfa', INK, 1.3);
    ctx.fillStyle = '#f2b84b';
    ctx.beginPath();
    ctx.arc(x + 81, y + 22, 3, 0, Math.PI * 2);
    ctx.fill();
    if (w > 125) {
      P.fillStrokeRounded(ctx, x + 108, y + 16, 32, 42, 3, '#fce6c2', INK, 1.3);
      ctx.fillStyle = '#5fb3a9';
      ctx.beginPath();
      ctx.arc(x + 124, y + 18, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* -------------------------------------------------------------
   * ROOM 1: Dropoff (School curb + gate + Mom's car + Ms. Meng)
   * ----------------------------------------------------------- */
  function drawDropoff(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const HEIGHT = C.HEIGHT;
    const P = window.LydiaGame.Art.Primitives;
    const Props = window.LydiaGame.Art.Props;
    const Chars = window.LydiaGame.Art.Characters;
    const tod = getTimeOfDay(state);
    const pal = P.getSkyPalette(tod);
    const plot = state.plot || {};

    P.drawSkyAndClouds(ctx, 0, 0, WIDTH, 470, tod, t);

    // Soft distant hills & trees
    ctx.fillStyle = tod === 'sunset' ? '#7d9b67' : '#85be79';
    ctx.fillRect(0, 395, WIDTH, 110);
    ctx.fillStyle = tod === 'sunset' ? '#5e8152' : '#5e9d67';
    [115, 295, 495, 965, 1215].forEach(function (tx, i) {
      ctx.beginPath();
      ctx.arc(tx, 358 - (i % 2) * 16, 62 + (i % 2) * 12, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = tod === 'sunset' ? '#749860' : '#74b378';
    [135, 310, 515, 980].forEach(function (tx, i) {
      ctx.beginPath();
      ctx.arc(tx, 344 - (i % 2) * 14, 42, 0, Math.PI * 2);
      ctx.fill();
    });

    // School building drawn BEHIND the brick fence so it grounds naturally!
    // Flagpole left of building
    ctx.strokeStyle = '#6c737d';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(575, 140);
    ctx.lineTo(575, 340);
    ctx.stroke();
    ctx.fillStyle = '#e06d53';
    ctx.beginPath();
    ctx.moveTo(577, 145);
    ctx.quadraticCurveTo(598, 140 + Math.sin(t * 3) * 4, 622, 152);
    ctx.lineTo(577, 170);
    ctx.closePath();
    ctx.fill();

    // Main school building facade
    P.fillStrokeRounded(ctx, 636, 184, 368, 178, 6, '#f6e8d5', INK, 2.4);
    ctx.fillStyle = '#c86c58';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(614, 188);
    ctx.lineTo(820, 112);
    ctx.lineTo(1026, 188);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cute gable clock
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.arc(820, 154, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(820, 154);
    ctx.lineTo(820, 145);
    ctx.moveTo(820, 154);
    ctx.lineTo(827, 156);
    ctx.stroke();
    // Building windows with mullions
    for (let i = 0; i < 4; i++) {
      const bwx = 668 + i * 78;
      P.fillStrokeRounded(ctx, bwx, 218, 48, 58, 6, tod === 'sunset' ? '#ffe099' : '#cfeaf7', INK, 2);
      ctx.strokeStyle = '#fffaf0';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(bwx + 24, 220);
      ctx.lineTo(bwx + 24, 274);
      ctx.moveTo(bwx + 2, 248);
      ctx.lineTo(bwx + 46, 248);
      ctx.stroke();
    }

    // School brick fence drawn IN FRONT of building base
    P.fillStrokeRounded(ctx, 0, 336, 1024, 146, 0, '#d98f75', INK, 2.4);
    // Subtle brick courses
    ctx.strokeStyle = 'rgba(130, 68, 50, 0.22)';
    ctx.lineWidth = 1.4;
    for (let by = 362; by < 480; by += 26) {
      ctx.beginPath();
      ctx.moveTo(0, by);
      ctx.lineTo(1022, by);
      ctx.stroke();
      const off = ((by / 26) % 2) * 32;
      for (let bx = off; bx < 1022; bx += 64) {
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx, by + 26);
        ctx.stroke();
      }
    }
    // Stone coping cap along top of fence
    P.fillStrokeRounded(ctx, -4, 326, 1028, 16, 4, '#f5ede0', INK, 2.2);

    // Grand entrance archway on right (matches hitbox {1018,210,220,274})
    drawSunlitArchExit(ctx, 1018, 210, 220, 274, tod, t, {
      frameFill: '#f5ede0', frameRadius: 10, padX: 26, padTop: 16, archRadius: 54,
      skyRatio: 0.62,
      foliageColor: tod === 'sunset' ? '#638850' : '#5f9e66',
      foliage: [[34, 150, 44], [136, 144, 48]],
      grassColor: tod === 'sunset' ? '#7fa468' : '#8cc27a',
      grassTop: 156, grassH: 110,
      curvedPath: true, showIronGate: true, innerStrokeW: 2.4
    });

    // Cheerful school name plaque above gate
    P.drawLabelBox(ctx, 1022, 166, 212, 48, '阳光小学', {
      radius: 12, fill: '#e06d53', stroke: INK, lw: 2.6, textColor: '#fffaf0',
      font: '800 22px ' + C.FONT_FAMILY, textOffsetY: 1
    });

    // Sidewalk, curb & asphalt drop-off lane
    ctx.fillStyle = '#e6ded0';
    ctx.fillRect(0, 482, WIDTH, 90);
    ctx.strokeStyle = 'rgba(110, 96, 80, 0.22)';
    ctx.lineWidth = 1.6;
    for (let sx = 0; sx < WIDTH; sx += 110) {
      ctx.beginPath();
      ctx.moveTo(sx, 482);
      ctx.lineTo(sx - 18, 566);
      ctx.stroke();
    }
    ctx.fillStyle = '#d9b54f';
    ctx.fillRect(0, 566, WIDTH, 10);
    ctx.fillStyle = '#6f7782';
    ctx.fillRect(0, 576, WIDTH, HEIGHT - 576);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    for (let lx = 20; lx < WIDTH; lx += 120) {
      ctx.fillRect(lx, 650, 62, 7);
    }

    // Diagonal light
    P.drawSunbeam(ctx, 680, 0, 1160, 640, -180, pal.beam, pal.beamAlpha);

    // Parent's car (single-location check via World registry; Dad replaces Mom when classic skin in pack_up)
    const Skel = window.LydiaGame.Skeleton;
    const World = window.LydiaGame.World;
    const momHere = !World || !state.characters ? (plot.dropoffCarVisible || plot.stage === 'pack_up') : World.isCharacterInRoom(state, 'mom', 'dropoff');
    const dadHere = Boolean(World && state.characters && World.isCharacterInRoom(state, 'dad', 'dropoff'));
    const ending = state.ending || {};
    const dadInCar = dadHere && (
      ending.parentInCar != null && state.phase === 'ending'
        ? Boolean(ending.parentInCar)
        : ((state.phase === 'ending' && (ending.stage === 'boardCar' || ending.stage === 'driveAway')) || state.phase === 'complete')
    );
    const carVisible = momHere || dadHere || plot.dropoffCarDeparting || state.phase === 'ending';
    const momSpeech = Skel ? Skel.getSpeakerSpeech(state, 'mom') : null;
    const dadSpeech = Skel ? Skel.getSpeakerSpeech(state, 'dad') : null;
    const carDriver = dadHere ? (dadInCar ? 'dad' : null) : 'mom';
    if (carVisible) {
      const bouncing = ending.stage === 'driveAway' || plot.dropoffCarDeparting;
      Props.drawFamilyCar(ctx, {
        x: 26,
        y: 542,
        scale: 1,
        offsetX: plot.carOffsetX || 0,
        doorOpen: ending.doorOpen || 0,
        frontDoorOpen: ending.frontDoorOpen || 0,
        headlightsOn: Boolean(ending.headlightsOn) || tod === 'sunset',
        driver: carDriver,
        state: state,
        driverSpeech: carDriver === 'dad' ? dadSpeech : momSpeech,
        lydiaInCar: state.lydia.animState === 'inCar' || state.phase === 'complete',
        t: t,
        bouncing: bouncing
      });
    }

    // Dad stands/walks beside the car during classic-skin dismissal until boarding
    if (dadHere && !dadInCar && Chars && typeof Chars.drawDad === 'function') {
      const dc = state.characters && state.characters.dad;
      const dx = dc && dc.x != null ? dc.x : 616;
      const dFace = dc && dc.faceDir != null ? dc.faceDir : 1;
      const dPose = ending.parentWalking ? 'idle' : ((dc && dc.pose) || 'idle');
      Chars.drawCharacterWithSkinMagic(ctx, state, 'dad', dx, C.WALK_Y, t, function () {
        Chars.drawDad(ctx, dx, C.WALK_Y, dFace, dPose, t, {
          state: state,
          speech: dadSpeech,
          walking: Boolean(ending.parentWalking),
          walkPhase: ending.parentWalkPhase || 0
        });
      });
    }

    // Ms. Meng only drawn at dropoff when her global location is 'dropoff'!
    const teacherHere = !World || !state.characters ? true : World.isCharacterInRoom(state, 'teacher', 'dropoff');
    if (teacherHere) {
      const tc = state.characters && state.characters.teacher;
      const w = plot.npcWalk;
      const walking = Boolean(w && w.charId === 'teacher' && w.tag === 'teacher_to_car');
      const tx = tc && tc.x != null ? tc.x : 745;
      const tPose = walking ? 'idle' : ((tc && tc.pose) || 'wave');
      Chars.drawCharacterWithSkinMagic(ctx, state, 'teacher', tx, C.WALK_Y, t, function () {
        Chars.drawTeacherMeng(ctx, tx, C.WALK_Y, -1, tPose, t, {
          state: state,
          walking: walking,
          walkPhase: walking ? w.walkPhase : 0,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'teacher') : null
        });
      });
    }
    P.drawDustMotes(ctx, t, 460, 1180);
  }

  /* -------------------------------------------------------------
   * ROOM 2: Courtyard (Big oak tree + signpost C <- | -> D)
   * ----------------------------------------------------------- */
  function drawCourtyard(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const HEIGHT = C.HEIGHT;
    const P = window.LydiaGame.Art.Primitives;
    const Props = window.LydiaGame.Art.Props;
    const tod = getTimeOfDay(state);
    const pal = P.getSkyPalette(tod);

    P.drawSkyAndClouds(ctx, 0, 0, WIDTH, 470, tod, t);

    // Grass courtyard backdrop
    ctx.fillStyle = tod === 'sunset' ? '#81a46b' : '#8ac57d';
    ctx.fillRect(0, 400, WIDTH, 140);

    // Left sunlit garden entrance back to Dropoff (matches hitbox {30,225,155,370})
    ctx.fillStyle = tod === 'sunset' ? '#608354' : '#5f9e66';
    ctx.beginPath();
    ctx.arc(72, 365, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(158, 378, 46, 0, Math.PI * 2);
    ctx.fill();
    // Low brick campus wall & stone pillar framing left exit
    P.fillStrokeRounded(ctx, -4, 402, 166, 98, 0, '#d98f75', INK, 2.2);
    P.fillStrokeRounded(ctx, -4, 394, 170, 12, 3, '#f5ede0', INK, 2);
    P.fillStrokeRounded(ctx, 152, 366, 36, 134, 6, '#f5ede0', INK, 2.2);

    // C-wing school building neatly framing the C-wing Archway
    P.fillStrokeRounded(ctx, 206, 212, 276, 288, 4, '#f3e5cf', INK, 2.4);
    ctx.fillStyle = '#c86c58';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(188, 214);
    ctx.lineTo(206, 154);
    ctx.lineTo(482, 154);
    ctx.lineTo(500, 214);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // FIXED C-wing Archway (flat bottom flush with walkway, matching hitbox {250,230,175,300})
    ctx.save();
    P.archPath(ctx, 250, 232, 175, 268, 86);
    ctx.fillStyle = '#fff7ec';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Inner hallway corridor peek inside arch
    P.archPath(ctx, 266, 250, 143, 250, 71);
    ctx.clip();
    ctx.fillStyle = '#d4e0ea';
    ctx.fillRect(266, 250, 143, 200);
    ctx.fillStyle = '#b7c7d6';
    ctx.fillRect(266, 430, 143, 72);
    // Warm inner hallway doorway hint
    P.fillStrokeRounded(ctx, 304, 336, 66, 114, 6, '#8da7bd', INK, 1.8);
    ctx.restore();
    P.archPath(ctx, 266, 250, 143, 250, 71);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // C-wing sign plaque (door matches hitbox {250,232,175,268})
    P.drawLabelBox(ctx, 258, 184, 160, 38, '← C 区走廊', {
      radius: 10, fill: '#5a6e94', stroke: INK, lw: 2.2, textColor: '#fffaf0',
      font: '800 18px ' + C.FONT_FAMILY, textOffsetY: 1
    });

    // Big Oak Tree right-center behind flowerbed
    P.drawShadowEllipse(ctx, 885, 514, 134, 20, 0.2);
    P.fillStrokeRounded(ctx, 848, 240, 74, 262, 14, '#8f6241', INK, 2.6);
    // Bark texture lines
    ctx.strokeStyle = 'rgba(59, 46, 53, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(868, 290);
    ctx.lineTo(864, 465);
    ctx.moveTo(898, 270);
    ctx.lineTo(902, 445);
    ctx.stroke();

    // Multi-layered oak foliage canopy (zero spiderweb lines!)
    const oakBase = [[810, 222, 81], [960, 226, 77], [885, 166, 97], [760, 270, 55], [1015, 274, 53]];
    P.drawCircleCluster(ctx, oakBase, INK, 3);
    P.drawCircleCluster(ctx, oakBase, tod === 'sunset' ? '#568049' : '#4a8a56', 0);
    P.drawCircleCluster(ctx, [[816, 212, 68], [952, 216, 64], [885, 158, 82], [770, 258, 42]], tod === 'sunset' ? '#6c9c56' : '#5fa068', 0);
    P.drawCircleCluster(ctx, [[854, 134, 44], [924, 164, 38], [796, 194, 34]], tod === 'sunset' ? '#88b46d' : '#7ec181', 0);

    // Paved courtyard walkway
    ctx.fillStyle = '#ddd3c0';
    ctx.fillRect(0, 500, WIDTH, HEIGHT - 500);
    ctx.strokeStyle = 'rgba(110, 96, 80, 0.25)';
    ctx.lineWidth = 2;
    for (let x = 0; x < WIDTH; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, 500);
      ctx.lineTo(x - 30, HEIGHT);
      ctx.stroke();
    }

    // Wooden Campus Signpost (matches hitbox {560,315,170,175})
    Props.drawSignpost(ctx, 645, 522);

    // Colorful Flowerbed (matches hitbox {790,410,190,130})
    P.fillStrokeRounded(ctx, 788, 456, 194, 72, 18, '#c6986d', INK, 2.4);
    P.fillStrokeRounded(ctx, 798, 464, 174, 52, 12, '#6a4b38', null);
    const fColors = ['#f2b84b', '#e06d53', '#fff7d4', '#f49bb4'];
    for (let i = 0; i < 7; i++) {
      const fx = 816 + i * 23;
      const fy = 452 - (i % 2) * 14 + Math.sin(t * 2.2 + i) * 1.8;
      ctx.strokeStyle = '#509457';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(fx, 476);
      ctx.lineTo(fx, fy);
      ctx.stroke();
      ctx.fillStyle = fColors[i % fColors.length];
      ctx.beginPath();
      ctx.arc(fx, fy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c98c24';
      ctx.beginPath();
      ctx.arc(fx, fy, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    const plot = state.plot || {};
    if (plot.stage === 'maze' && !plot.pickedBook) {
      P.drawSparkles(ctx, 500, 568, 46, t);
      Props.drawStorybook(ctx, 500, 574, 1.0, { onGround: true });
    }

    P.drawSunbeam(ctx, 640, 0, 1080, 620, -180, pal.beam, pal.beamAlpha);
    P.drawDustMotes(ctx, t, 360, 1120);
  }

  /* -------------------------------------------------------------
   * ROOM 3 & 4: Corridors (West C-wing & East D-wing)
   * ----------------------------------------------------------- */
  function drawCorridorWest(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const P = window.LydiaGame.Art.Primitives;
    const Props = window.LydiaGame.Art.Props;
    const tod = getTimeOfDay(state);

    // Soft blue-cream corridor wall + wainscoting + tile floor
    P.drawWainscotedWall(ctx, { wallFill: '#dde7ef', wainscotColor: '#f5ede0', trimColor: '#c9bfae', trimWidth: 2.5, splitY: 385 });
    P.drawTileFloor(ctx, 520, '#c9d7e2', '#b9cad7');

    // Warm hallway ceiling lamps
    P.drawCeilingLamp(ctx, 210, 38, '#7ca0b8');
    P.drawCeilingLamp(ctx, 880, 38, '#7ca0b8');

    // Wall bulletin board on left
    drawBulletinBoard(ctx, 52, 260, 146, 98);

    // Corridor banner
    P.drawLabelBox(ctx, 405, 86, 250, 44, 'C 区走廊（图书/音乐）', {
      radius: 14, fill: '#5a6e94', stroke: INK, lw: 2.2, textColor: '#fffaf0',
      font: '800 20px ' + C.FONT_FAMILY, textOffsetY: 1
    });

    // Doors C4 & C5 with legible subtitles + window icons!
    Props.drawSchoolDoor(ctx, 255, 235, 165, 290, 'C4', '图书角', '#7ca0b8', false, 'books');
    Props.drawSchoolDoor(ctx, 600, 235, 165, 290, 'C5', '音乐室', '#a18ab5', false, 'music');

    // Student lockers right of C5
    P.fillStrokeRounded(ctx, 830, 315, 160, 206, 6, '#8eaab8', INK, 2.2);
    for (let i = 0; i < 3; i++) {
      const lx = 840 + i * 48;
      P.fillStrokeRounded(ctx, lx, 326, 44, 184, 3, '#9db7c4', INK, 1.6);
      // Vent slits & handle
      ctx.strokeStyle = '#536c7a';
      ctx.lineWidth = 1.6;
      for (let v = 0; v < 3; v++) {
        ctx.beginPath();
        ctx.moveTo(lx + 10, 342 + v * 6);
        ctx.lineTo(lx + 34, 342 + v * 6);
        ctx.stroke();
      }
      P.fillStrokeRounded(ctx, lx + 30, 406, 6, 18, 2, '#fbf5e8', INK, 1.2);
    }

    // Sunlit archway exit back to Courtyard
    drawSunlitArchExit(ctx, 1062, 218, 166, 304, tod, t);
  }

  function drawCorridorEast(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const P = window.LydiaGame.Art.Primitives;
    const Props = window.LydiaGame.Art.Props;
    const tod = getTimeOfDay(state);
    const plot = state.plot || {};

    P.drawWainscotedWall(ctx, { wallFill: '#f2e8d4', wainscotColor: '#fbf4e6', trimColor: '#d8cbb4', trimWidth: 2.5, splitY: 385 });
    P.drawTileFloor(ctx, 520, '#e0d6c2', '#d4c9b2');

    P.drawCeilingLamp(ctx, 310, 38, '#e8b974');
    P.drawCeilingLamp(ctx, 940, 38, '#e8b974');

    P.drawLabelBox(ctx, 515, 84, 240, 44, 'D 区走廊 · 找找 D8!', {
      radius: 14, fill: '#e06d53', stroke: INK, lw: 2.2, textColor: '#fffaf0',
      font: '800 20px ' + C.FONT_FAMILY, textOffsetY: 1
    });

    // Sunlit archway exit left back to Courtyard
    drawSunlitArchExit(ctx, 42, 218, 152, 304, tod, t);

    // Doors D6, D7, D8!
    Props.drawSchoolDoor(ctx, 280, 235, 165, 290, 'D6', '科学室', '#7ab093', false, 'science');
    const d7Closed = plot.stage === 'playground' || plot.stage === 'pack_up';
    Props.drawSchoolDoor(
      ctx,
      585,
      235,
      165,
      290,
      'D7',
      d7Closed ? '去操场啦' : 'Ms. Sonali',
      d7Closed ? '#9aaab8' : '#86a7c4',
      false,
      'blocks'
    );
    if (plot.stage === 'maze' && plot.pickedBook && !plot.returnedBook) {
      P.drawSparkles(ctx, 667, 368, 86, t);
    }
    if (plot.stage === 'maze' && plot.returnedBook) {
      P.drawSparkles(ctx, 987, 360, 96, t);
    }
    Props.drawSchoolDoor(ctx, 895, 225, 185, 300, 'D8 ★', 'Lydia 的教室', '#e07a5f', true, 'sunflower');
  }

  /* -------------------------------------------------------------
   * ROOM 4B: D7 Classroom (Ms. Sonali, Sherry & Joyce)
   * ----------------------------------------------------------- */
  function drawClassroomD7(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const P = window.LydiaGame.Art.Primitives;
    const Props = window.LydiaGame.Art.Props;
    const Chars = window.LydiaGame.Art.Characters;
    const tod = getTimeOfDay(state);
    const pal = P.getSkyPalette(tod);

    // Warm lavender-cream walls + wood floor
    P.drawWainscotedWall(ctx, { wallFill: '#f2eef7', wainscotColor: '#dfd8ea', trimColor: '#c5bad6', trimWidth: 2.5, splitY: 392 });
    P.drawWoodFloor(ctx, 520);

    P.drawCeilingLamp(ctx, 535, 34, '#b8a4d4');
    P.drawCeilingLamp(ctx, 960, 34, '#b8a4d4');
    P.drawBunting(ctx, 180, 1140, 68, 42);

    // Left door back to D-wing corridor
    Props.drawInteriorDoor(ctx, 36, 220, 128, 302, '#86a7c4', 'right');

    // Clipped sunlit window (no overflowing clouds/sun!)
    P.drawClippedWindow(ctx, 225, 126, 230, 142, tod, t, { crossBar: false });
    P.drawSunbeam(ctx, 240, 140, 440, 620, -100, pal.beam, pal.beamAlpha);

    // Whiteboard: D7 班 · Ms. Sonali
    drawWhiteboard(ctx, 560, 124, 300, 136, 646, 258, 128, 'D7 班 · Ms. Sonali', '积木与绘本教室', '#6c4d7a', '#9b5b82', 48, 92);

    // Grounded wooden bookshelf positioned cleanly between Sherry & Joyce (no floating / no label collision!)
    P.drawShadowEllipse(ctx, 568, 524, 62, 9, 0.16);
    P.fillStrokeRounded(ctx, 514, 314, 108, 206, 6, '#b6835a', INK, 2.2);
    const bkCols = ['#e06d53', '#f2b84b', '#5fb3a9', '#9e8ac7', '#5d86ad'];
    for (let r = 0; r < 3; r++) {
      const sy = 326 + r * 62;
      P.fillStrokeRounded(ctx, 522, sy, 92, 50, 4, '#875c3c', null);
      for (let b = 0; b < 5; b++) {
        const bh = 34 + ((r + b) % 3) * 5;
        P.fillStrokeRounded(ctx, 528 + b * 16.5, sy + 48 - bh, 13, bh, 2, bkCols[(b + r) % bkCols.length], INK, 1.3);
      }
    }

    // Play mat & wooden blocks around Sherry (x=415)
    P.fillStrokeRounded(ctx, 290, 535, 224, 64, 18, '#a6d6cf', '#3d8c84', 2.4);
    P.fillStrokeRounded(ctx, 466, 522, 26, 26, 4, '#e06d53', INK, 1.8);
    P.fillStrokeRounded(ctx, 494, 530, 22, 22, 4, '#5d86ad', INK, 1.8);
    P.fillStrokeRounded(ctx, 476, 500, 24, 24, 4, '#f2b84b', INK, 1.8);

    // Cozy reading mat under Joyce (x=705)
    ctx.save();
    ctx.fillStyle = '#dfd1f0';
    ctx.strokeStyle = '#9e8ac7';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(705, 586, 86, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Characters: Sherry, Joyce, Ms. Sonali (single-location check via World registry)
    const Skel = window.LydiaGame.Skeleton;
    const World = window.LydiaGame.World;
    if (!World || !state.characters || World.isCharacterInRoom(state, 'sherry', 'classroom_d7')) {
      Chars.drawCharacterWithSkinMagic(ctx, state, 'sherry', 415, C.WALK_Y, t, function () {
        Chars.drawSherry(ctx, 415, C.WALK_Y, t, {
          state: state,
          faceDir: -1,
          holdingProp: true,
          holdingBook: Boolean(state.plot && state.plot.returnedBook),
          speech: Skel ? Skel.getSpeakerSpeech(state, 'sherry') : null
        });
      });
    }

    if (!World || !state.characters || World.isCharacterInRoom(state, 'joyce', 'classroom_d7')) {
      Chars.drawCharacterWithSkinMagic(ctx, state, 'joyce', 705, C.WALK_Y, t, function () {
        Chars.drawJoyce(ctx, 705, C.WALK_Y, t, {
          state: state,
          faceDir: -1,
          holdingProp: true,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'joyce') : null
        });
      });
    }

    if (!World || !state.characters || World.isCharacterInRoom(state, 'sonali', 'classroom_d7')) {
      Chars.drawCharacterWithSkinMagic(ctx, state, 'sonali', 985, C.WALK_Y, t, function () {
        Chars.drawMsSonali(ctx, 985, C.WALK_Y, -1, t, {
          state: state,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'sonali') : null
        });
      });
    }

    P.drawDustMotes(ctx, t, 220, 1080);
  }

  /* -------------------------------------------------------------
   * ROOM 5: D8 Classroom
   * ----------------------------------------------------------- */
  function drawClassroom(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const P = window.LydiaGame.Art.Primitives;
    const Props = window.LydiaGame.Art.Props;
    const Chars = window.LydiaGame.Art.Characters;
    const tod = getTimeOfDay(state);
    const pal = P.getSkyPalette(tod);
    const plot = state.plot || {};

    // Cozy wall & sage wainscoting + wood floor
    P.drawWainscotedWall(ctx, { wallFill: '#f8f0df', wainscotColor: '#d4e2d8', trimColor: '#b4c9ba', trimWidth: 2.5, splitY: 392 });
    P.drawWoodFloor(ctx, 520);

    P.drawCeilingLamp(ctx, 460, 36, '#e8b974');
    P.drawCeilingLamp(ctx, 920, 36, '#e8b974');

    // Left hallway door (animated open/close during D8 teacher swap)
    Props.drawInteriorDoor(ctx, 36, 220, 128, 302, '#e07a5f', 'right', plot.d8DoorOpen || 0);

    // Tall clipped sunlit classroom window reflecting time-of-day!
    P.drawClippedWindow(ctx, 215, 126, 225, 142, tod, t, { crossBar: false });
    P.drawSunbeam(ctx, 230, 140, 420, 620, -100, pal.beam, pal.beamAlpha);

    // Gallery corkboard + pinned Sunflower artwork (hitbox {520,150,115,120})
    P.fillStrokeRounded(ctx, 488, 134, 180, 152, 8, '#c79c6e', INK, 2.4);
    ctx.fillStyle = '#a3784f';
    ctx.fillRect(500, 146, 156, 128);
    ctx.fillStyle = '#fbf5e8';
    ctx.font = '700 13px ' + C.FONT_FAMILY;
    ctx.textAlign = 'center';
    ctx.fillText('作品展示墙', 578, 160);
    if (plot.wallHasArtwork) {
      if (plot.stage === 'pack_up') {
        P.drawSparkles(ctx, 578, 218, 52, t);
      }
      Props.drawSunflowerPainting(ctx, 578, 220, 0.96);
    }

    // Classroom Whiteboard
    const World = window.LydiaGame.World;
    const sarahInD8 = Boolean(World && state.characters && World.isCharacterInRoom(state, 'sarah', 'classroom'));
    const boardSub =
      plot.stage === 'put_away'
        ? '先放好书包和午饭'
        : plot.stage === 'art_class'
        ? '美术课：画太阳花'
        : plot.stage === 'lunch_time'
        ? '中午时间：吃午饭!'
        : plot.stage === 'playground'
        ? '操场时间：Playground'
        : '放学啦：带齐物品回家';
    drawWhiteboard(ctx, 688, 128, 230, 136, 742, 262, 122, sarahInD8 ? 'D8 班 · Ms. Sarah' : 'D8 班 · Ms. Meng', boardSub, '#4a607a', '#e06d53', 46, 90);

    // Cubby rack labeled Lydia (hitbox {185,315,135,245})
    drawStorageCabinet(ctx, {
      shadowX: 252, shadowRx: 68, x: 186, y: 316, w: 132, h: 236, bodyFill: '#c69368',
      plaqueX: 198, plaqueY: 330, plaqueW: 108, plaqueH: 28, label: 'Lydia 储物格',
      nicheX: 202, nicheY: 370, nicheW: 100, nicheH: 162, nicheFill: '#966b48'
    });
    if ((plot.stage === 'put_away' && !plot.cubbyHasBackpack) || (plot.stage === 'pack_up' && plot.cubbyHasBackpack)) {
      P.drawSparkles(ctx, 252, 450, 56, t);
    }
    if (plot.cubbyHasBackpack) {
      Props.drawBackpack(ctx, 252, 466, 0.9);
    }

    // Lunch Shelf (hitbox {335,330,130,225})
    drawStorageCabinet(ctx, {
      shadowX: 399, shadowRx: 65, x: 336, y: 332, w: 126, h: 220, bodyFill: '#8cb8a0',
      plaqueX: 348, plaqueY: 344, plaqueW: 102, plaqueH: 26, label: '午饭架',
      nicheX: 350, nicheY: 384, nicheW: 98, nicheH: 146, nicheFill: '#648f77'
    });
    const lunchGlow =
      (plot.stage === 'put_away' && !plot.shelfHasLunch) ||
      (plot.stage === 'lunch_time' && plot.shelfHasLunch && !plot.lunchEaten) ||
      (plot.stage === 'pack_up' && plot.shelfHasLunch);
    if (lunchGlow) {
      P.drawSparkles(ctx, 399, 455, 52, t);
    }
    if (plot.shelfHasLunch) {
      Props.drawLunchBox(ctx, 399, 460, 0.85);
    }

    // FIXED Wall-mounted floating art supply shelf (NO legs overlapping Lydia's desk!)
    P.fillStrokeRounded(ctx, 482, 408, 226, 16, 5, '#c69368', INK, 2.2);
    // Cute angled wall brackets
    ctx.fillStyle = '#9a6e4a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    [504, 672].forEach(function (bx) {
      ctx.beginPath();
      ctx.moveTo(bx, 424);
      ctx.lineTo(bx + 14, 424);
      ctx.lineTo(bx, 444);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Art paper stack (hitbox {485,345,105,90})
    if (plot.stage === 'art_class' && !plot.holding.paper && !plot.holding.artwork && !plot.wallHasArtwork) {
      P.drawSparkles(ctx, 540, 382, 46, t);
      Props.drawArtPaperStack(ctx, 536, 386, 1.0);
    }
    // Crayon box (hitbox {605,345,100,90})
    if (plot.stage === 'art_class' && !plot.holding.crayons && !plot.holding.artwork && !plot.wallHasArtwork) {
      P.drawSparkles(ctx, 650, 380, 46, t);
      Props.drawCrayonBox(ctx, 650, 385, 1.0);
    }

    // Lydia's Art Desk & wooden student chair (hitbox {525,455,155,115})
    P.drawShadowEllipse(ctx, 602, 576, 84, 11, 0.18);
    // Wooden chair tucked neatly behind desk (backrest posts + wooden seat + legs)
    P.fillStrokeRounded(ctx, 577, 456, 8, 112, 3, '#a9774d', INK, 1.8);
    P.fillStrokeRounded(ctx, 621, 456, 8, 112, 3, '#a9774d', INK, 1.8);
    P.fillStrokeRounded(ctx, 575, 458, 56, 20, 5, '#e8b974', INK, 1.9);
    P.fillStrokeRounded(ctx, 573, 524, 60, 10, 4, '#d9ad82', INK, 1.8);
    if (plot.stage === 'art_class' && plot.holding.paper && plot.holding.crayons && !plot.holding.artwork) {
      P.drawSparkles(ctx, 602, 495, 58, t);
    }
    P.fillStrokeRounded(ctx, 526, 492, 152, 18, 6, '#d9ad82', INK, 2.2);
    P.fillStrokeRounded(ctx, 540, 510, 14, 62, 3, '#a9774d', INK, 1.8);
    P.fillStrokeRounded(ctx, 650, 510, 14, 62, 3, '#a9774d', INK, 1.8);

    // Lunch Table with cheerful gingham tablecloth drape (hitbox {720,430,175,140})
    P.drawShadowEllipse(ctx, 808, 578, 94, 12, 0.18);
    if (plot.stage === 'lunch_time' && plot.holding.lunch) {
      P.drawSparkles(ctx, 808, 468, 62, t);
    }
    P.fillStrokeRounded(ctx, 738, 504, 14, 70, 3, '#a9774d', INK, 1.9);
    P.fillStrokeRounded(ctx, 864, 504, 14, 70, 3, '#a9774d', INK, 1.9);
    P.fillStrokeRounded(ctx, 722, 480, 172, 24, 8, '#fff7ec', INK, 2.3);
    // Warm coral checkered trim along tablecloth edge
    ctx.save();
    P.roundedRect(ctx, 722, 480, 172, 24, 8);
    ctx.clip();
    ctx.fillStyle = '#f2b8a2';
    for (let cx = 722; cx < 896; cx += 24) {
      ctx.fillRect(cx, 480, 12, 12);
      ctx.fillRect(cx + 12, 492, 12, 12);
    }
    ctx.restore();
    P.roundedRect(ctx, 722, 480, 172, 24, 8);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Sandwich & strawberry plate appear ONLY once Lydia starts eating her lunch!
    if (state.lydia.animState === 'eat') {
      Props.drawLunchBox(ctx, 756, 462, 0.56);
      // Ceramic plate with inner rim
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.ellipse(814, 478, 34, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#e4dac8';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(814, 478, 25, 5.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Cute layered triangle sandwich (golden crust + fluffy bread + lettuce + cheddar)
      ctx.fillStyle = '#f8e6bd';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(789, 475);
      ctx.lineTo(803, 455);
      ctx.lineTo(820, 475);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#6fb06b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(793, 471); ctx.quadraticCurveTo(804, 468, 816, 471);
      ctx.stroke();
      ctx.strokeStyle = '#f5c74c';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(795, 473.5); ctx.lineTo(815, 473.5);
      ctx.stroke();
      // Glossy red strawberry with leafy green crown
      ctx.fillStyle = '#e25b4d';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(822, 465);
      ctx.quadraticCurveTo(829, 462, 835, 465);
      ctx.quadraticCurveTo(836, 475, 828.5, 477.5);
      ctx.quadraticCurveTo(821, 475, 822, 465);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#67a663';
      ctx.beginPath();
      ctx.ellipse(828.5, 464, 5.5, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(826, 469, 0.9, 0, Math.PI * 2);
      ctx.arc(831, 470, 0.9, 0, Math.PI * 2);
      ctx.arc(828.5, 473, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // D8 Teachers (Ms. Meng & Ms. Sarah, single-location check via World registry)
    const Skel = window.LydiaGame.Skeleton;
    const nw = plot.npcWalk;
    function drawD8Teacher(charId, drawFn, txDefault, poseDefault, walkTagA, walkTagB) {
      const tc = state.characters && state.characters[charId];
      const sw = plot.d8Swap;
      const inStep = Boolean(sw && sw.activeCharId === charId);
      const tWalk = Boolean(inStep || (nw && nw.charId === charId && (nw.tag === walkTagA || nw.tag === walkTagB)));
      const tx = tc && tc.x != null ? tc.x : txDefault;
      const tFace = tWalk ? (tc ? tc.faceDir : -1) : -1;
      const drawOpts = {
        state: state,
        walking: tWalk,
        walkPhase: inStep ? sw.walkPhase : (tWalk ? nw.walkPhase : 0),
        speech: Skel ? Skel.getSpeakerSpeech(state, charId) : null
      };
      if (inStep) {
        const s = sw.scale != null ? sw.scale : 1;
        ctx.save();
        if (sw.clipLeftX != null) {
          ctx.beginPath();
          ctx.rect(sw.clipLeftX, 0, WIDTH - sw.clipLeftX, C.HEIGHT);
          ctx.clip();
        }
        ctx.globalAlpha = sw.alpha != null ? sw.alpha : 1;
        ctx.translate(tx, C.WALK_Y + (sw.yOffset || 0));
        ctx.scale(s, s);
        drawFn(ctx, 0, 0, tFace, 'idle', t, drawOpts);
        ctx.restore();
      } else {
        Chars.drawCharacterWithSkinMagic(ctx, state, charId, tx, C.WALK_Y, t, function () {
          drawFn(ctx, tx, C.WALK_Y, tFace, tWalk ? 'idle' : poseDefault, t, drawOpts);
        });
      }
    }
    if (!World || !state.characters ? true : World.isCharacterInRoom(state, 'teacher', 'classroom')) {
      drawD8Teacher('teacher', Chars.drawTeacherMeng, 985, 'idle', 'meng_exit_for_art', 'meng_return_for_lunch');
    }
    if (sarahInD8) {
      const sc = state.characters && state.characters.sarah;
      const sPose = plot.stage === 'art_class' && plot.holding.artwork ? 'wave' : ((sc && sc.pose) || 'idle');
      drawD8Teacher('sarah', Chars.drawMsSarah, 985, sPose, 'sarah_enter_for_art', 'sarah_exit_for_lunch');
    }

    // Right door to Playground (closed until playground / pack_up)
    const pgOpen = plot.stage === 'playground' || plot.stage === 'pack_up';
    if (pgOpen) {
      drawSunlitArchExit(ctx, 1084, 218, 152, 304, tod, t);
    } else {
      Props.drawInteriorDoor(ctx, 1084, 218, 152, 304, '#90a4b2', 'left');
      P.drawLabelBox(ctx, 1106, 362, 108, 30, '午饭后开放', {
        radius: 8, fill: '#fffaf0', stroke: INK, lw: 1.8, font: '700 13.5px ' + C.FONT_FAMILY
      });
    }

    P.drawDustMotes(ctx, t, 220, 1050);
  }

  /* -------------------------------------------------------------
   * ROOM 6: Playground
   * ----------------------------------------------------------- */
  function drawPlayground(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const HEIGHT = C.HEIGHT;
    const P = window.LydiaGame.Art.Primitives;
    const Props = window.LydiaGame.Art.Props;
    const Chars = window.LydiaGame.Art.Characters;
    const tod = getTimeOfDay(state);
    const pal = P.getSkyPalette(tod);
    const plot = state.plot || {};

    P.drawSkyAndClouds(ctx, 0, 0, WIDTH, 470, tod, t);

    // Soft distant treeline & meadow hills
    ctx.fillStyle = tod === 'sunset' ? '#668854' : '#6bab6e';
    [160, 380, 660, 920, 1160].forEach(function (tx, i) {
      ctx.beginPath();
      ctx.arc(tx, 430 - (i % 2) * 14, 72 + (i % 2) * 14, 0, Math.PI * 2);
      ctx.fill();
    });

    // Playground grass lawn
    ctx.fillStyle = tod === 'sunset' ? '#81a46b' : '#85c27b';
    ctx.fillRect(0, 445, WIDTH, 92);

    // Charming white low picket fence along back lawn edge
    ctx.fillStyle = '#fbf5e8';
    ctx.strokeStyle = 'rgba(59, 46, 53, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.fillRect(160, 434, WIDTH - 160, 6);
    ctx.fillRect(160, 452, WIDTH - 160, 6);
    for (let px = 175; px < WIDTH; px += 34) {
      P.fillStrokeRounded(ctx, px, 422, 12, 42, 4, '#fbf5e8', 'rgba(59, 46, 53, 0.35)', 1.2);
    }

    // Warm sunlit playground sandy-paved path
    ctx.fillStyle = tod === 'sunset' ? '#d8b796' : '#e6d3b3';
    ctx.fillRect(0, 535, WIDTH, HEIGHT - 535);
    ctx.strokeStyle = 'rgba(130, 104, 76, 0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 536);
    ctx.lineTo(WIDTH, 536);
    ctx.stroke();

    // School wall edge & return door to D8 left (hitbox {30,220,135,375})
    P.fillStrokeRounded(ctx, -6, 170, 180, 366, 4, '#f3e5cf', INK, 2.4);
    Props.drawInteriorDoor(ctx, 32, 220, 132, 315, '#e07a5f', 'right');

    // Upgraded Slide (hitbox {195,255,165,295})
    Props.drawPlaygroundSlide(ctx, 195, 255);

    // Upgraded Swing Set (pivot 560,268; hitbox {485,255,150,285})
    const swingAng = state.lydia.animState === 'swing' ? Math.sin(t * 5.2) * 0.42 : Math.sin(t * 1.4) * 0.05;
    Props.drawPlaygroundSwing(ctx, 560, 268, swingAng);

    // Upgraded Sandbox with sandcastle & pennant flag (hitbox {655,465,140,105})
    Props.drawSandbox(ctx, 656, 488, 138);

    // Friends from D7 & Classmate & Ms. Meng (single-location check via World registry)
    const Skel = window.LydiaGame.Skeleton;
    const World = window.LydiaGame.World;
    if (World.isDrawableInRoom(state, 'sherry', 'playground', plot.stage === 'playground' || plot.stage === 'pack_up')) {
      Chars.drawCharacterWithSkinMagic(ctx, state, 'sherry', 420, 584, t, function () {
        Chars.drawSherry(ctx, 420, 584, t, {
          state: state,
          faceDir: -1,
          holdingProp: false,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'sherry') : null
        });
      });
    }

    if (World.isDrawableInRoom(state, 'joyce', 'playground', plot.stage === 'playground' || plot.stage === 'pack_up')) {
      Chars.drawCharacterWithSkinMagic(ctx, state, 'joyce', 852, 584, t, function () {
        Chars.drawJoyce(ctx, 852, 584, t, {
          state: state,
          faceDir: -1,
          holdingProp: false,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'joyce') : null
        });
      });
    }

    // Classmate (hitbox {915,360,90,225})
    if (!World || !state.characters || World.isCharacterInRoom(state, 'friend', 'playground')) {
      Chars.drawCharacterWithSkinMagic(ctx, state, 'friend', 960, C.WALK_Y, t, function () {
        Chars.drawClassmate(ctx, 960, C.WALK_Y, plot.helpedFriend, t, {
          state: state,
          faceDir: -1,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'friend') : null
        });
      });
    }

    // Ms. Meng walks out onto Playground at sunset dismissal, then walks back into D8!
    if (World && state.characters && World.isCharacterInRoom(state, 'teacher', 'playground')) {
      const tc = state.characters.teacher;
      const nw = plot.npcWalk;
      const walking = Boolean(nw && nw.charId === 'teacher' && (nw.tag === 'teacher_to_playground' || nw.tag === 'teacher_to_d8'));
      const faceDir = walking ? tc.faceDir : 1;
      const tx = tc && tc.x != null ? tc.x : 215;
      Chars.drawCharacterWithSkinMagic(ctx, state, 'teacher', tx, C.WALK_Y, t, function () {
        Chars.drawTeacherMeng(ctx, tx, C.WALK_Y, faceDir, walking ? 'idle' : 'wave', t, {
          state: state,
          walking: walking,
          walkPhase: walking ? nw.walkPhase : 0,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'teacher') : null
        });
      });
    }

    // Lush Bush + nestled colorful beach ball with foreground leafy sprigs & meadow blossoms! (hitbox {1045,410,130,140})
    P.drawLushBush(ctx, 1110, 496, 1.0, tod);
    if (!plot.holding.ball && !plot.helpedFriend) {
      P.drawSparkles(ctx, 1105, 492, 44, t);
      Props.drawBall(ctx, 1105, 498, 22);
      // Foreground bush leaves & tiny white flowers overlapping lower curve of ball so it sits tucked inside!
      const leafMain = tod === 'sunset' ? '#6c9c5e' : '#73b367';
      const leafLight = tod === 'sunset' ? '#85b372' : '#90cc7d';
      const drawLeafSprig = function (lx, ly, ang, len, wid, col) {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(ang);
        ctx.fillStyle = col;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(wid, -len * 0.5, 0, -len);
        ctx.quadraticCurveTo(-wid, -len * 0.5, 0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(44, 66, 38, 0.35)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(0, -1); ctx.lineTo(0, -len * 0.78);
        ctx.stroke();
        ctx.restore();
      };
      drawLeafSprig(1086, 520, -0.58, 22, 8.5, leafMain);
      drawLeafSprig(1093, 522, -0.15, 20, 7.5, leafLight);
      drawLeafSprig(1123, 521, 0.45, 21, 8.0, leafMain);
      drawLeafSprig(1117, 523, 0.08, 17, 6.8, leafLight);
      // Tiny storybook white daisy blossoms nestled in the bush
      [[1074, 508], [1135, 506], [1142, 517]].forEach(function (fl) {
        P.drawFlower(ctx, fl[0], fl[1], {
          petals: 5, dist: 3.4, rx: 2.3, ry: 1.8, petalColor: '#fffdf7', centerColor: '#f6cb52', centerR: 1.8
        });
      });
    }

    P.drawSunbeam(ctx, 640, 0, 1180, 620, -180, pal.beam, pal.beamAlpha);
    P.drawDustMotes(ctx, t, 260, 1180);
  }

  function render(ctx, state, t) {
    if (state.currentRoom === 'courtyard') drawCourtyard(ctx, state, t);
    else if (state.currentRoom === 'corridor_west') drawCorridorWest(ctx, state, t);
    else if (state.currentRoom === 'corridor_east') drawCorridorEast(ctx, state, t);
    else if (state.currentRoom === 'classroom_d7') drawClassroomD7(ctx, state, t);
    else if (state.currentRoom === 'classroom') drawClassroom(ctx, state, t);
    else if (state.currentRoom === 'playground') drawPlayground(ctx, state, t);
    else drawDropoff(ctx, state, t);
  }

  window.LydiaGame.Scenes.Level2 = {
    getTimeOfDay: getTimeOfDay,
    render: render
  };
})();
