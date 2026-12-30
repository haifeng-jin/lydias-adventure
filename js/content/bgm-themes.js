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
    }
  };
})();
