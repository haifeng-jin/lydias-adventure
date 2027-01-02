(function () {
  function boot() {
    const G = window.LydiaGame;
    const Meta = G.Content.CharactersMeta;

    const manifest = Meta.buildVoiceManifest([
      G.Content.Level1Dialogues,
      G.Content.Level2Dialogues,
      G.Content.Level4HomeDialogues,
      G.Content.Level5DreamDialogues,
      G.Content.Level6ParkDialogues,
      G.Content.Level7AirportDialogues,
      G.Content.Level8FlightDialogues,
      G.Content.Level9JilinDialogues,
      G.Content.SpecialSleepDialogues
    ]);
    Meta.VOICE_MANIFEST = manifest;
    G.Audio.registerVoices(manifest);
    G.Audio.registerSpeakerCues(Meta.getSpeakerCues());
    G.Audio.registerSfx(Meta.STORY_SFX);
    if (G.BGM && G.Content.BgmThemes) {
      G.BGM.registerThemes(G.Content.BgmThemes);
    }

    G.Engine.registerLevel(G.Content.Level1);
    G.Engine.registerLevel(G.Content.Level2);
    G.Engine.registerLevel(G.Content.Level3);
    if (G.Content.Level4Home) {
      G.Engine.registerLevel(G.Content.Level4Home);
    }
    if (G.Content.Level5Dream) {
      G.Engine.registerLevel(G.Content.Level5Dream);
    }
    if (G.Content.Level6Park) {
      G.Engine.registerLevel(G.Content.Level6Park);
    }
    if (G.Content.Level7Airport) {
      G.Engine.registerLevel(G.Content.Level7Airport);
    }
    if (G.Content.Level8Flight) {
      G.Engine.registerLevel(G.Content.Level8Flight);
    }
    if (G.Content.Level9Jilin) {
      G.Engine.registerLevel(G.Content.Level9Jilin);
    }
    if (G.Content.LevelSpecial) {
      G.Engine.registerLevel(G.Content.LevelSpecial);
    } else if (G.Content.Level4) {
      G.Engine.registerLevel(G.Content.Level4);
    }
    if (G.Content.LevelSpecialSleep) {
      G.Engine.registerLevel(G.Content.LevelSpecialSleep);
    }

    function renderSkinPreview(previewCanvas, skinId, t) {
      const pctx = previewCanvas.getContext('2d');
      if (!pctx) return;
      const w = previewCanvas.width;
      const h = previewCanvas.height;
      const C = G.Constants;
      pctx.clearRect(0, 0, w, h);
      const previewState = {
        phase: 'playing',
        skin: skinId,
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
        speech: { speaker: null, talking: false, mouthOpen: 0, energy: 0, phase: 0 },
        skeleton: null
      };
      pctx.save();
      pctx.translate(w / 2, 336);
      pctx.scale(1.32, 1.32);
      pctx.translate(0, -C.WALK_Y);
      G.Art.Characters.drawLydia(pctx, previewState, t || 0, {});
      pctx.restore();
    }

    function renderSkinAvatar(avatarCanvas, skinId) {
      const pctx = avatarCanvas.getContext('2d');
      if (!pctx) return;
      const w = avatarCanvas.width;
      const h = avatarCanvas.height;
      const C = G.Constants;
      pctx.clearRect(0, 0, w, h);
      const previewState = {
        phase: 'playing',
        skin: skinId,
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
        speech: { speaker: null, talking: false, mouthOpen: 0, energy: 0, phase: 0 },
        skeleton: null
      };
      pctx.save();
      pctx.translate(w / 2, 240);
      pctx.scale(1.02, 1.02);
      pctx.translate(0, -C.WALK_Y);
      G.Art.Characters.drawLydia(pctx, previewState, 0.2, {});
      pctx.restore();
    }

    G.Engine.init({
      speakers: Meta.SPEAKERS,
      hudIcons: G.Art.UI.HUD_ICONS,
      skins: Meta.LYDIA_SKINS,
      defaultSkin: Meta.DEFAULT_LYDIA_SKIN,
      renderSkinPreview: renderSkinPreview,
      renderSkinAvatar: renderSkinAvatar
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
