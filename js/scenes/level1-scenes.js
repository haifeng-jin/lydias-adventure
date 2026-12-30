(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Scenes = window.LydiaGame.Scenes || {};

  function drawCollectible(ctx, x, y, shadowY, shadowRx, shadowRy, r, t, phaseOffset, drawFn) {
    const P = window.LydiaGame.Art.Primitives;
    P.drawSparkles(ctx, x, y, r, t);
    const bob = Math.sin(t * 2.5 + (phaseOffset || 0)) * (phaseOffset ? 2.2 : 2.5);
    P.drawShadowEllipse(ctx, x, shadowY, shadowRx, shadowRy, 0.24);
    drawFn(bob);
  }

  function drawBedroom(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const P = window.LydiaGame.Art.Primitives;
    const Props = window.LydiaGame.Art.Props;
    const inv = (state.plot && state.plot.inventory) || {};

    // Upper wall (cozy soft sage-cream)
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 520);
    wallGrad.addColorStop(0, '#cfe0db');
    wallGrad.addColorStop(0.75, '#e6ede6');
    wallGrad.addColorStop(1, '#ede3d1');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, WIDTH, 520);

    // Subtle striped wallpaper + wainscoting lower wall
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    for (let x = 0; x < WIDTH; x += 64) {
      ctx.fillRect(x, 0, 28, 385);
    }
    ctx.fillStyle = '#f5ede0';
    ctx.fillRect(0, 385, WIDTH, 135);
    ctx.strokeStyle = '#d4c3aa';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 385);
    ctx.lineTo(WIDTH, 385);
    ctx.stroke();

    // Crown trim
    ctx.fillStyle = '#fff9f0';
    ctx.fillRect(0, 0, WIDTH, 24);
    ctx.strokeStyle = '#c8b8a2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 24);
    ctx.lineTo(WIDTH, 24);
    ctx.stroke();

    // Cozy warm wood floor
    P.drawWoodFloor(ctx, 520);

    // Pendant ceiling lamp + festive bunting over bed
    P.drawCeilingLamp(ctx, 540, 44, '#f0be7a');
    P.drawBunting(ctx, 84, 412, 66, 22, ['#e99680', '#f6c85f', '#8dbba3', '#b8a4d4']);

    // Cozy round rug in middle
    ctx.save();
    ctx.translate(650, 616);
    ctx.fillStyle = '#e7b9a4';
    ctx.strokeStyle = '#c97e64';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 235, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f6e3d3';
    ctx.beginPath();
    ctx.ellipse(0, 0, 175, 29, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Framed kid drawings on left wall above bed
    P.fillStrokeRounded(ctx, 130, 155, 86, 108, 6, '#fbf5e8', '#8d6447', 6);
    ctx.fillStyle = '#d7ecfa';
    ctx.fillRect(142, 167, 62, 84);
    ctx.fillStyle = '#f2b84b';
    ctx.beginPath();
    ctx.arc(173, 194, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6f9e85';
    ctx.fillRect(142, 224, 62, 27);

    P.fillStrokeRounded(ctx, 240, 180, 96, 82, 6, '#fbf5e8', '#8d6447', 6);
    ctx.fillStyle = '#fff3e2';
    ctx.fillRect(251, 191, 74, 60);
    ctx.fillStyle = '#e06d53';
    ctx.beginPath();
    ctx.moveTo(288, 200);
    ctx.lineTo(312, 220);
    ctx.lineTo(264, 220);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7d88b';
    ctx.fillRect(270, 220, 36, 26);

    // Tall sunlit clipped window (matches hitbox {680,140,225,230})
    const wx = 688;
    const wy = 148;
    const ww = 208;
    const wh = 212;
    P.drawClippedWindow(ctx, wx, wy, ww, wh, 'morning', t, { showSill: false });

    // Soft fluttering curtains
    const sway = Math.sin(t * 1.4) * 5;
    ctx.fillStyle = '#f5d2be';
    ctx.strokeStyle = '#c88d73';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx - 22, wy - 6);
    ctx.lineTo(wx + 30, wy - 6);
    ctx.quadraticCurveTo(wx + 16 + sway, wy + 100, wx + 22 + sway, wy + wh + 26);
    ctx.lineTo(wx - 28 + sway * 0.4, wy + wh + 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(wx + ww + 22, wy - 6);
    ctx.lineTo(wx + ww - 30, wy - 6);
    ctx.quadraticCurveTo(wx + ww - 16 - sway, wy + 100, wx + ww - 22 - sway, wy + wh + 26);
    ctx.lineTo(wx + ww + 28 - sway * 0.4, wy + wh + 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Curtain rod & window sill
    P.fillStrokeRounded(ctx, wx - 38, wy - 14, ww + 76, 8, 4, '#a67652', INK, 1.8);
    P.fillStrokeRounded(ctx, wx - 18, wy + wh + 6, ww + 36, 14, 5, '#fff9f0', INK, 2);

    // Diagonal sunbeam from window
    P.drawSunbeam(ctx, wx + 10, wy + 10, wx + ww - 10, 660, -180, 0.24);

    // Bookshelf (decor) between window & stairs
    P.drawShadowEllipse(ctx, 976, 565, 58, 12, 0.16);
    P.fillStrokeRounded(ctx, 926, 260, 100, 298, 8, '#b6835a', INK, 2.4);
    // Cute potted succulent on top of bookshelf
    P.fillStrokeRounded(ctx, 962, 236, 28, 24, 4, '#d97a5b', INK, 1.8);
    ctx.fillStyle = '#6f9e85';
    ctx.beginPath();
    ctx.ellipse(970, 228, 9, 14, -0.35, 0, Math.PI * 2);
    ctx.ellipse(982, 228, 9, 14, 0.35, 0, Math.PI * 2);
    ctx.fill();
    const shelfColors = ['#e06d53', '#6f9e85', '#f2b84b', '#5d86ad', '#d79bb4'];
    for (let s = 0; s < 4; s++) {
      const sy = 282 + s * 66;
      P.fillStrokeRounded(ctx, 935, sy, 82, 54, 4, '#875c3c', null);
      for (let b = 0; b < 5; b++) {
        const bw = 13;
        const bh = 36 + ((s + b) % 3) * 6;
        P.fillStrokeRounded(ctx, 940 + b * 14.5, sy + 52 - bh, bw, bh, 2, shelfColors[(b + s) % shelfColors.length], INK, 1.3);
      }
    }

    // Bed + cute plush bunny (matches hitbox {95,395,270,175})
    P.drawShadowEllipse(ctx, 228, 578, 148, 18, 0.22);
    P.fillStrokeRounded(ctx, 92, 345, 28, 225, 10, '#b98258', INK, 2.5);
    P.fillStrokeRounded(ctx, 340, 445, 22, 126, 8, '#b98258', INK, 2.5);
    P.fillStrokeRounded(ctx, 114, 475, 232, 82, 10, '#fbf5e8', INK, 2.4);
    P.fillStrokeRounded(ctx, 108, 520, 244, 34, 8, '#b98258', INK, 2.4);
    P.fillStrokeRounded(ctx, 122, 434, 78, 46, 16, '#fffdf8', INK, 2.2);

    Props.drawPlushBunny(ctx, 168, 424, 1.0);

    // Patchwork quilt
    P.fillStrokeRounded(ctx, 178, 460, 168, 72, 16, '#e99680', INK, 2.4);
    ctx.save();
    P.roundedRect(ctx, 178, 460, 168, 72, 16);
    ctx.clip();
    ctx.fillStyle = '#f6c88a';
    ctx.fillRect(236, 460, 54, 38);
    ctx.fillStyle = '#9ac6b0';
    ctx.fillRect(290, 494, 60, 40);
    ctx.fillStyle = '#f4ede1';
    ctx.fillRect(178, 494, 58, 40);
    ctx.restore();
    P.roundedRect(ctx, 178, 460, 168, 72, 16);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Nightstand + alarm clock (clock hitbox {375,425,85,75})
    P.drawShadowEllipse(ctx, 417, 574, 42, 10, 0.2);
    P.fillStrokeRounded(ctx, 378, 488, 78, 82, 8, '#cb986d', INK, 2.3);
    P.fillStrokeRounded(ctx, 386, 502, 62, 26, 5, '#e2b78f', INK, 1.8);
    ctx.fillStyle = '#f2b84b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(417, 515, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    Props.drawAlarmClock(ctx, 417, 462, 1.0);

    // Study desk & stool (backdrop for Backpack hitbox {510,405,125,145})
    P.drawShadowEllipse(ctx, 578, 574, 92, 14, 0.18);
    P.fillStrokeRounded(ctx, 502, 466, 152, 16, 6, '#c69368', INK, 2.2);
    P.fillStrokeRounded(ctx, 514, 482, 14, 88, 3, '#a9774d', INK, 2);
    P.fillStrokeRounded(ctx, 628, 482, 14, 88, 3, '#a9774d', INK, 2);
    P.fillStrokeRounded(ctx, 622, 434, 22, 32, 4, '#8dbba3', INK, 1.8);
    ctx.strokeStyle = '#e06d53';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(628, 434);
    ctx.lineTo(625, 417);
    ctx.stroke();
    ctx.strokeStyle = '#f2b84b';
    ctx.beginPath();
    ctx.moveTo(637, 434);
    ctx.lineTo(641, 418);
    ctx.stroke();

    P.fillStrokeRounded(ctx, 515, 514, 110, 14, 6, '#d9ab82', INK, 2);
    P.fillStrokeRounded(ctx, 526, 528, 12, 44, 3, '#a9774d', INK, 2);
    P.fillStrokeRounded(ctx, 602, 528, 12, 44, 3, '#a9774d', INK, 2);

    // Collectible: BACKPACK (visible if not picked up)
    if (!inv.backpack) {
      drawCollectible(ctx, 568, 474, 522, 40, 10, 60, t, 0, function (bob) {
        Props.drawBackpack(ctx, 568, 474 + bob, 1.08);
      });
    }

    // Doorway & Cozy Descending Stairwell (matches hitbox {1054,212,180,310})
    P.fillStrokeRounded(ctx, 1054, 212, 180, 310, 14, '#fff7ec', INK, 2.8);
    ctx.save();
    P.roundedRect(ctx, 1070, 228, 148, 294, 6);
    ctx.clip();

    // Warm sunlit stairwell wall transitioning toward downstairs butter-cream
    const stGrad = ctx.createLinearGradient(1070, 228, 1218, 522);
    stGrad.addColorStop(0, '#e8e2d5');
    stGrad.addColorStop(0.55, '#f2e6cf');
    stGrad.addColorStop(1, '#e5cfa9');
    ctx.fillStyle = stGrad;
    ctx.fillRect(1070, 228, 148, 294);

    // Downward-sloping wall wainscoting (visual cue: stairs go DOWN!)
    ctx.fillStyle = '#f8f1e4';
    ctx.beginPath();
    ctx.moveTo(1070, 344);
    ctx.lineTo(1218, 430);
    ctx.lineTo(1218, 522);
    ctx.lineTo(1070, 522);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c8b498';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1070, 344);
    ctx.lineTo(1218, 430);
    ctx.stroke();

    // Warm glowing brass wall sconce on stairwell wall
    const sconceGlow = ctx.createRadialGradient(1158, 292, 4, 1158, 296, 56);
    sconceGlow.addColorStop(0, 'rgba(255, 236, 165, 0.55)');
    sconceGlow.addColorStop(1, 'rgba(255, 236, 165, 0)');
    ctx.fillStyle = sconceGlow;
    ctx.beginPath();
    ctx.arc(1158, 296, 56, 0, Math.PI * 2);
    ctx.fill();
    P.fillStrokeRounded(ctx, 1152, 298, 12, 16, 4, '#c98c24', INK, 1.5);
    ctx.fillStyle = '#fff5cc';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(1145, 298);
    ctx.lineTo(1150, 280);
    ctx.lineTo(1166, 280);
    ctx.lineTo(1171, 298);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Descending stairs (6 crisp oak steps stepping smoothly DOWN from left to right!)
    const downSteps = 6;
    const stepW = 24;
    const stepDrop = 16;
    const startY = 426;
    // Solid cream stair side-skirt underneath descending steps
    ctx.fillStyle = '#efe3cf';
    ctx.beginPath();
    ctx.moveTo(1070, startY);
    for (let i = 0; i < downSteps; i++) {
      const sx = 1070 + i * stepW;
      const sy = startY + i * stepDrop;
      ctx.lineTo(sx + stepW, sy);
      ctx.lineTo(sx + stepW, sy + stepDrop);
    }
    ctx.lineTo(1218, 522);
    ctx.lineTo(1070, 522);
    ctx.closePath();
    ctx.fill();

    // Individual step risers, oak treads & coral stair runner hint
    for (let i = 0; i < downSteps; i++) {
      const sx = 1070 + i * stepW;
      const sy = startY + i * stepDrop;
      // Riser shadow strip
      ctx.fillStyle = '#d7c3a8';
      ctx.fillRect(sx, sy + 7, stepW, stepDrop - 5);
      // Warm oak nosing tread
      P.fillStrokeRounded(ctx, sx - 2, sy, stepW + 4, 8, 2, '#c8925e', INK, 1.5);
      // Subtle coral carpet runner stripe on tread
      ctx.fillStyle = '#e07a5f';
      ctx.fillRect(sx + 4, sy + 1.5, stepW - 6, 4.5);
    }

    // Diagonal oak stair stringer trim along step profile
    ctx.strokeStyle = '#9d6c44';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(1068, startY + 14);
    ctx.lineTo(1220, startY + downSteps * stepDrop + 14);
    ctx.stroke();

    // Vertical wooden balusters supporting the descending handrail
    ctx.strokeStyle = '#fbf5e8';
    ctx.lineWidth = 4.5;
    for (let i = 1; i <= 5; i++) {
      const bx = 1074 + i * 24;
      const topY = 368 + i * 16;
      const botY = startY + i * stepDrop + 2;
      ctx.beginPath();
      ctx.moveTo(bx, topY);
      ctx.lineTo(bx, botY);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.strokeStyle = '#fbf5e8';
      ctx.lineWidth = 4.5;
    }

    // Smooth sloping oak handrail going DOWN-RIGHT
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(1076, 366);
    ctx.lineTo(1218, 460);
    ctx.stroke();
    ctx.strokeStyle = '#c8925e';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Sturdy turned wooden newel post at the top of the stairs (left side)
    P.fillStrokeRounded(ctx, 1071, 364, 14, 158, 3, '#c8925e', INK, 1.8);
    ctx.fillStyle = '#d9a673';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(1078, 358, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    // Crisp inner doorway outline
    P.roundedRect(ctx, 1070, 228, 148, 294, 6);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();

    P.drawDustMotes(ctx, t, 460, 1020);
  }

  function drawKitchen(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const P = window.LydiaGame.Art.Primitives;
    const Props = window.LydiaGame.Art.Props;
    const inv = (state.plot && state.plot.inventory) || {};

    // Upper wall (warm butter cream)
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 520);
    wallGrad.addColorStop(0, '#f7ebd4');
    wallGrad.addColorStop(1, '#efe1c4');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, WIDTH, 520);

    // Checkered soft mint backsplash
    const bx = 430;
    const by = 345;
    const bw = 490;
    const bh = 86;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 17; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#fbf8f2' : '#d8eadf';
        ctx.fillRect(bx + c * 29, by + r * 29, 29, 29);
      }
    }
    ctx.strokeStyle = 'rgba(110, 130, 120, 0.28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, bw, bh);

    // Ceiling trim
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(0, 0, WIDTH, 24);

    // Checkered kitchen tile floor
    P.drawTileFloor(ctx, 520, '#e7dfd0', '#d3e1da');

    // Warm pendant ceiling lamp over dining area
    P.drawCeilingLamp(ctx, 738, 44, '#e07a5f');

    // Stairs UP doorway on left (matches hitbox {46,212,174,310})
    P.fillStrokeRounded(ctx, 46, 212, 174, 310, 14, '#fff7ec', INK, 2.8);
    ctx.save();
    P.roundedRect(ctx, 62, 228, 142, 294, 6);
    ctx.clip();

    // Bright sunlit upstairs hallway glow at top of stairs!
    const stGrad = ctx.createLinearGradient(62, 228, 62, 522);
    stGrad.addColorStop(0, '#fff4d6');
    stGrad.addColorStop(0.45, '#e7ece8');
    stGrad.addColorStop(1, '#d5cab8');
    ctx.fillStyle = stGrad;
    ctx.fillRect(62, 228, 142, 294);

    // Subtle upstairs doorway arch glow at top landing
    P.fillStrokeRounded(ctx, 84, 240, 98, 76, 10, '#fff9ea', '#d6c6ad', 1.8);

    // Subtle perspective side stairwell walls flanking the staircase
    ctx.fillStyle = '#e7ddc9';
    ctx.beginPath();
    ctx.moveTo(62, 228);
    ctx.lineTo(86, 228);
    ctx.lineTo(86, 312);
    ctx.lineTo(62, 522);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(204, 228);
    ctx.lineTo(180, 228);
    ctx.lineTo(180, 312);
    ctx.lineTo(204, 522);
    ctx.closePath();
    ctx.fill();

    // 7 crisp frontal wooden stairs climbing UP from kitchen floor (y=522) to upper landing (y=312)
    const upSteps = 7;
    for (let i = upSteps - 1; i >= 0; i--) {
      // i = 0 is bottom step (widest), i = upSteps-1 is top step (slightly recessed in perspective)
      const inset = i * 3.5;
      const sx = 62 + inset;
      const sw = 142 - inset * 2;
      const sy = 522 - (i + 1) * 30;

      // Cream riser front
      ctx.fillStyle = i % 2 === 0 ? '#f6efe2' : '#efe5d3';
      ctx.fillRect(sx, sy + 9, sw, 21);
      ctx.strokeStyle = 'rgba(59, 46, 53, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(sx, sy + 9, sw, 21);

      // Soft shadow cast under tread nosing
      ctx.fillStyle = 'rgba(59, 46, 53, 0.14)';
      ctx.fillRect(sx, sy + 9, sw, 4);

      // Warm oak step tread
      P.fillStrokeRounded(ctx, sx - 2, sy, sw + 4, 10, 2, '#c8925e', INK, 1.5);

      // Cozy coral-peach woven center carpet runner climbing all the way up!
      const rw = sw * 0.44;
      const rx = 133 - rw / 2;
      ctx.fillStyle = '#e07a5f';
      ctx.fillRect(rx, sy + 1, rw, 29);
      ctx.fillStyle = '#f2b84b';
      ctx.fillRect(rx + 4, sy + 1, 3, 29);
      ctx.fillRect(rx + rw - 7, sy + 1, 3, 29);
      // Runner tread highlight bar
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.fillRect(rx, sy + 1, rw, 7);
    }

    // Wall-mounted ascending oak handrails terminating cleanly at top landing
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(68, 448);
    ctx.lineTo(84, 304);
    ctx.moveTo(198, 448);
    ctx.lineTo(182, 304);
    ctx.stroke();
    ctx.strokeStyle = '#c8925e';
    ctx.lineWidth = 4.8;
    ctx.stroke();

    // Small brass handrail brackets
    ctx.fillStyle = '#f2b84b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    [
      [71, 420],
      [81, 332],
      [195, 420],
      [185, 332]
    ].forEach(function (pt) {
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    ctx.restore();
    P.roundedRect(ctx, 62, 228, 142, 294, 6);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Kitchen sunny clipped window (right-center wall)
    const wx = 706;
    const wy = 148;
    const ww = 188;
    const wh = 160;
    P.drawClippedWindow(ctx, wx, wy, ww, wh, 'morning', t);
    // Cute potted herb on window sill
    P.fillStrokeRounded(ctx, wx + 18, wy + wh - 16, 26, 24, 4, '#d97a5b', INK, 1.8);
    ctx.fillStyle = '#6f9e85';
    ctx.beginPath();
    ctx.ellipse(wx + 24, wy + wh - 24, 10, 16, -0.4, 0, Math.PI * 2);
    ctx.ellipse(wx + 38, wy + wh - 24, 10, 16, 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Sunbeam streaming from kitchen window onto table
    P.drawSunbeam(ctx, wx + 10, wy + 12, wx + ww - 8, 635, -120, 0.2);

    // Wall Clock (matches hitbox {515,150,95,95})
    ctx.save();
    ctx.translate(562, 197);
    ctx.fillStyle = '#e06d53';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.strokeStyle = INK;
      ctx.lineWidth = i % 3 === 0 ? 2.8 : 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
      ctx.lineTo(Math.cos(a) * 31, Math.sin(a) * 31);
      ctx.stroke();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-13, 12);
    ctx.moveTo(0, 0);
    ctx.lineTo(-4, 22);
    ctx.stroke();
    ctx.strokeStyle = '#e06d53';
    ctx.lineWidth = 1.6;
    const secA = t * 1.1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(secA) * 25, Math.sin(secA) * 25);
    ctx.stroke();
    ctx.restore();

    // Kitchen cabinets & counter backdrop
    P.fillStrokeRounded(ctx, 434, 424, 480, 18, 5, '#fdf7ec', INK, 2.2);
    P.fillStrokeRounded(ctx, 442, 442, 464, 118, 6, '#90b6a0', INK, 2.2);
    for (let i = 0; i < 4; i++) {
      P.fillStrokeRounded(ctx, 456 + i * 112, 456, 94, 88, 6, '#a3c6b2', '#648974', 1.8);
      ctx.fillStyle = '#f2b84b';
      ctx.beginPath();
      ctx.arc(456 + i * 112 + (i % 2 === 0 ? 78 : 16), 498, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Cute toaster with golden toast & warm mug
    P.fillStrokeRounded(ctx, 484, 376, 36, 16, 5, '#e8b670', INK, 1.6);
    P.fillStrokeRounded(ctx, 474, 386, 56, 38, 12, '#f2c179', INK, 2.1);
    P.fillStrokeRounded(ctx, 548, 398, 22, 26, 5, '#e06d53', INK, 1.8);

    // Pastel Refrigerator with richer kid family drawing (matches hitbox {265,230,150,345})
    P.drawShadowEllipse(ctx, 340, 576, 82, 14, 0.22);
    P.fillStrokeRounded(ctx, 268, 232, 144, 336, 18, '#a6cfc2', INK, 2.8);
    P.fillStrokeRounded(ctx, 280, 246, 22, 306, 10, 'rgba(255,255,255,0.28)', null);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(268, 355);
    ctx.lineTo(412, 355);
    ctx.stroke();
    P.fillStrokeRounded(ctx, 384, 280, 12, 54, 6, '#fbf5e8', INK, 2);
    P.fillStrokeRounded(ctx, 384, 378, 12, 74, 6, '#fbf5e8', INK, 2);

    // Kid family drawing taped on fridge (Mom, Dad, Lydia + bright sun + grass)
    P.fillStrokeRounded(ctx, 292, 376, 78, 96, 3, '#fffdf7', INK, 1.8);
    ctx.fillStyle = 'rgba(242, 184, 75, 0.72)';
    ctx.fillRect(318, 369, 26, 12);
    // Sun & meadow
    ctx.fillStyle = '#f2b84b';
    ctx.beginPath();
    ctx.arc(356, 392, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8cc27a';
    ctx.fillRect(295, 456, 72, 13);
    // Three happy family stick figures
    [
      [310, 424, 6, '#e06d53', 28],
      [331, 412, 7, '#6f9e85', 40],
      [352, 415, 7, '#5d86ad', 37]
    ].forEach(function (fig) {
      ctx.fillStyle = fig[3];
      ctx.beginPath();
      ctx.arc(fig[0], fig[1], fig[2], 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(fig[0], fig[1] + fig[2]);
      ctx.lineTo(fig[0], fig[1] + fig[4] - 6);
      ctx.stroke();
    });
    // Magnets
    ctx.fillStyle = '#e06d53';
    ctx.beginPath();
    ctx.arc(312, 292, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2b84b';
    ctx.beginPath();
    ctx.arc(340, 310, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d86ad';
    ctx.beginPath();
    ctx.arc(356, 282, 6, 0, Math.PI * 2);
    ctx.fill();

    // Warm Wooden Dining Table (lunchbox hitbox {690,390,135,105})
    P.drawShadowEllipse(ctx, 738, 586, 170, 18, 0.22);
    P.fillStrokeRounded(ctx, 608, 488, 18, 92, 4, '#a67449', INK, 2.2);
    P.fillStrokeRounded(ctx, 848, 488, 18, 92, 4, '#a67449', INK, 2.2);
    P.fillStrokeRounded(ctx, 578, 466, 318, 28, 10, '#cf9d70', INK, 2.6);
    // Soft table runner accent
    ctx.fillStyle = '#f5e8d4';
    ctx.fillRect(674, 468, 128, 24);
    // Plate & milk cup
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(634, 468, 28, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    P.fillStrokeRounded(ctx, 822, 434, 24, 32, 5, '#eaf5fa', INK, 1.9);

    // Collectible: LUNCH BOX (visible if not picked up)
    if (!inv.lunch) {
      drawCollectible(ctx, 756, 438, 468, 38, 8, 54, t, 0.8, function (bob) {
        Props.drawLunchBox(ctx, 756, 436 + bob, 1.0);
      });
    }

    // Cozy shoe bench near garage door
    P.drawShadowEllipse(ctx, 992, 576, 56, 10, 0.16);
    P.fillStrokeRounded(ctx, 940, 514, 104, 54, 8, '#c59568', INK, 2.2);
    P.fillStrokeRounded(ctx, 944, 502, 96, 18, 8, '#e89b84', INK, 2);
    P.fillStrokeRounded(ctx, 960, 548, 28, 16, 7, '#e06d53', INK, 1.8);
    P.fillStrokeRounded(ctx, 996, 548, 28, 16, 7, '#f2b84b', INK, 1.8);

    // Door to Garage on right (matches hitbox {1072,222,164,300})
    Props.drawInteriorDoor(ctx, 1072, 222, 164, 300, '#78969e', 'left');

    P.drawDustMotes(ctx, t, 460, 1040);
  }

  function drawGarage(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const WIDTH = C.WIDTH;
    const HEIGHT = C.HEIGHT;
    const P = window.LydiaGame.Art.Primitives;
    const Props = window.LydiaGame.Art.Props;
    const Chars = window.LydiaGame.Art.Characters;
    const plot = state.plot || {};

    // Garage interior wall
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 520);
    wallGrad.addColorStop(0, '#c8d1d8');
    wallGrad.addColorStop(1, '#dce1e3');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, WIDTH, 520);

    // Overhead industrial pendant lamp
    P.drawCeilingLamp(ctx, 355, 42, '#78969e');

    // Concrete floor
    const floorGrad = ctx.createLinearGradient(0, 520, 0, HEIGHT);
    floorGrad.addColorStop(0, '#adb5bd');
    floorGrad.addColorStop(1, '#8c96a0');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 520, WIDTH, HEIGHT - 520);
    ctx.strokeStyle = 'rgba(55, 62, 70, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 590);
    ctx.lineTo(WIDTH, 590);
    ctx.moveTo(390, 520);
    ctx.lineTo(250, HEIGHT);
    ctx.moveTo(760, 520);
    ctx.lineTo(840, HEIGHT);
    ctx.stroke();

    // Door back to house (matches hitbox {38,224,162,298})
    Props.drawInteriorDoor(ctx, 38, 224, 162, 298, '#dfc6a4', 'right');

    // Upgraded tool pegboard on left-center wall
    P.fillStrokeRounded(ctx, 232, 168, 188, 126, 8, '#d9c5a7', INK, 2.2);
    ctx.fillStyle = 'rgba(70, 56, 42, 0.24)';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 8; c++) {
        ctx.beginPath();
        ctx.arc(250 + c * 21, 186 + r * 28, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Wrench with jaw
    ctx.fillStyle = '#5c6b78';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    P.fillStrokeRounded(ctx, 263, 210, 10, 56, 4, '#6d7d8a', INK, 1.5);
    ctx.beginPath();
    ctx.arc(268, 204, 11, 0.45, Math.PI * 2 - 0.45);
    ctx.lineTo(268, 204);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Claw hammer
    P.fillStrokeRounded(ctx, 308, 198, 32, 14, 4, '#5c6b78', INK, 1.6);
    P.fillStrokeRounded(ctx, 319, 212, 10, 54, 4, '#e06d53', INK, 1.6);
    // Screwdriver
    P.fillStrokeRounded(ctx, 360, 196, 12, 28, 5, '#f2b84b', INK, 1.5);
    ctx.strokeStyle = '#5c6b78';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(366, 224);
    ctx.lineTo(366, 266);
    ctx.stroke();
    // Tape roll
    ctx.strokeStyle = '#6f9e85';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(394, 240, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(394, 240, 16.5, 0, Math.PI * 2);
    ctx.stroke();

    // Organized metal storage rack
    P.fillStrokeRounded(ctx, 438, 214, 152, 316, 6, '#909ca6', INK, 2.2);
    for (let s = 0; s < 3; s++) {
      const sy = 250 + s * 90;
      ctx.fillStyle = '#6f7c87';
      ctx.fillRect(444, sy + 52, 140, 10);
      P.fillStrokeRounded(ctx, 456, sy + 4, 62, 48, 6, s === 0 ? '#7ab093' : s === 1 ? '#f2c179' : '#7a9ec2', INK, 1.8);
      P.fillStrokeRounded(ctx, 472, sy + 18, 30, 12, 3, '#fffdf8', INK, 1.2);
      P.fillStrokeRounded(ctx, 526, sy + 14, 48, 38, 6, '#e7b9a4', INK, 1.8);
    }

    // Lydia's cute pink scooter (matches hitbox {250,425,145,155})
    Props.drawPinkScooter(ctx, 320, 552, 1.0);

    // Open sunlit garage door bay on right
    const gx = 626;
    const gy = 132;
    const gw = 618;
    const gh = 398;
    P.fillStrokeRounded(ctx, gx - 14, gy - 14, gw + 28, gh + 16, 10, '#f5efe4', INK, 2.8);
    ctx.save();
    ctx.beginPath();
    ctx.rect(gx, gy, gw, gh);
    ctx.clip();

    P.drawSkyAndClouds(ctx, gx, gy, gw, gh, 'morning', t, { sunRadius: 40, sunXRatio: 0.84, sunYRatio: 0.22 });

    // Continuous rolling distant & foreground hills (NO white gap wedge!)
    ctx.fillStyle = '#7bb470';
    ctx.beginPath();
    ctx.moveTo(gx, gy + gh);
    ctx.lineTo(gx, gy + 290);
    ctx.quadraticCurveTo(gx + 170, gy + 240, gx + 340, gy + 286);
    ctx.quadraticCurveTo(gx + 500, gy + 246, gx + gw, gy + 276);
    ctx.lineTo(gx + gw, gy + gh);
    ctx.closePath();
    ctx.fill();

    // Distant neighborhood house with cozy window & chimney
    P.fillStrokeRounded(ctx, gx + 172, gy + 206, 14, 34, 2, '#c86c58', '#8d5144', 1.4);
    P.fillStrokeRounded(ctx, gx + 110, gy + 245, 92, 68, 4, '#f7ede0', '#b7a087', 1.8);
    ctx.fillStyle = '#d8836c';
    ctx.beginPath();
    ctx.moveTo(gx + 98, gy + 247);
    ctx.lineTo(gx + 156, gy + 206);
    ctx.lineTo(gx + 214, gy + 247);
    ctx.closePath();
    ctx.fill();
    P.fillStrokeRounded(ctx, gx + 132, gy + 266, 20, 22, 3, '#c7e8f5', '#8d755e', 1.4);
    P.fillStrokeRounded(ctx, gx + 162, gy + 266, 20, 22, 3, '#c7e8f5', '#8d755e', 1.4);

    // Sunlit layered trees (separate paths so no unintended chord connects circles)
    [
      [340, 258, 46, '#5e9669'],
      [408, 274, 38, '#5e9669'],
      [565, 248, 56, '#5e9669'],
      [328, 246, 30, '#79b37c'],
      [552, 236, 38, '#79b37c']
    ].forEach(function (tr) {
      ctx.fillStyle = tr[3];
      ctx.beginPath();
      ctx.arc(gx + tr[0], gy + tr[1], tr[2], 0, Math.PI * 2);
      ctx.fill();
    });

    // Foreground meadow & paved driveway strip
    ctx.fillStyle = '#8cc27a';
    ctx.fillRect(gx, gy + 298, gw, 38);
    ctx.fillStyle = '#c8c3b9';
    ctx.fillRect(gx, gy + 328, gw, 76);
    ctx.restore();

    // Raised segmented garage door lip at top of opening
    P.fillStrokeRounded(ctx, gx, gy, gw, 32, 0, '#fbf5e8', INK, 2.2);
    ctx.strokeStyle = '#d3cbbd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy + 16);
    ctx.lineTo(gx + gw, gy + 16);
    ctx.stroke();

    // Warm morning sunbeam across concrete floor
    P.drawSunbeam(ctx, gx + 20, gy + 32, gx + gw - 10, 695, -240, 0.22);

    // Family car (dark blue Mazda CX-30) drawn first so Mom walks visibly in front to the open driver door
    const World = window.LydiaGame.World;
    const Skel = window.LydiaGame.Skeleton;
    const momAtGarage = !World || !state.characters ? true : World.isCharacterInRoom(state, 'mom', 'garage');
    const momChar = state.characters && state.characters.mom;
    const momX = momChar && momChar.x != null ? momChar.x : 612;
    const momFace = momChar && momChar.faceDir != null ? momChar.faceDir : -1;
    const momSpeech = Skel ? Skel.getSpeakerSpeech(state, 'mom') : null;
    const ending = state.ending || {};
    const momInCar = ending.parentInCar != null && state.phase === 'ending'
      ? Boolean(ending.parentInCar)
      : ((state.phase === 'ending' && (ending.stage === 'boardCar' || ending.stage === 'driveAway')) || state.phase === 'complete');

    Props.drawFamilyCar(ctx, {
      x: 696,
      y: 548,
      scale: 1,
      offsetX: ending.carOffsetX || 0,
      doorOpen: ending.doorOpen || 0,
      frontDoorOpen: ending.frontDoorOpen || 0,
      headlightsOn: Boolean(ending.headlightsOn),
      driver: momInCar ? 'mom' : null,
      driverSpeech: momSpeech,
      state: state,
      lydiaInCar: state.lydia.animState === 'inCar' || state.phase === 'complete',
      t: t,
      bouncing: ending.stage === 'driveAway'
    });

    // Mom standing/walking beside car before boarding (single-location check via World registry)
    if (momAtGarage && !momInCar) {
      const momPose = ending.parentWalking ? 'idle' : (plot.momPose || 'idle');
      Chars.drawCharacterWithRapunzelBind(ctx, state, 'mom', momX, C.WALK_Y, t, function () {
        Chars.drawMom(ctx, momX, C.WALK_Y, momFace, momPose, t, {
          state: state,
          speech: momSpeech,
          walking: Boolean(ending.parentWalking),
          walkPhase: ending.parentWalkPhase || 0
        });
      });
    }

    P.drawDustMotes(ctx, t, 480, 1200);
  }

  function render(ctx, state, t) {
    if (state.currentRoom === 'kitchen') {
      drawKitchen(ctx, state, t);
    } else if (state.currentRoom === 'garage') {
      drawGarage(ctx, state, t);
    } else {
      drawBedroom(ctx, state, t);
    }
  }

  window.LydiaGame.Scenes.Level1 = {
    render: render
  };
})();
