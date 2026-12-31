(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Scenes = window.LydiaGame.Scenes || {};

  function drawAuroraRibbons(ctx, t, colors) {
    const C = window.LydiaGame.Constants;
    const cols = colors || ['rgba(130, 238, 212, 0.22)', 'rgba(210, 152, 255, 0.20)', 'rgba(255, 206, 154, 0.16)'];
    ctx.save();
    cols.forEach(function (col, idx) {
      ctx.fillStyle = col;
      ctx.beginPath();
      const baseY = 120 + idx * 44;
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= C.WIDTH; x += 80) {
        const y = baseY + Math.sin(x * 0.0055 + t * (0.55 + idx * 0.18) + idx * 2) * 28;
        ctx.lineTo(x, y);
      }
      for (let x = C.WIDTH; x >= 0; x -= 80) {
        const y = baseY + 52 + Math.cos(x * 0.0045 + t * (0.45 + idx * 0.15) + idx) * 22;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();
  }

  function drawDreamPortalArch(ctx, x, y, w, h, label, tint, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const cx = x + w / 2;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);

    // Soft outer portal aura
    const glow = ctx.createRadialGradient(cx, y + h * 0.5, 16, cx, y + h * 0.5, w * 0.8);
    glow.addColorStop(0, tint.glow || 'rgba(220, 190, 255, 0.32)');
    glow.addColorStop(1, 'rgba(220, 190, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, y + h * 0.5, w * 0.8, 0, Math.PI * 2); ctx.fill();

    // Sculpted stone/cloud arch frame
    P.archPath(ctx, x, y, w, h, w / 2);
    ctx.fillStyle = tint.frame || '#efe4f8';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Inner swirling dreamy gateway
    ctx.save();
    P.archPath(ctx, x + 16, y + 18, w - 32, h - 18, (w - 32) / 2);
    ctx.clip();
    const ig = ctx.createLinearGradient(x, y, x, y + h);
    ig.addColorStop(0, tint.innerTop || '#5b428a');
    ig.addColorStop(1, tint.innerBot || '#9e7ac8');
    ctx.fillStyle = ig;
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 4; i++) {
      P.drawFourPointStar(
        ctx,
        x + 30 + ((i * 29) % Math.max(24, w - 60)),
        y + 44 + ((i * 53) % Math.max(40, h - 80)),
        4 + pulse * 2.5,
        '#fff6cc'
      );
    }
    ctx.restore();
    P.archPath(ctx, x + 16, y + 18, w - 32, h - 18, (w - 32) / 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // Crisp sign badge above arch
    P.drawLabelBox(ctx, cx - 72, y - 40, 144, 34, label, {
      radius: 12,
      fill: tint.badge || '#644c94',
      stroke: INK,
      lw: 2.0,
      textColor: '#fffaf0',
      font: '800 16px ' + C.FONT_FAMILY
    });
  }

  function drawDreamGemBadge(ctx, cx, cy, kind, lit, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    const pulse = lit ? 1 + Math.sin(t * 3.4) * 0.08 : 1;
    if (lit) {
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
      const gc = kind === 'sun' ? 'rgba(255, 224, 112, 0.55)' : (kind === 'frost' ? 'rgba(130, 232, 255, 0.55)' : 'rgba(230, 178, 255, 0.6)');
      glow.addColorStop(0, gc);
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
    }
    ctx.scale(pulse, pulse);
    ctx.fillStyle = lit
      ? (kind === 'sun' ? '#ffd35c' : (kind === 'frost' ? '#7ce2ff' : '#d698ff'))
      : 'rgba(60, 52, 84, 0.55)';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(12, 0);
    ctx.lineTo(0, 14);
    ctx.lineTo(-12, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (lit) {
      P.drawFourPointStar(ctx, 0, 0, 6.5, '#fffdf4');
    }
    ctx.restore();
  }

  function drawDreamHudStrip(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const p = state.plot || {};
    // Positioned top-right just left of the gear button (x=935..1202, y=14..60)
    const x = 928, y = 14, w = 272, h = 48;
    ctx.save();
    P.fillStrokeRounded(ctx, x, y, w, h, 24, 'rgba(255, 250, 240, 0.88)', 'rgba(130, 102, 168, 0.65)', 2.0);
    ctx.fillStyle = '#4c3a6e';
    ctx.font = '800 13px ' + C.FONT_FAMILY;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('梦境宝石', x + 16, y + 24);
    drawDreamGemBadge(ctx, x + 104, y + 24, 'sun', Boolean(p.gemSun || p.placedSun), t);
    drawDreamGemBadge(ctx, x + 140, y + 24, 'frost', Boolean(p.gemFrost || p.placedFrost), t);
    drawDreamGemBadge(ctx, x + 176, y + 24, 'star', Boolean(p.gemStar || p.placedStar), t);

    // Mini key-item indicator pill on right end of strip
    const items = [];
    if (p.hasHoney && !p.gaveHoney) items.push('🍯');
    if (p.hasFeather && !p.frogAwakened) items.push('🪶');
    if (p.hasWindchime && !p.gemFrost) items.push('🎐');
    if (p.hasHairRibbon) items.push('🎀');
    ctx.font = '700 16px ' + C.FONT_FAMILY;
    ctx.textAlign = 'center';
    ctx.fillText(items.length ? items.join('') : '✨', x + 230, y + 25);
    ctx.restore();
  }

  /* -------------------------------------------------------------
   * ROOM 1: Starlight Plaza (Central Hub + Moon Lantern Tower)
   * ----------------------------------------------------------- */
  function drawStarlightPlaza(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const HEIGHT = C.HEIGHT;
    const P = window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art.Characters;
    const Skel = window.LydiaGame.Skeleton;
    const plot = state.plot || {};

    P.drawSkyAndClouds(ctx, 0, 0, WIDTH, 520, 'dream', t, { sunXRatio: 0.22, sunYRatio: 0.20, sunRadius: 38 });
    drawAuroraRibbons(ctx, t);

    // Soft glowing dreamland hills on horizon
    ctx.fillStyle = '#3d2e68';
    ctx.beginPath();
    ctx.moveTo(0, 440);
    ctx.quadraticCurveTo(260, 385, 560, 430);
    ctx.quadraticCurveTo(920, 370, WIDTH, 425);
    ctx.lineTo(WIDTH, 535);
    ctx.lineTo(0, 535);
    ctx.closePath();
    ctx.fill();

    // Glowing lavender cobblestone plaza floor
    const fl = ctx.createLinearGradient(0, 520, 0, HEIGHT);
    fl.addColorStop(0, '#cfc2e6');
    fl.addColorStop(1, '#a997c9');
    ctx.fillStyle = fl;
    ctx.fillRect(0, 520, WIDTH, HEIGHT - 520);
    ctx.strokeStyle = 'rgba(72, 54, 110, 0.22)';
    ctx.lineWidth = 1.6;
    for (let ry = 555; ry < HEIGHT; ry += 42) {
      ctx.beginPath(); ctx.moveTo(0, ry); ctx.lineTo(WIDTH, ry); ctx.stroke();
    }
    for (let cx = 20; cx < WIDTH; cx += 94) {
      ctx.beginPath(); ctx.moveTo(cx, 520); ctx.lineTo(cx - 22, HEIGHT); ctx.stroke();
    }

    // Left portal to Rainbow Cloud Market (hitbox {12,240,148,285})
    drawDreamPortalArch(ctx, 18, 250, 142, 274, '← 彩虹集市', {
      frame: '#f9e6f4', badge: '#d66ea3', innerTop: '#b87ad6', innerBot: '#f6b2d4', glow: 'rgba(255, 180, 224, 0.34)'
    }, t);

    // North-Right Crystal Arch to Frozen Mirror Lake (hitbox {848,238,148,288})
    drawDreamPortalArch(ctx, 852, 246, 142, 278, '冰雪镜湖 ↑', {
      frame: '#e2f6ff', badge: '#2f96be', innerTop: '#2a5f96', innerBot: '#8ce0f8', glow: 'rgba(130, 232, 255, 0.36)'
    }, t);

    // Right Portal to Starlight Chasm (hitbox {1112,242,150,285})
    drawDreamPortalArch(ctx, 1118, 250, 142, 274, '长发峡谷 →', {
      frame: '#fbf0d4', badge: '#c98834', innerTop: '#563c82', innerBot: '#eab968', glow: 'rgba(255, 220, 130, 0.34)'
    }, t);

    // Central Moon Lantern Tower (hitbox {555,155,170,385})
    const tx = 640;
    const gemsLit = (plot.placedSun ? 1 : 0) + (plot.placedFrost ? 1 : 0) + (plot.placedStar ? 1 : 0);
    if (gemsLit > 0 || plot.festivalLit) {
      const auraR = 135 + gemsLit * 55;
      const aura = ctx.createRadialGradient(tx, 255, 18, tx, 255, auraR);
      aura.addColorStop(0, 'rgba(255, 244, 178, ' + (0.28 + gemsLit * 0.14).toFixed(2) + ')');
      aura.addColorStop(1, 'rgba(255, 244, 178, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(tx, 255, auraR, 0, Math.PI * 2); ctx.fill();
    }
    P.drawShadowEllipse(ctx, tx, 534, 96, 14, 0.22);
    // Stepped marble base & sculpted spire
    P.fillStrokeRounded(ctx, tx - 80, 492, 160, 40, 10, '#f4ebfb', INK, 2.4);
    P.fillStrokeRounded(ctx, tx - 62, 464, 124, 34, 8, '#ebe0f6', INK, 2.2);
    P.fillStrokeRounded(ctx, tx - 38, 286, 76, 184, 12, '#fff9f0', INK, 2.4);
    // Lantern glass chamber at top with storybook mullions & glowing star core
    P.fillStrokeRounded(ctx, tx - 48, 198, 96, 94, 18, gemsLit >= 3 ? '#fff5b8' : '#7b6fa0', INK, 2.4);
    ctx.strokeStyle = gemsLit >= 3 ? '#d89b32' : '#574a7c';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(tx - 18, 200); ctx.lineTo(tx - 18, 290);
    ctx.moveTo(tx + 18, 200); ctx.lineTo(tx + 18, 290);
    ctx.moveTo(tx - 46, 245); ctx.lineTo(tx + 46, 245);
    ctx.stroke();
    P.drawFourPointStar(ctx, tx, 245, gemsLit >= 3 ? 20 : 12, gemsLit >= 3 ? '#ffffff' : 'rgba(255, 244, 196, 0.55)');
    // Golden dome cap + glowing crescent moon finial
    ctx.fillStyle = '#e8b954';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(tx - 56, 202);
    ctx.quadraticCurveTo(tx, 142, tx + 56, 202);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Crescent moon crest on top
    ctx.fillStyle = '#ffe985';
    ctx.beginPath(); ctx.arc(tx, 140, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2d2154';
    ctx.beginPath(); ctx.arc(tx + 8, 136, 13, 0, Math.PI * 2); ctx.fill();

    // 3 Dream Gem Sockets on tower front!
    drawDreamGemBadge(ctx, tx - 26, 355, 'sun', Boolean(plot.placedSun), t);
    drawDreamGemBadge(ctx, tx, 330, 'frost', Boolean(plot.placedFrost), t);
    drawDreamGemBadge(ctx, tx + 26, 355, 'star', Boolean(plot.placedStar), t);

    // Sparkle tower when Lydia has an unplaced gem ready!
    const hasUnplaced =
      (plot.gemSun && !plot.placedSun) ||
      (plot.gemFrost && !plot.placedFrost) ||
      (plot.gemStar && !plot.placedStar);
    if (hasUnplaced) {
      P.drawSparkles(ctx, tx, 345, 76, t);
    }

    // Dream Guide Mom beside the Moon Lantern Tower
    Chars.drawMom(ctx, 415, C.WALK_Y, 1, plot.festivalLit ? 'happy' : 'idle', t, {
      state: state,
      speech: Skel ? Skel.getSpeakerSpeech(state, 'mom') : null
    });

    // Festival celebration cast & floating golden sky lanterns!
    if (plot.festivalLit) {
      Chars.drawDad(ctx, 295, C.WALK_Y, 1, 'happy', t, { state: state });
      Chars.drawSherry(ctx, 520, C.WALK_Y, t, { state: state, faceDir: 1 });
      Chars.drawJoyce(ctx, 760, C.WALK_Y, t, { state: state, faceDir: -1 });
      Chars.drawTeacherMeng(ctx, 1020, C.WALK_Y, -1, 'wave', t, { state: state });
      for (let i = 0; i < 10; i++) {
        const ly = 440 - ((t * 42 + i * 56) % 420);
        const lx = 120 + i * 112 + Math.sin(t * 1.6 + i) * 18;
        P.fillStrokeRounded(ctx, lx - 10, ly - 14, 20, 26, 7, '#ffe07d', INK, 1.5);
        P.drawFourPointStar(ctx, lx, ly - 2, 5, '#fffdf4');
      }
    }

    P.drawDustMotes(ctx, t, 120, 1160);
    drawDreamHudStrip(ctx, state, t);
  }

  /* -------------------------------------------------------------
   * ROOM 2: Rainbow Cloud Market (Sherry + Mystery Chest + Baker)
   * ----------------------------------------------------------- */
  function drawCloudMarket(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const HEIGHT = C.HEIGHT;
    const P = window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art.Characters;
    const Skel = window.LydiaGame.Skeleton;
    const plot = state.plot || {};

    P.drawSkyAndClouds(ctx, 0, 0, WIDTH, 520, 'dream', t, { showSun: false });

    // Giant Glowing Pastel Rainbow Arch spanning the sky!
    const rbCols = ['#ff8aa8', '#ffb870', '#ffe678', '#8ce3a4', '#85d4ff', '#c59cff'];
    ctx.save();
    ctx.globalAlpha = 0.56;
    rbCols.forEach(function (col, idx) {
      ctx.strokeStyle = col;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(640, 540, 440 - idx * 14, Math.PI, 0);
      ctx.stroke();
    });
    ctx.restore();

    // Fluffy Cotton-Candy Cloud Horizon & Star-Stone Market Floor
    const cloudPuffs = [];
    for (let cx = 40; cx <= WIDTH; cx += 110) {
      cloudPuffs.push([cx, 520, 68 + (cx % 3) * 10]);
    }
    P.drawCircleCluster(ctx, cloudPuffs, 'rgba(255, 245, 255, 0.85)', 0);
    const fl = ctx.createLinearGradient(0, 520, 0, HEIGHT);
    fl.addColorStop(0, '#f8e9f6');
    fl.addColorStop(1, '#dfc4e6');
    ctx.fillStyle = fl;
    ctx.fillRect(0, 520, WIDTH, HEIGHT - 520);

    // Left Portal to Enchanted Forest (hitbox {16,245,146,280})
    drawDreamPortalArch(ctx, 20, 248, 142, 276, '← 魔法森林', {
      frame: '#d9f0dc', badge: '#4c8e63', innerTop: '#244c44', innerBot: '#6cb882', glow: 'rgba(138, 224, 168, 0.35)'
    }, t);

    // Right Portal back to Starlight Plaza (hitbox {1115,245,148,280})
    drawDreamPortalArch(ctx, 1118, 248, 142, 276, '星光广场 →', {
      frame: '#efe4f8', badge: '#644c94', innerTop: '#3e2d6e', innerBot: '#9474c8', glow: 'rgba(220, 190, 255, 0.35)'
    }, t);

    // Sherry's Rainbow Candy Stall (backdrop for Sherry at x=400)
    P.fillStrokeRounded(ctx, 290, 315, 224, 210, 10, '#fff5ec', INK, 2.3);
    // Striped pastel canopy awning
    const awningCols = ['#ff92b2', '#ffe07a', '#8ce3c4', '#9ec8ff', '#d4a6ff'];
    for (let i = 0; i < 5; i++) {
      P.fillStrokeRounded(ctx, 282 + i * 48, 290, 48, 38, 8, awningCols[i], INK, 2.0);
    }
    P.drawLabelBox(ctx, 326, 254, 152, 32, '🌈 彩虹糖果铺', {
      radius: 10, fill: '#e06da8', stroke: INK, lw: 2.0, textColor: '#fffaf0', font: '800 15px ' + C.FONT_FAMILY
    });
    // Cute candy jars on counter
    P.fillStrokeRounded(ctx, 286, 444, 232, 82, 8, '#f5c7d8', INK, 2.2);
    [[316, '#ff8aa8'], [352, '#ffe078'], [458, '#8ce3c4'], [488, '#9ec8ff']].forEach(function (j) {
      P.fillStrokeRounded(ctx, j[0] - 11, 412, 22, 30, 6, j[1], INK, 1.6);
      P.fillStrokeRounded(ctx, j[0] - 9, 407, 18, 6, 2, '#fffaf0', INK, 1.3);
    });
    Chars.drawSherry(ctx, 404, C.WALK_Y, t, {
      state: state,
      faceDir: 1,
      speech: Skel ? Skel.getSpeakerSpeech(state, 'sherry') : null
    });
    if (!plot.sherryRevealedChest) {
      P.drawSparkles(ctx, 404, 465, 52, t);
    }

    // Mystery Cloud Chest (hitbox {618,410,124,126})
    const chX = 680, chY = 488;
    P.drawShadowEllipse(ctx, chX, 534, 62, 11, 0.2);
    if (plot.sherryRevealedChest && !plot.hasHoney) {
      P.drawSparkles(ctx, chX, chY - 12, 58, t);
    }
    // Little cloud wings flanking chest
    ctx.fillStyle = '#fff9ff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(chX - 54, chY - 8, 18, 12, -0.3, 0, Math.PI * 2);
    ctx.ellipse(chX + 54, chY - 8, 18, 12, 0.3, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Chest body & lid (open if honey collected!)
    P.fillStrokeRounded(ctx, chX - 46, chY - 16, 92, 54, 10, '#c698e6', INK, 2.3);
    P.fillStrokeRounded(ctx, chX - 50, plot.hasHoney ? chY - 56 : chY - 36, 100, 26, 10, '#e5b8ff', INK, 2.3);
    // Rainbow lock crest
    ctx.fillStyle = plot.hasHoney ? '#ffe678' : '#ff8aa8';
    ctx.beginPath(); ctx.arc(chX, chY - 12, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (plot.chestScanGlow > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, plot.chestScanGlow);
      rbCols.forEach(function (col, idx) {
        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(chX, chY - 10, 22 + idx * 8, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();
    }

    // Little Star Baker's Storybook Dome Oven & Classmate (x=975)
    P.fillStrokeRounded(ctx, 882, 376, 22, 28, 6, '#e2b27c', INK, 2.0);
    // Warm rising chimney puff
    ctx.fillStyle = 'rgba(255, 250, 236, 0.72)';
    ctx.beginPath();
    ctx.arc(893 + Math.sin(t * 2) * 3, 362, 7, 0, Math.PI * 2);
    ctx.arc(901 + Math.cos(t * 2) * 4, 349, 5.5, 0, Math.PI * 2);
    ctx.fill();
    P.fillStrokeRounded(ctx, 845, 396, 96, 126, 26, '#f6d19c', INK, 2.3);
    P.fillStrokeRounded(ctx, 855, 492, 76, 22, 6, '#dfa86c', INK, 1.8);
    // Arched glowing oven hearth window
    P.archPath(ctx, 862, 420, 62, 62, 31);
    ctx.fillStyle = plot.gaveHoney ? '#ffdf7e' : '#6c5a74';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.stroke();
    if (plot.gaveHoney) {
      // Glowing golden star-bread baking inside!
      P.drawFourPointStar(ctx, 893, 456, 13, '#fff6c4');
      P.fillStrokeRounded(ctx, 875, 468, 36, 10, 5, '#e89d42', INK, 1.4);
    } else {
      P.drawFourPointStar(ctx, 893, 452, 8, 'rgba(255, 240, 190, 0.35)');
    }
    P.drawLabelBox(ctx, 838, 358, 110, 28, '⭐ 星光烤炉', {
      radius: 8, fill: '#d48935', stroke: INK, lw: 1.8, textColor: '#fffaf0', font: '800 13.5px ' + C.FONT_FAMILY
    });
    Chars.drawClassmate(ctx, 975, C.WALK_Y, false, t, {
      state: state,
      faceDir: -1,
      speech: Skel ? Skel.getSpeakerSpeech(state, 'friend') : null
    });
    if (plot.hasHoney && !plot.gaveHoney) {
      P.drawSparkles(ctx, 975, 465, 52, t);
    }

    P.drawDustMotes(ctx, t, 140, 1120);
    drawDreamHudStrip(ctx, state, t);
  }

  /* -------------------------------------------------------------
   * ROOM 3: Enchanted Forest (Ms. Sarah + Stone Frog + Shy Joyce)
   * ----------------------------------------------------------- */
  function drawEnchantedForest(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const HEIGHT = C.HEIGHT;
    const P = window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art.Characters;
    const Animals = window.LydiaGame.Art.Animals;
    const Skel = window.LydiaGame.Skeleton;
    const plot = state.plot || {};

    // Deep bioluminescent teal-indigo forest twilight
    const sky = ctx.createLinearGradient(0, 0, 0, 520);
    sky.addColorStop(0, '#182b3f');
    sky.addColorStop(0.55, '#274d59');
    sky.addColorStop(1, '#4c8276');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, 520);
    drawAuroraRibbons(ctx, t, ['rgba(114, 240, 188, 0.16)', 'rgba(182, 232, 140, 0.14)']);

    // Ancient glowing forest tree trunks & leafy arches
    [110, 470, 825, 1080].forEach(function (tx, i) {
      P.fillStrokeRounded(ctx, tx - 30, 80, 60, 445, 14, i % 2 === 0 ? '#5c4238' : '#6c4d40', INK, 2.3);
      P.drawCircleCluster(ctx, [[tx - 55, 115, 68], [tx + 55, 120, 66], [tx, 75, 82]], INK, 2.5);
      P.drawCircleCluster(ctx, [[tx - 55, 115, 68], [tx + 55, 120, 66], [tx, 75, 82]], '#356c59', 0);
      P.drawCircleCluster(ctx, [[tx - 28, 95, 42], [tx + 34, 102, 38]], '#59a67a', 0);
    });

    // Mossy woodland floor
    const fl = ctx.createLinearGradient(0, 520, 0, HEIGHT);
    fl.addColorStop(0, '#6aa672');
    fl.addColorStop(1, '#4a7f58');
    ctx.fillStyle = fl;
    ctx.fillRect(0, 520, WIDTH, HEIGHT - 520);

    // Giant Glowing Fairy Mushrooms
    function drawFairyMushroom(mx, my, scale, capCol) {
      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(scale, scale);
      P.fillStrokeRounded(ctx, -14, -42, 28, 46, 8, '#f8f0df', INK, 2.0);
      ctx.fillStyle = capCol;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, -44, 42, 24, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff9df';
      ctx.beginPath();
      ctx.arc(-16, -52, 5, 0, Math.PI * 2);
      ctx.arc(8, -56, 6, 0, Math.PI * 2);
      ctx.arc(22, -48, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawFairyMushroom(165, 528, 1.05, '#e8788a');
    drawFairyMushroom(990, 530, 1.15, '#9d82e0');

    // Right Portal back to Rainbow Cloud Market (hitbox {1112,245,148,280})
    drawDreamPortalArch(ctx, 1118, 248, 142, 276, '彩虹集市 →', {
      frame: '#f9e6f4', badge: '#d66ea3', innerTop: '#b87ad6', innerBot: '#f6b2d4', glow: 'rgba(255, 180, 224, 0.34)'
    }, t);

    // Ms. Sarah (Magic Botanist) at x=310
    Chars.drawMsSarah(ctx, 310, C.WALK_Y, 1, 'idle', t, {
      state: state,
      speech: Skel ? Skel.getSpeakerSpeech(state, 'sarah') : null
    });
    if (!plot.sarahTaughtSpell) {
      P.drawSparkles(ctx, 310, 420, 56, t);
    }

    // Giant Stone Frog Pedestal -> transforms into Golden Talking Frog! (hitbox {575,380,145,165})
    const fx = 648;
    P.drawShadowEllipse(ctx, fx, 542, 74, 13, 0.24);
    P.fillStrokeRounded(ctx, fx - 64, 496, 128, 42, 10, '#9fa6b2', INK, 2.3);
    if (plot.sarahTaughtSpell && plot.hasFeather && !plot.frogAwakened) {
      P.drawSparkles(ctx, fx, 446, 66, t);
    }
    if (!plot.frogAwakened) {
      // Sculpted Mossy Stone Frog Statue waiting for Wizard magic!
      ctx.save();
      ctx.translate(fx, 498);
      ctx.fillStyle = '#8b959e';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.3;
      ctx.beginPath(); ctx.ellipse(0, -28, 42, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-20, -56, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(20, -56, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Mossy cap & closed stone eyes
      ctx.fillStyle = '#6da672';
      ctx.beginPath(); ctx.ellipse(0, -54, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#4c545e';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-25, -56); ctx.lineTo(-15, -56);
      ctx.moveTo(15, -56); ctx.lineTo(25, -56);
      ctx.moveTo(-14, -26); ctx.quadraticCurveTo(0, -20, 14, -26);
      ctx.stroke();
      ctx.restore();
    } else {
      // Awakened Golden Frog cheering happily!
      const glow = ctx.createRadialGradient(fx, 460, 8, fx, 460, 74);
      glow.addColorStop(0, 'rgba(255, 232, 128, 0.52)');
      glow.addColorStop(1, 'rgba(255, 232, 128, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(fx, 460, 74, 0, Math.PI * 2); ctx.fill();
      if (Animals && typeof Animals.drawTransformedAnimal === 'function') {
        Animals.drawTransformedAnimal(ctx, 'frog', fx, 496, -1, t, {
          speech: Skel ? Skel.getSpeakerSpeech(state, 'frog') : null
        });
        // Gleaming tiny golden frog-prince crown!
        ctx.save();
        ctx.translate(fx, 434);
        ctx.fillStyle = '#ffe066';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-11, 4);
        ctx.lineTo(-13, -6);
        ctx.lineTo(-5, -1);
        ctx.lineTo(0, -10);
        ctx.lineTo(5, -1);
        ctx.lineTo(13, -6);
        ctx.lineTo(11, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // Shy Dream Joyce beside the purple fairy mushroom (x=955)
    Chars.drawJoyce(ctx, 955, C.WALK_Y, t, {
      state: state,
      faceDir: -1,
      speech: Skel ? Skel.getSpeakerSpeech(state, 'joyce') : null
    });
    if (!plot.hasWindchime) {
      P.drawSparkles(ctx, 955, 465, 52, t);
    }

    // Drifting forest fireflies
    for (let i = 0; i < 12; i++) {
      const lx = 90 + i * 96 + Math.sin(t * 1.4 + i * 2) * 28;
      const ly = 220 + ((i * 73) % 260) + Math.cos(t * 1.7 + i) * 18;
      const a = 0.4 + 0.5 * Math.sin(t * 3 + i);
      ctx.fillStyle = 'rgba(245, 255, 168, ' + a.toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(lx, ly, 3.6, 0, Math.PI * 2); ctx.fill();
    }

    drawDreamHudStrip(ctx, state, t);
  }

  /* -------------------------------------------------------------
   * ROOM 4: Frozen Mirror Lake (Elsa Ice Bridge + Dream Dad!)
   * ----------------------------------------------------------- */
  function drawMirrorLake(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const HEIGHT = C.HEIGHT;
    const P = window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art.Characters;
    const Skel = window.LydiaGame.Skeleton;
    const plot = state.plot || {};

    P.drawSkyAndClouds(ctx, 0, 0, WIDTH, 520, 'night', t, { sunXRatio: 0.72, sunYRatio: 0.18, sunRadius: 36 });
    drawAuroraRibbons(ctx, t, ['rgba(104, 224, 255, 0.24)', 'rgba(164, 255, 232, 0.18)', 'rgba(192, 162, 255, 0.16)']);

    // Snow-dusted pine trees along distant snowy mountains
    ctx.fillStyle = '#38567c';
    ctx.beginPath();
    ctx.moveTo(0, 470);
    ctx.lineTo(180, 320); ctx.lineTo(360, 450);
    ctx.lineTo(620, 300); ctx.lineTo(880, 445);
    ctx.lineTo(1100, 315); ctx.lineTo(WIDTH, 430);
    ctx.lineTo(WIDTH, 535); ctx.lineTo(0, 535);
    ctx.closePath();
    ctx.fill();

    // Shimmering Starlight Mirror River across middle (x=475..810)
    const waterGrad = ctx.createLinearGradient(0, 520, 0, HEIGHT);
    waterGrad.addColorStop(0, '#1f4f7e');
    waterGrad.addColorStop(0.5, '#2b6ea3');
    waterGrad.addColorStop(1, '#183c63');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, 520, WIDTH, HEIGHT - 520);
    // Sparkling water ripples
    ctx.strokeStyle = 'rgba(186, 240, 255, 0.42)';
    ctx.lineWidth = 2;
    for (let r = 0; r < 6; r++) {
      const rx = 520 + (r % 3) * 85 + Math.sin(t * 2 + r) * 14;
      const ry = 556 + r * 26;
      ctx.beginPath(); ctx.moveTo(rx - 22, ry); ctx.lineTo(rx + 22, ry); ctx.stroke();
    }

    // Left Snowy Shore (x=0..495) & Right Ice Crystal Island (x=785..1280)
    P.fillStrokeRounded(ctx, -20, 518, 518, 220, 26, '#e8f6fc', INK, 2.4);
    P.fillStrokeRounded(ctx, 782, 518, 520, 220, 26, '#dff3fc', INK, 2.4);

    // Left Portal back to Starlight Plaza (hitbox {18,246,144,280})
    drawDreamPortalArch(ctx, 20, 248, 142, 276, '← 星光广场', {
      frame: '#efe4f8', badge: '#644c94', innerTop: '#3e2d6e', innerBot: '#9474c8', glow: 'rgba(220, 190, 255, 0.35)'
    }, t);

    // Star River Hotspot OR Sculpted Elsa Crystal Ice Bridge! (hitbox {495,470,290,150})
    if (!plot.iceBridgeBuilt) {
      P.drawSparkles(ctx, 640, 560, 76, t);
      P.drawLabelBox(ctx, 560, 488, 160, 32, '❄️ 未结冰的星光河', {
        radius: 10, fill: 'rgba(32, 92, 142, 0.85)', stroke: '#a8ecff', lw: 1.8, textColor: '#e8fbff', font: '800 14px ' + C.FONT_FAMILY
      });
    } else {
      // Dazzling Sculpted Crystal Ice Bridge spanning x=480..800!
      const bg = ctx.createLinearGradient(480, 520, 800, 610);
      bg.addColorStop(0, '#c2f3ff');
      bg.addColorStop(0.5, '#eefcff');
      bg.addColorStop(1, '#9be2fa');
      P.fillStrokeRounded(ctx, 478, 524, 324, 88, 16, bg, '#3498c4', 2.6);
      // Graceful crystalline bridge arches & snowflake railings
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(486, 528);
      ctx.quadraticCurveTo(640, 482, 794, 528);
      ctx.stroke();
      [530, 585, 640, 695, 750].forEach(function (px) {
        const py = 524 - Math.sin(((px - 486) / 308) * Math.PI) * 22;
        ctx.strokeStyle = '#7cd7f5';
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, 536); ctx.stroke();
        P.drawFourPointStar(ctx, px, py - 4, 6, '#ffffff');
      });
    }

    // Glowing Ice Crystal Lotus Pedestal on Right Island + Dream Dad (x=990)
    const lx = 1110, ly = 485;
    P.fillStrokeRounded(ctx, lx - 40, ly + 22, 80, 26, 8, '#c8f0ff', INK, 2.0);
    // Crystal lotus petals
    for (let p = -2; p <= 2; p++) {
      ctx.save();
      ctx.translate(lx, ly + 20);
      ctx.rotate(p * 0.28);
      ctx.fillStyle = plot.gemFrost ? '#7ce2ff' : '#d6f4ff';
      ctx.strokeStyle = '#2d8db8';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, -18, 9, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if (!plot.gemFrost) {
      drawDreamGemBadge(ctx, lx, ly - 8, 'frost', true, t);
    }

    Chars.drawDad(ctx, 975, C.WALK_Y, -1, plot.gemFrost ? 'happy' : 'idle', t, {
      state: state,
      speech: Skel ? Skel.getSpeakerSpeech(state, 'dad') : null
    });
    if (plot.iceBridgeBuilt && !plot.gemFrost) {
      P.drawSparkles(ctx, 975, 420, 58, t);
    }

    drawDreamHudStrip(ctx, state, t);
  }

  /* -------------------------------------------------------------
   * ROOM 5: Starlight Chasm (Rapunzel Golden-Hair Swing!)
   * ----------------------------------------------------------- */
  function drawStarlightChasm(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const HEIGHT = C.HEIGHT;
    const P = window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art.Characters;
    const Skel = window.LydiaGame.Skeleton;
    const plot = state.plot || {};

    P.drawSkyAndClouds(ctx, 0, 0, WIDTH, HEIGHT, 'dream', t, { sunXRatio: 0.80, sunYRatio: 0.16, sunRadius: 38 });
    drawAuroraRibbons(ctx, t, ['rgba(255, 214, 130, 0.20)', 'rgba(204, 152, 255, 0.22)']);

    // Swirling Nebula Clouds deep down inside the Starlight Chasm (x=455..825)
    ctx.fillStyle = 'rgba(130, 88, 186, 0.35)';
    P.drawCircleCluster(ctx, [[530, 675, 74], [640, 690, 92], [755, 672, 76]], 'rgba(148, 108, 206, 0.34)', 0);

    // Left Cliff (x=0..462) & Right Cliff (x=828..1280)
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-10, 520);
      ctx.lineTo(458, 520);
      ctx.quadraticCurveTo(468, 550, 444, 725);
      ctx.lineTo(-10, 725);
      ctx.closePath();
    }, '#645288', INK, 2.6, function () {
      ctx.fillStyle = '#c8b6e6';
      ctx.fillRect(-10, 520, 480, 26);
    });
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(832, 520);
      ctx.lineTo(WIDTH + 10, 520);
      ctx.lineTo(WIDTH + 10, 725);
      ctx.lineTo(846, 725);
      ctx.quadraticCurveTo(822, 550, 832, 520);
      ctx.closePath();
    }, '#645288', INK, 2.6, function () {
      ctx.fillStyle = '#c8b6e6';
      ctx.fillRect(820, 520, 470, 26);
    });

    // Overhead Golden Starlight Arch & Moon-Hook Branch (swing pivot 645, 210; hitbox {545,165,205,210})
    ctx.strokeStyle = INK;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(395, 520);
    ctx.quadraticCurveTo(410, 170, 645, 206);
    ctx.stroke();
    ctx.strokeStyle = '#9a6e4a';
    ctx.lineWidth = 9;
    ctx.stroke();
    // Gleaming Golden Moon-Hook Ring at (645, 210)!
    ctx.fillStyle = '#ffe078';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(645, 212, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3b2964';
    ctx.beginPath(); ctx.arc(645, 212, 7.5, 0, Math.PI * 2); ctx.fill();
    if (!plot.chasmCrossed) {
      P.drawSparkles(ctx, 645, 212, 54, t);
      P.drawLabelBox(ctx, 560, 134, 170, 32, '🌟 星光悬钩 (长发荡过)', {
        radius: 10, fill: '#9f4bc0', stroke: '#ffe078', lw: 1.8, textColor: '#fffaf0', font: '800 13.5px ' + C.FONT_FAMILY
      });
    } else {
      // Shimmering Golden Starlight Ribbon Bridge unfurled after Rapunzel swings across!
      const g = ctx.createLinearGradient(455, 522, 835, 522);
      g.addColorStop(0, '#ffe078');
      g.addColorStop(0.5, '#fff6c4');
      g.addColorStop(1, '#f2b84b');
      P.fillStrokeRounded(ctx, 452, 524, 386, 22, 8, g, INK, 2.2);
      for (let bx = 490; bx <= 800; bx += 62) {
        P.drawFourPointStar(ctx, bx, 535, 6.5, '#ffffff');
      }
    }

    // Left Portal back to Starlight Plaza (hitbox {12,248,144,276})
    drawDreamPortalArch(ctx, 18, 248, 142, 276, '← 星光广场', {
      frame: '#efe4f8', badge: '#644c94', innerTop: '#3e2d6e', innerBot: '#9474c8', glow: 'rgba(220, 190, 255, 0.35)'
    }, t);

    // Right Portal to Moon Castle on far cliff (hitbox {1096,238,156,286})
    drawDreamPortalArch(ctx, 1102, 240, 148, 284, '月亮城堡 →', {
      frame: '#fff3d4', badge: '#7c52a8', innerTop: '#2f1f5a', innerBot: '#c792eb', glow: 'rgba(255, 228, 140, 0.42)'
    }, t);
    if (plot.chasmCrossed && !plot.gemStar) {
      P.drawSparkles(ctx, 1176, 360, 62, t);
    }

    // Dream Ms. Meng on Left Cliff (x=285)
    Chars.drawTeacherMeng(ctx, 285, C.WALK_Y, 1, plot.chasmCrossed ? 'wave' : 'idle', t, {
      state: state,
      speech: Skel ? Skel.getSpeakerSpeech(state, 'teacher') : null
    });

    drawDreamHudStrip(ctx, state, t);
  }

  /* -------------------------------------------------------------
   * ROOM 6: Moon Castle (Ms. Sonali + Prism Pedestal Finale!)
   * ----------------------------------------------------------- */
  function drawMoonCastle(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const HEIGHT = C.HEIGHT;
    const P = window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art.Characters;
    const Skel = window.LydiaGame.Skeleton;
    const plot = state.plot || {};

    // Royal starry castle interior walls
    const wg = ctx.createLinearGradient(0, 0, 0, 520);
    wg.addColorStop(0, '#2a2252');
    wg.addColorStop(0.65, '#463878');
    wg.addColorStop(1, '#5e4c92');
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, WIDTH, 520);

    // Tall Stained-Glass Starry Castle Windows
    [350, 640, 930].forEach(function (cx) {
      P.archPath(ctx, cx - 58, 92, 116, 260, 58);
      ctx.fillStyle = '#fff3d4';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.save();
      P.archPath(ctx, cx - 48, 104, 96, 240, 48);
      ctx.clip();
      P.drawSkyAndClouds(ctx, cx - 48, 104, 96, 240, 'dream', t, { showSun: cx === 640, sunXRatio: 0.5, sunYRatio: 0.28, sunRadius: 22 });
      ctx.restore();
    });

    // Celestial marble castle floor
    P.drawTileFloor(ctx, 520, '#e6dff2', '#d2c6e8');

    // Left Portal back to Starlight Chasm (hitbox {18,242,146,282})
    drawDreamPortalArch(ctx, 20, 244, 142, 280, '← 长发峡谷', {
      frame: '#fbf0d4', badge: '#c98834', innerTop: '#563c82', innerBot: '#eab968', glow: 'rgba(255, 220, 130, 0.34)'
    }, t);

    // Prism Crystal Pedestal holding Gem #3: Starlight Key! (hitbox {555,340,170,210})
    const px = 640;
    P.drawShadowEllipse(ctx, px, 548, 84, 13, 0.22);
    P.fillStrokeRounded(ctx, px - 68, 496, 136, 48, 10, '#f4ebfb', INK, 2.4);
    P.fillStrokeRounded(ctx, px - 48, 422, 96, 80, 8, '#fff9f0', INK, 2.3);

    // Rainbow Prism Beam once aligned by Rainbow Princess!
    if (plot.prismLit) {
      const rb = ['#ff8aa8', '#ffe078', '#8ce3c4', '#85d4ff', '#d4a6ff'];
      ctx.save();
      ctx.globalAlpha = 0.45;
      rb.forEach(function (col, idx) {
        ctx.strokeStyle = col;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(px, 160);
        ctx.lineTo(px + (idx - 2) * 14, 422);
        ctx.stroke();
      });
      ctx.restore();
    }

    // Crystal Dome & Starlight Key Gem inside
    if (!plot.gemStar) {
      P.drawSparkles(ctx, px, 385, 62, t);
      ctx.fillStyle = plot.prismLit ? 'rgba(255, 242, 186, 0.34)' : 'rgba(210, 198, 255, 0.28)';
      ctx.strokeStyle = plot.prismLit ? '#ffe078' : '#d5c4ff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(px, 396, 44, Math.PI, 0);
      ctx.lineTo(px + 44, 422);
      ctx.lineTo(px - 44, 422);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawDreamGemBadge(ctx, px, 392 + Math.sin(t * 2.8) * 3, 'star', true, t);
    }

    // Dream Ms. Sonali (Moon Guardian) at x=885
    Chars.drawMsSonali(ctx, 885, C.WALK_Y, -1, t, {
      state: state,
      speech: Skel ? Skel.getSpeakerSpeech(state, 'sonali') : null
    });

    P.drawDustMotes(ctx, t, 180, 1100);
    drawDreamHudStrip(ctx, state, t);
  }

  function render(ctx, state, t) {
    const r = state.currentRoom;
    if (r === 'cloud_market') drawCloudMarket(ctx, state, t);
    else if (r === 'enchanted_forest') drawEnchantedForest(ctx, state, t);
    else if (r === 'mirror_lake') drawMirrorLake(ctx, state, t);
    else if (r === 'starlight_chasm') drawStarlightChasm(ctx, state, t);
    else if (r === 'moon_castle') drawMoonCastle(ctx, state, t);
    else drawStarlightPlaza(ctx, state, t);
  }

  window.LydiaGame.Scenes.Level5Dream = {
    render: render
  };
})();
