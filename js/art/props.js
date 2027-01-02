(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Art = window.LydiaGame.Art || {};

  const BACKPACK_COLORS = {
    handle: '#c9543c',
    body: '#e06d53',
    flap: '#d15a40',
    navy: '#384c6b',
    pocket: '#3f516d',
    cream: '#fbf5e8',
    gold: '#f2b84b'
  };

  // Unified storybook door frame with molded top cornice pediment, fluted side trim & base plinths!
  function drawDoorFrame(ctx, cfg) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const fx = cfg.frameX;
    const fy = cfg.frameY;
    const fw = cfg.frameW;
    const fh = cfg.frameH;
    const fill = cfg.frameFill || '#fff7ec';

    // Main outer casing
    P.fillStrokeRounded(ctx, fx, fy, fw, fh, 5, fill, INK, 2.3);
    // Subtle inner casing fluting lines along vertical trim
    ctx.strokeStyle = 'rgba(130, 112, 92, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(fx + 5, fy + 10); ctx.lineTo(fx + 5, fy + fh - 16);
    ctx.moveTo(fx + fw - 5, fy + 10); ctx.lineTo(fx + fw - 5, fy + fh - 16);
    ctx.stroke();
    // Base plinth blocks anchoring frame to floor
    P.fillStrokeRounded(ctx, fx - 2, fy + fh - 18, 15, 18, 2, '#f2e8d8', INK, 1.6);
    P.fillStrokeRounded(ctx, fx + fw - 13, fy + fh - 18, 15, 18, 2, '#f2e8d8', INK, 1.6);
    // Stepped molded top cornice pediment header!
    P.fillStrokeRounded(ctx, fx - 5, fy - 4, fw + 10, 9, 3, '#f2e8d8', INK, 1.9);
    P.fillStrokeRounded(ctx, fx - 9, fy - 11, fw + 18, 9, 3, '#fffaf0', INK, 2.0);
  }

  // Unified storybook painted wooden door slab (shared by ALL interior, classroom & swinging doors!)
  function drawDoorSlab(ctx, cfg) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const sx = cfg.slabX;
    const sy = cfg.slabY;
    const sw = cfg.slabW;
    const sh = cfg.slabH;
    const knobLeft = cfg.knobSide === 'left';

    // Main painted wood slab with subtle top-left light sheen & bottom-right bevel shade
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, 4);
    }, cfg.color, INK, cfg.slabLw || 2.2, function () {
      ctx.fillStyle = 'rgba(255, 252, 245, 0.16)';
      ctx.fillRect(sx, sy, 10, sh);
      ctx.fillRect(sx, sy, sw, 8);
      ctx.fillStyle = 'rgba(42, 28, 24, 0.14)';
      ctx.fillRect(sx + sw - 9, sy, 11, sh);
      ctx.fillRect(sx, sy + sh - 10, sw, 12);
      // Subtle vertical wood grain lines
      ctx.strokeStyle = 'rgba(42, 28, 24, 0.08)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(sx + sw * 0.28, sy + 14); ctx.lineTo(sx + sw * 0.28, sy + sh - 14);
      ctx.moveTo(sx + sw * 0.72, sy + 14); ctx.lineTo(sx + sw * 0.72, sy + sh - 14);
      ctx.stroke();
    });

    // Arched-top storybook frosted glass window with wood surround & warm diagonal sunlight glare!
    const wx = cfg.winX;
    const wy = cfg.winY;
    const ww = cfg.winW;
    const wh = cfg.winH;
    const archR = Math.min(ww * 0.48, wh * 0.48);
    // Outer wooden molding around arched window
    ctx.fillStyle = 'rgba(42, 28, 24, 0.16)';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    P.archPath(ctx, wx - 4, wy - 4, ww + 8, wh + 8, archR + 4);
    ctx.fill();
    ctx.stroke();

    // Clipped glass pane with diagonal warm reflection bands & optional school icon
    P.drawClippedShape(ctx, function () {
      P.archPath(ctx, wx, wy, ww, wh, archR);
    }, cfg.winFill || '#dceef6', INK, 1.9, function () {
      const gGrad = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
      gGrad.addColorStop(0, '#eef7fb');
      gGrad.addColorStop(1, '#c8e0ec');
      ctx.fillStyle = gGrad;
      ctx.fillRect(wx, wy, ww, wh);
      // Warm diagonal frosted glass sheen bands
      ctx.fillStyle = 'rgba(255, 253, 240, 0.52)';
      ctx.beginPath();
      ctx.moveTo(wx - 8, wy + wh * 0.62);
      ctx.lineTo(wx + ww * 0.64, wy - 6);
      ctx.lineTo(wx + ww * 0.96, wy - 6);
      ctx.lineTo(wx + ww * 0.24, wy + wh + 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 253, 240, 0.32)';
      ctx.beginPath();
      ctx.moveTo(wx + ww * 0.38, wy + wh + 6);
      ctx.lineTo(wx + ww + 8, wy + wh * 0.18);
      ctx.lineTo(wx + ww + 8, wy + wh * 0.42);
      ctx.lineTo(wx + ww * 0.62, wy + wh + 6);
      ctx.closePath();
      ctx.fill();
      if (cfg.onWindow) cfg.onWindow();
    });

    // Beveled recessed lower wooden wainscot panel
    const px = cfg.panelX;
    const py = cfg.panelY;
    const pw = cfg.panelW;
    const ph = cfg.panelH;
    if (ph > 16) {
      P.fillStrokeRounded(ctx, px, py, pw, ph, 4, 'rgba(42, 28, 24, 0.10)', 'rgba(42, 28, 24, 0.34)', 1.7);
      P.fillStrokeRounded(ctx, px + 6, py + 6, pw - 12, ph - 12, 2.5, 'rgba(255, 250, 240, 0.12)', 'rgba(255, 252, 244, 0.26)', 1.2);
    }

    // Two neat brass barrel hinges along hinge side
    const hingeX = knobLeft ? sx + sw - 5.5 : sx + 1.5;
    [sy + 48, sy + sh - 56].forEach(function (hy) {
      P.fillStrokeRounded(ctx, hingeX, hy, 4.2, 20, 1.8, '#e8bc58', INK, 1.25);
    });

    // Golden brass doorknob mounted on oval brass escutcheon backplate with tiny keyhole!
    const kx = knobLeft ? sx + 16 : sx + sw - 16;
    const ky = cfg.knobY;
    P.fillStrokeRounded(ctx, kx - 5.5, ky - 11, 11, 29, 5.5, '#e8bc58', INK, 1.5);
    // Tiny dark keyhole below knob
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(kx, ky + 9.5, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(kx - 0.9, ky + 10.5, 1.8, 3.6);
    // Round glossy brass doorknob
    ctx.fillStyle = '#f6cf66';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(kx, ky, 6.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 253, 236, 0.68)';
    ctx.beginPath(); ctx.arc(kx - 2.0, ky - 2.0, 2.2, 0, Math.PI * 2); ctx.fill();
  }

  function drawDoorShell(ctx, cfg) {
    drawDoorFrame(ctx, cfg);
    drawDoorSlab(ctx, cfg);
  }

  function drawBackpack(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const BC = BACKPACK_COLORS;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Subtle shoulder strap arches peeking behind top corners (matching concept art!)
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-26, -34); ctx.quadraticCurveTo(-36, -50, -18, -42);
      ctx.moveTo(26, -34); ctx.quadraticCurveTo(36, -50, 18, -42);
    }, '#e7876f', 5.0, INK, 8.6, 'round');

    // Top padded carry handle
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-13, -40);
      ctx.bezierCurveTo(-13, -62, 13, -62, 13, -40);
    }, '#f2c17d', 4.0, INK, 7.6, 'round');

    // Navy side pockets with snapped flaps
    [[-45, 0], [29, 0]].forEach(function (sp) {
      P.fillStrokeRounded(ctx, sp[0], sp[1], 16, 35, 7, BC.pocket, INK, 2.2);
      P.fillStrokeRounded(ctx, sp[0] - 1, sp[1] - 2, 18, 12, 5, '#4d6485', INK, 1.8);
      ctx.fillStyle = BC.gold;
      ctx.beginPath(); ctx.arc(sp[0] + 8, sp[1] + 5, 2.1, 0, Math.PI * 2); ctx.fill();
    });

    // Organic softly tapered coral-red backpack body (narrower crown, fuller base!)
    const traceBody = function () {
      ctx.beginPath();
      ctx.moveTo(-26, -42);
      ctx.quadraticCurveTo(0, -47, 26, -42);
      ctx.bezierCurveTo(37, -38, 40, -12, 39, 26);
      ctx.quadraticCurveTo(38, 44, 18, 44);
      ctx.lineTo(-18, 44);
      ctx.quadraticCurveTo(-38, 44, -39, 26);
      ctx.bezierCurveTo(-40, -12, -37, -38, -26, -42);
      ctx.closePath();
    };
    P.drawClippedShape(ctx, traceBody, BC.body, INK, 2.6, function () {
      // Soft side cel-shading & navy reinforced bottom base
      ctx.fillStyle = '#cf5c43';
      ctx.fillRect(20, -48, 24, 96);
      ctx.fillStyle = BC.navy;
      ctx.fillRect(-42, 26, 84, 24);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-42, 26); ctx.lineTo(42, 26); ctx.stroke();

      // Sculpted rounded top flap with stitched seam & soft shadow under flap
      ctx.fillStyle = 'rgba(62, 28, 22, 0.18)';
      ctx.beginPath();
      ctx.moveTo(-40, -44); ctx.lineTo(40, -44); ctx.lineTo(38, -4);
      ctx.quadraticCurveTo(0, 10, -38, -4); ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#eb7d63';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(-40, -46);
      ctx.lineTo(40, -46);
      ctx.lineTo(36, -10);
      ctx.quadraticCurveTo(0, 3, -36, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Top flap gloss & dashed stitch trim
      ctx.fillStyle = 'rgba(255, 242, 234, 0.28)';
      ctx.beginPath(); ctx.ellipse(-6, -34, 22, 5.5, -0.05, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(130, 52, 36, 0.35)';
      ctx.lineWidth = 1.1;
      ctx.setLineDash([3, 2.5]);
      ctx.beginPath(); ctx.moveTo(-32, -13); ctx.quadraticCurveTo(0, -2, 32, -13); ctx.stroke();
      ctx.setLineDash([]);
    });

    // Cream front zippered pocket with zipper line, pull tab & golden 5-point star patch!
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.roundRect(-24, 5, 48, 32, 9);
    }, BC.cream, INK, 2.1, function () {
      ctx.fillStyle = '#eadec9';
      ctx.fillRect(-25, 29, 50, 10);
      // Zipper track across upper pocket
      ctx.strokeStyle = '#b59d7e';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([2.2, 2]);
      ctx.beginPath(); ctx.moveTo(-22, 13); ctx.lineTo(22, 13); ctx.stroke();
      ctx.setLineDash([]);
    });
    // Tiny brass zipper pull tab
    P.fillStrokeRounded(ctx, -18, 13, 5, 8, 2, BC.gold, INK, 1.3);

    // Cute outlined golden 5-point star patch
    ctx.save();
    ctx.translate(9, 25);
    ctx.fillStyle = '#f8d262';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? 8.8 : 4.2;
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Two tan leather flap straps with golden brass roller buckles!
    [-16, 16].forEach(function (bx) {
      P.fillStrokeRounded(ctx, bx - 4.5, -23, 9, 26, 3.5, '#eab97a', INK, 1.65);
      P.fillStrokeRounded(ctx, bx - 5.5, -13, 11, 8.5, 2.5, BC.gold, INK, 1.5);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(bx, -13); ctx.lineTo(bx, -4.5); ctx.stroke();
    });
    ctx.restore();
  }

  function drawBackpackSide(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const BC = BACKPACK_COLORS;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Top carry handle loop (resting toward the padded back side +x)
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(1, -41);
      ctx.quadraticCurveTo(9, -60, 16, -40);
    }, '#f2c17d', 3.4, INK, 6.4, 'round');

    // Protruding outer cream zippered pocket on -x outer face
    P.fillStrokeRounded(ctx, -34, 4, 20, 30, 8, BC.cream, INK, 2.4);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#c5b49a';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([2.2, 2]);
    ctx.beginPath(); ctx.moveTo(-28, 7); ctx.lineTo(-28, 31); ctx.stroke();
    ctx.setLineDash([]);
    P.fillStrokeRounded(ctx, -32, 13, 6, 8, 2.5, BC.gold, INK, 1.5);

    // Slimmer side-profile main body (+x flat padded back against Lydia, -x outer curve)
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-6, -43);
      ctx.lineTo(10, -43);
      ctx.quadraticCurveTo(22, -43, 22, -29);
      ctx.lineTo(22, 29);
      ctx.quadraticCurveTo(22, 43, 10, 43);
      ctx.lineTo(-8, 43);
      ctx.quadraticCurveTo(-24, 43, -24, 25);
      ctx.lineTo(-24, -22);
      ctx.quadraticCurveTo(-24, -43, -6, -43);
      ctx.closePath();
    }, BC.body, INK, 2.6, function () {
      ctx.fillStyle = BC.navy;
      ctx.fillRect(-26, 23, 52, 24);
      ctx.fillRect(13, -44, 14, 90);
      ctx.fillStyle = '#eb7d63';
      ctx.beginPath();
      ctx.moveTo(-26, -46);
      ctx.lineTo(14, -46);
      ctx.quadraticCurveTo(10, -24, 4, -12);
      ctx.quadraticCurveTo(-10, -4, -26, -9);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 242, 234, 0.24)';
      ctx.fillRect(-20, -37, 28, 8);
    });

    // Outer leather strap + brass buckle clasp
    P.fillStrokeRounded(ctx, -25.5, -22, 8.5, 22, 3.5, '#eab97a', INK, 1.6);
    P.fillStrokeRounded(ctx, -26.5, -15, 10.5, 8, 2.5, BC.gold, INK, 1.5);

    // Camera-facing navy side pocket with snap flap
    P.fillStrokeRounded(ctx, -13, 2, 22, 32, 7, BC.pocket, INK, 2.1);
    P.fillStrokeRounded(ctx, -14, 0, 24, 10, 4.5, '#4d6485', INK, 1.6);
    ctx.fillStyle = BC.gold;
    ctx.beginPath(); ctx.arc(-2, 6, 2.1, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  function drawLunchBox(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Sculpted arched mint carry handle with small rivet mounts
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-16, -24);
      ctx.bezierCurveTo(-15, -45, 15, -45, 16, -24);
    }, '#8ec4ab', 4.4, INK, 8.2, 'round');
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -37);
    ctx.quadraticCurveTo(0, -42, 10, -37);
    ctx.stroke();

    // Rounded dome-top retro mint-green lunchbox body
    const traceBox = function () {
      ctx.beginPath();
      ctx.moveTo(-36, -6);
      ctx.bezierCurveTo(-36, -24, -22, -29, 0, -29);
      ctx.bezierCurveTo(22, -29, 36, -24, 36, -6);
      ctx.lineTo(36, 20);
      ctx.quadraticCurveTo(36, 32, 24, 32);
      ctx.lineTo(-24, 32);
      ctx.quadraticCurveTo(-36, 32, -36, 20);
      ctx.closePath();
    };

    P.drawClippedShape(ctx, traceBox, '#a6d5be', INK, 2.5, function () {
      // Soft side & bottom depth cel-shading
      ctx.fillStyle = '#87baa2';
      ctx.fillRect(16, -30, 24, 66);
      ctx.fillRect(-38, 22, 76, 14);
      // Warm morning specular highlight along top-left dome
      ctx.fillStyle = 'rgba(240, 255, 248, 0.48)';
      ctx.beginPath();
      ctx.ellipse(-10, -19, 18, 6.5, -0.1, 0, Math.PI * 2);
      ctx.fill();
      // Cream striped belly band wrapping around lunchbox waist
      ctx.fillStyle = '#fbf4e4';
      ctx.fillRect(-38, -2, 76, 12);
      ctx.fillStyle = '#ebdcb8';
      for (let sx = -34; sx <= 34; sx += 8) {
        ctx.fillRect(sx, -2, 3.2, 12);
      }
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-38, -2); ctx.lineTo(38, -2);
      ctx.moveTo(-38, 10); ctx.lineTo(38, 10);
      ctx.stroke();
    });

    // Cute outlined coral heart emblem centered above clasp
    ctx.save();
    ctx.translate(0, -13.5);
    ctx.fillStyle = '#e7775e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 5.5);
    ctx.bezierCurveTo(-10, -0.5, -9.5, -8.2, -4.0, -7.8);
    ctx.bezierCurveTo(-1.3, -7.5, 0, -5.0, 0, -4.0);
    ctx.bezierCurveTo(0, -5.0, 1.3, -7.5, 4.0, -7.8);
    ctx.bezierCurveTo(9.5, -8.2, 10, -0.5, 0, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Detailed golden brass front latch clasp
    P.fillStrokeRounded(ctx, -8.5, -4.5, 17, 19, 5.5, '#f2c361', INK, 1.9);
    P.fillStrokeRounded(ctx, -4.5, -0.5, 9, 10.5, 3, '#fae09c', INK, 1.3);
    ctx.fillStyle = '#8b6830';
    ctx.beginPath();
    ctx.arc(0, 4.5, 2.0, 0, Math.PI * 2);
    ctx.fill();

    // Charming butter-yellow ribbon bow tied on right side of handle!
    ctx.save();
    ctx.translate(18, -26);
    ctx.fillStyle = '#f6cc63';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    // Fluttering ribbon tails
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(-5, 17);
    ctx.lineTo(0, 13.5);
    ctx.lineTo(4, 17);
    ctx.lineTo(3, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Bow loop
    ctx.beginPath();
    ctx.ellipse(6.5, -3.5, 7.5, 3.6, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(1.5, -0.5, 3.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawSunflowerPainting(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Warm mitered oak wood picture frame with beveled border & soft shadow
    ctx.fillStyle = 'rgba(59, 46, 53, 0.16)';
    ctx.fillRect(-35, -40, 74, 86);
    P.fillStrokeRounded(ctx, -38, -44, 76, 88, 4, '#c28d5b', INK, 2.2);
    // Mitered corner join lines
    ctx.strokeStyle = 'rgba(92, 58, 32, 0.45)';
    ctx.lineWidth = 1.2;
    [[-38, -44, -31, -37], [38, -44, 31, -37], [-38, 44, -31, 37], [38, 44, 31, 37]].forEach(function (m) {
      ctx.beginPath(); ctx.moveTo(m[0], m[1]); ctx.lineTo(m[2], m[3]); ctx.stroke();
    });
    // Cream gallery mat & pastel sky-blue watercolor painting canvas
    P.fillStrokeRounded(ctx, -31, -37, 62, 74, 2, '#fbf4e6', INK, 1.4);
    ctx.fillStyle = '#d4ecf7';
    ctx.fillRect(-26, -32, 52, 64);
    ctx.fillStyle = 'rgba(255, 253, 245, 0.45)';
    ctx.beginPath(); ctx.ellipse(-6, -16, 18, 12, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(130, 114, 96, 0.45)';
    ctx.lineWidth = 1.0;
    ctx.strokeRect(-26, -32, 52, 64);

    // Leafy green stem & veined leaves
    ctx.strokeStyle = '#4e8c4c';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 31); ctx.quadraticCurveTo(1, 14, 0, -5); ctx.stroke();
    [[-11, 17, -0.58], [11, 12, 0.56]].forEach(function (lf) {
      ctx.save();
      ctx.translate(lf[0], lf[1]);
      ctx.rotate(lf[2]);
      ctx.fillStyle = '#79b86c';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.ellipse(0, 0, 9.5, 5.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(42, 74, 38, 0.4)';
      ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.stroke();
      ctx.restore();
    });

    // Double-layered golden-orange & sunny-yellow sunflower petals!
    P.drawFlower(ctx, 0, -7, { petals: 12, dist: 14.5, rx: 4.5, ry: 8.5, angleOffset: 0.26, petalColor: '#e8a638', centerColor: '#7a4d2c', centerR: 10.5 });
    P.drawFlower(ctx, 0, -7, { petals: 12, dist: 13.5, rx: 4.8, ry: 8.2, angleOffset: 0, petalColor: '#fae06b', centerColor: '#8c5a36', centerR: 10.2 });
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, -7, 10.2, 0, Math.PI * 2); ctx.stroke();
    // Cute smiling sunflower face + rosy cheeks
    ctx.fillStyle = 'rgba(240, 146, 138, 0.45)';
    ctx.beginPath(); ctx.ellipse(-5.5, -5.5, 2.2, 1.3, 0, 0, Math.PI * 2); ctx.ellipse(5.5, -5.5, 2.2, 1.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-3.5, -8.5, 1.5, 0, Math.PI * 2); ctx.arc(3.5, -8.5, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(0, -6.5, 3.0, 0.2, Math.PI - 0.2); ctx.stroke();

    // Adorable tiny striped honeybee buzzing in top-right corner (matching concept art!)
    ctx.save();
    ctx.translate(16.5, -23.5);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.ellipse(-1, -3.5, 2.6, 1.7, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f6cf54';
    ctx.beginPath(); ctx.ellipse(0, 0, 4.2, 2.8, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-1, -2.5); ctx.lineTo(-1, 2.5); ctx.moveTo(1.5, -2.3); ctx.lineTo(1.5, 2.3); ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawBall(ctx, cx, cy, r) {
    const INK = window.LydiaGame.Constants.INK;
    ctx.save();
    ctx.translate(cx, cy);

    // Offset pole for 3D spherical beach/playground ball panels (matching concept art!)
    const px = r * 0.28;
    const py = -r * 0.34;

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = '#f8d56e'; // Sunny butter-yellow base
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();

    // Panel 1: Coral red (upper-left curving to bottom-left)
    ctx.fillStyle = '#e6725a';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(-r * 0.52, -r * 0.54, -r * 0.92, -r * 0.44);
    ctx.lineTo(-r * 1.15, r * 0.58);
    ctx.quadraticCurveTo(-r * 0.42, -r * 0.12, px, py);
    ctx.closePath();
    ctx.fill();

    // Panel 2: Soft mint-teal (upper crown)
    ctx.fillStyle = '#8cc9a8';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(-r * 0.25, -r * 0.85, -r * 0.65, -r * 1.05);
    ctx.lineTo(r * 0.85, -r * 1.05);
    ctx.quadraticCurveTo(r * 0.58, -r * 0.58, px, py);
    ctx.closePath();
    ctx.fill();

    // Panel 3: Sky blue (lower-right curving cleanly down)
    ctx.fillStyle = '#6da8cc';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(r * 0.66, r * 0.18, r * 0.58, r * 1.05);
    ctx.lineTo(-r * 0.55, r * 1.05);
    ctx.quadraticCurveTo(r * 0.16, r * 0.42, px, py);
    ctx.closePath();
    ctx.fill();

    // Panel 4: Coral-rose edge peek on far right
    ctx.fillStyle = '#e6725a';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(r * 0.82, -r * 0.24, r * 1.08, -r * 0.18);
    ctx.lineTo(r * 1.08, r * 0.78);
    ctx.quadraticCurveTo(r * 0.74, r * 0.28, px, py);
    ctx.closePath();
    ctx.fill();

    // Crisp spherical seam lines radiating from pole
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.2, r * 0.08);
    ctx.beginPath();
    ctx.moveTo(px, py); ctx.quadraticCurveTo(-r * 0.42, -r * 0.12, -r * 0.86, r * 0.54);
    ctx.moveTo(px, py); ctx.quadraticCurveTo(-r * 0.28, -r * 0.72, -r * 0.58, -r * 0.92);
    ctx.moveTo(px, py); ctx.quadraticCurveTo(r * 0.16, r * 0.42, -r * 0.34, r * 0.96);
    ctx.moveTo(px, py); ctx.quadraticCurveTo(r * 0.70, r * 0.22, r * 0.64, r * 0.84);
    ctx.moveTo(px, py); ctx.quadraticCurveTo(r * 0.68, -r * 0.42, r * 0.96, -r * 0.30);
    ctx.stroke();

    // Soft spherical bottom-right crescent shade
    const shadeGrad = ctx.createRadialGradient(-r * 0.28, -r * 0.32, r * 0.2, 0, 0, r * 1.08);
    shadeGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    shadeGrad.addColorStop(0.68, 'rgba(44, 37, 48, 0.04)');
    shadeGrad.addColorStop(1, 'rgba(44, 37, 48, 0.28)');
    ctx.fillStyle = shadeGrad;
    ctx.fillRect(-r, -r, r * 2, r * 2);

    // Glossy white crescent highlight on upper-left curvature
    ctx.fillStyle = 'rgba(255, 255, 255, 0.46)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.34, -r * 0.40, r * 0.36, r * 0.16, -0.58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.48, -r * 0.24, r * 0.10, r * 0.05, -0.8, 0, Math.PI * 2);
    ctx.fill();

    // Rounded cream rubber pole patch
    ctx.fillStyle = '#fff9ee';
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.2, r * 0.085);
    ctx.beginPath();
    ctx.ellipse(px, py, r * 0.25, r * 0.21, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // Re-trace outer contour cleanly after clip!
    ctx.strokeStyle = INK;
    ctx.lineWidth = Math.max(1.8, r * 0.11);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawPlushBunny(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale || 1, scale || 1);

    const furMain = '#fbf4e7';
    const furShade = '#ebd9c1';
    const innerPink = '#f5bcc3';
    const ribbonMain = '#f2a5b6';
    const ribbonShade = '#de8599';

    // Fluffy cotton tail peeking behind left hip
    ctx.fillStyle = furShade;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(-15, 19, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Left long plush upright ear (angled gently outward)
    ctx.save();
    ctx.translate(-9.5, -24);
    ctx.rotate(-0.34);
    ctx.fillStyle = furMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(0, -10, 6.6, 15.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = innerPink;
    ctx.beginPath();
    ctx.ellipse(0.5, -9, 3.4, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Right plush ear with cute gently flopped-over ear tip (matching concept art!)
    ctx.save();
    ctx.translate(9.5, -24);
    ctx.fillStyle = furMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    // Standing base + bent floppy tip
    ctx.beginPath();
    ctx.moveTo(-5.2, 2);
    ctx.bezierCurveTo(-5.5, -13, 1.5, -22, 9.5, -19.5);
    ctx.bezierCurveTo(16.5, -17.0, 20.5, -9.5, 16.5, -5.5);
    ctx.bezierCurveTo(13.0, -3.5, 8.5, -9.0, 5.5, -11.5);
    ctx.quadraticCurveTo(4.0, -4.5, 4.5, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Blush inner ear peek under fold
    ctx.fillStyle = innerPink;
    ctx.beginPath();
    ctx.ellipse(1.5, -10.5, 2.8, 6.5, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Chubby seated plush body (soft rounded pear shape with subtle shade)
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-12, 2);
      ctx.bezierCurveTo(-17, 10, -16, 25, 0, 26);
      ctx.bezierCurveTo(16, 25, 17, 10, 12, 2);
      ctx.closePath();
    }, furMain, INK, 1.9, function () {
      ctx.fillStyle = furShade;
      ctx.beginPath();
      ctx.ellipse(7, 19, 13, 10, -0.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Soft stuffed arms resting at sides
    ctx.fillStyle = furMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-14.5, 10.5, 5.2, 9.2, 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(14.5, 10.5, 5.2, 8.8, -0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Seated chubby hind paws with cute blush pink paw pads!
    [[-9.5, 24.5, -0.22], [10.5, 23.5, 0.32]].forEach(function (paw) {
      ctx.save();
      ctx.translate(paw[0], paw[1]);
      ctx.rotate(paw[2]);
      ctx.fillStyle = furMain;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.85;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7.2, 9.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = innerPink;
      ctx.beginPath();
      ctx.ellipse(0, 1.2, 4.2, 5.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Soft rounded plush head with subtle stitched forehead seam
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-17.5, -10);
      ctx.bezierCurveTo(-18.5, -24, -10, -29.5, 0, -29.5);
      ctx.bezierCurveTo(10, -29.5, 18.5, -24, 17.5, -10);
      ctx.bezierCurveTo(18.5, -1.5, 11.5, 4.5, 0, 4.5);
      ctx.bezierCurveTo(-11.5, 4.5, -18.5, -1.5, -17.5, -10);
      ctx.closePath();
    }, furMain, INK, 2.0, function () {
      ctx.fillStyle = furShade;
      ctx.beginPath();
      ctx.ellipse(0, 5, 20, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Subtle plush stitch line down forehead center
      ctx.strokeStyle = 'rgba(155, 130, 110, 0.42)';
      ctx.lineWidth = 1.0;
      ctx.setLineDash([2.2, 2.2]);
      ctx.beginPath();
      ctx.moveTo(0, -29);
      ctx.lineTo(0, -15);
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // Rosy pastel cheeks
    ctx.fillStyle = 'rgba(243, 152, 164, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-10.2, -5.8, 3.8, 2.4, 0, 0, Math.PI * 2);
    ctx.ellipse(10.2, -5.8, 3.8, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Embroidered dark button eyes with tiny glossy catchlights
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-6.4, -9.8, 2.35, 0, Math.PI * 2);
    ctx.arc(6.4, -9.8, 2.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-5.6, -10.6, 0.85, 0, Math.PI * 2);
    ctx.arc(7.2, -10.6, 0.85, 0, Math.PI * 2);
    ctx.fill();

    // Cute tiny pink nose + stitched bunny 'w' smile
    ctx.fillStyle = '#e58e9e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0, -6.4, 2.6, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -4.6);
    ctx.quadraticCurveTo(-1.5, -1.5, -4.2, -2.5);
    ctx.moveTo(0, -4.6);
    ctx.quadraticCurveTo(1.5, -1.5, 4.2, -2.5);
    ctx.stroke();

    // Pastel pink satin ribbon bow around bunny's neck!
    ctx.save();
    ctx.translate(0, 4.2);
    ctx.fillStyle = ribbonMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.45;
    // Ribbon tails
    ctx.beginPath();
    ctx.moveTo(-1, 1); ctx.lineTo(-6.5, 11.5); ctx.lineTo(-2.5, 10); ctx.lineTo(-1, 12.5); ctx.lineTo(1, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, 1); ctx.lineTo(6.5, 11.5); ctx.lineTo(2.5, 10); ctx.lineTo(1, 12.5); ctx.lineTo(-1, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Bow loops
    ctx.beginPath();
    ctx.ellipse(-6.8, -0.5, 6.2, 3.8, -0.18, 0, Math.PI * 2);
    ctx.ellipse(6.8, -0.5, 6.2, 3.8, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ribbonShade;
    ctx.beginPath();
    ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawAlarmClock(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale || 1, scale || 1);

    // Top curved brass carry wire arch & central bell hammer post
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-14, -19);
      ctx.bezierCurveTo(-12, -33, 12, -33, 14, -19);
    }, '#e5be60', 2.4, INK, 5.0, 'round');
    // Striker hammer in center
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, -25); ctx.stroke();
    P.fillStrokeRounded(ctx, -4.5, -27.5, 9, 4, 2, '#f2c65e', INK, 1.4);

    // Angled golden metal feet
    [[-13, 17, -18, 25], [13, 17, 18, 25]].forEach(function (ft) {
      P.strokeOutlinedPath(ctx, function () {
        ctx.beginPath();
        ctx.moveTo(ft[0], ft[1]);
        ctx.lineTo(ft[2], ft[3]);
      }, '#e5b84f', 3.4, INK, 6.4, 'round');
    });

    // Twin tilted glossy golden dome bells (matching concept art!)
    [[-15.5, -17.5, -0.58], [15.5, -17.5, 0.58]].forEach(function (bl) {
      ctx.save();
      ctx.translate(bl[0], bl[1]);
      ctx.rotate(bl[2]);
      P.drawClippedShape(ctx, function () {
        ctx.beginPath();
        ctx.arc(0, 2, 10.5, Math.PI, 0, false);
        ctx.quadraticCurveTo(0, 5, -10.5, 2);
        ctx.closePath();
      }, '#f6cc60', INK, 1.9, function () {
        ctx.fillStyle = '#dfa93a';
        ctx.fillRect(2, -10, 11, 16);
        ctx.fillStyle = 'rgba(255, 252, 234, 0.60)';
        ctx.beginPath();
        ctx.ellipse(-3.5, -4, 4.2, 2.0, -0.35, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    });

    // Glossy beveled golden clock housing
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.arc(0, 0, 22.5, 0, Math.PI * 2);
    }, '#f7ce63', INK, 2.2, function () {
      ctx.fillStyle = '#dfa73a';
      ctx.beginPath(); ctx.arc(3.5, 4, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f7ce63';
      ctx.beginPath(); ctx.arc(-1.5, -1.5, 20.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 253, 240, 0.60)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, 19.5, Math.PI * 1.08, Math.PI * 1.55); ctx.stroke();
    });

    // Cream vintage clock face with subtle top bezel shadow
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.arc(0, 0, 17.2, 0, Math.PI * 2);
    }, '#fffbf0', INK, 1.8, function () {
      ctx.strokeStyle = 'rgba(130, 104, 72, 0.22)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(1, 1.5, 16.8, 0, Math.PI * 2); ctx.stroke();
    });

    // Crisp hour tick marks
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const major = i % 3 === 0;
      ctx.strokeStyle = INK;
      ctx.lineWidth = major ? 1.9 : 1.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (major ? 11.2 : 12.8), Math.sin(a) * (major ? 11.2 : 12.8));
      ctx.lineTo(Math.cos(a) * 14.8, Math.sin(a) * 14.8);
      ctx.stroke();
    }

    // 7:30 tapered hands + brass center cap
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-6.5, 6.8);
    ctx.stroke();
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, 11.5);
    ctx.stroke();
    ctx.fillStyle = '#e5b242';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(0, 0, 2.7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawPinkScooter(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale || 1, scale || 1);
    P.drawShadowEllipse(ctx, 0, 15, 60, 10, 0.24);

    // Dual dark rubber wheels with pastel pink rims & center axle bolts
    [-40, 40].forEach(function (wx) {
      ctx.fillStyle = '#48454f';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(wx, 0, 13.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(wx, 0, 10.2, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
      ctx.fillStyle = '#f8b9cb';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(wx, 0, 7.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9aa2ab';
      ctx.beginPath(); ctx.arc(wx, 0, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });

    // Arched rear brake fender hugging the rear wheel
    ctx.fillStyle = '#f49cb5';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-40, 0, 16.5, Math.PI * 1.15, Math.PI * 1.88, false);
    ctx.lineTo(-27, -4);
    ctx.arc(-40, 0, 12.5, Math.PI * 1.85, Math.PI * 1.18, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted pastel-pink deck with angled front neck connector & underside thickness
    ctx.fillStyle = '#df7999';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-40, -7);
    ctx.lineTo(14, -7);
    ctx.lineTo(31, -30);
    ctx.lineTo(37, -25);
    ctx.lineTo(19, 3);
    ctx.lineTo(-40, 3);
    ctx.quadraticCurveTo(-46, 3, -46, -2);
    ctx.quadraticCurveTo(-46, -7, -40, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Soft pink upper deck highlight strip
    P.fillStrokeRounded(ctx, -44, -8.5, 62, 7, 3.5, '#f9b3c8', INK, 1.7);

    // Front wheel fender cap & angled steering fork/stem
    ctx.fillStyle = '#f49cb5';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(40, 0, 16, Math.PI * 1.25, Math.PI * 1.82, false);
    ctx.lineTo(44, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Main angled pink stem + silver telescoping upper tube
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(39, -3);
      ctx.lineTo(24, -76);
    }, '#f7a8c0', 7.2, INK, 11.2, 'round');
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(24, -76);
      ctx.lineTo(18, -108);
    }, '#d2dae2', 5.2, INK, 8.8, 'round');

    // Silver stem clamp collars
    P.fillStrokeRounded(ctx, 27, -44, 11, 7, 2.5, '#c7d0d9', INK, 1.5);
    P.fillStrokeRounded(ctx, 18.5, -80, 10, 6, 2.5, '#c7d0d9', INK, 1.5);

    // Cute outlined golden 5-point star decal on lower pink neck!
    ctx.save();
    ctx.translate(34, -30);
    ctx.fillStyle = '#f7d560';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rr = i % 2 === 0 ? 5.8 : 2.6;
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Silver T-bar & ribbed sunny-yellow rubber handlebar grips!
    ctx.save();
    ctx.translate(18, -108);
    ctx.rotate(-0.18);
    P.fillStrokeRounded(ctx, -18, -3, 36, 6, 2.5, '#c7d0d9', INK, 1.5);
    P.fillStrokeRounded(ctx, -22, -5.2, 16, 10.4, 4.5, '#f6cc5e', INK, 1.7);
    P.fillStrokeRounded(ctx, 6, -5.2, 16, 10.4, 4.5, '#f6cc5e', INK, 1.7);
    ctx.strokeStyle = 'rgba(130, 92, 26, 0.35)';
    ctx.lineWidth = 1.1;
    [-16, -12, 12, 16].forEach(function (gx) {
      ctx.beginPath(); ctx.moveTo(gx, -4); ctx.lineTo(gx, 4); ctx.stroke();
    });
    ctx.restore();

    ctx.restore();
  }

  function drawCarWheel(ctx, x, y, angle, radius) {
    const INK = window.LydiaGame.Constants.INK;
    const r = radius || 44;
    const rimR = r * 0.66;
    const hubR = r * 0.20;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle || 0);
    // Tire rubber
    ctx.fillStyle = '#2a2c34';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Subtle dark sidewall ring
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
    ctx.stroke();
    // Dark brake cavity behind alloy spokes
    ctx.fillStyle = '#3e4652';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, rimR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Subtle brake disc sheen inside cavity
    ctx.fillStyle = '#5f6875';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.40, 0, Math.PI * 2);
    ctx.fill();
    // 5-spoke split Mazda alloy spokes (metallic silver)
    ctx.strokeStyle = '#d3dbe4';
    ctx.lineCap = 'round';
    ctx.lineWidth = 4.2;
    for (let i = 0; i < 5; i++) {
      const baseA = (i * Math.PI * 2) / 5;
      [-0.14, 0.14].forEach(function (off) {
        const a = baseA + off;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (hubR * 0.9), Math.sin(a) * (hubR * 0.9));
        ctx.lineTo(Math.cos(a) * (rimR - 1.5), Math.sin(a) * (rimR - 1.5));
        ctx.stroke();
      });
    }
    // Outer metallic rim ring
    ctx.strokeStyle = '#cfd6df';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, rimR - 1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, rimR + 0.5, 0, Math.PI * 2);
    ctx.stroke();
    // Center gunmetal cap & silver ring
    ctx.fillStyle = '#4c5562';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, hubR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#c5cdd6';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, hubR * 0.56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawFamilyCar(ctx, opts) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art.Characters;
    const baseX = opts.x;
    const baseY = opts.y;
    const scale = opts.scale || 1;
    const offsetX = opts.offsetX || 0;
    const doorOpen = Math.max(0, Math.min(1, opts.doorOpen || 0));
    const frontDoorOpen = Math.max(0, Math.min(1, opts.frontDoorOpen || 0));
    const headlightsOn = Boolean(opts.headlightsOn);
    const driver = opts.driver !== undefined ? opts.driver : (opts.showMom ? 'mom' : null);
    const driverSpeech = opts.driverSpeech !== undefined ? opts.driverSpeech : opts.momSpeech;
    const lydiaInCar = Boolean(opts.lydiaInCar);
    const t = opts.t || 0;
    const bouncing = Boolean(opts.bouncing);

    const x = baseX + offsetX;
    const bounce = bouncing ? Math.sin(t * 26) * 1.8 : 0;
    const wheelAngle = offsetX * 0.036;

    // Deep Crystal Blue Mica Mazda CX-30 palette
    const bodyMain = '#1d3557';
    const bodyLight = '#2e4f7d';
    const bodyDeep = '#13233b';
    const cladding = '#252a33';
    const claddingHi = '#39404d';
    const chrome = '#dce4ec';
    const chromeHi = '#eef4fa';

    const traceBody = function () {
      ctx.beginPath();
      // Rear bumper bottom left -> sleekly raked CX-30 hatch -> integrated spoiler -> arched coupe-SUV roofline
      ctx.moveTo(16, 16);
      ctx.quadraticCurveTo(4, 10, 4, -22);
      ctx.lineTo(8, -72);
      ctx.quadraticCurveTo(10, -96, 26, -118);
      ctx.bezierCurveTo(44, -148, 72, -184, 98, -206);
      ctx.lineTo(84, -210);
      ctx.quadraticCurveTo(96, -220, 126, -218);
      ctx.quadraticCurveTo(256, -228, 366, -216);
      // Fast-raked windshield A-pillar -> sleek long Mazda hood -> pointed Kodo nose
      ctx.quadraticCurveTo(378, -214, 392, -192);
      ctx.lineTo(448, -104);
      ctx.bezierCurveTo(494, -100, 534, -90, 554, -76);
      ctx.quadraticCurveTo(566, -66, 568, -36);
      ctx.lineTo(566, -10);
      ctx.quadraticCurveTo(564, 14, 546, 16);
      ctx.lineTo(16, 16);
      ctx.closePath();
    };

    const traceFrontWindow = function () {
      ctx.beginPath();
      ctx.moveTo(296, -210);
      ctx.quadraticCurveTo(334, -212, 368, -208);
      ctx.quadraticCurveTo(378, -206, 388, -190);
      ctx.lineTo(442, -106);
      ctx.lineTo(296, -106);
      ctx.closePath();
    };

    const traceRearQuarterWindow = function () {
      ctx.beginPath();
      ctx.moveTo(76, -116);
      ctx.bezierCurveTo(94, -150, 114, -182, 134, -198);
      ctx.lineTo(148, -202);
      ctx.lineTo(132, -106);
      ctx.lineTo(80, -106);
      ctx.quadraticCurveTo(72, -106, 76, -116);
      ctx.closePath();
    };

    const traceRearDoorOuter = function () {
      ctx.beginPath();
      ctx.moveTo(286, -220);
      ctx.quadraticCurveTo(214, -222, 152, -214);
      ctx.lineTo(134, -106);
      ctx.lineTo(132, -42);
      ctx.quadraticCurveTo(142, -32, 154, -18);
      ctx.quadraticCurveTo(162, -4, 162, 16);
      ctx.lineTo(286, 16);
      ctx.closePath();
    };

    const traceRearDoorWindow = function () {
      ctx.beginPath();
      ctx.moveTo(160, -205);
      ctx.quadraticCurveTo(216, -211, 276, -210);
      ctx.lineTo(276, -106);
      ctx.lineTo(144, -106);
      ctx.quadraticCurveTo(148, -158, 160, -205);
      ctx.closePath();
    };

    const traceFrontDoorOuter = function () {
      ctx.beginPath();
      ctx.moveTo(286, -218);
      ctx.quadraticCurveTo(330, -220, 370, -214);
      ctx.quadraticCurveTo(382, -212, 394, -190);
      ctx.lineTo(446, -104);
      ctx.quadraticCurveTo(436, -54, 412, -24);
      ctx.quadraticCurveTo(402, -6, 400, 16);
      ctx.lineTo(286, 16);
      ctx.closePath();
    };

    ctx.save();
    P.drawShadowEllipse(ctx, x + 284 * scale, baseY + 52 * scale, 286 * scale, 18 * scale, 0.25);

    if (headlightsOn) {
      const grad = ctx.createLinearGradient(x + 544 * scale, baseY - 46 * scale, x + 780 * scale, baseY + 28 * scale);
      grad.addColorStop(0, 'rgba(255, 244, 175, 0.62)');
      grad.addColorStop(1, 'rgba(255, 244, 175, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x + 544 * scale, baseY - 62 * scale);
      ctx.lineTo(x + 780 * scale, baseY - 90 * scale);
      ctx.lineTo(x + 780 * scale, baseY + 62 * scale);
      ctx.lineTo(x + 544 * scale, baseY - 26 * scale);
      ctx.closePath();
      ctx.fill();
    }

    ctx.translate(x, baseY + bounce);
    ctx.scale(scale, scale);

    // Shark-fin antenna on roof (NO boxy roof rack)
    ctx.fillStyle = bodyMain;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(122, -217);
    ctx.quadraticCurveTo(136, -234, 148, -230);
    ctx.lineTo(154, -215);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Main Deep Crystal Blue Mica body
    ctx.fillStyle = bodyMain;
    traceBody();
    ctx.fill();

    // Clipped Kodo sculpted side light reflections + dark-charcoal CX-30 lower cladding
    ctx.save();
    traceBody();
    ctx.clip();

    // Soft upper shoulder highlight
    const bodyGrad = ctx.createLinearGradient(0, -228, 0, 18);
    bodyGrad.addColorStop(0, bodyLight);
    bodyGrad.addColorStop(0.28, bodyMain);
    bodyGrad.addColorStop(0.62, '#24416b');
    bodyGrad.addColorStop(0.82, bodyDeep);
    bodyGrad.addColorStop(1, cladding);
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(0, -230, 570, 250);

    // Signature Kodo S-curve specular sheen along doors & hood
    ctx.strokeStyle = 'rgba(205, 228, 255, 0.28)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(96, -217);
    ctx.lineTo(352, -218);
    ctx.moveTo(458, -94);
    ctx.quadraticCurveTo(506, -88, 542, -76);
    ctx.stroke();

    // Soft sculpted lower Kodo reflection dip across doors
    ctx.fillStyle = 'rgba(13, 24, 42, 0.34)';
    ctx.beginPath();
    ctx.moveTo(116, -64);
    ctx.bezierCurveTo(210, -34, 326, -34, 418, -72);
    ctx.lineTo(426, -22);
    ctx.lineTo(120, -18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(205, 228, 255, 0.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(118, -66);
    ctx.bezierCurveTo(212, -38, 328, -38, 420, -74);
    ctx.stroke();

    // Signature Mazda CX-30 thick dark-charcoal lower cladding & bumper wraps
    ctx.fillStyle = cladding;
    ctx.fillRect(0, -12, 572, 32);
    ctx.beginPath();
    ctx.moveTo(0, -38);
    ctx.lineTo(46, -30);
    ctx.lineTo(54, 18);
    ctx.lineTo(0, 18);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(526, -26);
    ctx.lineTo(572, -32);
    ctx.lineTo(572, 18);
    ctx.lineTo(520, 18);
    ctx.closePath();
    ctx.fill();

    // Subtle cladding top bevel
    ctx.strokeStyle = claddingHi;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(46, -12);
    ctx.lineTo(526, -12);
    ctx.stroke();

    ctx.restore();

    // Bold CX-30 rounded wheel-arch cladding collars
    [104, 460].forEach(function (wx) {
      ctx.fillStyle = cladding;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(wx, 14, 58, Math.PI, 0, false);
      ctx.lineTo(wx + 58, 16);
      ctx.lineTo(wx - 58, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Dark inner wheel well
      ctx.fillStyle = '#14171d';
      ctx.beginPath();
      ctx.arc(wx, 14, 47, Math.PI, 0, false);
      ctx.lineTo(wx + 47, 16);
      ctx.lineTo(wx - 47, 16);
      ctx.closePath();
      ctx.fill();
    });

    // Body outer outline
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    traceBody();
    ctx.stroke();

    // Rear quarter dark-tinted C-pillar window
    P.drawClippedShape(ctx, traceRearQuarterWindow, '#384c63', null, 0, null);
    ctx.save();
    traceRearQuarterWindow();
    ctx.clip();
    ctx.fillStyle = '#202b3a';
    ctx.fillRect(72, -212, 66, 20);
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    traceRearQuarterWindow();
    ctx.stroke();

    // Front cabin aperture behind the swinging full-height front door
    ctx.save();
    traceFrontDoorOuter();
    ctx.clip();
    // Dark cozy interior front cabin cavity
    ctx.fillStyle = '#1b2330';
    ctx.fillRect(284, -224, 168, 246);
    // Upper far-side window glow visible through doorway/open glass
    ctx.fillStyle = '#b8d8e8';
    ctx.fillRect(290, -214, 158, 110);
    // Dark cabin headliner strip & driver seatback
    ctx.fillStyle = '#263242';
    ctx.fillRect(290, -224, 158, 22);
    P.fillStrokeRounded(ctx, 300, -190, 26, 90, 10, '#2c3340', '#1d222b', 1.8);
    P.fillStrokeRounded(ctx, 294, -128, 34, 128, 12, '#323947', '#1d222b', 2);
    // Subtle dark floor/sill step
    ctx.fillStyle = '#252a33';
    ctx.fillRect(284, 0, 166, 20);
    // REAL unscaled driver inside front cabin
    if (driver === 'dad' && Chars && typeof Chars.drawDad === 'function') {
      ctx.save();
      ctx.translate(352, 90);
      Chars.drawDad(ctx, 0, 0, 1, opts.driverPose || 'idle', t, {
        state: opts.state,
        speech: driverSpeech,
        charId: 'driver_dad'
      });
      ctx.restore();
    } else if (driver === 'mom' && Chars && typeof Chars.drawMom === 'function') {
      ctx.save();
      ctx.translate(352, 82);
      Chars.drawMom(ctx, 0, 0, 1, opts.driverPose || 'idle', t, {
        state: opts.state,
        speech: driverSpeech,
        charId: 'driver_mom'
      });
      ctx.restore();
    }
    // Lower front seat cushion & sill rim slightly overlapping driver
    P.fillStrokeRounded(ctx, 296, -48, 96, 28, 10, '#2c3340', '#1d222b', 2);
    ctx.fillStyle = '#202630';
    ctx.fillRect(296, -24, 96, 24);
    ctx.fillStyle = cladding;
    ctx.fillRect(284, -8, 126, 24);
    ctx.restore();

    // Inner cabin doorway outline & ground shadow when front door is open
    if (frontDoorOpen > 0.02) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      traceFrontDoorOuter();
      ctx.stroke();
      ctx.fillStyle = 'rgba(10, 16, 26, ' + (0.28 * frontDoorOpen).toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(442, 16);
      ctx.lineTo(442 - 156 * (1 - frontDoorOpen * 0.68), 22 + 8 * frontDoorOpen);
      ctx.lineTo(442 - 156 * (1 - frontDoorOpen * 0.68), 16);
      ctx.closePath();
      ctx.fill();
    }

    // Rear cabin aperture behind the swinging full-height rear door
    ctx.save();
    traceRearDoorOuter();
    ctx.clip();
    // Dark cozy interior cabin cavity
    ctx.fillStyle = '#1b2330';
    ctx.fillRect(122, -226, 170, 248);
    // Upper far-side window glow visible through doorway/open glass
    ctx.fillStyle = '#b4d4e6';
    ctx.fillRect(126, -212, 160, 106);
    // Dark interior headliner band
    ctx.fillStyle = '#1f2836';
    ctx.fillRect(126, -226, 160, 18);
    // Rear seatback & headrest
    P.fillStrokeRounded(ctx, 152, -184, 28, 34, 8, '#323947', '#1d222b', 1.8);
    P.fillStrokeRounded(ctx, 144, -150, 38, 122, 12, '#323947', '#1d222b', 2);
    // Subtle dark floor/sill step
    ctx.fillStyle = '#252a33';
    ctx.fillRect(122, 0, 170, 20);

    // REAL unscaled Lydia inside rear cabin (clipped behind rear seat cushion so she sits snugly!)
    if (lydiaInCar && Chars && typeof Chars.drawLydia === 'function') {
      const passengerState = {
        phase: 'playing',
        skin: opts.state && opts.state.skin ? opts.state.skin : undefined,
        pointer: { active: false },
        lydia: {
          x: 0,
          y: C.WALK_Y,
          faceDir: 1,
          animState: 'idle',
          walkPhase: 0,
          animTimer: 0,
          motion: { speedNorm: 0, lean: 0, hairLag: 0, skirtSway: 0 }
        },
        speech: opts.state && opts.state.speech
          ? opts.state.speech
          : { speaker: null, talking: false, mouthOpen: 0, energy: 0, phase: 0 },
        skeleton: null
      };
      ctx.save();
      ctx.beginPath();
      ctx.rect(128, -214, 156, 174);
      ctx.clip();
      ctx.translate(212, -580);
      Chars.drawLydia(ctx, passengerState, t, {});
      ctx.restore();
    }

    // Rear seat cushion & lower sill rim slightly overlapping legs
    P.fillStrokeRounded(ctx, 146, -48, 98, 28, 10, '#2c3340', '#1d222b', 2);
    ctx.fillStyle = '#202630';
    ctx.fillRect(146, -24, 98, 24);
    ctx.fillStyle = cladding;
    ctx.fillRect(126, -8, 164, 24);
    ctx.restore();

    // Inner cabin doorway outline when door is open
    if (doorOpen > 0.02) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      traceRearDoorOuter();
      ctx.stroke();
      // Subtle shadow beneath swinging door on sill/ground
      ctx.fillStyle = 'rgba(10, 16, 26, ' + (0.28 * doorOpen).toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(286, 16);
      ctx.lineTo(286 - 132 * (1 - doorOpen * 0.68), 22 + 8 * doorOpen);
      ctx.lineTo(286 - 132 * (1 - doorOpen * 0.68), 16);
      ctx.closePath();
      ctx.fill();
    }

    // FULL-HEIGHT swinging rear door assembly (upper frame + glass + lower panel + cladding + handle)
    ctx.save();
    if (doorOpen > 0.01) {
      ctx.translate(286, 0);
      ctx.scale(1 - doorOpen * 0.68, 1 + doorOpen * 0.02);
      ctx.translate(-286, 0);
    }

    // Solid door metal shell WITH transparent window cutout (evenodd)
    const traceDoorMetal = function () {
      ctx.beginPath();
      ctx.moveTo(286, -220);
      ctx.quadraticCurveTo(214, -222, 152, -214);
      ctx.lineTo(134, -106);
      ctx.lineTo(132, -42);
      ctx.quadraticCurveTo(142, -32, 154, -18);
      ctx.quadraticCurveTo(162, -4, 162, 16);
      ctx.lineTo(286, 16);
      ctx.closePath();
      // Window hole (inner cutout)
      ctx.moveTo(160, -205);
      ctx.quadraticCurveTo(216, -211, 276, -210);
      ctx.lineTo(276, -106);
      ctx.lineTo(144, -106);
      ctx.quadraticCurveTo(148, -158, 160, -205);
      ctx.closePath();
    };
    const doorGrad = ctx.createLinearGradient(0, -224, 0, 18);
    doorGrad.addColorStop(0, bodyLight);
    doorGrad.addColorStop(0.28, bodyMain);
    doorGrad.addColorStop(0.62, '#24416b');
    doorGrad.addColorStop(0.84, bodyDeep);
    doorGrad.addColorStop(1, cladding);
    ctx.fillStyle = doorGrad;
    traceDoorMetal();
    ctx.fill('evenodd');

    // Clipped Kodo door reflections & lower dark-charcoal cladding on the swinging door
    ctx.save();
    traceRearDoorOuter();
    ctx.clip();
    // Upper roof rail sheen
    ctx.strokeStyle = 'rgba(205, 228, 255, 0.28)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(156, -212);
    ctx.quadraticCurveTo(216, -217, 280, -215);
    ctx.stroke();
    // Lower Kodo contour dip matching body seamlessly when closed
    ctx.fillStyle = 'rgba(13, 24, 42, 0.34)';
    ctx.beginPath();
    ctx.moveTo(126, -62);
    ctx.bezierCurveTo(190, -40, 240, -34, 288, -36);
    ctx.lineTo(288, -18);
    ctx.lineTo(126, -18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(205, 228, 255, 0.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(126, -64);
    ctx.bezierCurveTo(190, -42, 240, -36, 288, -38);
    ctx.stroke();
    // Signature dark-charcoal CX-30 lower door cladding
    ctx.fillStyle = cladding;
    ctx.fillRect(126, -12, 162, 30);
    ctx.strokeStyle = claddingHi;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(156, -12);
    ctx.lineTo(286, -12);
    ctx.stroke();
    ctx.restore();

    // Translucent swinging rear window glass + glare streaks
    ctx.save();
    traceRearDoorWindow();
    ctx.clip();
    ctx.fillStyle = 'rgba(199, 232, 245, ' + (0.18 + doorOpen * 0.20).toFixed(3) + ')';
    ctx.fillRect(130, -216, 154, 114);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(160, -198);
    ctx.lineTo(182, -124);
    ctx.moveTo(186, -198);
    ctx.lineTo(198, -158);
    ctx.stroke();
    ctx.restore();

    // Outer door & inner window crisp outlines
    ctx.strokeStyle = INK;
    ctx.lineWidth = doorOpen > 0.02 ? 2.6 : 2.1;
    traceRearDoorOuter();
    ctx.stroke();
    ctx.lineWidth = 2.2;
    traceRearDoorWindow();
    ctx.stroke();

    // Upswept Mazda CX-30 chrome window beltline trim
    ctx.strokeStyle = chromeHi;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(136, -105);
    ctx.lineTo(278, -105);
    ctx.stroke();

    // Flush body-colored rear door handle
    P.fillStrokeRounded(ctx, 150, -88, 30, 9, 4.5, bodyLight, INK, 1.8);
    ctx.fillStyle = 'rgba(235, 244, 255, 0.35)';
    ctx.fillRect(154, -86, 22, 2.2);

    // 3D inner door thickness rim along rear latch edge when swinging open
    if (doorOpen > 0.05) {
      const edgeW = 7 + doorOpen * 6;
      ctx.fillStyle = '#14253d';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(152, -214);
      ctx.lineTo(152 - edgeW, -212);
      ctx.lineTo(134 - edgeW, -106);
      ctx.lineTo(132 - edgeW, -42);
      ctx.quadraticCurveTo(142 - edgeW, -32, 154 - edgeW, -18);
      ctx.lineTo(162 - edgeW, 16);
      ctx.lineTo(162, 16);
      ctx.quadraticCurveTo(162, -4, 154, -18);
      ctx.quadraticCurveTo(142, -32, 132, -42);
      ctx.lineTo(134, -106);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Gloss-black B-pillar & C-pillar divider trims
    P.fillStrokeRounded(ctx, 276, -212, 20, 108, 2, '#1f252e', INK, 1.8);
    ctx.strokeStyle = chrome;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(76, -106);
    ctx.lineTo(132, -105);
    ctx.stroke();

    // FULL-HEIGHT swinging front driver door assembly (hinged at A-pillar x = 442)
    ctx.save();
    if (frontDoorOpen > 0.01) {
      ctx.translate(442, 0);
      ctx.scale(1 - frontDoorOpen * 0.68, 1 + frontDoorOpen * 0.02);
      ctx.translate(-442, 0);
    }
    const traceFrontDoorMetal = function () {
      ctx.beginPath();
      ctx.moveTo(286, -218);
      ctx.quadraticCurveTo(330, -220, 370, -214);
      ctx.quadraticCurveTo(382, -212, 394, -190);
      ctx.lineTo(446, -104);
      ctx.quadraticCurveTo(436, -54, 412, -24);
      ctx.quadraticCurveTo(402, -6, 400, 16);
      ctx.lineTo(286, 16);
      ctx.closePath();
      // Transparent front window cutout
      ctx.moveTo(296, -210);
      ctx.quadraticCurveTo(334, -212, 368, -208);
      ctx.quadraticCurveTo(378, -206, 388, -190);
      ctx.lineTo(442, -106);
      ctx.lineTo(296, -106);
      ctx.closePath();
    };
    const frontDoorGrad = ctx.createLinearGradient(0, -224, 0, 18);
    frontDoorGrad.addColorStop(0, bodyLight);
    frontDoorGrad.addColorStop(0.28, bodyMain);
    frontDoorGrad.addColorStop(0.62, '#24416b');
    frontDoorGrad.addColorStop(0.84, bodyDeep);
    frontDoorGrad.addColorStop(1, cladding);
    ctx.fillStyle = frontDoorGrad;
    traceFrontDoorMetal();
    ctx.fill('evenodd');

    // Clipped Kodo reflections & lower dark-charcoal cladding on swinging front door
    ctx.save();
    traceFrontDoorOuter();
    ctx.clip();
    ctx.strokeStyle = 'rgba(205, 228, 255, 0.28)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(290, -215);
    ctx.quadraticCurveTo(336, -216, 368, -211);
    ctx.stroke();
    ctx.fillStyle = 'rgba(13, 24, 42, 0.34)';
    ctx.beginPath();
    ctx.moveTo(284, -36);
    ctx.bezierCurveTo(338, -36, 384, -52, 424, -74);
    ctx.lineTo(426, -18);
    ctx.lineTo(284, -18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(205, 228, 255, 0.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(284, -38);
    ctx.bezierCurveTo(338, -38, 384, -54, 424, -76);
    ctx.stroke();
    ctx.fillStyle = cladding;
    ctx.fillRect(284, -12, 130, 30);
    ctx.strokeStyle = claddingHi;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(286, -12);
    ctx.lineTo(404, -12);
    ctx.stroke();
    ctx.restore();

    // Translucent swinging front window glass & white glare streaks
    ctx.save();
    traceFrontWindow();
    ctx.clip();
    ctx.fillStyle = 'rgba(199, 232, 245, ' + (0.16 + frontDoorOpen * 0.22).toFixed(3) + ')';
    ctx.fillRect(292, -214, 158, 112);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(318, -198);
    ctx.lineTo(342, -124);
    ctx.moveTo(392, -198);
    ctx.lineTo(414, -138);
    ctx.stroke();
    ctx.restore();

    // Outer front door & inner window crisp outlines
    ctx.strokeStyle = INK;
    ctx.lineWidth = frontDoorOpen > 0.02 ? 2.6 : 2.1;
    traceFrontDoorOuter();
    ctx.stroke();
    ctx.lineWidth = 2.4;
    traceFrontWindow();
    ctx.stroke();

    // Chrome window beltline trim, flush front handle & side mirror moving with the door
    ctx.strokeStyle = chrome;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(294, -105);
    ctx.lineTo(442, -105);
    ctx.stroke();
    P.fillStrokeRounded(ctx, 308, -88, 32, 9, 4.5, bodyLight, INK, 1.8);
    ctx.fillStyle = 'rgba(235, 244, 255, 0.35)';
    ctx.fillRect(312, -86, 24, 2.2);
    ctx.fillStyle = '#1b2028';
    ctx.fillRect(422, -106, 8, 12);
    P.fillStrokeRounded(ctx, 412, -118, 28, 16, 7, bodyLight, INK, 2);
    ctx.fillStyle = 'rgba(235, 244, 255, 0.45)';
    ctx.fillRect(418, -114, 14, 3);

    // 3D inner door thickness rim along latch edge (x = 286) when swinging open
    if (frontDoorOpen > 0.05) {
      const edgeW = 7 + frontDoorOpen * 6;
      ctx.fillStyle = '#14253d';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.fillRect(286 - edgeW, -218, edgeW, 234);
      ctx.strokeRect(286 - edgeW, -218, edgeW, 234);
    }
    ctx.restore();

    // Slim horizontal LED taillight (rear)
    P.fillStrokeRounded(ctx, 6, -96, 52, 18, 7, '#b53238', INK, 2);
    ctx.fillStyle = '#ff6b6b';
    ctx.beginPath();
    ctx.ellipse(24, -87, 13, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sharp slim LED headlight & Mazda Signature Wing grille (front)
    P.fillStrokeRounded(ctx, 514, -76, 46, 18, 8, headlightsOn ? '#fff3a8' : '#d8e6f2', INK, 2);
    if (headlightsOn) {
      ctx.fillStyle = '#fffbe0';
      ctx.beginPath();
      ctx.ellipse(542, -67, 14, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Dark mesh grille edge & bright chrome Signature Wing sweeping under headlight
    ctx.fillStyle = '#1f252e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(558, -56);
    ctx.lineTo(568, -42);
    ctx.lineTo(566, -18);
    ctx.lineTo(552, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = chromeHi;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(516, -57);
    ctx.quadraticCurveTo(544, -56, 560, -48);
    ctx.stroke();

    // Larger Mazda 5-spoke split alloy wheels (bottom at y = 14 + 44 = 58!)
    drawCarWheel(ctx, 104, 14, wheelAngle, 44);
    drawCarWheel(ctx, 460, 14, wheelAngle, 44);
    ctx.restore();
  }

  function drawInteriorDoor(ctx, x, y, w, h, color, knobSide, doorOpen) {
    const innerPad = 12;
    const sx = x + innerPad;
    const sy = y + innerPad;
    const dw = w - innerPad * 2;
    const dh = h - innerPad;
    const open = Math.max(0, Math.min(1, doorOpen || 0));
    const hingeLeft = knobSide !== 'left';
    const doorCfg = {
      frameX: x, frameY: y, frameW: w, frameH: h, frameFill: '#fff7ec',
      slabX: sx, slabY: sy, slabW: dw, slabH: dh, color: color, slabLw: 2.2,
      winX: sx + 14, winY: sy + 20, winW: dw - 28, winH: 82, winFill: '#e0f0f6',
      panelX: sx + 14, panelY: sy + 124, panelW: dw - 28, panelH: dh - 144,
      knobSide: hingeLeft ? 'right' : 'left',
      knobY: sy + 144
    };

    if (open <= 0.01) {
      drawDoorShell(ctx, doorCfg);
      return;
    }

    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;

    // Unified molded cornice doorframe
    drawDoorFrame(ctx, doorCfg);

    // Sunlit interior corridor opening revealed behind swinging slab
    ctx.save();
    P.roundedRect(ctx, sx, sy, dw, dh, 4);
    ctx.clip();
    ctx.fillStyle = '#ede2cc';
    ctx.fillRect(sx, sy, dw, dh);
    ctx.fillStyle = '#d4dfe4';
    ctx.fillRect(sx, sy + dh * 0.56, dw, dh * 0.44);
    ctx.fillStyle = '#b9c8cf';
    ctx.fillRect(sx, sy + dh * 0.56, dw, 4);
    ctx.fillStyle = '#d8c2a0';
    ctx.fillRect(sx, sy + dh - 36, dw, 36);
    const depthGrad = ctx.createLinearGradient(sx, sy, sx + dw * 0.65, sy);
    depthGrad.addColorStop(0, 'rgba(62, 48, 40, 0.30)');
    depthGrad.addColorStop(1, 'rgba(62, 48, 40, 0.04)');
    ctx.fillStyle = depthGrad;
    ctx.fillRect(sx, sy, dw, dh);
    const topGrad = ctx.createLinearGradient(sx, sy, sx, sy + 42);
    topGrad.addColorStop(0, 'rgba(62, 48, 40, 0.25)');
    topGrad.addColorStop(1, 'rgba(62, 48, 40, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(sx, sy, dw, 42);
    ctx.restore();
    P.roundedRect(ctx, sx, sy, dw, dh, 4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Subtle warm hallway light spill onto floor below threshold
    ctx.fillStyle = 'rgba(255, 245, 214, ' + (0.22 * open).toFixed(3) + ')';
    ctx.beginPath();
    ctx.moveTo(sx, sy + dh);
    ctx.lineTo(sx + dw, sy + dh);
    ctx.lineTo(sx + dw + 46 * open, sy + dh + 58);
    ctx.lineTo(sx - 12 * open, sy + dh + 58);
    ctx.closePath();
    ctx.fill();

    // Hinged swinging door slab rendered via the exact same unified drawDoorSlab helper!
    const hingeX = hingeLeft ? sx : sx + dw;
    ctx.save();
    ctx.translate(hingeX, sy);
    ctx.scale(1 - open * 0.72, 1);
    ctx.translate(-hingeX, -sy);
    drawDoorSlab(ctx, doorCfg);
    // Shaded 3D wooden thickness edge along the free (knob-side) edge
    const edgeW = 7;
    ctx.fillStyle = 'rgba(42, 28, 22, 0.35)';
    const edgeX = hingeLeft ? sx + dw - edgeW : sx;
    ctx.fillRect(edgeX, sy + 2, edgeW, dh - 4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(edgeX, sy + 2, edgeW, dh - 4);
    ctx.restore();
  }

  function drawDoorWindowIcon(ctx, cx, cy, iconType) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    if (iconType === 'books') {
      P.fillStrokeRounded(ctx, -26, -14, 14, 34, 2.5, '#e06d53', INK, 1.5);
      P.fillStrokeRounded(ctx, -10, -18, 14, 38, 2.5, '#f2b84b', INK, 1.5);
      P.fillStrokeRounded(ctx, 6, -12, 14, 32, 2.5, '#5d86ad', INK, 1.5);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(-23, -8, 8, 3);
      ctx.fillRect(-7, -11, 8, 3);
      ctx.fillRect(9, -6, 8, 3);
    } else if (iconType === 'music') {
      ctx.fillStyle = '#5a4e7c';
      ctx.strokeStyle = '#5a4e7c';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(-10, 12, 6.8, 0, Math.PI * 2);
      ctx.arc(14, 8, 6.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-4, 12);
      ctx.lineTo(-4, -17);
      ctx.lineTo(20, -21);
      ctx.lineTo(20, 8);
      ctx.stroke();
    } else if (iconType === 'science') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.strokeStyle = '#476657';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(-4, -4, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(6, 6);
      ctx.lineTo(18, 18);
      ctx.stroke();
    } else if (iconType === 'blocks') {
      P.fillStrokeRounded(ctx, -22, 0, 18, 18, 3, '#e06d53', INK, 1.5);
      P.fillStrokeRounded(ctx, 0, 0, 18, 18, 3, '#5d86ad', INK, 1.5);
      P.fillStrokeRounded(ctx, -11, -18, 18, 18, 3, '#f2b84b', INK, 1.5);
    } else if (iconType === 'sunflower') {
      P.drawFlower(ctx, 0, 2, { petals: 8, dist: 12, rx: 5, ry: 8, petalColor: '#f2b84b', centerColor: '#784e30', centerR: 8 });
    }
    ctx.restore();
  }

  function drawSchoolDoor(ctx, x, y, w, h, code, subtitle, color, highlight, iconType) {
    const C = window.LydiaGame.Constants;
    const P = window.LydiaGame.Art.Primitives;
    drawDoorShell(ctx, {
      frameX: x - 10, frameY: y - 10, frameW: w + 20, frameH: h + 10, frameFill: '#fff9f0',
      slabX: x, slabY: y, slabW: w, slabH: h, color: color, slabLw: 2.3,
      winX: x + 22, winY: y + 26, winW: w - 44, winH: 92, winFill: '#dceef6',
      onWindow: iconType ? function () { drawDoorWindowIcon(ctx, x + w / 2, y + 76, iconType); } : null,
      panelX: x + 22, panelY: y + 186, panelW: w - 44, panelH: h - 208,
      knobSide: 'left',
      knobY: y + 178
    });

    P.drawLabelBox(ctx, x + w / 2 - 58, y - 58, 116, 36, code, {
      radius: 10, fill: highlight ? '#f2b84b' : '#fbf5e8', stroke: C.INK, lw: 2.2,
      font: '800 17px ' + C.FONT_FAMILY
    });
    P.drawLabelBox(ctx, x + w / 2 - 52, y + 134, 104, 30, subtitle, {
      radius: 8, fill: '#fffaf0', stroke: C.INK, lw: 1.8,
      font: '700 13.5px ' + C.FONT_FAMILY, textOffsetY: 1
    });
  }

  function drawPlaygroundSlide(ctx, x, y) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    // Anchored so tower spans ~x..x+82 and chute lands ~x+164 (matching hitbox {195,255,165,295})
    ctx.save();
    P.drawShadowEllipse(ctx, x + 84, y + 294, 96, 13, 0.22);

    const woodMain = '#c79260';
    const woodLight = '#dfb07d';
    const woodShade = '#a67448';
    const woodDeep = '#875c38';

    // Soft teal padded safety landing mat at bottom of chute (with beveled perspective thickness)
    P.fillStrokeRounded(ctx, x + 114, y + 279, 66, 16, 7, '#649e8a', INK, 1.9);
    P.fillStrokeRounded(ctx, x + 114, y + 275, 66, 12, 6, '#84bfa8', INK, 1.8);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + 122, y + 279);
    ctx.lineTo(x + 170, y + 279);
    ctx.stroke();

    // Back depth wooden support posts & rear railing (subtle 3D storybook tower depth!)
    P.fillStrokeRounded(ctx, x + 17, y + 48, 10, 232, 3, woodShade, INK, 1.8);
    P.fillStrokeRounded(ctx, x + 76, y + 48, 10, 232, 3, woodShade, INK, 1.8);
    P.fillStrokeRounded(ctx, x + 18, y + 72, 66, 7, 2.5, woodShade, INK, 1.5);

    // Side angled wooden ladder rails & climbing steps (left side of tower)
    ctx.fillStyle = woodShade;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(x - 14, y + 276);
    ctx.lineTo(x + 8, y + 114);
    ctx.lineTo(x + 17, y + 114);
    ctx.lineTo(x - 5, y + 276);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Wooden ladder rungs spanning front tower posts
    for (let r = 0; r < 5; r++) {
      const ry = y + 128 + r * 31;
      P.fillStrokeRounded(ctx, x + 14, ry, 56, 9.5, 3, woodLight, INK, 1.75);
      ctx.fillStyle = woodShade;
      ctx.fillRect(x + 16, ry + 6, 52, 2.5);
    }

    // Main front oak support posts with wood-grain highlight
    [x + 6, x + 64].forEach(function (px) {
      P.fillStrokeRounded(ctx, px, y + 50, 12.5, 238, 3.5, woodMain, INK, 2.0);
      ctx.fillStyle = woodLight;
      ctx.fillRect(px + 2, y + 53, 3.5, 230);
      ctx.strokeStyle = 'rgba(92, 58, 32, 0.25)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(px + 8, y + 74); ctx.lineTo(px + 8, y + 185);
      ctx.moveTo(px + 6, y + 205); ctx.lineTo(px + 6, y + 272);
      ctx.stroke();
    });

    // Upper platform deck planks + wooden picket safety railing (matching concept art!)
    P.fillStrokeRounded(ctx, x + 1, y + 96, 84, 14, 4, woodMain, INK, 2.1);
    ctx.fillStyle = woodLight;
    ctx.fillRect(x + 4, y + 98, 78, 4);
    // Vertical safety balustrade pickets
    for (let bx = x + 19; bx <= x + 59; bx += 10) {
      P.fillStrokeRounded(ctx, bx, y + 66, 5.5, 30, 2, woodLight, INK, 1.45);
    }
    // Top horizontal railing beam with tiny bolt rivets
    P.fillStrokeRounded(ctx, x + 4, y + 61, 74, 8.5, 3.5, woodLight, INK, 1.9);
    ctx.fillStyle = woodDeep;
    [x + 12, x + 70].forEach(function (rx) {
      ctx.beginPath();
      ctx.arc(rx, y + 65.2, 1.7, 0, Math.PI * 2);
      ctx.arc(rx, y + 103, 1.7, 0, Math.PI * 2);
      ctx.fill();
    });

    // Charming scalloped coral-and-cream striped fabric canopy awning roof!
    const traceRoof = function () {
      ctx.beginPath();
      ctx.moveTo(x - 6, y + 48);
      ctx.lineTo(x + 16, y + 11);
      ctx.quadraticCurveTo(x + 44, y + 8, x + 72, y + 11);
      ctx.lineTo(x + 94, y + 48);
      ctx.closePath();
    };
    P.drawClippedShape(ctx, traceRoof, '#fbf4e6', INK, 2.2, function () {
      // Alternating coral-red & cream awning stripes
      ctx.fillStyle = '#e5775d';
      for (let i = 0; i < 6; i += 2) {
        const sx0 = x - 6 + i * 17;
        ctx.beginPath();
        ctx.moveTo(sx0 + 6, y + 8);
        ctx.lineTo(sx0 + 23, y + 8);
        ctx.lineTo(sx0 + 18, y + 50);
        ctx.lineTo(sx0, y + 50);
        ctx.closePath();
        ctx.fill();
      }
      // Warm sunlit soft shadow along right roof slope
      ctx.fillStyle = 'rgba(130, 62, 46, 0.14)';
      ctx.fillRect(x + 68, y + 8, 30, 44);
    });
    // Cute scalloped fabric valance scallops hanging along awning rim!
    const numScallops = 6;
    const scW = 100 / numScallops;
    for (let s = 0; s < numScallops; s++) {
      const scX = x - 6 + s * scW;
      ctx.fillStyle = s % 2 === 0 ? '#e5775d' : '#fbf4e6';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.moveTo(scX, y + 48);
      ctx.lineTo(scX + scW, y + 48);
      ctx.arc(scX + scW * 0.5, y + 48, scW * 0.5, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Glossy S-curved butter-yellow slide chute with raised 3D safety side rails!
    // Outer back rail & underside body
    ctx.fillStyle = '#e6af3c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(x + 73, y + 96);
    ctx.bezierCurveTo(x + 98, y + 104, x + 126, y + 216, x + 172, y + 264);
    ctx.quadraticCurveTo(x + 176, y + 278, x + 165, y + 283);
    ctx.lineTo(x + 132, y + 285);
    ctx.bezierCurveTo(x + 106, y + 236, x + 82, y + 134, x + 55, y + 114);
    ctx.quadraticCurveTo(x + 54, y + 100, x + 64, y + 97);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner glossy butter-yellow slide bed
    ctx.fillStyle = '#fbe07b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x + 69, y + 101);
    ctx.bezierCurveTo(x + 92, y + 112, x + 118, y + 220, x + 165, y + 268);
    ctx.lineTo(x + 142, y + 274);
    ctx.bezierCurveTo(x + 106, y + 226, x + 85, y + 126, x + 61, y + 108);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted near-side raised safety lip & exit foot
    ctx.fillStyle = '#f2be4c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(x + 57, y + 104);
    ctx.bezierCurveTo(x + 83, y + 116, x + 104, y + 226, x + 142, y + 270);
    ctx.lineTo(x + 142, y + 285);
    ctx.lineTo(x + 132, y + 285);
    ctx.bezierCurveTo(x + 96, y + 236, x + 76, y + 132, x + 55, y + 116);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Curved specular gloss highlight running down the sunny slide bed
    ctx.strokeStyle = 'rgba(255, 253, 240, 0.72)';
    ctx.lineWidth = 5.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 71, y + 114);
    ctx.bezierCurveTo(x + 94, y + 146, x + 116, y + 224, x + 150, y + 264);
    ctx.stroke();
    ctx.restore();
  }

  function drawPlaygroundSwing(ctx, pivotX, pivotY, swingAng) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    P.drawShadowEllipse(ctx, pivotX, 540, 82, 11, 0.20);

    const woodMain = '#c6915f';
    const woodLight = '#deb07e';
    const woodShade = '#a47247';
    const bracketCol = '#6688a8';
    const bracketHi = '#84a6c4';

    // Back splayed A-frame legs (drawn behind for real 3D storybook timber depth!)
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(pivotX - 38, pivotY + 4);
      ctx.lineTo(pivotX - 18, 526);
      ctx.moveTo(pivotX + 38, pivotY + 4);
      ctx.lineTo(pivotX + 20, 526);
    }, woodShade, 8.5, INK, 12.5, 'round', 'round');

    // Horizontal timber A-frame cross braces connecting front & back legs
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(pivotX - 60, 444);
      ctx.lineTo(pivotX - 24, 444);
      ctx.moveTo(pivotX + 25, 444);
      ctx.lineTo(pivotX + 61, 444);
    }, woodMain, 7.5, INK, 11.2, 'round');

    // Swinging braided hemp ropes & contoured coral swing seat (behind front legs, suspended from top bar)
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(swingAng);
    [-19, 19].forEach(function (rx) {
      // Coiled hemp rope wrap around the wooden crossbar
      P.fillStrokeRounded(ctx, rx - 4.2, -9.5, 8.4, 17, 3.5, '#d5b384', INK, 1.5);
      // Twisted hemp rope line
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rx, 6);
      ctx.lineTo(rx, 207);
      ctx.stroke();
      ctx.strokeStyle = '#d5b384';
      ctx.lineWidth = 3.0;
      ctx.stroke();
      // Braided rope texture notches
      ctx.strokeStyle = '#8b6844';
      ctx.lineWidth = 1.25;
      for (let ry = 14; ry < 204; ry += 10) {
        ctx.beginPath();
        ctx.moveTo(rx - 1.6, ry);
        ctx.lineTo(rx + 1.6, ry + 3.5);
        ctx.stroke();
      }
    });

    // Gently curved ergonomic coral-red swing seat (matching concept art!)
    ctx.fillStyle = '#c85b44';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-29, 208);
    ctx.quadraticCurveTo(0, 220, 29, 208);
    ctx.lineTo(29, 215);
    ctx.quadraticCurveTo(0, 227, -29, 215);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ea7b61';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-30, 206);
    ctx.quadraticCurveTo(0, 216, 30, 206);
    ctx.quadraticCurveTo(28, 214, 24, 215);
    ctx.quadraticCurveTo(0, 223, -24, 215);
    ctx.quadraticCurveTo(-28, 214, -30, 206);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Front splayed A-frame oak legs
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(pivotX - 44, pivotY + 2);
      ctx.lineTo(pivotX - 72, 536);
      ctx.moveTo(pivotX + 44, pivotY + 2);
      ctx.lineTo(pivotX + 74, 536);
    }, woodMain, 10.0, INK, 14.2, 'round', 'round');

    // Warm top timber crossbar with wood-grain highlight
    P.fillStrokeRounded(ctx, pivotX - 54, pivotY - 9, 108, 15, 4.5, woodMain, INK, 2.2);
    ctx.fillStyle = woodLight;
    ctx.fillRect(pivotX - 50, pivotY - 6.5, 100, 4.2);

    // Slate-blue steel corner gusset brackets with rivet bolts
    [
      [pivotX - 48, -1],
      [pivotX + 48, 1]
    ].forEach(function (br) {
      const bx = br[0];
      const dir = br[1];
      ctx.fillStyle = bracketCol;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.85;
      ctx.beginPath();
      ctx.moveTo(bx - dir * 8, pivotY - 10);
      ctx.lineTo(bx + dir * 9, pivotY - 10);
      ctx.lineTo(bx + dir * 13, pivotY + 18);
      ctx.lineTo(bx - dir * 4, pivotY + 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = bracketHi;
      ctx.fillRect(bx - 3, pivotY - 7, 5, 22);
      // Tiny metal rivets
      ctx.fillStyle = '#dce6f0';
      ctx.beginPath();
      ctx.arc(bx + dir * 1, pivotY - 2, 1.8, 0, Math.PI * 2);
      ctx.arc(bx + dir * 3, pivotY + 11, 1.8, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  function drawSandbox(ctx, x, y, w) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    P.drawShadowEllipse(ctx, x + w * 0.5, y + 73, w * 0.54, 12, 0.22);

    const woodFront = '#c38c5a';
    const woodTop = '#dca974';
    const woodInner = '#9c6c42';
    const sandLight = '#f9e5b9';
    const sandMid = '#eed197';
    const sandShade = '#d9b573';

    // Outer perspective wooden sandbox box (back rim + interior sand basin)
    P.fillStrokeRounded(ctx, x - 4, y - 2, w + 8, 72, 9, woodFront, INK, 2.3);
    // Warm top beveled timber rim ledge
    P.fillStrokeRounded(ctx, x - 6, y - 5, w + 12, 18, 6, woodTop, INK, 2.1);
    // Recessed dark timber inner wall
    P.fillStrokeRounded(ctx, x + 7, y + 6, w - 14, 46, 6, woodInner, INK, 1.8);

    // Rich sunlit golden sand basin with sculpted ripples & subtle speckles
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.roundRect(x + 9, y + 12, w - 18, 40, 5);
    }, sandLight, INK, 1.5, function () {
      ctx.fillStyle = sandMid;
      ctx.beginPath();
      ctx.ellipse(x + w * 0.5, y + 48, w * 0.52, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      // Soft curved sand dune ripples
      ctx.strokeStyle = sandShade;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 18, y + 36); ctx.quadraticCurveTo(x + 42, y + 31, x + 64, y + 37);
      ctx.moveTo(x + 68, y + 44); ctx.quadraticCurveTo(x + 95, y + 38, x + w - 16, y + 44);
      ctx.stroke();
      // Tiny warm sand grain dots
      ctx.fillStyle = '#cfa763';
      [[24, 24], [38, 42], [54, 28], [86, 30], [104, 46], [116, 26]].forEach(function (pt) {
        ctx.beginPath();
        ctx.arc(x + pt[0], y + pt[1], 1.2, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    // Front wooden board plank seam, wood grain & corner nail dots
    ctx.strokeStyle = 'rgba(92, 58, 32, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 58); ctx.lineTo(x + w - 6, y + 58);
    ctx.moveTo(x + 22, y + 63); ctx.lineTo(x + 68, y + 63);
    ctx.stroke();
    ctx.fillStyle = '#6b472a';
    [[x + 4, y + 59], [x + w - 4, y + 59], [x + 4, y + 65], [x + w - 4, y + 65]].forEach(function (nail) {
      ctx.beginPath();
      ctx.arc(nail[0], nail[1], 1.4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Sculpted fairytale 3-tower crenellated sandcastle! (matching concept art!)
    const cx = x + w * 0.50;
    const drawTower = function (tx, ty, tw, th, crenels) {
      // Soft tower cylinder with sunlit left & warm shaded right
      P.drawClippedShape(ctx, function () {
        ctx.beginPath();
        ctx.moveTo(tx - tw * 0.5, ty + th);
        ctx.lineTo(tx - tw * 0.46, ty);
        ctx.lineTo(tx + tw * 0.46, ty);
        ctx.lineTo(tx + tw * 0.5, ty + th);
        ctx.closePath();
      }, sandLight, INK, 1.75, function () {
        ctx.fillStyle = sandMid;
        ctx.fillRect(tx, ty - 2, tw * 0.6, th + 6);
        ctx.fillStyle = sandShade;
        ctx.fillRect(tx + tw * 0.22, ty - 2, tw * 0.4, th + 6);
      });
      // Crenellated battlement crown rim
      const crownW = tw + 4;
      const merlonW = crownW / (crenels * 2 - 1);
      ctx.fillStyle = sandLight;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tx - crownW * 0.5, ty + 3);
      ctx.lineTo(tx - crownW * 0.5, ty - 5);
      for (let i = 0; i < crenels; i++) {
        const mx = tx - crownW * 0.5 + i * merlonW * 2;
        ctx.lineTo(mx, ty - 5);
        ctx.lineTo(mx + merlonW, ty - 5);
        if (i < crenels - 1) {
          ctx.lineTo(mx + merlonW, ty - 1);
          ctx.lineTo(mx + merlonW * 2, ty - 1);
        }
      }
      ctx.lineTo(tx + crownW * 0.5, ty + 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    // Soft sand mound base under castle
    ctx.fillStyle = sandMid;
    ctx.beginPath();
    ctx.ellipse(cx, y + 23, 38, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tall central keep tower
    drawTower(cx, y - 34, 24, 52, 3);
    // Flanking left & right crenellated turrets
    drawTower(cx - 21, y - 16, 17, 36, 3);
    drawTower(cx + 21, y - 16, 17, 36, 3);
    // Connecting front castle curtain wall
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.roundRect(cx - 17, y - 7, 34, 28, 2);
    }, sandLight, INK, 1.75, function () {
      ctx.fillStyle = sandMid;
      ctx.fillRect(cx + 4, y - 8, 16, 32);
    });
    // Tiny arched castle windows + central recessed arched doorway
    ctx.fillStyle = '#9c7442';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.25;
    [[cx, y - 22, 4.5, 7], [cx - 21, y - 4, 3.6, 5.5], [cx + 21, y - 4, 3.6, 5.5]].forEach(function (win) {
      P.archPath(ctx, win[0] - win[2] * 0.5, win[1], win[2], win[3], win[2] * 0.5);
      ctx.fill();
      ctx.stroke();
    });
    ctx.fillStyle = '#8b6336';
    P.archPath(ctx, cx - 6.5, y + 4, 13, 17, 6.5);
    ctx.fill();
    ctx.stroke();

    // Fluttering coral pennant flag perched atop central sandcastle keep!
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, y - 39);
    ctx.lineTo(cx, y - 59);
    ctx.stroke();
    ctx.fillStyle = '#e57258';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, y - 58);
    ctx.quadraticCurveTo(cx + 9, y - 61, cx + 17, y - 55);
    ctx.quadraticCurveTo(cx + 10, y - 49, cx, y - 48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tilted mint-green sand pail brimming with golden sand + wire bail handle (left side)
    ctx.save();
    ctx.translate(x + 22, y + 18);
    ctx.rotate(-0.14);
    ctx.fillStyle = '#82bfa5';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-11, -10);
    ctx.lineTo(11, -10);
    ctx.lineTo(8.5, 11);
    ctx.quadraticCurveTo(0, 13.5, -8.5, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Sand mound peeking in top of bucket
    ctx.fillStyle = sandLight;
    ctx.beginPath();
    ctx.ellipse(0, -10, 10.5, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Rim & curved wire bail handle
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -6, 10.5, 0.12, Math.PI - 0.12, false);
    ctx.stroke();
    ctx.restore();

    // Cute coral-red plastic sand shovel with D-grip handle stuck jauntily in right sand!
    ctx.save();
    ctx.translate(x + w - 18, y + 14);
    ctx.rotate(0.24);
    // Shovel blade tucked into sand
    P.fillStrokeRounded(ctx, -6.5, 2, 13, 14, 4, '#e57258', INK, 1.6);
    // Shovel shaft
    P.fillStrokeRounded(ctx, -2.0, -16, 4.0, 20, 1.5, '#e57258', INK, 1.45);
    // D-grip handle at top
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-5.5, -16);
    ctx.lineTo(5.5, -16);
    ctx.lineTo(4.2, -23);
    ctx.lineTo(-4.2, -23);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = '#e57258';
    ctx.lineWidth = 2.1;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawArtPaperStack(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    ctx.save();
    ctx.translate(cx, cy);
    if (scale && scale !== 1) ctx.scale(scale, scale);

    // Soft cast shadow on shelf
    ctx.fillStyle = 'rgba(59, 46, 53, 0.18)';
    ctx.beginPath();
    ctx.ellipse(2, 24, 44, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stacked fanned thick cream drawing paper layers (matching concept art!)
    const sheets = [
      { ox: -3, oy: 7, rot: -0.04, fill: '#ebe0cc' },
      { ox: 2, oy: 4, rot: 0.03, fill: '#f4ebda' },
      { ox: -1, oy: 1, rot: -0.015, fill: '#faf4e8' }
    ];
    sheets.forEach(function (sh) {
      ctx.save();
      ctx.translate(sh.ox, sh.oy);
      ctx.rotate(sh.rot);
      ctx.fillStyle = sh.fill;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(-34, -15);
      ctx.lineTo(30, -18);
      ctx.lineTo(36, 15);
      ctx.lineTo(-30, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Top sheet with gently curled bottom-right corner & warm paper shading
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-32, -19);
    ctx.quadraticCurveTo(0, -20, 31, -18);
    ctx.lineTo(34, 6);
    ctx.quadraticCurveTo(28, 13, 19, 14);
    ctx.lineTo(-30, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle curled paper page dog-ear flap + tiny shadow underneath
    ctx.fillStyle = 'rgba(130, 108, 86, 0.20)';
    ctx.beginPath();
    ctx.moveTo(19, 14);
    ctx.lineTo(34, 15);
    ctx.lineTo(34, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2e8d5';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.moveTo(19, 14);
    ctx.quadraticCurveTo(23, 6, 25, 4);
    ctx.quadraticCurveTo(30, 7, 34, 6);
    ctx.quadraticCurveTo(28, 12, 19, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cute sharpened yellow wooden pencil resting diagonally beside the paper stack!
    ctx.save();
    ctx.translate(34, 4);
    ctx.rotate(0.68);
    // Pink eraser + metallic ferrule
    ctx.fillStyle = '#f1a0a8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-3.2, -23, 6.4, 5.5, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d3d9df';
    ctx.fillRect(-3.2, -18, 6.4, 3.8);
    ctx.strokeRect(-3.2, -18, 6.4, 3.8);
    // Hexagonal golden-yellow pencil barrel
    ctx.fillStyle = '#f4c654';
    ctx.fillRect(-3.2, -14.2, 6.4, 24);
    ctx.fillStyle = '#e2ae39';
    ctx.fillRect(0.6, -14.2, 2.6, 24);
    ctx.strokeRect(-3.2, -14.2, 6.4, 24);
    // Sharpened wood cone & dark graphite tip
    ctx.fillStyle = '#f2d9b6';
    ctx.beginPath();
    ctx.moveTo(-3.2, 9.8);
    ctx.lineTo(3.2, 9.8);
    ctx.lineTo(0, 19);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.moveTo(-1.3, 15.2);
    ctx.lineTo(1.3, 15.2);
    ctx.lineTo(0, 19);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawCrayonBox(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    ctx.save();
    ctx.translate(cx, cy);
    if (scale && scale !== 1) ctx.scale(scale, scale);

    // Soft shadow on shelf
    ctx.fillStyle = 'rgba(59, 46, 53, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 24, 36, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Open hinged top lid flipped open behind the crayons!
    ctx.fillStyle = '#e8b94f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-30, -14);
    ctx.lineTo(-24, -31);
    ctx.quadraticCurveTo(0, -33, 27, -30);
    ctx.lineTo(32, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Lighter inner cardboard lining of open lid
    ctx.fillStyle = '#f8dfa0';
    ctx.beginPath();
    ctx.moveTo(-27, -15);
    ctx.lineTo(-22, -27);
    ctx.lineTo(24, -26);
    ctx.lineTo(29, -15);
    ctx.closePath();
    ctx.fill();

    // Six colorful wax crayons with sharpened conical tips & paper wrappers!
    const crayons = [
      { x: -23, col: '#e36b5b', dark: '#c24f40', h: 0 },
      { x: -13.8, col: '#f29c4b', dark: '#d47c2e', h: 2 },
      { x: -4.6, col: '#f7d55c', dark: '#d8b236', h: 1 },
      { x: 4.6, col: '#78ba8d', dark: '#589a6e', h: 2.5 },
      { x: 13.8, col: '#6aa4cf', dark: '#4c84ad', h: 0.5 },
      { x: 23, col: '#a985cc', dark: '#8864ad', h: -1 }
    ];
    crayons.forEach(function (cr) {
      const topY = -26 - cr.h;
      ctx.save();
      ctx.translate(cr.x, 0);
      // Conical sharpened wax tip
      ctx.fillStyle = cr.col;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-3.9, topY + 8);
      ctx.lineTo(-1.8, topY);
      ctx.lineTo(1.8, topY);
      ctx.lineTo(3.9, topY + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cylindrical crayon body + paper wrapper sleeve
      ctx.fillStyle = cr.col;
      ctx.fillRect(-4.1, topY + 8, 8.2, 24);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.30)';
      ctx.fillRect(-3.2, topY + 9, 2.2, 20);
      ctx.fillStyle = cr.dark;
      ctx.fillRect(-4.1, topY + 12, 8.2, 2.4);
      ctx.fillRect(-4.1, topY + 17, 8.2, 1.8);
      ctx.strokeRect(-4.1, topY + 8, 8.2, 24);
      ctx.restore();
    });

    // Sunny-yellow cardboard box front with charming scalloped cutout window!
    ctx.fillStyle = '#f8d269';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-31, -13);
    ctx.quadraticCurveTo(0, -1.5, 31, -13);
    ctx.lineTo(31, 20);
    ctx.quadraticCurveTo(31, 23, 27, 23);
    ctx.lineTo(-27, 23);
    ctx.quadraticCurveTo(-31, 23, -31, 20);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    // Subtle warm side & bottom cel-shading on box
    ctx.fillStyle = '#e7b64a';
    ctx.fillRect(19, -15, 16, 42);
    ctx.fillRect(-32, 16, 66, 10);
    // Crisp decorative rainbow stripe accent on lower front box
    ctx.fillStyle = 'rgba(255, 250, 235, 0.55)';
    ctx.fillRect(-26, 6, 52, 7);
    ctx.restore();
    // Re-trace outer box silhouette cleanly!
    ctx.beginPath();
    ctx.moveTo(-31, -13);
    ctx.quadraticCurveTo(0, -1.5, 31, -13);
    ctx.lineTo(31, 20);
    ctx.quadraticCurveTo(31, 23, 27, 23);
    ctx.lineTo(-27, 23);
    ctx.quadraticCurveTo(-31, 23, -31, 20);
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
  }

  function drawArrowBoard(ctx, cx, topY, dir, bodyLen, tipLen, color, label, textOffset) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const tilt = dir < 0 ? -0.025 : 0.025;
    ctx.save();
    ctx.translate(cx, topY + 20);
    ctx.rotate(tilt);

    const tracePlank = function () {
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(dir * bodyLen, -20);
      ctx.lineTo(dir * (bodyLen + tipLen), 0);
      ctx.lineTo(dir * bodyLen, 20);
      ctx.lineTo(0, 20);
      ctx.closePath();
    };
    P.drawClippedShape(ctx, tracePlank, color, INK, 2.2, function () {
      // Soft top highlight & lower wood bevel shade
      ctx.fillStyle = 'rgba(255, 255, 255, 0.20)';
      ctx.fillRect(Math.min(0, dir * (bodyLen + tipLen)), -20, bodyLen + tipLen, 7);
      ctx.fillStyle = 'rgba(44, 30, 26, 0.16)';
      ctx.fillRect(Math.min(0, dir * (bodyLen + tipLen)), 13, bodyLen + tipLen, 9);
      // Subtle wood grain strokes
      ctx.strokeStyle = 'rgba(44, 30, 26, 0.16)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(dir * 10, -8); ctx.lineTo(dir * (bodyLen - 6), -8);
      ctx.moveTo(dir * 16, 10); ctx.lineTo(dir * (bodyLen + 4), 10);
      ctx.stroke();
    });

    ctx.fillStyle = '#fffaf0';
    ctx.font = '800 16px ' + C.FONT_FAMILY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, dir * textOffset, 1);
    ctx.restore();
  }

  function drawSignpost(ctx, cx, bottomY) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    P.drawShadowEllipse(ctx, cx, bottomY + 1, 40, 9, 0.22);

    // Warm textured oak timber post with beveled top & wood grain
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.roundRect(cx - 10, bottomY - 196, 20, 196, 4);
    }, '#b88558', INK, 2.2, function () {
      ctx.fillStyle = '#cfa071';
      ctx.fillRect(cx - 10, bottomY - 196, 6, 196);
      ctx.fillStyle = '#966740';
      ctx.fillRect(cx + 4, bottomY - 196, 8, 196);
      ctx.strokeStyle = 'rgba(72, 46, 28, 0.26)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx - 2, bottomY - 188); ctx.lineTo(cx - 2, bottomY - 82);
      ctx.moveTo(cx + 2, bottomY - 110); ctx.lineTo(cx + 2, bottomY - 10);
      ctx.stroke();
    });

    // Painted wooden arrow boards with warm rivets
    drawArrowBoard(ctx, cx, bottomY - 180, -1, 80, 20, '#6898bf', '← C 区', 45);
    drawArrowBoard(ctx, cx, bottomY - 128, 1, 82, 20, '#e3745b', 'D 区 →', 46);

    // Brass mounting bolts on post
    [bottomY - 166, bottomY - 154, bottomY - 114, bottomY - 102].forEach(function (by) {
      ctx.fillStyle = '#f2c361';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, by, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Cute grass blades & two tiny white meadow daisies at signpost base (matching concept art!)
    ctx.strokeStyle = '#5e9c58';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 20, bottomY); ctx.quadraticCurveTo(cx - 24, bottomY - 12, cx - 28, bottomY - 16);
    ctx.moveTo(cx - 14, bottomY); ctx.quadraticCurveTo(cx - 16, bottomY - 14, cx - 12, bottomY - 20);
    ctx.moveTo(cx + 12, bottomY); ctx.quadraticCurveTo(cx + 14, bottomY - 13, cx + 19, bottomY - 18);
    ctx.moveTo(cx + 20, bottomY); ctx.quadraticCurveTo(cx + 24, bottomY - 10, cx + 28, bottomY - 12);
    ctx.stroke();
    [[cx - 22, bottomY - 15], [cx + 21, bottomY - 16]].forEach(function (fl) {
      P.drawFlower(ctx, fl[0], fl[1], {
        petals: 5, dist: 3.4, rx: 2.3, ry: 1.7, petalColor: '#fffdf7', centerColor: '#f6cb52', centerR: 1.9
      });
    });

    ctx.restore();
  }

  function drawPottedPlant(ctx, x, y, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(x, y);
    if (scale && scale !== 1) ctx.scale(scale, scale);

    // Tapered terracotta ceramic planter pot with thick rim & cel-shading
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-17, 2);
      ctx.lineTo(17, 2);
      ctx.lineTo(12.5, 34);
      ctx.quadraticCurveTo(0, 38, -12.5, 34);
      ctx.closePath();
    }, '#d9835f', INK, 2.0, function () {
      ctx.fillStyle = '#bf6a47';
      ctx.fillRect(5, 0, 14, 40);
      ctx.fillStyle = 'rgba(255, 235, 220, 0.30)';
      ctx.fillRect(-13, 6, 5, 24);
    });
    P.fillStrokeRounded(ctx, -20, -4, 40, 8.5, 3.5, '#e69470', INK, 1.9);

    // Rich dark soil bed
    ctx.fillStyle = '#6c4f3d';
    ctx.beginPath();
    ctx.ellipse(0, -4, 15.5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lush layered heart-shaped glossy indoor leaves with delicate veins!
    const leaves = [
      [-17, -14, -0.88, 12, 7.2, '#5a9957'],
      [17, -14, 0.88, 12, 7.2, '#5a9957'],
      [-11, -24, -0.45, 13, 7.8, '#6eb065'],
      [11, -23, 0.48, 12.5, 7.5, '#6eb065'],
      [0, -30, 0.0, 13.5, 8.0, '#80c273'],
      [-5, -16, -0.22, 10.5, 6.4, '#88c97b'],
      [6, -15, 0.24, 10.2, 6.2, '#7bc06f']
    ];
    leaves.forEach(function (lf) {
      ctx.save();
      ctx.translate(lf[0], lf[1]);
      ctx.rotate(lf[2]);
      ctx.fillStyle = lf[5];
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.55;
      ctx.beginPath();
      ctx.moveTo(0, lf[3] * 0.72);
      ctx.bezierCurveTo(-lf[4] * 1.15, lf[3] * 0.15, -lf[4] * 0.85, -lf[3] * 0.55, 0, -lf[3] * 0.92);
      ctx.bezierCurveTo(lf[4] * 0.85, -lf[3] * 0.55, lf[4] * 1.15, lf[3] * 0.15, 0, lf[3] * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(38, 72, 34, 0.36)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(0, lf[3] * 0.55); ctx.lineTo(0, -lf[3] * 0.68);
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }

  function drawStorybook(ctx, cx, cy, scale, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const o = opts || {};
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    if (s !== 1) ctx.scale(s, s);

    if (o.onGround) {
      P.drawShadowEllipse(ctx, 0, 15, 32, 8.5, 0.24);
      ctx.rotate(-0.16);
    }

    // Notched coral silk bookmark ribbon peeking out bottom
    ctx.fillStyle = '#e5725a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(3, 18);
    ctx.lineTo(11, 18);
    ctx.lineTo(11, 32);
    ctx.lineTo(7, 27.5);
    ctx.lineTo(3, 32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Layered cream page block along right & bottom edge
    P.fillStrokeRounded(ctx, -17, -23, 40, 44, 4, '#fffcf2', INK, 2.0);
    ctx.strokeStyle = 'rgba(130, 110, 88, 0.38)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-12, 16.5); ctx.lineTo(20, 16.5);
    ctx.moveTo(-12, 19); ctx.lineTo(20, 19);
    ctx.moveTo(19, -20); ctx.lineTo(19, 17);
    ctx.moveTo(21, -19); ctx.lineTo(21, 16);
    ctx.stroke();

    // Soft sky-blue hardcover with subtle watercolor sheen & golden corner protectors!
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.roundRect(-20, -26, 38, 44, 5);
    }, '#6ea9d6', INK, 2.1, function () {
      ctx.fillStyle = '#8cc2e8';
      ctx.beginPath();
      ctx.ellipse(-2, -12, 22, 16, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(42, 74, 108, 0.16)';
      ctx.fillRect(-20, 11, 40, 8);
      // Golden metallic corner protectors (matching concept art!)
      ctx.fillStyle = '#f2c35a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      // Top-right corner
      ctx.beginPath();
      ctx.moveTo(8, -26); ctx.lineTo(18, -26); ctx.lineTo(18, -16);
      ctx.quadraticCurveTo(12, -20, 8, -26);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Bottom-right corner
      ctx.beginPath();
      ctx.moveTo(8, 18); ctx.lineTo(18, 18); ctx.lineTo(18, 8);
      ctx.quadraticCurveTo(12, 12, 8, 18);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    });

    // Raised ribbed golden fabric book spine on left
    P.fillStrokeRounded(ctx, -20, -26, 10.5, 44, 4, '#f0be52', INK, 2.0);
    ctx.fillStyle = '#fae094';
    ctx.fillRect(-17.8, -23, 3.2, 38);
    ctx.strokeStyle = 'rgba(130, 90, 26, 0.42)';
    ctx.lineWidth = 1.2;
    [-16, -4, 8].forEach(function (ry) {
      ctx.beginPath(); ctx.moveTo(-19.5, ry); ctx.lineTo(-10, ry); ctx.stroke();
    });

    // Soft pastel rainbow arc on cover
    const rbx = 3.5;
    const rby = 5;
    [
      [11.2, '#e87860'],
      [8.6, '#f6cf66'],
      [6.0, '#7fc29b'],
      [3.6, '#a592d6']
    ].forEach(function (arc) {
      ctx.strokeStyle = arc[1];
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(rbx, rby, arc[0], Math.PI, 0, false);
      ctx.stroke();
    });

    // Golden four-point sparkles around rainbow
    P.drawFourPointStar(ctx, 3.5, -13, 5.2, '#ffe582');
    P.drawFourPointStar(ctx, -4.5, -6, 3.2, '#fff0ad');
    P.drawFourPointStar(ctx, 12.5, -4, 3.0, '#fff0ad');

    ctx.restore();
  }

  /**
   * Level 4 royal starry-night bedtime storybook (single source of truth for
   * bookshelf display, Lydia's hand, and Mom reading bedtime story).
   */
  function drawBedtimeStorybook(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    if (s !== 1) ctx.scale(s, s);

    // Coral ribbon bookmark peeking out bottom
    ctx.fillStyle = '#e06d53';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(4, 24); ctx.lineTo(10, 24); ctx.lineTo(10, 31); ctx.lineTo(7, 28.5); ctx.lineTo(4, 31);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Cream page block thickness on right edge
    P.fillStrokeRounded(ctx, -16, -24, 36, 48, 3, '#fff9eb', INK, 1.5);

    // Royal starry-night front cover facing forward
    const cv = ctx.createLinearGradient(-18, -25, 16, 23);
    cv.addColorStop(0, '#4c4696');
    cv.addColorStop(1, '#2f2964');
    P.fillStrokeRounded(ctx, -19, -25, 35, 49, 3.5, cv, INK, 1.8);

    // Golden spine strip & delicate gilded frame border
    ctx.fillStyle = '#e8b954';
    ctx.fillRect(-18, -24, 5, 47);
    ctx.strokeStyle = '#f2ce74';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-11.5, -20.5, 24, 40);

    // Cover illustration: glowing crescent moon & golden stars
    P.drawCrescentMoon(ctx, 1, -4, 7.2, { fill: '#ffe985', glowColor: 'rgba(255, 232, 132, 0.45)', glowRadius: 14 });
    P.drawFourPointStar(ctx, -6, 9, 3.8, '#fff5c4');
    P.drawFourPointStar(ctx, 7, 11, 3.2, '#ffd670');
    P.drawFourPointStar(ctx, 6, -14, 2.8, '#fff5c4');
    ctx.restore();
  }

  /**
   * Level 4 stacked family dinner tableware (porcelain plates, nested pastel bowls & chopsticks).
   */
  function drawStackedTableware(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    if (s !== 1) ctx.scale(s, s);
    // Stacked porcelain dinner plates at base
    [0, -4.5].forEach(function (py, idx) {
      ctx.fillStyle = idx === 0 ? '#f4ebe0' : '#fffdf8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, py + 7, 23 - idx * 2, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    // Nested pastel ceramic bowls
    [
      { y: -3, r: 16, col: '#dcebe2', band: '#8db49c' },
      { y: -11, r: 13.5, col: '#fde3d8', band: '#e07a5f' }
    ].forEach(function (b) {
      ctx.fillStyle = b.col;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, b.y, b.r, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fffdf8';
      ctx.beginPath();
      ctx.ellipse(0, b.y, b.r, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = b.band;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-b.r + 3, b.y + 5.5);
      ctx.quadraticCurveTo(0, b.y + 8.5, b.r - 3, b.y + 5.5);
      ctx.stroke();
    });
    // Tapered wooden chopsticks resting neatly across top
    ctx.strokeStyle = '#926440';
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-22, -13); ctx.lineTo(22, -20);
    ctx.moveTo(-21, -9); ctx.lineTo(23, -15);
    ctx.stroke();
    ctx.restore();
  }

  function drawWarmMilkCup(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    if (s !== 1) ctx.scale(s, s);
    P.fillStrokeRounded(ctx, -7, -8, 14, 16, 4, '#fff7ec', INK, 1.6);
    ctx.fillStyle = '#f2b8a2';
    ctx.fillRect(-5.5, -1, 11, 3.5);
    ctx.restore();
  }

  function drawHoneyJar(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    if (s !== 1) ctx.scale(s, s);
    P.fillStrokeRounded(ctx, -9, -9, 18, 18, 5, '#f6c851', INK, 1.6);
    P.fillStrokeRounded(ctx, -10, -12, 20, 5, 2.5, '#e07a5f', INK, 1.4);
    ctx.restore();
  }

  function drawDreamFeather(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    if (s !== 1) ctx.scale(s, s);
    ctx.rotate(-0.45);
    ctx.fillStyle = '#e8d4ff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, -4, 5.5, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawCloudPillow(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    if (s !== 1) ctx.scale(s, s);
    const pg = ctx.createRadialGradient(-3, -4, 2, 0, 2, 16);
    pg.addColorStop(0, '#ffffff');
    pg.addColorStop(0.7, '#f2f0fa');
    pg.addColorStop(1, '#d5d0e8');
    ctx.fillStyle = pg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-11, 5);
    ctx.bezierCurveTo(-16, 4, -16, -4, -10, -5);
    ctx.bezierCurveTo(-8, -11, 0, -12, 4, -7);
    ctx.bezierCurveTo(10, -10, 16, -5, 14, 1);
    ctx.bezierCurveTo(16, 6, 10, 9, 4, 8);
    ctx.bezierCurveTo(-1, 10, -8, 9, -11, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#9c72c8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-2, -9);
    ctx.quadraticCurveTo(3, 0, 2, 8);
    ctx.stroke();
    ctx.fillStyle = '#c49cf0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(-2.5, -5, 4.2, 2.5, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(4.5, -4, 4.2, 2.5, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe078';
    ctx.beginPath(); ctx.arc(1.2, -2, 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawStarWindchime(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    if (s !== 1) ctx.scale(s, s);
    ctx.fillStyle = '#9be2fa';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -6, 8, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#6ec6e6';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-4, -5); ctx.lineTo(-4, 7);
    ctx.moveTo(0, -5); ctx.lineTo(0, 10);
    ctx.moveTo(4, -5); ctx.lineTo(4, 7);
    ctx.stroke();
    ctx.restore();
  }

  function drawGoldHairRibbon(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    if (s !== 1) ctx.scale(s, s);
    ctx.fillStyle = '#f8cb53';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(-5, 0, 6, 4, -0.3, 0, Math.PI * 2);
    ctx.ellipse(5, 0, 6, 4, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawHeldCrayonsBox(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    if (s !== 1) ctx.scale(s, s);
    P.fillStrokeRounded(ctx, -11, -6, 22, 18, 3, '#f2b84b', INK, 1.6);
    ctx.fillStyle = '#e06d53';
    ctx.fillRect(-8, -12, 4, 8);
    ctx.fillStyle = '#6f9e85';
    ctx.fillRect(-2, -14, 4, 10);
    ctx.fillStyle = '#5d86ad';
    ctx.fillRect(4, -11, 4, 7);
    ctx.restore();
  }

  function drawHeldDrawingPaper(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const s = scale || 1;
    ctx.save();
    ctx.translate(cx, cy);
    if (s !== 1) ctx.scale(s, s);
    P.fillStrokeRounded(ctx, -11, -13, 22, 26, 2, '#fffdf8', INK, 1.6);
    ctx.restore();
  }

  function drawBoardingPass(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const s = scale != null ? scale : 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    // Crisp cream airline boarding pass with sky-blue header, gold seat bar & stub tear line
    P.fillStrokeRounded(ctx, -14, -10, 28, 18, 3.2, '#fffdf5', INK, 1.6);
    ctx.fillStyle = '#4aa8e0';
    ctx.fillRect(-13, -9, 26, 5.2);
    // Warm gold gate/seat block
    ctx.fillStyle = '#f2b84b';
    ctx.fillRect(-10, -1, 11, 3.6);
    // Perforated stub dotted line on right side
    ctx.strokeStyle = 'rgba(72, 92, 118, 0.55)';
    ctx.lineWidth = 1.1;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(6, -8.5);
    ctx.lineTo(6, 7);
    ctx.stroke();
    ctx.setLineDash([]);
    // Tiny dark barcode ticks on bottom left
    ctx.fillStyle = '#415166';
    ctx.fillRect(-10, 4.2, 2.0, 2.4);
    ctx.fillRect(-6.8, 4.2, 1.4, 2.4);
    ctx.fillRect(-4.2, 4.2, 2.4, 2.4);
    ctx.fillRect(-0.6, 4.2, 1.6, 2.4);
    ctx.restore();
  }

  /**
   * Canonical Single Source of Truth linking world-pickable items and in-hand items.
   * Both scene props and character hand renderers resolve through this registry so
   * an item picked up from a scene ALWAYS matches what appears in Lydia's / NPC's hand.
   */
  const ITEM_PRIORITY = [
    'boardingPass',
    'tableware',
    'milk',
    'honey',
    'feather',
    'cloudPillow',
    'windchime',
    'hairRibbon',
    'artwork',
    'ball',
    'bedtimeBook',
    'storybook',
    'lunch',
    'crayons',
    'paper'
  ];

  const ITEMS = {
    boardingPass: {
      draw: drawBoardingPass,
      hand: { ox: 10, oy: -4, scale: 1.0, swayAmp: -0.06, restRot: -0.20 }
    },
    tableware: {
      draw: drawStackedTableware,
      hand: { ox: 10, oy: 4, scale: 0.62, swayAmp: -0.05, restRot: 0 }
    },
    milk: {
      draw: drawWarmMilkCup,
      hand: { ox: 7, oy: 1, scale: 1.0, swayAmp: 0, restRot: 0 }
    },
    honey: {
      draw: drawHoneyJar,
      hand: { ox: 8, oy: 2, scale: 1.0, swayAmp: 0, restRot: 0 }
    },
    feather: {
      draw: drawDreamFeather,
      hand: { ox: 8, oy: -2, scale: 1.0, swayAmp: 0, restRot: 0 }
    },
    cloudPillow: {
      draw: drawCloudPillow,
      hand: { ox: 10, oy: 2, scale: 1.0, swayAmp: -0.08, restRot: -0.06 }
    },
    windchime: {
      draw: drawStarWindchime,
      hand: { ox: 8, oy: 4, scale: 1.0, swayAmp: 0, restRot: 0 }
    },
    hairRibbon: {
      draw: drawGoldHairRibbon,
      hand: { ox: 8, oy: 1, scale: 1.0, swayAmp: 0, restRot: 0 }
    },
    artwork: {
      draw: drawSunflowerPainting,
      hand: { ox: 16, oy: -8, scale: 0.48, swayAmp: 0, restRot: 0 }
    },
    ball: {
      draw: function (ctx, cx, cy, scale) {
        drawBall(ctx, cx, cy, 15 * (scale || 1));
      },
      hand: { ox: 10, oy: 2, scale: 1.0, swayAmp: 0, restRot: 0 }
    },
    bedtimeBook: {
      draw: drawBedtimeStorybook,
      hand: { ox: 9, oy: 3, scale: 0.62, swayAmp: -0.07, restRot: -0.06 }
    },
    storybook: {
      draw: drawStorybook,
      hand: { ox: 8, oy: 4, scale: 0.56, swayAmp: -0.07, restRot: -0.06 }
    },
    lunch: {
      draw: drawLunchBox,
      hand: { ox: 4, oy: 15, scale: 0.42, swayAmp: -0.09, restRot: 0 }
    },
    crayons: {
      draw: drawHeldCrayonsBox,
      hand: { ox: 8, oy: 2, scale: 1.0, swayAmp: 0, restRot: 0 }
    },
    paper: {
      draw: drawHeldDrawingPaper,
      hand: { ox: 7, oy: 5, scale: 1.0, swayAmp: 0, restRot: 0 }
    }
  };

  function resolveHeldItemId(items) {
    if (!items) return null;
    if (items.heldItem && ITEMS[items.heldItem]) {
      return items.heldItem;
    }
    for (let i = 0; i < ITEM_PRIORITY.length; i++) {
      const id = ITEM_PRIORITY[i];
      if (items[id]) return id;
    }
    return null;
  }

  function drawItem(ctx, itemId, cx, cy, scale, opts) {
    const spec = ITEMS[itemId];
    if (!spec || typeof spec.draw !== 'function') return false;
    spec.draw(ctx, cx, cy, scale != null ? scale : 1, opts);
    return true;
  }

  function drawHeldItem(ctx, itemId, hx, hy, opts) {
    const spec = ITEMS[itemId];
    if (!spec || typeof spec.draw !== 'function') return false;
    const o = opts || {};
    const h = spec.hand || { ox: 8, oy: 2, scale: 1, swayAmp: 0, restRot: 0 };
    ctx.save();
    ctx.translate(hx + h.ox, hy + h.oy);
    const rot = o.walking && h.swayAmp
      ? Math.sin(o.walkPhase || 0) * h.swayAmp
      : (h.restRot || 0);
    if (rot) ctx.rotate(rot);
    spec.draw(ctx, 0, 0, h.scale || 1, o);
    ctx.restore();
    return true;
  }

  window.LydiaGame.Art.Props = {
    ITEMS: ITEMS,
    resolveHeldItemId: resolveHeldItemId,
    drawItem: drawItem,
    drawHeldItem: drawHeldItem,
    drawBoardingPass: drawBoardingPass,
    drawBackpack: drawBackpack,
    drawBackpackSide: drawBackpackSide,
    drawLunchBox: drawLunchBox,
    drawStorybook: drawStorybook,
    drawBedtimeStorybook: drawBedtimeStorybook,
    drawStackedTableware: drawStackedTableware,
    drawSunflowerPainting: drawSunflowerPainting,
    drawBall: drawBall,
    drawPlushBunny: drawPlushBunny,
    drawAlarmClock: drawAlarmClock,
    drawPinkScooter: drawPinkScooter,
    drawFamilyCar: drawFamilyCar,
    drawInteriorDoor: drawInteriorDoor,
    drawSchoolDoor: drawSchoolDoor,
    drawPlaygroundSlide: drawPlaygroundSlide,
    drawPlaygroundSwing: drawPlaygroundSwing,
    drawSandbox: drawSandbox,
    drawArtPaperStack: drawArtPaperStack,
    drawCrayonBox: drawCrayonBox,
    drawSignpost: drawSignpost,
    drawPottedPlant: drawPottedPlant
  };
})();
