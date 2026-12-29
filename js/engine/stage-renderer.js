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

  function drawHotspotHighlights(ctx, levelDef, state, t) {
    if (state.phase !== 'playing' || !levelDef) return;
    const C = window.LydiaGame.Constants;
    const P = window.LydiaGame.Art.Primitives;
    const World = window.LydiaGame.World;
    const hotspots = typeof levelDef.getVisibleHotspots === 'function'
      ? levelDef.getVisibleHotspots(state.currentRoom, state)
      : (World ? World.getVisibleHotspots(levelDef.rooms, state.currentRoom, state) : []);
    const showAll = state.hintTimer > 0;

    for (let i = 0; i < hotspots.length; i++) {
      const hs = hotspots[i];
      const isHovered = state.hoveredHotspotId === hs.id;
      if (!showAll && !isHovered) continue;
      if (showAll && !isHovered && World && World.isHotspotOffTask(state, hs)) {
        continue;
      }

      const r = hs.rect;
      const pulse = 0.5 + 0.5 * Math.sin(t * 6);
      const isItem = hs.type === 'item' || hs.type === 'action';
      const typeInfo = C.HOTSPOT_TYPES && C.HOTSPOT_TYPES[hs.type];
      const color = typeInfo ? typeInfo.color : '#fbf5e8';

      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = isHovered ? 3.5 : 2.8;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -t * 18;
      P.roundedRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 16);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = isItem
        ? 'rgba(242, 184, 75, ' + (0.08 + pulse * 0.08).toFixed(3) + ')'
        : 'rgba(255, 250, 238, ' + (0.05 + pulse * 0.05).toFixed(3) + ')';
      ctx.fill();

      const labelText = (hs.actionVerb ? hs.actionVerb + ' · ' : '') + hs.label;
      ctx.font = '700 15px ' + C.FONT_FAMILY;
      const tw = ctx.measureText(labelText).width;
      const pw = tw + 24;
      const ph = 30;
      let px = r.x + r.w / 2;
      let py = r.y - 18;
      if (py < 42) py = r.y + 24;
      if (px - pw / 2 < 14) px = pw / 2 + 14;
      if (px + pw / 2 > C.WIDTH - 14) px = C.WIDTH - pw / 2 - 14;

      P.fillStrokeRounded(ctx, px - pw / 2, py - ph / 2, pw, ph, 15, 'rgba(34, 29, 40, 0.92)', color, 2);
      ctx.fillStyle = '#fffaf0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelText, px, py + 1);
      ctx.restore();
    }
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

    drawParticles(ctx, state.particles);
    drawHotspotHighlights(ctx, levelDef, state, t);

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
