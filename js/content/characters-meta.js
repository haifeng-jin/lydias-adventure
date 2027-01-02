(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const DEFAULT_LYDIA_SKIN = 'classic';

  const LYDIA_SKINS = [
    {
      id: 'classic',
      name: '可爱宝贝',
      badge: '原版造型',
      desc: '经典黑长直 · 齐刘海 · 温柔浅紫半扎发饰',
      accent: '#7b66a8'
    },
    {
      id: 'rainbow',
      name: '彩虹公主',
      badge: '王冠编发',
      desc: '彩虹长发 · 双色蝴蝶夹编发 · 银色粉钻公主王冠',
      accent: '#e82c8b'
    },
    {
      id: 'rapunzel',
      name: '长发公主',
      badge: '金色长发',
      desc: '闪亮金色长发 · 紫色系带公主裙',
      accent: '#9f4bc0'
    },
    {
      id: 'elsa',
      name: '艾莎公主',
      badge: '冰雪女王',
      desc: '铂金侧编发 · 冰蓝雪花纱裙披风',
      accent: '#2aa8d8'
    },
    {
      id: 'wizard',
      name: '魔法少女',
      badge: '魔法学院',
      desc: '栗棕波浪卷发 · 红金条纹领带 · 学院魔法长袍',
      accent: '#9b2936'
    },
    {
      id: 'aurora',
      name: '睡美人',
      badge: '玫瑰公主',
      desc: '金色波浪卷发 · 公主小金冠 · 白色翻领玫瑰粉长裙',
      accent: '#d84a83'
    }
  ];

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
    dad: {
      name: '爸爸',
      color: '#5a684e',
      borderColor: 'rgba(116, 132, 98, 0.78)',
      cue: { freq: 246.94, dur: 0.095, vol: 0.036, type: 'sine', slideTo: 293.66 }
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
    uncle: {
      name: '怪叔叔',
      color: '#7a5c8a',
      borderColor: 'rgba(122, 92, 138, 0.78)',
      cue: { freq: 196.0, dur: 0.1, vol: 0.036, type: 'sawtooth', slideTo: 233.08 }
    },
    frog: {
      name: '小青蛙',
      color: '#4d9c4f',
      borderColor: 'rgba(77, 156, 79, 0.78)',
      cue: { freq: 293.66, dur: 0.08, vol: 0.036, type: 'triangle', slideTo: 440.0 }
    },
    cat: {
      name: '小猫咪',
      color: '#d88a3b',
      borderColor: 'rgba(216, 138, 59, 0.78)',
      cue: { freq: 659.25, dur: 0.09, vol: 0.032, type: 'sine', slideTo: 880.0 }
    },
    pig: {
      name: '小猪猪',
      color: '#e2819b',
      borderColor: 'rgba(226, 129, 155, 0.78)',
      cue: { freq: 220.0, dur: 0.09, vol: 0.036, type: 'sawtooth', slideTo: 277.18 }
    },
    bunny: {
      name: '小兔子',
      color: '#c48aa8',
      borderColor: 'rgba(196, 138, 168, 0.78)',
      cue: { freq: 740.0, dur: 0.07, vol: 0.03, type: 'triangle', slideTo: 932.33 }
    },
    owl: {
      name: '猫头鹰',
      color: '#8a6646',
      borderColor: 'rgba(138, 102, 70, 0.78)',
      cue: { freq: 349.23, dur: 0.11, vol: 0.035, type: 'sine', slideTo: 293.66 }
    },
    dog: {
      name: '小狗狗',
      color: '#b5743c',
      borderColor: 'rgba(181, 116, 60, 0.78)',
      cue: { freq: 392.0, dur: 0.08, vol: 0.036, type: 'triangle', slideTo: 523.25 }
    },
    duck: {
      name: '小鸭子',
      color: '#d9a426',
      borderColor: 'rgba(217, 164, 38, 0.78)',
      cue: { freq: 493.88, dur: 0.08, vol: 0.035, type: 'sawtooth', slideTo: 587.33 }
    },
    dragon: {
      name: '月光小龙',
      color: '#b84e8e',
      borderColor: 'rgba(184, 78, 142, 0.78)',
      cue: { freq: 329.63, dur: 0.09, vol: 0.036, type: 'triangle', slideTo: 440.0 }
    },
    fanfan: {
      name: '番番',
      color: '#8f2d42',
      borderColor: 'rgba(143, 45, 66, 0.78)',
      cue: { freq: 523.25, dur: 0.08, vol: 0.032, type: 'triangle', slideTo: 587.33 }
    },
    linlin: {
      name: '琳琳',
      color: '#c46c1c',
      borderColor: 'rgba(196, 108, 28, 0.78)',
      cue: { freq: 622.25, dur: 0.08, vol: 0.032, type: 'triangle', slideTo: 698.46 }
    },
    miso: {
      name: 'Miso',
      color: '#e06c98',
      borderColor: 'rgba(224, 108, 152, 0.78)',
      cue: { freq: 349.23, dur: 0.085, vol: 0.036, type: 'triangle', slideTo: 493.88 }
    },
    misoOwner: {
      name: 'Miso 主人',
      color: '#476b56',
      borderColor: 'rgba(71, 107, 86, 0.78)',
      cue: { freq: 233.08, dur: 0.095, vol: 0.036, type: 'sine', slideTo: 277.18 }
    },
    airportAgent: {
      name: '值机阿姨',
      color: '#2c6496',
      borderColor: 'rgba(44, 100, 150, 0.76)',
      cue: { freq: 440.0, dur: 0.09, vol: 0.035, type: 'sine', slideTo: 523.25 }
    },
    securityOfficer: {
      name: '安检叔叔',
      color: '#3e6288',
      borderColor: 'rgba(62, 98, 136, 0.76)',
      cue: { freq: 261.63, dur: 0.095, vol: 0.036, type: 'sine', slideTo: 311.13 }
    },
    flightAttendant: {
      name: '空乘阿姨',
      color: '#c94c6a',
      borderColor: 'rgba(201, 76, 106, 0.76)',
      cue: { freq: 466.16, dur: 0.09, vol: 0.035, type: 'sine', slideTo: 554.37 }
    },
    captain: {
      name: '机长广播',
      color: '#31547c',
      borderColor: 'rgba(49, 84, 124, 0.76)',
      cue: { freq: 220.0, dur: 0.1, vol: 0.036, type: 'sine', slideTo: 261.63 }
    },
    conductor: {
      name: '列车员阿姨',
      color: '#a83c4c',
      borderColor: 'rgba(168, 60, 76, 0.76)',
      cue: { freq: 440.0, dur: 0.09, vol: 0.035, type: 'sine', slideTo: 493.88 }
    },
    grandpa: {
      name: '爷爷',
      color: '#4e738c',
      borderColor: 'rgba(78, 115, 140, 0.78)',
      cue: { freq: 220.0, dur: 0.1, vol: 0.036, type: 'sine', slideTo: 261.63 }
    },
    grandma: {
      name: '奶奶',
      color: '#b85c78',
      borderColor: 'rgba(184, 92, 120, 0.78)',
      cue: { freq: 392.0, dur: 0.095, vol: 0.035, type: 'sine', slideTo: 440.0 }
    },
    waigong: {
      name: '姥爷',
      color: '#6b7548',
      borderColor: 'rgba(107, 117, 72, 0.78)',
      cue: { freq: 233.08, dur: 0.1, vol: 0.036, type: 'sine', slideTo: 277.18 }
    },
    waipo: {
      name: '姥姥',
      color: '#cc6f52',
      borderColor: 'rgba(204, 111, 82, 0.78)',
      cue: { freq: 415.3, dur: 0.095, vol: 0.035, type: 'sine', slideTo: 466.16 }
    },
    hint: {
      name: '小提示',
      color: '#c98c24',
      borderColor: null,
      cue: { freq: 587.33, dur: 0.08, vol: 0.03, type: 'sine', slideTo: 659.25 }
    }
  };

  // Deterministic UTF-8 FNV-1a 32-bit hash matching tools/generate_voices.py::content_hash()
  // Automatically derives per-clip cache-busting query (?h=<8hex>) from dialogue speaker + text!
  const voiceHashRegistry = {};

  function hashDialogueContent(speaker, text) {
    const str = String(speaker || '') + '\n' + String(text || '');
    let bytes;
    if (typeof TextEncoder === 'function') {
      bytes = new TextEncoder().encode(str);
    } else {
      const encoded = unescape(encodeURIComponent(str));
      bytes = new Array(encoded.length);
      for (let i = 0; i < encoded.length; i++) {
        bytes[i] = encoded.charCodeAt(i);
      }
    }
    let h = 0x811c9dc5;
    for (let i = 0; i < bytes.length; i++) {
      h ^= bytes[i];
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return ('00000000' + h.toString(16)).slice(-8);
  }

  function voiceIdToPath(voiceId, speaker, text) {
    const base = 'audio/' + voiceId.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase() + '.wav';
    const hash = (speaker != null || text != null)
      ? hashDialogueContent(speaker, text)
      : voiceHashRegistry[voiceId];
    return hash ? (base + '?h=' + hash) : base;
  }

  /**
   * Collect deduplicated { voiceId, speaker, text } entries from any dialogue module tree.
   */
  function collectVoiceEntries(sources) {
    const entries = [];
    const seenIds = {};
    const seen = new WeakSet();

    function walk(node) {
      if (!node || typeof node !== 'object') return;
      if (seen.has(node)) return;
      seen.add(node);
      if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i++) walk(node[i]);
        return;
      }
      if (typeof node.voiceId === 'string' && node.voiceId && !seenIds[node.voiceId]) {
        seenIds[node.voiceId] = true;
        entries.push({
          voiceId: node.voiceId,
          speaker: typeof node.speaker === 'string' ? node.speaker : '',
          text: typeof node.text === 'string' ? node.text : ''
        });
      }
      const keys = Object.keys(node);
      for (let i = 0; i < keys.length; i++) {
        walk(node[keys[i]]);
      }
    }

    walk(sources);
    return entries;
  }

  /**
   * Collect deduplicated voiceId strings from any dialogue module tree.
   */
  function collectVoiceIds(sources) {
    return collectVoiceEntries(sources).map(function (entry) {
      return entry.voiceId;
    });
  }

  /**
   * Derive the complete voiceId -> audio/<kebab>.wav?h=<contentHash> manifest directly from
   * dialogue modules so dialogue scripts remain the single source of truth for text, TTS, and cache keys.
   */
  function buildVoiceManifest(sources) {
    const manifest = {};
    const entries = collectVoiceEntries(sources);
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      const h = hashDialogueContent(e.speaker, e.text);
      voiceHashRegistry[e.voiceId] = h;
      manifest[e.voiceId] = voiceIdToPath(e.voiceId, e.speaker, e.text);
    }
    return manifest;
  }

  // Story-specific synthesized SFX registered into the plot-agnostic audio engine
  const STORY_SFX = {
    carStart: [
      [92, 0.0, 0.42, 0.05, 'triangle', 128],
      [110, 0.18, 0.45, 0.04, 'sine', 146],
      [523.25, 0.38, 0.38, 0.065, 'triangle'],
      [659.25, 0.48, 0.38, 0.065, 'triangle'],
      [783.99, 0.58, 0.42, 0.07, 'sine'],
      [1046.5, 0.72, 0.58, 0.075, 'sine']
    ],
    schoolBell: [
      [659.25, 0.0, 0.42, 0.08, 'sine'],
      [1318.5, 0.0, 0.34, 0.035, 'triangle'],
      [523.25, 0.36, 0.52, 0.085, 'sine'],
      [1046.5, 0.36, 0.42, 0.035, 'triangle']
    ],
    yum: [
      [440.0, 0.0, 0.11, 0.06, 'triangle', 554.37],
      [554.37, 0.12, 0.11, 0.06, 'triangle', 659.25],
      [659.25, 0.24, 0.22, 0.07, 'sine', 783.99]
    ],
    slide: [
      [880.0, 0.0, 0.58, 0.06, 'sine', 293.66],
      [659.25, 0.05, 0.5, 0.035, 'triangle', 220.0]
    ],
    iceMagic: [
      [1046.5, 0.0, 0.16, 0.045, 'sine', 1318.5],
      [1318.5, 0.08, 0.18, 0.045, 'triangle', 1567.98],
      [1567.98, 0.16, 0.24, 0.05, 'sine', 2093.0],
      [2093.0, 0.25, 0.34, 0.04, 'sine']
    ],
    xrayScan: [
      [587.33, 0.0, 0.14, 0.04, 'sine', 880.0],
      [880.0, 0.12, 0.14, 0.04, 'triangle', 1174.66],
      [740.0, 0.24, 0.18, 0.04, 'sine', 987.77],
      [1318.5, 0.38, 0.22, 0.035, 'sine']
    ],
    bombThrow: [
      [320.0, 0.0, 0.11, 0.04, 'triangle', 520.0],
      [520.0, 0.1, 0.14, 0.04, 'sine', 240.0],
      [280.0, 0.22, 0.08, 0.03, 'triangle', 180.0]
    ],
    smokePop: [
      [160.0, 0.0, 0.18, 0.075, 'sawtooth', 58.0],
      [240.0, 0.02, 0.16, 0.055, 'triangle', 92.0],
      [523.25, 0.12, 0.18, 0.038, 'sine', 659.25],
      [659.25, 0.2, 0.22, 0.032, 'sine', 783.99]
    ],
    wandCast: [
      [523.25, 0.0, 0.14, 0.038, 'sine', 659.25],
      [659.25, 0.07, 0.15, 0.038, 'triangle', 783.99],
      [783.99, 0.14, 0.16, 0.04, 'sine', 1046.5],
      [1046.5, 0.21, 0.22, 0.042, 'sine', 1318.5],
      [1318.5, 0.28, 0.28, 0.036, 'triangle']
    ],
    transfigurePop: [
      [220.0, 0.0, 0.16, 0.06, 'triangle', 96.0],
      [783.99, 0.06, 0.16, 0.04, 'sine', 1174.66],
      [1174.66, 0.14, 0.18, 0.038, 'sine', 1567.98],
      [1567.98, 0.22, 0.24, 0.032, 'triangle']
    ],
    milkSip: [
      [392.0, 0.0, 0.12, 0.045, 'sine', 493.88],
      [523.25, 0.14, 0.14, 0.048, 'sine', 659.25],
      [659.25, 0.3, 0.2, 0.045, 'triangle', 783.99]
    ],
    brushTeeth: [
      [620.0, 0.0, 0.08, 0.032, 'triangle', 860.0],
      [860.0, 0.09, 0.08, 0.032, 'triangle', 640.0],
      [660.0, 0.18, 0.08, 0.032, 'triangle', 920.0],
      [920.0, 0.27, 0.08, 0.032, 'triangle', 700.0],
      [1046.5, 0.38, 0.22, 0.045, 'sine', 1318.5]
    ],
    lullabyChime: [
      [523.25, 0.0, 0.34, 0.045, 'sine'],
      [659.25, 0.24, 0.34, 0.045, 'sine'],
      [783.99, 0.48, 0.42, 0.045, 'sine'],
      [1046.5, 0.74, 0.65, 0.04, 'sine']
    ],
    hairSwing: [
      [392.0, 0.0, 0.22, 0.045, 'sine', 659.25],
      [659.25, 0.18, 0.28, 0.05, 'triangle', 987.77],
      [880.0, 0.46, 0.26, 0.045, 'sine', 587.33],
      [783.99, 0.74, 0.3, 0.055, 'sine', 1046.5]
    ],
    dreamTransform: [
      [587.33, 0.0, 0.12, 0.042, 'sine', 880.0],
      [880.0, 0.08, 0.14, 0.042, 'triangle', 1174.66],
      [1318.5, 0.16, 0.24, 0.048, 'sine', 1567.98]
    ],
    gemPlace: [
      [523.25, 0.0, 0.16, 0.055, 'triangle'],
      [659.25, 0.1, 0.18, 0.055, 'sine'],
      [783.99, 0.2, 0.2, 0.058, 'sine'],
      [1046.5, 0.3, 0.32, 0.06, 'sine'],
      [1318.5, 0.44, 0.42, 0.05, 'triangle']
    ],
    rainbowBeam: [
      [523.25, 0.0, 0.12, 0.04, 'sine', 659.25],
      [659.25, 0.08, 0.12, 0.04, 'sine', 783.99],
      [783.99, 0.16, 0.14, 0.042, 'triangle', 1046.5],
      [1046.5, 0.24, 0.28, 0.048, 'sine', 1567.98]
    ],
    sleepMagic: [
      [659.25, 0.0, 0.22, 0.042, 'sine', 783.99],
      [783.99, 0.09, 0.24, 0.042, 'triangle', 987.77],
      [987.77, 0.18, 0.28, 0.044, 'sine', 1174.66],
      [1318.5, 0.28, 0.36, 0.04, 'sine', 1046.5]
    ],
    scooterGlide: [
      [293.66, 0.0, 0.14, 0.04, 'triangle', 440.0],
      [440.0, 0.11, 0.16, 0.045, 'sine', 587.33],
      [587.33, 0.23, 0.22, 0.048, 'sine', 783.99]
    ],
    gearSpin: [
      [330.0, 0.0, 0.08, 0.036, 'triangle', 392.0],
      [392.0, 0.09, 0.08, 0.036, 'triangle', 493.88],
      [493.88, 0.18, 0.09, 0.04, 'triangle', 659.25],
      [659.25, 0.28, 0.14, 0.045, 'sine', 880.0],
      [1046.5, 0.42, 0.26, 0.05, 'sine']
    ],
    dogBark: [
      [360.0, 0.0, 0.09, 0.055, 'triangle', 480.0],
      [480.0, 0.05, 0.08, 0.045, 'sawtooth', 310.0],
      [390.0, 0.16, 0.1, 0.055, 'triangle', 520.0],
      [520.0, 0.21, 0.09, 0.045, 'sawtooth', 330.0]
    ],
    boingJump: [
      [246.94, 0.0, 0.12, 0.05, 'sine', 587.33],
      [587.33, 0.1, 0.16, 0.05, 'triangle', 880.0],
      [880.0, 0.24, 0.14, 0.04, 'sine', 783.99]
    ]
  };

  function getSpeakerCues() {
    const cues = {};
    Object.keys(SPEAKERS).forEach(function (k) {
      if (SPEAKERS[k].cue) cues[k] = SPEAKERS[k].cue;
    });
    return cues;
  }

  window.LydiaGame.Content.CharactersMeta = {
    SPEAKERS: SPEAKERS,
    STORY_SFX: STORY_SFX,
    LYDIA_SKINS: LYDIA_SKINS,
    DEFAULT_LYDIA_SKIN: DEFAULT_LYDIA_SKIN,
    VOICE_MANIFEST: {},
    hashDialogueContent: hashDialogueContent,
    voiceIdToPath: voiceIdToPath,
    collectVoiceIds: collectVoiceIds,
    buildVoiceManifest: buildVoiceManifest,
    getSpeakerCues: getSpeakerCues
  };
})();
