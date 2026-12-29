(function () {
  function boot() {
    const G = window.LydiaGame;
    const Meta = G.Content.CharactersMeta;

    const manifest = Meta.buildVoiceManifest([
      G.Content.Level1Dialogues,
      G.Content.Level2Dialogues
    ]);
    Meta.VOICE_MANIFEST = manifest;
    G.Audio.registerVoices(manifest);
    G.Audio.registerSpeakerCues(Meta.getSpeakerCues());
    G.Audio.registerSfx(Meta.STORY_SFX);

    G.Engine.registerLevel(G.Content.Level1);
    G.Engine.registerLevel(G.Content.Level2);

    G.Engine.init({
      speakers: Meta.SPEAKERS,
      hudIcons: G.Art.UI.HUD_ICONS
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
