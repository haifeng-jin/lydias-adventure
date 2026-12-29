(function () {
  function boot() {
    const G = window.LydiaGame;
    const Meta = G.Content.CharactersMeta;

    G.Audio.registerVoices(Meta.VOICE_MANIFEST);
    G.Audio.registerSpeakerCues(Meta.getSpeakerCues());

    G.Engine.registerLevel(G.Content.Level1);
    G.Engine.registerLevel(G.Content.Level2);

    G.Engine.init({
      speakers: Meta.SPEAKERS,
      avatars: G.Art.UI.AVATARS,
      hudIcons: G.Art.UI.HUD_ICONS
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
