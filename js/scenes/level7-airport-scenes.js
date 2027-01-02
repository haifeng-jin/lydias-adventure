(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Scenes = window.LydiaGame.Scenes || {};

  /* -------------------------------------------------------------------------
   * SHARED PROPS: Pink Bunny Plushie & Wide-Body SFO Airliner
   * ----------------------------------------------------------------------- */
  function drawPinkBunnyPlushie(ctx, x, y, scale, t, opts) {
    const INK = window.LydiaGame.Constants.INK;
    const o = opts || {};
    const s = scale != null ? scale : 1;
    const earWiggle = Math.sin((t || 0) * 5.8) * 0.12;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);

    // Floppy soft-pink bunny ears
    ctx.save();
    ctx.translate(-7, -14);
    ctx.rotate(-0.24 + earWiggle);
    ctx.fillStyle = '#f8a8c2';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, -13, 6.4, 15.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd5e4';
    ctx.beginPath();
    ctx.ellipse(0, -13, 3.0, 10.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(7, -14);
    ctx.rotate(0.26 - earWiggle);
    ctx.fillStyle = '#f8a8c2';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, -13, 6.4, 15.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd5e4';
    ctx.beginPath();
    ctx.ellipse(0, -13, 3.0, 10.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (!o.earsOnly) {
      // Plump plush bunny body
      ctx.fillStyle = '#f8a8c2';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(0, 14, 13.5, 13.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe5ee';
      ctx.beginPath();
      ctx.ellipse(0, 15, 7.2, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Little plush paws
      ctx.fillStyle = '#f8a8c2';
      ctx.beginPath();
      ctx.ellipse(-11, 12, 4.5, 6.5, 0.35, 0, Math.PI * 2);
      ctx.ellipse(11, 12, 4.5, 6.5, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Sweet round bunny head
    ctx.fillStyle = '#f8a8c2';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, -3, 14.2, 12.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Twinkling button eyes, pink cheeks & tiny nose
    ctx.fillStyle = '#2d2128';
    ctx.beginPath();
    ctx.arc(-5.0, -4.2, 2.0, 0, Math.PI * 2);
    ctx.arc(5.0, -4.2, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-5.5, -4.8, 0.7, 0, Math.PI * 2);
    ctx.arc(4.5, -4.8, 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 122, 158, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-9.0, -0.8, 3.2, 2.0, 0, 0, Math.PI * 2);
    ctx.ellipse(9.0, -0.8, 3.2, 2.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0648a';
    ctx.beginPath();
    ctx.ellipse(0, -1.2, 2.2, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tiny sky-blue ribbon bow by right ear
    ctx.fillStyle = '#73c6f2';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(9.5, -13.5, 4.2, 2.6, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawAirliner(ctx, x, y, scale, t) {
    const INK = window.LydiaGame.Constants.INK;
    const s = scale != null ? scale : 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);

    // Tarmac ground shadow beneath wide-body jet
    ctx.fillStyle = 'rgba(34, 52, 74, 0.22)';
    ctx.beginPath();
    ctx.ellipse(10, 68, 225, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Far wing behind fuselage
    ctx.fillStyle = '#c8d6e4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(22, -2);
    ctx.lineTo(-42, -34);
    ctx.lineTo(-10, -34);
    ctx.lineTo(66, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Landing gear wheels
    ctx.fillStyle = '#2d3748';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    [[-14, 56], [4, 56], [148, 56]].forEach(function (g) {
      ctx.strokeStyle = '#5a6a7d';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(g[0], 22); ctx.lineTo(g[0], g[1]);
      ctx.stroke();
      ctx.fillStyle = '#262f3d';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(g[0], g[1], 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Iconic tall blue tail stabilizer fin with golden globe-wing emblem
    ctx.fillStyle = '#2567b8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-210, -10);
    ctx.lineTo(-244, -92);
    ctx.quadraticCurveTo(-245, -98, -234, -98);
    ctx.lineTo(-194, -96);
    ctx.lineTo(-142, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden sun-wing accent on tail fin
    ctx.strokeStyle = '#ffd857';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-205, -56, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-222, -52);
    ctx.quadraticCurveTo(-205, -62, -186, -54);
    ctx.stroke();

    // Horizontal tailplane
    ctx.fillStyle = '#dbe6f2';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-216, -2);
    ctx.lineTo(-242, 6);
    ctx.lineTo(-186, 10);
    ctx.lineTo(-168, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sleek wide-body white & sky-blue fuselage
    const fg = ctx.createLinearGradient(0, -34, 0, 32);
    fg.addColorStop(0, '#ffffff');
    fg.addColorStop(0.58, '#f3f8fc');
    fg.addColorStop(0.62, '#2d7ad4');
    fg.addColorStop(1, '#1e5499');
    ctx.fillStyle = fg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-216, -8);
    ctx.bezierCurveTo(-182, -26, -80, -34, 140, -32);
    ctx.bezierCurveTo(192, -31, 224, -14, 232, 4);
    ctx.bezierCurveTo(234, 16, 214, 28, 155, 28);
    ctx.lineTo(-136, 25);
    ctx.bezierCurveTo(-178, 22, -206, 10, -216, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cheerful sky-blue wave ribbon stripe along side
    ctx.fillStyle = '#5cc2f2';
    ctx.beginPath();
    ctx.moveTo(-184, 5);
    ctx.quadraticCurveTo(-10, -5, 212, 8);
    ctx.lineTo(206, 14);
    ctx.quadraticCurveTo(-10, 4, -176, 12);
    ctx.closePath();
    ctx.fill();

    // Cockpit wrap-around windshield
    ctx.fillStyle = '#203a5c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(182, -20);
    ctx.lineTo(208, -12);
    ctx.lineTo(212, -4);
    ctx.lineTo(182, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(186, 232, 255, 0.55)';
    ctx.fillRect(186, -15, 12, 4);

    // Row of illuminated passenger cabin windows
    ctx.fillStyle = '#315685';
    for (let wx = -146; wx <= 154; wx += 14) {
      if (wx > -10 && wx < 22) continue; // over-wing door gap
      ctx.beginPath();
      ctx.roundRect(wx, -15, 7, 10, 3);
      ctx.fill();
    }

    // Near swept wing + glossy blue turbofan jet engine
    ctx.fillStyle = '#e8f0f7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(56, 8);
    ctx.lineTo(-48, 38);
    ctx.lineTo(-76, 36);
    ctx.lineTo(-10, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Turbofan engine cowling under near wing
    const engGrad = ctx.createLinearGradient(0, 18, 0, 48);
    engGrad.addColorStop(0, '#59b6eb');
    engGrad.addColorStop(0.5, '#2b70c2');
    engGrad.addColorStop(1, '#1a4985');
    ctx.fillStyle = engGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-24, 18, 52, 28, 12);
    ctx.fill();
    ctx.stroke();
    // Engine intake ring
    ctx.fillStyle = '#1d2838';
    ctx.beginPath();
    ctx.ellipse(26, 32, 7.5, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Subtle blinking wingtip beacon light!
    const blinkOn = Math.sin((t || 0) * 6.5) > 0.35;
    if (blinkOn) {
      ctx.fillStyle = 'rgba(255, 96, 96, 0.55)';
      ctx.beginPath();
      ctx.arc(-74, 36, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff5252';
      ctx.beginPath();
      ctx.arc(-74, 36, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /* -------------------------------------------------------------------------
   * SHARED SFO TERMINAL BACKDROP ELEMENTS
   * ----------------------------------------------------------------------- */
  function drawTerrazzoFloor(ctx, yStart) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const y0 = yStart || 520;
    const fg = ctx.createLinearGradient(0, y0, 0, C.HEIGHT);
    fg.addColorStop(0, '#efe7d8');
    fg.addColorStop(0.55, '#e2d7c5');
    fg.addColorStop(1, '#cfc2ae');
    ctx.fillStyle = fg;
    ctx.fillRect(0, y0, C.WIDTH, C.HEIGHT - y0);

    // Subtle sunlit sky floor reflection sheen
    const refl = ctx.createLinearGradient(0, y0, 0, y0 + 130);
    refl.addColorStop(0, 'rgba(182, 228, 255, 0.28)');
    refl.addColorStop(1, 'rgba(182, 228, 255, 0)');
    ctx.fillStyle = refl;
    ctx.fillRect(0, y0, C.WIDTH, 130);

    // Clean terrazzo grid brass divider lines
    ctx.strokeStyle = 'rgba(155, 136, 108, 0.26)';
    ctx.lineWidth = 1.6;
    for (let y = y0 + 38; y < C.HEIGHT; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y); ctx.lineTo(C.WIDTH, y);
      ctx.stroke();
    }
    for (let x = 90; x < C.WIDTH; x += 150) {
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.lineTo(x + (x - 640) * 0.14, C.HEIGHT);
      ctx.stroke();
    }

    // Crisp wall-floor trim line
    ctx.fillStyle = '#d4dae2';
    ctx.fillRect(0, y0 - 14, C.WIDTH, 15);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, y0 - 14); ctx.lineTo(C.WIDTH, y0 - 14);
    ctx.moveTo(0, y0 + 1); ctx.lineTo(C.WIDTH, y0 + 1);
    ctx.stroke();
  }

  function drawSfoVaultedCeiling(ctx, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;

    // Bright California summer sky seen through glass skylight roof
    P.drawSkyAndClouds(ctx, 0, 0, C.WIDTH, 240, 'noon', t || 0, {
      sunRadius: 34,
      sunXRatio: 0.84,
      sunYRatio: 0.24,
      cloudSpeed: 6
    });

    // Sweeping iconic SFO warm honey-timber curved skylight arches!
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const x1 = -40 + i * 245;
      const x2 = x1 + 300;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(x1, 165);
      ctx.quadraticCurveTo((x1 + x2) * 0.5, -18, x2, 165);
      ctx.stroke();

      ctx.strokeStyle = '#d7a164';
      ctx.lineWidth = 13.5;
      ctx.stroke();

      ctx.strokeStyle = '#ecc28b';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.restore();

    // Horizontal brushed-steel skylight fascia beam
    const beamGrad = ctx.createLinearGradient(0, 148, 0, 174);
    beamGrad.addColorStop(0, '#eef4f9');
    beamGrad.addColorStop(1, '#c3d0dc');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(0, 148, C.WIDTH, 24);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, 148); ctx.lineTo(C.WIDTH, 148);
    ctx.moveTo(0, 172); ctx.lineTo(C.WIDTH, 172);
    ctx.stroke();
  }

  function drawAirportPortal(ctx, x, y, w, h, label, unlocked, isRight, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const time = t || 0;

    // Archway glass frame
    P.fillStrokeRounded(ctx, x, y, w, h, 18, '#e3eef8', INK, 2.4);
    const innerG = ctx.createLinearGradient(x, y, x + w, y + h);
    innerG.addColorStop(0, unlocked ? '#d9f4ff' : '#dce6ef');
    innerG.addColorStop(1, unlocked ? '#f6fcff' : '#c6d2de');
    P.fillStrokeRounded(ctx, x + 12, y + 14, w - 24, h - 14, 12, innerG, INK, 1.8);

    // Subtle glass reflection diagonal
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.moveTo(x + 26, y + 18);
    ctx.lineTo(x + 56, y + 18);
    ctx.lineTo(x + 28, y + h - 8);
    ctx.lineTo(x + 14, y + h - 8);
    ctx.closePath();
    ctx.fill();

    // Overhead airport directional sign badge
    const signFill = unlocked ? '#1e5b9c' : '#58697c';
    P.drawLabelBox(ctx, x + 6, y - 42, w - 12, 34, label, {
      fill: signFill,
      textColor: '#fffdf8',
      stroke: INK,
      radius: 9,
      font: '700 16px ' + window.LydiaGame.Constants.FONT_FAMILY
    });

    // Status beacon dot (glowing emerald green when unlocked!)
    const lampX = x + w * 0.5;
    const lampY = y + 36;
    if (unlocked) {
      const pulse = 0.6 + 0.4 * Math.sin(time * 5.2);
      ctx.fillStyle = 'rgba(72, 224, 134, ' + (0.35 * pulse).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(lampX, lampY, 17, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = unlocked ? '#44d47c' : '#f2b84b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(lampX, lampY, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Friendly directional arrow chevron inside doorway
    ctx.save();
    ctx.translate(lampX + (isRight ? Math.sin(time * 4.5) * 4 : -Math.sin(time * 4.5) * 4), y + h * 0.52);
    ctx.strokeStyle = unlocked ? '#2475c4' : '#7b8b9c';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (isRight) {
      ctx.moveTo(-10, -14); ctx.lineTo(8, 0); ctx.lineTo(-10, 14);
    } else {
      ctx.moveTo(10, -14); ctx.lineTo(-8, 0); ctx.lineTo(10, 14);
    }
    ctx.stroke();
    ctx.restore();
  }

  /* -------------------------------------------------------------------------
   * ROOM 1: sfo_checkin (旧金山机场出发大厅)
   * ----------------------------------------------------------------------- */
  function renderCheckinRoom(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art.Characters;
    const L7Chars = window.LydiaGame.Art.Level7Characters;
    const Skel = window.LydiaGame.Skeleton;
    const plot = state.plot || {};
    const time = t || 0;

    // 1. SFO curved timber skylight roof & bright California summer sky
    drawSfoVaultedCeiling(ctx, time);

    // 2. Warm cream-white terminal walls with tall sunny glass windows
    ctx.fillStyle = '#f8f5ee';
    ctx.fillRect(0, 172, C.WIDTH, 348);

    // Tall panoramic windows behind the hall (left & center)
    [[45, 194, 330, 260], [835, 194, 210, 240]].forEach(function (w) {
      P.drawClippedWindow(ctx, w[0], w[1], w[2], w[3], 'noon', time, { showTrees: true, showSill: false });
    });

    // Subtle warm sunbeams slanting across the hall
    P.drawSunbeam(ctx, 110, 172, 340, 520, 110, '255, 244, 196', 0.16);
    P.drawSunbeam(ctx, 640, 172, 840, 520, 95, '255, 244, 196', 0.14);

    // 3. Terrazzo floor
    drawTerrazzoFloor(ctx, 520);

    // 4. Overhead LED Departure Board (SFO -> PEK · A20)
    P.fillStrokeRounded(ctx, 426, 118, 348, 108, 14, '#1b2c48', INK, 2.8);
    P.fillStrokeRounded(ctx, 438, 130, 324, 84, 9, '#122038', '#3c5882', 1.6);
    // Glowing golden flight route
    ctx.fillStyle = '#ffe066';
    ctx.font = '800 29px ' + C.FONT_FAMILY;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('SFO ✈ PEK', 454, 162);
    // Bright A20 gate pill
    P.fillStrokeRounded(ctx, 660, 140, 90, 44, 10, '#f4b942', '#fff4c2', 2.0);
    ctx.fillStyle = '#1b2c48';
    ctx.font = '900 24px ' + C.FONT_FAMILY;
    ctx.textAlign = 'center';
    ctx.fillText('A20', 705, 163);
    // Bottom boarding status bar (green dot + ON TIME visual bar)
    ctx.fillStyle = '#4ad67a';
    ctx.beginPath();
    ctx.arc(468, 196, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8fd4ff';
    ctx.font = '700 15px ' + C.FONT_FAMILY;
    ctx.textAlign = 'left';
    ctx.fillText('旧金山 → 北京 · 准点值机中', 484, 196);

    // 5. Right doorway -> Security Checkpoint
    drawAirportPortal(ctx, 1094, 240, 148, 282, '安检 →', Boolean(plot.checkedIn), true, time);

    // 6. Baggage conveyor backdrop wall & dark vinyl strip curtain (behind check-in counter)
    P.fillStrokeRounded(ctx, 640, 345, 318, 178, 10, '#e3e9f0', INK, 2.0);
    // Dark vinyl baggage tunnel opening on right side of belt
    P.fillStrokeRounded(ctx, 886, 378, 62, 118, 8, '#232a36', INK, 2.2);
    ctx.strokeStyle = '#3b4558';
    ctx.lineWidth = 2;
    for (let sx = 898; sx < 944; sx += 11) {
      ctx.beginPath();
      ctx.moveTo(sx, 382); ctx.lineTo(sx, 492);
      ctx.stroke();
    }
    // Conveyor belt surface behind desk
    ctx.fillStyle = '#454f5e';
    ctx.fillRect(646, 464, 250, 28);

    // Animated tagged suitcase sliding along belt into vinyl curtain right after check-in!
    if (plot.suitcaseSlideTimer > 0) {
      const u = 1 - Math.min(1, plot.suitcaseSlideTimer / 1.55);
      const bx = 668 + u * 238;
      ctx.save();
      ctx.beginPath();
      ctx.rect(646, 378, 252, 120);
      ctx.clip();
      P.fillStrokeRounded(ctx, bx, 412, 68, 56, 10, '#59b9e6', INK, 2.2);
      ctx.fillStyle = '#ff9274';
      ctx.beginPath(); ctx.arc(bx + 22, 434, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c8f2d4';
      ctx.beginPath(); ctx.arc(bx + 46, 446, 8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // 7. Airport Check-In Agent standing behind the counter
    const agent = state.characters && state.characters.airportAgent;
    const eggOnAgent = state.plot && state.plot.skinEgg && state.plot.skinEgg.charId === 'airportAgent';
    if (agent && agent.room === 'sfo_checkin' && L7Chars && !eggOnAgent) {
      L7Chars.drawAirportAgent(ctx, agent.x, 578, agent.faceDir, agent.pose || 'idle', time, {
        state: state,
        charId: 'airportAgent',
        noShadow: true,
        holdingBoardingPass: Boolean(plot.luggageTagged && !plot.checkedIn),
        speech: Skel ? Skel.getSpeakerSpeech(state, 'airportAgent') : null
      });
    }

    // 8. Check-in Counter Front Desk (warm birch wood + crisp navy accent fascia)
    P.drawShadowEllipse(ctx, 795, 558, 168, 14, 0.22);
    P.fillStrokeRounded(ctx, 648, 432, 304, 122, 12, '#e6be8a', INK, 2.5);
    // Crisp navy front recessed brand strip
    P.fillStrokeRounded(ctx, 666, 464, 268, 58, 8, '#244573', INK, 1.8);
    ctx.fillStyle = '#6ec8f5';
    ctx.fillRect(668, 466, 264, 9);
    // White counter top lip
    P.fillStrokeRounded(ctx, 640, 422, 320, 18, 7, '#fffdf8', INK, 2.2);
    // Cute silver computer monitor & boarding-pass printer on desk
    P.fillStrokeRounded(ctx, 706, 378, 52, 36, 6, '#303b4d', INK, 2.0);
    ctx.fillStyle = '#70d2ff';
    ctx.fillRect(712, 384, 40, 22);
    P.fillStrokeRounded(ctx, 725, 414, 14, 10, 2, '#9aa8b8', INK, 1.6);
    // Boarding pass printer on right side
    P.fillStrokeRounded(ctx, 846, 402, 42, 22, 5, '#dce5ef', INK, 1.8);
    if (plot.luggageTagged && !plot.checkedIn) {
      P.fillStrokeRounded(ctx, 854, 391, 24, 13, 2, '#fff9db', INK, 1.4);
    }

    // If skin-magic is active on airportAgent, render her + magic FX clearly in front so transformation/ice/hair never clips behind desk!
    if (agent && agent.room === 'sfo_checkin' && L7Chars && eggOnAgent) {
      L7Chars.drawAirportAgent(ctx, agent.x, 578, agent.faceDir, agent.pose || 'idle', time, {
        state: state,
        charId: 'airportAgent',
        withSkinMagic: true,
        holdingBoardingPass: Boolean(plot.luggageTagged && !plot.checkedIn),
        speech: Skel ? Skel.getSpeakerSpeech(state, 'airportAgent') : null
      });
    }

    // 9. Luggage Scale Pad + Family Luggage Cart (2 neat travel suitcases ready for tagging!)
    P.fillStrokeRounded(ctx, 524, 542, 118, 22, 6, '#64748b', INK, 2.2);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(532, 546, 102, 6);

    if (!plot.luggageTagged) {
      // Chrome luggage push-cart frame
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(492, 558); ctx.lineTo(492, 426); ctx.lineTo(524, 426);
      ctx.moveTo(486, 558); ctx.lineTo(632, 558);
      ctx.stroke();
      ctx.strokeStyle = '#d7e2ec';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Cart wheels
      [502, 620].forEach(function (wx) {
        ctx.fillStyle = '#2d3748';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(wx, 567, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });

      // Suitcase 1 (warm coral-pink upright suitcase)
      P.fillStrokeRounded(ctx, 498, 456, 62, 98, 12, '#f28b82', INK, 2.3);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(512, 470); ctx.lineTo(512, 542); ctx.moveTo(544, 470); ctx.lineTo(544, 542); ctx.stroke();

      // Suitcase 2 (big mint-blue family hardshell suitcase ready for stickers!)
      P.fillStrokeRounded(ctx, 548, 444, 84, 110, 14, '#60bee8', INK, 2.4);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(566, 460); ctx.lineTo(566, 538);
      ctx.moveTo(590, 460); ctx.lineTo(590, 538);
      ctx.moveTo(614, 460); ctx.lineTo(614, 538);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(576, 444); ctx.lineTo(576, 434); ctx.lineTo(604, 434); ctx.lineTo(604, 444);
      ctx.stroke();
    }

    // 10. Mom & Dad in check-in hall (with walking animation & full skin-magic support!)
    const pw = plot.portalWalk;
    const mom = state.characters && state.characters.mom;
    if (mom && mom.room === 'sfo_checkin' && !(pw && pw.momEntered)) {
      Chars.drawCharacterWithSkinMagic(ctx, state, 'mom', mom.x, C.WALK_Y, time, function () {
        Chars.drawMom(ctx, mom.x, C.WALK_Y, mom.faceDir, mom.pose || 'idle', time, {
          state: state,
          walking: Boolean(mom.walking),
          walkPhase: mom.walkPhase || 0,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'mom') : null
        });
      });
    }
    const dad = state.characters && state.characters.dad;
    if (dad && dad.room === 'sfo_checkin' && !(pw && pw.dadEntered)) {
      Chars.drawCharacterWithSkinMagic(ctx, state, 'dad', dad.x, C.WALK_Y, time, function () {
        Chars.drawDad(ctx, dad.x, C.WALK_Y, dad.faceDir, dad.pose || 'idle', time, {
          state: state,
          walking: Boolean(dad.walking),
          walkPhase: dad.walkPhase || 0,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'dad') : null
        });
      });
    }
  }

  /* -------------------------------------------------------------------------
   * ROOM 2: sfo_security (机场安检区)
   * ----------------------------------------------------------------------- */
  function drawMetalDetectorArchBack(ctx, lampState, t) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    const time = t || 0;

    // Back pillar (behind walking characters)
    P.fillStrokeRounded(ctx, 922, 272, 28, 326, 8, '#c5d2df', INK, 2.2);
    // Arch top header bridge
    P.fillStrokeRounded(ctx, 836, 250, 122, 42, 12, '#244573', INK, 2.4);
    ctx.fillStyle = '#6ec8f5';
    ctx.fillRect(848, 280, 98, 6);

    // Oversized top status lamp dome (idle sky-blue / yellow beep / bright emerald green!)
    const lampCol = lampState === 'green' ? '#44db7c' : lampState === 'yellow' ? '#ffd53d' : '#73c8f5';
    const glowRgb = lampState === 'green' ? '68, 219, 124' : lampState === 'yellow' ? '255, 213, 61' : '115, 200, 245';
    const pulse = lampState === 'yellow' ? (0.45 + 0.55 * Math.abs(Math.sin(time * 14))) : (0.65 + 0.35 * Math.sin(time * 4));

    ctx.fillStyle = 'rgba(' + glowRgb + ', ' + (0.42 * pulse).toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(897, 242, lampState === 'yellow' ? 38 : 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = lampCol;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(897, 248, 16, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Animated concentric beep rings when Dad's coin triggers yellow lamp!
    if (lampState === 'yellow') {
      ctx.strokeStyle = 'rgba(255, 198, 42, ' + (0.85 * pulse).toFixed(3) + ')';
      ctx.lineWidth = 3.2;
      for (let r = 0; r < 2; r++) {
        const rad = 24 + ((time * 48 + r * 20) % 36);
        ctx.beginPath();
        ctx.arc(897, 242, rad, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
    }
  }

  function drawMetalDetectorArchFrontPillar(ctx) {
    const INK = window.LydiaGame.Constants.INK;
    const P = window.LydiaGame.Art.Primitives;
    // Near/front pillar drawn in foreground so characters visually walk THROUGH the arch!
    P.fillStrokeRounded(ctx, 842, 276, 28, 322, 8, '#dce6f0', INK, 2.3);
    ctx.fillStyle = '#5daae0';
    ctx.fillRect(851, 312, 10, 240);
  }

  function renderSecurityRoom(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art.Characters;
    const L7Chars = window.LydiaGame.Art.Level7Characters;
    const Skel = window.LydiaGame.Skeleton;
    const plot = state.plot || {};
    const time = t || 0;

    // 1. Bright SFO vaulted skylight ceiling
    drawSfoVaultedCeiling(ctx, time);

    // 2. Clean sunlit security hall backdrop walls & clerestory glass
    ctx.fillStyle = '#f3f7fb';
    ctx.fillRect(0, 172, C.WIDTH, 348);
    // Clerestory summer windows across upper wall
    P.drawClippedWindow(ctx, 170, 188, 920, 108, 'noon', time, { showTrees: false, showSill: false, crossBar: false });
    P.drawSunbeam(ctx, 260, 188, 520, 520, 120, '255, 248, 214', 0.14);

    // Overhead Security Zone Header Banner
    P.drawLabelBox(ctx, 488, 126, 304, 46, '🛡 安全检查 · SECURITY', {
      fill: '#20497a',
      textColor: '#fffdf8',
      stroke: INK,
      radius: 12,
      font: '800 20px ' + C.FONT_FAMILY
    });

    // 3. Terrazzo floor
    drawTerrazzoFloor(ctx, 520);

    // 4. Left & right doorways
    drawAirportPortal(ctx, 18, 240, 114, 282, '← 值机', true, false, time);
    drawAirportPortal(ctx, 1112, 240, 146, 282, '候机厅 →', Boolean(plot.archPassed), true, time);

    // 5. X-Ray Conveyor Belt, Tunnel & Live Glowing Color Monitor
    P.drawShadowEllipse(ctx, 578, 558, 165, 14, 0.22);
    // Steel conveyor legs & roller tables
    P.fillStrokeRounded(ctx, 434, 466, 286, 22, 6, '#b8c7d6', INK, 2.2);
    P.fillStrokeRounded(ctx, 448, 488, 14, 68, 4, '#7d8fa3', INK, 2.0);
    P.fillStrokeRounded(ctx, 696, 488, 14, 68, 4, '#7d8fa3', INK, 2.0);
    // Stacked royal-blue security trays on left roller table
    P.fillStrokeRounded(ctx, 444, 444, 58, 20, 6, '#3885d6', INK, 1.9);
    P.fillStrokeRounded(ctx, 448, 432, 54, 14, 5, '#54a4f0', INK, 1.7);

    // Main X-Ray Scanning Tunnel Box
    const xg = ctx.createLinearGradient(508, 376, 658, 548);
    xg.addColorStop(0, '#eef4fa');
    xg.addColorStop(1, '#ccd8e6');
    P.fillStrokeRounded(ctx, 508, 376, 152, 174, 14, xg, INK, 2.5);
    // Navy X-Ray stripe & tunnel lead-curtain entrance
    ctx.fillStyle = '#244573';
    ctx.fillRect(510, 394, 148, 18);
    P.fillStrokeRounded(ctx, 502, 418, 24, 62, 4, '#252f3d', INK, 1.8);
    P.fillStrokeRounded(ctx, 644, 418, 24, 62, 4, '#252f3d', INK, 1.8);

    // Live Glowing Colorful X-Ray Monitor mounted on articulated arm above tunnel!
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(584, 376); ctx.lineTo(584, 354);
    ctx.stroke();
    P.fillStrokeRounded(ctx, 514, 272, 140, 88, 10, '#273447', INK, 2.4);
    P.fillStrokeRounded(ctx, 522, 280, 124, 72, 6, '#0d263d', '#49c5e8', 1.6);

    if (plot.securityScanned) {
      // Live glowing colorful X-ray silhouettes (backpack, bottle/bunny, keys) + green pass dot!
      ctx.fillStyle = 'rgba(255, 168, 66, 0.9)';
      P.roundedRect(ctx, 534, 298, 28, 34, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(84, 238, 255, 0.9)';
      P.roundedRect(ctx, 572, 296, 20, 36, 6);
      ctx.fill();
      ctx.fillStyle = 'rgba(136, 252, 136, 0.92)';
      ctx.beginPath();
      ctx.arc(616, 306, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(612, 314, 8, 18);
      // Glowing green pass indicator
      ctx.fillStyle = '#4ad67a';
      ctx.beginPath();
      ctx.arc(634, 290, 5.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Animated standby teal scanline sweep
      const sy = 286 + ((time * 36) % 58);
      ctx.strokeStyle = 'rgba(92, 232, 255, 0.72)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(526, sy); ctx.lineTo(642, sy);
      ctx.stroke();
    }

    // 6. Walk-Through Metal Detector Arch (back frame + top status lamp)
    const lampState = plot.archPassed ? 'green' : (plot.archLampState || 'idle');
    drawMetalDetectorArchBack(ctx, lampState, time);

    // 7. Friendly TSA Security Officer
    const officer = state.characters && state.characters.securityOfficer;
    if (officer && officer.room === 'sfo_security' && L7Chars) {
      L7Chars.drawSecurityOfficer(ctx, officer.x, C.WALK_Y, officer.faceDir, officer.pose || 'idle', time, {
        state: state,
        charId: 'securityOfficer',
        withSkinMagic: true,
        speech: Skel ? Skel.getSpeakerSpeech(state, 'securityOfficer') : null
      });
    }

    // 8. Mom & Dad (walk through arch during arch animation & walk into portal doorway together!)
    const pw = plot.portalWalk;
    const mom = state.characters && state.characters.mom;
    if (mom && mom.room === 'sfo_security' && !(pw && pw.momEntered)) {
      Chars.drawCharacterWithSkinMagic(ctx, state, 'mom', mom.x, C.WALK_Y, time, function () {
        Chars.drawMom(ctx, mom.x, C.WALK_Y, mom.faceDir, mom.pose || 'idle', time, {
          state: state,
          walking: Boolean(mom.walking),
          walkPhase: mom.walkPhase || 0,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'mom') : null
        });
      });
    }
    const dad = state.characters && state.characters.dad;
    if (dad && dad.room === 'sfo_security' && !(pw && pw.dadEntered)) {
      Chars.drawCharacterWithSkinMagic(ctx, state, 'dad', dad.x, C.WALK_Y, time, function () {
        Chars.drawDad(ctx, dad.x, C.WALK_Y, dad.faceDir, dad.pose || 'idle', time, {
          state: state,
          walking: Boolean(dad.walking),
          walkPhase: dad.walkPhase || 0,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'dad') : null
        });
      });
      // Funny bouncing shiny coin icon popping out of Dad's pocket during yellow beep!
      if (plot.archLampState === 'yellow') {
        const coinY = 472 - Math.abs(Math.sin(time * 8)) * 26;
        ctx.fillStyle = '#ffe066';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(dad.x + 22, coinY, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  /* -------------------------------------------------------------------------
   * ROOM 3: sfo_gate (SFO 国际候机厅)
   * ----------------------------------------------------------------------- */
  function renderGateRoom(ctx, state, t) {
    const C = window.LydiaGame.Constants;
    const INK = C.INK;
    const P = window.LydiaGame.Art.Primitives;
    const Chars = window.LydiaGame.Art.Characters;
    const L7Chars = window.LydiaGame.Art.Level7Characters;
    const Skel = window.LydiaGame.Skeleton;
    const plot = state.plot || {};
    const time = t || 0;

    // 1. Giant Panoramic Airport Window Wall looking out onto sunny SFO tarmac & San Francisco Bay!
    ctx.fillStyle = '#eaf3fa';
    ctx.fillRect(0, 0, C.WIDTH, 520);

    // Panoramic window glass viewport (x: 112..1068, y: 42..386)
    ctx.save();
    ctx.beginPath();
    ctx.rect(112, 42, 956, 344);
    ctx.clip();

    // Bright California summer blue sky
    P.drawSkyAndClouds(ctx, 112, 42, 956, 232, 'noon', time, {
      sunRadius: 36,
      sunXRatio: 0.86,
      sunYRatio: 0.22,
      cloudSpeed: 6
    });

    // Distant sparkling San Francisco Bay water & sunny Marin/East Bay hills
    ctx.fillStyle = '#73b8e8';
    ctx.fillRect(112, 236, 956, 42);
    ctx.fillStyle = '#9ac99b';
    ctx.beginPath();
    ctx.moveTo(112, 238);
    ctx.quadraticCurveTo(280, 204, 480, 236);
    ctx.quadraticCurveTo(720, 206, 920, 234);
    ctx.quadraticCurveTo(1010, 222, 1068, 238);
    ctx.lineTo(1068, 244);
    ctx.lineTo(112, 244);
    ctx.closePath();
    ctx.fill();

    // Distant climbing airplane soaring diagonally across the sunny blue sky!
    const climbU = plot.climbingPlaneProgress > 0
      ? plot.climbingPlaneProgress
      : ((time * 0.055) % 1);
    const cpX = 160 + climbU * 880;
    const cpY = 205 - climbU * 145;
    ctx.save();
    ctx.translate(cpX, cpY);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#3c5878';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4ea5e8';
    ctx.beginPath();
    ctx.moveTo(-18, -2); ctx.lineTo(-24, -12); ctx.lineTo(-12, -4); ctx.closePath();
    ctx.fill();
    // Soft white contrail
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-24, 1); ctx.lineTo(-76, 4);
    ctx.stroke();
    ctx.restore();

    // Sunlit airport concrete tarmac apron
    const tarmacGrad = ctx.createLinearGradient(0, 274, 0, 386);
    tarmacGrad.addColorStop(0, '#cfd8e2');
    tarmacGrad.addColorStop(1, '#aebac7');
    ctx.fillStyle = tarmacGrad;
    ctx.fillRect(112, 274, 956, 112);

    // Yellow tarmac taxiway guide stripes
    ctx.strokeStyle = '#f4cb48';
    ctx.lineWidth = 4;
    ctx.setLineDash([28, 18]);
    ctx.beginPath();
    ctx.moveTo(112, 356); ctx.lineTo(1068, 356);
    ctx.stroke();
    ctx.setLineDash([]);

    // Sleek blue-and-white wide-body airliner parked outside on tarmac!
    drawAirliner(ctx, 515, 272, 0.96, time);

    // Animated airport yellow luggage tug cart driving along the tarmac!
    const tugSpeed = plot.tugBoostTimer > 0 ? 115 : 42;
    const tugX = 160 + ((time * tugSpeed + (plot.tugPhaseOffset || 0)) % 860);
    ctx.save();
    ctx.translate(tugX, 344);
    // Tug tractor
    P.fillStrokeRounded(ctx, 0, -16, 36, 18, 5, '#ffd449', INK, 1.8);
    P.fillStrokeRounded(ctx, 14, -26, 18, 12, 4, '#a6dcf8', INK, 1.6);
    // Trailer with 2 tiny suitcases
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(0, -6); ctx.stroke();
    P.fillStrokeRounded(ctx, -56, -12, 42, 12, 3, '#e2e8f0', INK, 1.6);
    P.fillStrokeRounded(ctx, -50, -24, 15, 12, 3, '#f28b82', INK, 1.4);
    P.fillStrokeRounded(ctx, -32, -24, 14, 12, 3, '#60bee8', INK, 1.4);
    // Tug wheels
    ctx.fillStyle = '#2d3748';
    [-46, -24, 8, 28].forEach(function (wx) {
      ctx.beginPath(); ctx.arc(wx, 4, 4.8, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();

    // Subtle window glass tint reflection
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.moveTo(220, 42); ctx.lineTo(310, 42); ctx.lineTo(175, 386); ctx.lineTo(112, 386);
    ctx.closePath();
    ctx.fill();
    ctx.restore(); // end panoramic glass clip

    // Brushed aluminum vertical window mullions & frame
    ctx.strokeStyle = '#9aaabe';
    ctx.lineWidth = 7;
    for (let mx = 270; mx <= 930; mx += 165) {
      ctx.beginPath();
      ctx.moveTo(mx, 42); ctx.lineTo(mx, 386);
      ctx.stroke();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.strokeRect(112, 42, 956, 344);
    // Warm timber upper header valance
    P.fillStrokeRounded(ctx, 0, 0, C.WIDTH, 44, 0, '#d7a164', INK, 2.2);

    // 2. Terrazzo floor
    drawTerrazzoFloor(ctx, 520);

    // 3. Left portal back to Security
    drawAirportPortal(ctx, 12, 240, 98, 282, '← 安检', true, false, time);

    // 4. Transparent Glass Boarding Jet Bridge on Far Right (x: 1072..1280)
    ctx.save();
    // Outer jet-bridge arch frame
    P.fillStrokeRounded(ctx, 1072, 244, 218, 280, 14, '#c8d6e4', INK, 2.5);
    // Sunlit transparent glass corridor ribs
    const jbGrad = ctx.createLinearGradient(1086, 260, 1280, 260);
    jbGrad.addColorStop(0, 'rgba(182, 230, 255, 0.72)');
    jbGrad.addColorStop(0.5, 'rgba(224, 245, 255, 0.56)');
    jbGrad.addColorStop(1, 'rgba(128, 198, 242, 0.80)');
    ctx.fillStyle = jbGrad;
    ctx.fillRect(1086, 262, 194, 258);
    // Corrugated jet-bridge glass ribs
    ctx.strokeStyle = 'rgba(42, 74, 112, 0.45)';
    ctx.lineWidth = 4;
    for (let rx = 1126; rx <= 1266; rx += 46) {
      ctx.beginPath();
      ctx.moveTo(rx, 262); ctx.lineTo(rx, 520);
      ctx.stroke();
    }
    // Warm golden floor guide lights inside jet bridge
    for (let lx = 1106; lx <= 1256; lx += 36) {
      ctx.fillStyle = plot.g8ScanGreen ? '#5ef296' : '#ffe066';
      ctx.beginPath();
      ctx.arc(lx, 512, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    P.drawLabelBox(ctx, 1084, 204, 174, 34, '✈ 登机廊桥', {
      fill: '#1e5b9c',
      textColor: '#fffdf8',
      stroke: INK,
      radius: 9,
      font: '700 16px ' + C.FONT_FAMILY
    });
    ctx.restore();

    // 5. Cute Blue Airport Water-Bottle Refill Fountain (x: 212..300)
    P.drawShadowEllipse(ctx, 256, 566, 48, 10, 0.2);
    P.fillStrokeRounded(ctx, 214, 398, 84, 166, 14, '#4aa8e8', INK, 2.4);
    // White header cap with water-drop emblem
    P.fillStrokeRounded(ctx, 222, 406, 68, 34, 8, '#eef8ff', INK, 1.8);
    ctx.fillStyle = '#2c8ee0';
    ctx.beginPath();
    ctx.moveTo(256, 412);
    ctx.quadraticCurveTo(266, 424, 264, 430);
    ctx.arc(256, 430, 8, 0, Math.PI);
    ctx.quadraticCurveTo(246, 424, 256, 412);
    ctx.closePath();
    ctx.fill();
    // Recessed stainless bottle-filler alcove
    P.fillStrokeRounded(ctx, 228, 448, 56, 74, 8, '#cfdbe6', INK, 2.0);
    // Green filter LED dot
    ctx.fillStyle = '#4ad67a';
    ctx.beginPath(); ctx.arc(274, 458, 3.8, 0, Math.PI * 2); ctx.fill();
    // Nozzle
    P.fillStrokeRounded(ctx, 249, 450, 14, 11, 3, '#526375', INK, 1.5);
    // Animated sparkling water stream pouring into bottle when tapped!
    if (plot.waterFillTimer > 0) {
      ctx.fillStyle = 'rgba(92, 218, 255, 0.88)';
      ctx.fillRect(253, 461, 6, 36);
      // Cute kid water bottle sitting on drip tray
      P.fillStrokeRounded(ctx, 246, 488, 20, 30, 5, '#5ec3f2', INK, 1.7);
      ctx.fillStyle = '#ffd54f';
      ctx.beginPath(); ctx.arc(256, 504, 3.5, 0, Math.PI * 2); ctx.fill();
    } else if (plot.waterFilled) {
      // Green checkmark glow on station showing water is full!
      ctx.fillStyle = '#4ad67a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(256, 486, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(251, 486); ctx.lineTo(255, 490); ctx.lineTo(262, 482); ctx.stroke();
    }
    // Lower drip grate
    P.fillStrokeRounded(ctx, 224, 524, 64, 12, 4, '#6b7d90', INK, 1.6);

    // 6. Three Clear Numbered Boarding Gates: A18, A19, A20!
    function drawMinorGate(gx, label) {
      // Standing gate sign totem
      P.fillStrokeRounded(ctx, gx + 42, 444, 18, 96, 5, '#b8c6d4', INK, 2.0);
      P.fillStrokeRounded(ctx, gx + 14, 486, 74, 58, 10, '#dce6f0', INK, 2.1);
      P.fillStrokeRounded(ctx, gx, 386, 102, 58, 12, '#285e9c', INK, 2.4);
      ctx.fillStyle = '#fffdf8';
      ctx.font = '900 26px ' + C.FONT_FAMILY;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, gx + 51, 416);
    }
    drawMinorGate(586, 'A18');
    drawMinorGate(722, 'A19');

    // Prominent Gate A20 with Golden Airplane Badge & Optical Boarding Pass Scanner Podium!
    const g8Pulse = 0.6 + 0.4 * Math.sin(time * 4.5);
    if (plot.waterFilled && !plot.boardingAnim) {
      ctx.fillStyle = 'rgba(255, 220, 96, ' + (0.28 * g8Pulse).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(912, 414, 72, 0, Math.PI * 2);
      ctx.fill();
    }
    // Gate A20 sign totem
    P.fillStrokeRounded(ctx, 898, 434, 24, 118, 6, '#9cb0c4', INK, 2.1);
    P.fillStrokeRounded(ctx, 850, 358, 124, 78, 14, '#1b4782', INK, 2.6);
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 3.2;
    P.roundedRect(ctx, 856, 364, 112, 66, 10);
    ctx.stroke();
    // Golden airplane badge + big A20 label
    ctx.fillStyle = '#ffd857';
    ctx.font = '900 28px ' + C.FONT_FAMILY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✈ A20', 912, 396);
    ctx.fillStyle = '#bfe6ff';
    ctx.font = '700 13px ' + C.FONT_FAMILY;
    ctx.fillText('北京 PEK', 912, 421);

    // Boarding Pass Scanner Podium right at A20
    P.drawShadowEllipse(ctx, 906, 566, 46, 10, 0.2);
    P.fillStrokeRounded(ctx, 868, 468, 76, 94, 10, '#e8eef5', INK, 2.3);
    ctx.fillStyle = '#244573';
    ctx.fillRect(874, 488, 64, 58);
    // Optical scanner top pad (glows bright green when boarding pass scanned!)
    const padCol = plot.g8ScanGreen ? '#44db7c' : '#73c8f5';
    P.fillStrokeRounded(ctx, 878, 456, 56, 16, 5, padCol, INK, 1.9);
    if (plot.g8ScanGreen) {
      ctx.fillStyle = 'rgba(68, 219, 124, 0.42)';
      ctx.beginPath();
      ctx.arc(906, 462, 26, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Gate Agent at A20 (holds boarding pass briefly while scanning, then returns it to Lydia!)
    const agent = state.characters && state.characters.airportAgent;
    if (agent && agent.room === 'sfo_gate' && L7Chars) {
      L7Chars.drawAirportAgent(ctx, agent.x, C.WALK_Y, agent.faceDir, agent.pose || 'wave', time, {
        state: state,
        charId: 'airportAgent',
        withSkinMagic: true,
        holdingBoardingPass: Boolean(plot.g8ScanGreen && !plot.gatePassReturned),
        speech: Skel ? Skel.getSpeakerSpeech(state, 'airportAgent') : null
      });
    }

    // 8. Mom & Dad (wave & walk down jet bridge during finale, or walk into left portal together!)
    const pw = plot.portalWalk;
    const mom = state.characters && state.characters.mom;
    if (mom && mom.room === 'sfo_gate' && !(pw && pw.momEntered)) {
      Chars.drawCharacterWithSkinMagic(ctx, state, 'mom', mom.x, C.WALK_Y, time, function () {
        Chars.drawMom(ctx, mom.x, C.WALK_Y, mom.faceDir, mom.pose || 'idle', time, {
          state: state,
          walking: Boolean(mom.walking),
          walkPhase: mom.walkPhase || 0,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'mom') : null
        });
      });
    }
    const dad = state.characters && state.characters.dad;
    if (dad && dad.room === 'sfo_gate' && !(pw && pw.dadEntered)) {
      Chars.drawCharacterWithSkinMagic(ctx, state, 'dad', dad.x, C.WALK_Y, time, function () {
        Chars.drawDad(ctx, dad.x, C.WALK_Y, dad.faceDir, dad.pose || 'idle', time, {
          state: state,
          walking: Boolean(dad.walking),
          walkPhase: dad.walkPhase || 0,
          speech: Skel ? Skel.getSpeakerSpeech(state, 'dad') : null
        });
      });
    }
  }

  function render(ctx, state, t) {
    const room = state && state.currentRoom;
    if (room === 'sfo_security') {
      renderSecurityRoom(ctx, state, t);
    } else if (room === 'sfo_gate') {
      renderGateRoom(ctx, state, t);
    } else {
      renderCheckinRoom(ctx, state, t);
    }
  }

  function renderForeground(ctx, state, t) {
    const room = state && state.currentRoom;
    const plot = (state && state.plot) || {};
    const P = window.LydiaGame.Art.Primitives;
    const time = t || 0;

    // Front pillar of security metal-detector arch renders in front of Lydia/Dad/Mom as they walk through!
    if (room === 'sfo_security') {
      drawMetalDetectorArchFrontPillar(ctx);
    }

    // Subtle visual sparkle guide on the next story hotspot (100% kid-friendly, zero reading!)
    if (!P || typeof P.drawSparkles !== 'function') return;
    if (room === 'sfo_checkin') {
      if (!plot.luggageTagged) {
        P.drawSparkles(ctx, 578, 474, 44, time);
      } else if (!plot.checkedIn) {
        P.drawSparkles(ctx, 805, 372, 46, time);
      } else {
        P.drawSparkles(ctx, 1168, 376, 46, time);
      }
    } else if (room === 'sfo_security') {
      if (!plot.securityScanned) {
        P.drawSparkles(ctx, 580, 405, 48, time);
      } else if (!plot.archPassed && !plot.archAnimating) {
        P.drawSparkles(ctx, 897, 368, 46, time);
      } else if (plot.archPassed) {
        P.drawSparkles(ctx, 1185, 376, 46, time);
      }
    } else if (room === 'sfo_gate' && !plot.boardingAnim) {
      if (!plot.waterFilled) {
        P.drawSparkles(ctx, 256, 478, 42, time);
      } else {
        P.drawSparkles(ctx, 912, 412, 50, time);
      }
    }
  }

  window.LydiaGame.Scenes.Level7Airport = {
    drawPinkBunnyPlushie: drawPinkBunnyPlushie,
    drawAirliner: drawAirliner,
    render: render,
    renderForeground: renderForeground
  };
})();
