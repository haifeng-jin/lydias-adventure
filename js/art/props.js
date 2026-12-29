(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Art = window.LydiaGame.Art || {};

  function drawBackpack(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Top handle
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-16, -42);
    ctx.quadraticCurveTo(0, -64, 16, -42);
    ctx.stroke();
    ctx.strokeStyle = '#c9543c';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Side pockets
    P.fillStrokeRounded(ctx, -46, 0, 18, 36, 8, '#3f516d', INK, 2.4);
    P.fillStrokeRounded(ctx, 28, 0, 18, 36, 8, '#3f516d', INK, 2.4);

    // Main body
    P.fillStrokeRounded(ctx, -38, -42, 76, 86, 22, '#e06d53', INK, 2.8);

    ctx.save();
    P.roundedRect(ctx, -38, -42, 76, 86, 22);
    ctx.clip();
    ctx.fillStyle = '#384c6b';
    ctx.fillRect(-40, 22, 80, 28);
    // Flap
    ctx.fillStyle = '#d15a40';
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
    // Subtle top sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(-28, -36, 56, 10);
    ctx.restore();

    P.roundedRect(ctx, -38, -42, 76, 86, 22);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Front cream pocket
    P.fillStrokeRounded(ctx, -24, 4, 48, 28, 10, '#fbf5e8', INK, 2.2);

    // Golden star badge
    ctx.save();
    ctx.translate(0, 18);
    ctx.fillStyle = '#f2b84b';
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
    P.fillStrokeRounded(ctx, -21, -18, 9, 14, 4, '#f2b84b', INK, 1.8);
    P.fillStrokeRounded(ctx, 12, -18, 9, 14, 4, '#f2b84b', INK, 1.8);
    ctx.restore();
  }

  function drawBackpackSide(ctx, cx, cy, scale) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Top carry handle loop (resting toward the padded back side +x)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(1, -41);
    ctx.quadraticCurveTo(9, -60, 16, -40);
    ctx.stroke();
    ctx.strokeStyle = '#c9543c';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Protruding outer cream pocket on -x outer face
    P.fillStrokeRounded(ctx, -34, 4, 20, 30, 8, '#fbf5e8', INK, 2.5);
    ctx.strokeStyle = '#d4cbb8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-28, 7);
    ctx.lineTo(-28, 31);
    ctx.stroke();
    P.fillStrokeRounded(ctx, -32, 13, 6, 8, 2.5, '#f2b84b', INK, 1.5);

    // Slimmer side-profile main body (+x flat padded back against Lydia, -x outer curve)
    const traceSideBody = function () {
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
    };

    ctx.fillStyle = '#e06d53';
    traceSideBody();
    ctx.fill();

    // Clipped side-profile details: navy base, padded back strip, coral top flap, top sheen
    ctx.save();
    traceSideBody();
    ctx.clip();
    ctx.fillStyle = '#384c6b';
    ctx.fillRect(-26, 23, 52, 24);
    ctx.fillRect(13, -44, 14, 90);
    // Deeper coral top flap draping over dome down outer -x upper face
    ctx.fillStyle = '#d15a40';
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
    // Subtle dome sheen highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.fillRect(-20, -37, 28, 9);
    ctx.restore();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    traceSideBody();
    ctx.stroke();

    // Outer brass flap clasp
    P.fillStrokeRounded(ctx, -26, -18, 9, 14, 4, '#f2b84b', INK, 1.8);

    // Camera-facing side pocket with elastic top rim & subtle center pleat
    P.fillStrokeRounded(ctx, -13, 2, 22, 32, 7, '#3f516d', INK, 2.2);
    P.fillStrokeRounded(ctx, -13, 2, 22, 6, 3, '#52688a', INK, 1.4);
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

    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-18, -22);
    ctx.quadraticCurveTo(0, -48, 18, -22);
    ctx.stroke();
    ctx.strokeStyle = '#6f9e85';
    ctx.lineWidth = 3.2;
    ctx.stroke();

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

    ctx.fillStyle = '#f2b84b';
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI * 2) / 10;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 16, -12 + Math.sin(a) * 16, 6.5, 10, a + Math.PI / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#784e30';
    ctx.beginPath();
    ctx.arc(0, -12, 11, 0, Math.PI * 2);
    ctx.fill();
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
    ctx.strokeStyle = INK;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(36, -6);
    ctx.lineTo(18, -110);
    ctx.stroke();
    ctx.strokeStyle = '#ff9bb8';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Handlebar grips + tiny star emblem
    P.fillStrokeRounded(ctx, 3, -116, 32, 10, 5, '#f2b84b', INK, 1.8);
    P.drawFourPointStar(ctx, 25, -72, 6, '#ffe588');
    ctx.restore();
  }

  function drawCarWheel(ctx, x, y, angle) {
    const INK = window.LydiaGame.Constants.INK;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = '#312f38';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e8e4dc';
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8b95a0';
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 10, Math.sin(a) * 10, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5c6670';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPassengerLydia(ctx, x, y) {
    const INK = window.LydiaGame.Constants.INK;
    ctx.save();
    ctx.translate(x, y);
    // Flowing dark back hair (behind shoulders & head, soft half-up crown — NO twin buns)
    ctx.fillStyle = '#281f24';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 4, 21, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-2, -21, 16, 7.5, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Pastel lavender-pink crewneck sweatshirt shoulders
    ctx.fillStyle = '#edd8ee';
    ctx.beginPath();
    ctx.ellipse(0, 26, 22, 14, 0, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    // Ribbed collar & inner rim
    ctx.fillStyle = '#e0c2e5';
    ctx.beginPath();
    ctx.ellipse(0, 14, 9.5, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#faf3fa';
    ctx.beginPath();
    ctx.ellipse(0, 13.6, 6.4, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Tiny hint of fuzzy lavender bunny ears + sky-blue bow peeking near chest
    ctx.fillStyle = '#b798c4';
    ctx.beginPath();
    ctx.ellipse(-2.5, 22.5, 2.2, 4.2, -0.2, 0, Math.PI * 2);
    ctx.ellipse(3.0, 23.0, 2.1, 4.0, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7ab8df';
    ctx.beginPath();
    ctx.ellipse(2.6, 22.4, 2.6, 1.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Face
    ctx.fillStyle = '#ffe2cb';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -3.5, 17.8, 16.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Unified top hair cap + silky straight blunt dark bangs (zero gap!)
    ctx.fillStyle = '#281f24';
    ctx.beginPath();
    ctx.arc(0, -10.2, 20.6, Math.PI - 0.12, 0.12, false);
    ctx.quadraticCurveTo(13, -7.8, 7, -8.2);
    ctx.quadraticCurveTo(6.2, -10.4, 5.4, -8.2);
    ctx.quadraticCurveTo(0, -7.9, -4.2, -8.2);
    ctx.quadraticCurveTo(-5.0, -10.4, -5.8, -8.2);
    ctx.quadraticCurveTo(-13, -7.8, -20.5, -7.8);
    ctx.closePath();
    ctx.fill();
    // Glossy highlight arc across bangs
    ctx.strokeStyle = '#554652';
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-9, -15.2);
    ctx.quadraticCurveTo(0, -17.0, 9.5, -15.0);
    ctx.stroke();
    // Delicate eyebrows
    ctx.strokeStyle = '#3b2b2f';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-8.8, -6.5);
    ctx.quadraticCurveTo(-5.8, -7.6, -3.2, -6.6);
    ctx.moveTo(3.2, -6.6);
    ctx.quadraticCurveTo(5.8, -7.6, 8.8, -6.5);
    ctx.stroke();
    // Subtle low-contrast peach cheek blush
    ctx.fillStyle = 'rgba(236, 172, 154, 0.27)';
    ctx.beginPath();
    ctx.ellipse(-8.6, 1.5, 2.8, 1.7, 0, 0, Math.PI * 2);
    ctx.ellipse(8.6, 1.5, 2.8, 1.7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Warm almond-soft dark eyes with catchlights
    ctx.fillStyle = '#241b20';
    ctx.beginPath();
    ctx.ellipse(-5.6, -2.5, 2.5, 1.9, -0.05, 0, Math.PI * 2);
    ctx.ellipse(5.6, -2.5, 2.5, 1.9, 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-4.9, -3.1, 0.85, 0, Math.PI * 2);
    ctx.arc(6.3, -3.1, 0.85, 0, Math.PI * 2);
    ctx.fill();
    // Tiny nose hint
    ctx.strokeStyle = '#d39a82';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, 0.2, 1.3, 0.25, Math.PI - 0.35);
    ctx.stroke();
    // Smaller, gentler smile
    ctx.strokeStyle = '#b86b64';
    ctx.lineWidth = 1.55;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3.2, 3.6);
    ctx.quadraticCurveTo(0, 5.2, 3.2, 3.6);
    ctx.stroke();
    ctx.restore();
  }

  function drawDriverMom(ctx, x, y, t, momSpeech, state) {
    const INK = window.LydiaGame.Constants.INK;
    const Rig2D = window.LydiaGame.Art.Rig2D;
    const Skel = window.LydiaGame.Skeleton;
    const speech = momSpeech || { talking: false, mouthOpen: 0, energy: 0, phase: 0 };
    const breath = Skel ? Skel.getBreathing(t || 0, 1.1) : { chestRise: 0, headBob: 0, headTilt: 0 };
    const talk = Skel ? Skel.getTalkingMotion(speech, t || 0, 1.5) : { headNod: 0 };
    const headAngle = Skel
      ? Skel.resolvePose(
          state,
          'driver_mom',
          speech.talking ? 'talk' : 'idle',
          { headAngle: breath.headTilt * 0.7 + talk.headNod * 0.7 },
          { t: t || 0, duration: speech.talking ? 0.34 : 0.4 }
        ).headAngle
      : breath.headTilt * 0.7 + talk.headNod * 0.7;
    ctx.save();
    ctx.translate(x, y);
    // Steering wheel & dash in front of Mom
    ctx.strokeStyle = '#312f38';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(38, 16, 6, 17, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(42, 18);
    ctx.lineTo(54, 24);
    ctx.stroke();

    ctx.translate(0, breath.chestRise * 0.55);

    // Crisp white zipped hoodie shoulders + very pale lavender crossbody strap
    ctx.fillStyle = '#f8f6f2';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-2, 28, 25, 16, 0, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-6, 13);
    ctx.lineTo(7, 13);
    ctx.lineTo(2, 27);
    ctx.closePath();
    ctx.fill();
    // Silver zipper peek
    ctx.strokeStyle = '#c8ccca';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(2, 23);
    ctx.lineTo(2, 31);
    ctx.stroke();
    // Very pale lavender crossbody strap across shoulder
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(9, 15);
    ctx.lineTo(-14, 29);
    ctx.stroke();
    ctx.strokeStyle = '#efe6f4';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(9, 15);
    ctx.lineTo(-14, 29);
    ctx.stroke();

    // Head group with subtle breathing & talking nod
    ctx.save();
    ctx.translate(0, 10 + breath.headBob * 0.5);
    ctx.rotate(headAngle);
    ctx.translate(0, -10);

    // Warm wavy chestnut-brown flowing hair behind neck/head
    ctx.fillStyle = '#5a3a2c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(-10, -1, 17, 26, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-2, -13, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Neck + Face (warm 3/4 view looking right)
    ctx.fillStyle = '#fde0c8';
    ctx.fillRect(-5, 6, 10, 10);
    ctx.beginPath();
    ctx.ellipse(4, -7, 17.2, 18.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Parted wavy chestnut top hair sweeping outward (zero gap!)
    ctx.fillStyle = '#684433';
    ctx.beginPath();
    ctx.arc(-2, -13, 20.6, Math.PI - 0.14, 0.08, false);
    ctx.quadraticCurveTo(14, -18, 4, -20);
    ctx.quadraticCurveTo(-8, -17, -14, 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#895e47';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-12, -20);
    ctx.quadraticCurveTo(-4, -26, 6, -24);
    ctx.stroke();

    // Delicate eyebrow, soft peach blush, smiling eye, olive-taupe glasses & lip-synced mouth
    ctx.strokeStyle = '#5a3f32';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(6.5, -14.5);
    ctx.quadraticCurveTo(10.5, -16, 14.5, -14.5);
    ctx.stroke();
    ctx.fillStyle = 'rgba(235, 168, 150, 0.28)';
    ctx.beginPath();
    ctx.ellipse(10.5, -1.0, 3.6, 2.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a201f';
    ctx.beginPath();
    ctx.arc(10.5, -8.8, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Olive-taupe rounded-square glasses frame
    const P = window.LydiaGame.Art.Primitives;
    ctx.strokeStyle = '#878362';
    ctx.lineWidth = 1.8;
    P.roundedRect(ctx, 4.2, -13.6, 12.2, 10.6, 4.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(4.2, -9.2);
    ctx.lineTo(-4.0, -8.5);
    ctx.stroke();
    if (Rig2D) {
      Rig2D.drawExpressiveMouth(ctx, 11, -1.5, 'smile', speech.mouthOpen, '#b86258');
    } else {
      ctx.strokeStyle = '#b86258';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(11, -1.5, 4.6, 0.2, Math.PI - 0.3);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  function drawFamilyCar(ctx, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const baseX = opts.x;
    const baseY = opts.y;
    const scale = opts.scale || 1;
    const offsetX = opts.offsetX || 0;
    const doorOpen = opts.doorOpen || 0;
    const headlightsOn = Boolean(opts.headlightsOn);
    const showMom = Boolean(opts.showMom);
    const lydiaInCar = Boolean(opts.lydiaInCar);
    const t = opts.t || 0;
    const bouncing = Boolean(opts.bouncing);

    const x = baseX + offsetX;
    const bounce = bouncing ? Math.sin(t * 26) * 1.8 : 0;
    const wheelAngle = offsetX * 0.042;

    ctx.save();
    P.drawShadowEllipse(ctx, x + 215 * scale, baseY + 46 * scale, 224 * scale, 18 * scale, 0.25);

    if (headlightsOn) {
      const grad = ctx.createLinearGradient(x + 426 * scale, baseY - 20 * scale, x + 660 * scale, baseY + 34 * scale);
      grad.addColorStop(0, 'rgba(255, 244, 175, 0.6)');
      grad.addColorStop(1, 'rgba(255, 244, 175, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x + 426 * scale, baseY - 34 * scale);
      ctx.lineTo(x + 660 * scale, baseY - 62 * scale);
      ctx.lineTo(x + 660 * scale, baseY + 60 * scale);
      ctx.lineTo(x + 426 * scale, baseY + 2 * scale);
      ctx.closePath();
      ctx.fill();
    }

    ctx.translate(x, baseY + bounce);
    ctx.scale(scale, scale);

    // Body silhouette
    ctx.fillStyle = '#4e798d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(22, -48);
    ctx.lineTo(68, -142);
    ctx.quadraticCurveTo(84, -172, 128, -172);
    ctx.lineTo(258, -172);
    ctx.quadraticCurveTo(298, -172, 326, -134);
    ctx.lineTo(368, -76);
    ctx.lineTo(418, -68);
    ctx.quadraticCurveTo(442, -62, 444, -36);
    ctx.lineTo(444, 6);
    ctx.quadraticCurveTo(442, 24, 418, 24);
    ctx.lineTo(28, 24);
    ctx.quadraticCurveTo(6, 22, 6, -4);
    ctx.lineTo(6, -34);
    ctx.quadraticCurveTo(6, -46, 22, -48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Upper soft gloss highlight along hood/roof
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(110, -162);
    ctx.lineTo(264, -162);
    ctx.moveTo(364, -66);
    ctx.lineTo(418, -58);
    ctx.stroke();

    // Accent stripe & bumper
    ctx.fillStyle = '#6c9cb0';
    ctx.fillRect(14, -22, 422, 24);
    P.fillStrokeRounded(ctx, 2, 2, 32, 14, 6, '#394c59', INK, 1.8);
    P.fillStrokeRounded(ctx, 414, 2, 34, 14, 6, '#394c59', INK, 1.8);

    // Rear window
    P.fillStrokeRounded(ctx, 84, -152, 114, 72, 14, '#c7e8f5', INK, 2.4);
    // Front window
    ctx.fillStyle = '#c7e8f5';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(212, -152);
    ctx.lineTo(276, -152);
    ctx.quadraticCurveTo(296, -152, 314, -126);
    ctx.lineTo(342, -80);
    ctx.lineTo(212, -80);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Passengers clipped cleanly inside windows
    if (lydiaInCar) {
      ctx.save();
      P.roundedRect(ctx, 84, -152, 114, 72, 14);
      ctx.clip();
      drawPassengerLydia(ctx, 142, -104);
      ctx.restore();
    }
    if (showMom) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(212, -152);
      ctx.lineTo(276, -152);
      ctx.quadraticCurveTo(296, -152, 314, -126);
      ctx.lineTo(342, -80);
      ctx.lineTo(212, -80);
      ctx.closePath();
      ctx.clip();
      drawDriverMom(ctx, 260, -104, t, opts.momSpeech, opts.state);
      ctx.restore();
    }

    // Window glare
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(100, -138);
    ctx.lineTo(120, -100);
    ctx.moveTo(226, -138);
    ctx.lineTo(246, -100);
    ctx.stroke();

    // Roof rack & side mirror
    P.fillStrokeRounded(ctx, 108, -182, 152, 10, 5, '#fbf5e8', INK, 2);
    P.fillStrokeRounded(ctx, 326, -86, 18, 12, 5, '#4e798d', INK, 2);

    // Door seam / swing-open animation
    if (doorOpen > 0.02) {
      P.fillStrokeRounded(ctx, 90, -76, 112, 92, 8, '#283642', INK, 2.2);
      ctx.save();
      ctx.translate(92, -30);
      ctx.scale(1 - doorOpen * 0.62, 1);
      P.fillStrokeRounded(ctx, 0, -44, 108, 90, 10, '#5a889d', INK, 2.6);
      P.fillStrokeRounded(ctx, 16, -24, 24, 8, 4, '#fbf5e8', INK, 1.8);
      ctx.restore();
    } else {
      ctx.strokeStyle = 'rgba(38, 28, 34, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(205, -76);
      ctx.lineTo(205, 16);
      ctx.stroke();
      P.fillStrokeRounded(ctx, 160, -56, 26, 8, 4, '#fbf5e8', INK, 1.8);
      P.fillStrokeRounded(ctx, 272, -56, 26, 8, 4, '#fbf5e8', INK, 1.8);
    }

    // Headlight & taillight
    P.fillStrokeRounded(ctx, 418, -36, 26, 20, 8, headlightsOn ? '#fff29c' : '#e8eef2', INK, 2);
    P.fillStrokeRounded(ctx, 4, -36, 16, 22, 6, '#e06d53', INK, 2);

    drawCarWheel(ctx, 98, 22, wheelAngle);
    drawCarWheel(ctx, 348, 22, wheelAngle);
    ctx.restore();
  }

  function drawInteriorDoor(ctx, x, y, w, h, color, knobSide) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const innerPad = 12;
    const dw = w - innerPad * 2;
    const dh = h - innerPad;

    P.fillStrokeRounded(ctx, x, y, w, h, 12, '#fff7ec', INK, 2.6);
    P.fillStrokeRounded(ctx, x + innerPad, y + innerPad, dw, dh, 7, color, INK, 2.2);

    // Upper window pane
    P.fillStrokeRounded(ctx, x + innerPad + 14, y + innerPad + 22, dw - 28, 78, 6, '#e0f0f6', INK, 1.9);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x + innerPad + 26, y + innerPad + 36);
    ctx.lineTo(x + innerPad + 44, y + innerPad + 82);
    ctx.stroke();

    // Lower recessed panel
    P.fillStrokeRounded(ctx, x + innerPad + 14, y + innerPad + 122, dw - 28, dh - 144, 6, 'rgba(0, 0, 0, 0.08)', 'rgba(0, 0, 0, 0.22)', 1.8);

    // Brass doorknob
    const kx = knobSide === 'left' ? x + innerPad + 18 : x + w - innerPad - 18;
    ctx.fillStyle = '#f2b84b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(kx, y + innerPad + 142, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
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
      ctx.fillStyle = '#f2b84b';
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI * 2) / 8;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 12, Math.sin(a) * 12, 5, 8, a + Math.PI / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#784e30';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSchoolDoor(ctx, x, y, w, h, code, subtitle, color, highlight, iconType) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;

    P.fillStrokeRounded(ctx, x - 8, y - 8, w + 16, h + 10, 12, '#fff9f0', INK, 2.6);
    P.fillStrokeRounded(ctx, x, y, w, h, 8, color, INK, 2.4);

    // Glass window + soft reflection + themed room icon
    P.fillStrokeRounded(ctx, x + 22, y + 32, w - 44, 86, 8, '#dceef6', INK, 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 34, y + 44);
    ctx.lineTo(x + 54, y + 104);
    ctx.stroke();
    if (iconType) {
      drawDoorWindowIcon(ctx, x + w / 2, y + 75, iconType);
    }

    // Lower decorative molding panel
    P.fillStrokeRounded(ctx, x + 22, y + 186, w - 44, 82, 6, 'rgba(0, 0, 0, 0.08)', 'rgba(0, 0, 0, 0.2)', 1.8);

    // Brass handle
    ctx.fillStyle = '#f2b84b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 26, y + 178, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Room plaque above door
    P.fillStrokeRounded(ctx, x + w / 2 - 58, y - 52, 116, 36, 10, highlight ? '#f2b84b' : '#fbf5e8', INK, 2.2);
    ctx.fillStyle = INK;
    ctx.font = '800 17px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(code, x + w / 2, y - 34);

    // Subtitle plaque on door (FIXED: explicit dark INK fillStyle for crisp legibility!)
    P.fillStrokeRounded(ctx, x + w / 2 - 52, y + 134, 104, 30, 8, '#fffaf0', INK, 1.8);
    ctx.fillStyle = INK;
    ctx.font = '700 13.5px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(subtitle, x + w / 2, y + 150);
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
    ctx.strokeStyle = INK;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pivotX - 68, 535);
    ctx.lineTo(pivotX - 40, pivotY - 2);
    ctx.lineTo(pivotX + 40, pivotY - 2);
    ctx.lineTo(pivotX + 70, 535);
    ctx.stroke();

    ctx.strokeStyle = '#a8744c';
    ctx.lineWidth = 9;
    ctx.stroke();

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

  function drawSignpost(ctx, cx, bottomY) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    P.drawShadowEllipse(ctx, cx, bottomY, 36, 8, 0.22);
    P.fillStrokeRounded(ctx, cx - 9, bottomY - 192, 18, 192, 5, '#9d6f49', INK, 2.2);

    // Left arrow board: C区
    ctx.fillStyle = '#5d86ad';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, bottomY - 180);
    ctx.lineTo(cx - 78, bottomY - 180);
    ctx.lineTo(cx - 98, bottomY - 160);
    ctx.lineTo(cx - 78, bottomY - 140);
    ctx.lineTo(cx, bottomY - 140);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffaf0';
    ctx.font = '800 16px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('← C 区', cx - 44, bottomY - 159);

    // Right arrow board: D区
    ctx.fillStyle = '#e06d53';
    ctx.beginPath();
    ctx.moveTo(cx, bottomY - 130);
    ctx.lineTo(cx + 80, bottomY - 130);
    ctx.lineTo(cx + 100, bottomY - 110);
    ctx.lineTo(cx + 80, bottomY - 90);
    ctx.lineTo(cx, bottomY - 90);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffaf0';
    ctx.fillText('D 区 →', cx + 45, bottomY - 109);

    // Decorative wood nails
    ctx.fillStyle = '#f2b84b';
    ctx.beginPath();
    ctx.arc(cx, bottomY - 160, 3, 0, Math.PI * 2);
    ctx.arc(cx, bottomY - 110, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  window.LydiaGame.Art.Props = {
    drawBackpack: drawBackpack,
    drawBackpackSide: drawBackpackSide,
    drawLunchBox: drawLunchBox,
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
    drawSignpost: drawSignpost
  };
})();
