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
      const baseY = 115 + idx * 44;
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= C.WIDTH; x += 80) {
        const y = baseY + Math.sin(x * 0.0055 + t * (0.55 + idx * 0.18) + idx * 2) * 26;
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

  function drawSnowflakeCrystal(ctx, cx, cy, r, col, strokeCol) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = strokeCol || '#332930';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass === 0 ? (strokeCol || '#2b5876') : (col || '#e8fbff');
      ctx.lineWidth = pass === 0 ? 3.2 : 1.7;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(ca * r, sa * r);
        ctx.moveTo(ca * r * 0.62, sa * r * 0.62);
        ctx.lineTo(ca * r * 0.62 + Math.cos(a + 0.65) * r * 0.34, sa * r * 0.62 + Math.sin(a + 0.65) * r * 0.34);
        ctx.moveTo(ca * r * 0.62, sa * r * 0.62);
        ctx.lineTo(ca * r * 0.62 + Math.cos(a - 0.65) * r * 0.34, sa * r * 0.62 + Math.sin(a - 0.65) * r * 0.34);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawDreamPortalArch(ctx, x, y, w, h, label, tint, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const cx = x + w / 2;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    const theme = tint.theme || 'lavender';

    // Soft outer portal aura
    const glow = ctx.createRadialGradient(cx, y + h * 0.5, 16, cx, y + h * 0.5, w * 0.85);
    glow.addColorStop(0, tint.glow || 'rgba(220, 190, 255, 0.34)');
    glow.addColorStop(1, 'rgba(220, 190, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, y + h * 0.5, w * 0.85, 0, Math.PI * 2); ctx.fill();

    // Sculpted beveled stone threshold step at base
    P.fillStrokeRounded(ctx, x - 10, y + h - 14, w + 20, 16, 6, tint.step || tint.frame || '#efe4f8', INK, 2.2);

    // Sculpted outer stonework arch frame with bevel gradient
    P.drawClippedShape(ctx, function () {
      P.archPath(ctx, x, y, w, h - 8, w / 2);
    }, tint.frame || '#efe4f8', INK, 2.6, function () {
      const fg = ctx.createLinearGradient(x, y, x + w, y + h);
      fg.addColorStop(0, tint.frameHi || '#ffffff');
      fg.addColorStop(0.5, tint.frame || '#efe4f8');
      fg.addColorStop(1, tint.frameLo || '#c8b4dc');
      ctx.fillStyle = fg;
      ctx.fillRect(x, y, w, h);
    });
    // Subtle recessed carved molding line along arch
    P.archPath(ctx, x + 7, y + 8, w - 14, h - 18, (w - 14) / 2);
    ctx.strokeStyle = 'rgba(72, 54, 96, 0.3)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Inner swirling starry galaxy vortex doorway
    ctx.save();
    P.archPath(ctx, x + 16, y + 18, w - 32, h - 28, (w - 32) / 2);
    ctx.clip();
    const ig = ctx.createRadialGradient(cx, y + h * 0.5, 8, cx, y + h * 0.5, h * 0.65);
    ig.addColorStop(0, tint.innerBot || '#9e7ac8');
    ig.addColorStop(0.55, tint.innerTop || '#3c2a6a');
    ig.addColorStop(1, '#1a1236');
    ctx.fillStyle = ig;
    ctx.fillRect(x, y, w, h);
    // Swirling luminous galaxy spiral arms
    ctx.save();
    ctx.translate(cx, y + h * 0.52);
    ctx.rotate(t * 0.35);
    for (let arm = 0; arm < 3; arm++) {
      ctx.rotate((Math.PI * 2) / 3);
      ctx.strokeStyle = 'rgba(255, 246, 224, 0.28)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(10, 0, 22 + arm * 5, 0.2, 2.3);
      ctx.stroke();
    }
    ctx.restore();
    // Bright center star & drifting constellation sparkles
    P.drawFourPointStar(ctx, cx, y + h * 0.52, 8 + pulse * 3, '#fff9d6');
    for (let i = 0; i < 6; i++) {
      P.drawFourPointStar(
        ctx,
        x + 26 + ((i * 27) % Math.max(24, w - 52)),
        y + 38 + ((i * 41) % Math.max(40, h - 84)),
        3 + ((i + 1) % 3) + pulse * 1.6,
        '#fff6cc'
      );
    }
    ctx.restore();
    P.archPath(ctx, x + 16, y + 18, w - 32, h - 28, (w - 32) / 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.stroke();

    // Theme-specific ornate keystone crest & frame accents!
    if (theme === 'ice') {
      drawSnowflakeCrystal(ctx, cx, y + 4, 15, '#e8fbff', '#2b6a94');
      drawSnowflakeCrystal(ctx, x + 14, y + 58, 8, '#d4f6ff', '#2b6a94');
      drawSnowflakeCrystal(ctx, x + w - 14, y + 58, 8, '#d4f6ff', '#2b6a94');
    } else if (theme === 'forest') {
      // Climbing emerald ivy vines wrapping the stone arch!
      ctx.strokeStyle = '#3c7a4e';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x + 6, y + h - 24);
      ctx.quadraticCurveTo(x - 2, y + h * 0.5, x + 16, y + 48);
      ctx.quadraticCurveTo(cx, y - 6, x + w - 16, y + 48);
      ctx.quadraticCurveTo(x + w + 2, y + h * 0.5, x + w - 6, y + h - 24);
      ctx.stroke();
      [[x + 8, y + 190], [x + 4, y + 125], [x + 22, y + 44], [cx, y + 6], [x + w - 22, y + 44], [x + w - 4, y + 125], [x + w - 8, y + 190]].forEach(function (lf, idx) {
        ctx.fillStyle = idx % 2 === 0 ? '#78c47e' : '#56a364';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(lf[0], lf[1], 7, 4, idx * 0.5 - 0.4, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      });
    } else if (theme === 'gold') {
      // Gilded radiant sun-moon keystone medallion
      ctx.fillStyle = '#ffd966';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(cx, y + 6, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      P.drawFourPointStar(ctx, cx, y + 6, 9, '#fffdf0');
    } else if (theme === 'rose') {
      // Climbing rose vines with miniature pink blooms wrapping the arch!
      ctx.strokeStyle = '#3f7854';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x + 7, y + h - 22);
      ctx.quadraticCurveTo(x - 1, y + h * 0.5, x + 16, y + 46);
      ctx.quadraticCurveTo(cx, y - 6, x + w - 16, y + 46);
      ctx.quadraticCurveTo(x + w + 1, y + h * 0.5, x + w - 7, y + h - 22);
      ctx.stroke();
      [[x + 8, y + 178], [x + 12, y + 102], [x + 26, y + 42], [cx, y + 5], [x + w - 26, y + 42], [x + w - 12, y + 102], [x + w - 8, y + 178]].forEach(function (bl, idx) {
        const rr = idx === 3 ? 11 : 6.8;
        ctx.fillStyle = '#5da872';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.ellipse(bl[0] - rr * 0.9, bl[1] + 4, 5.5, 3, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(bl[0] + rr * 0.9, bl[1] + 4, 5.5, 3, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = idx === 3 ? '#ff7ab2' : '#ff9ec8';
        ctx.beginPath(); ctx.arc(bl[0], bl[1], rr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffe2ef';
        ctx.beginPath(); ctx.arc(bl[0] - rr * 0.15, bl[1] - rr * 0.15, rr * 0.45, 0, Math.PI * 2); ctx.fill();
      });
    } else if (theme === 'pink') {
      // Sculpted pastel star crest & decorative corner pearls
      ctx.fillStyle = '#ffb2d2';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(cx, y + 6, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      P.drawFourPointStar(ctx, cx, y + 6, 8, '#fff7d4');
    } else {
      // Lavender starry crescent crest
      ctx.fillStyle = '#e5d4f8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(cx, y + 6, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      P.drawFourPointStar(ctx, cx, y + 6, 7.5, '#ffe888');
    }

    // Crisp sign badge above arch
    P.drawLabelBox(ctx, cx - 72, y - 46, 144, 34, label, {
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
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
      const gc = kind === 'sun'
        ? 'rgba(255, 224, 112, 0.58)'
        : (kind === 'frost'
          ? 'rgba(130, 232, 255, 0.58)'
          : (kind === 'rose' ? 'rgba(255, 138, 198, 0.62)' : 'rgba(230, 178, 255, 0.62)'));
      glow.addColorStop(0, gc);
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
    }
    ctx.scale(pulse, pulse);
    const g = ctx.createLinearGradient(-10, -14, 10, 14);
    if (lit) {
      if (kind === 'sun') { g.addColorStop(0, '#fff3a8'); g.addColorStop(0.5, '#ffd052'); g.addColorStop(1, '#e8962c'); }
      else if (kind === 'frost') { g.addColorStop(0, '#e8fbff'); g.addColorStop(0.5, '#7ee2ff'); g.addColorStop(1, '#3c9ed4'); }
      else if (kind === 'rose') { g.addColorStop(0, '#ffe6f2'); g.addColorStop(0.5, '#ff72b0'); g.addColorStop(1, '#c43172'); }
      else { g.addColorStop(0, '#f8e6ff'); g.addColorStop(0.5, '#d494ff'); g.addColorStop(1, '#8c52cc'); }
    } else {
      g.addColorStop(0, 'rgba(84, 72, 114, 0.65)');
      g.addColorStop(1, 'rgba(46, 38, 68, 0.72)');
    }
    ctx.fillStyle = g;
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
      // Inner gem facet highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.moveTo(0, -10); ctx.lineTo(6, -2); ctx.lineTo(0, 2); ctx.lineTo(-6, -2);
      ctx.closePath(); ctx.fill();
      P.drawFourPointStar(ctx, 0, 0, 6.2, '#fffdf4');
    }
    ctx.restore();
  }

  function drawHudItemIcon(ctx, cx, cy, kind, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    if (kind === 'honey') {
      // Plump golden honey jar with cream lid & amber glint
      P.fillStrokeRounded(ctx, -11, -7, 22, 20, 7, '#f8b93c', INK, 1.8);
      ctx.fillStyle = '#ffe582';
      ctx.beginPath(); ctx.ellipse(-4, 0, 3.5, 6, -0.15, 0, Math.PI * 2); ctx.fill();
      P.fillStrokeRounded(ctx, -9, -13, 18, 7, 3, '#fff6df', INK, 1.6);
      ctx.fillStyle = '#e07a5f';
      ctx.fillRect(-10, 1, 20, 5);
    } else if (kind === 'feather') {
      // Glowing purple-gold owl feather
      ctx.rotate(0.32);
      const fg = ctx.createLinearGradient(0, -16, 0, 14);
      fg.addColorStop(0, '#fff5b8');
      fg.addColorStop(0.5, '#d6b0ff');
      fg.addColorStop(1, '#8c62c4');
      ctx.fillStyle = fg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.ellipse(0, -2, 8, 15, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#fff9df';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 16); ctx.stroke();
    } else if (kind === 'cloudPillow') {
      // Crisp outlined fluffy white Cloud Pillow with lavender ribbon bow & golden moon!
      const pg = ctx.createRadialGradient(-3, -4, 2, 0, 2, 18);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.7, '#eef0fc');
      pg.addColorStop(1, '#c8c4e4');
      ctx.fillStyle = pg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-12, 7);
      ctx.bezierCurveTo(-18, 6, -18, -4, -11, -6);
      ctx.bezierCurveTo(-9, -13, 0, -14, 5, -8);
      ctx.bezierCurveTo(12, -12, 19, -5, 16, 2);
      ctx.bezierCurveTo(18, 8, 11, 12, 4, 10);
      ctx.bezierCurveTo(-2, 12, -9, 11, -12, 7);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#9262c8';
      ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.moveTo(-1, -11); ctx.quadraticCurveTo(3, 0, 2, 10); ctx.stroke();
      ctx.fillStyle = '#c498f2'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(-3, -6, 5, 2.8, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(5, -5, 5, 2.8, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe078';
      ctx.beginPath(); ctx.arc(1, -2, 2.8, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'windchime') {
      // Sparkling cyan hexagonal ice crystal windchime
      ctx.fillStyle = '#9be8ff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(0, -14); ctx.lineTo(12, -6); ctx.lineTo(8, -2); ctx.lineTo(-8, -2); ctx.lineTo(-12, -6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      [[-7, 7, 7], [0, 10, 9], [7, 7, 7]].forEach(function (ch) {
        ctx.strokeStyle = '#489ec4'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(ch[0], -2); ctx.lineTo(ch[0], ch[1] - 4); ctx.stroke();
        ctx.fillStyle = '#ccf6ff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(ch[0], ch[1] - 5); ctx.lineTo(ch[0] + 3.2, ch[1]);
        ctx.lineTo(ch[0], ch[1] + 5); ctx.lineTo(ch[0] - 3.2, ch[1]);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      });
    } else if (kind === 'hairRibbon') {
      // Radiant golden magic hair ribbon bow
      ctx.fillStyle = '#ffd558';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.ellipse(-8, -2, 8, 6, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(8, -2, 8, 6, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-2, 2); ctx.lineTo(-8, 14); ctx.lineTo(-1, 11); ctx.closePath();
      ctx.moveTo(2, 2); ctx.lineTo(8, 14); ctx.lineTo(1, 11); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff5b8';
      ctx.beginPath(); ctx.arc(0, -2, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      P.drawFourPointStar(ctx, 0, 0, 9 + Math.sin(t * 3) * 1.5, '#ffd862');
    }
    ctx.restore();
  }

  function drawDreamHudStrip(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const P = window.LydiaGame.Art.Primitives;
    const p = state.plot || {};
    const x = 736, y = 12, w = 460, h = 64;
    ctx.save();
    // Outer frosted cream storybook pill
    P.fillStrokeRounded(ctx, x, y, w, h, 32, 'rgba(255, 250, 240, 0.93)', 'rgba(130, 102, 168, 0.72)', 2.2);

    // Left section: Dream Gems (enlarged label + 4 large radiant gem sockets!)
    ctx.fillStyle = '#4c3a6e';
    ctx.font = '800 16px ' + C.FONT_FAMILY;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('梦境宝石', x + 18, y + 32);

    const gemSpecs = [
      { kind: 'sun', lit: Boolean(p.gemSun || p.placedSun), gx: x + 114 },
      { kind: 'frost', lit: Boolean(p.gemFrost || p.placedFrost), gx: x + 154 },
      { kind: 'rose', lit: Boolean(p.gemRose || p.placedRose), gx: x + 194 },
      { kind: 'star', lit: Boolean(p.gemStar || p.placedStar), gx: x + 234 }
    ];
    gemSpecs.forEach(function (gs) {
      ctx.save();
      ctx.translate(gs.gx, y + 32);
      ctx.scale(1.24, 1.24);
      drawDreamGemBadge(ctx, 0, 0, gs.kind, gs.lit, t);
      ctx.restore();
    });

    // Subtle divider between Gems & Carried Items tray
    ctx.strokeStyle = 'rgba(130, 102, 168, 0.32)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 264, y + 13);
    ctx.lineTo(x + 264, y + h - 13);
    ctx.stroke();

    // Right section: Spacious Dedicated Carried-Item Tray with large crisp storybook icons!
    const trayX = x + 276, trayY = y + 8, trayW = 172, trayH = 48;
    P.fillStrokeRounded(ctx, trayX, trayY, trayW, trayH, 24, 'rgba(239, 229, 252, 0.88)', 'rgba(146, 118, 186, 0.48)', 1.6);

    const carried = [];
    if (p.hasHoney && !p.gaveHoney) carried.push('honey');
    if (p.hasFeather && !p.frogAwakened) carried.push('feather');
    if (p.hasCloudPillow && !p.dragonAsleep) carried.push('cloudPillow');
    if (p.hasWindchime && !p.gemFrost) carried.push('windchime');
    if (p.hasHairRibbon && !p.chasmCrossed) carried.push('hairRibbon');

    if (carried.length === 0) {
      ctx.fillStyle = 'rgba(116, 94, 152, 0.65)';
      ctx.font = '700 13.5px ' + C.FONT_FAMILY;
      ctx.textAlign = 'center';
      ctx.fillText('✨ 随身物品', trayX + trayW / 2, trayY + trayH / 2 + 0.5);
    } else {
      const slotSpan = Math.min(44, (trayW - 26) / carried.length);
      const startX = trayX + trayW / 2 - ((carried.length - 1) * slotSpan) / 2;
      carried.forEach(function (kind, idx) {
        drawHudItemIcon(ctx, startX + idx * slotSpan, trayY + trayH / 2, kind, t);
      });
    }
    ctx.restore();
  }

  function drawSkyLantern(ctx, lx, ly, scale, alpha) {
    const INK = window.LydiaGame.Constants.INK;
    if (alpha != null && alpha <= 0.01) return;
    ctx.save();
    if (alpha != null) ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.translate(lx, ly);
    ctx.scale(scale, scale);
    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
    halo.addColorStop(0, 'rgba(255, 224, 132, 0.58)');
    halo.addColorStop(1, 'rgba(255, 224, 132, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
    const lg = ctx.createLinearGradient(0, -16, 0, 14);
    lg.addColorStop(0, '#f39c4b');
    lg.addColorStop(0.55, '#ffd46e');
    lg.addColorStop(1, '#fff6c2');
    ctx.fillStyle = lg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-11, -12);
    ctx.quadraticCurveTo(0, -17, 11, -12);
    ctx.quadraticCurveTo(13, 0, 8, 13);
    ctx.lineTo(-8, 13);
    ctx.quadraticCurveTo(-13, 0, -11, -12);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fffef0';
    ctx.beginPath(); ctx.ellipse(0, 12, 6, 2.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawFlyingGems(ctx, state, t) {
    const plot = state && state.plot;
    if (!plot || !plot.gemFlights || !plot.gemFlights.length) return;
    const P = window.LydiaGame.Art.Primitives;
    plot.gemFlights.forEach(function (f) {
      if (f.done || f.t < 0) return;
      const u = Math.max(0, Math.min(1, f.t / f.dur));
      const ease = 0.5 - 0.5 * Math.cos(u * Math.PI);
      const gx = f.startX + (f.targetX - f.startX) * ease;
      const gy = f.startY + (f.targetY - f.startY) * ease - Math.sin(u * Math.PI) * 96;
      // Glowing stardust ribbon tail behind flying crystal
      for (let ti = 1; ti <= 3; ti++) {
        const tu = Math.max(0, u - ti * 0.06);
        const te = 0.5 - 0.5 * Math.cos(tu * Math.PI);
        const tx = f.startX + (f.targetX - f.startX) * te;
        const ty = f.startY + (f.targetY - f.startY) * te - Math.sin(tu * Math.PI) * 96;
        const col = f.kind === 'sun' ? '#ffe078' : (f.kind === 'frost' ? '#8ce8ff' : (f.kind === 'rose' ? '#ff94c8' : '#e0a6ff'));
        ctx.save();
        ctx.globalAlpha = 0.65 - ti * 0.16;
        P.drawFourPointStar(ctx, tx, ty, 7 - ti * 1.4, col);
        ctx.restore();
      }
      ctx.save();
      ctx.translate(gx, gy);
      const sc = 1.25 - 0.25 * u;
      ctx.scale(sc, sc);
      drawDreamGemBadge(ctx, 0, 0, f.kind, true, t);
      ctx.restore();
    });
  }

  /* -------------------------------------------------------------
   * ROOM 1: Starlight Plaza (Central Hub + Ornate Moon Lantern Tower)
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

    // Distant silhouette dreamland hills & castle spires on horizon
    ctx.fillStyle = '#36275e';
    ctx.beginPath();
    ctx.moveTo(0, 445);
    ctx.quadraticCurveTo(260, 382, 560, 430);
    ctx.quadraticCurveTo(920, 368, WIDTH, 425);
    ctx.lineTo(WIDTH, 535);
    ctx.lineTo(0, 535);
    ctx.closePath();
    ctx.fill();

    // Glowing lavender marble plaza floor with celestial grid tiles
    const fl = ctx.createLinearGradient(0, 520, 0, HEIGHT);
    fl.addColorStop(0, '#d5c7eb');
    fl.addColorStop(1, '#a996ca');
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

    // Left portal to Rainbow Cloud Market (hitbox {16,245,146,280})
    drawDreamPortalArch(ctx, 18, 250, 142, 274, '← 彩虹集市', {
      theme: 'pink', frame: '#f6d6ea', frameHi: '#fff4fb', frameLo: '#d6a4c8',
      badge: '#d66ea3', innerTop: '#6c3e92', innerBot: '#f6b2d4', glow: 'rgba(255, 180, 224, 0.36)'
    }, t);

    // North-Left Rose Vine Arch to Rose Dream Garden (hitbox {198,242,142,284})
    drawDreamPortalArch(ctx, 200, 246, 138, 278, '玫瑰花园 ↑', {
      theme: 'rose', frame: '#fad8e6', frameHi: '#fff4f9', frameLo: '#d89ab6',
      badge: '#d84a83', innerTop: '#56265e', innerBot: '#f79bc4', glow: 'rgba(255, 142, 198, 0.40)'
    }, t);

    // North-Right Crystal Arch to Frozen Mirror Lake (hitbox {850,242,146,284})
    drawDreamPortalArch(ctx, 852, 246, 142, 278, '冰雪镜湖 ↑', {
      theme: 'ice', frame: '#cdeefc', frameHi: '#f4fcff', frameLo: '#8cc9e8',
      badge: '#2f96be', innerTop: '#245286', innerBot: '#8ce0f8', glow: 'rgba(130, 232, 255, 0.38)'
    }, t);

    // Right Portal to Starlight Chasm (hitbox {1114,245,148,280})
    drawDreamPortalArch(ctx, 1118, 250, 142, 274, '长发峡谷 →', {
      theme: 'gold', frame: '#f6dfaa', frameHi: '#fff8e2', frameLo: '#c99c4e',
      badge: '#c98834', innerTop: '#4e3578', innerBot: '#eab968', glow: 'rgba(255, 220, 130, 0.36)'
    }, t);

    // ORNATE MOON LANTERN TOWER (hitbox {558,158,164,378})
    const tx = 640;
    const gemsLit = (plot.placedSun ? 1 : 0) + (plot.placedFrost ? 1 : 0) + (plot.placedRose ? 1 : 0) + (plot.placedStar ? 1 : 0);
    if (gemsLit > 0 || plot.festivalLit) {
      const auraR = 135 + gemsLit * 48;
      const aura = ctx.createRadialGradient(tx, 245, 18, tx, 245, auraR);
      aura.addColorStop(0, 'rgba(255, 246, 178, ' + (0.30 + gemsLit * 0.14).toFixed(2) + ')');
      aura.addColorStop(1, 'rgba(255, 244, 178, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(tx, 245, auraR, 0, Math.PI * 2); ctx.fill();
    }
    P.drawShadowEllipse(ctx, tx, 534, 102, 15, 0.24);
    // Stepped beveled octagonal ivory marble plinth
    P.fillStrokeRounded(ctx, tx - 86, 502, 172, 32, 8, '#ebe2f2', INK, 2.3);
    P.fillStrokeRounded(ctx, tx - 70, 476, 140, 30, 7, '#f4edf9', INK, 2.2);
    P.fillStrokeRounded(ctx, tx - 56, 456, 112, 24, 6, '#e2d4ec', INK, 2.0);
    // Tapered carved marble shaft with recessed golden starlight medallion column
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(tx - 44, 460);
      ctx.lineTo(tx - 38, 294);
      ctx.lineTo(tx + 38, 294);
      ctx.lineTo(tx + 44, 460);
      ctx.closePath();
    }, '#f9f4eb', INK, 2.4, function () {
      const sg = ctx.createLinearGradient(tx - 44, 0, tx + 44, 0);
      sg.addColorStop(0, '#fffdf7');
      sg.addColorStop(0.55, '#f2e8da');
      sg.addColorStop(1, '#d9cbb8');
      ctx.fillStyle = sg;
      ctx.fillRect(tx - 46, 292, 92, 170);
      // Recessed central gem niche panel with gilded trim (holds 4 vertical dream gems!)
      P.fillStrokeRounded(ctx, tx - 24, 304, 48, 150, 12, '#e6dcf0', '#c9a66b', 1.8);
    });
    // Sculpted cornice collar below lantern chamber
    P.fillStrokeRounded(ctx, tx - 54, 282, 108, 16, 6, '#e6c57a', INK, 2.1);

    // Ornate Hexagonal Glass Lantern Chamber with golden Gothic mullions & radiant 8-point star!
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, tx - 48, 198, 96, 86, 12);
    }, gemsLit >= 4 ? '#fff7c4' : '#7b6fa0', INK, 2.4, function () {
      const lg = ctx.createRadialGradient(tx, 242, 6, tx, 242, 54);
      if (gemsLit >= 4) {
        lg.addColorStop(0, '#ffffff');
        lg.addColorStop(0.45, '#fff4b0');
        lg.addColorStop(1, '#f0be5e');
      } else {
        lg.addColorStop(0, '#b5a2d6');
        lg.addColorStop(0.65, '#72629c');
        lg.addColorStop(1, '#4c3e73');
      }
      ctx.fillStyle = lg;
      ctx.fillRect(tx - 50, 196, 100, 90);
      // Three arched gilded lantern window panes
      ctx.strokeStyle = '#c9933a';
      ctx.lineWidth = 3.0;
      [-24, 24].forEach(function (mx) {
        ctx.beginPath(); ctx.moveTo(tx + mx, 198); ctx.lineTo(tx + mx, 284); ctx.stroke();
      });
      ctx.beginPath();
      ctx.arc(tx, 224, 22, Math.PI, 0);
      ctx.stroke();
      // Radiant 8-point star core
      P.drawFourPointStar(ctx, tx, 242, gemsLit >= 4 ? 21 : 13, gemsLit >= 4 ? '#ffffff' : 'rgba(255, 244, 196, 0.62)');
    });
    // Gilded filigree bell dome cap
    P.fillStrokeRounded(ctx, tx - 56, 192, 112, 11, 5, '#e8bc5c', INK, 2.0);
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(tx - 50, 194);
      ctx.bezierCurveTo(tx - 44, 152, tx - 16, 152, tx, 138);
      ctx.bezierCurveTo(tx + 16, 152, tx + 44, 152, tx + 50, 194);
      ctx.closePath();
    }, '#e6b54c', INK, 2.3, function () {
      const dg = ctx.createLinearGradient(tx - 50, 140, tx + 50, 194);
      dg.addColorStop(0, '#ffe48f');
      dg.addColorStop(0.55, '#e4ae42');
      dg.addColorStop(1, '#b87f24');
      ctx.fillStyle = dg;
      ctx.fillRect(tx - 52, 136, 104, 62);
      // Decorative dome ribs
      ctx.strokeStyle = 'rgba(130, 82, 22, 0.45)';
      ctx.lineWidth = 1.6;
      [-24, 0, 24].forEach(function (rx) {
        ctx.beginPath(); ctx.moveTo(tx, 140); ctx.quadraticCurveTo(tx + rx * 1.15, 166, tx + rx, 194); ctx.stroke();
      });
    });
    // Sculpted Golden Crescent Moon Finial atop dome (shared transparent crescent!)
    P.drawCrescentMoon(ctx, tx, 122, 15, {
      fill: '#ffe985',
      stroke: INK,
      lw: 2.0,
      glowColor: gemsLit >= 4 ? 'rgba(255, 236, 148, 0.65)' : 'rgba(255, 236, 148, 0.25)',
      glowRadius: 30
    });

    // 4 Vertical Carved Dream Gem Sockets on tower front! (Sun, Frost, Rose, Star)
    drawDreamGemBadge(ctx, tx, 325, 'sun', Boolean(plot.placedSun), t);
    drawDreamGemBadge(ctx, tx, 360, 'frost', Boolean(plot.placedFrost), t);
    drawDreamGemBadge(ctx, tx, 395, 'rose', Boolean(plot.placedRose), t);
    drawDreamGemBadge(ctx, tx, 430, 'star', Boolean(plot.placedStar), t);

    const hasUnplaced =
      (plot.gemSun && !plot.placedSun) ||
      (plot.gemFrost && !plot.placedFrost) ||
      (plot.gemRose && !plot.placedRose) ||
      (plot.gemStar && !plot.placedStar);
    if (hasUnplaced) {
      P.drawSparkles(ctx, tx, 378, 80, t);
    }

    // Smoothly staggered sky lanterns lifting off from the plaza horizon behind the cast!
    if (plot.festivalLit) {
      const elapsed = plot.festivalElapsed || 0;
      for (let i = 0; i < 12; i++) {
        const launchDelay = 0.25 + i * 0.26;
        if (elapsed < launchDelay) continue;
        const age = elapsed - launchDelay;
        const speed = 44 + (i % 4) * 9;
        const startY = 538 + (i % 3) * 16;
        const ly = startY - age * speed;
        if (ly < -32) continue;
        const fadeIn = Math.min(1, age / 0.85);
        const fadeTop = ly < 52 ? Math.max(0, (ly + 24) / 76) : 1;
        const lx = 96 + i * 98 + Math.sin(age * 1.5 + i) * 16;
        const sc = (0.58 + Math.min(0.42, age * 0.14)) * (0.84 + (i % 3) * 0.14);
        drawSkyLantern(ctx, lx, ly, sc, fadeIn * fadeTop);
      }
    }

    // Dream Guide Mom beside the Moon Lantern Tower
    Chars.drawMom(ctx, 432, C.WALK_Y, 1, plot.festivalLit ? 'happy' : 'idle', t, {
      state: state,
      speech: Skel ? Skel.getSpeakerSpeech(state, 'mom') : null
    });

    // Grand Star Festival celebration: ALL friends emerge smoothly from their portals!
    if (plot.festivalLit) {
      const Animals = window.LydiaGame.Art.Animals;
      const cast = plot.finaleCast || [];
      cast.forEach(function (m) {
        if (!m.started || m.alpha <= 0.01) return;
        const moving = !m.arrived;
        const commonOpts = {
          state: state,
          charId: 'finale_' + m.id,
          faceDir: m.faceDir,
          walking: moving,
          walkPhase: m.walkPhase,
          speech: Skel ? Skel.getSpeakerSpeech(state, m.speaker || m.id) : null
        };
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, m.alpha));
        if (m.id === 'sarah') {
          Chars.drawMsSarah(ctx, m.x, m.y, m.faceDir, moving ? 'idle' : 'wave', t, commonOpts);
        } else if (m.id === 'sherry') {
          Chars.drawSherry(ctx, m.x, m.y, t, commonOpts);
        } else if (m.id === 'friend') {
          Chars.drawClassmate(ctx, m.x, m.y, false, t, commonOpts);
        } else if (m.id === 'joyce') {
          Chars.drawJoyce(ctx, m.x, m.y, t, commonOpts);
        } else if (m.id === 'dad') {
          Chars.drawDad(ctx, m.x, m.y, m.faceDir, moving ? 'idle' : 'happy', t, commonOpts);
        } else if (m.id === 'teacher') {
          Chars.drawTeacherMeng(ctx, m.x, m.y, m.faceDir, moving ? 'idle' : 'wave', t, commonOpts);
        } else if (m.id === 'sonali') {
          Chars.drawMsSonali(ctx, m.x, m.y, m.faceDir, t, Object.assign({ pose: moving ? 'idle' : 'wave' }, commonOpts));
        } else if (m.id === 'dragon') {
          drawMoonlightDragon(ctx, m.x, m.y, m.faceDir, false, t, { scale: 0.72, happy: true });
        } else if (m.id === 'frog' && Animals && typeof Animals.drawTransformedAnimal === 'function') {
          const hopH = moving ? Math.abs(Math.sin(m.walkPhase * 1.4)) * -18 : Math.abs(Math.sin(t * 4.5)) * -5;
          Animals.drawTransformedAnimal(ctx, 'frog', m.x, m.y, m.faceDir, t, {
            wearsCrown: true,
            extraHop: hopH,
            speech: Skel ? Skel.getSpeakerSpeech(state, 'frog') : null
          });
        }
        ctx.restore();
      });
    }

    P.drawDustMotes(ctx, t, 120, 1160);
    drawDreamHudStrip(ctx, state, t);
  }

  /* -------------------------------------------------------------
   * ROOM 2: Rainbow Cloud Market (Candy Stall + Winged Chest + Star Oven)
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
    ctx.globalAlpha = 0.58;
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
    P.drawCircleCluster(ctx, cloudPuffs, 'rgba(255, 245, 255, 0.86)', 0);
    const fl = ctx.createLinearGradient(0, 520, 0, HEIGHT);
    fl.addColorStop(0, '#f8eaf7');
    fl.addColorStop(1, '#dec2e5');
    ctx.fillStyle = fl;
    ctx.fillRect(0, 520, WIDTH, HEIGHT - 520);

    // Left Portal to Enchanted Forest (hitbox {16,245,146,280})
    drawDreamPortalArch(ctx, 20, 248, 142, 276, '← 魔法森林', {
      theme: 'forest', frame: '#c9e4cc', frameHi: '#eef9ef', frameLo: '#8ab892',
      badge: '#4c8e63', innerTop: '#1d443c', innerBot: '#6cb882', glow: 'rgba(138, 224, 168, 0.36)'
    }, t);

    // Right Portal back to Starlight Plaza (hitbox {1115,245,148,280})
    drawDreamPortalArch(ctx, 1118, 248, 142, 276, '星光广场 →', {
      theme: 'lavender', frame: '#ebe0f6', frameHi: '#faf5ff', frameLo: '#bfa8da',
      badge: '#644c94', innerTop: '#3e2d6e', innerBot: '#9474c8', glow: 'rgba(220, 190, 255, 0.36)'
    }, t);

    // SHERRY'S DREAMY RAINBOW CANDY STALL (backdrop for Sherry at x=404)
    P.drawShadowEllipse(ctx, 404, 530, 134, 14, 0.18);
    // Warm cream stall interior & wooden candy shelves in back
    P.fillStrokeRounded(ctx, 294, 326, 220, 198, 8, '#fff7ed', INK, 2.2);
    // Back wooden candy shelf unit
    P.fillStrokeRounded(ctx, 360, 344, 126, 98, 4, '#d9a876', INK, 1.7);
    [376, 408].forEach(function (sy) {
      ctx.fillStyle = '#9c6e44';
      ctx.fillRect(364, sy, 118, 5);
      for (let j = 0; j < 4; j++) {
        const jx = 378 + j * 29;
        P.fillStrokeRounded(ctx, jx - 8, sy - 20, 16, 19, 5, ['#ff9ec0', '#ffe078', '#8ce3c4', '#9ec8ff'][(j + sy) % 4], INK, 1.3);
        P.fillStrokeRounded(ctx, jx - 6, sy - 23, 12, 4, 2, '#fffdf7', INK, 1.1);
      }
    });
    // Timber corner support posts
    P.fillStrokeRounded(ctx, 288, 324, 14, 200, 3, '#c48d59', INK, 1.9);
    P.fillStrokeRounded(ctx, 506, 324, 14, 200, 3, '#c48d59', INK, 1.9);
    // Sloped Pastel Rainbow Striped Canopy Roof + Scalloped Valance Flaps!
    const awningCols = ['#ff9bb8', '#ffc480', '#ffea85', '#9ae3b8', '#98d2ff', '#caa6ff'];
    for (let i = 0; i < 6; i++) {
      const ax = 274 + i * 43.5;
      ctx.fillStyle = awningCols[i];
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(ax + 6, 280);
      ctx.lineTo(ax + 49.5, 280);
      ctx.lineTo(ax + 43.5, 322);
      ctx.lineTo(ax, 322);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Scalloped curved flap hanging along bottom edge
      ctx.beginPath();
      ctx.arc(ax + 21.75, 322, 21.75, 0, Math.PI);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    // Warm fairy string lights draped under canopy + dangling star & crescent charms!
    ctx.strokeStyle = '#6c5244';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(286, 332); ctx.quadraticCurveTo(404, 366, 522, 332);
    ctx.stroke();
    for (let b = 0; b < 7; b++) {
      const bp = (b + 0.5) / 7;
      const bx = 286 + bp * 236;
      const by = 332 + Math.sin(bp * Math.PI) * 18;
      ctx.fillStyle = '#fff09c';
      ctx.beginPath(); ctx.arc(bx, by + 3, 4.2, 0, Math.PI * 2); ctx.fill();
    }
    // Dangling star (left) & moon (right) charms from awning corners
    ctx.strokeStyle = '#9c6e44'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(278, 334); ctx.lineTo(278, 362); ctx.moveTo(530, 334); ctx.lineTo(530, 362); ctx.stroke();
    P.drawFourPointStar(ctx, 278, 368, 8, '#ffe078');
    P.drawCrescentMoon(ctx, 530, 368, 7.5, { fill: '#ffe078', stroke: INK, lw: 1.3 });

    // Carved Wooden Counter with apothecary candy jars, tiny chalkboard & front fairy lights
    P.fillStrokeRounded(ctx, 282, 444, 244, 82, 7, '#c8925e', INK, 2.2);
    P.fillStrokeRounded(ctx, 294, 456, 220, 58, 5, '#d9a876', '#8c5e38', 1.6);
    P.fillStrokeRounded(ctx, 274, 438, 260, 14, 5, '#e5ba86', INK, 2.1);
    // Glass apothecary candy jars filled with pastel sweets on counter!
    [[314, 24], [348, 19]].forEach(function (jr) {
      P.fillStrokeRounded(ctx, jr[0] - 13, 438 - jr[1], 26, jr[1], 7, 'rgba(235, 250, 255, 0.86)', INK, 1.6);
      ['#ff8aa8', '#ffe078', '#8ce3c4', '#9ec8ff'].forEach(function (c, ci) {
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.arc(jr[0] - 6 + (ci % 2) * 11, 433 - Math.floor(ci / 2) * 7, 4.2, 0, Math.PI * 2); ctx.fill();
      });
      P.fillStrokeRounded(ctx, jr[0] - 10, 434 - jr[1], 20, 5, 2, '#f2e8dc', INK, 1.2);
    });
    // Cute wooden A-frame chalkboard menu on right counter
    P.fillStrokeRounded(ctx, 474, 408, 28, 31, 3, '#a47044', INK, 1.5);
    ctx.fillStyle = '#38464c'; ctx.fillRect(478, 412, 20, 22);
    P.drawLabelBox(ctx, 326, 244, 156, 32, '🌈 彩虹糖果铺', {
      radius: 10, fill: '#e06da8', stroke: INK, lw: 2.0, textColor: '#fffaf0', font: '800 15px ' + C.FONT_FAMILY
    });

    Chars.drawSherry(ctx, 404, C.WALK_Y, t, {
      state: state,
      faceDir: 1,
      speech: Skel ? Skel.getSpeakerSpeech(state, 'sherry') : null
    });
    if (!plot.sherryRevealedChest) {
      P.drawSparkles(ctx, 404, 465, 52, t);
    }

    // WINGED LAVENDER MYSTERY CLOUD CHEST with ornate gold brackets & rainbow heart padlock (hitbox {618,410,124,126})
    const chX = 680, chY = 492;
    P.drawShadowEllipse(ctx, chX, 534, 68, 12, 0.22);
    if (plot.sherryRevealedChest && !plot.hasHoney) {
      P.drawSparkles(ctx, chX, chY - 12, 62, t);
    }
    // Fluffy layered feathered cloud wings fanning from each side!
    [-1, 1].forEach(function (side) {
      ctx.save();
      ctx.translate(chX + side * 46, chY - 16);
      ctx.scale(side, 1);
      const wg = ctx.createLinearGradient(0, -24, 34, 14);
      wg.addColorStop(0, '#ffffff');
      wg.addColorStop(1, '#e2d2f6');
      ctx.fillStyle = wg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.quadraticCurveTo(18, -28, 36, -24);
      ctx.quadraticCurveTo(38, -8, 22, -4);
      ctx.quadraticCurveTo(34, 2, 26, 12);
      ctx.quadraticCurveTo(14, 18, 0, 12);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    });
    // Lavender wood-plank chest body & gold corner straps
    P.fillStrokeRounded(ctx, chX - 46, chY - 14, 92, 52, 8, '#b689d9', INK, 2.3);
    ctx.strokeStyle = 'rgba(72, 46, 102, 0.35)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(chX - 44, chY + 4); ctx.lineTo(chX + 44, chY + 4); ctx.moveTo(chX - 44, chY + 20); ctx.lineTo(chX + 44, chY + 20); ctx.stroke();
    // Ornate gold vertical bands & bottom corners
    P.fillStrokeRounded(ctx, chX - 48, chY - 14, 14, 52, 4, '#f0c45c', INK, 1.8);
    P.fillStrokeRounded(ctx, chX + 34, chY - 14, 14, 52, 4, '#f0c45c', INK, 1.8);
    // Curved domed lavender lid (lifted open if honey collected!)
    const lidY = plot.hasHoney ? chY - 56 : chY - 38;
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(chX - 50, lidY + 26);
      ctx.quadraticCurveTo(chX - 48, lidY - 6, chX, lidY - 6);
      ctx.quadraticCurveTo(chX + 48, lidY - 6, chX + 50, lidY + 26);
      ctx.closePath();
    }, '#cfa6ee', INK, 2.3, function () {
      ctx.fillStyle = '#f0c45c';
      ctx.fillRect(chX - 50, lidY - 6, 14, 34);
      ctx.fillRect(chX + 36, lidY - 6, 14, 34);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fillRect(chX - 32, lidY - 2, 64, 7);
    });
    P.fillStrokeRounded(ctx, chX - 52, lidY + 20, 104, 9, 4, '#f0c45c', INK, 1.8);
    // Rainbow-striped Heart Padlock in center!
    ctx.save();
    ctx.translate(chX, chY - 6);
    const hg = ctx.createLinearGradient(-11, -9, 11, 12);
    hg.addColorStop(0, '#ff8aa8');
    hg.addColorStop(0.35, '#ffe078');
    hg.addColorStop(0.68, '#8ce3c4');
    hg.addColorStop(1, '#9ec8ff');
    ctx.fillStyle = hg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.bezierCurveTo(-15, 2, -14, -11, -5, -11);
    ctx.bezierCurveTo(-1, -11, 0, -7, 0, -7);
    ctx.bezierCurveTo(0, -7, 1, -11, 5, -11);
    ctx.bezierCurveTo(14, -11, 15, 2, 0, 12);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(0, -1, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (plot.chestScanGlow > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, plot.chestScanGlow);
      rbCols.forEach(function (col, idx) {
        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(chX, chY - 8, 24 + idx * 8, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();
    }

    // STORYBOOK DOMED STAR BAKER'S OVEN (cream stone dome, brick hearth, golden croissants, flour sacks & peel!)
    P.drawShadowEllipse(ctx, 888, 530, 74, 12, 0.2);
    // Brick chimney on upper-right puffing star smoke clouds!
    P.fillStrokeRounded(ctx, 906, 376, 22, 34, 4, '#d9986c', INK, 2.0);
    P.fillStrokeRounded(ctx, 902, 372, 30, 7, 2.5, '#c27b52', INK, 1.7);
    ctx.fillStyle = 'rgba(255, 250, 236, 0.78)';
    ctx.beginPath();
    ctx.arc(922 + Math.sin(t * 2) * 3, 358, 9, 0, Math.PI * 2);
    ctx.arc(934 + Math.cos(t * 2) * 4, 345, 7, 0, Math.PI * 2);
    ctx.fill();
    P.drawFourPointStar(ctx, 922, 358, 4.5, '#ffe078');

    // Rounded cream-gold stucco stone oven dome with embossed golden stars
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(824, 492);
      ctx.quadraticCurveTo(822, 396, 888, 394);
      ctx.quadraticCurveTo(954, 396, 952, 492);
      ctx.closePath();
    }, '#f9e3b8', INK, 2.3, function () {
      const og = ctx.createRadialGradient(872, 424, 12, 888, 444, 72);
      og.addColorStop(0, '#fff7dc');
      og.addColorStop(0.65, '#f2d39c');
      og.addColorStop(1, '#d4a66a');
      ctx.fillStyle = og;
      ctx.fillRect(820, 390, 136, 108);
      P.drawFourPointStar(ctx, 860, 416, 6, '#e8b048');
      P.drawFourPointStar(ctx, 916, 422, 5, '#e8b048');
    });
    // Stone masonry base & firewood storage cubby
    P.fillStrokeRounded(ctx, 818, 488, 140, 38, 6, '#d99e74', INK, 2.2);
    P.fillStrokeRounded(ctx, 814, 484, 148, 10, 4, '#e6b286', INK, 1.9);
    // Lower firewood arch cubby with stacked logs
    P.archPath(ctx, 862, 500, 52, 26, 26);
    ctx.fillStyle = '#5c3c2e'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.7; ctx.stroke();
    [876, 888, 900].forEach(function (lx) {
      ctx.fillStyle = '#c48654'; ctx.beginPath(); ctx.arc(lx, 520, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    // Curved brick hearth arch & glowing oven mouth baking golden croissants!
    P.archPath(ctx, 854, 426, 68, 60, 34);
    ctx.fillStyle = '#d98a5e'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();
    P.archPath(ctx, 863, 435, 50, 51, 25);
    ctx.fillStyle = plot.gaveHoney ? '#ffdf78' : '#6b556e';
    ctx.fill(); ctx.stroke();
    if (plot.gaveHoney) {
      // Plump golden star croissants glowing inside the warm oven!
      [[878, 474], [898, 474], [888, 463]].forEach(function (cr) {
        ctx.fillStyle = '#e89838'; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.ellipse(cr[0], cr[1], 8.5, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      P.drawFourPointStar(ctx, 888, 448, 7, '#ffffff');
    } else {
      P.drawFourPointStar(ctx, 888, 456, 7.5, 'rgba(255, 240, 190, 0.36)');
    }
    // Little plump flour sack resting on left of oven
    P.fillStrokeRounded(ctx, 804, 500, 22, 26, 8, '#f5e8d0', INK, 1.6);
    P.drawLabelBox(ctx, 834, 348, 110, 28, '⭐ 星光烤炉', {
      radius: 8, fill: '#d48935', stroke: INK, lw: 1.8, textColor: '#fffaf0', font: '800 13.5px ' + C.FONT_FAMILY
    });

    Chars.drawClassmate(ctx, 984, C.WALK_Y, false, t, {
      state: state,
      faceDir: -1,
      speech: Skel ? Skel.getSpeakerSpeech(state, 'friend') : null
    });
    if (plot.hasHoney && !plot.gaveHoney) {
      P.drawSparkles(ctx, 984, 465, 52, t);
    }

    P.drawDustMotes(ctx, t, 140, 1120);
    drawDreamHudStrip(ctx, state, t);
  }

  /* -------------------------------------------------------------
   * ROOM 3: Enchanted Forest (Ms. Sarah + Mossy Altar Frog + Shy Joyce)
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
    sky.addColorStop(0, '#16283c');
    sky.addColorStop(0.55, '#244b57');
    sky.addColorStop(1, '#4c8476');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, 520);
    drawAuroraRibbons(ctx, t, ['rgba(114, 240, 188, 0.17)', 'rgba(182, 232, 140, 0.15)']);

    // Ancient textured forest trees with root flares & layered canopies
    [110, 465, 835, 1080].forEach(function (tx, i) {
      P.drawClippedShape(ctx, function () {
        ctx.beginPath();
        ctx.moveTo(tx - 38, 526);
        ctx.quadraticCurveTo(tx - 26, 460, tx - 28, 86);
        ctx.lineTo(tx + 28, 86);
        ctx.quadraticCurveTo(tx + 26, 460, tx + 38, 526);
        ctx.closePath();
      }, i % 2 === 0 ? '#5c4238' : '#6c4d40', INK, 2.3, function () {
        const tg = ctx.createLinearGradient(tx - 36, 0, tx + 36, 0);
        tg.addColorStop(0, '#7c594a');
        tg.addColorStop(0.65, '#593e34');
        tg.addColorStop(1, '#3e2a23');
        ctx.fillStyle = tg;
        ctx.fillRect(tx - 40, 80, 80, 450);
      });
      P.drawCircleCluster(ctx, [[tx - 58, 115, 70], [tx + 58, 120, 68], [tx, 74, 84]], INK, 2.5);
      P.drawCircleCluster(ctx, [[tx - 58, 115, 70], [tx + 58, 120, 68], [tx, 74, 84]], '#326856', 0);
      P.drawCircleCluster(ctx, [[tx - 28, 95, 44], [tx + 34, 102, 40]], '#59a67a', 0);
    });

    // Mossy woodland floor
    const fl = ctx.createLinearGradient(0, 520, 0, HEIGHT);
    fl.addColorStop(0, '#6ba872');
    fl.addColorStop(1, '#477c56');
    ctx.fillStyle = fl;
    ctx.fillRect(0, 520, WIDTH, HEIGHT - 520);

    // Storybook Glowing Spotted Fairy Mushrooms helper
    function drawFairyMushroom(mx, my, scale, capCol) {
      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(scale, scale);
      P.drawShadowEllipse(ctx, 0, 5, 22, 6, 0.18);
      // Curved cream stem
      P.drawClippedShape(ctx, function () {
        ctx.beginPath();
        ctx.moveTo(-12, 4);
        ctx.quadraticCurveTo(-10, -24, -14, -42);
        ctx.lineTo(14, -42);
        ctx.quadraticCurveTo(10, -24, 12, 4);
        ctx.closePath();
      }, '#f8f0df', INK, 2.0, function () {
        ctx.fillStyle = '#e6d8be';
        ctx.fillRect(2, -42, 14, 48);
      });
      // Sculpted dome mushroom cap with highlight & cream spots
      ctx.fillStyle = capCol;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, -42, 42, 25, 0, Math.PI, 0);
      ctx.quadraticCurveTo(0, -34, -42, -42);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff9df';
      [[-18, -51, 5.2], [7, -56, 6.2], [24, -48, 4.2], [-4, -46, 3.6]].forEach(function (sp) {
        ctx.beginPath(); ctx.arc(sp[0], sp[1], sp[2], 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    }
    drawFairyMushroom(162, 530, 1.05, '#e8788a');
    drawFairyMushroom(206, 536, 0.56, '#7ec8e3');
    drawFairyMushroom(992, 532, 1.12, '#9d82e0');

    // Right Portal back to Rainbow Cloud Market (hitbox {1112,245,148,280})
    drawDreamPortalArch(ctx, 1118, 248, 142, 276, '彩虹集市 →', {
      theme: 'pink', frame: '#f6d6ea', frameHi: '#fff4fb', frameLo: '#d6a4c8',
      badge: '#d66ea3', innerTop: '#6c3e92', innerBot: '#f6b2d4', glow: 'rgba(255, 180, 224, 0.36)'
    }, t);

    // Ms. Sarah (Magic Botanist) at x=310
    Chars.drawMsSarah(ctx, 310, C.WALK_Y, 1, 'idle', t, {
      state: state,
      speech: Skel ? Skel.getSpeakerSpeech(state, 'sarah') : null
    });
    if (!plot.sarahTaughtSpell) {
      P.drawSparkles(ctx, 310, 420, 56, t);
    }

    // ANCIENT CARVED MOSSY STONE ALTAR PEDESTAL + STONE/GOLDEN-CROWNED FROG! (hitbox {575,380,145,165})
    const fx = 648;
    P.drawShadowEllipse(ctx, fx, 546, 84, 15, 0.25);
    // Woodland fern fronds framing altar base
    [-1, 1].forEach(function (side) {
      ctx.save();
      ctx.translate(fx + side * 70, 536);
      ctx.scale(side, 1);
      ctx.fillStyle = '#5aa864';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(22, -16, 36, -34);
      ctx.quadraticCurveTo(14, -18, 0, -8);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    });
    // Stepped ancient carved stone pedestal with spiral runes & moss draping!
    P.fillStrokeRounded(ctx, fx - 72, 520, 144, 24, 6, '#969da8', INK, 2.2);
    P.fillStrokeRounded(ctx, fx - 58, 494, 116, 32, 5, '#acb2bc', INK, 2.2);
    P.fillStrokeRounded(ctx, fx - 66, 482, 132, 16, 5, '#bcc2cc', INK, 2.2);
    // Carved ancient spiral rune emblem on stone front
    ctx.strokeStyle = '#6c7480';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(fx, 510, 8, 0, Math.PI * 1.65);
    ctx.stroke();
    // Lush draping emerald moss carpet over top of altar + tiny wildflowers!
    P.drawCircleCluster(ctx, [
      [fx - 46, 484, 12], [fx - 26, 482, 13], [fx, 482, 14], [fx + 26, 482, 13], [fx + 46, 484, 12],
      [fx - 54, 494, 8], [fx + 52, 494, 8]
    ], '#46824e', 1.6);
    P.drawCircleCluster(ctx, [
      [fx - 46, 484, 12], [fx - 26, 482, 13], [fx, 482, 14], [fx + 26, 482, 13], [fx + 46, 484, 12],
      [fx - 54, 494, 8], [fx + 52, 494, 8]
    ], '#78be6a', 0);
    // Tiny mini mushrooms & flowers flanking altar
    drawFairyMushroom(fx - 76, 538, 0.44, '#e8788a');
    drawFairyMushroom(fx + 74, 540, 0.42, '#f0b868');

    if (plot.sarahTaughtSpell && plot.hasFeather && !plot.frogAwakened) {
      P.drawSparkles(ctx, fx, 444, 68, t);
    }
    if (!plot.frogAwakened) {
      // Sculpted Mossy Stone Frog Statue waiting for Wizard magic!
      ctx.save();
      ctx.translate(fx, 486);
      const sg = ctx.createLinearGradient(-38, -60, 38, 0);
      sg.addColorStop(0, '#a6aeb8');
      sg.addColorStop(1, '#7a838e');
      ctx.fillStyle = sg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.3;
      ctx.beginPath(); ctx.ellipse(0, -24, 38, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-18, -50, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(18, -50, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#74b26a';
      ctx.beginPath(); ctx.ellipse(0, -48, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#4c545e';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-23, -50); ctx.lineTo(-13, -50);
      ctx.moveTo(13, -50); ctx.lineTo(23, -50);
      ctx.moveTo(-14, -22); ctx.quadraticCurveTo(0, -16, 14, -22);
      ctx.stroke();
      ctx.restore();
    } else {
      const glow = ctx.createRadialGradient(fx, 452, 8, fx, 452, 76);
      glow.addColorStop(0, 'rgba(255, 232, 128, 0.54)');
      glow.addColorStop(1, 'rgba(255, 232, 128, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(fx, 452, 76, 0, Math.PI * 2); ctx.fill();
      if (Animals && typeof Animals.drawTransformedAnimal === 'function') {
        Animals.drawTransformedAnimal(ctx, 'frog', fx, 484, -1, t, {
          wearsCrown: true,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'frog') : null
        });
      }
    }

    // Shy Dream Joyce beside the purple fairy mushroom (x=955)
    Chars.drawJoyce(ctx, 955, C.WALK_Y, t, {
      state: state,
      faceDir: -1,
      speech: Skel ? Skel.getSpeakerSpeech(state, 'joyce') : null
    });
    if (!plot.hasCloudPillow) {
      P.drawSparkles(ctx, 955, 465, 52, t);
    }

    // Drifting forest fireflies
    for (let i = 0; i < 14; i++) {
      const lx = 90 + i * 86 + Math.sin(t * 1.4 + i * 2) * 28;
      const ly = 210 + ((i * 73) % 270) + Math.cos(t * 1.7 + i) * 18;
      const a = 0.4 + 0.5 * Math.sin(t * 3 + i);
      ctx.fillStyle = 'rgba(245, 255, 168, ' + a.toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(lx, ly, 3.6, 0, Math.PI * 2); ctx.fill();
    }

    drawDreamHudStrip(ctx, state, t);
  }

  /* -------------------------------------------------------------
   * ROOM 4: Frozen Mirror Lake (Sculpted Elsa Ice Bridge + Dream Dad!)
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

    // Layered snow-capped crystalline mountains
    ctx.fillStyle = '#324e76';
    ctx.beginPath();
    ctx.moveTo(0, 470);
    ctx.lineTo(180, 315); ctx.lineTo(360, 450);
    ctx.lineTo(620, 290); ctx.lineTo(880, 445);
    ctx.lineTo(1100, 310); ctx.lineTo(WIDTH, 430);
    ctx.lineTo(WIDTH, 535); ctx.lineTo(0, 535);
    ctx.closePath();
    ctx.fill();
    // Glowing moonlit snow-peak caps
    ctx.fillStyle = 'rgba(220, 246, 255, 0.42)';
    [[180, 315], [620, 290], [1100, 310]].forEach(function (pk) {
      ctx.beginPath();
      ctx.moveTo(pk[0], pk[1]);
      ctx.lineTo(pk[0] - 42, pk[1] + 40);
      ctx.lineTo(pk[0] - 10, pk[1] + 28);
      ctx.lineTo(pk[0] + 12, pk[1] + 38);
      ctx.lineTo(pk[0] + 42, pk[1] + 40);
      ctx.closePath();
      ctx.fill();
    });

    // Shimmering Starlight Mirror Lake filling the right & bottom around the Lake Island!
    const waterGrad = ctx.createLinearGradient(0, 515, 0, HEIGHT);
    waterGrad.addColorStop(0, '#1c4a78');
    waterGrad.addColorStop(0.55, '#2b6ea3');
    waterGrad.addColorStop(1, '#15365a');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, 515, WIDTH, HEIGHT - 515);
    // Gentle moonlit water ripples across the entire lake (left channel, right edge, bottom foreground)
    ctx.strokeStyle = 'rgba(186, 240, 255, 0.44)';
    ctx.lineWidth = 2;
    [
      [540, 556], [640, 578], [720, 608], [565, 650], [670, 678],
      [840, 672], [975, 690], [1110, 668], [1228, 560], [1234, 616]
    ].forEach(function (rp, r) {
      const rx = rp[0] + Math.sin(t * 1.9 + r) * 10;
      ctx.beginPath(); ctx.moveTo(rx - 22, rp[1]); ctx.lineTo(rx + 22, rp[1]); ctx.stroke();
    });
    // Twinkling starlight reflections dancing on lake water
    for (let s = 0; s < 12; s++) {
      const sx = 490 + ((s * 71) % 760);
      const sy = 548 + ((s * 43) % 150);
      P.drawFourPointStar(ctx, sx, sy, 3.2 + Math.sin(t * 3 + s) * 1.4, 'rgba(220, 250, 255, 0.72)');
    }

    // Left Snowy Mainland Shore (x=-20..495) with gentle curved snowbank
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-20, 516);
      ctx.lineTo(476, 516);
      ctx.quadraticCurveTo(506, 552, 492, 622);
      ctx.quadraticCurveTo(482, 680, 442, 728);
      ctx.lineTo(-20, 728);
      ctx.closePath();
    }, '#e8f6fc', INK, 2.4, function () {
      const lg = ctx.createLinearGradient(0, 516, 0, 720);
      lg.addColorStop(0, '#f4fbff');
      lg.addColorStop(1, '#cde6f4');
      ctx.fillStyle = lg;
      ctx.fillRect(-20, 516, 530, 220);
    });

    // TRUE SNOWY LAKE ISLAND (湖心小岛) — clearly surrounded by starry water on LEFT, RIGHT, and BOTTOM!
    // Soft water-foam shoreline ripple ring around the island
    ctx.strokeStyle = 'rgba(205, 244, 255, 0.62)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(980, 594, 222, 68, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Sculpted icy-rock lower island bank dipping into the lake
    ctx.fillStyle = '#8ec0dc';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(980, 594, 210, 56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Lush snowy crystal top deck of the island (x ≈ 776..1184, y ≈ 522..634; Dad at 965, Lotus at 1095)
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.ellipse(980, 578, 206, 52, 0, 0, Math.PI * 2);
    }, '#eaf7fd', INK, 2.4, function () {
      const ig = ctx.createLinearGradient(980, 524, 980, 632);
      ig.addColorStop(0, '#ffffff');
      ig.addColorStop(0.68, '#e2f4fc');
      ig.addColorStop(1, '#bddff2');
      ctx.fillStyle = ig;
      ctx.fillRect(770, 520, 420, 120);
    });

    // Left Portal back to Starlight Plaza (hitbox {18,246,144,280})
    drawDreamPortalArch(ctx, 20, 248, 142, 276, '← 星光广场', {
      theme: 'lavender', frame: '#ebe0f6', frameHi: '#faf5ff', frameLo: '#bfa8da',
      badge: '#644c94', innerTop: '#3e2d6e', innerBot: '#9474c8', glow: 'rgba(220, 190, 255, 0.36)'
    }, t);

    // Clickable Shimmering Star River Zone OR Sculpted Elsa Crystal Ice Bridge! (hitbox {495,470,290,150})
    if (!plot.iceBridgeBuilt) {
      // Clean, text-free glowing magical water channel inviting Elsa's ice magic!
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.6);
      const wg = ctx.createRadialGradient(640, 578, 12, 640, 578, 130);
      wg.addColorStop(0, 'rgba(176, 242, 255, ' + (0.28 + pulse * 0.14).toFixed(2) + ')');
      wg.addColorStop(1, 'rgba(176, 242, 255, 0)');
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.ellipse(640, 578, 132, 46, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(210, 248, 255, ' + (0.45 + pulse * 0.3).toFixed(2) + ')';
      ctx.lineWidth = 2.0;
      ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.ellipse(640, 578, 92 + pulse * 6, 28 + pulse * 3, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      P.drawSparkles(ctx, 640, 566, 84, t);
    } else {
      // Sculpted Arched Crystal Ice Bridge connecting Left Shore to the Lake Island!
      P.drawClippedShape(ctx, function () {
        ctx.beginPath();
        ctx.moveTo(476, 540);
        ctx.quadraticCurveTo(640, 508, 804, 540);
        ctx.lineTo(804, 622);
        ctx.quadraticCurveTo(640, 586, 476, 622);
        ctx.closePath();
      }, '#cceeff', '#2c82b0', 2.5, function () {
        const bg = ctx.createLinearGradient(476, 508, 804, 622);
        bg.addColorStop(0, '#c6f4ff');
        bg.addColorStop(0.5, '#f4fdff');
        bg.addColorStop(1, '#98dcf8');
        ctx.fillStyle = bg;
        ctx.fillRect(474, 504, 332, 126);
        ctx.strokeStyle = 'rgba(72, 158, 206, 0.35)';
        ctx.lineWidth = 1.6;
        for (let sx = 510; sx <= 770; sx += 32) {
          ctx.beginPath(); ctx.moveTo(sx, 524); ctx.lineTo(sx, 600); ctx.stroke();
        }
      });
      // Ornate Gothic-icy arched railing + Gothic lancet balusters
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(486, 532);
      ctx.quadraticCurveTo(640, 480, 794, 532);
      ctx.stroke();
      ctx.strokeStyle = '#5ebae2';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      for (let rx = 518; rx <= 762; rx += 40) {
        const u = (rx - 486) / 308;
        const topY = 532 - Math.sin(u * Math.PI) * 26;
        ctx.strokeStyle = '#7ad4f5';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(rx, topY); ctx.lineTo(rx, topY + 24); ctx.stroke();
        ctx.beginPath(); ctx.arc(rx + 20, topY + 12, 16, Math.PI, 0); ctx.stroke();
      }
      // Ice Crystal Corner Pillars topped with glowing 6-point Snowflakes!
      [486, 794].forEach(function (px) {
        P.fillStrokeRounded(ctx, px - 11, 514, 22, 66, 4, '#d8f6ff', '#2c82b0', 2.0);
        P.fillStrokeRounded(ctx, px - 14, 508, 28, 9, 3, '#f2fcff', '#2c82b0', 1.7);
        drawSnowflakeCrystal(ctx, px, 492, 14, '#ffffff', '#3594c4');
      });
    }

    // Glowing Ice Crystal Lotus Pedestal on Lake Island + Dream Dad (x=965)
    const lx = 1094, ly = 516;
    P.drawShadowEllipse(ctx, lx, ly + 46, 46, 9, 0.2);
    P.fillStrokeRounded(ctx, lx - 42, ly + 22, 84, 24, 8, '#c8f0ff', INK, 2.1);
    P.fillStrokeRounded(ctx, lx - 34, ly + 14, 68, 12, 5, '#e8faff', '#2d8db8', 1.6);
    for (let p = -2; p <= 2; p++) {
      ctx.save();
      ctx.translate(lx, ly + 18);
      ctx.rotate(p * 0.3);
      const pg = ctx.createLinearGradient(0, -34, 0, 4);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.55, plot.gemFrost ? '#7ce2ff' : '#c6f0ff');
      pg.addColorStop(1, '#68bce6');
      ctx.fillStyle = pg;
      ctx.strokeStyle = '#2d7ea8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.quadraticCurveTo(-12, -14, 0, -34);
      ctx.quadraticCurveTo(12, -14, 0, 4);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if (!plot.gemFrost) {
      drawDreamGemBadge(ctx, lx, ly - 10, 'frost', true, t);
    }

    Chars.drawDad(ctx, 965, C.WALK_Y, -1, plot.gemFrost ? 'happy' : 'idle', t, {
      state: state,
      speech: Skel ? Skel.getSpeakerSpeech(state, 'dad') : null
    });
    if (plot.iceBridgeBuilt && !plot.gemFrost) {
      P.drawSparkles(ctx, 965, 420, 58, t);
    }

    drawDreamHudStrip(ctx, state, t);
  }

  /* -------------------------------------------------------------
   * ROOM 5: Starlight Chasm (Ancient Branch + Golden Moon-Hook + Ribbon Bridge)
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

    // Swirling Nebula Clouds & constellation stars deep down inside the Starlight Chasm
    P.drawCircleCluster(ctx, [[520, 678, 78], [640, 692, 96], [760, 674, 80]], 'rgba(154, 114, 214, 0.36)', 0);
    P.drawCircleCluster(ctx, [[565, 698, 56], [715, 696, 60]], 'rgba(210, 174, 255, 0.24)', 0);

    // Sculpted Rocky Left & Right Chasm Cliffs with crystal highlights & grassy edge
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-10, 520);
      ctx.lineTo(458, 520);
      ctx.quadraticCurveTo(468, 550, 444, 725);
      ctx.lineTo(-10, 725);
      ctx.closePath();
    }, '#645288', INK, 2.6, function () {
      const cg = ctx.createLinearGradient(0, 520, 0, 720);
      cg.addColorStop(0, '#7c66a6');
      cg.addColorStop(1, '#433363');
      ctx.fillStyle = cg;
      ctx.fillRect(-10, 520, 480, 210);
      ctx.fillStyle = '#c8b6e6';
      ctx.fillRect(-10, 520, 480, 24);
      // Exposed cliff roots
      ctx.strokeStyle = '#5c4238'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(410, 544); ctx.quadraticCurveTo(432, 578, 418, 618); ctx.stroke();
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
      const cg = ctx.createLinearGradient(0, 520, 0, 720);
      cg.addColorStop(0, '#7c66a6');
      cg.addColorStop(1, '#433363');
      ctx.fillStyle = cg;
      ctx.fillRect(820, 520, 470, 210);
      ctx.fillStyle = '#c8b6e6';
      ctx.fillRect(820, 520, 470, 24);
    });

    // GNARLED ANCIENT STORYBOOK ARCH TREE + GLOWING STARLIGHT VINES + GOLDEN CRESCENT MOON-HOOK!
    // Tapering sculpted gnarled tree trunk & overhanging branch (pivot 645, 212; hitbox {545,165,205,210})
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(372, 526);
      ctx.quadraticCurveTo(380, 248, 494, 198);
      ctx.quadraticCurveTo(590, 162, 712, 188);
      ctx.quadraticCurveTo(604, 184, 514, 218);
      ctx.quadraticCurveTo(414, 266, 414, 526);
      ctx.closePath();
    }, '#7a543c', INK, 2.5, function () {
      const bg = ctx.createLinearGradient(372, 170, 430, 526);
      bg.addColorStop(0, '#9a6e4d');
      bg.addColorStop(0.55, '#724d36');
      bg.addColorStop(1, '#4c3224');
      ctx.fillStyle = bg;
      ctx.fillRect(368, 160, 350, 370);
    });
    // Smaller twig offshoot on right tip of branch
    ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(646, 180); ctx.quadraticCurveTo(690, 152, 730, 162); ctx.stroke();
    ctx.strokeStyle = '#8b5e42'; ctx.lineWidth = 3.5; ctx.stroke();

    // Glowing golden-green starlight vines & leaves spiraling around the branch!
    ctx.strokeStyle = '#92d67c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(390, 420);
    ctx.quadraticCurveTo(426, 330, 410, 278);
    ctx.quadraticCurveTo(474, 212, 558, 196);
    ctx.quadraticCurveTo(626, 174, 696, 184);
    ctx.stroke();
    [[416, 344], [434, 256], [492, 206], [566, 192], [678, 182]].forEach(function (lf, idx) {
      ctx.fillStyle = idx % 2 === 0 ? '#d2f078' : '#8ed67c';
      ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(lf[0], lf[1], 7, 3.8, idx * 0.4 - 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });

    // Braided gold chain suspending the Sculpted Golden Crescent Moon-Hook at (645, 212)!
    ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.moveTo(645, 182); ctx.lineTo(645, 200); ctx.stroke();
    // Gleaming sculpted Golden Crescent Moon Ring (shared transparent crescent!)
    P.drawCrescentMoon(ctx, 645, 214, 18, {
      fill: '#ffe078',
      stroke: INK,
      lw: 2.3,
      glowColor: 'rgba(255, 232, 132, 0.65)',
      glowRadius: 42
    });
    // Tiny dangling star charms below Moon-Hook
    if (!state.lydia || state.lydia.animState !== 'hairSwing') {
      ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(638, 232); ctx.lineTo(638, 246); ctx.moveTo(650, 232); ctx.lineTo(650, 242); ctx.stroke();
      P.drawFourPointStar(ctx, 638, 249, 5, '#fff5b8');
      P.drawFourPointStar(ctx, 650, 245, 4, '#ffe078');
    }

    if (!plot.chasmCrossed) {
      P.drawSparkles(ctx, 645, 214, 54, t);
      P.drawLabelBox(ctx, 560, 128, 170, 32, '🌟 星光悬钩 (长发荡过)', {
        radius: 10, fill: '#9f4bc0', stroke: '#ffe078', lw: 1.8, textColor: '#fffaf0', font: '800 13.5px ' + C.FONT_FAMILY
      });
    } else {
      // Wide, sturdy Woven Golden Hair Starlight Bridge right under Lydia's walking feet (y=548..624, WALK_Y=602)!
      ctx.save();
      // Soft golden stardust aura beneath the bridge
      const aura = ctx.createLinearGradient(444, 548, 844, 630);
      aura.addColorStop(0, 'rgba(255, 224, 120, 0.25)');
      aura.addColorStop(0.5, 'rgba(255, 248, 196, 0.42)');
      aura.addColorStop(1, 'rgba(255, 224, 120, 0.25)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.ellipse(644, 594, 212, 50, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rear arched braided golden hair handrail with cute pink flowers & stars
      ctx.strokeStyle = INK; ctx.lineWidth = 8.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(452, 550); ctx.quadraticCurveTo(644, 514, 836, 550); ctx.stroke();
      ctx.strokeStyle = '#f8d362'; ctx.lineWidth = 5.0; ctx.stroke();
      for (let hx = 492; hx <= 796; hx += 60) {
        const u = (hx - 452) / 384;
        const hy = 550 - Math.sin(u * Math.PI) * 18;
        ctx.strokeStyle = '#e2a936'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(hx, hy + 2); ctx.lineTo(hx, 556); ctx.stroke();
        P.drawFlower(ctx, hx, hy, 5.2, hx % 120 === 0 ? '#ff9ec4' : '#d8a6ff', '#fff29c');
      }

      // Main Wide Woven Golden Hair Deck spanning cleanly from left cliff (442) to right cliff (846), y=548..624!
      P.drawClippedShape(ctx, function () {
        ctx.beginPath();
        ctx.moveTo(442, 552);
        ctx.quadraticCurveTo(644, 540, 846, 552);
        ctx.lineTo(846, 624);
        ctx.quadraticCurveTo(644, 610, 442, 624);
        ctx.closePath();
      }, '#f6cc5e', INK, 2.5, function () {
        const dg = ctx.createLinearGradient(0, 544, 0, 624);
        dg.addColorStop(0, '#fff3b0');
        dg.addColorStop(0.45, '#f6cb58');
        dg.addColorStop(0.82, '#e2a736');
        dg.addColorStop(1, '#c48622');
        ctx.fillStyle = dg;
        ctx.fillRect(440, 540, 410, 88);
        // Horizontal woven hair braid strands & diagonal chevron weave lines
        ctx.strokeStyle = 'rgba(164, 102, 22, 0.36)';
        ctx.lineWidth = 1.8;
        [566, 586, 606].forEach(function (ry) {
          ctx.beginPath(); ctx.moveTo(442, ry); ctx.quadraticCurveTo(644, ry - 8, 846, ry); ctx.stroke();
        });
        for (let wx = 456; wx < 840; wx += 26) {
          ctx.beginPath();
          ctx.moveTo(wx, 550); ctx.lineTo(wx + 12, 584); ctx.lineTo(wx, 620);
          ctx.stroke();
        }
        // Bright shimmering stardust walkway center sheen
        ctx.fillStyle = 'rgba(255, 253, 232, 0.34)';
        ctx.fillRect(442, 576, 404, 24);
      });

      // Decorative golden hair anchor ribbons & sparkling stars gripping each cliff edge
      [448, 840].forEach(function (ax) {
        P.fillStrokeRounded(ctx, ax - 10, 546, 20, 82, 8, '#f0b842', INK, 2.0);
        P.drawFlower(ctx, ax, 560, 6, '#ff8eb8', '#fff4b0');
        P.drawFlower(ctx, ax, 610, 6, '#ff8eb8', '#fff4b0');
      });
      for (let bx = 490; bx <= 798; bx += 62) {
        P.drawFourPointStar(ctx, bx, 588 + Math.sin(t * 2 + bx) * 2, 6.2, '#ffffff');
      }
      ctx.restore();
    }

    // Left Portal back to Starlight Plaza (hitbox {12,248,144,276})
    drawDreamPortalArch(ctx, 18, 248, 142, 276, '← 星光广场', {
      theme: 'lavender', frame: '#ebe0f6', frameHi: '#faf5ff', frameLo: '#bfa8da',
      badge: '#644c94', innerTop: '#3e2d6e', innerBot: '#9474c8', glow: 'rgba(220, 190, 255, 0.36)'
    }, t);

    // Right Portal to Moon Castle on far cliff (hitbox {1096,238,156,286})
    drawDreamPortalArch(ctx, 1102, 240, 148, 284, '月亮城堡 →', {
      theme: 'gold', frame: '#f6dfaa', frameHi: '#fff8e2', frameLo: '#c99c4e',
      badge: '#7c52a8', innerTop: '#2f1f5a', innerBot: '#c792eb', glow: 'rgba(255, 228, 140, 0.44)'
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
   * ROOM 6: Moon Castle (Gothic Windows + Tapestries + Prism Pedestal!)
   * ----------------------------------------------------------- */
  function drawMoonCastle(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const P = window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art.Characters;
    const Skel = window.LydiaGame.Skeleton;
    const plot = state.plot || {};

    // Grand royal castle stone interior walls with soft stonework courses
    const wg = ctx.createLinearGradient(0, 0, 0, 520);
    wg.addColorStop(0, '#282050');
    wg.addColorStop(0.6, '#433576');
    wg.addColorStop(1, '#5d4b92');
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, WIDTH, 520);
    ctx.strokeStyle = 'rgba(255, 244, 220, 0.08)';
    ctx.lineWidth = 1.4;
    for (let sy = 64; sy < 520; sy += 64) {
      ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(WIDTH, sy); ctx.stroke();
    }

    // Tall Sculpted Gothic Pointed-Arch Stained-Glass Castle Windows!
    [350, 640, 930].forEach(function (cx) {
      // Ornate cream stone pointed Gothic arch frame
      ctx.fillStyle = '#f5e8cc';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx - 60, 354);
      ctx.lineTo(cx - 60, 170);
      ctx.quadraticCurveTo(cx - 56, 108, cx, 84);
      ctx.quadraticCurveTo(cx + 56, 108, cx + 60, 170);
      ctx.lineTo(cx + 60, 354);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Window sill
      P.fillStrokeRounded(ctx, cx - 68, 348, 136, 13, 4, '#ead8b6', INK, 2.0);
      // Clipped stained-glass starry sky + Gothic tracery mullions
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - 48, 346);
      ctx.lineTo(cx - 48, 174);
      ctx.quadraticCurveTo(cx - 44, 120, cx, 100);
      ctx.quadraticCurveTo(cx + 44, 120, cx + 48, 174);
      ctx.lineTo(cx + 48, 346);
      ctx.closePath();
      ctx.clip();
      P.drawSkyAndClouds(ctx, cx - 48, 96, 96, 250, 'dream', t, { showSun: cx === 640, sunXRatio: 0.5, sunYRatio: 0.28, sunRadius: 21 });
      // Subtle lower warm pastel stained-glass glow
      const sg = ctx.createLinearGradient(0, 220, 0, 346);
      sg.addColorStop(0, 'rgba(255, 228, 168, 0)');
      sg.addColorStop(1, 'rgba(255, 228, 168, 0.36)');
      ctx.fillStyle = sg;
      ctx.fillRect(cx - 48, 220, 96, 126);
      // Delicate Gothic window tracery mullions & rose circle
      ctx.strokeStyle = 'rgba(246, 232, 198, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx, 172); ctx.lineTo(cx, 346);
      ctx.moveTo(cx - 48, 238); ctx.lineTo(cx + 48, 238);
      ctx.moveTo(cx - 48, 294); ctx.lineTo(cx + 48, 294);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, 146, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    });

    // Royal Indigo Velvet Tapestry Banners with gold star embroidery & tassels flanking center window!
    [224, 494, 786, 1084].forEach(function (bx) {
      P.fillStrokeRounded(ctx, bx - 30, 124, 60, 7, 3.5, '#e2b659', INK, 1.5);
      const tg = ctx.createLinearGradient(bx - 24, 130, bx + 24, 290);
      tg.addColorStop(0, '#3e3078');
      tg.addColorStop(1, '#271e54');
      ctx.fillStyle = tg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(bx - 24, 130);
      ctx.lineTo(bx + 24, 130);
      ctx.lineTo(bx + 24, 274);
      ctx.lineTo(bx, 300);
      ctx.lineTo(bx - 24, 274);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Gold embroidered border & radiant center star
      ctx.strokeStyle = '#e8c064';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(bx - 18, 136); ctx.lineTo(bx + 18, 136);
      ctx.lineTo(bx + 18, 270); ctx.lineTo(bx, 291); ctx.lineTo(bx - 18, 270);
      ctx.closePath(); ctx.stroke();
      P.drawFourPointStar(ctx, bx, 206, 14, '#ffe078');
      P.drawFourPointStar(ctx, bx, 162, 5.5, '#fff4b8');
      // Golden bottom tassel
      ctx.fillStyle = '#e8c064'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(bx, 306, 4.5, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });

    // Soft diagonal moonlight shafts streaming from high castle windows
    P.drawSunbeam(ctx, 596, 110, 684, 580, -80, '230, 224, 255', 0.11);

    // Celestial marble castle floor
    P.drawTileFloor(ctx, 520, '#e6dff2', '#d2c6e8');

    // Left Portal back to Starlight Chasm (hitbox {18,242,146,282})
    drawDreamPortalArch(ctx, 20, 244, 142, 280, '← 长发峡谷', {
      theme: 'gold', frame: '#f6dfaa', frameHi: '#fff8e2', frameLo: '#c99c4e',
      badge: '#c98834', innerTop: '#4e3578', innerBot: '#eab968', glow: 'rgba(255, 220, 130, 0.36)'
    }, t);

    // ORNATE IVORY-AND-GOLD MOON PRISM PEDESTAL + FACETED CRYSTAL DOME + STARLIGHT KEY! (hitbox {555,340,170,210})
    const px = 640;
    P.drawShadowEllipse(ctx, px, 548, 86, 14, 0.24);
    // Luminous Vertical Rainbow Prism Light Beam once aligned by Rainbow Princess!
    if (plot.prismLit) {
      const rb = ['#ff8aa8', '#ffb870', '#ffe078', '#8ce3c4', '#85d4ff', '#d4a6ff'];
      ctx.save();
      ctx.globalAlpha = 0.44;
      rb.forEach(function (col, idx) {
        const bx = px - 30 + idx * 12;
        const bg = ctx.createLinearGradient(0, 140, 0, 420);
        bg.addColorStop(0, 'rgba(255,255,255,0)');
        bg.addColorStop(0.3, col);
        bg.addColorStop(1, col);
        ctx.fillStyle = bg;
        ctx.fillRect(bx - 5, 140, 10, 276);
      });
      ctx.restore();
    }
    // Sculpted beveled ivory & gold altar plinth
    P.fillStrokeRounded(ctx, px - 70, 506, 140, 38, 8, '#ebe2f2', INK, 2.3);
    P.fillStrokeRounded(ctx, px - 52, 434, 104, 76, 8, '#f8f2e6', INK, 2.3);
    P.fillStrokeRounded(ctx, px - 64, 422, 128, 16, 6, '#e8c474', INK, 2.1);
    // Carved gold scrollwork & crescent moon emblem on altar front!
    P.fillStrokeRounded(ctx, px - 34, 446, 68, 52, 10, '#efe6d4', '#c99b44', 1.7);
    P.drawCrescentMoon(ctx, px, 472, 11.5, { fill: '#e8b954', stroke: INK, lw: 1.4 });

    // Faceted Hexagonal Crystal Prism Dome crowning pedestal!
    const domeFill = plot.prismLit ? 'rgba(248, 252, 255, 0.72)' : 'rgba(205, 224, 248, 0.44)';
    ctx.fillStyle = domeFill;
    ctx.strokeStyle = plot.prismLit ? '#ffe680' : '#b8d6f0';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(px - 42, 422);
    ctx.lineTo(px - 42, 368);
    ctx.lineTo(px, 336);
    ctx.lineTo(px + 42, 368);
    ctx.lineTo(px + 42, 422);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Inner crystal facet ribs
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(px, 336); ctx.lineTo(px - 18, 372); ctx.lineTo(px - 18, 422);
    ctx.moveTo(px, 336); ctx.lineTo(px + 18, 372); ctx.lineTo(px + 18, 422);
    ctx.stroke();

    // Suspended Gleaming Starlight Key inside Prism Dome (until unlocked!)
    if (!plot.gemStar) {
      const ky = 382 + Math.sin(t * 2.8) * 3.5;
      drawDreamGemBadge(ctx, px, ky - 8, 'star', true, t);
      // Key stem & teeth below Starlight diamond head
      ctx.fillStyle = '#e8d4ff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      P.fillStrokeRounded(ctx, px - 3, ky + 6, 6, 20, 2, '#e8d4ff', INK, 1.6);
      P.fillStrokeRounded(ctx, px + 3, ky + 16, 8, 4, 1.5, '#e8d4ff', INK, 1.4);
      P.fillStrokeRounded(ctx, px + 3, ky + 22, 6, 4, 1.5, '#e8d4ff', INK, 1.4);
      P.drawSparkles(ctx, px, 384, 58, t);
    }

    // Dream Ms. Sonali welcoming Lydia in Moon Castle (x=905)
    Chars.drawMsSonali(ctx, 905, C.WALK_Y, -1, t, {
      state: state,
      pose: plot.gemStar ? 'happy' : 'wave',
      speech: Skel ? Skel.getSpeakerSpeech(state, 'sonali') : null
    });

    drawDreamHudStrip(ctx, state, t);
  }

  /* -------------------------------------------------------------
   * ROOM 7: Rose Dream Garden (Aurora's Realm — Storybook Moonlight Dragon & Dream Rose!)
   * ----------------------------------------------------------- */
  function drawFivePointStar(ctx, cx, cy, outerR, innerR, fill, stroke, lw) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fill || '#ffe888';
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw || 1.4;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawDragonHorn(ctx, hx, hy, angle, scale, ink) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    const hg = ctx.createLinearGradient(-5, -22, 7, 6);
    hg.addColorStop(0, '#fff5b8');
    hg.addColorStop(0.55, '#f0c664');
    hg.addColorStop(1, '#c89538');
    ctx.fillStyle = hg;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.85;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, 5);
    ctx.quadraticCurveTo(-8, -10, -2, -23);
    ctx.quadraticCurveTo(2, -26, 4, -21);
    ctx.quadraticCurveTo(6, -8, 6.5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Curved ivory-gold horn ridges
    ctx.strokeStyle = 'rgba(130, 84, 28, 0.55)';
    ctx.lineWidth = 1.25;
    [-3, -9, -15].forEach(function (ry, idx) {
      const w = 5.2 - idx * 1.1;
      ctx.beginPath();
      ctx.moveTo(-w, ry);
      ctx.quadraticCurveTo(0, ry - 2.2, w, ry);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawDragonEar(ctx, ex, ey, angle, scaleX, ink) {
    ctx.save();
    ctx.translate(ex, ey);
    ctx.scale(scaleX, 1);
    ctx.rotate(angle);
    ctx.fillStyle = '#d0b6f0';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.7;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(-18, -14, -24, -10);
    ctx.quadraticCurveTo(-17, -2, -20, 4);
    ctx.quadraticCurveTo(-11, 6, -13, 11);
    ctx.quadraticCurveTo(-4, 9, 2, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Warm blush-pink scalloped inner ear membrane
    ctx.fillStyle = '#f8c4d8';
    ctx.beginPath();
    ctx.moveTo(-2, -1);
    ctx.quadraticCurveTo(-13, -7, -18, -6);
    ctx.quadraticCurveTo(-13, 1, -13, 5);
    ctx.quadraticCurveTo(-6, 5, -1, 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawDragonFairyWing(ctx, wx, wy, angle, scale, ink, isFar) {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    const wg = ctx.createLinearGradient(0, -28, -56, 16);
    wg.addColorStop(0, isFar ? '#f5cce8' : '#ffe6f6');
    wg.addColorStop(0.5, isFar ? '#d5c2f4' : '#e6d4ff');
    wg.addColorStop(1, isFar ? '#b5d6f5' : '#ccecff');
    ctx.fillStyle = wg;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.85;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(-24, -28, -54, -24);
    ctx.quadraticCurveTo(-44, -8, -48, 8);
    ctx.quadraticCurveTo(-32, 6, -24, 18);
    ctx.quadraticCurveTo(-12, 10, 0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Delicate translucent wing ribs
    ctx.strokeStyle = 'rgba(130, 96, 164, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-2, 4); ctx.quadraticCurveTo(-26, -12, -50, -20);
    ctx.moveTo(-2, 6); ctx.quadraticCurveTo(-24, 0, -45, 6);
    ctx.moveTo(-2, 8); ctx.quadraticCurveTo(-14, 10, -23, 16);
    ctx.stroke();
    // Signature tiny golden 5-point star on wingtip!
    drawFivePointStar(ctx, -47, 8, 6.2, 2.8, '#ffe985', ink, 1.15);
    ctx.restore();
  }

  function drawCrystalWindchime(ctx, cx, cy, t) {
    const INK = window.LydiaGame.Constants.INK;
    const sway = Math.sin(t * 4.4) * 0.14;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(sway);
    // Soft icy aura behind windchime
    const halo = ctx.createRadialGradient(0, 24, 2, 0, 24, 30);
    halo.addColorStop(0, 'rgba(166, 238, 255, 0.65)');
    halo.addColorStop(1, 'rgba(166, 238, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, 24, 30, 0, Math.PI * 2); ctx.fill();
    // Hanging loop
    ctx.strokeStyle = '#6ba8c9';
    ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.ellipse(0, 4, 4, 6, 0, 0, Math.PI * 2); ctx.stroke();
    // Faceted hexagonal ice crystal canopy cap
    const cg = ctx.createLinearGradient(-15, 10, 15, 22);
    cg.addColorStop(0, '#eefcff');
    cg.addColorStop(0.55, '#a8e8fc');
    cg.addColorStop(1, '#68bce0');
    ctx.fillStyle = cg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(15, 18);
    ctx.lineTo(9, 23);
    ctx.lineTo(-9, 23);
    ctx.lineTo(-15, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Three dangling faceted crystal prisms
    [[-10, 34, 10], [0, 42, 13], [10, 35, 10]].forEach(function (ch) {
      ctx.strokeStyle = '#7eb8d6';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(ch[0], 22); ctx.lineTo(ch[0], ch[1] - ch[2] * 0.6); ctx.stroke();
      ctx.fillStyle = '#d4f6ff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(ch[0], ch[1] - ch[2] * 0.65);
      ctx.lineTo(ch[0] + 4.2, ch[1]);
      ctx.lineTo(ch[0], ch[1] + ch[2] * 0.65);
      ctx.lineTo(ch[0] - 4.2, ch[1]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawFluffyCloudPillow(ctx, cx, cy, sc) {
    const INK = window.LydiaGame.Constants.INK;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc || 1, sc || 1);
    const pg = ctx.createRadialGradient(-10, -14, 8, 0, 0, 56);
    pg.addColorStop(0, '#ffffff');
    pg.addColorStop(0.68, '#f4f2fc');
    pg.addColorStop(1, '#d2cbe8');
    ctx.fillStyle = pg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-36, 16);
    ctx.bezierCurveTo(-54, 14, -56, -12, -38, -18);
    ctx.bezierCurveTo(-36, -38, -10, -44, 6, -30);
    ctx.bezierCurveTo(26, -38, 48, -24, 44, -4);
    ctx.bezierCurveTo(54, 14, 34, 28, 12, 24);
    ctx.bezierCurveTo(-4, 32, -26, 28, -36, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Soft puffy cloud-crease shadow lines
    ctx.strokeStyle = 'rgba(154, 142, 188, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-22, -4, 12, 2.3, 4.1);
    ctx.stroke();
    // Adorable stitched puffy star patch (matching concept art!)
    drawFivePointStar(ctx, -10, 2, 13.5, 6.8, '#fffdf7', '#8c78b4', 1.45);
    ctx.setLineDash([2.5, 2.5]);
    drawFivePointStar(ctx, -10, 2, 10.5, 5.2, 'rgba(255,255,255,0)', '#b29ed6', 1.1);
    ctx.setLineDash([]);
    drawFivePointStar(ctx, -26, -16, 4.5, 2.2, '#fff5cc', '#a490c8', 1.0);
    ctx.restore();
  }

  function drawMoonlightDragon(ctx, x, y, faceDir, asleep, t, opts) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const o = opts || {};
    const sc = o.scale != null ? o.scale : 1;
    const dir = faceDir >= 0 ? 1 : -1;
    const hopY = asleep ? 0 : -Math.abs(Math.sin(t * (o.happy ? 4.4 : 5.2))) * (o.happy ? 12 : 18);
    const wingFlap = asleep ? 0 : Math.sin(t * (o.happy ? 10 : 13)) * 0.28;
    const breath = asleep ? Math.sin(t * 2.0) * 2.8 : Math.sin(t * 4.2) * 1.2;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);

    // Soft rose-lavender garden rug shadow beneath the dragon
    P.drawShadowEllipse(ctx, 0, 12, asleep ? 82 : 66, 15, 0.24);
    ctx.translate(0, hopY);
    ctx.scale(dir, 1);

    if (asleep) {
      // SLEEPING POSE: Curled up snugly hugging Joyce's fluffy star-stitched Cloud Pillow!
      // Curled dragon tail wrapping beneath with glowing golden star tip
      ctx.save();
      ctx.fillStyle = '#b494dc';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-24, -12);
      ctx.quadraticCurveTo(-68, -6, -64, -30);
      ctx.quadraticCurveTo(-58, -14, -22, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cream tail underside & golden star tip
      ctx.fillStyle = '#fff0c4';
      ctx.beginPath();
      ctx.moveTo(-26, -12);
      ctx.quadraticCurveTo(-58, -8, -60, -24);
      ctx.quadraticCurveTo(-48, -15, -24, -18);
      ctx.closePath();
      ctx.fill();
      const sg = ctx.createRadialGradient(-64, -30, 2, -64, -30, 18);
      sg.addColorStop(0, 'rgba(255, 238, 146, 0.72)');
      sg.addColorStop(1, 'rgba(255, 238, 146, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(-64, -30, 18, 0, Math.PI * 2); ctx.fill();
      drawFivePointStar(ctx, -64, -30, 10, 4.6, '#fff09c', INK, 1.4);
      ctx.restore();

      // Folded resting star-tipped iridescent fairy wing behind back
      drawDragonFairyWing(ctx, -18, -44 - breath * 0.35, 0.45, 0.92, INK, true);

      // Plump curled sleeping body (tucked warmly behind the cloud pillow!)
      const bg = ctx.createRadialGradient(-16, -34, 6, -14, -24, 52);
      bg.addColorStop(0, '#e3d2fa');
      bg.addColorStop(0.62, '#c3a4e6');
      bg.addColorStop(1, '#9876c4');
      ctx.fillStyle = bg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(-18, -24 - breath * 0.35, 42, 28 + breath * 0.4, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tiny lavender dorsal spine scales along curled back
      [[-42, -38], [-32, -46], [-20, -50]].forEach(function (sp) {
        ctx.fillStyle = '#b48cd8'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(sp[0] - 5, sp[1] + 5); ctx.lineTo(sp[0], sp[1] - 5); ctx.lineTo(sp[0] + 5, sp[1] + 5); ctx.closePath(); ctx.fill(); ctx.stroke();
      });
      // Soft butter-cream striped belly peeking near pillow
      ctx.fillStyle = '#fff0c2';
      ctx.beginPath(); ctx.ellipse(-4, -18, 22, 16, 0.15, 0, Math.PI * 2); ctx.fill();

      // Plump fluffy white Star-Stitched Cloud Pillow on front-right!
      drawFluffyCloudPillow(ctx, 26, -14, 0.92);

      // Tucked hind leg & hugging front paw draped lovingly onto the Cloud Pillow!
      ctx.fillStyle = '#c5a6e8'; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.ellipse(-28, -6, 15, 10, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#cfaef0';
      ctx.beginPath(); ctx.ellipse(4, -22 - breath * 0.25, 16, 9, 0.28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Tiny cream claws hugging pillow
      ctx.strokeStyle = INK; ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.moveTo(15, -21); ctx.lineTo(19, -18); ctx.moveTo(14, -17); ctx.lineTo(18, -14); ctx.stroke();

      // Peaceful snoozing dragon head resting cheek-first on the Cloud Pillow!
      ctx.save();
      ctx.translate(10, -48 - breath * 0.35);
      ctx.rotate(0.14);
      drawDragonEar(ctx, -22, -10, 0.1, 1, INK);
      drawDragonEar(ctx, 22, -12, -0.15, -1, INK);
      drawDragonHorn(ctx, -14, -22, -0.32, 0.92, INK);
      drawDragonHorn(ctx, 12, -24, 0.25, 0.92, INK);
      // Center forehead crest spike
      ctx.fillStyle = '#c5a2e8'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-4, -22); ctx.lineTo(0, -32); ctx.lineTo(4, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Round soft periwinkle storybook head
      const hg = ctx.createRadialGradient(-4, -10, 6, 0, 0, 34);
      hg.addColorStop(0, '#efe2ff');
      hg.addColorStop(0.68, '#ceb2ee');
      hg.addColorStop(1, '#a482cc');
      ctx.fillStyle = hg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, -2, 29, 25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cute golden forehead freckle gem
      ctx.fillStyle = '#f2c868'; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.ellipse(0, -14, 2.6, 4.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Rosy blush cheeks
      ctx.fillStyle = 'rgba(255, 134, 178, 0.45)';
      ctx.beginPath(); ctx.ellipse(-15, 6, 6.2, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(17, 5, 6.2, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      // Thick peacefully closed sleeping eyelashes
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-8, -2, 6.8, 0.16 * Math.PI, 0.86 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(11, -3, 6.8, 0.16 * Math.PI, 0.86 * Math.PI);
      ctx.stroke();
      // Serene happy snoozing smile
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(3, 8, 7.5, 0.14 * Math.PI, 0.86 * Math.PI);
      ctx.stroke();
      ctx.restore();

      // Pulsing translucent snoring bubble drifting near its nose!
      const bubR = 11 + Math.sin(t * 2.4) * 4.2;
      ctx.fillStyle = 'rgba(232, 248, 255, 0.62)';
      ctx.strokeStyle = 'rgba(150, 186, 232, 0.9)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(46, -66, bubR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath(); ctx.arc(42, -70, bubR * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(36, -52, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Soft glowing golden Zzz drifting up (un-mirrored!)
      ctx.save();
      ctx.scale(dir, 1);
      for (let zi = 0; zi < 3; zi++) {
        const zp = (t * 0.42 + zi * 0.33) % 1;
        const zx = (dir > 0 ? -18 : 18) + Math.sin(zp * 4 + zi) * 10;
        const zy = -88 - zp * 54;
        ctx.globalAlpha = Math.sin(zp * Math.PI) * 0.95;
        ctx.font = '900 ' + Math.round(15 + zp * 9) + 'px ' + C.FONT_FAMILY;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3.2;
        ctx.strokeStyle = '#6c4894';
        ctx.strokeText('Z', zx, zy);
        ctx.fillStyle = '#fff09c';
        ctx.fillText('Z', zx, zy);
      }
      ctx.restore();
    } else {
      // WIDE-AWAKE BOUNCY POSE: Joyful baby moonlight dragon holding the dangling Ice Crystal Windchime!
      // Far fluttering star-tipped fairy wing
      drawDragonFairyWing(ctx, -8, -68, -0.18 + wingFlap, 0.92, INK, true);

      // Curvy swishing dragon tail with dorsal spikes & glowing golden star tip!
      const tailWag = Math.sin(t * 6.8) * 7;
      ctx.save();
      ctx.fillStyle = '#b99ae2';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-22, -26);
      ctx.quadraticCurveTo(-56, -20 + tailWag, -64, -52 + tailWag);
      ctx.quadraticCurveTo(-48, -36 + tailWag, -20, -40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cream tail underbelly highlight
      ctx.fillStyle = '#fff0c2';
      ctx.beginPath();
      ctx.moveTo(-24, -27);
      ctx.quadraticCurveTo(-52, -24 + tailWag, -58, -44 + tailWag);
      ctx.quadraticCurveTo(-44, -32 + tailWag, -22, -33);
      ctx.closePath();
      ctx.fill();
      const sg = ctx.createRadialGradient(-64, -52 + tailWag, 2, -64, -52 + tailWag, 18);
      sg.addColorStop(0, 'rgba(255, 240, 146, 0.78)');
      sg.addColorStop(1, 'rgba(255, 240, 146, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(-64, -52 + tailWag, 18, 0, Math.PI * 2); ctx.fill();
      drawFivePointStar(ctx, -64, -52 + tailWag, 10.5, 4.8, '#fff09c', INK, 1.45);
      ctx.restore();

      // Near fluttering star-tipped fairy wing
      drawDragonFairyWing(ctx, -16, -60, 0.14 - wingFlap, 1.0, INK, false);

      // Chubby upright storybook body
      const bg = ctx.createRadialGradient(-4, -52, 6, -2, -42, 46);
      bg.addColorStop(0, '#e8d8fc');
      bg.addColorStop(0.62, '#c6a8ea');
      bg.addColorStop(1, '#9876c4');
      ctx.fillStyle = bg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.25;
      ctx.beginPath();
      ctx.ellipse(-2, -42, 32, 36, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Ribbed butter-cream belly scales (signature concept-art detail!)
      ctx.fillStyle = '#fff1c4';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(9, -39, 17, 25, 0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(178, 134, 68, 0.55)';
      ctx.lineWidth = 1.5;
      [-52, -43, -34, -25].forEach(function (sy) {
        ctx.beginPath(); ctx.moveTo(-5, sy); ctx.quadraticCurveTo(10, sy + 3.5, 23, sy); ctx.stroke();
      });

      // Cute bouncing legs with pink paw pads & tiny cream claws
      [[-16, -9, -0.1], [18, -14, -0.35]].forEach(function (lg) {
        ctx.save();
        ctx.translate(lg[0], lg[1]);
        ctx.rotate(lg[2]);
        ctx.fillStyle = '#c4a4e8'; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.ellipse(0, 0, 12.5, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#efb4cc';
        ctx.beginPath(); ctx.ellipse(2, 1.5, 6.5, 4.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });

      // Raised playful arms (holding the dangling Ice Crystal Windchime when awake in Rose Garden!)
      if (o.holdingWindchime) {
        // Far paw raised high dangling the sparkling Ice Crystal Windchime!
        ctx.fillStyle = '#cfb0f0'; ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
        ctx.beginPath(); ctx.ellipse(30, -64, 15, 7.5, -0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        drawCrystalWindchime(ctx, 42, -70, t);
      }
      ctx.fillStyle = '#d6b8f5'; ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.ellipse(18, -50 + Math.sin(t * 9) * 2.5, 14, 7.5, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Big expressive adorable baby dragon head!
      ctx.save();
      ctx.translate(4, -92);
      ctx.rotate(Math.sin(t * 5.2) * 0.055);
      drawDragonEar(ctx, -23, -10, 0.14, 1, INK);
      drawDragonEar(ctx, 24, -14, -0.18, -1, INK);
      drawDragonHorn(ctx, -14, -24, -0.34, 0.96, INK);
      drawDragonHorn(ctx, 11, -26, 0.24, 0.96, INK);
      ctx.fillStyle = '#c5a2e8'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-4, -23); ctx.lineTo(0, -34); ctx.lineTo(5, -23); ctx.closePath(); ctx.fill(); ctx.stroke();

      // Sculpted soft periwinkle head & cute rounded snout
      const hg = ctx.createRadialGradient(-4, -10, 6, 0, 0, 35);
      hg.addColorStop(0, '#f2e6ff');
      hg.addColorStop(0.66, '#d0b4f0');
      hg.addColorStop(1, '#a380cb');
      ctx.fillStyle = hg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.25;
      ctx.beginPath();
      ctx.ellipse(2, -1, 30, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tiny golden forehead crest diamond
      ctx.fillStyle = '#f4cc6c'; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.ellipse(2, -15, 2.6, 4.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Huge sparkling warm golden-amber storybook eyes with dark eyelashes & double catchlights!
      [[-7, -2, 8.2, 9.0], [16, -4, 7.2, 8.4]].forEach(function (ey) {
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.65;
        ctx.beginPath(); ctx.ellipse(ey[0], ey[1], ey[2], ey[3], 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Rich warm amber-chestnut iris
        const ig = ctx.createRadialGradient(ey[0] + 1, ey[1] + 2, 1.5, ey[0] + 1, ey[1], ey[2] * 0.85);
        ig.addColorStop(0, '#d69438');
        ig.addColorStop(0.65, '#7c481c');
        ig.addColorStop(1, '#3b2016');
        ctx.fillStyle = ig;
        ctx.beginPath(); ctx.ellipse(ey[0] + 1.2, ey[1] + 0.6, ey[2] * 0.72, ey[3] * 0.76, 0, 0, Math.PI * 2); ctx.fill();
        // Double glossy catchlights
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(ey[0] - 0.8, ey[1] - 2.6, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(ey[0] + 3.0, ey[1] + 2.4, 1.3, 0, Math.PI * 2); ctx.fill();
        // Thick upper lash arc
        ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(ey[0], ey[1] - 1, ey[2] + 0.6, Math.PI * 1.12, Math.PI * 1.9); ctx.stroke();
      });

      // Rosy blush cheeks with subtle storybook hatches
      ctx.fillStyle = 'rgba(255, 134, 174, 0.45)';
      ctx.beginPath(); ctx.ellipse(-15, 8, 6.2, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(22, 6, 5.4, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      // Cute joyful open smile + tiny white dragon fang!
      ctx.fillStyle = '#b84c6c'; ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-2, 9);
      ctx.quadraticCurveTo(8, 12, 16, 7);
      ctx.quadraticCurveTo(11, 20, -2, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff98b2';
      ctx.beginPath(); ctx.ellipse(7, 13.5, 4.5, 2.2, -0.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(2, 10); ctx.lineTo(4.5, 13.2); ctx.lineTo(6, 10.2); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawDreamRoseLeafCluster(ctx, x, y, dir, scale) {
    const INK = window.LydiaGame.Constants.INK;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * (scale || 1), scale || 1);
    // Curved leafy twig
    ctx.strokeStyle = '#387448';
    ctx.lineWidth = 3.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(22, -6, 44, -14);
    ctx.stroke();
    // Three lush veined pointed rose leaflets!
    [
      { lx: 18, ly: -12, ang: -0.78, rx: 16, ry: 8.5 },
      { lx: 24, ly: 4, ang: 0.42, rx: 15, ry: 8 },
      { lx: 46, ly: -14, ang: -0.22, rx: 20, ry: 10 }
    ].forEach(function (lf) {
      ctx.save();
      ctx.translate(lf.lx, lf.ly);
      ctx.rotate(lf.ang);
      const lg = ctx.createLinearGradient(-lf.rx, -lf.ry, lf.rx, lf.ry);
      lg.addColorStop(0, '#88cb76');
      lg.addColorStop(0.55, '#589e5a');
      lg.addColorStop(1, '#366f46');
      ctx.fillStyle = lg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-lf.rx, 0);
      ctx.quadraticCurveTo(0, -lf.ry * 1.25, lf.rx, 0);
      ctx.quadraticCurveTo(0, lf.ry * 1.25, -lf.rx, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Central leaf vein + tiny glistening dewdrop
      ctx.strokeStyle = 'rgba(220, 248, 198, 0.65)';
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-lf.rx * 0.8, 0); ctx.lineTo(lf.rx * 0.78, 0); ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.beginPath(); ctx.arc(lf.rx * 0.25, -lf.ry * 0.28, 2.0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }

  function drawDreamRosePedestal(ctx, rx, bloom, showGem, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    P.drawShadowEllipse(ctx, rx, 542, 74, 14, 0.26);

    // 1. ORNATE CARVED IVORY-AND-GOLD GARDEN STONE PEDESTAL (from dream_rose_concept!)
    // Stepped molded plinth base
    P.fillStrokeRounded(ctx, rx - 56, 518, 112, 18, 5, '#e2d5c0', INK, 2.1);
    P.fillStrokeRounded(ctx, rx - 48, 506, 96, 15, 4, '#f2e8d6', INK, 2.0);
    // Tapered carved stone column body
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(rx - 44, 508);
      ctx.lineTo(rx - 39, 464);
      ctx.lineTo(rx + 39, 464);
      ctx.lineTo(rx + 44, 508);
      ctx.closePath();
    }, '#f5ecd9', INK, 2.1, function () {
      const sg = ctx.createLinearGradient(rx - 44, 0, rx + 44, 0);
      sg.addColorStop(0, '#fffaf0');
      sg.addColorStop(0.6, '#efe3cd');
      sg.addColorStop(1, '#d4c3a8');
      ctx.fillStyle = sg;
      ctx.fillRect(rx - 46, 462, 92, 48);
      // Recessed carved stone panel with golden fleur-de-lis crest!
      P.fillStrokeRounded(ctx, rx - 28, 470, 56, 32, 4, '#eae0cb', '#b89458', 1.5);
      ctx.fillStyle = '#d6ae5e';
      ctx.strokeStyle = '#7c5c2e';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(rx, 474);
      ctx.quadraticCurveTo(rx + 6, 484, rx, 496);
      ctx.quadraticCurveTo(rx - 6, 484, rx, 474);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(rx - 8, 486, 5, 3, -0.5, 0, Math.PI * 2);
      ctx.ellipse(rx + 8, 486, 5, 3, 0.5, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    });
    // Flared molded urn cornice lip with gilded scroll frieze band!
    P.fillStrokeRounded(ctx, rx - 52, 452, 104, 15, 5, '#f6eedc', INK, 2.1);
    ctx.strokeStyle = '#cfa14e';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    for (let sx = rx - 42; sx <= rx + 36; sx += 15) {
      ctx.moveTo(sx, 460);
      ctx.arc(sx + 6, 460, 4.5, Math.PI, 0, false);
    }
    ctx.stroke();
    // Delicate emerald ivy tendrils curling gracefully around the stone urn
    ctx.strokeStyle = '#488856';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(rx - 38, 462); ctx.bezierCurveTo(rx - 58, 474, rx - 54, 496, rx - 34, 504);
    ctx.moveTo(rx + 38, 462); ctx.bezierCurveTo(rx + 56, 476, rx + 50, 498, rx + 32, 508);
    ctx.stroke();

    // 2. GRACEFUL ROSE STEM & VEINED COMPOUND EMERALD LEAVES
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(rx, 454); ctx.quadraticCurveTo(rx - 4, 430, rx, 408); ctx.stroke();
    ctx.strokeStyle = '#4e9658';
    ctx.lineWidth = 5.0;
    ctx.stroke();
    drawDreamRoseLeafCluster(ctx, rx - 4, 444, -1, 0.92);
    drawDreamRoseLeafCluster(ctx, rx + 4, 442, 1, 0.92);
    drawDreamRoseLeafCluster(ctx, rx - 2, 424, -1, 0.72);
    drawDreamRoseLeafCluster(ctx, rx + 2, 424, 1, 0.72);

    // 3. RADIANT ROSEBLOOM HALO (grows smoothly as Dream Rose opens!)
    if (bloom > 0.05) {
      const halo = ctx.createRadialGradient(rx, 392, 10, rx, 392, 108 * bloom);
      halo.addColorStop(0, 'rgba(255, 224, 168, ' + (0.68 * bloom).toFixed(2) + ')');
      halo.addColorStop(0.5, 'rgba(255, 146, 198, ' + (0.44 * bloom).toFixed(2) + ')');
      halo.addColorStop(1, 'rgba(255, 146, 198, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(rx, 392, 108 * bloom, 0, Math.PI * 2); ctx.fill();
    }

    // 4. LAYERED FAIRY-TALE DREAM ROSE (Chalice Bud @ bloom=0 -> Concentric Ruffled Rose @ bloom=1!)
    ctx.save();
    ctx.translate(rx, 398);
    if (bloom < 0.25) {
      // Sculpted velvety spiral closed rosebud with glistening dewdrops & curling emerald sepals!
      const bScale = 1 + bloom * 0.35;
      ctx.scale(bScale, bScale);
      // Outer curled blush-coral side petals
      [-1, 1].forEach(function (side) {
        const pg = ctx.createLinearGradient(0, -48, side * 30, 8);
        pg.addColorStop(0, '#ffd0de');
        pg.addColorStop(0.5, '#f2789a');
        pg.addColorStop(1, '#c4466e');
        ctx.fillStyle = pg;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(0, 8);
        ctx.bezierCurveTo(side * 34, 4, side * 38, -28, side * 20, -44);
        ctx.bezierCurveTo(side * 12, -36, side * 4, -22, 0, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      // Plump front-facing velvet rosebud chalice
      const fg = ctx.createLinearGradient(0, -50, 0, 10);
      fg.addColorStop(0, '#ffc4d6');
      fg.addColorStop(0.55, '#ee7094');
      fg.addColorStop(1, '#bc3f68');
      ctx.fillStyle = fg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-24, -10);
      ctx.bezierCurveTo(-26, -42, -10, -52, 0, -50);
      ctx.bezierCurveTo(12, -52, 26, -42, 24, -10);
      ctx.quadraticCurveTo(0, 14, -24, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Delicate spiral inner rose petals tucked inside top of bud
      ctx.strokeStyle = '#9c2d54';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -34, 11, 0.2, Math.PI * 1.45);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -35, 6.5, Math.PI * 0.5, Math.PI * 2.1);
      ctx.stroke();
      // Curled upper petal lip highlights + glistening dewdrops
      ctx.fillStyle = 'rgba(255, 240, 246, 0.65)';
      ctx.beginPath(); ctx.ellipse(-15, -34, 5, 2.2, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(15, -34, 5, 2.2, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath(); ctx.arc(4, -14, 2.4, 0, Math.PI * 2); ctx.fill();
      // 5 pointed upward-hugging emerald calyx sepals
      ctx.fillStyle = '#5aa85e';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-24, -4);
      ctx.quadraticCurveTo(-30, -24, -18, -16);
      ctx.quadraticCurveTo(-12, -2, -6, -16);
      ctx.quadraticCurveTo(0, -26, 6, -16);
      ctx.quadraticCurveTo(12, -2, 18, -16);
      ctx.quadraticCurveTo(30, -24, 24, -4);
      ctx.quadraticCurveTo(0, 18, -24, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // MAGNIFICENT FULL-BLOOM RUFFLED CORAL-ROSE & GOLDEN-HEART FAIRY-TALE ROSE!
      const open = Math.min(1, (bloom - 0.15) / 0.85);
      // Outer ring: 7 wide ruffled coral-rose petals opening wide!
      for (let i = 0; i < 7; i++) {
        const ang = -Math.PI * 0.92 + (i / 6) * Math.PI * 1.84;
        const dist = 20 + open * 16;
        ctx.save();
        ctx.rotate(ang);
        const og = ctx.createRadialGradient(0, -dist * 0.6, 4, 0, -dist, 28);
        og.addColorStop(0, '#ffd4c4');
        og.addColorStop(0.5, '#f682a4');
        og.addColorStop(1, '#cf4b7a');
        ctx.fillStyle = og;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.ellipse(0, -dist, 18 + open * 6, 15 + open * 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      // Mid ring: 6 lush warm peach-pink petals cupping inward
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.25;
        const dist = 12 + open * 9;
        ctx.save();
        ctx.rotate(ang);
        const mg = ctx.createRadialGradient(0, -dist * 0.4, 2, 0, -dist, 20);
        mg.addColorStop(0, '#ffe8ba');
        mg.addColorStop(0.55, '#ff9cb4');
        mg.addColorStop(1, '#e25e8c');
        ctx.fillStyle = mg;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, -dist, 15 + open * 3, 12 + open * 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      // Glowing sunlit golden-cream ruffled inner rose heart!
      const cg = ctx.createRadialGradient(0, -2, 2, 0, -2, 20);
      cg.addColorStop(0, '#fffce0');
      cg.addColorStop(0.55, '#ffd484');
      cg.addColorStop(1, '#f5949c');
      ctx.fillStyle = cg;
      ctx.strokeStyle = '#a84862';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, -2, 16 + open * 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#c46272';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(0, -2, 10, 0.2, Math.PI * 1.55); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -2, 5.5, Math.PI * 0.8, Math.PI * 2.3); ctx.stroke();
    }
    ctx.restore();

    // 5. FLOATING FACETED ROSE DIAMOND GEM hovering above the glowing sunlit heart!
    if (showGem && bloom > 0.35) {
      const gy = 342 + Math.sin(t * 3.0) * 4.5;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (bloom - 0.35) / 0.5);
      const gemHalo = ctx.createRadialGradient(rx, gy, 4, rx, gy, 38);
      gemHalo.addColorStop(0, 'rgba(255, 252, 232, 0.94)');
      gemHalo.addColorStop(0.5, 'rgba(255, 146, 204, 0.56)');
      gemHalo.addColorStop(1, 'rgba(255, 146, 204, 0)');
      ctx.fillStyle = gemHalo;
      ctx.beginPath(); ctx.arc(rx, gy, 38, 0, Math.PI * 2); ctx.fill();
      // Faceted crown-cut rose diamond (matching dream_rose_concept!)
      ctx.translate(rx, gy);
      const dg = ctx.createLinearGradient(-16, -14, 16, 18);
      dg.addColorStop(0, '#fff0f8');
      dg.addColorStop(0.42, '#ff72b6');
      dg.addColorStop(1, '#bd296e');
      ctx.fillStyle = dg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-11, -13);
      ctx.lineTo(11, -13);
      ctx.lineTo(18, -3);
      ctx.lineTo(0, 17);
      ctx.lineTo(-18, -3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Crisp gem-cut facet lines & white sparkle glint
      ctx.strokeStyle = 'rgba(255, 240, 250, 0.78)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-17, -3); ctx.lineTo(17, -3);
      ctx.moveTo(-11, -13); ctx.lineTo(-6, -3); ctx.lineTo(0, 16);
      ctx.moveTo(11, -13); ctx.lineTo(6, -3); ctx.lineTo(0, 16);
      ctx.stroke();
      P.drawFourPointStar(ctx, -7, -9, 6.2, '#ffffff');
      ctx.restore();
      P.drawSparkles(ctx, rx, gy, 54, t);
    }
  }

  function drawRoseGarden(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const HEIGHT = C.HEIGHT;
    const P = window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art.Characters;
    const plot = state.plot || {};

    // Romantic twilight rose-violet dream sky
    const sky = ctx.createLinearGradient(0, 0, 0, 520);
    sky.addColorStop(0, '#221846');
    sky.addColorStop(0.5, '#542d68');
    sky.addColorStop(1, '#c46c98');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, 520);
    drawAuroraRibbons(ctx, t, ['rgba(255, 162, 212, 0.24)', 'rgba(255, 224, 152, 0.18)', 'rgba(196, 154, 255, 0.18)']);

    // Shared transparent golden crescent moon glowing softly over the Rose Garden!
    P.drawCrescentMoon(ctx, 320, 128, 36, {
      fill: '#fff1b0',
      stroke: 'rgba(255, 240, 178, 0.55)',
      lw: 1.5,
      glowColor: 'rgba(255, 224, 156, 0.42)',
      glowRadius: 96
    });
    // Twinkling constellations in the rose twilight sky
    [[140, 86], [220, 154], [468, 92], [585, 134], [740, 82], [875, 142], [1045, 96], [1165, 152]].forEach(function (st, i) {
      P.drawFourPointStar(ctx, st[0], st[1], 3.5 + Math.sin(t * 2.8 + i) * 1.5, '#fff6cf');
    });

    // Distant fairy-tale Sleeping Beauty castle spires silhouetted against the rose dusk!
    ctx.fillStyle = '#47285c';
    ctx.beginPath();
    ctx.moveTo(0, 468);
    ctx.quadraticCurveTo(260, 400, 520, 448);
    ctx.quadraticCurveTo(840, 386, WIDTH, 442);
    ctx.lineTo(WIDTH, 530);
    ctx.lineTo(0, 530);
    ctx.closePath();
    ctx.fill();
    [[756, 336, 18, 86], [790, 294, 24, 128], [826, 344, 16, 78]].forEach(function (tw) {
      ctx.fillStyle = '#5a3474';
      ctx.fillRect(tw[0] - tw[2] / 2, tw[1], tw[2], tw[3]);
      ctx.fillStyle = '#804894';
      ctx.beginPath();
      ctx.moveTo(tw[0] - tw[2] * 0.72, tw[1]);
      ctx.lineTo(tw[0], tw[1] - 32);
      ctx.lineTo(tw[0] + tw[2] * 0.72, tw[1]);
      ctx.closePath();
      ctx.fill();
    });

    // Lush blooming rose hedges framing the garden horizon
    const hedgeClusters = [];
    for (let hx = 30; hx <= WIDTH; hx += 84) {
      hedgeClusters.push([hx, 506 + (hx % 3) * 5, 48 + (hx % 2) * 10]);
    }
    P.drawCircleCluster(ctx, hedgeClusters, '#2f5e4b', 0);
    for (let hx = 64; hx <= WIDTH - 40; hx += 96) {
      ctx.fillStyle = hx % 2 === 0 ? '#ff84b8' : '#ffb8d6';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(hx, 492 + (hx % 15), 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe5f0';
      ctx.beginPath(); ctx.arc(hx - 1.5, 490 + (hx % 15), 3.6, 0, Math.PI * 2); ctx.fill();
    }

    // Soft twilight emerald garden lawn + warm moonlit stepping-stone path
    const fl = ctx.createLinearGradient(0, 520, 0, HEIGHT);
    fl.addColorStop(0, '#5a966e');
    fl.addColorStop(1, '#36644c');
    ctx.fillStyle = fl;
    ctx.fillRect(0, 520, WIDTH, HEIGHT - 520);
    [185, 295, 405, 515, 765, 875, 985].forEach(function (sx, idx) {
      ctx.fillStyle = '#ede0e8';
      ctx.strokeStyle = 'rgba(72, 54, 88, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(sx, 594 + (idx % 2) * 8, 36, 13, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    });

    // Ornate White-and-Gold Storybook Rose Trellis Arch framing BOTH the Moonlight Dragon & Dream Rose cleanly!
    ctx.strokeStyle = '#f8e6d0';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(810, 524, 268, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = '#e5b864';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(810, 524, 260, Math.PI, 0);
    ctx.stroke();
    for (let a = 0; a < 11; a++) {
      const ang = Math.PI + (a / 10) * Math.PI;
      const arx = 810 + Math.cos(ang) * 268;
      const ary = 524 + Math.sin(ang) * 268;
      ctx.fillStyle = '#5ea872';
      ctx.beginPath(); ctx.ellipse(arx - 9, ary + 2, 7, 4, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(arx + 9, ary + 2, 7, 4, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = a % 2 === 0 ? '#ff7cb4' : '#ffadd2';
      ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(arx, ary, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe8f2';
      ctx.beginPath(); ctx.arc(arx - 1.5, ary - 1.5, 4, 0, Math.PI * 2); ctx.fill();
    }

    // Left Portal back to Starlight Plaza (hitbox {18,245,146,280})
    drawDreamPortalArch(ctx, 20, 248, 142, 276, '← 星光广场', {
      theme: 'lavender', frame: '#ebe0f6', frameHi: '#faf5ff', frameLo: '#bfa8da',
      badge: '#644c94', innerTop: '#3e2d6e', innerBot: '#9474c8', glow: 'rgba(220, 190, 255, 0.36)'
    }, t);

    // GIANT SLEEPING / BLOOMING DREAM ROSE PEDESTAL (hitbox {880,328,176,208})
    const bloom = plot.dragonAsleep ? Math.max(0.08, plot.roseBloomProgress != null ? plot.roseBloomProgress : 1) : 0;
    drawDreamRosePedestal(ctx, 968, bloom, Boolean(plot.dragonAsleep && !plot.gemRose), t);

    // SLEEPY MOONLIGHT DRAGON wrapped in Characters.drawCharacterWithSkinMagic so Aurora's hand-cast beam connects live!
    const drawDragonFn = function () {
      const egg = window.LydiaGame.Content.PlotHelpers && window.LydiaGame.Content.PlotHelpers.getActiveSkinEgg(state);
      const isDragonSleeping = Boolean(plot.dragonAsleep || (egg && egg.charId === 'sleepy_dragon' && egg.phase !== 'cast'));
      drawMoonlightDragon(ctx, 652, 536, -1, isDragonSleeping, t, {
        holdingWindchime: !isDragonSleeping && !plot.hasWindchime
      });
    };
    if (Chars && typeof Chars.drawCharacterWithSkinMagic === 'function') {
      Chars.drawCharacterWithSkinMagic(ctx, state, 'sleepy_dragon', 652, 540, t, drawDragonFn);
    } else {
      drawDragonFn();
    }
    if (!plot.dragonAsleep) {
      P.drawSparkles(ctx, 652, 460, 64, t);
    }

    // Gently drifting rose petals & golden fireflies across the garden
    for (let i = 0; i < 12; i++) {
      const px = ((i * 112 + t * (16 + (i % 3) * 5)) % (WIDTH + 60)) - 30;
      const py = 120 + ((i * 67 + t * (18 + (i % 4) * 4)) % 430);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * 1.4 + i);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 224, 148, 0.72)' : 'rgba(255, 168, 212, 0.76)';
      ctx.beginPath();
      ctx.ellipse(0, 0, i % 3 === 0 ? 3.5 : 6.2, i % 3 === 0 ? 3.5 : 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawDreamHudStrip(ctx, state, t);
  }

  function render(ctx, state, t) {
    switch (state.currentRoom) {
      case 'cloud_market': drawCloudMarket(ctx, state, t); break;
      case 'enchanted_forest': drawEnchantedForest(ctx, state, t); break;
      case 'rose_garden': drawRoseGarden(ctx, state, t); break;
      case 'mirror_lake': drawMirrorLake(ctx, state, t); break;
      case 'starlight_chasm': drawStarlightChasm(ctx, state, t); break;
      case 'moon_castle': drawMoonCastle(ctx, state, t); break;
      case 'starlight_plaza':
      default: drawStarlightPlaza(ctx, state, t); break;
    }
  }

  window.LydiaGame.Scenes.Level5Dream = {
    render: render,
    drawFlyingGems: drawFlyingGems
  };
})();
