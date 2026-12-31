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
    const frameFill = o.frameFill || '#f7efe0';
    const frameR = o.frameRadius != null ? o.frameRadius : 14;
    const padX = o.padX != null ? o.padX : 16;
    const padTop = o.padTop != null ? o.padTop : 18;
    const ix = x + padX;
    const iy = y + padTop;
    const iw = w - padX * 2;
    const ih = h - padTop;
    const archR = o.archRadius != null ? o.archRadius : Math.min(46, iw / 2);

    // Warm cream stone surround with subtle ashlar blocks
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, x, y, w, h, frameR);
    }, frameFill, INK, 2.6, function () {
      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, '#fffaf0');
      grad.addColorStop(0.55, frameFill);
      grad.addColorStop(1, '#dfd2bc');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = 'rgba(130, 110, 86, 0.28)';
      ctx.lineWidth = 1.2;
      for (let sy = y + 34; sy < y + h; sy += 30) {
        ctx.beginPath();
        ctx.moveTo(x, sy);
        ctx.lineTo(x + w, sy);
        ctx.stroke();
      }
    });

    // Sunlit outdoor view inside arch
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
      // Soft rolling trees & sunlit highlight puffs
      ctx.fillStyle = tod === 'sunset' ? '#5e834e' : '#53945d';
      ctx.beginPath();
      ctx.arc(ix + iw * 0.22, iy + ih * 0.56, 36, 0, Math.PI * 2);
      ctx.arc(ix + iw * 0.82, iy + ih * 0.52, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tod === 'sunset' ? '#7aa060' : '#73b474';
      ctx.beginPath();
      ctx.arc(ix + iw * 0.26, iy + ih * 0.48, 22, 0, Math.PI * 2);
      ctx.arc(ix + iw * 0.78, iy + ih * 0.45, 25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = o.grassColor || (tod === 'sunset' ? '#7ea368' : '#8ac57d');
    ctx.fillRect(ix, iy + (o.grassTop != null ? o.grassTop : ih * 0.6), iw, o.grassH != null ? o.grassH : ih * 0.4);
    if (o.curvedPath) {
      ctx.fillStyle = '#e7d9bf';
      ctx.beginPath();
      ctx.moveTo(ix + 24, iy + ih);
      ctx.quadraticCurveTo(ix + 62, iy + 196, ix + 74, iy + 158);
      ctx.lineTo(ix + 102, iy + 158);
      ctx.quadraticCurveTo(ix + 114, iy + 198, ix + 148, iy + ih);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = '#e5d8c2';
      ctx.beginPath();
      ctx.moveTo(ix + iw * 0.14, iy + ih);
      ctx.lineTo(ix + iw * 0.36, iy + ih * 0.64);
      ctx.lineTo(ix + iw * 0.64, iy + ih * 0.64);
      ctx.lineTo(ix + iw * 0.86, iy + ih);
      ctx.closePath();
      ctx.fill();
    }
    // Subtle inner arch shadow rim
    ctx.strokeStyle = 'rgba(59, 46, 53, 0.18)';
    ctx.lineWidth = 7;
    P.archPath(ctx, ix, iy, iw, ih, archR);
    ctx.stroke();
    ctx.restore();

    P.archPath(ctx, ix, iy, iw, ih, archR);
    ctx.strokeStyle = INK;
    ctx.lineWidth = o.innerStrokeW || 2.2;
    ctx.stroke();

    // Subtle keystone highlight at top center of arch
    P.fillStrokeRounded(ctx, ix + iw / 2 - 11, y + 3, 22, 16, 4, '#fff8ea', INK, 1.5);
  }

  function drawWhiteboard(ctx, x, y, w, h, trayX, trayY, trayW, title, subtitle, titleColor, subColor, titleOffsetY, subOffsetY) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const cx = x + w / 2;

    // Soft wall drop shadow
    ctx.fillStyle = 'rgba(59, 46, 53, 0.12)';
    P.roundedRect(ctx, x + 4, y + 5, w, h, 10);
    ctx.fill();

    // Beveled oak outer frame
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, x, y, w, h, 9);
    }, '#b8865c', INK, 2.4, function () {
      const fGrad = ctx.createLinearGradient(x, y, x, y + h);
      fGrad.addColorStop(0, '#cf9d70');
      fGrad.addColorStop(0.5, '#b6835a');
      fGrad.addColorStop(1, '#8f613e');
      ctx.fillStyle = fGrad;
      ctx.fillRect(x, y, w, h);
    });

    // Glossy whiteboard writing surface
    const bx = x + 8, by = y + 8, bw = w - 16, bh = h - 16;
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, bx, by, bw, bh, 4);
    }, '#fffefb', INK, 1.5, function () {
      const bg = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
      bg.addColorStop(0, '#ffffff');
      bg.addColorStop(0.65, '#fbfaf6');
      bg.addColorStop(1, '#f0eee8');
      ctx.fillStyle = bg;
      ctx.fillRect(bx, by, bw, bh);
      // Soft diagonal specular sheen
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.moveTo(bx + 18, by);
      ctx.lineTo(bx + 62, by);
      ctx.lineTo(bx + 26, by + bh);
      ctx.lineTo(bx - 6, by + bh);
      ctx.closePath();
      ctx.fill();
    });

    // Wooden marker tray + colorful markers + board eraser
    P.fillStrokeRounded(ctx, trayX, trayY, trayW, 11, 3.5, '#c49266', INK, 1.7);
    // Markers resting on tray
    P.fillStrokeRounded(ctx, trayX + 10, trayY - 5, 24, 5.5, 2, '#e06d53', INK, 1.1);
    P.fillStrokeRounded(ctx, trayX + 38, trayY - 5, 24, 5.5, 2, '#5d86ad', INK, 1.1);
    P.fillStrokeRounded(ctx, trayX + 66, trayY - 5, 20, 5.5, 2, '#5fa068', INK, 1.1);
    // Felt eraser on right side of tray
    P.fillStrokeRounded(ctx, trayX + trayW - 30, trayY - 8, 22, 8, 2.5, '#f2d084', INK, 1.2);
    ctx.fillStyle = '#5c4d4a';
    ctx.fillRect(trayX + trayW - 29, trayY - 2.5, 20, 2.5);

    // Handwritten-feel headings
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
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    P.drawShadowEllipse(ctx, cfg.shadowX, 556, cfg.shadowRx, 10, 0.17);

    // Main cabinet body with soft top-to-bottom lighting & wood grain
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, cfg.x, cfg.y, cfg.w, cfg.h, 8);
    }, cfg.bodyFill, INK, 2.4, function () {
      ctx.fillStyle = 'rgba(255, 248, 232, 0.22)';
      ctx.fillRect(cfg.x, cfg.y, cfg.w, 18);
      ctx.fillStyle = 'rgba(59, 46, 53, 0.16)';
      ctx.fillRect(cfg.x, cfg.y + cfg.h - 14, cfg.w, 14);
      ctx.strokeStyle = 'rgba(59, 46, 53, 0.12)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cfg.x + 12, cfg.y + 8);
      ctx.lineTo(cfg.x + 12, cfg.y + cfg.h - 14);
      ctx.moveTo(cfg.x + cfg.w - 12, cfg.y + 8);
      ctx.lineTo(cfg.x + cfg.w - 12, cfg.y + cfg.h - 14);
      ctx.stroke();
    });

    // Overhanging beveled top crown cap
    P.fillStrokeRounded(ctx, cfg.x - 4, cfg.y - 5, cfg.w + 8, 12, 4, cfg.bodyFill, INK, 2.1);
    ctx.fillStyle = 'rgba(255, 250, 238, 0.32)';
    ctx.fillRect(cfg.x - 2, cfg.y - 3, cfg.w + 4, 4);

    // Framed name plaque
    P.drawLabelBox(ctx, cfg.plaqueX, cfg.plaqueY, cfg.plaqueW, cfg.plaqueH, cfg.label, {
      radius: 6, fill: '#fffaf0', stroke: INK, lw: 1.8, font: '800 15px ' + C.FONT_FAMILY
    });

    // Recessed cubby niche with inner shadow depth
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, cfg.nicheX, cfg.nicheY, cfg.nicheW, cfg.nicheH, 6);
    }, cfg.nicheFill, INK, 2.0, function () {
      const sh = ctx.createLinearGradient(cfg.nicheX, cfg.nicheY, cfg.nicheX, cfg.nicheY + 34);
      sh.addColorStop(0, 'rgba(38, 26, 20, 0.34)');
      sh.addColorStop(1, 'rgba(38, 26, 20, 0)');
      ctx.fillStyle = sh;
      ctx.fillRect(cfg.nicheX, cfg.nicheY, cfg.nicheW, 34);
      // Warm interior bottom shelf plank
      ctx.fillStyle = 'rgba(255, 240, 212, 0.22)';
      ctx.fillRect(cfg.nicheX, cfg.nicheY + cfg.nicheH - 12, cfg.nicheW, 12);
    });
  }

  function drawBulletinBoard(ctx, x, y, w, h) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    // Soft wall shadow
    ctx.fillStyle = 'rgba(59, 46, 53, 0.14)';
    P.roundedRect(ctx, x + 3, y + 4, w, h, 8);
    ctx.fill();
    // Molded oak frame
    P.fillStrokeRounded(ctx, x, y, w, h, 8, '#b6835a', INK, 2.2);
    // Textured speckled corkboard
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, x + 8, y + 8, w - 16, h - 16, 4);
    }, '#cca072', INK, 1.3, function () {
      ctx.fillStyle = 'rgba(130, 84, 46, 0.22)';
      for (let i = 0; i < 18; i++) {
        ctx.fillRect(x + 12 + ((i * 29) % Math.max(20, w - 28)), y + 12 + ((i * 17) % Math.max(20, h - 28)), 2.4, 2.4);
      }
    });

    function drawPin(px, py, col) {
      ctx.fillStyle = 'rgba(59, 46, 53, 0.25)';
      ctx.beginPath();
      ctx.arc(px + 1.2, py + 1.6, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.arc(px - 1, py - 1, 1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Poster 1: mini sun & grass drawing
    P.fillStrokeRounded(ctx, x + 15, y + 16, 36, 46, 3, '#fffdf5', INK, 1.3);
    ctx.fillStyle = '#f2b84b';
    ctx.beginPath();
    ctx.arc(x + 26, y + 30, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7ec181';
    ctx.fillRect(x + 18, y + 48, 30, 10);
    drawPin(x + 33, y + 18, '#e06d53');

    // Poster 2: mini blue sky & rainbow card
    P.fillStrokeRounded(ctx, x + 59, y + 20, 42, 36, 3, '#dcf0fc', INK, 1.3);
    ctx.strokeStyle = '#e06d53';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(x + 80, y + 46, 12, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = '#f2b84b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 80, y + 46, 9, Math.PI, 0);
    ctx.stroke();
    drawPin(x + 80, y + 22, '#f2b84b');

    // Poster 3: mini star notice
    if (w > 125) {
      P.fillStrokeRounded(ctx, x + 108, y + 16, 30, 44, 3, '#fce9c8', INK, 1.3);
      ctx.strokeStyle = '#9a7a5c';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x + 114, y + 31); ctx.lineTo(x + 132, y + 31);
      ctx.moveTo(x + 114, y + 39); ctx.lineTo(x + 130, y + 39);
      ctx.moveTo(x + 114, y + 47); ctx.lineTo(x + 128, y + 47);
      ctx.stroke();
      drawPin(x + 123, y + 18, '#5fb3a9');
    }
  }

  /* Helper: scalloped terracotta roof tile pattern clipped inside any roof path */
  function drawTerracottaRoof(ctx, tracePathFn, x0, y0, x1, y1, tod) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const hi = tod === 'sunset' ? '#df7f57' : '#e08562';
    const mid = tod === 'sunset' ? '#c25f41' : '#c96c50';
    const lo = tod === 'sunset' ? '#9e4732' : '#ab523b';
    P.drawClippedShape(ctx, tracePathFn, mid, INK, 2.4, function () {
      const rg = ctx.createLinearGradient(0, y0, 0, y1);
      rg.addColorStop(0, hi);
      rg.addColorStop(0.65, mid);
      rg.addColorStop(1, lo);
      ctx.fillStyle = rg;
      ctx.fillRect(x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 20);
      // Horizontal shingle courses + scalloped tile ribs
      ctx.strokeStyle = 'rgba(84, 34, 24, 0.32)';
      ctx.lineWidth = 1.3;
      const stepY = 12;
      const stepX = 15;
      for (let ry = y0 + 10; ry <= y1 + 4; ry += stepY) {
        ctx.beginPath();
        ctx.moveTo(x0 - 6, ry);
        ctx.lineTo(x1 + 6, ry);
        ctx.stroke();
        const off = (Math.floor((ry - y0) / stepY) % 2) * (stepX * 0.5);
        for (let rx = x0 - 6 + off; rx <= x1 + 6; rx += stepX) {
          ctx.beginPath();
          ctx.moveTo(rx, ry - stepY);
          ctx.lineTo(rx - 2.5, ry);
          ctx.stroke();
        }
      }
      // Warm sunlit ridge sheen
      ctx.fillStyle = 'rgba(255, 224, 184, 0.24)';
      ctx.fillRect(x0, y0, x1 - x0, 10);
    });
  }

  /* Helper: school window with open slatted wooden shutters & blooming flowerbox */
  function drawShutteredWindow(ctx, x, y, w, h, tod, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const o = opts || {};
    const arched = Boolean(o.arched);
    const shutterCol = o.shutterColor || '#c99364';
    const shutterW = o.shutterW || 13;
    const glassCol = tod === 'sunset' ? '#ffe099' : '#c6e5f5';

    // Left & right open wooden shutters with slats
    [x - shutterW - 2, x + w + 2].forEach(function (sx) {
      P.fillStrokeRounded(ctx, sx, y + (arched ? 6 : 0), shutterW, h - (arched ? 6 : 0), 2.5, shutterCol, INK, 1.5);
      ctx.strokeStyle = 'rgba(72, 46, 28, 0.36)';
      ctx.lineWidth = 1.1;
      for (let ly = y + (arched ? 13 : 8); ly < y + h - 5; ly += 6) {
        ctx.beginPath();
        ctx.moveTo(sx + 2.5, ly);
        ctx.lineTo(sx + shutterW - 2.5, ly);
        ctx.stroke();
      }
    });

    // Window frame & glass
    const traceWin = function () {
      if (arched) P.archPath(ctx, x, y, w, h, w / 2);
      else P.roundedRect(ctx, x, y, w, h, 4);
    };
    P.drawClippedShape(ctx, traceWin, glassCol, INK, 1.9, function () {
      const gg = ctx.createLinearGradient(x, y, x + w, y + h);
      gg.addColorStop(0, tod === 'sunset' ? '#fff0bd' : '#e6f6ff');
      gg.addColorStop(1, glassCol);
      ctx.fillStyle = gg;
      ctx.fillRect(x, y, w, h);
      // Soft diagonal glass glint
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath();
      ctx.moveTo(x + 6, y);
      ctx.lineTo(x + 17, y);
      ctx.lineTo(x + 4, y + h);
      ctx.lineTo(x - 4, y + h);
      ctx.closePath();
      ctx.fill();
      // Cream window mullions
      ctx.strokeStyle = '#fff9ee';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y);
      ctx.lineTo(x + w / 2, y + h);
      ctx.moveTo(x, y + h * 0.54);
      ctx.lineTo(x + w, y + h * 0.54);
      if (arched) {
        ctx.moveTo(x, y + h * 0.30);
        ctx.lineTo(x + w, y + h * 0.30);
      }
      ctx.stroke();
    });

    // Wooden flowerbox with foliage & tiny blossoms
    if (o.flowerbox !== false) {
      const fx = x - 4, fw = w + 8, fy = y + h - 2;
      P.fillStrokeRounded(ctx, fx, fy, fw, 10, 2.5, '#b67d54', INK, 1.5);
      // Greenery tufts
      ctx.fillStyle = tod === 'sunset' ? '#5e8f50' : '#5ca35d';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      for (let gx = fx + 6; gx <= fx + fw - 6; gx += 9) {
        ctx.beginPath();
        ctx.arc(gx, fy - 2, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Tiny colorful blossoms
      const bCols = ['#f48b78', '#ffd966', '#f9b3c4'];
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = bCols[i % bCols.length];
        ctx.beginPath();
        ctx.arc(fx + 9 + i * ((fw - 18) / 2), fy - 4, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /* Helper: storybook lush oak tree with trunk, branches & layered dappled canopy */
  function drawStorybookOakTree(ctx, x, baseY, scale, tod) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);

    // Tapered shaded trunk with forked main branches
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.quadraticCurveTo(-13, -46, -12, -88);
      ctx.lineTo(-34, -122);
      ctx.lineTo(-22, -128);
      ctx.lineTo(-4, -98);
      ctx.lineTo(14, -128);
      ctx.lineTo(25, -121);
      ctx.lineTo(10, -86);
      ctx.quadraticCurveTo(13, -44, 20, 0);
      ctx.closePath();
    }, '#8e6545', INK, 2.2, function () {
      ctx.fillStyle = '#734f34';
      ctx.fillRect(2, -132, 28, 134);
      ctx.fillStyle = 'rgba(255, 226, 186, 0.22)';
      ctx.fillRect(-16, -120, 8, 120);
    });

    // Multi-layered storybook canopy puffs (single outer outline + warm dappled highlights)
    const darkG = tod === 'sunset' ? '#4f7848' : '#4a8552';
    const midG = tod === 'sunset' ? '#6c9856' : '#6ca860';
    const hiG = tod === 'sunset' ? '#95ba6a' : '#96c96c';
    const basePuffs = [
      [-58, -126, 42], [56, -124, 44], [-42, -168, 46],
      [44, -164, 44], [0, -186, 52], [0, -134, 48]
    ];
    P.drawCircleCluster(ctx, basePuffs, INK, 2.6);
    P.drawCircleCluster(ctx, basePuffs, darkG, 0);
    P.drawCircleCluster(ctx, [
      [-48, -138, 34], [46, -136, 34], [-34, -172, 36],
      [34, -170, 34], [0, -190, 42], [-4, -146, 36]
    ], midG, 0);
    P.drawCircleCluster(ctx, [
      [-32, -182, 24], [22, -184, 22], [-52, -146, 18], [46, -148, 18], [-4, -202, 22]
    ], hiG, 0);
    ctx.restore();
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

    // Distant soft meadow hills & rolling sunlit hillside on left
    ctx.fillStyle = tod === 'sunset' ? '#819d6d' : '#96c289';
    ctx.beginPath();
    ctx.moveTo(0, 338);
    ctx.quadraticCurveTo(220, 272, 460, 326);
    ctx.quadraticCurveTo(720, 365, 1080, 314);
    ctx.lineTo(WIDTH, 320);
    ctx.lineTo(WIDTH, 420);
    ctx.lineTo(0, 420);
    ctx.closePath();
    ctx.fill();

    // Closer sunlit green meadow hill sloping behind the brick wall
    const hillGrad = ctx.createLinearGradient(0, 286, 0, 390);
    hillGrad.addColorStop(0, tod === 'sunset' ? '#95b26c' : '#a7cf7e');
    hillGrad.addColorStop(1, tod === 'sunset' ? '#6c8d56' : '#74af69');
    ctx.fillStyle = hillGrad;
    ctx.beginPath();
    ctx.moveTo(0, 304);
    ctx.quadraticCurveTo(190, 278, 390, 334);
    ctx.lineTo(WIDTH, 355);
    ctx.lineTo(WIDTH, 430);
    ctx.lineTo(0, 430);
    ctx.closePath();
    ctx.fill();

    // Soft background meadow trees on hillside
    drawStorybookOakTree(ctx, 232, 324, 0.44, tod);
    drawStorybookOakTree(ctx, 320, 338, 0.34, tod);
    // Framing left storybook oak tree
    drawStorybookOakTree(ctx, 88, 350, 0.96, tod);
    // Framing right storybook oak tree rising gracefully behind the right gate
    drawStorybookOakTree(ctx, 1236, 364, 1.18, tod);

    // ---------------------------------------------------------------
    // STORYBOOK CREAM-STUCCO SCHOOLHOUSE (behind brick perimeter wall)
    // ---------------------------------------------------------------
    // Side gable wing on far left (gives 3/4 depth matching concept art)
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(460, 222);
      ctx.lineTo(504, 166);
      ctx.lineTo(544, 220);
      ctx.lineTo(544, 342);
      ctx.lineTo(460, 342);
      ctx.closePath();
    }, '#ebe0cc', INK, 2.2, function () {
      ctx.fillStyle = 'rgba(130, 108, 86, 0.14)';
      ctx.fillRect(460, 166, 84, 176);
      // Soft gable eave shadow cast under the left roof overhang
      ctx.fillStyle = 'rgba(72, 50, 36, 0.18)';
      ctx.beginPath();
      ctx.moveTo(460, 222);
      ctx.lineTo(504, 166);
      ctx.lineTo(544, 220);
      ctx.lineTo(544, 229);
      ctx.lineTo(504, 176);
      ctx.lineTo(460, 231);
      ctx.closePath();
      ctx.fill();
    });
    // Cute little attic arch window + green-shuttered side window
    P.fillStrokeRounded(ctx, 496, 195, 14, 22, 7, tod === 'sunset' ? '#ffe099' : '#c6e5f5', INK, 1.5);
    drawShutteredWindow(ctx, 489, 246, 26, 36, tod, { shutterColor: '#7ea290', shutterW: 9, flowerbox: false });

    // Main two-wing schoolhouse cream stucco body
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, 542, 212, 464, 132, 4);
    }, '#f6ead6', INK, 2.3, function () {
      const wg = ctx.createLinearGradient(542, 212, 542, 344);
      wg.addColorStop(0, '#fbf1e0');
      wg.addColorStop(0.7, '#f4e4ca');
      wg.addColorStop(1, '#e6d3b5');
      ctx.fillStyle = wg;
      ctx.fillRect(542, 212, 464, 132);
      // Soft eave cast shadow under main roof
      ctx.fillStyle = 'rgba(84, 58, 42, 0.14)';
      ctx.fillRect(542, 212, 464, 14);
    });

    // Left gable terracotta roof overhang edge (clean V-cap meeting the ridge at 504,161)
    ctx.fillStyle = tod === 'sunset' ? '#aa4e35' : '#b55b42';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(451, 222);
    ctx.lineTo(504, 160);
    ctx.lineTo(510, 168);
    ctx.lineTo(458, 228);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Main pitched terracotta-shingle roof spanning left & right wings (flush with ridge 504,160 -> eave 548,220)
    drawTerracottaRoof(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(504, 160);
      ctx.lineTo(976, 160);
      ctx.lineTo(1018, 220);
      ctx.lineTo(548, 220);
      ctx.closePath();
    }, 504, 160, 1018, 220, tod);

    // Subtle cream soffit underside along the front gable rake for crisp storybook depth
    ctx.strokeStyle = '#f8ecd7';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(504, 166);
    ctx.lineTo(544, 220);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(504, 160);
    ctx.lineTo(548, 220);
    ctx.stroke();

    // Left & right wing shuttered windows with blooming flowerboxes
    drawShutteredWindow(ctx, 578, 236, 36, 40, tod, { shutterW: 11 });
    drawShutteredWindow(ctx, 646, 236, 36, 40, tod, { shutterW: 11 });
    drawShutteredWindow(ctx, 902, 238, 32, 38, tod, { shutterW: 10 });
    drawShutteredWindow(ctx, 958, 238, 32, 38, tod, { shutterW: 10 });
    // Lower glimpse windows peeking above brick wall
    drawShutteredWindow(ctx, 578, 298, 36, 34, tod, { shutterW: 11, flowerbox: false });
    drawShutteredWindow(ctx, 646, 298, 36, 34, tod, { shutterW: 11, flowerbox: false });

    // Central projecting Clock-Tower Gable
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(722, 186);
      ctx.lineTo(798, 126);
      ctx.lineTo(874, 186);
      ctx.lineTo(874, 342);
      ctx.lineTo(722, 342);
      ctx.closePath();
    }, '#f9efde', INK, 2.3, function () {
      const cg = ctx.createLinearGradient(722, 126, 874, 342);
      cg.addColorStop(0, '#fff7e9');
      cg.addColorStop(0.65, '#f6e7cf');
      cg.addColorStop(1, '#e8d5b8');
      ctx.fillStyle = cg;
      ctx.fillRect(722, 126, 152, 216);
    });

    // Wooden Bell Cupola atop the central gable ridge
    P.fillStrokeRounded(ctx, 774, 88, 48, 42, 3, '#f3e3c9', INK, 2.0);
    // Belfry arched opening
    P.fillStrokeRounded(ctx, 785, 95, 26, 27, 12, '#735a47', INK, 1.6);
    // Gleaming golden school bell swaying gently
    ctx.save();
    ctx.translate(798, 99);
    ctx.rotate(Math.sin(t * 1.4) * 0.06);
    ctx.fillStyle = '#e7b84b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6, 15);
    ctx.quadraticCurveTo(-5, 3, 0, 2);
    ctx.quadraticCurveTo(5, 3, 6, 15);
    ctx.lineTo(8, 18);
    ctx.lineTo(-8, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b98324';
    ctx.beginPath();
    ctx.arc(0, 19, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Cupola pitched terracotta cap + spire finial
    drawTerracottaRoof(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(766, 90);
      ctx.lineTo(798, 60);
      ctx.lineTo(830, 90);
      ctx.closePath();
    }, 766, 60, 830, 90, tod);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(798, 60);
    ctx.lineTo(798, 49);
    ctx.stroke();

    // Central gable overhanging terracotta eaves
    drawTerracottaRoof(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(708, 192);
      ctx.lineTo(798, 118);
      ctx.lineTo(888, 192);
      ctx.lineTo(876, 198);
      ctx.lineTo(798, 134);
      ctx.lineTo(720, 198);
      ctx.closePath();
    }, 708, 118, 888, 198, tod);

    // Circular Beveled Gable Clock
    ctx.fillStyle = '#c89b6e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(798, 166, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath();
    ctx.arc(798, 166, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(59, 46, 53, 0.45)';
    ctx.lineWidth = 1.2;
    for (let h = 0; h < 12; h++) {
      const a = (h / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(798 + Math.cos(a) * 10.5, 166 + Math.sin(a) * 10.5);
      ctx.lineTo(798 + Math.cos(a) * 12.8, 166 + Math.sin(a) * 12.8);
      ctx.stroke();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(798, 166); ctx.lineTo(798, 156.5);
    ctx.moveTo(798, 166); ctx.lineTo(805.5, 168);
    ctx.stroke();

    // Central arched upstairs window with shutters & flowerbox
    drawShutteredWindow(ctx, 773, 198, 50, 44, tod, { arched: true, shutterW: 13 });

    // Front entrance terracotta awning & arched oak school doorway peek
    drawTerracottaRoof(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(742, 260);
      ctx.lineTo(854, 260);
      ctx.lineTo(866, 282);
      ctx.lineTo(730, 282);
      ctx.closePath();
    }, 730, 260, 866, 282, tod);
    ctx.fillStyle = 'rgba(59, 46, 53, 0.16)';
    ctx.fillRect(740, 282, 116, 8);
    P.fillStrokeRounded(ctx, 768, 294, 60, 46, 22, '#b07b52', INK, 1.9);
    // Warm porch wall sconces
    [746, 850].forEach(function (lx) {
      P.fillStrokeRounded(ctx, lx - 4, 292, 8, 12, 3, tod === 'sunset' ? '#ffe082' : '#f9f2df', INK, 1.3);
    });

    // Flagpole with golden finial & fluttering coral-red pennant
    ctx.strokeStyle = '#6f7782';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(890, 124);
    ctx.lineTo(890, 336);
    ctx.stroke();
    ctx.fillStyle = '#e8b84b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(890, 121, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const wave = Math.sin(t * 3.2) * 4.5;
    ctx.fillStyle = '#e06d53';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(892, 129);
    ctx.quadraticCurveTo(918, 124 + wave, 948, 138 + wave * 0.6);
    ctx.quadraticCurveTo(920, 146 + wave * 0.5, 892, 154);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft pink flowering bush peeking over brick wall behind left side
    P.drawCircleCluster(ctx, [[376, 336, 30], [412, 326, 36], [452, 336, 28]], INK, 2.0);
    P.drawCircleCluster(ctx, [[376, 336, 30], [412, 326, 36], [452, 336, 28]], tod === 'sunset' ? '#669454' : '#6dab63', 0);
    [[388, 326], [418, 316], [440, 328], [404, 334]].forEach(function (fl) {
      P.drawFlower(ctx, fl[0], fl[1], { petals: 5, dist: 3.5, rx: 2.5, ry: 2, petalColor: '#f8b9c6', centerColor: '#f6d160', centerR: 1.8 });
    });

    // ---------------------------------------------------------------
    // WARM RED-BRICK PERIMETER WALL + STONE COPING + IVY + SHRUBS
    // ---------------------------------------------------------------
    function drawBrickWallSegment(wx, wy, ww, wh) {
      P.drawClippedShape(ctx, function () {
        ctx.beginPath();
        ctx.rect(wx, wy, ww, wh);
      }, '#c7a48a', INK, 2.4, function () {
        const brickH = 16;
        const brickW = 36;
        const brickTones = ['#d58465', '#c87355', '#dc9172', '#bf6c50', '#d17e60'];
        let rowIdx = 0;
        for (let by = wy; by < wy + wh; by += brickH) {
          const offset = (rowIdx % 2) * (brickW * 0.5);
          let colIdx = 0;
          for (let bx = wx - brickW + offset; bx < wx + ww + brickW; bx += brickW) {
            const tone = brickTones[(rowIdx * 3 + colIdx * 7) % brickTones.length];
            ctx.fillStyle = tone;
            ctx.fillRect(bx + 1.4, by + 1.4, brickW - 2.6, brickH - 2.6);
            // Subtle sunlit top lip on each brick
            ctx.fillStyle = 'rgba(255, 232, 206, 0.18)';
            ctx.fillRect(bx + 1.6, by + 1.6, brickW - 3.0, 2.4);
            colIdx++;
          }
          rowIdx++;
        }
        // Subtle shadow directly under stone coping
        ctx.fillStyle = 'rgba(59, 46, 53, 0.18)';
        ctx.fillRect(wx, wy, ww, 8);
      });
      // Cream stone coping ledge along wall top
      P.drawClippedShape(ctx, function () {
        P.roundedRect(ctx, wx - 4, wy - 12, ww + 8, 15, 3);
      }, '#f4ead8', INK, 2.1, function () {
        ctx.fillStyle = '#fff9ee';
        ctx.fillRect(wx - 4, wy - 12, ww + 8, 5);
        ctx.strokeStyle = 'rgba(130, 110, 86, 0.34)';
        ctx.lineWidth = 1.3;
        for (let sx = wx + 58; sx < wx + ww; sx += 76) {
          ctx.beginPath();
          ctx.moveTo(sx, wy - 12);
          ctx.lineTo(sx, wy + 3);
          ctx.stroke();
        }
      });
    }

    drawBrickWallSegment(-2, 340, 1022, 144);
    drawBrickWallSegment(1236, 340, 48, 144);

    // Brick Pier Pillar breaking up the left wall rhythmically
    drawBrickWallSegment(376, 330, 48, 154);
    P.fillStrokeRounded(ctx, 370, 318, 60, 15, 3.5, '#f6ede0', INK, 2.1);

    // Cascading Green Ivy Vines draping organically over the brick wall top
    function drawIvyDrape(ix, iy, width, drop) {
      const leafDark = tod === 'sunset' ? '#4d7a42' : '#4a884d';
      const leafMid = tod === 'sunset' ? '#6d9d54' : '#6cb260';
      const leafHi = tod === 'sunset' ? '#95be6d' : '#96cf74';
      const count = Math.floor(width / 15);
      for (let i = 0; i <= count; i++) {
        const lx = ix + (i / Math.max(1, count)) * width;
        const droop = Math.sin((i / Math.max(1, count)) * Math.PI) * drop + ((i * 19) % 14);
        // Trailing vine stem
        if (droop > 18 && i % 2 === 0) {
          ctx.strokeStyle = leafDark;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(lx, iy + 6);
          ctx.quadraticCurveTo(lx + 4, iy + droop * 0.5, lx - 2, iy + droop);
          ctx.stroke();
          // Hanging leaves on vine
          for (let v = 12; v <= droop; v += 13) {
            ctx.fillStyle = v > droop * 0.6 ? leafHi : leafMid;
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.ellipse(lx + (v % 2 === 0 ? 4 : -4), iy + v, 6.5, 4.2, v % 2 === 0 ? 0.5 : -0.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
        // Top leafy crown puffs
        ctx.fillStyle = i % 2 === 0 ? leafMid : leafDark;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(lx, iy + ((i % 3) * 4), 10 + (i % 2) * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (i % 2 === 0) {
          ctx.fillStyle = leafHi;
          ctx.beginPath();
          ctx.arc(lx - 2, iy - 2, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    drawIvyDrape(56, 330, 148, 56);
    drawIvyDrape(828, 330, 146, 52);
    drawIvyDrape(1240, 330, 44, 34);

    // Lush Garden Shrubs, Hydrangeas & Wild Roses nestled along wall base
    function drawWallShrub(cx, cy, puffs, flowers) {
      P.drawCircleCluster(ctx, puffs, INK, 2.2);
      P.drawCircleCluster(ctx, puffs, tod === 'sunset' ? '#4f7a47' : '#4d8b54', 0);
      const inner = puffs.map(function (p) { return [p[0] - 2, p[1] - 4, p[2] * 0.78]; });
      P.drawCircleCluster(ctx, inner, tod === 'sunset' ? '#6c9d58' : '#6fb267', 0);
      (flowers || []).forEach(function (fl) {
        if (fl.hydrangea) {
          // Cluster of pale blue-white hydrangea florets
          for (let a = 0; a < 6; a++) {
            const ang = (a / 6) * Math.PI * 2;
            ctx.fillStyle = a % 2 === 0 ? '#cfe6fb' : '#eef7ff';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.arc(fl.x + Math.cos(ang) * 5.2, fl.y + Math.sin(ang) * 5.2, 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          ctx.fillStyle = '#dceefd';
          ctx.beginPath();
          ctx.arc(fl.x, fl.y, 4.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          P.drawFlower(ctx, fl.x, fl.y, {
            petals: 5, dist: 4, rx: 3.1, ry: 2.3, petalColor: fl.col, centerColor: '#f6d156', centerR: 2
          });
        }
      });
    }
    // Left yellow-blossomed shrub
    drawWallShrub(58, 462, [[18, 466, 26], [52, 452, 32], [88, 464, 24], [116, 472, 18]], [
      { x: 34, y: 458, col: '#fae27a' }, { x: 64, y: 446, col: '#fff4b8' }, { x: 86, y: 462, col: '#fae27a' }
    ]);
    // Signature storybook blue-white Hydrangea bush
    drawWallShrub(246, 464, [[204, 468, 24], [238, 450, 32], [274, 454, 30], [306, 468, 22]], [
      { x: 222, y: 458, hydrangea: true }, { x: 254, y: 442, hydrangea: true },
      { x: 282, y: 456, hydrangea: true }, { x: 248, y: 466, hydrangea: true }
    ]);
    // Mid-right pink wild-rose shrub
    drawWallShrub(658, 462, [[606, 468, 24], [642, 448, 34], [682, 450, 32], [718, 466, 24]], [
      { x: 626, y: 456, col: '#f9c2ce' }, { x: 656, y: 442, col: '#ffd7df' },
      { x: 688, y: 452, col: '#f9b2c2' }, { x: 664, y: 464, col: '#ffe8ee' }, { x: 706, y: 466, col: '#f9c2ce' }
    ]);
    // Far-right little corner shrub
    drawWallShrub(1262, 468, [[1256, 468, 24], [1278, 458, 26]], [
      { x: 1264, y: 460, col: '#f9c2ce' }
    ]);

    // ---------------------------------------------------------------
    // GRAND CREAM-STONE ARCHED ENTRANCE GATE (hitbox {1018,210,220,274})
    // ---------------------------------------------------------------
    const gx = 1018, gy = 210, gw = 220, gh = 274;
    const gcx = gx + gw / 2; // 1128
    const ix = gx + 28, iy = gy + 26, iw = gw - 56, ih = gh - 26, archR = iw / 2; // iw=164, archR=82

    // 1) Sunlit campus view inside the arched gate
    ctx.save();
    P.archPath(ctx, ix, iy, iw, ih, archR);
    ctx.clip();
    P.drawSkyAndClouds(ctx, ix, iy, iw, ih * 0.62, tod, t, { showSun: false });
    // Sunlit campus trees inside courtyard
    drawStorybookOakTree(ctx, ix + 34, iy + 166, 0.48, tod);
    drawStorybookOakTree(ctx, ix + iw - 28, iy + 162, 0.54, tod);
    // Green campus lawn inside gate
    ctx.fillStyle = tod === 'sunset' ? '#7fa468' : '#8cc27a';
    ctx.fillRect(ix, iy + 156, iw, 110);
    // Curving warm stone courtyard path inviting Lydia in
    ctx.fillStyle = '#eadbc0';
    ctx.beginPath();
    ctx.moveTo(ix + 16, iy + ih);
    ctx.quadraticCurveTo(ix + 54, iy + 196, ix + 68, iy + 156);
    ctx.lineTo(ix + 102, iy + 156);
    ctx.quadraticCurveTo(ix + 114, iy + 196, ix + 150, iy + ih);
    ctx.closePath();
    ctx.fill();
    // Open dark wrought-iron double gates folded inward on left & right
    function drawOpenIronGateLeaf(side) {
      const hingeX = side < 0 ? ix + 2 : ix + iw - 2;
      const tipX = side < 0 ? ix + 38 : ix + iw - 38;
      const topHingeY = iy + 112;
      const topTipY = iy + 96;
      const botHingeY = iy + ih - 2;
      const botTipY = iy + ih - 14;
      // Solid lower kick-panel
      ctx.fillStyle = '#464e59';
      ctx.strokeStyle = '#2b3038';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hingeX, botHingeY);
      ctx.lineTo(tipX, botTipY);
      ctx.lineTo(tipX, botTipY - 30);
      ctx.lineTo(hingeX, botHingeY - 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Top & middle rails
      ctx.strokeStyle = '#2f3640';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(hingeX, topHingeY);
      ctx.quadraticCurveTo((hingeX + tipX) * 0.5, topHingeY - 12, tipX, topTipY);
      ctx.moveTo(hingeX, topHingeY + 14);
      ctx.lineTo(tipX, topTipY + 12);
      ctx.stroke();
      // Spear-tipped vertical bars
      for (let b = 0; b <= 4; b++) {
        const u = b / 4;
        const bx = hingeX + (tipX - hingeX) * u;
        const byTop = topHingeY + (topTipY - topHingeY) * u - Math.sin(u * Math.PI) * 4;
        const byBot = botHingeY + (botTipY - botHingeY) * u;
        ctx.lineWidth = b === 0 || b === 4 ? 2.8 : 1.9;
        ctx.beginPath();
        ctx.moveTo(bx, byTop - 6);
        ctx.lineTo(bx, byBot);
        ctx.stroke();
        // Little iron finial tip
        ctx.fillStyle = '#2f3640';
        ctx.beginPath();
        ctx.moveTo(bx, byTop - 11);
        ctx.lineTo(bx + 2.4, byTop - 5);
        ctx.lineTo(bx - 2.4, byTop - 5);
        ctx.closePath();
        ctx.fill();
      }
    }
    drawOpenIronGateLeaf(-1);
    drawOpenIronGateLeaf(1);
    ctx.restore();

    // 2) Sculpted Cream-Stone Arch Ring (segmented voussoirs)
    const archCenterY = iy + archR; // 236 + 82 = 318
    const outerR = archR + 26;
    const innerR = archR;
    const segCount = 9;
    for (let s = 0; s < segCount; s++) {
      const a0 = Math.PI + (s / segCount) * Math.PI;
      const a1 = Math.PI + ((s + 1) / segCount) * Math.PI;
      const isKeystone = s === 4;
      const rOut = isKeystone ? outerR + 6 : outerR;
      const rIn = isKeystone ? innerR - 3 : innerR;
      ctx.fillStyle = s % 2 === 0 ? '#f6ecd9' : '#ede0c8';
      if (isKeystone) ctx.fillStyle = '#fff6e4';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(gcx, archCenterY, rOut, a0, a1);
      ctx.arc(gcx, archCenterY, rIn, a1, a0, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 3) Stacked Ashlar Stone Piers (left & right columns)
    function drawStonePier(px, py, pw, ph) {
      P.drawClippedShape(ctx, function () {
        P.roundedRect(ctx, px, py, pw, ph, 4);
      }, '#f3e7d1', INK, 2.3, function () {
        const blockH = 26;
        let idx = 0;
        for (let by = py; by < py + ph; by += blockH) {
          ctx.fillStyle = idx % 2 === 0 ? '#f7edd9' : '#eae0cb';
          ctx.fillRect(px, by, pw, blockH);
          ctx.strokeStyle = 'rgba(122, 102, 78, 0.38)';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(px, by);
          ctx.lineTo(px + pw, by);
          ctx.stroke();
          idx++;
        }
        // Subtle inner edge shading
        ctx.fillStyle = 'rgba(90, 72, 54, 0.14)';
        ctx.fillRect(px + pw - 6, py, 6, ph);
      });
      // Beveled capital crown & plinth base
      P.fillStrokeRounded(ctx, px - 5, py - 10, pw + 10, 14, 3.5, '#fbf4e4', INK, 2.1);
      P.fillStrokeRounded(ctx, px - 4, py + ph - 14, pw + 8, 14, 3, '#e8dbc2', INK, 2.0);
    }
    drawStonePier(gx, archCenterY - 8, 30, gh - (archCenterY - gy) + 8);
    drawStonePier(gx + gw - 30, archCenterY - 8, 30, gh - (archCenterY - gy) + 8);

    // 4) Sculpted Hanging Coral-Red Wooden Signboard ("阳光小学") suspended inside upper arch!
    const sbX = gcx - 74, sbY = gy + 38, sbW = 148, sbH = 42;
    // Two little wrought-iron hanging chains from the inner stone arch
    ctx.strokeStyle = '#3c434d';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(sbX + 26, gy + 24); ctx.lineTo(sbX + 26, sbY + 3);
    ctx.moveTo(sbX + sbW - 26, gy + 24); ctx.lineTo(sbX + sbW - 26, sbY + 3);
    ctx.stroke();
    // Carved scalloped wooden plaque
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(sbX + 12, sbY + 2);
      ctx.quadraticCurveTo(gcx, sbY - 6, sbX + sbW - 12, sbY + 2);
      ctx.quadraticCurveTo(sbX + sbW + 3, sbY + sbH / 2, sbX + sbW - 12, sbY + sbH - 2);
      ctx.quadraticCurveTo(gcx, sbY + sbH - 8, sbX + 12, sbY + sbH - 2);
      ctx.quadraticCurveTo(sbX - 3, sbY + sbH / 2, sbX + 12, sbY + 2);
      ctx.closePath();
    }, '#df6c52', INK, 2.4, function () {
      const sg = ctx.createLinearGradient(0, sbY, 0, sbY + sbH);
      sg.addColorStop(0, '#ec7f64');
      sg.addColorStop(0.55, '#dc684e');
      sg.addColorStop(1, '#bd5139');
      ctx.fillStyle = sg;
      ctx.fillRect(sbX - 6, sbY - 8, sbW + 12, sbH + 16);
      // Warm inner highlight groove
      ctx.strokeStyle = 'rgba(255, 240, 215, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sbX + 10, sbY + 5, sbW - 20, sbH - 12);
    });
    // Crisp school name lettering
    ctx.fillStyle = '#fffaf0';
    ctx.font = '800 22px ' + C.FONT_FAMILY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('阳光小学', gcx, sbY + sbH * 0.47);

    // ---------------------------------------------------------------
    // FLAGSTONE SIDEWALK, BEVELED GOLDEN CURB & SUNLIT ASPHALT STREET
    // ---------------------------------------------------------------
    // Low stone border curb along wall base
    P.fillStrokeRounded(ctx, -4, 476, 1024, 10, 3, '#e5d9c3', INK, 1.6);
    P.fillStrokeRounded(ctx, 1236, 476, 50, 10, 3, '#e5d9c3', INK, 1.6);

    // Warm flagstone sidewalk
    const swGrad = ctx.createLinearGradient(0, 484, 0, 566);
    swGrad.addColorStop(0, '#ece2ce');
    swGrad.addColorStop(1, '#ded2ba');
    ctx.fillStyle = swGrad;
    ctx.fillRect(0, 484, WIDTH, 82);
    // Perspective staggered flagstone slabs
    ctx.strokeStyle = 'rgba(110, 94, 74, 0.28)';
    ctx.lineWidth = 1.5;
    [510, 538].forEach(function (ry) {
      ctx.beginPath();
      ctx.moveTo(0, ry);
      ctx.lineTo(WIDTH, ry);
      ctx.stroke();
    });
    for (let sx = -20; sx < WIDTH + 60; sx += 92) {
      ctx.beginPath();
      ctx.moveTo(sx, 484); ctx.lineTo(sx - 6, 510);
      ctx.moveTo(sx + 44, 510); ctx.lineTo(sx + 36, 538);
      ctx.moveTo(sx - 4, 538); ctx.lineTo(sx - 14, 564);
      ctx.stroke();
    }

    // Beveled golden-yellow drop-off curb
    ctx.fillStyle = '#efd070';
    ctx.fillRect(0, 563, WIDTH, 5);
    ctx.fillStyle = '#d8ae48';
    ctx.fillRect(0, 568, WIDTH, 9);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 563); ctx.lineTo(WIDTH, 563);
    ctx.moveTo(0, 577); ctx.lineTo(WIDTH, 577);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(120, 86, 26, 0.35)';
    ctx.lineWidth = 1.3;
    for (let cx = 64; cx < WIDTH; cx += 116) {
      ctx.beginPath();
      ctx.moveTo(cx, 563);
      ctx.lineTo(cx - 2, 577);
      ctx.stroke();
    }

    // Sunlit slate asphalt street with soft gutter shadow & dappled foreground tree shadow
    const roadGrad = ctx.createLinearGradient(0, 577, 0, HEIGHT);
    roadGrad.addColorStop(0, '#78818c');
    roadGrad.addColorStop(0.2, '#6f7883');
    roadGrad.addColorStop(1, '#5e6672');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, 577, WIDTH, HEIGHT - 577);
    // Soft gutter bevel
    ctx.fillStyle = 'rgba(38, 44, 52, 0.24)';
    ctx.fillRect(0, 577, WIDTH, 6);
    // Dashed lane line
    ctx.fillStyle = 'rgba(255, 252, 240, 0.62)';
    for (let lx = 20; lx < WIDTH; lx += 120) {
      P.roundedRect(ctx, lx, 652, 62, 7, 3);
      ctx.fill();
    }
    // Soft dappled tree canopy shadow across lower-left street
    ctx.fillStyle = 'rgba(48, 54, 68, 0.16)';
    ctx.beginPath();
    ctx.ellipse(140, 685, 190, 34, -0.06, 0, Math.PI * 2);
    ctx.ellipse(310, 706, 130, 26, 0.04, 0, Math.PI * 2);
    ctx.fill();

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

    // Distant sunlit meadow hills & soft campus trees
    ctx.fillStyle = tod === 'sunset' ? '#7b9c64' : '#8ec47e';
    ctx.beginPath();
    ctx.moveTo(0, 388);
    ctx.quadraticCurveTo(260, 344, 580, 378);
    ctx.quadraticCurveTo(960, 350, WIDTH, 374);
    ctx.lineTo(WIDTH, 530);
    ctx.lineTo(0, 530);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = tod === 'sunset' ? '#81a46b' : '#86c178';
    ctx.fillRect(0, 405, WIDTH, 130);

    // Left sunlit garden entrance back to Dropoff (matches hitbox {30,225,155,370})
    P.drawCircleCluster(ctx, [[62, 368, 54], [126, 374, 46], [164, 386, 38]], INK, 2.2);
    P.drawCircleCluster(ctx, [[62, 368, 54], [126, 374, 46], [164, 386, 38]], tod === 'sunset' ? '#527e49' : '#52935a', 0);
    P.drawCircleCluster(ctx, [[56, 358, 38], [118, 364, 32]], tod === 'sunset' ? '#72a15b' : '#73b56c', 0);
    // Low red-brick campus wall & stone ashlar pillar framing left exit
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.rect(-4, 402, 166, 98);
    }, '#c7a48a', INK, 2.2, function () {
      const tones = ['#d58465', '#c87355', '#dc9172', '#bf6c50'];
      let rIdx = 0;
      for (let by = 402; by < 500; by += 15) {
        const off = (rIdx % 2) * 16;
        let cIdx = 0;
        for (let bx = -20 + off; bx < 170; bx += 32) {
          ctx.fillStyle = tones[(rIdx * 3 + cIdx * 5) % tones.length];
          ctx.fillRect(bx + 1.2, by + 1.2, 29.6, 12.6);
          cIdx++;
        }
        rIdx++;
      }
    });
    P.fillStrokeRounded(ctx, -4, 392, 170, 12, 3, '#f5ede0', INK, 2);
    // Stacked stone exit pillar
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, 150, 366, 38, 134, 5);
    }, '#f4ead8', INK, 2.2, function () {
      for (let py = 366; py < 500; py += 26) {
        ctx.fillStyle = (py / 26) % 2 === 0 ? '#faf2e2' : '#ece0ca';
        ctx.fillRect(150, py, 38, 26);
        ctx.strokeStyle = 'rgba(122, 102, 78, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(150, py); ctx.lineTo(188, py); ctx.stroke();
      }
    });
    P.fillStrokeRounded(ctx, 145, 358, 48, 12, 3, '#fff8ea', INK, 2.0);

    // C-wing school building neatly framing the C-wing Archway
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, 206, 212, 276, 288, 4);
    }, '#f5e8d2', INK, 2.4, function () {
      const wg = ctx.createLinearGradient(206, 212, 206, 500);
      wg.addColorStop(0, '#fbf1e0');
      wg.addColorStop(0.75, '#f2e2c8');
      wg.addColorStop(1, '#e4d0b2');
      ctx.fillStyle = wg;
      ctx.fillRect(206, 212, 276, 288);
      // Warm stone base plinth along building footing
      ctx.fillStyle = '#ddd0ba';
      ctx.fillRect(206, 474, 276, 26);
      // Eave cast shadow
      ctx.fillStyle = 'rgba(72, 52, 38, 0.14)';
      ctx.fillRect(206, 212, 276, 14);
    });
    // Terracotta-shingle roof over C-wing building
    drawTerracottaRoof(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(186, 216);
      ctx.lineTo(206, 150);
      ctx.lineTo(482, 150);
      ctx.lineTo(502, 216);
      ctx.closePath();
    }, 186, 150, 502, 216, tod);

    // C-wing Stone Archway (flat bottom flush with walkway, matching hitbox {250,230,175,300})
    ctx.save();
    P.archPath(ctx, 250, 232, 175, 268, 86);
    ctx.fillStyle = '#f7efe0';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Inner hallway corridor peek inside arch
    P.archPath(ctx, 266, 250, 143, 250, 71);
    ctx.clip();
    const hallGrad = ctx.createLinearGradient(266, 250, 266, 440);
    hallGrad.addColorStop(0, '#c3d5e5');
    hallGrad.addColorStop(1, '#dce7f0');
    ctx.fillStyle = hallGrad;
    ctx.fillRect(266, 250, 143, 190);
    ctx.fillStyle = '#b9cad7';
    ctx.fillRect(266, 430, 143, 72);
    // Warm inner hallway doorway & hanging ceiling light hint
    P.fillStrokeRounded(ctx, 304, 336, 66, 114, 6, '#8da7bd', INK, 1.8);
    P.fillStrokeRounded(ctx, 316, 350, 42, 42, 16, '#dbeaf5', INK, 1.3);
    ctx.strokeStyle = 'rgba(59, 46, 53, 0.2)';
    ctx.lineWidth = 8;
    P.archPath(ctx, 266, 250, 143, 250, 71);
    ctx.stroke();
    ctx.restore();
    P.archPath(ctx, 266, 250, 143, 250, 71);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // Subtle arch keystone & stone block ticks on arch piers
    P.fillStrokeRounded(ctx, 326, 226, 23, 24, 4, '#fff8ea', INK, 1.7);
    ctx.strokeStyle = 'rgba(122, 102, 78, 0.36)';
    ctx.lineWidth = 1.3;
    for (let sy = 338; sy < 495; sy += 28) {
      ctx.beginPath();
      ctx.moveTo(250, sy); ctx.lineTo(266, sy);
      ctx.moveTo(409, sy); ctx.lineTo(425, sy);
      ctx.stroke();
    }

    // C-wing sign plaque (door matches hitbox {250,232,175,268})
    P.drawLabelBox(ctx, 258, 180, 160, 38, '← C 区走廊', {
      radius: 10, fill: '#5a6e94', stroke: INK, lw: 2.2, textColor: '#fffaf0',
      font: '800 18px ' + C.FONT_FAMILY, textOffsetY: 1
    });

    // Big Storybook Oak Tree right-center behind flowerbed
    P.drawShadowEllipse(ctx, 885, 514, 142, 22, 0.22);
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(824, 504);
      ctx.quadraticCurveTo(846, 466, 850, 388);
      ctx.quadraticCurveTo(852, 305, 832, 248);
      ctx.lineTo(862, 238);
      ctx.lineTo(884, 260);
      ctx.lineTo(914, 236);
      ctx.lineTo(940, 250);
      ctx.quadraticCurveTo(918, 306, 920, 388);
      ctx.quadraticCurveTo(924, 466, 948, 504);
      ctx.closePath();
    }, '#8f6241', INK, 2.6, function () {
      // Shaded right half & sunlit left bark highlight
      ctx.fillStyle = '#734d32';
      ctx.fillRect(892, 230, 62, 280);
      ctx.fillStyle = 'rgba(255, 228, 190, 0.22)';
      ctx.fillRect(838, 250, 20, 250);
      // Curved bark grain lines
      ctx.strokeStyle = 'rgba(59, 46, 53, 0.28)';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(868, 290); ctx.quadraticCurveTo(862, 380, 858, 476);
      ctx.moveTo(896, 282); ctx.quadraticCurveTo(902, 375, 908, 472);
      ctx.moveTo(882, 336); ctx.quadraticCurveTo(880, 405, 884, 465);
      ctx.stroke();
    });

    // Multi-layered oak foliage canopy (zero spiderweb lines!)
    const oakBase = [[804, 224, 82], [964, 226, 78], [885, 162, 99], [885, 246, 62], [752, 268, 56], [1020, 272, 54]];
    P.drawCircleCluster(ctx, oakBase, INK, 3);
    P.drawCircleCluster(ctx, oakBase, tod === 'sunset' ? '#4d7745' : '#468452', 0);
    P.drawCircleCluster(ctx, [[814, 212, 68], [954, 216, 64], [885, 154, 84], [885, 232, 50], [768, 256, 42], [1008, 260, 40]], tod === 'sunset' ? '#6c9c56' : '#5fa366', 0);
    P.drawCircleCluster(ctx, [[852, 130, 46], [926, 162, 40], [794, 192, 36], [972, 200, 30]], tod === 'sunset' ? '#8eb96d' : '#85c678', 0);

    // Paved courtyard warm flagstone walkway
    const walkGrad = ctx.createLinearGradient(0, 500, 0, HEIGHT);
    walkGrad.addColorStop(0, '#e6dac4');
    walkGrad.addColorStop(1, '#d6c8af');
    ctx.fillStyle = walkGrad;
    ctx.fillRect(0, 500, WIDTH, HEIGHT - 500);
    ctx.strokeStyle = 'rgba(110, 94, 74, 0.28)';
    ctx.lineWidth = 1.6;
    [548, 608, 668].forEach(function (wy) {
      ctx.beginPath(); ctx.moveTo(0, wy); ctx.lineTo(WIDTH, wy); ctx.stroke();
    });
    for (let x = -20; x < WIDTH + 80; x += 104) {
      ctx.beginPath();
      ctx.moveTo(x, 500); ctx.lineTo(x - 10, 548);
      ctx.moveTo(x + 48, 548); ctx.lineTo(x + 34, 608);
      ctx.moveTo(x - 6, 608); ctx.lineTo(x - 22, 668);
      ctx.moveTo(x + 44, 668); ctx.lineTo(x + 28, HEIGHT);
      ctx.stroke();
    }

    // Wooden Campus Signpost (matches hitbox {560,315,170,175})
    Props.drawSignpost(ctx, 645, 522);

    // Colorful Storybook Timber Flowerbed (matches hitbox {790,410,190,130})
    P.drawShadowEllipse(ctx, 885, 530, 102, 11, 0.18);
    // Wooden planter rim with individual plank dividers
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, 788, 458, 194, 70, 18);
    }, '#c79668', INK, 2.4, function () {
      const wg = ctx.createLinearGradient(0, 458, 0, 528);
      wg.addColorStop(0, '#d8aa7d');
      wg.addColorStop(0.55, '#c28f61');
      wg.addColorStop(1, '#9e6f46');
      ctx.fillStyle = wg;
      ctx.fillRect(788, 458, 194, 70);
      ctx.strokeStyle = 'rgba(72, 46, 26, 0.34)';
      ctx.lineWidth = 1.4;
      for (let px = 814; px < 970; px += 24) {
        ctx.beginPath(); ctx.moveTo(px, 496); ctx.lineTo(px, 528); ctx.stroke();
      }
    });
    // Rich soil mound & lush foliage base
    P.fillStrokeRounded(ctx, 798, 466, 174, 42, 12, '#6d4c37', INK, 1.5);
    const leafCol = tod === 'sunset' ? '#588a4d' : '#589f5c';
    const fColors = ['#f6c851', '#ea7359', '#fff7dc', '#f59ab6', '#8ecae6'];
    for (let i = 0; i < 7; i++) {
      const fx = 814 + i * 23.5;
      const fy = 450 - (i % 2) * 14 + Math.sin(t * 2.2 + i) * 1.8;
      // Curved stem + pair of storybook leaves
      ctx.strokeStyle = '#4c8e53';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fx, 480);
      ctx.quadraticCurveTo(fx + (i % 2 === 0 ? -4 : 4), (480 + fy) * 0.5, fx, fy + 4);
      ctx.stroke();
      ctx.fillStyle = leafCol;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(fx - 7, 474 - (i % 2) * 5, 7, 3.6, -0.5, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(fx + 7, 472 - (i % 2) * 4, 7, 3.6, 0.5, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Multi-petal storybook bloom
      P.drawFlower(ctx, fx, fy, {
        petals: 5, dist: 6.2, rx: 5.2, ry: 3.8,
        petalColor: fColors[i % fColors.length],
        centerColor: '#d99526', centerR: 3.8,
        stroke: INK, lw: 1.1
      });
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

    // Student lockers right of C5 (beveled steel cabinet with nameplates & louvered vents)
    P.drawShadowEllipse(ctx, 910, 524, 86, 9, 0.16);
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, 830, 314, 160, 208, 6);
    }, '#85a4b4', INK, 2.3, function () {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.fillRect(830, 314, 160, 14);
      ctx.fillStyle = 'rgba(42, 62, 74, 0.22)';
      ctx.fillRect(830, 510, 160, 12);
    });
    for (let i = 0; i < 3; i++) {
      const lx = 839 + i * 48.5;
      P.drawClippedShape(ctx, function () {
        P.roundedRect(ctx, lx, 324, 44, 184, 3);
      }, '#9db8c6', INK, 1.6, function () {
        const lg = ctx.createLinearGradient(lx, 324, lx + 44, 324);
        lg.addColorStop(0, '#acc7d4');
        lg.addColorStop(0.7, '#99b4c2');
        lg.addColorStop(1, '#829eab');
        ctx.fillStyle = lg;
        ctx.fillRect(lx, 324, 44, 184);
      });
      // Louvered top vents
      ctx.strokeStyle = '#4e6775';
      ctx.lineWidth = 1.8;
      for (let v = 0; v < 3; v++) {
        ctx.beginPath();
        ctx.moveTo(lx + 9, 338 + v * 6);
        ctx.lineTo(lx + 35, 338 + v * 6);
        ctx.stroke();
      }
      // Small brass name-card frame
      P.fillStrokeRounded(ctx, lx + 11, 362, 22, 11, 2, '#fbf5e8', '#7a6348', 1.2);
      // Lower vent slits
      ctx.strokeStyle = 'rgba(78, 103, 117, 0.65)';
      ctx.lineWidth = 1.5;
      for (let v = 0; v < 2; v++) {
        ctx.beginPath();
        ctx.moveTo(lx + 11, 486 + v * 6);
        ctx.lineTo(lx + 33, 486 + v * 6);
        ctx.stroke();
      }
      // Recessed chrome handle & tiny keyhole
      P.fillStrokeRounded(ctx, lx + 31, 405, 7, 20, 2.5, '#f4efe6', INK, 1.2);
      ctx.fillStyle = '#536c7a';
      ctx.beginPath();
      ctx.arc(lx + 34.5, 412, 1.4, 0, Math.PI * 2);
      ctx.fill();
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

    // Grounded beveled wooden bookshelf positioned cleanly between Sherry & Joyce
    P.drawShadowEllipse(ctx, 568, 524, 66, 9, 0.17);
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, 514, 314, 108, 206, 6);
    }, '#b8855b', INK, 2.3, function () {
      ctx.fillStyle = 'rgba(59, 46, 53, 0.15)';
      ctx.fillRect(514, 506, 108, 14);
    });
    // Overhanging oak cornice cap
    P.fillStrokeRounded(ctx, 510, 309, 116, 10, 3.5, '#c9976c', INK, 2.0);
    const bkCols = ['#e06d53', '#f2b84b', '#5fb3a9', '#9e8ac7', '#5d86ad'];
    for (let r = 0; r < 3; r++) {
      const sy = 326 + r * 60;
      P.fillStrokeRounded(ctx, 522, sy, 92, 50, 4, '#7d5336', INK, 1.4);
      ctx.fillStyle = 'rgba(32, 18, 10, 0.25)';
      ctx.fillRect(522, sy, 92, 9);
      for (let b = 0; b < 5; b++) {
        const bh = 33 + ((r + b) % 3) * 5;
        const bx = 527 + b * 16.5;
        const by = sy + 49 - bh;
        P.fillStrokeRounded(ctx, bx, by, 13, bh, 2, bkCols[(b + r) % bkCols.length], INK, 1.3);
        ctx.fillStyle = 'rgba(255, 250, 232, 0.45)';
        ctx.fillRect(bx + 2, by + 6, 9, 2.2);
      }
    }

    // Woven Play Mat & carved wooden letter/star toy blocks around Sherry (x=415)
    P.fillStrokeRounded(ctx, 290, 535, 224, 64, 18, '#a6d6cf', '#3d8c84', 2.4);
    ctx.strokeStyle = 'rgba(255, 255, 245, 0.55)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([6, 5]);
    P.roundedRect(ctx, 298, 542, 208, 50, 14);
    ctx.stroke();
    ctx.setLineDash([]);
    function drawToyBlock(bx, by, size, col, ch) {
      P.fillStrokeRounded(ctx, bx, by, size, size, 4, col, INK, 1.8);
      P.fillStrokeRounded(ctx, bx + 3.5, by + 3.5, size - 7, size - 7, 2.5, 'rgba(255, 249, 236, 0.34)', null);
      ctx.fillStyle = '#fffaf0';
      ctx.font = '800 ' + Math.round(size * 0.52) + 'px ' + C.FONT_FAMILY;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ch, bx + size / 2, by + size / 2 + 1);
    }
    drawToyBlock(464, 522, 27, '#e06d53', 'A');
    drawToyBlock(494, 529, 23, '#5d86ad', 'B');
    drawToyBlock(475, 498, 25, '#f2b84b', '★');

    // Cozy braided lavender reading rug under Joyce (x=705)
    ctx.save();
    ctx.fillStyle = '#dfd1f0';
    ctx.strokeStyle = '#8b74b8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(705, 586, 88, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#b9a6dc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(705, 586, 70, 17, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#f5effc';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(705, 586, 48, 11, 0, 0, Math.PI * 2);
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
    ctx.fillStyle = 'rgba(59, 46, 53, 0.13)';
    P.roundedRect(ctx, 491, 138, 180, 152, 8);
    ctx.fill();
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, 488, 134, 180, 152, 8);
    }, '#c08e60', INK, 2.4, function () {
      const fg = ctx.createLinearGradient(488, 134, 488, 286);
      fg.addColorStop(0, '#d2a173');
      fg.addColorStop(1, '#9f6e45');
      ctx.fillStyle = fg;
      ctx.fillRect(488, 134, 180, 152);
    });
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, 498, 144, 160, 132, 4);
    }, '#b88b5e', INK, 1.4, function () {
      ctx.fillStyle = 'rgba(110, 68, 36, 0.22)';
      for (let i = 0; i < 22; i++) {
        ctx.fillRect(504 + ((i * 29) % 146), 150 + ((i * 19) % 118), 2.5, 2.5);
      }
      ctx.fillStyle = 'rgba(64, 42, 24, 0.26)';
      ctx.fillRect(498, 144, 160, 22);
    });
    ctx.fillStyle = '#fff9ec';
    ctx.font = '800 13px ' + C.FONT_FAMILY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('作品展示墙', 578, 156);
    if (plot.wallHasArtwork) {
      if (plot.stage === 'pack_up') {
        P.drawSparkles(ctx, 578, 218, 52, t);
      }
      Props.drawSunflowerPainting(ctx, 578, 222, 0.96);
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

    // Wall-mounted floating oak art supply shelf (NO legs overlapping Lydia's desk!)
    ctx.fillStyle = 'rgba(59, 46, 53, 0.14)';
    P.roundedRect(ctx, 484, 412, 224, 15, 5);
    ctx.fill();
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, 482, 408, 226, 16, 5);
    }, '#c99668', INK, 2.2, function () {
      ctx.fillStyle = '#ddb082';
      ctx.fillRect(482, 408, 226, 6);
      ctx.fillStyle = '#a6754c';
      ctx.fillRect(482, 419, 226, 5);
    });
    // Sculpted curved wooden corbel brackets
    [504, 672].forEach(function (bx) {
      ctx.fillStyle = '#9a6e4a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(bx, 424);
      ctx.lineTo(bx + 16, 424);
      ctx.quadraticCurveTo(bx + 12, 436, bx, 444);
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
    P.drawShadowEllipse(ctx, 602, 576, 86, 11, 0.18);
    // Wooden chair tucked neatly behind desk (spindle posts + curved backrest + seat)
    P.fillStrokeRounded(ctx, 577, 456, 8, 114, 3, '#a9774d', INK, 1.8);
    P.fillStrokeRounded(ctx, 621, 456, 8, 114, 3, '#a9774d', INK, 1.8);
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, 574, 456, 58, 22, 7);
    }, '#e8b974', INK, 1.9, function () {
      ctx.fillStyle = 'rgba(255, 248, 224, 0.35)';
      ctx.fillRect(574, 456, 58, 7);
    });
    P.fillStrokeRounded(ctx, 573, 524, 60, 10, 4, '#d9ad82', INK, 1.8);
    if (plot.stage === 'art_class' && plot.holding.paper && plot.holding.crayons && !plot.holding.artwork) {
      P.drawSparkles(ctx, 602, 495, 58, t);
    }
    // Tapered desk legs & recessed apron rail
    P.fillStrokeRounded(ctx, 540, 508, 124, 12, 3, '#b8865c', INK, 1.7);
    [540, 652].forEach(function (lx, idx) {
      const tilt = idx === 0 ? -3 : 3;
      ctx.fillStyle = '#a9774d';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(lx, 508);
      ctx.lineTo(lx + 12, 508);
      ctx.lineTo(lx + 10 + tilt, 572);
      ctx.lineTo(lx + 2 + tilt, 572);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    // Beveled oak desktop
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, 524, 491, 156, 19, 6);
    }, '#dbb084', INK, 2.2, function () {
      ctx.fillStyle = '#ecd0a9';
      ctx.fillRect(524, 491, 156, 7);
      ctx.fillStyle = '#b9885b';
      ctx.fillRect(524, 504, 156, 6);
    });

    // Lunch Table with cheerful scalloped gingham tablecloth drape (hitbox {720,430,175,140})
    P.drawShadowEllipse(ctx, 808, 578, 96, 12, 0.18);
    if (plot.stage === 'lunch_time' && plot.holding.lunch) {
      P.drawSparkles(ctx, 808, 468, 62, t);
    }
    // Tapered warm wooden table legs
    [738, 865].forEach(function (lx, idx) {
      const tilt = idx === 0 ? -3 : 3;
      ctx.fillStyle = '#a9774d';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(lx, 506);
      ctx.lineTo(lx + 13, 506);
      ctx.lineTo(lx + 11 + tilt, 574);
      ctx.lineTo(lx + 2 + tilt, 574);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    // Draped scalloped gingham tablecloth
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(726, 480);
      ctx.lineTo(890, 480);
      ctx.quadraticCurveTo(896, 480, 896, 487);
      ctx.lineTo(896, 512);
      for (let sx = 896; sx > 720; sx -= 22) {
        ctx.quadraticCurveTo(sx - 11, 521, sx - 22, 512);
      }
      ctx.lineTo(720, 487);
      ctx.quadraticCurveTo(720, 480, 726, 480);
      ctx.closePath();
    }, '#fff8ee', INK, 2.2, function () {
      ctx.fillStyle = '#f2b8a2';
      for (let cx = 720; cx < 900; cx += 22) {
        ctx.fillRect(cx, 480, 11, 12);
        ctx.fillRect(cx + 11, 492, 11, 12);
        ctx.fillRect(cx, 504, 11, 14);
      }
      // Subtle top tabletop fold shadow
      ctx.fillStyle = 'rgba(130, 80, 62, 0.14)';
      ctx.fillRect(720, 492, 176, 4);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.fillRect(720, 480, 176, 6);
    });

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
      P.drawLabelBox(ctx, 1110, 424, 100, 30, '午饭后开放', {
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

    // Soft distant meadow hills & storybook oak treeline
    ctx.fillStyle = tod === 'sunset' ? '#7b9c64' : '#8ec47e';
    ctx.beginPath();
    ctx.moveTo(0, 412);
    ctx.quadraticCurveTo(320, 366, 660, 404);
    ctx.quadraticCurveTo(1000, 370, WIDTH, 398);
    ctx.lineTo(WIDTH, 460);
    ctx.lineTo(0, 460);
    ctx.closePath();
    ctx.fill();
    [250, 470, 740, 1020, 1210].forEach(function (tx, i) {
      drawStorybookOakTree(ctx, tx, 452, 0.48 + (i % 2) * 0.08, tod);
    });

    // Playground grass lawn with soft tonal gradient
    const lawnGrad = ctx.createLinearGradient(0, 444, 0, 536);
    lawnGrad.addColorStop(0, tod === 'sunset' ? '#86aa6e' : '#8fcb7e');
    lawnGrad.addColorStop(1, tod === 'sunset' ? '#759960' : '#7cb871');
    ctx.fillStyle = lawnGrad;
    ctx.fillRect(0, 445, WIDTH, 92);

    // Charming white low picket fence along back lawn edge with pointed picket tips
    P.fillStrokeRounded(ctx, 160, 434, WIDTH - 160, 6, 2, '#f7f0e2', 'rgba(59, 46, 53, 0.36)', 1.2);
    P.fillStrokeRounded(ctx, 160, 452, WIDTH - 160, 6, 2, '#f7f0e2', 'rgba(59, 46, 53, 0.36)', 1.2);
    for (let px = 175; px < WIDTH; px += 32) {
      ctx.fillStyle = '#fffdf7';
      ctx.strokeStyle = 'rgba(59, 46, 53, 0.42)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(px, 464);
      ctx.lineTo(px, 427);
      ctx.lineTo(px + 6.5, 420);
      ctx.lineTo(px + 13, 427);
      ctx.lineTo(px + 13, 464);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Warm sunlit playground sandy-paved path with timber/stone border edging
    const sandGrad = ctx.createLinearGradient(0, 535, 0, HEIGHT);
    sandGrad.addColorStop(0, tod === 'sunset' ? '#dfbf9d' : '#ecd9b9');
    sandGrad.addColorStop(1, tod === 'sunset' ? '#cda885' : '#dec59f');
    ctx.fillStyle = sandGrad;
    ctx.fillRect(0, 535, WIDTH, HEIGHT - 535);
    ctx.fillStyle = '#d9ccb6';
    ctx.fillRect(0, 532, WIDTH, 7);
    ctx.strokeStyle = 'rgba(110, 92, 72, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 532); ctx.lineTo(WIDTH, 532);
    ctx.moveTo(0, 539); ctx.lineTo(WIDTH, 539);
    ctx.stroke();

    // School wall edge with cream stucco, stone plinth, terracotta eave & return door to D8 left (hitbox {30,220,135,375})
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, -6, 170, 180, 366, 4);
    }, '#f5e8d2', INK, 2.4, function () {
      const wg = ctx.createLinearGradient(0, 170, 0, 536);
      wg.addColorStop(0, '#fbf1e0');
      wg.addColorStop(0.75, '#f2e2c8');
      wg.addColorStop(1, '#e5d1b2');
      ctx.fillStyle = wg;
      ctx.fillRect(-6, 170, 180, 366);
      ctx.fillStyle = '#ddd0ba';
      ctx.fillRect(-6, 510, 180, 26);
      ctx.fillStyle = 'rgba(72, 52, 38, 0.14)';
      ctx.fillRect(-6, 170, 180, 14);
    });
    drawTerracottaRoof(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-10, 128);
      ctx.lineTo(174, 128);
      ctx.lineTo(192, 174);
      ctx.lineTo(-10, 174);
      ctx.closePath();
    }, -10, 128, 192, 174, tod);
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
          sad: !plot.helpedFriend,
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
