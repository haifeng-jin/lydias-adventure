(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Scenes = window.LydiaGame.Scenes || {};

  /* =========================================================================
   * SHARED SUMMER HELPERS (Weeping Willows, Lotuses, Red Lanterns, Luggage)
   * ======================================================================= */
  function drawSuitcase(ctx, x, y, w, h, mainCol, stripeCol) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    P.drawShadowEllipse(ctx, x + w * 0.5, y + h + 5, w * 0.56, 6.5, 0.22);
    // Telescoping handle
    ctx.strokeStyle = '#606b76';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.3, y);
    ctx.lineTo(x + w * 0.3, y - 26);
    ctx.lineTo(x + w * 0.7, y - 26);
    ctx.lineTo(x + w * 0.7, y);
    ctx.stroke();
    P.fillStrokeRounded(ctx, x + w * 0.24, y - 31, w * 0.52, 8, 3.5, '#3b424c', INK, 1.6);
    // Wheels
    ctx.fillStyle = '#333942';
    ctx.beginPath();
    ctx.arc(x + 11, y + h + 2, 5.2, 0, Math.PI * 2);
    ctx.arc(x + w - 11, y + h + 2, 5.2, 0, Math.PI * 2);
    ctx.fill();
    // Suitcase body
    P.fillStrokeRounded(ctx, x, y, w, h, 10, mainCol, INK, 2.2);
    // Ribbed horizontal grooves & travel sticker accent
    ctx.strokeStyle = stripeCol;
    ctx.lineWidth = 2.6;
    for (let ry = y + 16; ry < y + h - 10; ry += 14) {
      ctx.beginPath();
      ctx.moveTo(x + 7, ry);
      ctx.lineTo(x + w - 7, ry);
      ctx.stroke();
    }
    P.fillStrokeRounded(ctx, x + w * 0.54, y + 14, 14, 10, 3, '#ffe378', INK, 1.2);
    ctx.restore();
  }

  function drawRedLantern(ctx, cx, topY, scale, t, phase) {
    const INK = window.LydiaGame.Constants.INK;
    const sway = Math.sin((t || 0) * 1.9 + (phase || 0)) * 0.06;
    ctx.save();
    ctx.translate(cx, topY);
    ctx.rotate(sway);
    ctx.scale(scale || 1, scale || 1);

    // Warm glow halo
    const glow = ctx.createRadialGradient(0, 36, 6, 0, 36, 48);
    glow.addColorStop(0, 'rgba(255, 210, 110, 0.42)');
    glow.addColorStop(1, 'rgba(255, 160, 80, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 36, 48, 0, Math.PI * 2);
    ctx.fill();

    // Hanging cord
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 14);
    ctx.stroke();

    // Lantern crimson body
    const lg = ctx.createRadialGradient(-5, 32, 4, 0, 36, 26);
    lg.addColorStop(0, '#ff6e54');
    lg.addColorStop(0.65, '#de3232');
    lg.addColorStop(1, '#a81c22');
    ctx.fillStyle = lg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, 36, 24, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Curved vertical lantern ribs
    ctx.strokeStyle = 'rgba(255, 216, 110, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 36, 10, 18.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Gold top & bottom caps
    ctx.fillStyle = '#f2c44d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.fillRect(-10, 14, 20, 5.5);
    ctx.strokeRect(-10, 14, 20, 5.5);
    ctx.fillRect(-9, 53, 18, 5.5);
    ctx.strokeRect(-9, 53, 18, 5.5);

    // Flowing red-gold tassel
    ctx.strokeStyle = '#de3232';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 59);
    ctx.lineTo(0, 75);
    ctx.moveTo(-3.5, 62);
    ctx.lineTo(-4.5, 74);
    ctx.moveTo(3.5, 62);
    ctx.lineTo(4.5, 74);
    ctx.stroke();

    ctx.restore();
  }

  function drawLotusCluster(ctx, cx, cy, scale, t) {
    const INK = window.LydiaGame.Constants.INK;
    const s = scale || 1;
    const bob = Math.sin((t || 0) * 1.8 + cx * 0.03) * 1.8;
    ctx.save();
    ctx.translate(cx, cy + bob);
    ctx.scale(s, s);

    // Emerald floating lotus lily pads
    const pads = [[-26, 7, 22, 8.5], [24, 9, 20, 7.8], [0, 12, 26, 9.5]];
    pads.forEach(function (p) {
      ctx.fillStyle = '#4ea65e';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(p[0], p[1], p[2], p[3], 0, 0.25, Math.PI * 1.92);
      ctx.lineTo(p[0], p[1]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#7cd17c';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(p[0] - p[2] * 0.5, p[1]);
      ctx.lineTo(p[0] + p[2] * 0.45, p[1] - 1.5);
      ctx.stroke();
    });

    // Blooming pink summer lotus flower!
    const petals = [
      [-12, -2, -0.58, 12, 5.5, '#f68ab1'],
      [12, -2, 0.58, 12, 5.5, '#f68ab1'],
      [-7, -7, -0.30, 13, 6.0, '#ffa9c8'],
      [7, -7, 0.30, 13, 6.0, '#ffa9c8'],
      [0, -10, 0, 13.5, 6.4, '#ffc4da']
    ];
    petals.forEach(function (pt) {
      ctx.save();
      ctx.translate(pt[0], pt[1]);
      ctx.rotate(pt[2]);
      ctx.fillStyle = pt[5];
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.ellipse(0, 0, pt[4], pt[3], 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    // Sunny golden lotus center
    ctx.fillStyle = '#ffe066';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, -4, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawWeepingWillow(ctx, trunkX, baseY, side, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const time = t || 0;
    ctx.save();

    // Warm sunlit willow trunk curving gracefully inward
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(trunkX - 24, baseY);
      ctx.quadraticCurveTo(trunkX - 16, baseY - 170, trunkX + side * 26, baseY - 360);
      ctx.lineTo(trunkX + side * 60, baseY - 352);
      ctx.quadraticCurveTo(trunkX + 20, baseY - 170, trunkX + 28, baseY);
      ctx.closePath();
    }, '#8c6244', INK, 2.2, function () {
      ctx.fillStyle = '#6f4b32';
      ctx.fillRect(trunkX + (side > 0 ? -28 : 4), baseY - 365, 28, 370);
    });

    // Lush bright-green summer willow crown puffs
    const crownX = trunkX + side * 56;
    const crownY = baseY - 372;
    const puffs = [
      [crownX - 64, crownY + 26, 48],
      [crownX + 68, crownY + 30, 52],
      [crownX - 24, crownY - 12, 56],
      [crownX + 36, crownY - 8, 54],
      [crownX + side * 98, crownY + 52, 42]
    ];
    P.drawCircleCluster(ctx, puffs, INK, 2.5);
    P.drawCircleCluster(ctx, puffs, '#4b9850', 0);
    P.drawCircleCluster(ctx, [
      [crownX - 50, crownY + 18, 38],
      [crownX + 52, crownY + 22, 40],
      [crownX - 16, crownY - 18, 44],
      [crownX + 32, crownY - 14, 42]
    ], '#6ec05e', 0);
    P.drawCircleCluster(ctx, [
      [crownX - 12, crownY - 26, 26],
      [crownX + 36, crownY - 20, 24]
    ], '#9ae06e', 0);

    // Graceful swaying green willow tendrils hanging down in the summer breeze!
    for (let i = 0; i < 9; i++) {
      const fx = crownX - 78 + i * 24 + side * 16;
      const fy = crownY + 38 + (i % 3) * 14;
      const len = 148 + (i % 4) * 28;
      const sway = Math.sin(time * 1.9 + i * 0.7) * 12;

      ctx.strokeStyle = i % 2 === 0 ? '#56a852' : '#74c85d';
      ctx.lineWidth = 3.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.quadraticCurveTo(fx + sway * 0.55, fy + len * 0.5, fx + sway, fy + len);
      ctx.stroke();

      // Delicate willow leaf pairs along tendril
      ctx.fillStyle = i % 2 === 0 ? '#74c85d' : '#96df6a';
      for (let step = 1; step <= 6; step++) {
        const u = step / 6.5;
        const lx = fx + sway * u * u;
        const ly = fy + len * u;
        ctx.beginPath();
        ctx.ellipse(lx - 5, ly, 5.5, 2.3, -0.55, 0, Math.PI * 2);
        ctx.ellipse(lx + 5, ly + 3, 5.5, 2.3, 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  /* =========================================================================
   * ROOM 1: BEIJING HSR STATION PLATFORM (北京高铁站站台 · 盛夏复兴号)
   * ======================================================================= */
  function renderBeijingStation(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art.Characters;
    const L9Chars = window.LydiaGame.Art.Level9Characters;
    const Skel = window.LydiaGame.Skeleton;
    const plot = (state && state.plot) || {};
    const time = t || 0;

    // 1. Radiant sunlit summer blue sky & lush green summer trees glimpsed beyond station canopy
    P.drawSkyAndClouds(ctx, 0, 0, C.WIDTH, 390, 'noon', time, { sunXRatio: 0.14, sunYRatio: 0.22, sunRadius: 34 });

    // Distant bright green summer treetops outside open HSR concourse
    ctx.fillStyle = '#5da45c';
    for (let tx = -20; tx < C.WIDTH + 60; tx += 92) {
      ctx.beginPath();
      ctx.arc(tx, 340, 48 + (tx % 3) * 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7fc26a';
    for (let tx = 20; tx < C.WIDTH + 40; tx += 110) {
      ctx.beginPath();
      ctx.arc(tx, 336, 36, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Modern Grand Arched HSR Canopy Roof + Sunlit Glass Skylights
    const roofGrad = ctx.createLinearGradient(0, 0, 0, 145);
    roofGrad.addColorStop(0, '#dbe6f0');
    roofGrad.addColorStop(0.65, '#f2f7fb');
    roofGrad.addColorStop(1, '#cddbe8');
    ctx.fillStyle = roofGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(C.WIDTH, 0);
    ctx.lineTo(C.WIDTH, 118);
    ctx.quadraticCurveTo(C.WIDTH * 0.5, 52, 0, 118);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Skylight glass ribbing & warm summer sunbeams streaming onto platform
    ctx.strokeStyle = '#9bb0c4';
    ctx.lineWidth = 2.0;
    for (let rx = 120; rx < C.WIDTH; rx += 160) {
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx - 20, 96);
      ctx.stroke();
    }
    P.drawSunbeam(ctx, 180, 74, 340, 540, 140, '255, 246, 195', 0.16);
    P.drawSunbeam(ctx, 760, 68, 930, 540, 120, '255, 246, 195', 0.14);

    // Tall sleek silver station support columns
    [96, 1186].forEach(function (px) {
      P.fillStrokeRounded(ctx, px - 18, 76, 36, 456, 6, '#d9e3ec', INK, 2.2);
      ctx.fillStyle = '#eff5fa';
      ctx.fillRect(px - 10, 82, 10, 444);
    });

    // 3. Overhead Digital Departure Board: "北京 → 吉林 · 复兴号"
    ctx.strokeStyle = '#4e5d6e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(476, 54); ctx.lineTo(476, 86);
    ctx.moveTo(704, 54); ctx.lineTo(704, 86);
    ctx.stroke();

    P.fillStrokeRounded(ctx, 426, 84, 328, 76, 12, '#1d2d4a', INK, 2.6);
    P.fillStrokeRounded(ctx, 434, 92, 312, 60, 8, '#132038', '#46618f', 1.6);
    // Tiny glowing crimson-gold Fuxing badge bar inside board
    ctx.fillStyle = '#d6363e';
    ctx.fillRect(444, 102, 8, 40);
    ctx.fillStyle = '#ffd966';
    ctx.font = '700 22px ' + C.FONT_FAMILY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('北京 → 吉林 · 复兴号', 596, 122);

    // 4. Platform Rail Bed & Sleek Silver-and-Crimson FUXING Bullet Train (CR400AF)!
    // Track ballast & far platform edge
    ctx.fillStyle = '#8b96a3';
    ctx.fillRect(0, 390, C.WIDTH, 140);
    ctx.fillStyle = '#6d7782';
    ctx.fillRect(0, 488, C.WIDTH, 42);

    const isDeparting = Boolean(plot.boardingTrain && plot.boardStage === 'depart');
    const departT = isDeparting ? (plot.boardDepartTimer || 0) : 0;
    const trainShift = isDeparting ? Math.pow(Math.max(0, departT - 0.48), 2) * 560 : 0;
    ctx.save();
    ctx.translate(trainShift, 0);

    // Helper: draw a full metallic silver-white Fuxing passenger carriage segment (with crimson/gold stripe & windows)
    function drawFuxingPassengerCar(carLeft, carRight, winXs, doorX) {
      const carW = carRight - carLeft;
      const traceCar = function () {
        ctx.beginPath();
        ctx.moveTo(carLeft, 514);
        ctx.lineTo(carLeft, 254);
        ctx.quadraticCurveTo(carLeft, 246, carLeft + 10, 246);
        ctx.lineTo(carRight - 10, 246);
        ctx.quadraticCurveTo(carRight, 246, carRight, 254);
        ctx.lineTo(carRight, 514);
        ctx.closePath();
      };
      P.drawClippedShape(ctx, traceCar, '#f2f5f8', INK, 2.8, function () {
        const bodyG = ctx.createLinearGradient(0, 246, 0, 514);
        bodyG.addColorStop(0, '#cfd8e2');
        bodyG.addColorStop(0.24, '#ffffff');
        bodyG.addColorStop(0.68, '#edf2f7');
        bodyG.addColorStop(1, '#bcc7d4');
        ctx.fillStyle = bodyG;
        ctx.fillRect(carLeft - 2, 244, carW + 4, 274);

        // Signature continuous Fuxing CR400AF crimson-red stripe + gold accent pinstripe
        ctx.fillStyle = '#cf2a35';
        ctx.fillRect(carLeft - 2, 396, carW + 4, 28);
        ctx.fillStyle = '#f2c85b';
        ctx.fillRect(carLeft - 2, 424, carW + 4, 4.2);

        // Lower dark-slate underbody skirt & bogie shadow
        ctx.fillStyle = '#3c4654';
        ctx.fillRect(carLeft - 2, 482, carW + 4, 36);

        // Sleek tinted panoramic passenger windows with summer sky reflections
        (winXs || []).forEach(function (wx) {
          P.fillStrokeRounded(ctx, wx, 292, 92, 72, 12, '#223854', INK, 2.0);
          ctx.fillStyle = 'rgba(170, 224, 252, 0.28)';
          ctx.beginPath();
          ctx.moveTo(wx + 12, 296);
          ctx.lineTo(wx + 36, 296);
          ctx.lineTo(wx + 20, 360);
          ctx.lineTo(wx + 4, 360);
          ctx.closePath();
          ctx.fill();
        });

        // Optional closed sliding HSR passenger door on trailing carriage
        if (doorX != null) {
          P.fillStrokeRounded(ctx, doorX, 282, 92, 226, 9, '#dfe7ef', INK, 2.0);
          ctx.strokeStyle = '#8b99a8';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(doorX + 46, 286);
          ctx.lineTo(doorX + 46, 504);
          ctx.stroke();
          P.fillStrokeRounded(ctx, doorX + 18, 296, 56, 68, 9, '#223854', INK, 1.8);
          ctx.fillStyle = '#cf2a35';
          ctx.fillRect(doorX + 2, 396, 88, 28);
          ctx.fillStyle = '#f2c85b';
          ctx.fillRect(doorX + 2, 424, 88, 4.2);
          ctx.fillStyle = '#ffd449';
          ctx.fillRect(doorX + 6, 498, 80, 7);
        }
      });
    }

    // Helper: dark flexible accordion gangway coupler joining two Fuxing carriages
    function drawGangwayCoupler(cx) {
      P.fillStrokeRounded(ctx, cx, 254, 28, 256, 4, '#2d3540', INK, 2.2);
      ctx.strokeStyle = '#4c5766';
      ctx.lineWidth = 2.0;
      for (let gx = cx + 6; gx <= cx + 22; gx += 6) {
        ctx.beginPath();
        ctx.moveTo(gx, 258);
        ctx.lineTo(gx, 506);
        ctx.stroke();
      }
      // Sleek silver roof fairing bridging the gangway
      P.fillStrokeRounded(ctx, cx - 2, 246, 32, 16, 4, '#cfd8e2', INK, 1.8);
    }

    // Trailing Car 3 (off-screen left so carriages keep gliding smoothly during departure!)
    drawFuxingPassengerCar(-1280, -490, [-1210, -1086, -962, -838, -714], -602);
    drawGangwayCoupler(-492);

    // Car 2 (extends continuously off the left edge of the 1280px screen!)
    drawFuxingPassengerCar(-466, 394, [-412, -288, -164, -40, 84], 270);
    // Subtle "02" car number badge near Car 2 door
    ctx.fillStyle = '#cf2a35';
    ctx.font = '700 16px ' + C.FONT_FAMILY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('02', 236, 330);

    // Gangway coupler between Car 2 and Lead Car 1
    drawGangwayCoupler(392);

    // Lead Car 1: Sleek aerodynamic silver-white Fuxing fuselage with tapered bullet nose on right!
    const traceFuxingBody = function () {
      ctx.beginPath();
      ctx.moveTo(418, 514);
      ctx.lineTo(418, 254);
      ctx.quadraticCurveTo(418, 246, 428, 246);
      ctx.lineTo(1062, 246);
      // Iconic streamlined Fuxing aerodynamic bullet nose!
      ctx.bezierCurveTo(1148, 248, 1228, 324, 1264, 432);
      ctx.quadraticCurveTo(1272, 476, 1236, 510);
      ctx.lineTo(1176, 514);
      ctx.closePath();
    };

    P.drawClippedShape(ctx, traceFuxingBody, '#f2f5f8', INK, 2.8, function () {
      // Metallic silver-white cylindrical body sheen
      const bodyG = ctx.createLinearGradient(0, 246, 0, 514);
      bodyG.addColorStop(0, '#cfd8e2');
      bodyG.addColorStop(0.24, '#ffffff');
      bodyG.addColorStop(0.68, '#edf2f7');
      bodyG.addColorStop(1, '#bcc7d4');
      ctx.fillStyle = bodyG;
      ctx.fillRect(416, 244, 864, 274);

      // Signature Fuxing CR400AF Crimson-Red sweeping speed stripe + gold accent pinstripe!
      ctx.fillStyle = '#cf2a35';
      ctx.beginPath();
      ctx.moveTo(416, 396);
      ctx.lineTo(1124, 396);
      ctx.bezierCurveTo(1182, 396, 1232, 418, 1266, 456);
      ctx.lineTo(1262, 480);
      ctx.bezierCurveTo(1224, 444, 1174, 424, 1118, 424);
      ctx.lineTo(416, 424);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#f2c85b';
      ctx.fillRect(416, 424, 704, 4.2);

      // Lower dark-slate underbody skirt
      ctx.fillStyle = '#3c4654';
      ctx.fillRect(416, 482, 844, 36);

      // Sleek dark tinted cockpit windshield on aerodynamic nose
      ctx.fillStyle = '#1f3046';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(1108, 272);
      ctx.quadraticCurveTo(1176, 286, 1216, 356);
      ctx.quadraticCurveTo(1164, 362, 1126, 354);
      ctx.quadraticCurveTo(1104, 316, 1108, 272);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glossy cockpit glass reflection
      ctx.fillStyle = 'rgba(215, 242, 255, 0.35)';
      ctx.beginPath();
      ctx.moveTo(1126, 284);
      ctx.lineTo(1152, 290);
      ctx.lineTo(1178, 344);
      ctx.lineTo(1154, 344);
      ctx.closePath();
      ctx.fill();

      // Glowing golden-white LED headlight strip
      ctx.fillStyle = '#fff5b5';
      ctx.beginPath();
      ctx.ellipse(1234, 448, 14, 5.5, 0.38, 0, Math.PI * 2);
      ctx.fill();

      // Dark tinted panoramic passenger windows with subtle summer sky reflections
      [464, 588, 712].forEach(function (wx) {
        P.fillStrokeRounded(ctx, wx, 292, 92, 72, 12, '#223854', INK, 2.0);
        ctx.fillStyle = 'rgba(170, 224, 252, 0.28)';
        ctx.beginPath();
        ctx.moveTo(wx + 12, 296);
        ctx.lineTo(wx + 36, 296);
        ctx.lineTo(wx + 20, 360);
        ctx.lineTo(wx + 4, 360);
        ctx.closePath();
        ctx.fill();
      });
    });

    // Golden "复兴号" emblem near the sleek nose
    ctx.fillStyle = '#cf2a35';
    ctx.font = '700 20px ' + C.FONT_FAMILY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('复兴号', 1058, 332);

    // Open Sliding Boarding Door (x: 874..1006, y: 282..514) — stays WIDE OPEN until all 3 board!
    const doorClosedFrac = isDeparting ? Math.min(1, departT / 0.42) : 0;
    P.fillStrokeRounded(ctx, 874, 282, 132, 230, 12, '#263850', INK, 2.4);
    // Warm sunlit cabin interior behind open door
    const cabG = ctx.createLinearGradient(874, 282, 1006, 512);
    cabG.addColorStop(0, '#fff4cf');
    cabG.addColorStop(0.5, '#ffe5a8');
    cabG.addColorStop(1, '#d8b780');
    ctx.fillStyle = cabG;
    ctx.fillRect(880, 288, 120, 218);

    // Sliding silver door panels (open at sides, slide shut after Lydia + Mom + Dad are aboard!)
    const leafW = 14 + doorClosedFrac * 46;
    P.fillStrokeRounded(ctx, 880, 288, leafW, 218, 4, '#dfe7ef', INK, 1.8);
    P.fillStrokeRounded(ctx, 1000 - leafW, 288, leafW, 218, 4, '#dfe7ef', INK, 1.8);
    // Yellow boarding step indicator
    ctx.fillStyle = '#ffd449';
    ctx.fillRect(878, 500, 124, 9);

    ctx.restore(); // end trainShift

    // 5. Sunlit Station Platform Stone Floor + Yellow Tactile Safety Line
    const floorGrad = ctx.createLinearGradient(0, 514, 0, C.HEIGHT);
    floorGrad.addColorStop(0, '#eae6dd');
    floorGrad.addColorStop(1, '#d6cfc2');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 514, C.WIDTH, C.HEIGHT - 514);

    // Clean stone tile grid
    ctx.strokeStyle = 'rgba(92, 84, 76, 0.14)';
    ctx.lineWidth = 1.5;
    for (let y = 550; y < C.HEIGHT; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(C.WIDTH, y);
      ctx.stroke();
    }
    for (let x = 80; x < C.WIDTH; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, 514);
      ctx.lineTo(x - 36, C.HEIGHT);
      ctx.stroke();
    }
    // Bright yellow HSR platform safety line
    ctx.fillStyle = '#f5c542';
    ctx.fillRect(0, 520, C.WIDTH, 11);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 514); ctx.lineTo(C.WIDTH, 514);
    ctx.moveTo(0, 531); ctx.lineTo(C.WIDTH, 531);
    ctx.stroke();

    // 6. Interactive HSR Ticket Gate Scanner (检票机 at x: 308..406, y: 392..588)
    const gateGreen = Boolean(plot.gateScanned);
    ctx.save();
    P.drawShadowEllipse(ctx, 358, 590, 54, 10, 0.24);
    // Gate metallic kiosk pillar
    P.fillStrokeRounded(ctx, 314, 396, 86, 190, 14, '#e3ebf2', INK, 2.4);
    P.fillStrokeRounded(ctx, 322, 404, 70, 174, 10, '#cfdbe6', '#8ea2b5', 1.4);
    // Crimson-gold HSR accent stripe on gate
    ctx.fillStyle = '#cf2a35';
    ctx.fillRect(322, 518, 70, 10);
    // Illuminated ticket scanner screen & LED ring
    const ledCol = gateGreen ? '#3ed47e' : (Math.sin(time * 5) > 0 ? '#ffd449' : '#f5a638');
    P.fillStrokeRounded(ctx, 328, 414, 58, 48, 8, '#1a2c44', INK, 2.0);
    ctx.fillStyle = ledCol;
    ctx.beginPath();
    ctx.arc(357, 438, 15, 0, Math.PI * 2);
    ctx.fill();
    if (gateGreen) {
      // Crisp white checkmark!
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(350, 438);
      ctx.lineTo(355, 444);
      ctx.lineTo(366, 431);
      ctx.stroke();
    } else {
      // Ticket icon silhouette
      ctx.fillStyle = '#fffdf4';
      ctx.fillRect(349, 432, 16, 11);
    }
    // Glowing blue-green scanner pad
    P.fillStrokeRounded(ctx, 332, 474, 50, 26, 6, gateGreen ? '#8af0b4' : '#8ed6f7', INK, 1.7);
    // Transparent gate barrier wing (retracts neatly when scanned!)
    if (!gateGreen) {
      ctx.fillStyle = 'rgba(214, 54, 62, 0.72)';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      P.roundedRect(ctx, 398, 442, 22, 92, 6);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // 7. Rolling summer suitcases rolling alongside Mom & Dad (board with them!)
    const mom = state.characters && state.characters.mom;
    const dad = state.characters && state.characters.dad;
    if (!plot.momBoarded) {
      const momSuitX = mom ? (mom.x - 62) : 456;
      drawSuitcase(ctx, momSuitX, 514, 46, 68, '#f08ea6', '#d86e88');
    }
    if (!plot.dadBoarded) {
      const dadSuitX = dad ? (dad.x + 38) : 668;
      drawSuitcase(ctx, dadSuitX, 506, 50, 76, '#5a94c8', '#4276a6');
    }

    // 8. Characters on Beijing Station Platform (Mom, Dad, Conductor)
    if (mom && mom.room === 'beijing_station' && !plot.momBoarded && Chars) {
      const momSpeech = Skel ? Skel.getSpeakerSpeech(state, 'mom') : null;
      Chars.drawCharacterWithSkinMagic(ctx, state, 'mom', mom.x, C.WALK_Y, time, function () {
        Chars.drawMom(ctx, mom.x, C.WALK_Y, mom.faceDir != null ? mom.faceDir : -1, mom.pose || 'idle', time, {
          state: state,
          speech: momSpeech,
          walking: Boolean(mom.walking),
          walkPhase: mom.walkPhase || 0
        });
      });
    }

    if (dad && dad.room === 'beijing_station' && !plot.dadBoarded && Chars) {
      const dadSpeech = Skel ? Skel.getSpeakerSpeech(state, 'dad') : null;
      Chars.drawCharacterWithSkinMagic(ctx, state, 'dad', dad.x, C.WALK_Y, time, function () {
        Chars.drawDad(ctx, dad.x, C.WALK_Y, dad.faceDir != null ? dad.faceDir : -1, dad.pose || 'idle', time, {
          state: state,
          speech: dadSpeech,
          walking: Boolean(dad.walking),
          walkPhase: dad.walkPhase || 0
        });
      });
    }

    const conductor = state.characters && state.characters.conductor;
    if (conductor && conductor.room === 'beijing_station' && L9Chars) {
      L9Chars.drawTrainConductor(ctx, conductor.x, C.WALK_Y, conductor.faceDir != null ? conductor.faceDir : -1, conductor.pose || 'wave', time, {
        state: state,
        charId: 'conductor',
        withSkinMagic: true
      });
    }
  }

  /* =========================================================================
   * ROOM 2: FUXING HSR CABIN (复兴号高铁车厢 · 350 km/h 夏日飞驰)
   * ======================================================================= */
  function drawScrollingSummerScenery(ctx, x, y, w, h, time, nearJilin) {
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    // Bright summer sky
    P.drawSkyAndClouds(ctx, x, y, w, h * 0.62, 'noon', time * 2.2, { sunXRatio: 0.84, sunYRatio: 0.22, sunRadius: 24, cloudSpeed: 28 });

    // Distant lush emerald green rolling summer hills
    const hillScroll = (time * 95) % 320;
    ctx.fillStyle = '#6db86a';
    ctx.beginPath();
    ctx.moveTo(x - 10, y + h);
    for (let hx = x - 320; hx <= x + w + 320; hx += 160) {
      const rx = hx - hillScroll;
      ctx.quadraticCurveTo(rx + 80, y + h * 0.36, rx + 160, y + h * 0.56);
    }
    ctx.lineTo(x + w + 10, y + h);
    ctx.closePath();
    ctx.fill();

    if (nearJilin) {
      // Wide sparkling blue Songhua River (松花江) + graceful summer arch bridge & green weeping willows!
      const riverY = y + h * 0.56;
      const rg = ctx.createLinearGradient(0, riverY, 0, y + h);
      rg.addColorStop(0, '#4caee8');
      rg.addColorStop(0.55, '#6ec5f4');
      rg.addColorStop(1, '#3996d4');
      ctx.fillStyle = rg;
      ctx.fillRect(x, riverY, w, h - (riverY - y));

      // Shimmering summer water ripples
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.lineWidth = 2.2;
      const waveOff = (time * 240) % 140;
      for (let wx = x - 140; wx < x + w + 140; wx += 70) {
        ctx.beginPath();
        ctx.moveTo(wx - waveOff, riverY + 26 + ((wx % 3) * 14));
        ctx.lineTo(wx - waveOff + 34, riverY + 26 + ((wx % 3) * 14));
        ctx.stroke();
      }

      // Scenic red-and-white summer arch bridge zooming across the Songhua River
      const bridgeScroll = (time * 210) % 420;
      ctx.strokeStyle = '#e04f4f';
      ctx.lineWidth = 4.5;
      for (let bx = x - 420; bx < x + w + 420; bx += 420) {
        const rx = bx - bridgeScroll;
        ctx.beginPath();
        ctx.arc(rx + 180, riverY + 24, 96, Math.PI, 0);
        ctx.stroke();
        ctx.fillStyle = '#fff9f0';
        ctx.fillRect(rx + 74, riverY + 18, 212, 8);
      }

      // Lush green Jilin riverside park bank along bottom edge
      ctx.fillStyle = '#5ab858';
      ctx.fillRect(x, y + h - 22, w, 24);
    } else {
      // Lush bright-green North China summer fields & sunny yellow crops zooming past!
      const fieldY = y + h * 0.56;
      const fg = ctx.createLinearGradient(0, fieldY, 0, y + h);
      fg.addColorStop(0, '#78c962');
      fg.addColorStop(1, '#4ca04c');
      ctx.fillStyle = fg;
      ctx.fillRect(x, fieldY, w, h - (fieldY - y));

      // Fast-scrolling summer trees & sunflower rows
      const treeScroll = (time * 380) % 220;
      for (let tx = x - 220; tx < x + w + 220; tx += 110) {
        const rx = tx - treeScroll;
        ctx.fillStyle = '#48934a';
        ctx.beginPath();
        ctx.arc(rx, fieldY + 10, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7bd062';
        ctx.beginPath();
        ctx.arc(rx - 6, fieldY + 4, 16, 0, Math.PI * 2);
        ctx.fill();
        // Bright summer sunflower dots
        ctx.fillStyle = '#ffe052';
        ctx.beginPath();
        ctx.arc(rx + 42, fieldY + 42, 4.5, 0, Math.PI * 2);
        ctx.arc(rx + 56, fieldY + 48, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // High-speed HSR silver catenary poles whooshing past for authentic 350 km/h speed feel!
    const poleScroll = (time * 680) % 360;
    ctx.fillStyle = 'rgba(210, 224, 238, 0.72)';
    for (let px = x - 360; px < x + w + 360; px += 360) {
      ctx.fillRect(px - poleScroll, y, 7, h);
    }

    // Subtle crisp glass sheen diagonal
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.15, y);
    ctx.lineTo(x + w * 0.25, y);
    ctx.lineTo(x + w * 0.10, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawHsrSeat(ctx, x, y, faceDir) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(faceDir || 1, 1);
    P.drawShadowEllipse(ctx, 0, 12, 54, 10, 0.20);
    // Seat backrest (plush Fuxing HSR royal-blue fabric + crisp cream antimacassar headrest)
    P.fillStrokeRounded(ctx, -46, -158, 34, 134, 14, '#36649e', INK, 2.2);
    P.fillStrokeRounded(ctx, -42, -150, 26, 36, 8, '#fffaf0', INK, 1.6);
    // Crimson Fuxing piping stripe along seat edge
    ctx.fillStyle = '#cf343e';
    ctx.fillRect(-17, -148, 4.5, 114);
    // Seat cushion & base pedestal
    P.fillStrokeRounded(ctx, -44, -46, 94, 30, 11, '#3f72b0', INK, 2.2);
    P.fillStrokeRounded(ctx, -28, -16, 62, 24, 6, '#505c6b', INK, 2.0);
    // Sleek armrest
    P.fillStrokeRounded(ctx, -32, -68, 66, 13, 6, '#dce4ec', INK, 1.8);
    ctx.restore();
  }

  function renderFuxingCabin(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art.Characters;
    const L9Chars = window.LydiaGame.Art.Level9Characters;
    const Skel = window.LydiaGame.Skeleton;
    const plot = (state && state.plot) || {};
    const time = t || 0;

    // 1. Sleek Modern Bright Cream-and-Silver Fuxing HSR Interior Wall
    const wallG = ctx.createLinearGradient(0, 0, 0, 520);
    wallG.addColorStop(0, '#eef3f8');
    wallG.addColorStop(0.35, '#fbfaf6');
    wallG.addColorStop(1, '#e4e9ef');
    ctx.fillStyle = wallG;
    ctx.fillRect(0, 0, C.WIDTH, 524);

    // Recessed warm ceiling LED light strips & overhead luggage rack
    P.fillStrokeRounded(ctx, 26, 18, C.WIDTH - 52, 42, 18, '#fffdf5', '#b8c7d8', 2.0);
    ctx.fillStyle = '#fff5c8';
    ctx.fillRect(88, 30, 320, 14);
    ctx.fillRect(872, 30, 320, 14);

    // Overhead luggage rack rails & Mom/Dad's stowed suitcases
    P.fillStrokeRounded(ctx, 30, 88, 430, 16, 6, '#d3dde8', INK, 2.0);
    P.fillStrokeRounded(ctx, 820, 88, 430, 16, 6, '#d3dde8', INK, 2.0);
    P.fillStrokeRounded(ctx, 130, 46, 86, 42, 9, '#f08ea6', INK, 2.0);
    P.fillStrokeRounded(ctx, 232, 44, 94, 44, 9, '#5a94c8', INK, 2.0);

    // Overhead LED Speed Display: smoothly climbs up to "350 km/h"!
    const spd = Math.round(plot.trainSpeed != null ? plot.trainSpeed : 350);
    P.fillStrokeRounded(ctx, 486, 28, 308, 72, 12, '#18253d', INK, 2.6);
    P.fillStrokeRounded(ctx, 494, 36, 292, 56, 8, '#101a2d', '#3e5984', 1.6);
    ctx.fillStyle = '#cf2a35';
    ctx.fillRect(504, 46, 8, 36);
    ctx.fillStyle = spd >= 348 ? '#72f29b' : '#ffe16e';
    ctx.font = '700 26px ' + C.FONT_FAMILY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('复兴号 · ' + spd + ' km/h', 648, 65);

    // 2. Wide Panoramic Windows with High-Speed Scrolling Summer Scenery!
    const nearJilin = Boolean(plot.coinChallengeDone);
    const winSpecs = [
      { x: 56, y: 142, w: 344, h: 204 },
      { x: 446, y: 142, w: 388, h: 204 },
      { x: 880, y: 142, w: 344, h: 204 }
    ];
    winSpecs.forEach(function (ws) {
      P.fillStrokeRounded(ctx, ws.x - 10, ws.y - 10, ws.w + 20, ws.h + 20, 20, '#d8e1eb', INK, 2.4);
      ctx.save();
      P.roundedRect(ctx, ws.x, ws.y, ws.w, ws.h, 14);
      ctx.clip();
      drawScrollingSummerScenery(ctx, ws.x, ws.y, ws.w, ws.h, time, nearJilin);
      ctx.restore();
      P.roundedRect(ctx, ws.x, ws.y, ws.w, ws.h, 14);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    });

    // Sleek warm-cream continuous windowsill ledge beneath the windows
    P.fillStrokeRounded(ctx, 32, 344, C.WIDTH - 64, 22, 8, '#f7f2e8', INK, 2.2);
    ctx.fillStyle = '#cf2a35';
    ctx.fillRect(36, 368, C.WIDTH - 72, 6);

    // 3. Shiny Golden Coin on Center Windowsill (x: 598, y: 344)
    ctx.save();
    const coinX = 598;
    const coinY = 330;
    if (plot.coinChallengeDone) {
      // Rock-steady upright glowing golden coin!
      const glow = ctx.createRadialGradient(coinX, coinY, 4, coinX, coinY, 34);
      glow.addColorStop(0, 'rgba(255, 232, 118, 0.72)');
      glow.addColorStop(1, 'rgba(255, 232, 118, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(coinX, coinY, 34, 0, Math.PI * 2);
      ctx.fill();

      P.fillStrokeRounded(ctx, coinX - 7, coinY - 19, 14, 38, 6, '#f4bc2e', INK, 2.0);
      ctx.fillStyle = '#fff19c';
      ctx.fillRect(coinX - 3, coinY - 14, 4, 28);
      P.drawSparkles(ctx, coinX, coinY - 8, 28, time);
    } else {
      // Gently gleaming golden coin resting flat on the windowsill, ready for the balance challenge!
      ctx.fillStyle = '#f5c238';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(coinX, 346, 22, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff29c';
      ctx.beginPath();
      ctx.ellipse(coinX - 4, 344, 12, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 4. Clean HSR Cabin Tile/Carpet Floor
    const flG = ctx.createLinearGradient(0, 520, 0, C.HEIGHT);
    flG.addColorStop(0, '#c8d4e0');
    flG.addColorStop(1, '#a9b9ca');
    ctx.fillStyle = flG;
    ctx.fillRect(0, 520, C.WIDTH, C.HEIGHT - 520);
    // Warm center aisle stripe
    ctx.fillStyle = '#7999bd';
    ctx.fillRect(0, 578, C.WIDTH, 42);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, 520);
    ctx.lineTo(C.WIDTH, 520);
    ctx.stroke();

    // 5. Plush HSR Passenger Seats for Dad (190), Mom (335), and Lydia (480)!
    drawHsrSeat(ctx, 190, 578, 1);
    drawHsrSeat(ctx, 335, 578, 1);
    // Lydia's dedicated seat back + cushion behind her (armrest drawn in front after Lydia!)
    ctx.save();
    ctx.translate(480, 578);
    P.drawShadowEllipse(ctx, 0, 12, 54, 10, 0.20);
    P.fillStrokeRounded(ctx, -46, -158, 34, 134, 14, '#36649e', INK, 2.2);
    P.fillStrokeRounded(ctx, -42, -150, 26, 36, 8, '#fffaf0', INK, 1.6);
    ctx.fillStyle = '#cf343e';
    ctx.fillRect(-17, -148, 4.5, 114);
    P.fillStrokeRounded(ctx, -44, -46, 94, 30, 11, '#3f72b0', INK, 2.2);
    P.fillStrokeRounded(ctx, -28, -16, 62, 24, 6, '#505c6b', INK, 2.0);
    ctx.restore();

    // 6. Fold-Down Summer Snack Tray Table (x: 730..888, y: 410..502)
    ctx.save();
    P.drawShadowEllipse(ctx, 808, 584, 72, 10, 0.20);
    // Support leg
    P.fillStrokeRounded(ctx, 796, 488, 22, 92, 6, '#cfd8e2', INK, 2.0);
    // Tabletop
    P.fillStrokeRounded(ctx, 726, 466, 166, 26, 10, '#fffaf0', INK, 2.4);
    ctx.fillStyle = '#e5dfd2';
    ctx.fillRect(732, 482, 154, 7);

    // Tall chilled cup of bright-red iced watermelon juice with striped straw & fresh watermelon slice!
    ctx.fillStyle = 'rgba(225, 245, 255, 0.72)';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(754, 418);
    ctx.lineTo(790, 418);
    ctx.lineTo(784, 470);
    ctx.lineTo(760, 470);
    ctx.closePath();
    ctx.fill();
    // Bright red watermelon juice fill inside cup
    ctx.fillStyle = '#f24b59';
    ctx.beginPath();
    ctx.moveTo(757, 428);
    ctx.lineTo(787, 428);
    ctx.lineTo(783, 468);
    ctx.lineTo(761, 468);
    ctx.closePath();
    ctx.fill();
    // Ice cubes floating in juice
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.fillRect(763, 432, 8, 7);
    ctx.fillRect(774, 435, 7, 7);
    ctx.stroke();
    // Cute striped straw
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(775, 438);
    ctx.lineTo(784, 396);
    ctx.lineTo(796, 392);
    ctx.stroke();
    ctx.strokeStyle = '#e84855';
    ctx.lineWidth = 2.0;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    // Fresh mini watermelon wedge perched on cup rim!
    ctx.fillStyle = '#48a852';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(755, 422, 12, Math.PI * 0.7, Math.PI * 1.85);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f24b59';
    ctx.beginPath();
    ctx.arc(755, 422, 9, Math.PI * 0.75, Math.PI * 1.80);
    ctx.closePath();
    ctx.fill();

    // Cheerful snack bowl with crispy golden rice crackers & juicy berries
    P.fillStrokeRounded(ctx, 808, 444, 68, 26, 10, '#ffd45e', INK, 2.0);
    ctx.fillStyle = '#f2a442';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    [[824, 442], [842, 438], [858, 443]].forEach(function (cr) {
      ctx.beginPath();
      ctx.ellipse(cr[0], cr[1], 11, 8, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();

    // 7. Characters inside Fuxing HSR Cabin (Dad, Mom, Seated Lydia, Conductor)
    const dad = state.characters && state.characters.dad;
    if (dad && dad.room === 'fuxing_cabin' && Chars) {
      const dadSpeech = Skel ? Skel.getSpeakerSpeech(state, 'dad') : null;
      Chars.drawCharacterWithSkinMagic(ctx, state, 'dad', dad.x, C.WALK_Y, time, function () {
        Chars.drawDad(ctx, dad.x, C.WALK_Y, dad.faceDir != null ? dad.faceDir : 1, dad.pose || 'sit', time, {
          state: state,
          speech: dadSpeech
        });
      });
    }

    const mom = state.characters && state.characters.mom;
    if (mom && mom.room === 'fuxing_cabin' && Chars) {
      const momSpeech = Skel ? Skel.getSpeakerSpeech(state, 'mom') : null;
      Chars.drawCharacterWithSkinMagic(ctx, state, 'mom', mom.x, C.WALK_Y, time, function () {
        Chars.drawMom(ctx, mom.x, C.WALK_Y, mom.faceDir != null ? mom.faceDir : 1, mom.pose || 'sit', time, {
          state: state,
          speech: momSpeech
        });
      });
    }

    // Lydia seated comfortably in her own Fuxing HSR seat at x=480 (supports all 6 skins & lip-sync!)
    if (Chars && state && state.lydia) {
      const seatX = 480;
      const seatY = 578;
      // Cute seated bent legs dangling right off the front edge of the plush blue HSR cushion
      ctx.save();
      ctx.translate(seatX, seatY);
      // Far leg + shoe
      P.fillStrokeRounded(ctx, 22, -32, 13, 34, 6, '#f2d0b6', INK, 1.9);
      P.fillStrokeRounded(ctx, 22, -4, 21, 11, 5, '#e87ca0', INK, 1.8);
      // Near leg + shoe
      P.fillStrokeRounded(ctx, 12, -30, 13, 34, 6, '#ffe2cb', INK, 1.9);
      P.fillStrokeRounded(ctx, 12, -2, 22, 11, 5, '#f28bb2', INK, 1.8);
      ctx.restore();

      const proxyState = Object.assign({}, state, {
        lydia: Object.assign({}, state.lydia, {
          x: 0,
          faceDir: 1,
          animState: 'idle',
          walkPhase: 0,
          motion: { speedNorm: 0, lean: 0, hairLag: 0, skirtSway: 0 }
        })
      });
      ctx.save();
      // Clip cleanly at the top surface of the HSR seat cushion so her torso/dress rest right on the seat!
      ctx.beginPath();
      ctx.rect(seatX - 110, seatY - 260, 220, 232);
      ctx.clip();
      ctx.translate(seatX + 4, seatY + 14);
      ctx.translate(0, -C.WALK_Y);
      Chars.drawLydia(ctx, proxyState, time, {});
      ctx.restore();

      // Sleek near armrest overlapping Lydia's hip so she looks genuinely tucked inside her HSR seat!
      P.fillStrokeRounded(ctx, seatX - 32, seatY - 68, 66, 13, 6, '#dce4ec', INK, 1.8);
    }

    const conductor = state.characters && state.characters.conductor;
    if (conductor && conductor.room === 'fuxing_cabin' && L9Chars) {
      L9Chars.drawTrainConductor(ctx, conductor.x, C.WALK_Y, conductor.faceDir != null ? conductor.faceDir : -1, conductor.pose || 'idle', time, {
        state: state,
        charId: 'conductor',
        withSkinMagic: true
      });
    }
  }

  /* =========================================================================
   * ROOM 3: SUMMER JILIN CITY SONGHUA RIVER COURTYARD (夏日吉林市松花江畔团圆小院)
   * ======================================================================= */
  function drawGiftBasket(ctx, x, y, shared, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(x, y);
    P.drawShadowEllipse(ctx, 0, 38, 48, 9.5, 0.22);

    // Basket handle arch
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.arc(0, -10, 34, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = '#c98e4e';
    ctx.lineWidth = 4.6;
    ctx.stroke();

    if (!shared) {
      // Peeking gifts inside basket: sunflower scroll, star badge, California orange, photo frame!
      // Sunflower scroll
      P.fillStrokeRounded(ctx, -30, -28, 22, 34, 4, '#fff8e2', INK, 1.6);
      P.drawFlower(ctx, -19, -18, { petals: 8, dist: 5, rx: 2.6, ry: 4.0, centerR: 3.6, petalColor: '#ffd449', centerColor: '#7a4b2a' });
      // California orange
      ctx.fillStyle = '#ff9830';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(4, -14, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4fb054';
      ctx.beginPath();
      ctx.ellipse(9, -27, 6, 3, -0.4, 0, Math.PI * 2);
      ctx.fill();
      // Family photo frame
      P.fillStrokeRounded(ctx, 14, -26, 22, 26, 3, '#f2b84b', INK, 1.6);
      ctx.fillStyle = '#9cd9f7';
      ctx.fillRect(18, -22, 14, 16);
      // Golden star badge
      P.drawFourPointStar(ctx, -4, -30, 10, '#ffe366');
    }

    // Woven wicker basket body
    P.drawClippedShape(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-42, -8);
      ctx.lineTo(42, -8);
      ctx.lineTo(32, 36);
      ctx.lineTo(-32, 36);
      ctx.closePath();
    }, '#d89b56', INK, 2.2, function () {
      ctx.strokeStyle = '#a66e34';
      ctx.lineWidth = 1.8;
      for (let wy = 2; wy <= 30; wy += 9) {
        ctx.beginPath();
        ctx.moveTo(-44, wy);
        ctx.lineTo(44, wy);
        ctx.stroke();
      }
      for (let wx = -28; wx <= 28; wx += 14) {
        ctx.beginPath();
        ctx.moveTo(wx, -10);
        ctx.lineTo(wx * 0.8, 38);
        ctx.stroke();
      }
    });
    // Rim & cute red ribbon bow
    P.fillStrokeRounded(ctx, -46, -13, 92, 11, 5, '#e6ae68', INK, 2.0);
    ctx.fillStyle = '#e54852';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(-9, 2, 9, 5, -0.3, 0, Math.PI * 2);
    ctx.ellipse(9, 2, 9, 5, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawNortheastSummerFeastTable(ctx, cx, baseY, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const time = t || 0;
    ctx.save();
    ctx.translate(cx, baseY);

    P.drawShadowEllipse(ctx, 0, 8, 146, 16, 0.25);

    // Sturdy warm wooden courtyard table legs
    P.fillStrokeRounded(ctx, -116, -98, 16, 102, 5, '#8f5b38', INK, 2.2);
    P.fillStrokeRounded(ctx, 100, -98, 16, 102, 5, '#8f5b38', INK, 2.2);
    P.fillStrokeRounded(ctx, -104, -56, 208, 12, 4, '#7d4d2e', INK, 1.8);

    // Festive cream tablecloth draped cleanly with cheerful red-and-gold trim!
    P.fillStrokeRounded(ctx, -136, -112, 272, 34, 12, '#fff9ee', INK, 2.4);
    ctx.fillStyle = '#dc3a3e';
    ctx.fillRect(-132, -88, 264, 7);
    ctx.fillStyle = '#f2c64d';
    ctx.fillRect(-132, -91, 264, 3);
    // Warm wooden table top surface
    P.fillStrokeRounded(ctx, -142, -124, 284, 22, 10, '#c88952', INK, 2.4);
    ctx.fillStyle = '#df9e64';
    ctx.fillRect(-132, -121, 264, 8);

    // ---- DISH 1 (Left): Golden Crispy Guo Bao Rou (锅包肉) ----
    ctx.save();
    ctx.translate(-86, -126);
    ctx.fillStyle = '#fffdf8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, 4, 42, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Glossy amber-golden crispy pork slices piled invitingly!
    [[-18, -3, -0.25], [16, -2, 0.28], [-6, -9, -0.1], [8, -8, 0.18], [0, -14, 0.05]].forEach(function (sl) {
      ctx.save();
      ctx.translate(sl[0], sl[1]);
      ctx.rotate(sl[2]);
      ctx.fillStyle = '#e89328';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 240, 180, 0.55)';
      ctx.beginPath();
      ctx.ellipse(-3, -2, 7, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    // Fresh green scallion & carrot garnish wisps
    ctx.strokeStyle = '#5ab858';
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -17); ctx.lineTo(2, -12);
    ctx.moveTo(4, -18); ctx.lineTo(14, -13);
    ctx.stroke();
    ctx.restore();

    // ---- DISH 2 (Center-Left): Steaming Platter of Northeast Dumplings (饺子) ----
    ctx.save();
    ctx.translate(-4, -128);
    ctx.fillStyle = '#f2f7fc';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, 4, 42, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    [[-16, -2], [0, -1], [16, -2], [-9, -10], [9, -10], [0, -16]].forEach(function (dp) {
      ctx.fillStyle = '#fff9ea';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(dp[0], dp[1] + 2, 10.5, Math.PI, 0);
      ctx.quadraticCurveTo(dp[0], dp[1] + 7, dp[0] - 10.5, dp[1] + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    // Gentle animated warm steam curls
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    for (let s = -1; s <= 1; s++) {
      const sx = s * 14;
      const wave = Math.sin(time * 2.8 + s * 1.4) * 3.5;
      ctx.beginPath();
      ctx.moveTo(sx, -22);
      ctx.quadraticCurveTo(sx + wave, -32, sx - wave * 0.6, -42);
      ctx.stroke();
    }
    ctx.restore();

    // ---- DISH 3 (Center-Right): Bright Red Sliced Summer Watermelon (冰西瓜 🍉) ----
    ctx.save();
    ctx.translate(74, -126);
    ctx.fillStyle = '#e5f5ec';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, 4, 38, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Three juicy crimson summer watermelon triangles!
    [[-14, 0, -0.22], [12, 1, 0.24], [-1, -4, 0.02]].forEach(function (wm) {
      ctx.save();
      ctx.translate(wm[0], wm[1]);
      ctx.rotate(wm[2]);
      // Green outer rind
      ctx.fillStyle = '#3ca14c';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.quadraticCurveTo(0, 8, 16, 0);
      ctx.lineTo(0, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // White thin inner rind + vibrant red summer watermelon flesh
      ctx.fillStyle = '#f54856';
      ctx.beginPath();
      ctx.moveTo(-12.5, -3);
      ctx.quadraticCurveTo(0, 2, 12.5, -3);
      ctx.lineTo(0, -24);
      ctx.closePath();
      ctx.fill();
      // Tiny dark seeds
      ctx.fillStyle = '#2d1c1e';
      [[-4, -8], [4, -8], [0, -14]].forEach(function (sd) {
        ctx.beginPath();
        ctx.arc(sd[0], sd[1], 1.3, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    });
    ctx.restore();

    // ---- DISH 4 (Far Right): Glossy Red Candied Hawthorn Skewers (糖葫芦) ----
    ctx.save();
    ctx.translate(122, -126);
    P.fillStrokeRounded(ctx, -12, -26, 24, 30, 5, '#59a6d8', INK, 1.8);
    [[-4, -0.18], [5, 0.16]].forEach(function (sk) {
      ctx.save();
      ctx.rotate(sk[1]);
      ctx.strokeStyle = '#d9b072';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(sk[0], -20);
      ctx.lineTo(sk[0], -64);
      ctx.stroke();
      [-32, -43, -54].forEach(function (hy) {
        ctx.fillStyle = '#e62e38';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(sk[0], hy, 5.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.beginPath();
        ctx.arc(sk[0] - 1.8, hy - 1.8, 1.6, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    });
    ctx.restore();

    ctx.restore();
  }

  function renderJilinReunion(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art.Characters;
    const L9Chars = window.LydiaGame.Art.Level9Characters;
    const Skel = window.LydiaGame.Skeleton;
    const plot = (state && state.plot) || {};
    const time = t || 0;

    // 1. Radiant HOT SUMMER Sky over Jilin City (NO snow, NO frost!)
    P.drawSkyAndClouds(ctx, 0, 0, C.WIDTH, 220, 'noon', time, { sunXRatio: 0.76, sunYRatio: 0.24, sunRadius: 34 });

    // Distant lush green summer mountains of Jilin City (Beishan & Longtan green hills!)
    ctx.fillStyle = '#73b87a';
    ctx.beginPath();
    ctx.moveTo(0, 196);
    ctx.quadraticCurveTo(220, 108, 460, 174);
    ctx.quadraticCurveTo(720, 118, 980, 168);
    ctx.quadraticCurveTo(1140, 134, C.WIDTH, 184);
    ctx.lineTo(C.WIDTH, 220);
    ctx.lineTo(0, 220);
    ctx.closePath();
    ctx.fill();

    // Closer verdant green riverbank park ridge
    ctx.fillStyle = '#5ca85d';
    ctx.beginPath();
    ctx.moveTo(0, 192);
    ctx.quadraticCurveTo(320, 152, 640, 182);
    ctx.quadraticCurveTo(960, 150, C.WIDTH, 186);
    ctx.lineTo(C.WIDTH, 212);
    ctx.lineTo(0, 212);
    ctx.closePath();
    ctx.fill();

    // 2. Sparkling Blue Songhua River (松花江) in Full Summer Sunshine!
    const riverG = ctx.createLinearGradient(0, 188, 0, 324);
    riverG.addColorStop(0, '#44a8e6');
    riverG.addColorStop(0.55, '#6ec5f4');
    riverG.addColorStop(1, '#3b96d4');
    ctx.fillStyle = riverG;
    ctx.fillRect(0, 188, C.WIDTH, 136);

    // Golden summer sun sparkles dancing on the Songhua River
    ctx.strokeStyle = 'rgba(255, 252, 224, 0.58)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const rx = ((i * 157 + 40) % 1160) + 60 + Math.sin(time * 1.6 + i) * 14;
      const ry = 204 + (i % 4) * 26;
      const rw = 22 + (i % 3) * 12;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + rw, ry);
      ctx.stroke();
    }

    // Charming tiny summer sailboat drifting gently across the Songhua River
    const boatX = 520 + Math.sin(time * 0.22) * 140;
    ctx.save();
    ctx.translate(boatX, 226);
    ctx.fillStyle = '#fff9f0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(18, -4);
    ctx.lineTo(-4, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e65a52';
    ctx.beginPath();
    ctx.moveTo(-16, -2);
    ctx.lineTo(22, -2);
    ctx.lineTo(16, 7);
    ctx.lineTo(-10, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Blooming Pink Summer Lotus Flowers & Emerald Lily Pads along the Songhua Riverbank!
    drawLotusCluster(ctx, 290, 294, 0.96, time);
    drawLotusCluster(ctx, 470, 304, 0.88, time + 1.2);
    drawLotusCluster(ctx, 795, 296, 0.94, time + 2.4);
    drawLotusCluster(ctx, 972, 304, 0.86, time + 0.8);

    // 3. Courtyard Scenic Stone Balustrade overlooking the Songhua River
    P.fillStrokeRounded(ctx, 0, 324, C.WIDTH, 18, 4, '#f5ecdc', INK, 2.2);
    ctx.fillStyle = '#e6dac4';
    ctx.fillRect(0, 342, C.WIDTH, 128);
    // Warm balustrade stone rail openings & wooden courtyard posts
    for (let bx = 90; bx < C.WIDTH; bx += 110) {
      P.fillStrokeRounded(ctx, bx, 342, 16, 118, 4, '#f5ecdc', INK, 1.8);
    }
    P.fillStrokeRounded(ctx, 0, 452, C.WIDTH, 16, 4, '#dfd0b8', INK, 2.0);

    // Lush flowering summer bushes behind the courtyard railing
    P.drawLushBush(ctx, 200, 412, 0.95, 'noon');
    P.drawLushBush(ctx, 640, 416, 0.90, 'noon');
    P.drawLushBush(ctx, 1085, 412, 0.95, 'noon');

    // 4. Sunlit Warm Courtyard Stone Patio Floor
    const patioG = ctx.createLinearGradient(0, 466, 0, C.HEIGHT);
    patioG.addColorStop(0, '#f0dec2');
    patioG.addColorStop(1, '#d8be98');
    ctx.fillStyle = patioG;
    ctx.fillRect(0, 466, C.WIDTH, C.HEIGHT - 466);
    ctx.strokeStyle = 'rgba(138, 104, 68, 0.22)';
    ctx.lineWidth = 1.6;
    for (let y = 506; y < C.HEIGHT; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(C.WIDTH, y);
      ctx.stroke();
    }
    for (let row = 0; row < 5; row++) {
      const py = 466 + row * 44;
      const off = (row % 2) * 72;
      for (let x = off; x < C.WIDTH; x += 144) {
        ctx.beginPath();
        ctx.moveTo(x, py);
        ctx.lineTo(x, py + 44);
        ctx.stroke();
      }
    }

    // 5. Lush Green Weeping Willows framing Left & Right of the Courtyard!
    drawWeepingWillow(ctx, 32, 476, 1, time);
    drawWeepingWillow(ctx, C.WIDTH - 32, 476, -1, time + 1.4);

    // 6. Warm Traditional Wooden Courtyard Pergola Beam + Festive Red Lanterns & Summer Bunting!
    P.fillStrokeRounded(ctx, 0, 0, C.WIDTH, 40, 0, '#9e4c36', INK, 2.4);
    ctx.fillStyle = '#c46348';
    ctx.fillRect(0, 8, C.WIDTH, 10);
    P.drawBunting(ctx, 90, C.WIDTH - 90, 40, 38, ['#e8524a', '#ffd449', '#64c978', '#ff9ec4']);
    drawRedLantern(ctx, 210, 38, 0.92, time, 0.0);
    drawRedLantern(ctx, 430, 38, 0.86, time, 0.9);
    drawRedLantern(ctx, 850, 38, 0.86, time, 1.8);
    drawRedLantern(ctx, 1070, 38, 0.92, time, 2.7);

    // Warm golden summer sunbeams streaming through the willow leaves
    P.drawSunbeam(ctx, 640, 40, 820, 560, 140, '255, 245, 190', 0.14);

    // 7. Lydia's Gift Basket on the Left Courtyard Patio
    drawGiftBasket(ctx, 256, 554, Boolean(plot.giftsShared), time);

    // 8. All 6 Loving Family Adults (Dad, Grandpa, Grandma, Waigong, Waipo, Mom)!
    const cheerPose = plot.feastCelebrating ? 'happy' : null;

    const dad = state.characters && state.characters.dad;
    if (dad && dad.room === 'jilin_reunion' && Chars) {
      const dadSpeech = Skel ? Skel.getSpeakerSpeech(state, 'dad') : null;
      Chars.drawCharacterWithSkinMagic(ctx, state, 'dad', dad.x, C.WALK_Y, time, function () {
        Chars.drawDad(ctx, dad.x, C.WALK_Y, dad.faceDir != null ? dad.faceDir : 1, cheerPose || dad.pose || 'idle', time, {
          state: state,
          speech: dadSpeech
        });
      });
    }

    const grandpa = state.characters && state.characters.grandpa;
    if (grandpa && grandpa.room === 'jilin_reunion' && L9Chars) {
      L9Chars.drawGrandpa(ctx, grandpa.x, C.WALK_Y, grandpa.faceDir != null ? grandpa.faceDir : 1, cheerPose || grandpa.pose || 'wave', time, {
        state: state,
        charId: 'grandpa',
        withSkinMagic: true
      });
    }

    const grandma = state.characters && state.characters.grandma;
    if (grandma && grandma.room === 'jilin_reunion' && L9Chars) {
      L9Chars.drawGrandma(ctx, grandma.x, C.WALK_Y, grandma.faceDir != null ? grandma.faceDir : 1, cheerPose || grandma.pose || 'happy', time, {
        state: state,
        charId: 'grandma',
        withSkinMagic: true
      });
    }

    const waigong = state.characters && state.characters.waigong;
    if (waigong && waigong.room === 'jilin_reunion' && L9Chars) {
      L9Chars.drawMaternalGrandpa(ctx, waigong.x, C.WALK_Y, waigong.faceDir != null ? waigong.faceDir : -1, cheerPose || waigong.pose || 'wave', time, {
        state: state,
        charId: 'waigong',
        withSkinMagic: true
      });
    }

    const waipo = state.characters && state.characters.waipo;
    if (waipo && waipo.room === 'jilin_reunion' && L9Chars) {
      L9Chars.drawMaternalGrandma(ctx, waipo.x, C.WALK_Y, waipo.faceDir != null ? waipo.faceDir : -1, cheerPose || waipo.pose || 'happy', time, {
        state: state,
        charId: 'waipo',
        withSkinMagic: true
      });
    }

    const mom = state.characters && state.characters.mom;
    if (mom && mom.room === 'jilin_reunion' && Chars) {
      const momSpeech = Skel ? Skel.getSpeakerSpeech(state, 'mom') : null;
      Chars.drawCharacterWithSkinMagic(ctx, state, 'mom', mom.x, C.WALK_Y, time, function () {
        Chars.drawMom(ctx, mom.x, C.WALK_Y, mom.faceDir != null ? mom.faceDir : -1, cheerPose || mom.pose || 'idle', time, {
          state: state,
          speech: momSpeech
        });
      });
    }

    // 9. Center Festive Northeast Summer Reunion Feast Table (锅包肉, 饺子, 冰西瓜 🍉, 糖葫芦)!
    drawNortheastSummerFeastTable(ctx, 680, 588, time);
  }

  function render(ctx, state, t) {
    const room = state && state.currentRoom;
    if (room === 'beijing_station') {
      renderBeijingStation(ctx, state, t);
    } else if (room === 'fuxing_cabin') {
      renderFuxingCabin(ctx, state, t);
    } else {
      renderJilinReunion(ctx, state, t);
    }
  }

  function renderForeground(ctx, state, t) {
    const P = window.LydiaGame.Art.Primitives;
    const plot = (state && state.plot) || {};
    const room = state && state.currentRoom;
    const time = t || 0;

    if (!P || typeof P.drawSparkles !== 'function') return;

    // Gentle sparkle hints guiding young kids to the next interactive step (zero reading required!)
    if (room === 'beijing_station') {
      if (!plot.gateScanned) {
        P.drawSparkles(ctx, 358, 452, 42, time);
      } else if (!plot.boardingTrain) {
        P.drawSparkles(ctx, 940, 396, 48, time);
      }
    } else if (room === 'fuxing_cabin') {
      if (!plot.coinChallengeDone) {
        P.drawSparkles(ctx, 598, 342, 36, time);
      } else if (!plot.snacksEaten) {
        P.drawSparkles(ctx, 808, 444, 42, time);
      }
    } else if (room === 'jilin_reunion') {
      if (!plot.reunionGreeted) {
        P.drawSparkles(ctx, 424, 420, 44, time);
        P.drawSparkles(ctx, 940, 420, 44, time);
      } else if (!plot.giftsShared) {
        P.drawSparkles(ctx, 256, 540, 38, time);
      } else if (!plot.feastCelebrating) {
        P.drawSparkles(ctx, 680, 470, 52, time);
      } else {
        // Joyful celebration sparkles drifting across the summer courtyard!
        const cols = ['#ffe378', '#ff9ec4', '#6fe0f2', '#9ef0a2', '#ff7066'];
        for (let i = 0; i < 16; i++) {
          const sx = ((i * 97 + time * 42) % 1200) + 40;
          const sy = ((i * 73 + time * 68) % 520) + 60;
          P.drawFourPointStar(ctx, sx, sy, 5 + (i % 3) * 2.5, cols[i % cols.length]);
        }
      }
    }
  }

  window.LydiaGame.Scenes.Level9Jilin = {
    render: render,
    renderForeground: renderForeground
  };
})();
