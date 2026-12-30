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

  function drawDoorShell(ctx, cfg) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    P.fillStrokeRounded(ctx, cfg.frameX, cfg.frameY, cfg.frameW, cfg.frameH, 12, cfg.frameFill, INK, 2.6);
    P.fillStrokeRounded(ctx, cfg.slabX, cfg.slabY, cfg.slabW, cfg.slabH, cfg.slabR, cfg.color, INK, cfg.slabLw);
    P.fillStrokeRounded(ctx, cfg.winX, cfg.winY, cfg.winW, cfg.winH, cfg.winR, cfg.winFill, INK, cfg.winLw);
    ctx.strokeStyle = cfg.glareColor;
    ctx.lineWidth = cfg.glareW;
    ctx.beginPath();
    ctx.moveTo(cfg.glare[0], cfg.glare[1]);
    ctx.lineTo(cfg.glare[2], cfg.glare[3]);
    ctx.stroke();
    if (cfg.onWindow) cfg.onWindow();
    P.fillStrokeRounded(ctx, cfg.panelX, cfg.panelY, cfg.panelW, cfg.panelH, 6, 'rgba(0, 0, 0, 0.08)', cfg.panelStroke, 1.8);
    ctx.fillStyle = '#f2b84b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cfg.knobX, cfg.knobY, cfg.knobR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  function drawBackpack(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const BC = BACKPACK_COLORS;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Top handle
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-16, -42);
      ctx.quadraticCurveTo(0, -64, 16, -42);
    }, BC.handle, 3, INK, 6, 'round');

    // Side pockets
    P.fillStrokeRounded(ctx, -46, 0, 18, 36, 8, BC.pocket, INK, 2.4);
    P.fillStrokeRounded(ctx, 28, 0, 18, 36, 8, BC.pocket, INK, 2.4);

    // Main body with clipped navy base, flap & sheen (stroke before & after clip matches baseline AA)
    P.fillStrokeRounded(ctx, -38, -42, 76, 86, 22, BC.body, INK, 2.8);
    ctx.save();
    P.roundedRect(ctx, -38, -42, 76, 86, 22);
    ctx.clip();
    ctx.fillStyle = BC.navy;
    ctx.fillRect(-40, 22, 80, 28);
    ctx.fillStyle = BC.flap;
    ctx.beginPath();
    ctx.moveTo(-40, -45);
    ctx.lineTo(40, -45);
    ctx.lineTo(40, -10);
    ctx.quadraticCurveTo(0, 6, -40, -10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(-28, -36, 56, 10);
    ctx.restore();
    P.roundedRect(ctx, -38, -42, 76, 86, 22);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Front cream pocket
    P.fillStrokeRounded(ctx, -24, 4, 48, 28, 10, BC.cream, INK, 2.2);

    // Golden star badge
    ctx.save();
    ctx.translate(0, 18);
    ctx.fillStyle = BC.gold;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? 10 : 4.6;
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Brass clasps
    P.fillStrokeRounded(ctx, -21, -18, 9, 14, 4, BC.gold, INK, 1.8);
    P.fillStrokeRounded(ctx, 12, -18, 9, 14, 4, BC.gold, INK, 1.8);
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
    }, BC.handle, 2.8, INK, 5.6, 'round');

    // Protruding outer cream pocket on -x outer face
    P.fillStrokeRounded(ctx, -34, 4, 20, 30, 8, BC.cream, INK, 2.5);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#d4cbb8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-28, 7);
    ctx.lineTo(-28, 31);
    ctx.stroke();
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
    }, BC.body, INK, 2.8, function () {
      ctx.fillStyle = BC.navy;
      ctx.fillRect(-26, 23, 52, 24);
      ctx.fillRect(13, -44, 14, 90);
      ctx.fillStyle = BC.flap;
      ctx.beginPath();
      ctx.moveTo(-26, -46);
      ctx.lineTo(14, -46);
      ctx.quadraticCurveTo(10, -24, 4, -12);
      ctx.quadraticCurveTo(-10, -4, -26, -9);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(-20, -37, 28, 9);
    });

    // Outer brass flap clasp
    P.fillStrokeRounded(ctx, -26, -18, 9, 14, 4, BC.gold, INK, 1.8);

    // Camera-facing side pocket with elastic top rim & subtle center pleat
    P.fillStrokeRounded(ctx, -13, 2, 22, 32, 7, BC.pocket, INK, 2.2);
    P.fillStrokeRounded(ctx, -13, 2, 22, 6, 3, '#52688a', INK, 1.4);
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-2, 10);
    ctx.lineTo(-2, 31);
    ctx.stroke();

    ctx.restore();
  }

  function drawLunchBox(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(-18, -22);
      ctx.quadraticCurveTo(0, -48, 18, -22);
    }, '#6f9e85', 3.2, INK, 6.5, 'round');

    P.fillStrokeRounded(ctx, -38, -22, 76, 54, 14, '#7ab093', INK, 2.8);
    P.fillStrokeRounded(ctx, -40, -24, 80, 22, 10, '#9dd0b4', INK, 2.6);
    P.fillStrokeRounded(ctx, -38, 2, 76, 10, 0, '#fbf5e8', null);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-38, 2);
    ctx.lineTo(38, 2);
    ctx.moveTo(-38, 12);
    ctx.lineTo(38, 12);
    ctx.stroke();

    P.fillStrokeRounded(ctx, -10, -8, 20, 16, 6, '#fbf5e8', INK, 2.2);

    ctx.save();
    ctx.translate(0, 21);
    ctx.fillStyle = '#e06d53';
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-11, -1, -11, -9, -4.5, -8.5);
    ctx.bezierCurveTo(-1.5, -8.2, 0, -5.5, 0, -4.5);
    ctx.bezierCurveTo(0, -5.5, 1.5, -8.2, 4.5, -8.5);
    ctx.bezierCurveTo(11, -9, 11, -1, 0, 6);
    ctx.fill();
    ctx.restore();

    // Little ribbon note tag
    P.fillStrokeRounded(ctx, 26, -6, 18, 13, 3, '#f7d88b', INK, 1.6);
    ctx.restore();
  }

  function drawSunflowerPainting(ctx, cx, cy, scale) {
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    P.fillStrokeRounded(ctx, -36, -42, 72, 84, 5, '#fffdf5', '#9c6e46', 4.5);
    ctx.fillStyle = '#cfeaf7';
    ctx.fillRect(-31, -37, 62, 74);
    ctx.fillStyle = '#7bb079';
    ctx.fillRect(-31, 16, 62, 21);

    ctx.strokeStyle = '#3f7d47';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 28);
    ctx.lineTo(0, -8);
    ctx.stroke();

    ctx.fillStyle = '#5da160';
    ctx.beginPath();
    ctx.ellipse(-10, 12, 9, 5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(10, 8, 9, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();

    P.drawFlower(ctx, 0, -12, { petals: 10, dist: 16, rx: 6.5, ry: 10, petalColor: '#f2b84b', centerColor: '#784e30', centerR: 11 });
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.arc(-4, -14, 1.8, 0, Math.PI * 2);
    ctx.arc(4, -14, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff3cf';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -11, 4, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.restore();
  }

  function drawBall(ctx, cx, cy, r) {
    const INK = window.LydiaGame.Constants.INK;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#e06d53';
    ctx.fillRect(-r, -r, r, r);
    ctx.fillStyle = '#5d86ad';
    ctx.fillRect(0, 0, r, r);
    ctx.fillStyle = '#f2b84b';
    ctx.fillRect(0, -r, r, r * 0.85);
    ctx.fillStyle = '#7ab093';
    ctx.fillRect(-r, 0, r, r);
    // Gloss arc
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.28, -r * 0.32, r * 0.34, r * 0.18, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fbf5e8';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawPlushBunny(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale || 1, scale || 1);

    P.fillStrokeRounded(ctx, -18, -38, 12, 30, 6, '#f6efe6', INK, 2);
    P.fillStrokeRounded(ctx, 4, -40, 12, 32, 6, '#f6efe6', INK, 2);
    P.fillStrokeRounded(ctx, -15, -32, 6, 18, 3, '#f3b7be', null);
    P.fillStrokeRounded(ctx, 7, -34, 6, 18, 3, '#f3b7be', null);

    ctx.fillStyle = '#f6efe6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(0, -4, 21, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(243, 165, 175, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-11, -1, 4, 2.5, 0, 0, Math.PI * 2);
    ctx.ellipse(11, -1, 4, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-7, -6, 2.4, 0, Math.PI * 2);
    ctx.arc(7, -6, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e78fa0';
    ctx.beginPath();
    ctx.arc(0, -1, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawAlarmClock(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale || 1, scale || 1);

    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-12, 18);
    ctx.lineTo(-17, 25);
    ctx.moveTo(12, 18);
    ctx.lineTo(17, 25);
    ctx.stroke();

    ctx.fillStyle = '#f2b84b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(-15, -18, 9, 0, Math.PI * 2);
    ctx.arc(15, -18, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f6c85f';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 7:30 hands
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-7, 7);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 11);
    ctx.stroke();
    ctx.restore();
  }

  function drawPinkScooter(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale || 1, scale || 1);
    P.drawShadowEllipse(ctx, 0, 14, 58, 10, 0.24);

    // Wheels
    [-40, 40].forEach(function (wx) {
      ctx.fillStyle = '#3c3a44';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(wx, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffbfd1';
      ctx.beginPath();
      ctx.arc(wx, 0, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    // Deck
    P.fillStrokeRounded(ctx, -46, -8, 92, 11, 5, '#f280a1', INK, 2);
    // Rear brake fender
    P.fillStrokeRounded(ctx, -50, -14, 18, 8, 4, '#e05d86', INK, 1.6);

    // Stem
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(36, -6);
      ctx.lineTo(18, -110);
    }, '#ff9bb8', 6, INK, 10, 'round');

    // Handlebar grips + tiny star emblem
    P.fillStrokeRounded(ctx, 3, -116, 32, 10, 5, '#f2b84b', INK, 1.8);
    P.drawFourPointStar(ctx, 25, -72, 6, '#ffe588');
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
    const dw = w - innerPad * 2;
    const dh = h - innerPad;
    const open = Math.max(0, Math.min(1, doorOpen || 0));
    if (open <= 0.01) {
      drawDoorShell(ctx, {
        frameX: x, frameY: y, frameW: w, frameH: h, frameFill: '#fff7ec',
        slabX: x + innerPad, slabY: y + innerPad, slabW: dw, slabH: dh, slabR: 7, color: color, slabLw: 2.2,
        winX: x + innerPad + 14, winY: y + innerPad + 22, winW: dw - 28, winH: 78, winR: 6, winFill: '#e0f0f6', winLw: 1.9,
        glareColor: 'rgba(255, 255, 255, 0.65)', glareW: 3.5,
        glare: [x + innerPad + 26, y + innerPad + 36, x + innerPad + 44, y + innerPad + 82],
        panelX: x + innerPad + 14, panelY: y + innerPad + 122, panelW: dw - 28, panelH: dh - 144,
        panelStroke: 'rgba(0, 0, 0, 0.22)',
        knobX: knobSide === 'left' ? x + innerPad + 18 : x + w - innerPad - 18,
        knobY: y + innerPad + 142, knobR: 7.5
      });
      return;
    }

    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const sx = x + innerPad;
    const sy = y + innerPad;

    // Outer doorframe
    P.fillStrokeRounded(ctx, x, y, w, h, 12, '#fff7ec', INK, 2.6);

    // Sunlit D-corridor interior doorway opening
    ctx.save();
    P.roundedRect(ctx, sx, sy, dw, dh, 4);
    ctx.clip();
    // Warm sunlit hallway upper wall
    ctx.fillStyle = '#ede2cc';
    ctx.fillRect(sx, sy, dw, dh);
    // Cool corridor wainscoting & subtle dado rail
    ctx.fillStyle = '#d4dfe4';
    ctx.fillRect(sx, sy + dh * 0.56, dw, dh * 0.44);
    ctx.fillStyle = '#b9c8cf';
    ctx.fillRect(sx, sy + dh * 0.56, dw, 4);
    // Warm floor threshold
    ctx.fillStyle = '#d8c2a0';
    ctx.fillRect(sx, sy + dh - 36, dw, 36);
    // Soft interior depth shadow along top & hinge edge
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

    // Subtle warm hallway light spill onto classroom floor below threshold
    ctx.fillStyle = 'rgba(255, 245, 214, ' + (0.22 * open).toFixed(3) + ')';
    ctx.beginPath();
    ctx.moveTo(sx, sy + dh);
    ctx.lineTo(sx + dw, sy + dh);
    ctx.lineTo(sx + dw + 46 * open, sy + dh + 58);
    ctx.lineTo(sx - 12 * open, sy + dh + 58);
    ctx.closePath();
    ctx.fill();

    // Hinged swinging door slab pivoted at hinge edge
    const hingeLeft = knobSide !== 'left';
    const hingeX = hingeLeft ? sx : sx + dw;
    ctx.save();
    ctx.translate(hingeX, sy);
    ctx.scale(1 - open * 0.72, 1);
    ctx.translate(-hingeX, -sy);

    P.fillStrokeRounded(ctx, sx, sy, dw, dh, 7, color, INK, 2.2);
    P.fillStrokeRounded(ctx, sx + 14, sy + 22, dw - 28, 78, 6, '#e0f0f6', INK, 1.9);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(sx + 26, sy + 36);
    ctx.lineTo(sx + 44, sy + 82);
    ctx.stroke();
    P.fillStrokeRounded(ctx, sx + 14, sy + 122, dw - 28, dh - 144, 6, 'rgba(0, 0, 0, 0.08)', 'rgba(0, 0, 0, 0.22)', 1.8);
    ctx.fillStyle = '#f2b84b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hingeLeft ? sx + dw - 18 : sx + 18, sy + 142, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Shaded 3D wooden edge strip along the free (knob-side) edge
    const edgeW = 7;
    ctx.fillStyle = 'rgba(42, 28, 22, 0.35)';
    if (hingeLeft) {
      ctx.fillRect(sx + dw - edgeW, sy + 2, edgeW, dh - 4);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(sx + dw - edgeW, sy + 2, edgeW, dh - 4);
    } else {
      ctx.fillRect(sx, sy + 2, edgeW, dh - 4);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(sx, sy + 2, edgeW, dh - 4);
    }
    ctx.restore();
  }

  function drawDoorWindowIcon(ctx, cx, cy, iconType) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    if (iconType === 'books') {
      P.fillStrokeRounded(ctx, -26, -16, 14, 34, 2, '#e06d53', INK, 1.5);
      P.fillStrokeRounded(ctx, -10, -20, 14, 38, 2, '#f2b84b', INK, 1.5);
      P.fillStrokeRounded(ctx, 6, -14, 14, 32, 2, '#5d86ad', INK, 1.5);
    } else if (iconType === 'music') {
      ctx.fillStyle = '#5a4e7c';
      ctx.strokeStyle = '#5a4e7c';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(-10, 12, 7, 0, Math.PI * 2);
      ctx.arc(14, 8, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-4, 12);
      ctx.lineTo(-4, -18);
      ctx.lineTo(20, -22);
      ctx.lineTo(20, 8);
      ctx.stroke();
    } else if (iconType === 'science') {
      ctx.strokeStyle = '#476657';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(-4, -4, 13, 0, Math.PI * 2);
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
      P.drawFlower(ctx, 0, 0, { petals: 8, dist: 12, rx: 5, ry: 8, petalColor: '#f2b84b', centerColor: '#784e30', centerR: 8 });
    }
    ctx.restore();
  }

  function drawSchoolDoor(ctx, x, y, w, h, code, subtitle, color, highlight, iconType) {
    const C = window.LydiaGame.Constants;
    const P = window.LydiaGame.Art.Primitives;
    drawDoorShell(ctx, {
      frameX: x - 8, frameY: y - 8, frameW: w + 16, frameH: h + 10, frameFill: '#fff9f0',
      slabX: x, slabY: y, slabW: w, slabH: h, slabR: 8, color: color, slabLw: 2.4,
      winX: x + 22, winY: y + 32, winW: w - 44, winH: 86, winR: 8, winFill: '#dceef6', winLw: 2,
      glareColor: 'rgba(255, 255, 255, 0.55)', glareW: 4,
      glare: [x + 34, y + 44, x + 54, y + 104],
      onWindow: iconType ? function () { drawDoorWindowIcon(ctx, x + w / 2, y + 75, iconType); } : null,
      panelX: x + 22, panelY: y + 186, panelW: w - 44, panelH: 82,
      panelStroke: 'rgba(0, 0, 0, 0.2)',
      knobX: x + 26, knobY: y + 178, knobR: 8
    });

    P.drawLabelBox(ctx, x + w / 2 - 58, y - 52, 116, 36, code, {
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
    // Anchored so tower spans ~x..x+82 and chute lands ~x+164 (matching {195,255,165,295})
    ctx.save();
    P.drawShadowEllipse(ctx, x + 82, y + 292, 92, 12, 0.2);

    // Soft teal landing mat at bottom of chute
    P.fillStrokeRounded(ctx, x + 114, y + 280, 62, 14, 6, '#7ab093', INK, 1.8);

    // Support posts
    P.fillStrokeRounded(ctx, x + 6, y + 54, 12, 232, 4, '#a66b47', INK, 2.1);
    P.fillStrokeRounded(ctx, x + 66, y + 54, 12, 232, 4, '#a66b47', INK, 2.1);

    // Platform deck + safety rail
    P.fillStrokeRounded(ctx, x + 2, y + 92, 82, 14, 5, '#e06d53', INK, 2.2);
    P.fillStrokeRounded(ctx, x + 6, y + 60, 74, 32, 4, 'rgba(255, 250, 240, 0.35)', '#e06d53', 2.4);

    // Cute pitched canopy roof on top!
    ctx.fillStyle = '#e06d53';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 54);
    ctx.lineTo(x + 42, y + 12);
    ctx.lineTo(x + 90, y + 54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Striped trim under canopy
    P.fillStrokeRounded(ctx, x - 4, y + 48, 92, 10, 4, '#f2b84b', INK, 1.8);

    // Ladder rungs between posts
    for (let r = 0; r < 5; r++) {
      P.fillStrokeRounded(ctx, x + 16, y + 124 + r * 32, 52, 9, 4, '#fbf5e8', INK, 1.8);
    }

    // Smooth curved slide chute with side rails
    ctx.fillStyle = '#f6c85f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x + 74, y + 98);
    ctx.quadraticCurveTo(x + 114, y + 184, x + 168, y + 278);
    ctx.lineTo(x + 136, y + 286);
    ctx.quadraticCurveTo(x + 90, y + 194, x + 56, y + 106);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner slide shine track
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 70, y + 112);
    ctx.quadraticCurveTo(x + 106, y + 190, x + 150, y + 272);
    ctx.stroke();
    ctx.restore();
  }

  function drawPlaygroundSwing(ctx, pivotX, pivotY, swingAng) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    P.drawShadowEllipse(ctx, pivotX, 540, 74, 10, 0.18);

    // Timber A-frame legs + top crossbeam
    P.strokeOutlinedPath(ctx, function () {
      ctx.beginPath();
      ctx.moveTo(pivotX - 68, 535);
      ctx.lineTo(pivotX - 40, pivotY - 2);
      ctx.lineTo(pivotX + 40, pivotY - 2);
      ctx.lineTo(pivotX + 70, 535);
    }, '#a8744c', 9, INK, 14, 'round', 'round');

    // Brackets on top bar
    P.fillStrokeRounded(ctx, pivotX - 48, pivotY - 9, 16, 14, 4, '#5d86ad', INK, 1.8);
    P.fillStrokeRounded(ctx, pivotX + 32, pivotY - 9, 16, 14, 4, '#5d86ad', INK, 1.8);

    // Swinging ropes & seat
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(swingAng);
    ctx.strokeStyle = '#5c4b42';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(-18, 210);
    ctx.moveTo(18, 0);
    ctx.lineTo(18, 210);
    ctx.stroke();
    P.fillStrokeRounded(ctx, -28, 206, 56, 12, 5, '#e06d53', INK, 2);
    ctx.restore();
    ctx.restore();
  }

  function drawSandbox(ctx, x, y, w) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    P.drawShadowEllipse(ctx, x + w / 2, y + 72, w / 2 + 8, 10, 0.2);

    // Wooden box + corner posts
    P.fillStrokeRounded(ctx, x, y, w, 70, 10, '#b6835a', INK, 2.4);
    P.fillStrokeRounded(ctx, x + 10, y + 8, w - 20, 50, 7, '#f6dfb2', null);
    // Sand ripples
    ctx.strokeStyle = '#e0c08a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 20, y + 42);
    ctx.quadraticCurveTo(x + 42, y + 36, x + 64, y + 42);
    ctx.moveTo(x + 76, y + 46);
    ctx.quadraticCurveTo(x + 98, y + 40, x + 118, y + 46);
    ctx.stroke();

    // Sandcastle + flag
    const cx = x + w * 0.48;
    P.fillStrokeRounded(ctx, cx - 22, y - 22, 44, 36, 4, '#e6c182', INK, 2);
    P.fillStrokeRounded(ctx, cx - 28, y - 32, 16, 14, 2, '#e6c182', INK, 1.8);
    P.fillStrokeRounded(ctx, cx + 12, y - 32, 16, 14, 2, '#e6c182', INK, 1.8);
    // Castle gate arch
    ctx.fillStyle = '#b98f55';
    P.archPath(ctx, cx - 7, y - 4, 14, 18, 7);
    ctx.fill();
    // Tiny pennant flag
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, y - 22);
    ctx.lineTo(cx, y - 46);
    ctx.stroke();
    ctx.fillStyle = '#e06d53';
    ctx.beginPath();
    ctx.moveTo(cx, y - 46);
    ctx.lineTo(cx + 15, y - 40);
    ctx.lineTo(cx, y - 34);
    ctx.closePath();
    ctx.fill();

    // Cute bucket & little shovel
    P.fillStrokeRounded(ctx, x + w - 36, y - 10, 20, 24, 4, '#6f9e85', INK, 1.8);
    ctx.strokeStyle = '#e06d53';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x + 26, y + 26);
    ctx.lineTo(x + 36, y + 6);
    ctx.stroke();
    ctx.restore();
  }

  function drawArrowBoard(ctx, cx, topY, dir, bodyLen, tipLen, color, label, textOffset) {
    const C = window.LydiaGame.Constants;
    ctx.fillStyle = color;
    ctx.strokeStyle = C.INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx + dir * bodyLen, topY);
    ctx.lineTo(cx + dir * (bodyLen + tipLen), topY + 20);
    ctx.lineTo(cx + dir * bodyLen, topY + 40);
    ctx.lineTo(cx, topY + 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffaf0';
    ctx.font = '800 16px ' + C.FONT_FAMILY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx + dir * textOffset, topY + 21);
  }

  function drawSignpost(ctx, cx, bottomY) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    P.drawShadowEllipse(ctx, cx, bottomY, 36, 8, 0.22);
    P.fillStrokeRounded(ctx, cx - 9, bottomY - 192, 18, 192, 5, '#9d6f49', INK, 2.2);

    drawArrowBoard(ctx, cx, bottomY - 180, -1, 78, 20, '#5d86ad', '← C 区', 44);
    drawArrowBoard(ctx, cx, bottomY - 130, 1, 80, 20, '#e06d53', 'D 区 →', 45);

    ctx.fillStyle = '#f2b84b';
    ctx.beginPath();
    ctx.arc(cx, bottomY - 160, 3, 0, Math.PI * 2);
    ctx.arc(cx, bottomY - 110, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPottedPlant(ctx, x, y, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(x, y);
    if (scale && scale !== 1) ctx.scale(scale, scale);
    P.fillStrokeRounded(ctx, -18, 0, 36, 36, 6, '#d97a5b', INK, 2.1);
    ctx.fillStyle = '#6f9e85';
    ctx.beginPath();
    ctx.ellipse(-12, -16, 12, 20, -0.4, 0, Math.PI * 2);
    ctx.ellipse(12, -14, 12, 18, 0.45, 0, Math.PI * 2);
    ctx.fill();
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
      P.drawShadowEllipse(ctx, 0, 14, 30, 8, 0.24);
      ctx.rotate(-0.16);
    }

    // Small coral bookmark ribbon peeking out bottom
    ctx.fillStyle = '#e06d53';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(4, 18);
    ctx.lineTo(11, 18);
    ctx.lineTo(11, 31);
    ctx.lineTo(7.5, 27);
    ctx.lineTo(4, 31);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cream page block along right/bottom edge
    P.fillStrokeRounded(ctx, -17, -23, 40, 44, 4, '#fffdf5', INK, 2.0);
    ctx.strokeStyle = 'rgba(130, 114, 96, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-12, 18);
    ctx.lineTo(20, 18);
    ctx.moveTo(19, -20);
    ctx.lineTo(19, 17);
    ctx.stroke();

    // Vibrant sky-blue hardcover
    P.fillStrokeRounded(ctx, -20, -26, 38, 44, 5, '#4f8ec9', INK, 2.2);
    // Top-left cover sheen
    P.fillStrokeRounded(ctx, -11, -24, 27, 40, 4, '#6aa7e0', null);
    // Golden spine on left
    P.fillStrokeRounded(ctx, -20, -26, 10, 44, 4, '#f2b84b', INK, 2.0);
    ctx.fillStyle = '#f8d57e';
    ctx.fillRect(-17.5, -23, 3.2, 38);

    // Cute mini rainbow arc on cover
    const rbx = 3;
    const rby = 5;
    [
      [11, '#e06d53'],
      [8.2, '#f2b84b'],
      [5.4, '#7ab093']
    ].forEach(function (arc) {
      ctx.strokeStyle = arc[1];
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(rbx, rby, arc[0], Math.PI, 0, false);
      ctx.stroke();
    });

    // Golden four-point star above rainbow
    P.drawFourPointStar(ctx, 3, -12, 6.2, '#ffe382');
    // Subtle white title strip
    P.fillStrokeRounded(ctx, -7, 9, 20, 4.5, 2, '#fffdf5', null);

    ctx.restore();
  }

  window.LydiaGame.Art.Props = {
    drawBackpack: drawBackpack,
    drawBackpackSide: drawBackpackSide,
    drawLunchBox: drawLunchBox,
    drawStorybook: drawStorybook,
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
    drawSignpost: drawSignpost,
    drawPottedPlant: drawPottedPlant
  };
})();
