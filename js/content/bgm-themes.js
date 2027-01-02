(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  function addPadChord(notes, step, midis, dur, vel) {
    for (let i = 0; i < midis.length; i++) {
      notes.push([step, midis[i], dur, 'pad', vel]);
    }
  }

  function addLine(notes, items, voice, defaultVel) {
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      notes.push([it[0], it[1], it[2], voice, it[3] != null ? it[3] : defaultVel]);
    }
  }

  // 1. Level 1 — Morning at Home (C Major gentle 3/4 waltz, 104 BPM, 8 bars = 48 eighth steps)
  const morningNotes = [];
  const morningChords = [
    [0, [48, 52, 55, 59], 36],   // Cmaj7 (bar 1)
    [6, [45, 52, 55, 60], 45],   // Am7   (bar 2)
    [12, [41, 48, 52, 57], 41],  // Fmaj7 (bar 3)
    [18, [43, 47, 53, 55], 43],  // G7    (bar 4)
    [24, [48, 52, 55, 59], 36],  // Cmaj7 (bar 5)
    [30, [40, 47, 50, 55], 40],  // Em7   (bar 6)
    [36, [41, 45, 50, 55], 38],  // Dm7/F (bar 7)
    [42, [43, 47, 53, 55], 43]   // G7    (bar 8)
  ];
  morningChords.forEach(function (ch) {
    addPadChord(morningNotes, ch[0], ch[1], 5.8, 0.14);
    morningNotes.push([ch[0], ch[2], 1.8, 'pizz', 0.24]);
    morningNotes.push([ch[0] + 2, ch[2] + 7, 1.2, 'pizz', 0.13]);
    morningNotes.push([ch[0] + 4, ch[2] + 12, 1.2, 'pizz', 0.12]);
  });
  addLine(morningNotes, [
    [0, 72, 2], [2, 76, 2], [4, 79, 2],
    [6, 76, 3], [10, 72, 2],
    [12, 74, 2], [14, 76, 2], [16, 72, 2],
    [18, 71, 4], [22, 67, 2],
    [24, 72, 2], [26, 74, 2], [28, 76, 2],
    [30, 79, 3], [34, 76, 2],
    [36, 77, 2], [38, 76, 2], [40, 74, 2],
    [42, 74, 3], [46, 71, 2]
  ], 'celesta', 0.24);

  // 2. Level 2 — Campus Exploration (F Major curious 4/4 stroll, 112 BPM, 8 bars = 64 eighth steps)
  const campusNotes = [];
  const campusChords = [
    [0, [53, 57, 60], 41, 48],   // F
    [8, [52, 55, 60], 40, 48],   // C/E
    [16, [50, 53, 57], 38, 45],  // Dm
    [24, [46, 53, 58], 46, 53],  // Bb
    [32, [53, 57, 60], 41, 48],  // F
    [40, [50, 53, 57], 38, 45],  // Dm
    [48, [43, 50, 53, 58], 43, 50], // Gm7
    [56, [48, 52, 55, 58], 36, 43]  // C7
  ];
  campusChords.forEach(function (ch) {
    addPadChord(campusNotes, ch[0], ch[1], 7.4, 0.08);
    campusNotes.push([ch[0], ch[2], 1.4, 'pizz', 0.25]);
    campusNotes.push([ch[0] + 2, ch[3], 1.1, 'pizz', 0.16]);
    campusNotes.push([ch[0] + 4, ch[2], 1.4, 'pizz', 0.22]);
    campusNotes.push([ch[0] + 6, ch[3], 1.1, 'pizz', 0.15]);
  });
  addLine(campusNotes, [
    [0, 69, 1.5], [2, 72, 1.5], [4, 74, 1.5], [6, 72, 1.5],
    [8, 70, 2], [12, 67, 2], [14, 69, 1.5],
    [16, 65, 1.5], [18, 69, 1.5], [20, 72, 2], [22, 69, 1.5],
    [24, 70, 3], [28, 69, 2], [30, 67, 1.5],
    [32, 69, 1.5], [34, 72, 1.5], [36, 77, 2], [38, 76, 1.5],
    [40, 74, 2], [44, 69, 1.5], [46, 72, 1.5],
    [48, 70, 1.5], [50, 74, 1.5], [52, 72, 1.5], [54, 70, 1.5],
    [56, 69, 2], [60, 67, 2]
  ], 'marimba', 0.24);
  addLine(campusNotes, [
    [4, 81, 2], [14, 79, 2], [20, 77, 2], [30, 76, 2],
    [36, 81, 2], [46, 77, 2], [52, 79, 2], [60, 76, 3]
  ], 'celesta', 0.11);

  // 3. Level 3 — D8 School Day (G Major bright playful 4/4, 118 BPM, 8 bars = 64 eighth steps)
  const schoolNotes = [];
  const schoolChords = [
    [0, [55, 59, 62], 43, 50],   // G
    [8, [50, 54, 57], 38, 45],   // D
    [16, [52, 55, 59], 40, 47],  // Em
    [24, [48, 52, 55], 36, 43],  // C
    [32, [55, 59, 62], 43, 50],  // G
    [40, [52, 55, 59], 40, 47],  // Em
    [48, [45, 48, 52, 55], 45, 52], // Am7
    [56, [50, 54, 57, 60], 38, 45]  // D7
  ];
  schoolChords.forEach(function (ch) {
    addPadChord(schoolNotes, ch[0], ch[1], 7.4, 0.08);
    schoolNotes.push([ch[0], ch[2], 1.2, 'pizz', 0.24]);
    schoolNotes.push([ch[0] + 2, ch[3], 1.0, 'pizz', 0.15]);
    schoolNotes.push([ch[0] + 4, ch[2] + 12, 1.0, 'pizz', 0.14]);
    schoolNotes.push([ch[0] + 6, ch[3], 1.0, 'pizz', 0.15]);
  });
  addLine(schoolNotes, [
    [0, 71, 1.5], [2, 74, 1.5], [4, 79, 2], [6, 78, 1.5],
    [8, 76, 1.5], [10, 74, 1.5], [12, 69, 2], [14, 71, 1.5],
    [16, 71, 1.5], [18, 74, 1.5], [20, 76, 2], [22, 74, 1.5],
    [24, 72, 2], [26, 74, 1.5], [28, 72, 2], [30, 67, 1.5],
    [32, 71, 1.5], [34, 74, 1.5], [36, 79, 1.5], [38, 81, 1.5],
    [40, 79, 2], [44, 76, 1.5], [46, 74, 1.5],
    [48, 72, 1.5], [50, 76, 1.5], [52, 79, 2], [54, 76, 1.5],
    [56, 74, 2], [60, 78, 2]
  ], 'celesta', 0.22);
  addLine(schoolNotes, [
    [2, 67, 1.2], [6, 67, 1.2], [10, 66, 1.2], [14, 62, 1.2],
    [18, 64, 1.2], [22, 67, 1.2], [26, 64, 1.2], [30, 64, 1.2],
    [34, 67, 1.2], [38, 71, 1.2], [42, 67, 1.2], [46, 64, 1.2],
    [50, 69, 1.2], [54, 67, 1.2], [58, 66, 1.2], [62, 69, 1.2]
  ], 'marimba', 0.14);

  // 4. Level 3 — Sunset Dismissal (F Major warm golden-hour 3/4, 90 BPM, 8 bars = 48 eighth steps)
  const sunsetNotes = [];
  const sunsetChords = [
    [0, [53, 57, 60, 64], 41],   // Fmaj7
    [6, [52, 55, 57, 60], 45],   // Am7
    [12, [46, 53, 57, 58], 46],  // Bbmaj7
    [18, [48, 52, 55, 58], 48],  // C7
    [24, [50, 53, 57, 60], 38],  // Dm7
    [30, [46, 53, 57, 58], 46],  // Bbmaj7
    [36, [43, 50, 53, 58], 43],  // Gm7
    [42, [48, 52, 58, 62], 48]   // C9
  ];
  sunsetChords.forEach(function (ch) {
    addPadChord(sunsetNotes, ch[0], ch[1], 6.0, 0.17);
    sunsetNotes.push([ch[0], ch[2], 2.0, 'pizz', 0.18]);
    sunsetNotes.push([ch[0] + 3, ch[2] + 7, 1.4, 'pizz', 0.1]);
  });
  addLine(sunsetNotes, [
    [0, 76, 3], [4, 72, 2],
    [6, 72, 3], [10, 69, 2],
    [12, 74, 2], [14, 72, 2], [16, 69, 2],
    [18, 70, 4], [22, 67, 2],
    [24, 72, 3], [28, 74, 2],
    [30, 76, 2], [32, 74, 2], [34, 72, 2],
    [36, 70, 3], [40, 69, 2],
    [42, 67, 4], [46, 69, 2]
  ], 'celesta', 0.21);

  // 5. Level 4 — Special Magic Garden (C Major / Lydian bouncy PvZ-inspired 4/4, 116 BPM, 8 bars = 64 eighth steps)
  const magicNotes = [];
  const magicChords = [
    [0, [48, 52, 55, 59], 36, 43],   // Cmaj7
    [8, [48, 54, 57, 60], 38, 45],   // D/C -> playful Lydian lift
    [16, [45, 52, 55, 60], 45, 52],  // Am7
    [24, [41, 48, 52, 57], 41, 48],  // Fmaj7
    [32, [48, 52, 55, 59], 36, 43],  // Cmaj7
    [40, [43, 50, 55, 59], 43, 50],  // G
    [48, [41, 45, 50, 57], 38, 45],  // Dm7
    [56, [43, 47, 53, 55], 43, 50]   // G7
  ];
  magicChords.forEach(function (ch) {
    addPadChord(magicNotes, ch[0], ch[1], 7.4, 0.08);
    magicNotes.push([ch[0], ch[2], 1.2, 'pizz', 0.26]);
    magicNotes.push([ch[0] + 2, ch[3], 1.0, 'pizz', 0.16]);
    magicNotes.push([ch[0] + 4, ch[2], 1.2, 'pizz', 0.23]);
    magicNotes.push([ch[0] + 6, ch[3] + 5, 1.0, 'pizz', 0.15]);
  });
  addLine(magicNotes, [
    [0, 72, 1.5], [2, 76, 1.5], [4, 79, 1.5], [6, 84, 1.5],
    [8, 81, 2], [11, 79, 1.2], [12, 78, 2], [14, 79, 1.5],
    [16, 76, 1.5], [18, 72, 1.5], [20, 76, 2], [22, 79, 1.5],
    [24, 77, 2], [28, 76, 1.5], [30, 74, 1.5],
    [32, 72, 1.5], [34, 76, 1.5], [36, 79, 1.5], [38, 83, 1.5],
    [40, 81, 2], [44, 79, 1.5], [46, 76, 1.5],
    [48, 74, 1.5], [50, 77, 1.5], [52, 81, 2], [54, 79, 1.5],
    [56, 79, 2], [60, 76, 1.5], [62, 74, 1.5]
  ], 'marimba', 0.24);
  addLine(magicNotes, [
    [0, 84, 1.4], [6, 88, 1.4], [12, 86, 1.4], [18, 84, 1.4],
    [24, 81, 1.4], [30, 79, 1.4], [36, 84, 1.4], [42, 83, 1.4],
    [48, 81, 1.4], [54, 83, 1.4], [58, 86, 2.2]
  ], 'celesta', 0.14);

  // 6. Level 4 — Evening Home & Lullaby (D Major cozy 3/4 music-box lullaby, 84 BPM, 8 bars = 48 eighth steps)
  const eveningNotes = [];
  const eveningChords = [
    [0, [50, 54, 57, 61], 38],   // Dmaj7
    [6, [47, 54, 57, 62], 47],   // Bm7
    [12, [43, 50, 54, 59], 43],  // Gmaj7
    [18, [45, 52, 55, 57], 45],  // A7
    [24, [50, 54, 57, 61], 38],  // Dmaj7
    [30, [42, 49, 52, 57], 42],  // F#m7
    [36, [43, 47, 52, 57], 43],  // Gmaj7/Em7
    [42, [45, 49, 55, 57], 45]   // A7
  ];
  eveningChords.forEach(function (ch) {
    addPadChord(eveningNotes, ch[0], ch[1], 6.0, 0.16);
    eveningNotes.push([ch[0], ch[2], 2.2, 'pizz', 0.15]);
    eveningNotes.push([ch[0] + 3, ch[2] + 7, 1.5, 'pizz', 0.09]);
  });
  addLine(eveningNotes, [
    [0, 74, 2.5], [2, 78, 2], [4, 81, 2],
    [6, 78, 3.5], [10, 74, 2],
    [12, 76, 2], [14, 78, 2], [16, 74, 2],
    [18, 73, 4], [22, 69, 2],
    [24, 74, 2], [26, 76, 2], [28, 78, 2],
    [30, 81, 3.5], [34, 78, 2],
    [36, 79, 2], [38, 78, 2], [40, 76, 2],
    [42, 73, 3.5], [46, 74, 2]
  ], 'celesta', 0.21);

  // 7. Level 5 — Dream Wonderland (Eb Major / Lydian twinkling starry 4/4 adventure, 106 BPM, 8 bars = 64 eighth steps)
  const dreamNotes = [];
  const dreamChords = [
    [0, [51, 55, 58, 62], 39, 46],   // Ebmaj7
    [8, [53, 57, 60, 62], 41, 48],   // F/Eb Lydian shimmer
    [16, [48, 55, 58, 63], 48, 55],  // Cm7
    [24, [44, 51, 55, 60], 44, 51],  // Abmaj7
    [32, [51, 55, 58, 62], 39, 46],  // Ebmaj7
    [40, [46, 53, 58, 62], 46, 53],  // Bb
    [48, [44, 48, 53, 58], 44, 51],  // Abmaj7
    [56, [46, 50, 56, 58], 46, 53]   // Bb7
  ];
  dreamChords.forEach(function (ch) {
    addPadChord(dreamNotes, ch[0], ch[1], 7.6, 0.14);
    dreamNotes.push([ch[0], ch[2], 1.6, 'pizz', 0.19]);
    dreamNotes.push([ch[0] + 4, ch[3], 1.4, 'pizz', 0.14]);
  });
  addLine(dreamNotes, [
    [0, 75, 2], [2, 79, 1.5], [4, 82, 2], [6, 86, 2],
    [8, 84, 2.5], [12, 81, 2], [14, 82, 1.5],
    [16, 79, 2], [18, 75, 1.5], [20, 79, 2], [22, 82, 1.5],
    [24, 80, 3], [28, 79, 2], [30, 77, 1.5],
    [32, 75, 2], [34, 79, 1.5], [36, 82, 2], [38, 87, 2],
    [40, 86, 2.5], [44, 82, 2], [46, 79, 1.5],
    [48, 80, 2], [50, 84, 1.5], [52, 82, 2], [54, 79, 1.5],
    [56, 77, 3], [60, 82, 3]
  ], 'celesta', 0.22);
  addLine(dreamNotes, [
    [2, 70, 1.5], [6, 74, 1.5], [10, 72, 1.5], [14, 74, 1.5],
    [18, 70, 1.5], [22, 75, 1.5], [26, 72, 1.5], [30, 70, 1.5],
    [34, 70, 1.5], [38, 75, 1.5], [42, 74, 1.5], [46, 70, 1.5],
    [50, 72, 1.5], [54, 75, 1.5], [58, 74, 1.5], [62, 70, 1.5]
  ], 'marimba', 0.13);

  // 8. Level 6 — Saturday Space Park (D Major sunny playful bounce, 120 BPM, 8 bars = 64 eighth steps)
  const parkNotes = [];
  const parkChords = [
    [0, [50, 54, 57], 38, 45],   // D
    [8, [55, 59, 62], 43, 50],   // G
    [16, [52, 57, 61], 45, 52],  // A
    [24, [50, 54, 57], 38, 45],  // D
    [32, [47, 50, 54], 47, 54],  // Bm
    [40, [55, 59, 62], 43, 50],  // G
    [48, [52, 55, 59], 40, 47],  // Em
    [56, [52, 57, 61, 64], 45, 52] // A7
  ];
  parkChords.forEach(function (ch) {
    addPadChord(parkNotes, ch[0], ch[1], 7.4, 0.08);
    parkNotes.push([ch[0], ch[2], 1.2, 'pizz', 0.24]);
    parkNotes.push([ch[0] + 2, ch[3], 1.0, 'pizz', 0.15]);
    parkNotes.push([ch[0] + 4, ch[2] + 12, 1.0, 'pizz', 0.14]);
    parkNotes.push([ch[0] + 6, ch[3], 1.0, 'pizz', 0.15]);
  });
  addLine(parkNotes, [
    [0, 74, 1.5], [2, 78, 1.5], [4, 81, 2], [6, 78, 1.5],
    [8, 79, 2], [12, 74, 1.5], [14, 79, 1.5],
    [16, 81, 1.5], [18, 79, 1.5], [20, 76, 2], [22, 79, 1.5],
    [24, 78, 2.5], [28, 74, 2], [30, 76, 1.5],
    [32, 74, 1.5], [34, 78, 1.5], [36, 83, 2], [38, 81, 1.5],
    [40, 79, 2], [44, 78, 1.5], [46, 74, 1.5],
    [48, 76, 1.5], [50, 79, 1.5], [52, 81, 2], [54, 79, 1.5],
    [56, 76, 2], [60, 73, 2]
  ], 'celesta', 0.22);
  addLine(parkNotes, [
    [2, 66, 1.2], [6, 69, 1.2], [10, 67, 1.2], [14, 71, 1.2],
    [18, 69, 1.2], [22, 73, 1.2], [26, 69, 1.2], [30, 66, 1.2],
    [34, 71, 1.2], [38, 74, 1.2], [42, 71, 1.2], [46, 67, 1.2],
    [50, 67, 1.2], [54, 71, 1.2], [58, 69, 1.2], [62, 73, 1.2]
  ], 'marimba', 0.14);

  window.LydiaGame.Content.BgmThemes = {
    morning_home: {
      bpm: 104,
      stepDiv: 2,
      totalSteps: 48,
      notes: morningNotes
    },
    campus_explore: {
      bpm: 112,
      stepDiv: 2,
      totalSteps: 64,
      notes: campusNotes
    },
    school_day: {
      bpm: 118,
      stepDiv: 2,
      totalSteps: 64,
      notes: schoolNotes
    },
    sunset_home: {
      bpm: 90,
      stepDiv: 2,
      totalSteps: 48,
      notes: sunsetNotes
    },
    magic_garden: {
      bpm: 116,
      stepDiv: 2,
      totalSteps: 64,
      notes: magicNotes
    },
    evening_lullaby: {
      bpm: 84,
      stepDiv: 2,
      totalSteps: 48,
      notes: eveningNotes
    },
    dream_wonderland: {
      bpm: 106,
      stepDiv: 2,
      totalSteps: 64,
      notes: dreamNotes
    },
    saturday_park: {
      bpm: 120,
      stepDiv: 2,
      totalSteps: 64,
      notes: parkNotes
    },
    airport_sfo: {
      bpm: 114,
      stepDiv: 2,
      totalSteps: 64,
      notes: campusNotes
    },
    sky_flight: {
      bpm: 96,
      stepDiv: 2,
      totalSteps: 64,
      notes: dreamNotes
    },
    summer_jilin: {
      bpm: 116,
      stepDiv: 2,
      totalSteps: 64,
      notes: parkNotes
    }
  };
})();
