(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Scenes = window.LydiaGame.Scenes || {};

  function drawSteamWisps(ctx, cx, startY, count, spread, t) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 250, 238, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const offset = count === 1 ? 0 : (i / (count - 1) - 0.5) * spread;
      const sx = cx + offset;
      const sway = Math.sin(t * 2.4 + i * 1.4) * 3.4;
      ctx.beginPath();
      ctx.moveTo(sx, startY);
      ctx.bezierCurveTo(sx + sway, startY - 9, sx - sway, startY - 18, sx + sway * 0.5, startY - 27);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSteamingDish(ctx, cx, cy, kind, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);

    if (kind === 'soup') {
      // Soft wooden trivet shadow under pot
      P.drawShadowEllipse(ctx, 0, 14, 31, 6, 0.2);
      // Terracotta side ear handles
      ctx.fillStyle = '#cc684e';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      [-1, 1].forEach(function (side) {
        ctx.beginPath();
        ctx.ellipse(side * 28, -5, 6.5, 4.2, side * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      // Sculpted rounded terracotta clay soup pot
      P.drawClippedShape(ctx, function () {
        ctx.beginPath();
        ctx.moveTo(-27, -8);
        ctx.quadraticCurveTo(-28, 14, 0, 15);
        ctx.quadraticCurveTo(28, 14, 27, -8);
        ctx.closePath();
      }, '#df7458', INK, 1.9, function () {
        const g = ctx.createLinearGradient(-27, -8, 27, 14);
        g.addColorStop(0, '#ec8a6c');
        g.addColorStop(0.6, '#d96c50');
        g.addColorStop(1, '#b6523a');
        ctx.fillStyle = g;
        ctx.fillRect(-30, -10, 60, 28);
        ctx.fillStyle = 'rgba(255, 240, 224, 0.28)';
        ctx.beginPath();
        ctx.ellipse(-13, 1, 5, 8, -0.2, 0, Math.PI * 2);
        ctx.fill();
      });
      // Rim & golden tomato-egg soup broth
      ctx.fillStyle = '#e78769';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, -8, 28, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8d26a';
      ctx.beginPath();
      ctx.ellipse(0, -8, 23.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Wispy silky egg ribbons
      ctx.fillStyle = '#fff5cc';
      ctx.beginPath();
      ctx.ellipse(-4, -9, 10, 3, -0.15, 0, Math.PI * 2);
      ctx.ellipse(9, -6.5, 7, 2.3, 0.2, 0, Math.PI * 2);
      ctx.fill();
      // Plump red tomato chunks & green scallion rings
      ctx.fillStyle = '#de4f43';
      [[-11, -8, 3.6], [6, -9.5, 3.3], [-1, -5.5, 3.0]].forEach(function (tm) {
        ctx.beginPath(); ctx.arc(tm[0], tm[1], tm[2], 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#5da458';
      [[-5, -10], [13, -8], [2, -8.5], [-14, -6]].forEach(function (sc) {
        ctx.beginPath(); ctx.arc(sc[0], sc[1], 1.9, 0, Math.PI * 2); ctx.fill();
      });
      drawSteamWisps(ctx, 0, -18, 3, 22, t);
    } else if (kind === 'dumplings') {
      // Sculpted porcelain oval platter with delicate glaze rim
      P.drawShadowEllipse(ctx, 0, 12, 37, 7, 0.18);
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.ellipse(0, 2, 36, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#c8d6dc';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 2, 30, 9.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Leafy green broccoli florets flanking platter
      [[-24, 1], [23, 0]].forEach(function (br) {
        ctx.fillStyle = '#4e914a';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(br[0] - 2.5, br[1], 4.2, 0, Math.PI * 2);
        ctx.arc(br[0] + 2.5, br[1] - 1, 4.0, 0, Math.PI * 2);
        ctx.arc(br[0], br[1] - 3.5, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#73b969';
        ctx.beginPath();
        ctx.arc(br[0] - 1, br[1] - 2.5, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Plump golden pleated crescent dumplings
      [[-12, -3, -0.15], [0, -5, 0.04], [12, -3, 0.16], [-7, 3.5, -0.08], [6, 3.5, 0.1]].forEach(function (d) {
        ctx.save();
        ctx.translate(d[0], d[1]);
        ctx.rotate(d[2]);
        const dg = ctx.createLinearGradient(0, -6, 0, 5);
        dg.addColorStop(0, '#fff7dc');
        dg.addColorStop(0.7, '#f5dea6');
        dg.addColorStop(1, '#ddb66d');
        ctx.fillStyle = dg;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-9, 2);
        ctx.quadraticCurveTo(-7, -6.5, 0, -6.5);
        ctx.quadraticCurveTo(7, -6.5, 9, 2);
        ctx.quadraticCurveTo(0, 5.5, -9, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Pleated crimp lines along dumpling crest
        ctx.strokeStyle = 'rgba(130, 88, 42, 0.55)';
        ctx.lineWidth = 1.0;
        [-4, 0, 4].forEach(function (px) {
          ctx.beginPath();
          ctx.moveTo(px, -5.8);
          ctx.lineTo(px * 0.7, -2.5);
          ctx.stroke();
        });
        ctx.restore();
      });
      drawSteamWisps(ctx, 0, -14, 2, 16, t);
    } else if (kind === 'milk') {
      // Beveled oak wooden coaster
      P.drawShadowEllipse(ctx, 0, 14, 17, 4.5, 0.22);
      P.fillStrokeRounded(ctx, -16, 9, 32, 6, 3, '#c48d5d', INK, 1.5);
      // Curved ceramic handle
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.arc(10.5, 0, 5.6, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      ctx.strokeStyle = '#fff5e4';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // Tapered cream stoneware milk mug
      P.drawClippedShape(ctx, function () {
        ctx.beginPath();
        ctx.moveTo(-11, -11);
        ctx.lineTo(11, -11);
        ctx.quadraticCurveTo(10.5, 9, 7, 10.5);
        ctx.lineTo(-7, 10.5);
        ctx.quadraticCurveTo(-10.5, 9, -11, -11);
        ctx.closePath();
      }, '#fff8ec', INK, 1.8, function () {
        const mg = ctx.createLinearGradient(-11, 0, 11, 0);
        mg.addColorStop(0, '#fffdf7');
        mg.addColorStop(0.68, '#f8ebd8');
        mg.addColorStop(1, '#e6d0b4');
        ctx.fillStyle = mg;
        ctx.fillRect(-12, -12, 24, 24);
      });
      // Creamy warm milk top surface
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, -11, 10.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cute hand-painted coral heart on mug front
      ctx.fillStyle = '#e57b65';
      ctx.beginPath();
      ctx.moveTo(0, 4.5);
      ctx.bezierCurveTo(-5.2, 1.2, -5.2, -3.2, -2.0, -3.2);
      ctx.bezierCurveTo(-0.5, -3.2, 0, -1.6, 0, -1.6);
      ctx.bezierCurveTo(0, -1.6, 0.5, -3.2, 2.0, -3.2);
      ctx.bezierCurveTo(5.2, -3.2, 5.2, 1.2, 0, 4.5);
      ctx.fill();
      drawSteamWisps(ctx, 0, -16, 2, 10, t);
    }
    ctx.restore();
  }

  function drawStackedTableware(ctx, cx, cy) {
    const INK = window.LydiaGame.Constants.INK;
    ctx.save();
    ctx.translate(cx, cy);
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

  function drawPlaceSetting(ctx, x, y, eaten, accent) {
    const INK = window.LydiaGame.Constants.INK;
    ctx.save();
    ctx.translate(x, y);
    // Footed porcelain rice bowl
    ctx.fillStyle = accent || '#e6f1ec';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -1, 13.5, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.ellipse(0, -1, 13.5, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (!eaten) {
      ctx.fillStyle = '#fff9ea';
      ctx.beginPath();
      ctx.arc(0, -2, 8.2, Math.PI, 0);
      ctx.fill();
    }
    // Little wooden chopstick rest + tapered chopsticks
    ctx.fillStyle = '#d49a6a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.fillRect(15, 2, 7, 3.2);
    ctx.strokeRect(15, 2, 7, 3.2);
    ctx.strokeStyle = '#8d5d38';
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(14, -4); ctx.lineTo(26, 6);
    ctx.moveTo(17, -4); ctx.lineTo(29, 6);
    ctx.stroke();
    ctx.restore();
  }

  function drawDiningChair(ctx, cx, baseY, side) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, baseY);
    // Character-proportioned oak side dining chair (side = -1 left chair facing right; +1 right chair facing left)
    const bx = side < 0 ? -28 : 16;
    const bxInner = side < 0 ? -22 : 12;
    // Tall curved backrest stile on outer edge
    P.fillStrokeRounded(ctx, bx, -158, 12, 82, 4, '#c48d57', INK, 2.0);
    P.fillStrokeRounded(ctx, bx - 2, -164, 16, 14, 5, '#d9a46c', INK, 2.0);
    // Backrest horizontal slats
    P.fillStrokeRounded(ctx, bxInner, -138, 10, 10, 3, '#dfb07d', INK, 1.4);
    P.fillStrokeRounded(ctx, bxInner, -114, 10, 10, 3, '#dfb07d', INK, 1.4);
    // Thick beveled wooden seat plank (seat top at y = -84 -> world y = 532!)
    P.fillStrokeRounded(ctx, -30, -84, 60, 13, 5, '#e3b27a', INK, 2.1);
    // Soft seat cushion pad
    P.fillStrokeRounded(ctx, -24, -89, 48, 8, 4, '#f6e4d2', INK, 1.6);
    // Tapered sturdy chair legs + lower stretcher rail
    P.fillStrokeRounded(ctx, -24, -72, 9, 72, 3, '#b67f4c', INK, 1.9);
    P.fillStrokeRounded(ctx, 15, -72, 9, 72, 3, '#b67f4c', INK, 1.9);
    P.fillStrokeRounded(ctx, -18, -28, 36, 6, 2.5, '#a36e3f', INK, 1.5);
    ctx.restore();
  }

  function drawCenterDiningChair(ctx, cx, baseY) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, baseY);
    // Front-facing oak dining chair behind the table with slatted backrest & coral toddler booster cushion!
    P.fillStrokeRounded(ctx, -30, -158, 60, 16, 5, '#d9a46c', INK, 2.0);
    P.fillStrokeRounded(ctx, -28, -148, 9, 70, 3, '#c48d57', INK, 1.9);
    P.fillStrokeRounded(ctx, 19, -148, 9, 70, 3, '#c48d57', INK, 1.9);
    [-10, 4].forEach(function (sx) {
      P.fillStrokeRounded(ctx, sx, -144, 6, 62, 2.5, '#dfb07d', INK, 1.4);
    });
    P.fillStrokeRounded(ctx, -32, -84, 64, 13, 5, '#e3b27a', INK, 2.0);
    P.fillStrokeRounded(ctx, -26, -96, 52, 14, 6, '#f4b5a0', INK, 1.7);
    P.fillStrokeRounded(ctx, -25, -72, 9, 72, 3, '#b67f4c', INK, 1.8);
    P.fillStrokeRounded(ctx, 16, -72, 9, 72, 3, '#b67f4c', INK, 1.8);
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

    // Warm golden-evening kitchen walls with subtle vertical plaster warmth
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 520);
    wallGrad.addColorStop(0, '#ebd3b2');
    wallGrad.addColorStop(0.6, '#e7cca6');
    wallGrad.addColorStop(1, '#ddbe93');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, WIDTH, 520);

    // Checkered soft mint-and-cream ceramic tile backsplash behind counter
    const bx = 430, by = 345, bw = 490, bh = 86;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 17; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#faf4e9' : '#cbe0d4';
        ctx.fillRect(bx + c * 29, by + r * 29, 29, 29);
      }
    }
    ctx.strokeStyle = 'rgba(110, 130, 120, 0.34)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(bx, by, bw, bh);

    // Ceiling crown trim & warm checkered tile floor
    ctx.fillStyle = '#fff5e4';
    ctx.fillRect(0, 0, WIDTH, 22);
    ctx.strokeStyle = '#d3bea0';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 22); ctx.lineTo(WIDTH, 22); ctx.stroke();
    P.drawTileFloor(ctx, 520, '#dfd4c2', '#cbd8d0');

    // Warm glowing evening pendant lamps + golden light pool over dinner table
    P.drawCeilingLamp(ctx, 550, 44, '#e07a5f');
    P.drawCeilingLamp(ctx, 845, 48, '#f0be7a');
    const pool = ctx.createRadialGradient(800, 455, 24, 800, 465, 290);
    pool.addColorStop(0, 'rgba(255, 226, 152, 0.28)');
    pool.addColorStop(1, 'rgba(255, 226, 152, 0)');
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.arc(800, 465, 290, 0, Math.PI * 2);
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

    // Sculpted Retro Coral Wall Clock with brass inner rim, 12 hour ticks & clear 6:30 hands
    ctx.save();
    ctx.translate(562, 197);
    P.drawShadowEllipse(ctx, 2, 42, 34, 6, 0.12);
    const cg = ctx.createLinearGradient(-42, -42, 42, 42);
    cg.addColorStop(0, '#ec876c');
    cg.addColorStop(1, '#c95c43');
    P.fillStrokeRounded(ctx, -42, -42, 84, 84, 42, cg, INK, 2.5);
    ctx.fillStyle = '#fffbf0';
    ctx.strokeStyle = '#d4a34b';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 0, 33, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // 12 dial tick marks
    for (let h = 0; h < 12; h++) {
      const ang = (h / 12) * Math.PI * 2 - Math.PI / 2;
      const major = h % 3 === 0;
      ctx.strokeStyle = major ? INK : '#9c8c7c';
      ctx.lineWidth = major ? 2.2 : 1.3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * (major ? 23 : 26), Math.sin(ang) * (major ? 23 : 26));
      ctx.lineTo(Math.cos(ang) * 29.5, Math.sin(ang) * 29.5);
      ctx.stroke();
    }
    // 6:30 PM hands (hour halfway between 6 & 7, minute at 6)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-7.5, 14.5); ctx.stroke();
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 23.5); ctx.stroke();
    ctx.fillStyle = '#e5b248';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Sage-Green Shaker Kitchen Countertop with woodgrain oak counter & brass drawer pulls
    P.fillStrokeRounded(ctx, 442, 442, 464, 118, 4, '#8db49c', INK, 2.2);
    const ctGrad = ctx.createLinearGradient(0, 424, 0, 443);
    ctGrad.addColorStop(0, '#f0cb94');
    ctGrad.addColorStop(1, '#d8a66c');
    P.fillStrokeRounded(ctx, 432, 424, 484, 19, 4, ctGrad, INK, 2.2);
    [454, 680].forEach(function (bayX) {
      P.fillStrokeRounded(ctx, bayX, 451, 214, 24, 3, '#9ec3ac', '#5f846e', 1.6);
      P.fillStrokeRounded(ctx, bayX + 94, 460, 26, 5, 2.5, '#e2b659', INK, 1.1);
      P.fillStrokeRounded(ctx, bayX, 480, 104, 62, 3, '#9ec3ac', '#5f846e', 1.6);
      P.fillStrokeRounded(ctx, bayX + 110, 480, 104, 62, 3, '#9ec3ac', '#5f846e', 1.6);
      ctx.fillStyle = '#e2b659';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      [bayX + 92, bayX + 122].forEach(function (kx) {
        ctx.beginPath(); ctx.arc(kx, 510, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    });

    // Pastel Cream Retro Refrigerator with sculpted gloss & Lydia's sunflower painting magnet
    P.drawShadowEllipse(ctx, 338, 566, 78, 12, 0.2);
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, 268, 232, 140, 326, 20);
    }, '#f8f2e4', INK, 2.4, function () {
      const fg = ctx.createLinearGradient(268, 232, 408, 232);
      fg.addColorStop(0, '#fffdf7');
      fg.addColorStop(0.76, '#f6eedc');
      fg.addColorStop(1, '#e6dac4');
      ctx.fillStyle = fg;
      ctx.fillRect(268, 232, 140, 326);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fillRect(278, 246, 12, 296);
    });
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(268, 344); ctx.lineTo(408, 344); ctx.stroke();
    P.fillStrokeRounded(ctx, 384, 272, 10, 46, 5, '#d5c8b6', INK, 1.5);
    P.fillStrokeRounded(ctx, 384, 372, 10, 62, 5, '#d5c8b6', INK, 1.5);
    Props.drawSunflowerPainting(ctx, 324, 288, 0.44);
    // Cute little red magnet dot pinning Lydia's sunflower art
    ctx.fillStyle = '#e06d53';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(324, 265, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Counter Items: Stacked Tableware (before set) OR Steaming Warm Milk Mug (after dinner)
    if (!plot.tableSet && !plot.holdingTableware) {
      P.drawSparkles(ctx, 480, 404, 44, t);
      drawStackedTableware(ctx, 480, 412);
    }
    if (plot.dinnerDone && !plot.milkDrunk) {
      P.drawSparkles(ctx, 480, 404, 48, t);
      drawSteamingDish(ctx, 480, 410, 'milk', t);
    }
    // Steaming soup pot waiting on counter before Mom serves it
    if (!plot.momServed) {
      drawSteamingDish(ctx, 640, 412, 'soup', t);
    }

    // Garage door on right (closed for evening)
    Props.drawInteriorDoor(ctx, 1072, 222, 164, 300, '#8ba896', 'left');

    const eatingDinner = Boolean(state.lydia && state.lydia.animState === 'eat');

    // Mom & Dad standing/walking in kitchen (during seated dinner they render seated at the foreground table!)
    if (!eatingDinner && World && World.isCharacterInRoom(state, 'mom', 'dining_kitchen')) {
      const mc = state.characters.mom;
      const mx = mc && mc.x != null ? mc.x : 548;
      const mFace = mc && mc.faceDir != null ? mc.faceDir : 1;
      const mPose = (mc && mc.pose) || 'idle';
      const mWalking = Boolean(mc && mc.walking);
      const mWalkPhase = (mc && mc.walkPhase) || 0;
      const mAlpha = mc && mc.alpha != null ? mc.alpha : 1;
      const mStepUpY = (mc && mc.stepUpY) || 0;
      if (plot.tableSet && !plot.momServed) P.drawSparkles(ctx, mx, 430, 56, t);
      ctx.save();
      if (mAlpha < 0.999) ctx.globalAlpha = Math.max(0, mAlpha);
      Chars.drawCharacterWithSkinMagic(ctx, state, 'mom', mx, C.WALK_Y + mStepUpY, t, function () {
        Chars.drawMom(ctx, mx, C.WALK_Y + mStepUpY, mFace, mPose, t, {
          state: state,
          walking: mWalking,
          walkPhase: mWalkPhase,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'mom') : null
        });
      });
      ctx.restore();
    }

    if (!eatingDinner && World && World.isCharacterInRoom(state, 'dad', 'dining_kitchen')) {
      const dc = state.characters.dad;
      const dx = dc && dc.x != null ? dc.x : 1008;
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
   * ROOM 1 FOREGROUND: Scaled-up Family Dining Table, Chairs & Seated Dinner!
   * Drawn AFTER walking hero so characters walking past pass naturally BEHIND the table & chairs!
   * ----------------------------------------------------------- */
  function drawDiningKitchenForeground(ctx, state, t, carriedItems) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art.Characters;
    const Skel = window.LydiaGame.Skeleton;
    const World = window.LydiaGame.World;
    const plot = state.plot || {};
    const eatingDinner = Boolean(state.lydia && state.lydia.animState === 'eat');

    // Grounded foreground shadow beneath the scaled-up dining set (baseY = 616, in front of WALK_Y = 602!)
    P.drawShadowEllipse(ctx, 778, 622, 206, 19, 0.24);

    // 1. Center dining chair (behind table)
    drawCenterDiningChair(ctx, 778, 610);

    // 2. If eating dinner, Lydia sits on the center chair facing the dishes!
    if (eatingDinner) {
      const prevSeated = state.lydia.seatedAtTable;
      state.lydia.seatedAtTable = true;
      Chars.drawLydia(ctx, state, t, carriedItems || { eatFood: 'dumpling' });
      state.lydia.seatedAtTable = prevSeated;
    }

    // 3. Left & Right character-proportioned dining chairs (+ seated Mom & Dad during dinner!)
    drawDiningChair(ctx, 600, 616, -1);
    if (eatingDinner && World && World.isCharacterInRoom(state, 'mom', 'dining_kitchen')) {
      const mc = state.characters.mom;
      const mx = mc && mc.x != null ? mc.x : 606;
      Chars.drawMom(ctx, mx, C.WALK_Y + 4, 1, 'sit', t, {
        state: state,
        speech: Skel ? Skel.getSpeakerSpeech(state, 'mom') : null
      });
    }

    drawDiningChair(ctx, 956, 616, 1);
    if (eatingDinner && World && World.isCharacterInRoom(state, 'dad', 'dining_kitchen')) {
      const dc = state.characters.dad;
      const dx = dc && dc.x != null ? dc.x : 950;
      Chars.drawDad(ctx, dx, C.WALK_Y + 4, -1, 'sit', t, {
        state: state,
        speech: Skel ? Skel.getSpeakerSpeech(state, 'dad') : null
      });
    }

    // 4. Scaled-up Foreground Oak Dining Table (x=632..924, width 292px, top y=478, legs down to y=616!)
    P.fillStrokeRounded(ctx, 650, 504, 17, 112, 4, '#a97549', INK, 2.2);
    P.fillStrokeRounded(ctx, 889, 504, 17, 112, 4, '#a97549', INK, 2.2);
    P.fillStrokeRounded(ctx, 654, 498, 248, 20, 4, '#b88255', INK, 2.0);
    // Beveled oak tabletop with warm woodgrain lines
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, 630, 476, 296, 28, 8);
    }, '#dca870', INK, 2.4, function () {
      const tg = ctx.createLinearGradient(0, 476, 0, 504);
      tg.addColorStop(0, '#ebbd86');
      tg.addColorStop(0.6, '#d9a268');
      tg.addColorStop(1, '#bc854f');
      ctx.fillStyle = tg;
      ctx.fillRect(630, 476, 296, 28);
      ctx.strokeStyle = 'rgba(130, 82, 42, 0.26)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(646, 486); ctx.lineTo(910, 486);
      ctx.moveTo(664, 494); ctx.lineTo(892, 494);
      ctx.stroke();
    });

    // Draped Cream-and-Coral Gingham Table Runner with scalloped hem & cloth fold shadow
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(690, 476);
      ctx.lineTo(866, 476);
      ctx.lineTo(870, 548);
      ctx.quadraticCurveTo(844, 555, 822, 548);
      ctx.quadraticCurveTo(800, 555, 778, 548);
      ctx.quadraticCurveTo(756, 555, 734, 548);
      ctx.quadraticCurveTo(712, 555, 686, 548);
      ctx.closePath();
    }, '#fff8ed', INK, 2.0, function () {
      ctx.fillStyle = '#f3bca7';
      for (let gx = 684; gx < 874; gx += 18) {
        for (let gy = 476; gy < 556; gy += 18) {
          ctx.fillRect(gx, gy, 9, 9);
          ctx.fillRect(gx + 9, gy + 9, 9, 9);
        }
      }
      ctx.fillStyle = 'rgba(140, 84, 62, 0.16)';
      ctx.fillRect(684, 502, 192, 8);
    });

    if (plot.holdingTableware || (plot.tableSet && plot.momServed && plot.dadServed && !plot.dinnerDone && !eatingDinner)) {
      P.drawSparkles(ctx, 778, 462, 82, t);
    }

    // Place settings & steaming dishes on the scaled-up dining table
    if (plot.tableSet) {
      drawPlaceSetting(ctx, 672, 474, plot.dinnerDone, '#dcebe2');
      drawPlaceSetting(ctx, 778, 478, plot.dinnerDone, '#fde3d8');
      drawPlaceSetting(ctx, 884, 474, plot.dinnerDone, '#e2e9f4');
    }
    if (plot.momServed && !plot.dinnerDone) {
      drawSteamingDish(ctx, 736, 460, 'soup', t);
    }
    if (plot.dadServed && !plot.dinnerDone) {
      drawSteamingDish(ctx, 828, 463, 'dumplings', t);
    }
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

    // Cozy twilight-tinted sage-lavender striped wallpaper & beadboard wainscot
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 520);
    wallGrad.addColorStop(0, '#96abb5');
    wallGrad.addColorStop(0.75, '#bfcbcb');
    wallGrad.addColorStop(1, '#d8ccba');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, WIDTH, 520);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    for (let x = 0; x < WIDTH; x += 64) ctx.fillRect(x, 0, 28, 385);
    ctx.fillStyle = '#e7ddc9';
    ctx.fillRect(0, 385, WIDTH, 135);
    ctx.strokeStyle = 'rgba(175, 158, 138, 0.32)';
    ctx.lineWidth = 1.2;
    for (let vx = 18; vx < WIDTH; vx += 34) {
      ctx.beginPath(); ctx.moveTo(vx, 385); ctx.lineTo(vx, 520); ctx.stroke();
    }
    ctx.strokeStyle = '#b9aa92';
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(0, 385); ctx.lineTo(WIDTH, 385); ctx.stroke();

    // Warm wood floor & stitched braided oval rug
    P.drawWoodFloor(ctx, 520);
    ctx.save();
    ctx.translate(620, 616);
    ctx.fillStyle = '#d7aa96';
    ctx.strokeStyle = '#a4644d';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, 0, 224, 40, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ebd5c4';
    ctx.beginPath(); ctx.ellipse(0, 0, 174, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c58f79';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.ellipse(0, 0, 198, 35, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 128, 22, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    P.drawCeilingLamp(ctx, 540, 40, '#e8b672');
    P.drawBunting(ctx, 84, 412, 66, 22, ['#d98672', '#e8ba58', '#7ca892', '#a894c4']);

    // Starry Night Window with glowing crescent moon, pleated curtains & moonlight beam
    const wx = 646, wy = 148, ww = 184, wh = 200;
    P.drawClippedWindow(ctx, wx, wy, ww, wh, 'night', t, { showSill: false });
    const sway = Math.sin(t * 1.1) * 3.5;
    [-1, 1].forEach(function (side) {
      const outerX = side < 0 ? wx - 22 : wx + ww + 22;
      const innerX = side < 0 ? wx + 30 : wx + ww - 30;
      const tieX = side < 0 ? wx - 6 : wx + ww + 6;
      const sOff = side < 0 ? sway : -sway;
      ctx.fillStyle = '#e6c0b0';
      ctx.strokeStyle = '#9c6754';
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
      // Tie-back ribbon & soft fold line
      ctx.strokeStyle = 'rgba(156, 103, 84, 0.38)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo((outerX + innerX) * 0.5, wy);
      ctx.quadraticCurveTo(tieX + side * -2, wy + 112, (outerX + innerX) * 0.5 + sOff * 0.5, wy + wh + 18);
      ctx.stroke();
      P.fillStrokeRounded(ctx, tieX - 7, wy + 134, 14, 7, 3, '#e8ba58', INK, 1.2);
    });
    P.fillStrokeRounded(ctx, wx - 36, wy - 14, ww + 72, 8, 4, '#9a6e4a', INK, 1.8);
    // Wooden curtain rod ball finials
    [wx - 36, wx + ww + 36].forEach(function (fx) {
      ctx.fillStyle = '#c99362'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(fx, wy - 10, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    P.fillStrokeRounded(ctx, wx - 16, wy + wh + 6, ww + 32, 13, 5, '#f2e8d8', INK, 2);
    P.drawSunbeam(ctx, wx + 10, wy + 10, wx + ww - 10, 620, -140, '190, 214, 255', 0.14);

    // Rich Storybook Oak Bookshelf with trailing vine plant & glowing golden-star storybook (hitbox {492,292,118,266})
    P.drawShadowEllipse(ctx, 550, 560, 60, 10, 0.2);
    const bkGrad = ctx.createLinearGradient(500, 296, 602, 296);
    bkGrad.addColorStop(0, '#c89468');
    bkGrad.addColorStop(0.78, '#b57e52');
    bkGrad.addColorStop(1, '#9c6840');
    P.fillStrokeRounded(ctx, 500, 296, 102, 258, 6, bkGrad, INK, 2.2);
    P.fillStrokeRounded(ctx, 494, 289, 114, 12, 4, '#d6a476', INK, 2.1);
    P.fillStrokeRounded(ctx, 498, 544, 106, 12, 3, '#a46e45', INK, 1.9);
    // Potted plant on top-left with cute trailing ivy leaves cascading down the side
    Props.drawPottedPlant(ctx, 526, 266, 0.62);
    ctx.strokeStyle = '#4e8354';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(516, 284);
    ctx.quadraticCurveTo(494, 304, 498, 336);
    ctx.stroke();
    [[498, 298], [492, 314], [498, 329]].forEach(function (lf) {
      ctx.fillStyle = '#6da96f';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.ellipse(lf[0], lf[1], 5, 3.2, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    // Lying picture book resting on top-right of shelf
    P.fillStrokeRounded(ctx, 558, 280, 34, 9, 2.5, '#e28f7b', INK, 1.4);

    const bCols = ['#df6e54', '#6d9d84', '#efc05a', '#5d86ad', '#c58cb0', '#8fa8c8'];
    for (let r = 0; r < 3; r++) {
      const sy = 314 + r * 74;
      P.fillStrokeRounded(ctx, 509, sy, 84, 60, 3, '#724a30', INK, 1.5);
      // Warm glow on middle shelf when bedtime storybook is ready!
      if (r === 1 && plot.teethBrushed && !plot.hasBedtimeBook && !plot.storyRead) {
        const sg = ctx.createRadialGradient(551, sy + 36, 4, 551, sy + 36, 46);
        sg.addColorStop(0, 'rgba(255, 236, 152, 0.85)');
        sg.addColorStop(1, 'rgba(255, 236, 152, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(551, sy + 36, 46, 0, Math.PI * 2); ctx.fill();
      }
      if (r === 1) {
        // Left upright books + gleaming open golden-star bedtime storybook in center!
        for (let b = 0; b < 2; b++) {
          P.fillStrokeRounded(ctx, 513 + b * 12, sy + 14, 11, 44, 2, bCols[(b + 2) % bCols.length], INK, 1.3);
        }
        if (!plot.hasBedtimeBook && !plot.storyRead) {
          // Upright closed bedtime storybook facing directly toward us so the starry front cover is clearly visible!
          ctx.save();
          ctx.translate(564, sy + 32);
          // Coral ribbon bookmark peeking out bottom
          ctx.fillStyle = '#e06d53';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(4, 24); ctx.lineTo(10, 24); ctx.lineTo(10, 31); ctx.lineTo(7, 28.5); ctx.lineTo(4, 31);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          // Cream page block thickness on right edge
          P.fillStrokeRounded(ctx, -16, -24, 36, 48, 3, '#fff9eb', INK, 1.5);
          // Royal starry-night front cover facing forward!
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
          // Cover illustration: glowing crescent moon & golden stars!
          P.drawCrescentMoon(ctx, 1, -4, 7.2, { fill: '#ffe985', glowColor: 'rgba(255, 232, 132, 0.45)', glowRadius: 14 });
          P.drawFourPointStar(ctx, -6, 9, 3.8, '#fff5c4');
          P.drawFourPointStar(ctx, 7, 11, 3.2, '#ffd670');
          P.drawFourPointStar(ctx, 6, -14, 2.8, '#fff5c4');
          ctx.restore();
          if (plot.teethBrushed) {
            P.drawSparkles(ctx, 564, sy + 30, 42, t);
          }
        }
      } else {
        for (let b = 0; b < 5; b++) {
          const bh = 38 + ((r + b) % 3) * 6;
          const bx2 = 514 + b * 14.5;
          ctx.save();
          if (b === 4 && r === 0) {
            ctx.translate(bx2 + 5, sy + 58);
            ctx.rotate(-0.14);
            P.fillStrokeRounded(ctx, -5, -bh, 11.5, bh, 2, bCols[(b + r) % bCols.length], INK, 1.3);
          } else {
            P.fillStrokeRounded(ctx, bx2, sy + 58 - bh, 12, bh, 2, bCols[(b + r) % bCols.length], INK, 1.3);
            ctx.fillStyle = 'rgba(255, 250, 236, 0.45)';
            ctx.fillRect(bx2 + 2, sy + 58 - bh + 7, 8, 3);
          }
          ctx.restore();
        }
      }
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

    // Cozy Nightstand + Pleated Amber Bedside Lamp & Tiny Crescent Nightlight (hitbox {375,410,92,162})
    P.drawShadowEllipse(ctx, 417, 574, 44, 10, 0.22);
    P.fillStrokeRounded(ctx, 378, 488, 78, 82, 6, '#bd895e', INK, 2.2);
    P.fillStrokeRounded(ctx, 373, 483, 88, 10, 3.5, '#d39f72', INK, 2.0);
    P.fillStrokeRounded(ctx, 386, 502, 62, 26, 4, '#ddb187', '#8c5f3d', 1.5);
    P.fillStrokeRounded(ctx, 386, 534, 62, 26, 4, '#d3a376', '#8c5f3d', 1.5);
    ctx.fillStyle = '#e5b85c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    [515, 547].forEach(function (ky) {
      ctx.beginPath(); ctx.arc(417, ky, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    // Warm amber bedside lamp with ceramic pot base & pleated scalloped shade
    const lampAlpha = Math.max(0.14, 0.48 - (plot.sleepDim || 0) * 0.45);
    const lampGlow = ctx.createRadialGradient(414, 452, 8, 414, 456, 128);
    lampGlow.addColorStop(0, 'rgba(255, 226, 142, ' + lampAlpha.toFixed(3) + ')');
    lampGlow.addColorStop(1, 'rgba(255, 226, 142, 0)');
    ctx.fillStyle = lampGlow;
    ctx.beginPath(); ctx.arc(414, 456, 128, 0, Math.PI * 2); ctx.fill();
    // Rounded ceramic lamp base
    ctx.fillStyle = '#d99a5b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.ellipse(412, 474, 11, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Pleated cream-gold lampshade
    const shGrad = ctx.createLinearGradient(392, 434, 432, 464);
    shGrad.addColorStop(0, '#fff5cc');
    shGrad.addColorStop(1, '#f4cf7e');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.moveTo(392, 464);
    ctx.lineTo(401, 435);
    ctx.lineTo(423, 435);
    ctx.lineTo(432, 464);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(170, 122, 58, 0.42)';
    ctx.lineWidth = 1.2;
    [-9, -3, 3, 9].forEach(function (px) {
      ctx.beginPath(); ctx.moveTo(412 + px * 0.65, 436); ctx.lineTo(412 + px * 1.4, 463); ctx.stroke();
    });
    // Tiny glowing crescent moon nightlight beside lamp!
    P.drawCrescentMoon(ctx, 444, 476, 6.8, {
      fill: '#ffe582',
      stroke: INK,
      lw: 1.25,
      glowColor: 'rgba(255, 232, 130, 0.5)',
      glowRadius: 15
    });

    // Cozy Arched-Headboard Oak Bed with turned ball finials (hitbox {95,395,270,175})
    P.drawShadowEllipse(ctx, 228, 578, 152, 18, 0.24);
    // Curved arched oak headboard panel
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(108, 495);
      ctx.lineTo(108, 378);
      ctx.quadraticCurveTo(155, 344, 205, 376);
      ctx.lineTo(205, 495);
      ctx.closePath();
    }, '#c79061', INK, 2.2, function () {
      ctx.strokeStyle = 'rgba(128, 78, 42, 0.26)';
      ctx.lineWidth = 1.5;
      for (let gx = 124; gx < 200; gx += 18) {
        ctx.beginPath(); ctx.moveTo(gx, 360); ctx.lineTo(gx, 495); ctx.stroke();
      }
    });
    // Headboard & footboard oak posts + turned finials
    P.fillStrokeRounded(ctx, 94, 352, 22, 218, 6, '#b88256', INK, 2.3);
    P.fillStrokeRounded(ctx, 342, 448, 20, 122, 6, '#b88256', INK, 2.3);
    [[105, 344, 12.5], [352, 441, 10]].forEach(function (fn) {
      const fg = ctx.createRadialGradient(fn[0] - 3, fn[1] - 3, 2, fn[0], fn[1], fn[2]);
      fg.addColorStop(0, '#e4b282');
      fg.addColorStop(1, '#b67d50');
      ctx.fillStyle = fg; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(fn[0], fn[1], fn[2], 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    // Thick plush mattress & beveled wooden bedrail
    P.fillStrokeRounded(ctx, 114, 474, 232, 82, 10, '#f7f1e6', INK, 2.3);
    P.fillStrokeRounded(ctx, 108, 520, 244, 34, 6, '#b88256', INK, 2.3);
    // Fluffy sculpted pillow with gentle crease shading cradling Lydia's head
    P.drawClippedShape(ctx, function () {
      P.roundedRect(ctx, 122, 420, 96, 52, 18);
    }, '#fffdf9', INK, 2.1, function () {
      const pg = ctx.createLinearGradient(122, 420, 122, 472);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.75, '#f4ece2');
      pg.addColorStop(1, '#e5d8c8');
      ctx.fillStyle = pg;
      ctx.fillRect(122, 420, 96, 52);
    });

    // If Lydia is tucked into bed, render HER EXACT SELECTED SKIN resting squarely ON TOP OF the pillow with her FULL face clear!
    const inBed = Boolean(state.lydia && state.lydia.animState === 'sleep');
    if (inBed) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(114, 344, 236, 182);
      ctx.clip();
      const prevSleep = state.lydia.sleepInBed;
      const prevX = state.lydia.x;
      const prevFace = state.lydia.faceDir;
      state.lydia.sleepInBed = true;
      state.lydia.x = 0;
      state.lydia.faceDir = 1;
      ctx.translate(314, 476);
      ctx.rotate(-Math.PI * 0.43);
      ctx.scale(0.86, 0.86);
      ctx.translate(0, -C.WALK_Y);
      Chars.drawLydia(ctx, state, t, {});
      state.lydia.sleepInBed = prevSleep;
      state.lydia.x = prevX;
      state.lydia.faceDir = prevFace;
      ctx.restore();
    }

    // Storybook Stitched Pastel Patchwork Quilt — sits high and puffed over Lydia's body when in bed (full face exposed on pillow!)
    const quiltBreath = inBed ? Math.sin(t * 2.0) * 1.4 : 0;
    const qLeftX = inBed ? 196 : 208;
    const qLeftY = inBed ? 416 + quiltBreath : 452;
    const qPeakY = inBed ? 402 + quiltBreath : 446;
    const qRightY = inBed ? 434 + quiltBreath * 0.4 : 456;
    const qBotY = inBed ? 524 : 532;
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(qLeftX, qLeftY);
      ctx.quadraticCurveTo(270, qPeakY, 346, qRightY);
      ctx.quadraticCurveTo(352, (qRightY + qBotY) * 0.5, 346, qBotY);
      ctx.lineTo(qLeftX, qBotY);
      ctx.quadraticCurveTo(qLeftX - 7, (qLeftY + qBotY) * 0.5, qLeftX, qLeftY);
      ctx.closePath();
    }, '#e89988', INK, 2.3, function () {
      const midY = inBed ? 468 : 490;
      ctx.fillStyle = '#f2ca8f'; ctx.fillRect(248, 396, 50, midY - 396);
      ctx.fillStyle = '#b9a6d2'; ctx.fillRect(298, 396, 54, midY - 396);
      ctx.fillStyle = '#f3ece0'; ctx.fillRect(qLeftX - 8, midY, 248 - (qLeftX - 8), 64);
      ctx.fillStyle = '#f2cab6'; ctx.fillRect(248, midY, 50, 64);
      ctx.fillStyle = '#97c4ad'; ctx.fillRect(298, midY, 54, 64);
      if (inBed) {
        const hi = ctx.createLinearGradient(0, 404, 0, 444);
        hi.addColorStop(0, 'rgba(255, 253, 245, 0.36)');
        hi.addColorStop(1, 'rgba(255, 253, 245, 0)');
        ctx.fillStyle = hi;
        ctx.fillRect(qLeftX - 6, 404, 162, 42);
      }
      const qg = ctx.createLinearGradient(0, qBotY - 28, 0, qBotY + 2);
      qg.addColorStop(0, 'rgba(92, 54, 44, 0)');
      qg.addColorStop(1, 'rgba(92, 54, 44, 0.24)');
      ctx.fillStyle = qg;
      ctx.fillRect(qLeftX - 8, qBotY - 28, 164, 34);
      ctx.strokeStyle = 'rgba(116, 72, 58, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4.5, 3.5]);
      ctx.beginPath();
      ctx.moveTo(248, 404); ctx.lineTo(248, qBotY);
      ctx.moveTo(298, 408); ctx.lineTo(298, qBotY);
      ctx.moveTo(qLeftX - 6, midY); ctx.lineTo(350, midY);
      ctx.stroke();
      ctx.setLineDash([]);
      P.fillStrokeRounded(ctx, qLeftX - 7, qLeftY - 2, 18, qBotY - qLeftY + 2, 8, '#fffdf7', INK, 1.9);
    });

    // Plush Bunny sitting cozily on top of the quilt near the footboard (completely clear of Lydia's head!)
    Props.drawPlushBunny(ctx, 304, inBed ? 430 + quiltBreath * 0.5 : 464, 0.80);

    if (plot.teethBrushed && plot.hasBedtimeBook && !plot.storyRead) {
      P.drawSparkles(ctx, 232, 455, 62, t);
    }

    // Mom lovingly beside the bed (faces RIGHT when greeting Lydia at door, turns LEFT when reading story!)
    if (World && World.isCharacterInRoom(state, 'mom', 'bedroom_night')) {
      const mc = state.characters.mom;
      const mx = mc && mc.x != null ? mc.x : 445;
      const mFace = mc && mc.faceDir != null ? mc.faceDir : 1;
      const mPose = (mc && mc.pose) || 'idle';
      Chars.drawCharacterWithSkinMagic(ctx, state, 'mom', mx, C.WALK_Y, t, function () {
        Chars.drawMom(ctx, mx, C.WALK_Y, mFace, mPose, t, {
          state: state,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'mom') : null
        });
      });
      if (plot.readingStory) {
        Props.drawStorybook(ctx, mx - 38, C.WALK_Y - 126 + Math.sin(t * 2.2) * 2, 0.68);
      }
    }

    // Gradual dreamy night fade-out as Mom reads & Lydia drifts off to sleep!
    if (plot.sleepDim > 0.01) {
      const dim = Math.max(0, Math.min(1, plot.sleepDim || 0));
      ctx.fillStyle = 'rgba(24, 27, 42, ' + dim.toFixed(3) + ')';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }

    // Floating dreamy golden Zzz & dream stars ONLY once Lydia has actually drifted off to sleep (plot.asleep)!
    if (plot.asleep) {
      ctx.save();
      ctx.font = '800 26px ' + C.FONT_FAMILY;
      ctx.textAlign = 'center';
      const fadeOut = Math.max(0.18, 1 - Math.max(0, (plot.sleepDim || 0) - 0.65) * 2.2);
      for (let zi = 0; zi < 3; zi++) {
        const zp = ((t * 0.45 + zi * 0.33) % 1);
        const zx = 218 + Math.sin(zp * 5 + zi) * 18 + zi * 12;
        const zy = 406 - zp * 126;
        const za = Math.sin(zp * Math.PI) * fadeOut;
        ctx.globalAlpha = za * 0.94;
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

    // Soft mint-aqua upper wall & pastel mint/blush ceramic tile wainscot
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 520);
    wallGrad.addColorStop(0, '#d7eef3');
    wallGrad.addColorStop(1, '#ecf6f8');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, WIDTH, 520);
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 34; c++) {
        const mod = (r + c) % 3;
        ctx.fillStyle = mod === 0 ? '#fafdfe' : (mod === 1 ? '#cbe6ee' : '#f7e4e8');
        ctx.fillRect(c * 38, 355 + r * 34, 38, 34);
      }
    }
    ctx.strokeStyle = 'rgba(148, 186, 198, 0.35)';
    ctx.lineWidth = 1;
    for (let r = 1; r < 5; r++) {
      ctx.beginPath(); ctx.moveTo(0, 355 + r * 34); ctx.lineTo(WIDTH, 355 + r * 34); ctx.stroke();
    }
    P.fillStrokeRounded(ctx, -4, 350, WIDTH + 8, 9, 2, '#ffffff', '#9dc2cf', 1.8);

    // Pastel tiled floor + lamps
    P.drawTileFloor(ctx, 520, '#e4f0f4', '#cde0e8');
    P.drawCeilingLamp(ctx, 525, 38, '#8ecae6');
    P.drawCeilingLamp(ctx, 1005, 38, '#f5c2a8');

    // Fluffy cloud bathmat under sink
    ctx.save();
    const matPuffs = [[465, 594, 34], [520, 590, 42], [575, 594, 34], [492, 602, 32], [548, 602, 32]];
    P.drawCircleCluster(ctx, matPuffs, '#b4cfd9', 2.4);
    P.drawCircleCluster(ctx, matPuffs, '#fffaf3', 0);
    ctx.restore();

    // Woven rectangular cream bathmat & little wooden bath stool with folded towel under tub
    P.fillStrokeRounded(ctx, 932, 566, 134, 24, 6, '#f6efe4', '#b4a594', 1.8);
    ctx.strokeStyle = 'rgba(180, 165, 148, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(940, 571, 118, 14);
    // Tiny round wooden bath stool on far right of tub
    P.drawShadowEllipse(ctx, 1192, 568, 28, 7, 0.16);
    P.fillStrokeRounded(ctx, 1172, 534, 7, 32, 2.5, '#b47f52', INK, 1.5);
    P.fillStrokeRounded(ctx, 1205, 534, 7, 32, 2.5, '#b47f52', INK, 1.5);
    P.fillStrokeRounded(ctx, 1164, 524, 56, 12, 5, '#d9a672', INK, 1.7);
    P.fillStrokeRounded(ctx, 1172, 513, 40, 12, 4, '#fff7eb', INK, 1.5);

    // Left unified door back to bedroom (hitbox {44,222,130,300})
    Props.drawInteriorDoor(ctx, 44, 222, 130, 300, '#c7a4c9', 'right');
    if (plot.teethBrushed) {
      P.drawSparkles(ctx, 110, 355, 52, t);
    }

    // Sculpted Arched Brass Vanity Mirror & Luminous Pearl Wall Sconces (hitbox {446,125,152,190})
    [418, 626].forEach(function (sx) {
      const sg = ctx.createRadialGradient(sx, 212, 4, sx, 212, 58);
      sg.addColorStop(0, 'rgba(255, 240, 178, 0.58)');
      sg.addColorStop(1, 'rgba(255, 240, 178, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sx, 212, 58, 0, Math.PI * 2); ctx.fill();
      // Brass wall rosette & neck
      ctx.fillStyle = '#d49d43'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(sx, 236, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      P.fillStrokeRounded(ctx, sx - 4, 220, 8, 16, 3, '#e4b75a', INK, 1.4);
      // Glowing frosted pearl glass globe
      const gg = ctx.createRadialGradient(sx - 4, 206, 2, sx, 210, 15);
      gg.addColorStop(0, '#ffffff');
      gg.addColorStop(0.6, '#fff8d4');
      gg.addColorStop(1, '#f4de9c');
      ctx.fillStyle = gg; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(sx, 210, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    // Double-bezel arched brass vanity mirror
    P.drawClippedShape(ctx, function () {
      P.archPath(ctx, 450, 128, 144, 184, 72);
    }, '#e2b659', INK, 2.5, function () {
      const bf = ctx.createLinearGradient(450, 128, 594, 312);
      bf.addColorStop(0, '#f8dc8c');
      bf.addColorStop(0.5, '#dfb050');
      bf.addColorStop(1, '#bd8a32');
      ctx.fillStyle = bf;
      ctx.fillRect(450, 128, 144, 184);
    });
    P.drawClippedShape(ctx, function () {
      P.archPath(ctx, 461, 139, 122, 162, 61);
    }, '#e5f5fa', INK, 1.8, function () {
      const mg = ctx.createLinearGradient(461, 139, 583, 301);
      mg.addColorStop(0, '#ffffff');
      mg.addColorStop(0.45, '#e8f6fb');
      mg.addColorStop(1, '#c8e4ef');
      ctx.fillStyle = mg;
      ctx.fillRect(461, 139, 122, 162);
      // Warm diagonal mirror reflection glints
      ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
      ctx.beginPath();
      ctx.moveTo(476, 139); ctx.lineTo(506, 139);
      ctx.lineTo(472, 301); ctx.lineTo(454, 301);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(520, 139); ctx.lineTo(534, 139);
      ctx.lineTo(500, 301); ctx.lineTo(486, 301);
      ctx.closePath(); ctx.fill();
    });

    // Fluted Porcelain Pedestal Sink + Brass Twin-Knob Gooseneck Faucet (hitbox {425,335,195,215})
    P.drawShadowEllipse(ctx, 522, 558, 72, 11, 0.18);
    // Fluted pedestal column & molded base
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(494, 424);
      ctx.lineTo(550, 424);
      ctx.quadraticCurveTo(542, 480, 556, 540);
      ctx.lineTo(488, 540);
      ctx.quadraticCurveTo(502, 480, 494, 424);
      ctx.closePath();
    }, '#f7fafc', INK, 2.2, function () {
      const pg = ctx.createLinearGradient(488, 424, 556, 424);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.65, '#eef5f8');
      pg.addColorStop(1, '#d3e2ea');
      ctx.fillStyle = pg;
      ctx.fillRect(488, 424, 68, 120);
    });
    P.fillStrokeRounded(ctx, 478, 538, 88, 18, 7, '#eff5f8', INK, 2.0);
    // Curved porcelain sink basin
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(434, 386);
      ctx.lineTo(610, 386);
      ctx.quadraticCurveTo(604, 438, 522, 438);
      ctx.quadraticCurveTo(440, 438, 434, 386);
      ctx.closePath();
    }, '#ffffff', INK, 2.3, function () {
      const bg = ctx.createLinearGradient(0, 386, 0, 438);
      bg.addColorStop(0, '#ffffff');
      bg.addColorStop(0.55, '#eef6fa');
      bg.addColorStop(1, '#cde0ea');
      ctx.fillStyle = bg;
      ctx.fillRect(434, 386, 176, 54);
    });
    P.fillStrokeRounded(ctx, 426, 376, 192, 13, 6.5, '#ffffff', INK, 2.2);
    // Vintage brass gooseneck faucet & twin cross-knobs
    [504, 540].forEach(function (kx) {
      P.fillStrokeRounded(ctx, kx - 4, 366, 8, 11, 2.5, '#dfa848', INK, 1.4);
      P.fillStrokeRounded(ctx, kx - 7, 364, 14, 4.5, 2, '#f0c86e', INK, 1.2);
    });
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(522, 376); ctx.quadraticCurveTo(522, 340, 538, 354);
    ctx.stroke();
    ctx.strokeStyle = '#e8ba58';
    ctx.lineWidth = 4.5;
    ctx.stroke();

    // Toothbrush, Mint Toothpaste Cup & Soap Bar on sink rim!
    if (!plot.teethBrushed) {
      P.drawSparkles(ctx, 578, 354, 44, t);
    }
    // Little cream soap bar on left of sink
    P.fillStrokeRounded(ctx, 452, 368, 22, 9, 4.5, '#fff4d4', INK, 1.4);
    ctx.save();
    ctx.translate(580, 375);
    ctx.save();
    ctx.rotate(-0.22);
    P.fillStrokeRounded(ctx, -3, -38, 6, 26, 2.5, '#f28aa8', INK, 1.4);
    P.fillStrokeRounded(ctx, -3, -44, 8.5, 7.5, 2, '#e8fbff', INK, 1.2);
    ctx.restore();
    ctx.save();
    ctx.rotate(0.2);
    P.fillStrokeRounded(ctx, 0, -35, 9.5, 23, 3, '#7cc9b6', INK, 1.4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(1.5, -28, 6.5, 6);
    ctx.restore();
    // Pastel blush-and-mint toothbrush tumbler cup
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-11, -18); ctx.lineTo(11, -18);
      ctx.lineTo(9, 1); ctx.lineTo(-9, 1);
      ctx.closePath();
    }, '#f9d6dc', INK, 1.7, function () {
      ctx.fillStyle = '#d4eee8';
      ctx.fillRect(-12, -18, 24, 7);
    });
    ctx.restore();

    // Splayed Oak Toddler Step Stool tucked in front-left of sink
    P.fillStrokeRounded(ctx, 441, 536, 9, 24, 2.5, '#b67f52', INK, 1.6);
    P.fillStrokeRounded(ctx, 478, 536, 9, 24, 2.5, '#b67f52', INK, 1.6);
    P.fillStrokeRounded(ctx, 444, 548, 40, 5, 2, '#a36e42', INK, 1.3);
    P.fillStrokeRounded(ctx, 432, 524, 64, 13, 4.5, '#dca872', INK, 1.9);

    // Ornate Brass Towel Rack with draped striped cream & sage bath towels
    P.fillStrokeRounded(ctx, 672, 336, 122, 7, 3.5, '#e2b659', INK, 1.6);
    [674, 792].forEach(function (rx) {
      ctx.fillStyle = '#d49d43'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(rx, 339.5, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    [
      { x: 688, w: 40, h: 68, col: '#f8d2c2', stripe: '#e59c86' },
      { x: 738, w: 40, h: 60, col: '#b8e0d2', stripe: '#7cb5a0' }
    ].forEach(function (tw) {
      P.drawClippedShape(ctx, function () {
        ctx.beginPath();
        ctx.moveTo(tw.x, 340);
        ctx.lineTo(tw.x + tw.w, 340);
        ctx.lineTo(tw.x + tw.w + 2, 340 + tw.h);
        ctx.quadraticCurveTo(tw.x + tw.w * 0.5, 340 + tw.h + 4, tw.x - 2, 340 + tw.h);
        ctx.closePath();
      }, tw.col, INK, 1.9, function () {
        ctx.fillStyle = tw.stripe;
        ctx.fillRect(tw.x - 2, 340 + tw.h - 14, tw.w + 6, 5);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.fillRect(tw.x + 4, 342, 8, tw.h - 6);
      });
    });

    // Vintage Clawfoot Bubble Bathtub with Brass Shower Faucet, Billowing Suds & Yellow Ducky (hitbox {835,365,345,190})
    P.drawShadowEllipse(ctx, 1005, 558, 162, 16, 0.2);
    // Vintage ornate brass tub faucet & arched shower riser behind tub rim!
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(966, 426); ctx.lineTo(966, 368);
    ctx.quadraticCurveTo(988, 348, 1006, 364);
    ctx.stroke();
    ctx.strokeStyle = '#e5b858';
    ctx.lineWidth = 3.8;
    ctx.stroke();
    // Brass shower head bell & twin taps
    ctx.fillStyle = '#e5b858'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(1000, 364); ctx.lineTo(1012, 364); ctx.lineTo(1017, 374); ctx.lineTo(995, 374);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    [954, 978].forEach(function (tx) {
      P.fillStrokeRounded(ctx, tx - 4, 398, 8, 22, 3, '#dfb050', INK, 1.4);
      P.fillStrokeRounded(ctx, tx - 7, 395, 14, 5, 2, '#f5d27a', INK, 1.2);
    });

    // Billowing multi-layered overflowing bubble bath suds!
    const tubBubbles = [
      [878, 424, 24], [916, 412, 30], [960, 416, 26], [1004, 418, 27],
      [1052, 416, 28], [1098, 420, 26], [1132, 426, 21],
      [938, 400, 19], [1028, 404, 20], [1076, 406, 18]
    ];
    P.drawCircleCluster(ctx, tubBubbles, '#93c8dc', 2.0);
    P.drawCircleCluster(ctx, tubBubbles, '#f8feff', 0);

    // If Lydia hopped into the bubble bathtub, sculpt a lush foam mound hiding 100% of her collar/clothes so only her adorable upper face peeks out!
    const isBathing = Boolean(state.lydia && state.lydia.animState === 'bath');
    if (isBathing) {
      const Chars = window.LydiaGame.Art.Characters;
      ctx.save();
      ctx.beginPath();
      ctx.rect(840, 220, 330, 206);
      ctx.clip();
      const prevBath = state.lydia.inBathtub;
      const prevX = state.lydia.x;
      const prevFace = state.lydia.faceDir;
      state.lydia.inBathtub = true;
      state.lydia.x = 0;
      state.lydia.faceDir = 1;
      const splashBob = Math.sin(t * 6.5) * 1.8;
      ctx.translate(918, 534 + splashBob);
      ctx.scale(0.92, 0.92);
      ctx.translate(0, -C.WALK_Y);
      Chars.drawLydia(ctx, state, t, {});
      state.lydia.inBathtub = prevBath;
      state.lydia.x = prevX;
      state.lydia.faceDir = prevFace;
      ctx.restore();
      // Lush sculpted bubble-foam cloud rising cleanly across her lower cheeks/collar (zero clothes visible, upper half of face clear!)
      const frontSuds = [
        [876, 420, 18], [895, 415, 17], [912, 412, 16], [926, 412, 16],
        [942, 416, 17], [960, 421, 16], [918, 420, 17]
      ];
      P.drawCircleCluster(ctx, frontSuds, '#93c8dc', 1.8);
      P.drawCircleCluster(ctx, frontSuds, '#ffffff', 0);
    }

    // Sculpted Yellow Rubber Ducky bobbing happily in the bubbles!
    const duckY = 406 + Math.sin(t * 2.8) * 3;
    ctx.save();
    ctx.translate(isBathing ? 1054 : 1038, duckY);
    ctx.fillStyle = '#ffd54f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    // Tail & plump body
    ctx.beginPath();
    ctx.moveTo(15, 2);
    ctx.quadraticCurveTo(22, -4, 17, 8);
    ctx.quadraticCurveTo(8, 17, -4, 16);
    ctx.quadraticCurveTo(-18, 15, -16, 4);
    ctx.quadraticCurveTo(-14, -4, 2, -2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Cute curved wing
    ctx.fillStyle = '#f5be36';
    ctx.beginPath();
    ctx.ellipse(2, 6, 8.5, 5, -0.15, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Head
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath(); ctx.arc(-9, -7, 10.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Orange bill
    ctx.fillStyle = '#f08642';
    ctx.beginPath(); ctx.ellipse(-20, -6, 6, 3.3, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Bright eye with white catchlight
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-12, -9, 2.0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-12.7, -9.8, 0.75, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Sculpted white porcelain clawfoot tub body
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(846, 430);
      ctx.lineTo(1164, 430);
      ctx.quadraticCurveTo(1158, 536, 1094, 536);
      ctx.lineTo(916, 536);
      ctx.quadraticCurveTo(852, 536, 846, 430);
      ctx.closePath();
    }, '#ffffff', INK, 2.5, function () {
      const tg = ctx.createLinearGradient(0, 430, 0, 536);
      tg.addColorStop(0, '#ffffff');
      tg.addColorStop(0.65, '#eef6fa');
      tg.addColorStop(1, '#c8dce7');
      ctx.fillStyle = tg;
      ctx.fillRect(846, 430, 318, 106);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.beginPath(); ctx.ellipse(912, 466, 34, 10, -0.18, 0, Math.PI * 2); ctx.fill();
    });
    P.fillStrokeRounded(ctx, 836, 422, 338, 15, 7.5, '#ffffff', INK, 2.3);
    // Overflowing foam drip cascading over front tub rim!
    P.drawCircleCluster(ctx, [[908, 436, 12], [924, 444, 11], [916, 456, 7.5], [938, 436, 10]], '#93c8dc', 1.6);
    P.drawCircleCluster(ctx, [[908, 436, 12], [924, 444, 11], [916, 456, 7.5], [938, 436, 10]], '#ffffff', 0);

    // Sculpted Ornate Brass Lion-Claw Feet!
    [[906, -1], [1104, 1]].forEach(function (ft) {
      ctx.save();
      ctx.translate(ft[0], 536);
      ctx.scale(ft[1], 1);
      const cg = ctx.createLinearGradient(-12, 0, 12, 22);
      cg.addColorStop(0, '#f4d17a');
      cg.addColorStop(1, '#b8822e');
      ctx.fillStyle = cg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-12, -2);
      ctx.quadraticCurveTo(-14, 14, -4, 18);
      ctx.quadraticCurveTo(4, 22, 13, 19);
      ctx.quadraticCurveTo(16, 12, 9, 8);
      ctx.quadraticCurveTo(11, 2, 10, -2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    });

    // Iridescent floating soap bubbles drifting playfully above the tub
    const bubTints = ['#9ad8ef', '#f2b8d8', '#b9e8d2', '#d2c2f5'];
    for (let i = 0; i < 7; i++) {
      const p = ((t * 0.24 + i * 0.145) % 1);
      const bx = 888 + i * 40 + Math.sin(t * 2 + i) * 14;
      const by = 400 - p * 175;
      const br = 5.5 + (i % 3) * 3.2;
      ctx.save();
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.84;
      ctx.fillStyle = 'rgba(232, 250, 255, 0.45)';
      ctx.strokeStyle = bubTints[i % bubTints.length];
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(bx - br * 0.34, by - br * 0.34, br * 0.24, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function render(ctx, state, t) {
    if (state.currentRoom === 'bedroom_night') drawBedroomNight(ctx, state, t);
    else if (state.currentRoom === 'bathroom') drawBathroom(ctx, state, t);
    else drawDiningKitchen(ctx, state, t);
  }

  function renderForeground(ctx, state, t, carriedItems) {
    if (state.currentRoom === 'dining_kitchen') {
      drawDiningKitchenForeground(ctx, state, t, carriedItems);
    }
  }

  window.LydiaGame.Scenes.Level4Home = {
    render: render,
    renderForeground: renderForeground
  };
})();
