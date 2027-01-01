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

    // Cozy woven braided oval rug in middle
    ctx.save();
    ctx.translate(650, 616);
    ctx.fillStyle = '#e7b9a4';
    ctx.strokeStyle = '#c97e64';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(0, 0, 236, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f6e3d3';
    ctx.beginPath(); ctx.ellipse(0, 0, 178, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(201, 126, 100, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.ellipse(0, 0, 206, 36, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Mitered oak-framed children's drawings on left wall above bed
    ctx.fillStyle = 'rgba(59, 46, 53, 0.12)';
    ctx.fillRect(133, 159, 86, 108);
    P.fillStrokeRounded(ctx, 130, 155, 86, 108, 4, '#c28d5b', INK, 2.0);
    P.fillStrokeRounded(ctx, 137, 162, 72, 94, 2, '#fbf5e8', INK, 1.3);
    ctx.fillStyle = '#d4ecf7'; ctx.fillRect(143, 168, 60, 82);
    // Sun & rolling green hills inside left painting
    ctx.fillStyle = '#f6c85f';
    ctx.beginPath(); ctx.arc(174, 193, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8cc27a';
    ctx.beginPath();
    ctx.moveTo(143, 250); ctx.lineTo(143, 224);
    ctx.quadraticCurveTo(164, 212, 185, 226); ctx.quadraticCurveTo(195, 218, 203, 224);
    ctx.lineTo(203, 250); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6da665';
    ctx.beginPath();
    ctx.moveTo(143, 250); ctx.lineTo(143, 236);
    ctx.quadraticCurveTo(174, 224, 203, 238); ctx.lineTo(203, 250); ctx.closePath(); ctx.fill();

    // Right framed cottage drawing
    ctx.fillStyle = 'rgba(59, 46, 53, 0.12)';
    ctx.fillRect(243, 184, 96, 82);
    P.fillStrokeRounded(ctx, 240, 180, 96, 82, 4, '#c28d5b', INK, 2.0);
    P.fillStrokeRounded(ctx, 247, 187, 82, 68, 2, '#fbf5e8', INK, 1.3);
    ctx.fillStyle = '#fff5e4'; ctx.fillRect(252, 192, 72, 58);
    ctx.fillStyle = '#92c47e'; ctx.fillRect(252, 238, 72, 12);
    ctx.fillStyle = '#e5775d'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(288, 200); ctx.lineTo(312, 220); ctx.lineTo(264, 220); ctx.closePath(); ctx.fill(); ctx.stroke();
    P.fillStrokeRounded(ctx, 270, 220, 36, 26, 2, '#f8dc94', INK, 1.2);
    P.fillStrokeRounded(ctx, 283, 230, 10, 16, 2, '#b88255', INK, 1.0);
    P.fillStrokeRounded(ctx, 274, 225, 7, 7, 1, '#c7e8f5', INK, 1.0);
    P.fillStrokeRounded(ctx, 295, 225, 7, 7, 1, '#c7e8f5', INK, 1.0);

    // Tall sunlit clipped window (matches hitbox {680,140,225,230})
    const wx = 688;
    const wy = 148;
    const ww = 208;
    const wh = 212;
    P.drawClippedWindow(ctx, wx, wy, ww, wh, 'morning', t, { showSill: false });

    // Soft pleated fluttering peach curtains with ribbon tie-backs & subtle vertical folds!
    const sway = Math.sin(t * 1.4) * 4.5;
    [-1, 1].forEach(function (side) {
      const outerX = side < 0 ? wx - 22 : wx + ww + 22;
      const innerX = side < 0 ? wx + 32 : wx + ww - 32;
      const tieX = side < 0 ? wx - 6 : wx + ww + 6;
      const sOff = side < 0 ? sway : -sway;
      ctx.fillStyle = '#f6d4c0';
      ctx.strokeStyle = '#b97e64';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(outerX, wy - 6);
      ctx.lineTo(innerX, wy - 6);
      ctx.quadraticCurveTo(tieX + side * -12 + sOff * 0.4, wy + 115, tieX + side * -4, wy + 146);
      ctx.quadraticCurveTo(innerX + sOff, wy + 190, innerX - side * 4 + sOff, wy + wh + 26);
      ctx.lineTo(outerX + side * 6 + sOff * 0.35, wy + wh + 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Subtle curtain fold line & coral tie-back band
      ctx.strokeStyle = 'rgba(185, 126, 100, 0.38)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo((outerX + innerX) * 0.5, wy);
      ctx.quadraticCurveTo(tieX + sOff * 0.3, wy + 125, (outerX + innerX) * 0.5 + sOff * 0.5, wy + wh + 20);
      ctx.stroke();
      P.fillStrokeRounded(ctx, Math.min(outerX, tieX) - 2, wy + 142, Math.abs(tieX - outerX) + 8, 7, 3, '#e58870', INK, 1.3);
    });

    // Curtain rod with wooden ball finials & beveled window sill
    P.fillStrokeRounded(ctx, wx - 38, wy - 14, ww + 76, 8, 4, '#a67652', INK, 1.8);
    [wx - 40, wx + ww + 40].forEach(function (fx) {
      ctx.fillStyle = '#c49166'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(fx, wy - 10, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    P.fillStrokeRounded(ctx, wx - 18, wy + wh + 6, ww + 36, 14, 5, '#fff9f0', INK, 2);

    // Diagonal sunbeam from window
    P.drawSunbeam(ctx, wx + 10, wy + 10, wx + ww - 10, 660, -180, 0.24);

    // Warm beveled oak Bookshelf topped with upgraded storybook PottedPlant!
    P.drawShadowEllipse(ctx, 976, 565, 58, 12, 0.16);
    P.fillStrokeRounded(ctx, 926, 260, 100, 298, 6, '#bd895e', INK, 2.3);
    P.fillStrokeRounded(ctx, 921, 254, 110, 12, 4, '#d19e71', INK, 2.0);
    Props.drawPottedPlant(ctx, 976, 228, 0.72);
    const shelfColors = ['#e06d53', '#6f9e85', '#f2b84b', '#5d86ad', '#d79bb4'];
    for (let s = 0; s < 4; s++) {
      const sy = 282 + s * 66;
      P.fillStrokeRounded(ctx, 935, sy, 82, 54, 3, '#855a3b', null);
      for (let b = 0; b < 5; b++) {
        const bw = 13;
        const bh = 36 + ((s + b) % 3) * 6;
        const bx = 940 + b * 14.5;
        const by = sy + 52 - bh;
        P.fillStrokeRounded(ctx, bx, by, bw, bh, 2, shelfColors[(b + s) % shelfColors.length], INK, 1.3);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.fillRect(bx + 2, by + 5, bw - 4, 3);
      }
    }

    // Cozy Sculpted Wooden Bed with Turned Finials, Plump Pillow, Plush Bunny & Stitched Patchwork Quilt! (hitbox {95,395,270,175})
    P.drawShadowEllipse(ctx, 228, 578, 148, 18, 0.22);
    // Headboard & footboard posts with turned wooden ball finials
    P.fillStrokeRounded(ctx, 94, 352, 24, 218, 6, '#bd8559', INK, 2.3);
    P.fillStrokeRounded(ctx, 342, 448, 20, 122, 6, '#bd8559', INK, 2.3);
    [[106, 346, 13], [352, 442, 10]].forEach(function (fn) {
      ctx.fillStyle = '#d39c6f'; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(fn[0], fn[1], fn[2], 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    // Crisp mattress with soft rounded edge
    P.fillStrokeRounded(ctx, 114, 475, 232, 82, 10, '#fbf5e8', INK, 2.3);
    // Sculpted side bed frame rail with recessed panel highlight
    P.fillStrokeRounded(ctx, 108, 520, 244, 34, 6, '#bd8559', INK, 2.3);
    P.fillStrokeRounded(ctx, 118, 528, 224, 18, 4, '#d19b6e', '#8c5e3a', 1.4);
    // Plump soft pillow with gentle center crease
    P.fillStrokeRounded(ctx, 120, 434, 80, 46, 16, '#fffdf8', INK, 2.1);
    ctx.strokeStyle = 'rgba(160, 145, 130, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(132, 456); ctx.quadraticCurveTo(160, 462, 188, 456); ctx.stroke();

    Props.drawPlushBunny(ctx, 160, 428, 0.96);

    // Rich Stitched Patchwork Quilt with Folded Cream Cuff & Quilting Dashes!
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.roundRect(178, 460, 168, 72, 14);
    }, '#e99680', INK, 2.3, function () {
      ctx.fillStyle = '#f6c88a'; ctx.fillRect(236, 460, 54, 38);
      ctx.fillStyle = '#9ac6b0'; ctx.fillRect(290, 494, 60, 40);
      ctx.fillStyle = '#f4ede1'; ctx.fillRect(178, 494, 58, 40);
      ctx.fillStyle = '#f5d2be'; ctx.fillRect(236, 494, 54, 40);
      // Warm quilting stitch dashes along patch seams
      ctx.strokeStyle = 'rgba(120, 74, 60, 0.38)';
      ctx.lineWidth = 1.3;
      ctx.setLineDash([4, 3.5]);
      ctx.beginPath();
      ctx.moveTo(236, 460); ctx.lineTo(236, 532);
      ctx.moveTo(290, 460); ctx.lineTo(290, 532);
      ctx.moveTo(178, 494); ctx.lineTo(346, 494);
      ctx.stroke();
      ctx.setLineDash([]);
      // Soft folded cream sheet cuff along left edge of quilt
      P.fillStrokeRounded(ctx, 174, 458, 16, 76, 6, '#fffdf7', INK, 1.8);
    });

    // Beveled Oak Nightstand with Drawer & Brass Cup Pull + Upgraded Twin-Bell Alarm Clock (hitbox {375,425,85,75})
    P.drawShadowEllipse(ctx, 417, 574, 42, 10, 0.2);
    P.fillStrokeRounded(ctx, 378, 488, 78, 82, 6, '#c79367', INK, 2.2);
    P.fillStrokeRounded(ctx, 374, 484, 86, 10, 3.5, '#d9a67a', INK, 2.0);
    P.fillStrokeRounded(ctx, 386, 502, 62, 26, 4, '#e3b88e', '#946742', 1.6);
    P.fillStrokeRounded(ctx, 386, 535, 62, 26, 4, '#9e6f49', '#7d5536', 1.5);
    // Brass half-moon drawer pull
    ctx.fillStyle = '#f2c361'; ctx.strokeStyle = INK; ctx.lineWidth = 1.35;
    ctx.beginPath(); ctx.arc(417, 514, 6.2, Math.PI, 0, false); ctx.closePath(); ctx.fill(); ctx.stroke();

    Props.drawAlarmClock(ctx, 417, 460, 1.0);

    // Tapered-Leg Oak Study Desk, Wooden Stool & Striped Ceramic Pencil Cup (backdrop for Backpack hitbox {510,405,125,145})
    P.drawShadowEllipse(ctx, 578, 574, 94, 14, 0.18);
    // Tapered angled desk legs
    [[518, 512], [638, 644]].forEach(function (lg) {
      ctx.fillStyle = '#a9774d'; ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(lg[0] - 6, 480); ctx.lineTo(lg[0] + 6, 480);
      ctx.lineTo(lg[1] + 4.5, 570); ctx.lineTo(lg[1] - 4.5, 570);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    P.fillStrokeRounded(ctx, 500, 466, 156, 16, 5, '#d19e71', INK, 2.2);
    ctx.fillStyle = '#e5b88c'; ctx.fillRect(504, 468, 148, 4.5);
    // Striped mint ceramic pencil cup with sharpened colored pencils
    [[-3, -18, -0.14, '#e5725a'], [3, -20, 0.12, '#f6cc5e'], [7, -16, 0.24, '#6aa4cf']].forEach(function (pc) {
      ctx.save();
      ctx.translate(632 + pc[0], 438);
      ctx.rotate(pc[2]);
      P.fillStrokeRounded(ctx, -2.5, pc[1], 5, 22, 1.5, pc[3], INK, 1.2);
      ctx.restore();
    });
    P.fillStrokeRounded(ctx, 621, 436, 24, 30, 4, '#8dbba3', INK, 1.8);
    ctx.fillStyle = '#fbf5e8'; ctx.fillRect(622.5, 446, 21, 5);
    // Tapered wooden stool
    [[530, 524], [608, 614]].forEach(function (sl) {
      ctx.fillStyle = '#a9774d'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sl[0] - 5, 526); ctx.lineTo(sl[0] + 5, 526);
      ctx.lineTo(sl[1] + 4, 572); ctx.lineTo(sl[1] - 4, 572);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    P.fillStrokeRounded(ctx, 515, 514, 110, 14, 5, '#dfb288', INK, 2.0);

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
    // Charming terracotta potted kitchen basil herb + wooden plant tag on window sill (matching concept art!)
    ctx.save();
    ctx.translate(wx + 34, wy + wh - 2);
    // Tapered terracotta pot with thick top rim & warm cel-shade
    ctx.fillStyle = '#d98562';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-13, -12);
    ctx.lineTo(13, -12);
    ctx.lineTo(9.5, 10);
    ctx.quadraticCurveTo(0, 12.5, -9.5, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    P.fillStrokeRounded(ctx, -15, -18, 30, 7, 2.5, '#e59573', INK, 1.7);
    // Tiny wooden herb marker stick
    ctx.save();
    ctx.translate(10, -24);
    ctx.rotate(0.24);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -10); ctx.stroke();
    P.fillStrokeRounded(ctx, -7, -17, 14, 9, 2, '#ebd1a4', INK, 1.4);
    ctx.restore();
    // Lush layered bright-green basil leaves with center veins
    [
      [-12, -23, -0.75, 9.5, 5.2, '#6ba85e'],
      [11, -22, 0.72, 9.5, 5.2, '#6ba85e'],
      [-7, -31, -0.38, 10.5, 5.6, '#7dc16e'],
      [7, -30, 0.40, 10.0, 5.4, '#7dc16e'],
      [0, -36, 0.0, 10.2, 5.4, '#92d180'],
      [-1, -25, -0.15, 8.8, 4.8, '#87c976']
    ].forEach(function (lf) {
      ctx.save();
      ctx.translate(lf[0], lf[1]);
      ctx.rotate(lf[2]);
      ctx.fillStyle = lf[5];
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.ellipse(0, 0, lf[4], lf[3], 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(42, 72, 36, 0.38)';
      ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(0, lf[3] * 0.65); ctx.lineTo(0, -lf[3] * 0.65); ctx.stroke();
      ctx.restore();
    });
    ctx.restore();

    // Sunbeam streaming from kitchen window onto table
    P.drawSunbeam(ctx, wx + 10, wy + 12, wx + ww - 8, 635, -120, 0.2);

    // Retro Coral-Red Wall Clock with beveled rim, cream vintage dial & brass pin (hitbox {515,150,95,95})
    ctx.save();
    ctx.translate(562, 197);
    // Soft wall shadow
    ctx.fillStyle = 'rgba(59, 46, 53, 0.14)';
    ctx.beginPath();
    ctx.arc(3, 5, 43, 0, Math.PI * 2);
    ctx.fill();
    // Outer retro coral casing with glossy highlight & bottom bevel
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.arc(0, 0, 43, 0, Math.PI * 2);
    }, '#e2745a', INK, 2.5, function () {
      ctx.fillStyle = '#c45840';
      ctx.beginPath();
      ctx.arc(5, 6, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e2745a';
      ctx.beginPath();
      ctx.arc(-2, -2, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 240, 230, 0.55)';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, 38.5, Math.PI * 1.1, Math.PI * 1.6);
      ctx.stroke();
    });
    // Recessed cream dial face with subtle inner top bezel shadow
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
    }, '#fffbf0', INK, 2.0, function () {
      ctx.strokeStyle = 'rgba(130, 108, 86, 0.22)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(1.5, 2, 33.5, 0, Math.PI * 2);
      ctx.stroke();
    });
    // Crisp hour ticks & tiny minute dots
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const major = i % 3 === 0;
      ctx.strokeStyle = INK;
      ctx.lineWidth = major ? 2.6 : 1.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (major ? 23.5 : 26.5), Math.sin(a) * (major ? 23.5 : 26.5));
      ctx.lineTo(Math.cos(a) * 30.5, Math.sin(a) * 30.5);
      ctx.stroke();
    }
    // Tapered dark vintage hands (7:30-ish morning!) + coral second hand + brass pin
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-13, 11);
    ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-3, 22);
    ctx.stroke();
    ctx.strokeStyle = '#e06d53';
    ctx.lineWidth = 1.6;
    const secA = t * 1.1;
    ctx.beginPath();
    ctx.moveTo(-Math.cos(secA) * 6, -Math.sin(secA) * 6);
    ctx.lineTo(Math.cos(secA) * 25, Math.sin(secA) * 25);
    ctx.stroke();
    ctx.fillStyle = '#f2c15a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Sage-Green Shaker Kitchen Cabinets, Warm Butcher-Block Countertop & Utensil Crock (matching concept art!)
    // Main cabinet carcass & recessed dark toe-kick plinth
    P.fillStrokeRounded(ctx, 442, 442, 464, 118, 4, '#8db49c', INK, 2.2);
    ctx.fillStyle = '#6c927b';
    ctx.fillRect(444, 546, 460, 12);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(444, 546); ctx.lineTo(904, 546); ctx.stroke();

    // Two wide shaker cabinet bays: top drawer (with brass half-moon cup pull) + double shaker doors (with brass knobs)
    [454, 680].forEach(function (bayX) {
      // Top drawer face
      P.fillStrokeRounded(ctx, bayX, 451, 214, 24, 3, '#9ec3ac', '#5f846e', 1.7);
      ctx.fillStyle = '#f2c361';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(bayX + 107, 462, 7.5, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Left & right recessed shaker cabinet doors
      [bayX, bayX + 110].forEach(function (dx, di) {
        P.fillStrokeRounded(ctx, dx, 480, 104, 62, 3, '#9ec3ac', '#5f846e', 1.7);
        P.fillStrokeRounded(ctx, dx + 9, 488, 86, 46, 2, '#91b8a0', '#6d947c', 1.3);
        // Brass round door knob
        ctx.fillStyle = '#f2c361';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(dx + (di === 0 ? 94 : 10), 506, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    });

    // Warm oak butcher-block countertop with wood grain & soft underside overhang shadow
    ctx.fillStyle = 'rgba(59, 46, 53, 0.14)';
    ctx.fillRect(442, 442, 464, 5);
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.roundRect(432, 424, 484, 19, 4);
    }, '#e8be86', INK, 2.2, function () {
      ctx.fillStyle = '#f5d4a2';
      ctx.fillRect(432, 424, 484, 6);
      ctx.fillStyle = '#cfa069';
      ctx.fillRect(432, 437, 484, 7);
      ctx.strokeStyle = 'rgba(130, 88, 48, 0.28)';
      ctx.lineWidth = 1.1;
      [485, 575, 680, 770, 855].forEach(function (gx) {
        ctx.beginPath(); ctx.moveTo(gx, 425); ctx.lineTo(gx, 442); ctx.stroke();
      });
    });

    // Speckled Ceramic Utensil Crock with Wooden Cooking Spoons on right counter!
    ctx.save();
    ctx.translate(866, 424);
    // Wooden spoon, slotted turner & spatula rising from crock
    [
      { x: -7, ang: -0.22, head: 'round' },
      { x: 0, ang: 0.02, head: 'slot' },
      { x: 7, ang: 0.24, head: 'round' }
    ].forEach(function (ut) {
      ctx.save();
      ctx.translate(ut.x, -26);
      ctx.rotate(ut.ang);
      ctx.fillStyle = '#cf965c';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-2.2, -16, 4.4, 24, 2);
      ctx.fill();
      ctx.stroke();
      if (ut.head === 'slot') {
        P.fillStrokeRounded(ctx, -6, -32, 12, 17, 3, '#dba46a', INK, 1.5);
        ctx.strokeStyle = '#996839';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-2.5, -28); ctx.lineTo(-2.5, -19);
        ctx.moveTo(2.5, -28); ctx.lineTo(2.5, -19);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#dba46a';
        ctx.beginPath();
        ctx.ellipse(0, -24, 5.5, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    });
    // Ceramic crock body with warm rim & speckles
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.roundRect(-14, -30, 28, 30, 5);
    }, '#f5efe2', INK, 1.85, function () {
      ctx.fillStyle = '#e3d8c3';
      ctx.fillRect(5, -30, 12, 32);
      ctx.fillStyle = '#b49e84';
      [[-7, -18], [-2, -11], [4, -22], [-5, -6], [6, -9]].forEach(function (sp) {
        ctx.beginPath(); ctx.arc(sp[0], sp[1], 1.1, 0, Math.PI * 2); ctx.fill();
      });
    });
    P.fillStrokeRounded(ctx, -15, -32, 30, 5, 2.5, '#fbf7ee', INK, 1.5);
    ctx.restore();

    // Retro Butter-Yellow 2-Slice Toaster with Crispy Golden Toast & Steaming Terracotta Mug (matching concept art!)
    ctx.save();
    ctx.translate(502, 424);
    // Two crispy toasted bread slices popping out of toaster slots
    [[-10, -44], [5, -47]].forEach(function (br) {
      ctx.save();
      ctx.translate(br[0], br[1]);
      ctx.fillStyle = '#cf8c4a'; // Crust
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(-12, 16);
      ctx.lineTo(-11, 2);
      ctx.quadraticCurveTo(-15, -6, -6, -8);
      ctx.quadraticCurveTo(0, -10, 6, -8);
      ctx.quadraticCurveTo(15, -6, 11, 2);
      ctx.lineTo(12, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Warm golden toasted crumb interior
      ctx.fillStyle = '#f2cf91';
      ctx.beginPath();
      ctx.moveTo(-8.5, 14);
      ctx.lineTo(-8, 2);
      ctx.quadraticCurveTo(-10, -3.5, 0, -4.8);
      ctx.quadraticCurveTo(10, -3.5, 8, 2);
      ctx.lineTo(8.5, 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    // Tiny chrome toaster feet
    P.fillStrokeRounded(ctx, -25, -4, 8, 5, 2, '#9fa6ad', INK, 1.4);
    P.fillStrokeRounded(ctx, 17, -4, 8, 5, 2, '#9fa6ad', INK, 1.4);
    // Dome-shaped retro butter-yellow toaster body
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-30, -5);
      ctx.lineTo(-28, -26);
      ctx.quadraticCurveTo(-26, -38, -12, -39);
      ctx.lineTo(12, -39);
      ctx.quadraticCurveTo(26, -38, 28, -26);
      ctx.lineTo(30, -5);
      ctx.quadraticCurveTo(30, -2, 26, -2);
      ctx.lineTo(-26, -2);
      ctx.quadraticCurveTo(-30, -2, -30, -5);
      ctx.closePath();
    }, '#f9dc7e', INK, 2.1, function () {
      ctx.fillStyle = '#e7be55';
      ctx.fillRect(14, -40, 20, 40);
      ctx.fillStyle = 'rgba(255, 253, 240, 0.55)';
      ctx.beginPath();
      ctx.ellipse(-10, -31, 14, 4.5, -0.1, 0, Math.PI * 2);
      ctx.fill();
      // Metallic silver lower trim skirt
      ctx.fillStyle = '#cfd5dc';
      ctx.fillRect(-32, -7.5, 64, 7);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-32, -7.5); ctx.lineTo(32, -7.5); ctx.stroke();
    });
    // Side plunger lever & tiny browning dial knob
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(22, -26); ctx.lineTo(22, -13); ctx.stroke();
    P.fillStrokeRounded(ctx, 18, -24, 11, 5.5, 2.5, '#f2c361', INK, 1.4);
    ctx.fillStyle = '#f2c361';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(20, -11, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Cozy Terracotta Coffee Mug with Handle & Animated Rising Steam Wisps!
    ctx.save();
    ctx.translate(558, 424);
    // Curved ear handle
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(10, -21);
      ctx.bezierCurveTo(21, -21, 21, -7, 10, -8);
    }, '#de8763', 3.4, INK, 6.4, 'round');
    // Curved mug body
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-12, -26);
      ctx.lineTo(12, -26);
      ctx.quadraticCurveTo(13, -4, 8, -1);
      ctx.quadraticCurveTo(0, 1.5, -8, -1);
      ctx.quadraticCurveTo(-13, -4, -12, -26);
      ctx.closePath();
    }, '#e28c68', INK, 1.9, function () {
      ctx.fillStyle = '#c9724e';
      ctx.fillRect(4, -27, 12, 30);
      ctx.fillStyle = 'rgba(255, 240, 228, 0.36)';
      ctx.fillRect(-9, -24, 4, 19);
    });
    // Mug rim & rich dark coffee inside
    ctx.fillStyle = '#f2c6ad';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, -26, 12, 3.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6c4430';
    ctx.beginPath(); ctx.ellipse(0, -25.4, 9.2, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    // Soft animated morning steam curls rising gently!
    const stPhase = Math.sin(t * 2.4) * 2.5;
    ctx.strokeStyle = 'rgba(255, 252, 244, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3, -32); ctx.bezierCurveTo(-7 + stPhase, -39, 1 - stPhase, -44, -2, -52);
    ctx.moveTo(4, -33); ctx.bezierCurveTo(8 - stPhase, -40, 1 + stPhase, -46, 5, -53);
    ctx.stroke();
    ctx.restore();

    // Retro Rounded Pastel Mint-Green Refrigerator (Smeg-style, matches hitbox {265,230,150,345})
    P.drawShadowEllipse(ctx, 340, 577, 84, 14, 0.22);
    // Tiny chrome retro legs
    P.fillStrokeRounded(ctx, 282, 562, 12, 12, 4, '#9fa8b0', INK, 1.8);
    P.fillStrokeRounded(ctx, 386, 562, 12, 12, 4, '#9fa8b0', INK, 1.8);
    // Sculpted rounded mint fridge body with 3D side bevel & glossy vertical highlight
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.roundRect(268, 232, 144, 334, 22);
    }, '#a9d8c7', INK, 2.7, function () {
      // Soft 3D left side panel depth
      ctx.fillStyle = '#89bda9';
      ctx.fillRect(266, 230, 22, 340);
      ctx.strokeStyle = 'rgba(62, 98, 86, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(288, 234); ctx.lineTo(288, 564); ctx.stroke();
      // Glossy enamel specular highlight strip along door front
      ctx.fillStyle = 'rgba(244, 255, 250, 0.45)';
      ctx.beginPath();
      ctx.roundRect(296, 246, 16, 304, 8);
      ctx.fill();
      // Soft bottom bevel shade
      ctx.fillStyle = 'rgba(72, 110, 96, 0.20)';
      ctx.fillRect(266, 548, 148, 22);
      // Crisp horizontal freezer/fridge gasket gap
      ctx.fillStyle = '#5f8779';
      ctx.fillRect(268, 351, 144, 6);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(268, 351); ctx.lineTo(412, 351);
      ctx.moveTo(268, 357); ctx.lineTo(412, 357);
      ctx.stroke();
    });

    // Sculpted retro chrome handles (tapered Smeg-style with shine!)
    [[378, 282, 52], [378, 378, 68]].forEach(function (hd) {
      P.fillStrokeRounded(ctx, hd[0], hd[1], 11, hd[2], 5.5, '#dde4eb', INK, 1.85);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(hd[0] + 2.5, hd[1] + 5, 3, hd[2] - 10);
    });

    // Colorful glossy 3D round fridge magnets
    [
      [310, 286, 7.2, '#e4725a'],
      [340, 304, 6.8, '#f5c752'],
      [356, 276, 6.5, '#68a2c7'],
      [325, 266, 5.8, '#f09c5a']
    ].forEach(function (mg) {
      ctx.fillStyle = mg[3];
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(mg[0], mg[1], mg[2], 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath(); ctx.arc(mg[0] - mg[2] * 0.3, mg[1] - mg[2] * 0.3, mg[2] * 0.28, 0, Math.PI * 2); ctx.fill();
    });

    // Cute slightly tilted child's crayon family drawing taped with yellow washi tape at corners!
    ctx.save();
    ctx.translate(332, 424);
    ctx.rotate(-0.045);
    // Paper shadow + cream art sheet
    ctx.fillStyle = 'rgba(59, 46, 53, 0.14)';
    ctx.fillRect(-35, -45, 74, 94);
    P.fillStrokeRounded(ctx, -37, -47, 74, 94, 3, '#fffdf5', INK, 1.75);
    // Smiling crayon sun & grassy meadow
    ctx.fillStyle = '#f5c752';
    ctx.beginPath(); ctx.arc(20, -30, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8cc47a';
    ctx.fillRect(-34, 33, 68, 11);
    // Three happy holding-hands family figures (Mom, Lydia, Dad!)
    [
      [-18, 2, 6.2, '#e06d53', 28],
      [0, 11, 5.2, '#d589c8', 20],
      [18, 0, 6.5, '#5d86ad', 30]
    ].forEach(function (fig) {
      ctx.fillStyle = '#f7d8be';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(fig[0], fig[1], fig[2], 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = fig[3];
      ctx.beginPath();
      ctx.moveTo(fig[0] - 5, fig[1] + fig[2] + 1);
      ctx.lineTo(fig[0] + 5, fig[1] + fig[2] + 1);
      ctx.lineTo(fig[0] + 7, fig[1] + fig[4] - 5);
      ctx.lineTo(fig[0] - 7, fig[1] + fig[4] - 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    // Translucent butter-yellow washi tape strips holding corners
    ctx.fillStyle = 'rgba(244, 206, 108, 0.78)';
    ctx.strokeStyle = 'rgba(130, 102, 48, 0.45)';
    ctx.lineWidth = 1;
    [[-32, -45, -0.55], [32, -45, 0.55], [-32, 44, 0.55], [32, 44, -0.55]].forEach(function (tp) {
      ctx.save();
      ctx.translate(tp[0], tp[1]);
      ctx.rotate(tp[2]);
      ctx.fillRect(-9, -3.5, 18, 7);
      ctx.strokeRect(-9, -3.5, 18, 7);
      ctx.restore();
    });
    ctx.restore();

    // Warm Oak Dining Table with Tapered Legs, Woven Fringed Runner, Flaky Croissant Plate & Glass of Milk! (lunchbox hitbox {690,390,135,105})
    P.drawShadowEllipse(ctx, 738, 586, 174, 18, 0.22);
    // Tapered slightly splayed oak legs (back & front depth!)
    const drawTableLeg = function (xTop, xBot, col) {
      ctx.fillStyle = col;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(xTop - 8, 490);
      ctx.lineTo(xTop + 8, 490);
      ctx.lineTo(xBot + 5.5, 580);
      ctx.lineTo(xBot - 5.5, 580);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };
    drawTableLeg(632, 626, '#8d5f3a');
    drawTableLeg(844, 850, '#8d5f3a');
    drawTableLeg(606, 594, '#b58052');
    drawTableLeg(870, 882, '#b58052');

    // Table under-apron frame
    P.fillStrokeRounded(ctx, 598, 488, 280, 14, 4, '#b58052', INK, 2.0);
    // Warm oak tabletop with wood grain & beveled highlight
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.roundRect(576, 464, 324, 28, 8);
    }, '#d9a471', INK, 2.4, function () {
      ctx.fillStyle = '#e7b887';
      ctx.fillRect(576, 464, 324, 9);
      ctx.fillStyle = '#bd8755';
      ctx.fillRect(576, 484, 324, 10);
      ctx.strokeStyle = 'rgba(128, 84, 46, 0.26)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(588, 474); ctx.lineTo(886, 474);
      ctx.moveTo(615, 480); ctx.lineTo(845, 480);
      ctx.stroke();
    });

    // Soft woven cream-and-coral table runner draping over front table edge with fringe tassels!
    ctx.save();
    ctx.fillStyle = '#fbf3e4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.85;
    ctx.beginPath();
    ctx.roundRect(674, 464, 128, 42, 3);
    ctx.fill();
    ctx.stroke();
    // Coral woven geometric border stripes
    ctx.fillStyle = '#e69882';
    ctx.fillRect(675, 491, 126, 7);
    ctx.strokeStyle = '#fbf3e4';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let tx = 678; tx < 798; tx += 10) {
      ctx.moveTo(tx, 496.5); ctx.lineTo(tx + 5, 492.5); ctx.lineTo(tx + 10, 496.5);
    }
    ctx.stroke();
    // Tiny hanging woven fringe tassels along bottom hem
    ctx.strokeStyle = '#d8b799';
    ctx.lineWidth = 1.4;
    for (let fx = 678; fx <= 798; fx += 5.5) {
      ctx.beginPath();
      ctx.moveTo(fx, 506);
      ctx.lineTo(fx, 513.5);
      ctx.stroke();
    }
    ctx.restore();

    // Ceramic Breakfast Plate with Sculpted Flaky Golden Croissant (matching concept art!)
    ctx.save();
    ctx.translate(634, 466);
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.ellipse(0, 2, 32, 9.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#e2d7c5';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(0, 2, 23, 5.2, 0, 0, Math.PI * 2); ctx.stroke();
    // Sculpted flaky golden-brown crescent croissant!
    ctx.fillStyle = '#e5a454';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-20, 2);
    ctx.bezierCurveTo(-18, -14, 18, -14, 20, 2);
    ctx.quadraticCurveTo(14, 5, 8, 2);
    ctx.quadraticCurveTo(0, 4.5, -8, 2);
    ctx.quadraticCurveTo(-14, 5, -20, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Pastry segment ridges & golden gloss
    ctx.strokeStyle = '#a86728';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-9, -8); ctx.quadraticCurveTo(-11, -2, -8, 2);
    ctx.moveTo(0, -10); ctx.quadraticCurveTo(-1, -3, 0, 3);
    ctx.moveTo(9, -8); ctx.quadraticCurveTo(11, -2, 8, 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 240, 200, 0.50)';
    ctx.beginPath(); ctx.ellipse(-3, -6, 7, 2.2, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Clear Glass of Creamy White Milk with translucent rim highlight!
    ctx.save();
    ctx.translate(834, 466);
    // Glass outer silhouette
    ctx.fillStyle = 'rgba(222, 242, 250, 0.62)';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.85;
    ctx.beginPath();
    ctx.moveTo(-12.5, -34);
    ctx.lineTo(12.5, -34);
    ctx.lineTo(10, 0);
    ctx.quadraticCurveTo(0, 3.5, -10, 0);
    ctx.closePath();
    ctx.fill();
    // Creamy milk fill inside glass
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath();
    ctx.moveTo(-10.5, -22);
    ctx.lineTo(10.5, -22);
    ctx.lineTo(8.5, -2);
    ctx.quadraticCurveTo(0, 1.0, -8.5, -2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2ece0';
    ctx.beginPath(); ctx.ellipse(0, -22, 10.5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
    // Re-stroke glass outline + vertical specular sheen + top rim ellipse
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.85;
    ctx.beginPath();
    ctx.moveTo(-12.5, -34);
    ctx.lineTo(12.5, -34);
    ctx.lineTo(10, 0);
    ctx.quadraticCurveTo(0, 3.5, -10, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.fillRect(-8.5, -31, 3.2, 27);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(0, -34, 12.5, 3.2, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // Collectible: LUNCH BOX (visible if not picked up)
    if (!inv.lunch) {
      drawCollectible(ctx, 756, 438, 468, 38, 8, 54, t, 0.8, function (bob) {
        Props.drawLunchBox(ctx, 756, 436 + bob, 1.0);
      });
    }

    // Cozy Entryway Tufted Shoe Bench with Slatted Rack & Tiny Kids' Sneakers (matching concept art!)
    ctx.save();
    P.drawShadowEllipse(ctx, 992, 577, 58, 10, 0.18);
    // Tapered wooden bench legs & slatted lower shoe shelf
    P.fillStrokeRounded(ctx, 942, 518, 9, 54, 3, '#b58052', INK, 1.9);
    P.fillStrokeRounded(ctx, 1033, 518, 9, 54, 3, '#b58052', INK, 1.9);
    P.fillStrokeRounded(ctx, 944, 554, 96, 8, 3, '#c89564', INK, 1.8);
    // Slatted rack crossbars
    ctx.strokeStyle = '#91633d';
    ctx.lineWidth = 1.4;
    for (let sx = 958; sx <= 1026; sx += 11) {
      ctx.beginPath(); ctx.moveTo(sx, 555); ctx.lineTo(sx, 561); ctx.stroke();
    }
    // Bench apron rail under cushion
    P.fillStrokeRounded(ctx, 940, 514, 104, 10, 3.5, '#c89564', INK, 1.9);
    // Plump tufted peach-coral seat cushion with button dimples!
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.roundRect(938, 496, 108, 22, 9);
    }, '#f0a68e', INK, 2.0, function () {
      ctx.fillStyle = '#f8c1ae';
      ctx.fillRect(938, 496, 108, 7);
      ctx.fillStyle = '#db8a72';
      ctx.fillRect(938, 512, 108, 8);
      // Tufted diamond stitch lines & dimple buttons
      ctx.strokeStyle = 'rgba(155, 82, 62, 0.34)';
      ctx.lineWidth = 1.1;
      [964, 992, 1020].forEach(function (bx) {
        ctx.beginPath();
        ctx.moveTo(bx - 12, 505); ctx.lineTo(bx, 500); ctx.lineTo(bx + 12, 505);
        ctx.stroke();
        ctx.fillStyle = '#c8735b';
        ctx.beginPath(); ctx.arc(bx, 505, 2.1, 0, Math.PI * 2); ctx.fill();
      });
    });
    // Two neat miniature pairs of cute kids' sneakers on lower rack!
    [
      [962, '#ec8c7a', '#f7b2a4'],
      [982, '#ec8c7a', '#f7b2a4'],
      [1004, '#e6d7b8', '#f5ecda'],
      [1022, '#e6d7b8', '#f5ecda']
    ].forEach(function (sn) {
      const sx = sn[0];
      P.fillStrokeRounded(ctx, sx - 8, 543, 16, 12, 5, sn[1], INK, 1.5);
      // Crisp white sneaker sole & toe cap
      ctx.fillStyle = '#fffdf8';
      ctx.fillRect(sx - 7, 551, 14, 3);
      ctx.beginPath(); ctx.arc(sx + 5, 549.5, 3.2, 0, Math.PI * 2); ctx.fill();
      // Tiny criss-cross laces
      ctx.strokeStyle = '#fffdf8';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(sx - 3, 546); ctx.lineTo(sx + 2, 546);
      ctx.moveTo(sx - 2, 548.5); ctx.lineTo(sx + 2, 548.5);
      ctx.stroke();
    });
    ctx.restore();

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

    // Framed wooden tool pegboard with richly illustrated tools!
    P.fillStrokeRounded(ctx, 226, 162, 200, 138, 7, '#a8784e', INK, 2.2);
    P.fillStrokeRounded(ctx, 234, 170, 184, 122, 4, '#e5d4b7', INK, 1.7);
    ctx.fillStyle = 'rgba(70, 56, 42, 0.24)';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 8; c++) {
        ctx.beginPath();
        ctx.arc(250 + c * 21, 186 + r * 28, 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Open-end steel wrench with beveled highlight
    P.fillStrokeRounded(ctx, 260, 210, 10, 54, 4, '#8d9ba8', INK, 1.5);
    ctx.fillStyle = '#b4c0cb'; ctx.fillRect(262.5, 213, 3, 48);
    ctx.fillStyle = '#8d9ba8'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(265, 203, 11.5, 0.48, Math.PI * 2 - 0.48);
    ctx.lineTo(265, 203);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Curved claw hammer with wood handle & red rubber grip
    ctx.fillStyle = '#6c7985'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(298, 198); ctx.lineTo(324, 198);
    ctx.quadraticCurveTo(334, 200, 336, 210);
    ctx.quadraticCurveTo(328, 205, 322, 208);
    ctx.lineTo(298, 209);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    P.fillStrokeRounded(ctx, 309, 208, 9, 56, 3.5, '#d6a16c', INK, 1.5);
    P.fillStrokeRounded(ctx, 308, 238, 11, 27, 4, '#e06d53', INK, 1.5);
    // Yellow-handled Phillips screwdriver
    P.fillStrokeRounded(ctx, 351, 194, 13, 28, 5, '#f6cc5e', INK, 1.6);
    ctx.strokeStyle = '#c4962e'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(355, 197); ctx.lineTo(355, 219); ctx.moveTo(360, 197); ctx.lineTo(360, 219); ctx.stroke();
    P.fillStrokeRounded(ctx, 355.5, 222, 4, 42, 1.5, '#aeb8c2', INK, 1.3);
    // Masking tape roll & small red-handled hand saw hanging right
    ctx.fillStyle = '#7bb89a'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(392, 210, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e5d4b7';
    ctx.beginPath(); ctx.arc(392, 210, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Little wooden peg shelf at bottom of pegboard
    P.fillStrokeRounded(ctx, 376, 252, 34, 16, 4, '#e7876f', INK, 1.5);
    ctx.fillStyle = '#fffdf8'; ctx.fillRect(383, 256, 20, 6);

    // Industrial steel shelving rack with beveled pastel bins & taped cardboard boxes!
    P.drawShadowEllipse(ctx, 514, 534, 80, 9, 0.18);
    // Side upright steel rails with tiny holes
    P.fillStrokeRounded(ctx, 438, 214, 10, 316, 3, '#7b8894', INK, 2.0);
    P.fillStrokeRounded(ctx, 580, 214, 10, 316, 3, '#7b8894', INK, 2.0);
    P.fillStrokeRounded(ctx, 438, 214, 152, 10, 3, '#8f9ca8', INK, 2.0);
    const binCols = [['#7ab598', '#629c7f'], ['#f4c66c', '#dca94c'], ['#7a9ec2', '#6084a8']];
    for (let s = 0; s < 3; s++) {
      const sy = 250 + s * 90;
      // Steel shelf ledge with front bevel
      P.fillStrokeRounded(ctx, 444, sy + 52, 140, 10, 2, '#9aa6b2', INK, 1.7);
      // Labeled lidded plastic storage tote bin
      P.fillStrokeRounded(ctx, 454, sy + 6, 66, 46, 5, binCols[s][0], INK, 1.8);
      P.fillStrokeRounded(ctx, 451, sy + 1, 72, 9, 3.5, binCols[s][1], INK, 1.6);
      P.fillStrokeRounded(ctx, 471, sy + 20, 32, 13, 2.5, '#fffdf7', INK, 1.2);
      ctx.strokeStyle = 'rgba(80, 72, 66, 0.35)'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(476, sy + 26.5); ctx.lineTo(498, sy + 26.5); ctx.stroke();
      // Taped kraft cardboard box beside tote
      P.fillStrokeRounded(ctx, 526, sy + 14, 50, 38, 3, '#dfb685', INK, 1.75);
      ctx.fillStyle = '#c89b68'; ctx.fillRect(558, sy + 15, 17, 36);
      ctx.fillStyle = 'rgba(244, 214, 152, 0.78)'; ctx.fillRect(545, sy + 14, 12, 14);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.strokeRect(545, sy + 14, 12, 14);
    }

    // Lydia's cute upgraded pink scooter (matches hitbox {250,425,145,155})
    if (!(plot && plot.hideGarageScooter)) {
      Props.drawPinkScooter(ctx, 320, 552, 1.0);
    }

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

    // Layered rolling distant & foreground hills
    ctx.fillStyle = '#97c988';
    ctx.beginPath();
    ctx.moveTo(gx, gy + gh);
    ctx.lineTo(gx, gy + 268);
    ctx.quadraticCurveTo(gx + 210, gy + 220, gx + 420, gy + 260);
    ctx.quadraticCurveTo(gx + 540, gy + 235, gx + gw, gy + 258);
    ctx.lineTo(gx + gw, gy + gh);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#7bb470';
    ctx.beginPath();
    ctx.moveTo(gx, gy + gh);
    ctx.lineTo(gx, gy + 292);
    ctx.quadraticCurveTo(gx + 170, gy + 244, gx + 340, gy + 288);
    ctx.quadraticCurveTo(gx + 500, gy + 250, gx + gw, gy + 278);
    ctx.lineTo(gx + gw, gy + gh);
    ctx.closePath();
    ctx.fill();

    // Charming neighborhood house with terracotta tiled roof, shutters & brick chimney
    P.fillStrokeRounded(ctx, gx + 172, gy + 204, 15, 36, 2, '#c86c58', '#8d5144', 1.4);
    P.fillStrokeRounded(ctx, gx + 108, gy + 244, 96, 70, 4, '#f7ede0', '#9f8872', 1.8);
    ctx.fillStyle = '#d8836c';
    ctx.strokeStyle = '#8d5144';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(gx + 96, gy + 246);
    ctx.lineTo(gx + 156, gy + 202);
    ctx.lineTo(gx + 216, gy + 246);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    P.fillStrokeRounded(ctx, gx + 130, gy + 264, 21, 24, 3, '#c7e8f5', '#8d755e', 1.4);
    P.fillStrokeRounded(ctx, gx + 161, gy + 264, 21, 24, 3, '#c7e8f5', '#8d755e', 1.4);

    // Sunlit layered trees with trunks
    [[344, 258, 46], [562, 248, 54]].forEach(function (tr) {
      ctx.fillStyle = '#8c6244';
      ctx.fillRect(gx + tr[0] - 6, gy + tr[1] + 24, 12, 48);
      ctx.fillStyle = '#5a9465';
      ctx.beginPath(); ctx.arc(gx + tr[0], gy + tr[1], tr[2], 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#75b279';
      ctx.beginPath(); ctx.arc(gx + tr[0] - 10, gy + tr[1] - 10, tr[2] * 0.66, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#92ca88';
      ctx.beginPath(); ctx.arc(gx + tr[0] - 16, gy + tr[1] - 18, tr[2] * 0.36, 0, Math.PI * 2); ctx.fill();
    });

    // Foreground meadow, cute low neighborhood fence & paved driveway strip
    ctx.fillStyle = '#8cc27a';
    ctx.fillRect(gx, gy + 298, gw, 38);
    ctx.fillStyle = '#fffaf0';
    for (let fx = gx + 12; fx < gx + gw; fx += 24) {
      ctx.fillRect(fx, gy + 292, 7, 20);
    }
    ctx.fillRect(gx, gy + 298, gw, 4);
    ctx.fillStyle = '#cbc4b8';
    ctx.fillRect(gx, gy + 328, gw, 76);
    ctx.restore();

    // Raised segmented garage door lip with paneled slats at top of opening
    P.fillStrokeRounded(ctx, gx, gy, gw, 32, 0, '#fbf5e8', INK, 2.2);
    ctx.strokeStyle = '#d3cbbd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy + 16);
    ctx.lineTo(gx + gw, gy + 16);
    ctx.stroke();
    for (let px = gx + 28; px < gx + gw - 60; px += 140) {
      ctx.strokeRect(px, gy + 4, 110, 8);
      ctx.strokeRect(px, gy + 20, 110, 8);
    }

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
      Chars.drawCharacterWithSkinMagic(ctx, state, 'mom', momX, C.WALK_Y, t, function () {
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
