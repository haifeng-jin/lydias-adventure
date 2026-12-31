(function () {
  window.LydiaGame = window.LydiaGame || {};

  function drawTapRipple(ctx, ripple) {
    if (!ripple || ripple.life <= 0) return;
    const p = 1 - ripple.life / ripple.maxLife;
    const r = 10 + p * 38;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - p);
    ctx.strokeStyle = ripple.isHotspot ? '#f2b84b' : '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(ripple.x, ripple.y, r, r * 0.36, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawParticles(ctx, particles) {
    if (!particles || !particles.length) return;
    const P = window.LydiaGame.Art.Primitives;
    ctx.save();
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a;
      if (p.kind === 'puff') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1.2 - a * 0.4), 0, Math.PI * 2);
        ctx.fill();
      } else {
        P.drawFourPointStar(ctx, p.x, p.y, p.size * a + 2, p.color || '#ffe382');
      }
    }
    ctx.restore();
  }

  function render(ctx, levelDef, state, t) {
    const C = window.LydiaGame.Constants;
    const P = window.LydiaGame.Art.Primitives;
    ctx.clearRect(0, 0, C.WIDTH, C.HEIGHT);

    if (levelDef && typeof levelDef.renderScene === 'function') {
      levelDef.renderScene(ctx, state, t);
    }

    drawTapRipple(ctx, state.tapRipple);

    if (levelDef && typeof levelDef.renderHero === 'function') {
      levelDef.renderHero(ctx, state, t);
    }

    if (levelDef && typeof levelDef.renderForeground === 'function') {
      levelDef.renderForeground(ctx, state, t);
    }

    drawParticles(ctx, state.particles);

    const tod = levelDef && typeof levelDef.getTimeOfDay === 'function' ? levelDef.getTimeOfDay(state) : 'morning';
    P.drawVignette(ctx, tod);

    if (state.transition && state.transition.alpha > 0.005) {
      ctx.save();
      ctx.fillStyle = 'rgba(24, 27, 42, ' + Math.min(1, state.transition.alpha).toFixed(3) + ')';
      ctx.fillRect(0, 0, C.WIDTH, C.HEIGHT);
      ctx.restore();
    }
  }

  window.LydiaGame.StageRenderer = {
    render: render
  };
})();
