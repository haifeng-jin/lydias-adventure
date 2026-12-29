(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  // Shared character/speaker metadata, UI accent colors & synthetic voice fallback cues
  const SPEAKERS = {
    lydia: {
      name: 'Lydia',
      color: '#e06d53',
      borderColor: 'rgba(224, 109, 83, 0.65)',
      cue: { freq: 523.25, dur: 0.075, vol: 0.03, type: 'triangle', slideTo: 587.33 }
    },
    mom: {
      name: '妈妈',
      color: '#4c7861',
      borderColor: 'rgba(111, 158, 133, 0.72)',
      cue: { freq: 392.0, dur: 0.09, vol: 0.035, type: 'sine', slideTo: 440.0 }
    },
    teacher: {
      name: 'Ms. Meng',
      color: '#5a6e94',
      borderColor: 'rgba(90, 110, 148, 0.75)',
      cue: { freq: 440.0, dur: 0.09, vol: 0.035, type: 'sine', slideTo: 493.88 }
    },
    sarah: {
      name: 'Ms. Sarah',
      color: '#5f8760',
      borderColor: 'rgba(95, 135, 96, 0.78)',
      cue: { freq: 415.3, dur: 0.09, vol: 0.035, type: 'sine', slideTo: 466.16 }
    },
    friend: {
      name: '小伙伴',
      color: '#d48935',
      borderColor: 'rgba(212, 137, 53, 0.72)',
      cue: { freq: 587.33, dur: 0.08, vol: 0.032, type: 'triangle', slideTo: 659.25 }
    },
    sonali: {
      name: 'Ms. Sonali',
      color: '#9b5b82',
      borderColor: 'rgba(155, 91, 130, 0.75)',
      cue: { freq: 466.16, dur: 0.09, vol: 0.035, type: 'sine', slideTo: 523.25 }
    },
    sherry: {
      name: 'Sherry',
      color: '#3d8c84',
      borderColor: 'rgba(61, 140, 132, 0.75)',
      cue: { freq: 554.37, dur: 0.08, vol: 0.032, type: 'triangle', slideTo: 622.25 }
    },
    joyce: {
      name: 'Joyce',
      color: '#7b66a8',
      borderColor: 'rgba(123, 102, 168, 0.75)',
      cue: { freq: 587.33, dur: 0.08, vol: 0.032, type: 'triangle', slideTo: 659.25 }
    },
    hint: {
      name: '小提示',
      color: '#c98c24',
      borderColor: null,
      cue: { freq: 587.33, dur: 0.08, vol: 0.03, type: 'sine', slideTo: 659.25 }
    }
  };

  function voiceIdToPath(voiceId) {
    return 'audio/' + voiceId.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase() + '.wav';
  }

  /**
   * Derive the complete voiceId -> audio/<kebab>.wav manifest directly from
   * dialogue modules so dialogue scripts remain the single source of truth.
   */
  function buildVoiceManifest(sources) {
    const manifest = {};
    const seen = new WeakSet();

    function walk(node) {
      if (!node || typeof node !== 'object') return;
      if (seen.has(node)) return;
      seen.add(node);
      if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i++) walk(node[i]);
        return;
      }
      if (typeof node.voiceId === 'string' && node.voiceId) {
        manifest[node.voiceId] = voiceIdToPath(node.voiceId);
      }
      const keys = Object.keys(node);
      for (let i = 0; i < keys.length; i++) {
        walk(node[keys[i]]);
      }
    }

    walk(sources);
    return manifest;
  }

  function getSpeakerCues() {
    const cues = {};
    Object.keys(SPEAKERS).forEach(function (k) {
      if (SPEAKERS[k].cue) cues[k] = SPEAKERS[k].cue;
    });
    return cues;
  }

  window.LydiaGame.Content.CharactersMeta = {
    SPEAKERS: SPEAKERS,
    VOICE_MANIFEST: {},
    voiceIdToPath: voiceIdToPath,
    buildVoiceManifest: buildVoiceManifest,
    getSpeakerCues: getSpeakerCues
  };
})();
