(function () {
  window.LydiaGame = window.LydiaGame || {};

  const L1Data = window.LydiaGame.Level1Data;
  const L2Data = window.LydiaGame.Level2Data;
  const L1Renderer = window.LydiaGame.Renderer;
  const L2Renderer = window.LydiaGame.RendererLevel2;
  const AudioFX = window.LydiaGame.Audio;

  const AVATARS = {
    lydia:
      '<svg viewBox="0 0 72 72">' +
      '<circle cx="17" cy="24" r="9" fill="#3a2a2e" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="55" cy="24" r="9" fill="#3a2a2e" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="22" cy="30" r="3.4" fill="#f2b84b"/>' +
      '<circle cx="50" cy="30" r="3.4" fill="#f2b84b"/>' +
      '<circle cx="36" cy="39" r="24" fill="#3a2a2e" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="36" cy="41" r="19" fill="#ffe0c7" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M16 38 Q30 14 56 32 Q46 39 36 34 Q26 39 16 38 Z" fill="#3a2a2e"/>' +
      '<rect x="44" y="29" width="9" height="4" rx="2" fill="#f2b84b" stroke="#3b2e35" stroke-width="1"/>' +
      '<ellipse cx="26" cy="46" rx="4" ry="2.6" fill="#eb867c" opacity="0.45"/>' +
      '<ellipse cx="46" cy="46" rx="4" ry="2.6" fill="#eb867c" opacity="0.45"/>' +
      '<circle cx="29" cy="41" r="2.8" fill="#3b2e35"/>' +
      '<circle cx="43" cy="41" r="2.8" fill="#3b2e35"/>' +
      '<path d="M31 48 Q36 53 41 48" fill="none" stroke="#c45e53" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M21 68 Q22 57 36 57 Q50 57 51 68 Z" fill="#e06d53" stroke="#3b2e35" stroke-width="2"/>' +
      '</svg>',
    mom:
      '<svg viewBox="0 0 72 72">' +
      '<ellipse cx="36" cy="40" rx="24" ry="26" fill="#3d2c31" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="36" cy="39" r="19" fill="#fde0c8" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M16 35 Q34 12 56 33 Q44 37 32 32 Q23 36 16 35 Z" fill="#3d2c31"/>' +
      '<ellipse cx="26" cy="45" rx="4" ry="2.5" fill="#e88880" opacity="0.38"/>' +
      '<ellipse cx="46" cy="45" rx="4" ry="2.5" fill="#e88880" opacity="0.38"/>' +
      '<circle cx="29" cy="40" r="2.6" fill="#3b2e35"/>' +
      '<circle cx="43" cy="40" r="2.6" fill="#3b2e35"/>' +
      '<path d="M30 47 Q36 53 42 47" fill="none" stroke="#b95a50" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M19 68 Q20 56 36 56 Q52 56 53 68 Z" fill="#6f9e85" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M30 57 L36 68 L42 57 Z" fill="#fbf5e8"/>' +
      '</svg>',
    teacher:
      '<svg viewBox="0 0 72 72">' +
      '<circle cx="22" cy="18" r="9" fill="#33252a" stroke="#3b2e35" stroke-width="2"/>' +
      '<ellipse cx="36" cy="39" rx="23" ry="24" fill="#33252a" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="36" cy="40" r="19" fill="#fde0c8" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M16 36 Q35 14 55 34 Q44 37 32 33 Q22 36 16 36 Z" fill="#33252a"/>' +
      '<circle cx="29" cy="40" r="6" fill="none" stroke="#6c523e" stroke-width="1.9"/>' +
      '<circle cx="43" cy="40" r="6" fill="none" stroke="#6c523e" stroke-width="1.9"/>' +
      '<circle cx="29" cy="40" r="2.3" fill="#3b2e35"/>' +
      '<circle cx="43" cy="40" r="2.3" fill="#3b2e35"/>' +
      '<path d="M30 48 Q36 53 42 48" fill="none" stroke="#b95a50" stroke-width="2.1" stroke-linecap="round"/>' +
      '<path d="M18 68 Q20 56 36 56 Q52 56 54 68 Z" fill="#5a789c" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M27 56 L36 68 L45 56" fill="none" stroke="#fbf1dc" stroke-width="4"/>' +
      '</svg>',
    friend:
      '<svg viewBox="0 0 72 72">' +
      '<circle cx="36" cy="40" r="22" fill="#402e2f" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="36" cy="42" r="18" fill="#ffe0c7" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M16 28 Q36 12 56 28 Z" fill="#5d86ad" stroke="#3b2e35" stroke-width="2"/>' +
      '<rect x="12" y="27" width="28" height="6" rx="3" fill="#5d86ad" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<circle cx="29" cy="41" r="2.7" fill="#3b2e35"/>' +
      '<circle cx="43" cy="41" r="2.7" fill="#3b2e35"/>' +
      '<path d="M30 49 Q36 54 42 49" fill="none" stroke="#c45e53" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M20 68 Q22 57 36 57 Q50 57 52 68 Z" fill="#f6d27a" stroke="#3b2e35" stroke-width="2"/>' +
      '</svg>',
    sonali:
      '<svg viewBox="0 0 72 72">' +
      '<ellipse cx="36" cy="42" rx="25" ry="26" fill="#241a1d" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="36" cy="40" r="19" fill="#c6895f" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M16 36 Q35 12 55 34 Q44 37 32 33 Q22 36 16 36 Z" fill="#241a1d"/>' +
      '<circle cx="36" cy="31" r="2" fill="#c94c4c"/>' +
      '<circle cx="29" cy="40" r="2.5" fill="#3b2e35"/>' +
      '<circle cx="43" cy="40" r="2.5" fill="#3b2e35"/>' +
      '<path d="M30 48 Q36 53 42 48" fill="none" stroke="#6c2d35" stroke-width="2.1" stroke-linecap="round"/>' +
      '<path d="M18 68 Q20 56 36 56 Q52 56 54 68 Z" fill="#9b5b82" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M25 56 Q36 64 47 56" fill="none" stroke="#f2b84b" stroke-width="5"/>' +
      '</svg>',
    yuanyuan:
      '<svg viewBox="0 0 72 72">' +
      '<circle cx="17" cy="26" r="9" fill="#332429" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="55" cy="26" r="9" fill="#332429" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="22" cy="31" r="3.4" fill="#f49bb4"/>' +
      '<circle cx="50" cy="31" r="3.4" fill="#f49bb4"/>' +
      '<circle cx="36" cy="39" r="23" fill="#332429" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="36" cy="41" r="19" fill="#ffe0c7" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M16 37 Q36 14 56 37 Q44 40 36 35 Q26 40 16 37 Z" fill="#332429"/>' +
      '<circle cx="29" cy="41" r="2.7" fill="#3b2e35"/>' +
      '<circle cx="43" cy="41" r="2.7" fill="#3b2e35"/>' +
      '<path d="M31 48 Q36 53 41 48" fill="none" stroke="#c45e53" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M21 68 Q22 57 36 57 Q50 57 51 68 Z" fill="#5fb3a9" stroke="#3b2e35" stroke-width="2"/>' +
      '</svg>',
    joyce:
      '<svg viewBox="0 0 72 72">' +
      '<rect x="14" y="38" width="9" height="22" rx="4" fill="#3b292e" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<rect x="49" y="38" width="9" height="22" rx="4" fill="#3b292e" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<circle cx="36" cy="39" r="23" fill="#3b292e" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="36" cy="41" r="19" fill="#ffe0c7" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M16 37 Q36 14 56 37 Q44 40 36 35 Q26 40 16 37 Z" fill="#3b292e"/>' +
      '<path d="M18 29 Q36 16 54 29" fill="none" stroke="#f2b84b" stroke-width="4.5"/>' +
      '<circle cx="29" cy="41" r="2.7" fill="#3b2e35"/>' +
      '<circle cx="43" cy="41" r="2.7" fill="#3b2e35"/>' +
      '<path d="M31 48 Q36 53 41 48" fill="none" stroke="#c45e53" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M21 68 Q22 57 36 57 Q50 57 51 68 Z" fill="#9e8ac7" stroke="#3b2e35" stroke-width="2"/>' +
      '</svg>',
    hint:
      '<svg viewBox="0 0 72 72">' +
      '<circle cx="36" cy="36" r="26" fill="#f7de9c" stroke="#c98c24" stroke-width="3"/>' +
      '<path d="M36 16 L40.5 29.5 L54 34 L40.5 38.5 L36 52 L31.5 38.5 L18 34 L31.5 29.5 Z" fill="#fffaf0" stroke="#c98c24" stroke-width="2"/>' +
      '</svg>'
  };

  const HUD_ICONS = {
    backpack:
      '<svg viewBox="0 0 40 40"><path d="M14 11 C14 6, 26 6, 26 11" fill="none" stroke="#5b3d35" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="8" y="11" width="24" height="23" rx="8" fill="#e06d53" stroke="#5b3d35" stroke-width="2.2"/>' +
      '<rect x="12" y="22" width="16" height="9" rx="4" fill="#fbf5e8" stroke="#5b3d35" stroke-width="1.8"/>' +
      '<circle cx="20" cy="26.5" r="3" fill="#f2b84b"/></svg>',
    lunch:
      '<svg viewBox="0 0 40 40"><path d="M13 13 C13 8, 27 8, 27 13" fill="none" stroke="#476657" stroke-width="2.8" stroke-linecap="round"/>' +
      '<rect x="7" y="13" width="26" height="20" rx="6" fill="#7ab093" stroke="#364f43" stroke-width="2.2"/>' +
      '<rect x="7" y="13" width="26" height="8" rx="4" fill="#9ac9ae" stroke="#364f43" stroke-width="2"/>' +
      '<circle cx="20" cy="26" r="3.5" fill="#e06d53"/></svg>',
    classroom:
      '<svg viewBox="0 0 40 40"><rect x="6" y="10" width="28" height="22" rx="4" fill="#e07a5f" stroke="#3b2e35" stroke-width="2"/>' +
      '<rect x="12" y="15" width="16" height="10" rx="2" fill="#fbf5e8"/>' +
      '<text x="20" y="23" font-size="9" font-weight="bold" text-anchor="middle" fill="#3b2e35">D8</text></svg>',
    paper:
      '<svg viewBox="0 0 40 40"><rect x="9" y="7" width="22" height="26" rx="3" fill="#fffdf8" stroke="#3b2e35" stroke-width="2"/>' +
      '<line x1="13" y1="15" x2="27" y2="15" stroke="#c8b8a2" stroke-width="2"/>' +
      '<line x1="13" y1="21" x2="25" y2="21" stroke="#c8b8a2" stroke-width="2"/></svg>',
    crayons:
      '<svg viewBox="0 0 40 40"><rect x="8" y="16" width="24" height="16" rx="4" fill="#f2b84b" stroke="#3b2e35" stroke-width="2"/>' +
      '<rect x="11" y="9" width="4" height="9" fill="#e06d53" stroke="#3b2e35" stroke-width="1"/>' +
      '<rect x="18" y="7" width="4" height="11" fill="#6f9e85" stroke="#3b2e35" stroke-width="1"/>' +
      '<rect x="25" y="10" width="4" height="8" fill="#5d86ad" stroke="#3b2e35" stroke-width="1"/></svg>',
    artwork:
      '<svg viewBox="0 0 40 40"><rect x="7" y="6" width="26" height="28" rx="3" fill="#cfeaf7" stroke="#9c6e46" stroke-width="2.5"/>' +
      '<line x1="20" y1="31" x2="20" y2="18" stroke="#3f7d47" stroke-width="3"/>' +
      '<circle cx="20" cy="17" r="7" fill="#f2b84b"/><circle cx="20" cy="17" r="3.5" fill="#784e30"/></svg>',
    sandwich:
      '<svg viewBox="0 0 40 40"><rect x="8" y="14" width="24" height="16" rx="5" fill="#f8e6b8" stroke="#3b2e35" stroke-width="2"/>' +
      '<rect x="8" y="20" width="24" height="4" fill="#e06d53"/></svg>',
    toy:
      '<svg viewBox="0 0 40 40"><rect x="9" y="10" width="8" height="22" rx="3" fill="#e06d53" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M16 14 L32 30 L26 32 L14 18 Z" fill="#f2b84b" stroke="#3b2e35" stroke-width="2"/></svg>',
    ball:
      '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="#fffaf0" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M20 7 A13 13 0 0 1 33 20 L20 20 Z" fill="#e06d53"/>' +
      '<path d="M7 20 A13 13 0 0 0 20 33 L20 20 Z" fill="#5d86ad"/></svg>'
  };

  let canvas = null;
  let ctx = null;
  let dom = {};
  let state = null;
  let lastTimestamp = 0;
  let elapsedTime = 0;
  let rafId = null;
  let lastRenderedAvatarSpeaker = '';
  let lastHudSignature = '';
  let dialogueSeq = 0;

  function activeData() {
    return state.level === 2 ? L2Data : L1Data;
  }

  function activeRenderer() {
    return state.level === 2 ? L2Renderer : L1Renderer;
  }

  function createInitialState(level) {
    const lv = level === 2 ? 2 : 1;
    return {
      level: lv,
      phase: 'title',
      currentRoom: lv === 2 ? 'dropoff' : 'bedroom',
      visitedRooms: lv === 2 ? { dropoff: true } : { bedroom: true, kitchen: false, garage: false },
      inventory: { backpack: false, lunch: false },
      l2: {
        stage: 'maze',
        holding: { backpack: true, lunch: true, paper: false, crayons: false, artwork: false, ball: false },
        cubbyHasBackpack: false,
        shelfHasLunch: false,
        wallHasArtwork: false,
        lunchEaten: false,
        playedToy: false,
        helpedFriend: false,
        enteredD7: false,
        enteredD8: false,
        teacherInD8: true,
        teacherOnPlayground: false,
        teacherPlaygroundX: 115,
        teacherWalkingToPlayground: false,
        teacherWalkingBackToD8: false,
        teacherWalkPhase: 0,
        teacherStepTimer: 0,
        dropoffCarVisible: true,
        dropoffCarDeparting: false,
        dropoffCheckedThisVisit: false,
        carOffsetX: 0
      },
      lydia: {
        x: lv === 2 ? 320 : 350,
        y: L1Data.WALK_Y,
        targetX: lv === 2 ? 320 : 350,
        faceDir: 1,
        animState: 'idle',
        animTimer: 0,
        walkPhase: 0,
        stepTimer: 0,
        pendingAction: null
      },
      momPose: 'idle',
      teacherPose: 'wave',
      garageVisited: false,
      garageCheckedThisVisit: false,
      dialogue: {
        queue: [],
        index: 0,
        seqId: 0,
        speaker: 'lydia',
        fullText: '选择第一关或第二关，陪 Lydia 一起开始今天的上学冒险吧！',
        shownChars: 999,
        charTimer: 0,
        blocking: false,
        waitingForVoice: false,
        autoAdvanceTimer: null,
        onComplete: null
      },
      hoveredHotspotId: null,
      hintTimer: 0,
      tapRipple: null,
      particles: [],
      transition: {
        active: false,
        alpha: 0,
        dir: 1,
        targetRoom: null,
        targetSpawnX: 0,
        targetFaceDir: 1
      },
      ending: {
        stage: null,
        timer: 0,
        carOffsetX: 0,
        doorOpen: 0,
        headlightsOn: false,
        puffTimer: 0
      },
      stats: {
        startTime: Date.now(),
        roomChanges: 0,
        inspections: 0
      }
    };
  }

  function cacheDom() {
    dom = {
      roomBadge: document.getElementById('room-badge'),
      roomMap: document.getElementById('room-map'),
      inventoryTray: document.getElementById('inventory-tray'),
      btnLevels: document.getElementById('btn-levels'),
      btnHint: document.getElementById('btn-hint'),
      btnAudio: document.getElementById('btn-audio'),
      btnRestart: document.getElementById('btn-restart'),
      canvas: document.getElementById('game-canvas'),
      overlayStart: document.getElementById('overlay-start'),
      btnStartL1: document.getElementById('btn-start-l1'),
      btnStartL2: document.getElementById('btn-start-l2'),
      overlayComplete: document.getElementById('overlay-complete'),
      completeTitle: document.getElementById('complete-title'),
      completeDesc: document.getElementById('complete-desc'),
      completeItems: document.getElementById('complete-items'),
      completeStats: document.getElementById('complete-stats'),
      btnNextLevel: document.getElementById('btn-next-level'),
      btnReplay: document.getElementById('btn-replay'),
      btnBackLevels: document.getElementById('btn-back-levels'),
      dialogueBox: document.getElementById('dialogue-box'),
      dialogueAvatar: document.getElementById('dialogue-avatar'),
      dialogueSpeaker: document.getElementById('dialogue-speaker'),
      dialogueText: document.getElementById('dialogue-text'),
      dialogueNext: document.getElementById('dialogue-next')
    };
    canvas = dom.canvas;
    ctx = canvas ? canvas.getContext('2d') : null;
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(L1Data.WIDTH * dpr);
    canvas.height = Math.round(L1Data.HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getCurrentHudSlots() {
    if (state.level === 2) {
      return L2Data.getHudSlots(state);
    }
    return [
      { id: 'slot-backpack', iconType: 'backpack', label: '书包', collected: state.inventory.backpack },
      { id: 'slot-lunch', iconType: 'lunch', label: '午饭', collected: state.inventory.lunch }
    ];
  }

  function getCurrentRoomMapItems() {
    if (state.level === 2) {
      return L2Data.roomMapOrder;
    }
    return [
      { id: 'bedroom', label: '卧室' },
      { id: 'kitchen', label: '厨房' },
      { id: 'garage', label: '车库' }
    ];
  }

  function syncHud() {
    const Data = activeData();
    const room = Data.rooms[state.currentRoom];
    if (dom.roomBadge && room) {
      dom.roomBadge.textContent = room.name;
    }

    if (dom.roomMap) {
      const mapItems = getCurrentRoomMapItems();
      const mappedCurrent = state.level === 2 ? L2Data.getRoomMapId(state.currentRoom) : state.currentRoom;
      dom.roomMap.innerHTML = mapItems
        .map(function (item, idx) {
          const isCurrent = item.id === mappedCurrent;
          const isVisited = Boolean(state.visitedRooms[item.id]);
          const cls = 'room-pill' + (isCurrent ? ' is-current' : '') + (isVisited ? ' is-visited' : '');
          const arrow = idx < mapItems.length - 1 ? '<span class="room-arrow" aria-hidden="true">›</span>' : '';
          return '<span class="' + cls + '" data-room="' + item.id + '">' + item.label + '</span>' + arrow;
        })
        .join('');
    }

    if (dom.inventoryTray) {
      const slots = getCurrentHudSlots();
      const sig = JSON.stringify(slots);
      if (sig !== lastHudSignature) {
        const prevMap = {};
        const prevNodes = dom.inventoryTray.querySelectorAll('.inv-slot');
        for (let i = 0; i < prevNodes.length; i++) {
          prevMap[prevNodes[i].id] = prevNodes[i].classList.contains('is-collected');
        }
        dom.inventoryTray.innerHTML = slots
          .map(function (s) {
            const cls = 'inv-slot' + (s.collected ? ' is-collected' : '');
            const icon = HUD_ICONS[s.iconType] || '';
            return (
              '<div id="' + s.id + '" class="' + cls + '" aria-label="' + s.label + (s.collected ? '：已完成' : '：未完成') + '">' +
              '<span class="inv-icon" aria-hidden="true">' + icon + '</span>' +
              '<span class="inv-label">' + s.label + '</span>' +
              '<span class="inv-check" aria-hidden="true">✓</span>' +
              '</div>'
            );
          })
          .join('');
        // Animate any slot that just transitioned from uncollected -> collected
        slots.forEach(function (s) {
          if (s.collected && prevMap[s.id] === false) {
            const el = document.getElementById(s.id);
            if (el) {
              void el.offsetWidth;
              el.classList.add('just-picked');
            }
          }
        });
        lastHudSignature = sig;
      }
    }

    if (dom.btnAudio) {
      dom.btnAudio.textContent = AudioFX.isMuted() ? '🔇' : '🔊';
    }
    if (dom.btnHint) {
      dom.btnHint.classList.toggle('is-active', state.hintTimer > 0);
    }
  }

  function updateDialogueDom() {
    const Data = activeData();
    const d = state.dialogue;
    const meta = Data.speakerMeta[d.speaker] || L2Data.speakerMeta[d.speaker] || L1Data.speakerMeta.lydia;

    if (dom.dialogueSpeaker) {
      dom.dialogueSpeaker.textContent = meta.name;
    }
    if (dom.dialogueBox) {
      dom.dialogueBox.classList.toggle('is-blocking', Boolean(d.blocking));
      dom.dialogueBox.classList.remove('speaker-lydia', 'speaker-mom', 'speaker-teacher', 'speaker-friend', 'speaker-sonali', 'speaker-yuanyuan', 'speaker-joyce', 'speaker-hint');
      dom.dialogueBox.classList.add(meta.cssClass);
    }
    if (dom.dialogueAvatar && lastRenderedAvatarSpeaker !== d.speaker) {
      dom.dialogueAvatar.innerHTML = AVATARS[d.speaker] || AVATARS.lydia;
      lastRenderedAvatarSpeaker = d.speaker;
    }
    if (dom.dialogueText) {
      dom.dialogueText.textContent = d.fullText.slice(0, Math.floor(d.shownChars));
    }
    if (dom.dialogueNext) {
      const finished = d.shownChars >= d.fullText.length;
      const hasMore = d.index < d.queue.length - 1;
      const autoActive = Boolean(d.waitingForVoice || d.autoAdvanceTimer !== null);
      const showNext = Boolean(d.blocking && (hasMore && autoActive || finished));
      dom.dialogueNext.classList.toggle('is-hidden', !showNext);
      if (showNext) {
        if (hasMore) {
          dom.dialogueNext.textContent = autoActive ? '连续播放中 · 点击跳过 ▸' : '点击继续 ▸';
        } else {
          dom.dialogueNext.textContent = autoActive ? '点击跳过 ▸' : '点击关闭 ▸';
        }
      }
    }
  }

  function setPassiveDialogue(speaker, text) {
    dialogueSeq += 1;
    state.dialogue = {
      queue: [],
      index: 0,
      seqId: dialogueSeq,
      speaker: speaker,
      fullText: text,
      shownChars: text.length,
      charTimer: 0,
      blocking: false,
      waitingForVoice: false,
      autoAdvanceTimer: null,
      onComplete: null
    };
    updateDialogueDom();
  }

  function playCurrentDialogueLine() {
    const d = state.dialogue;
    const line = d.queue[d.index];
    if (!line) {
      finishDialogueQueue();
      return;
    }
    const mySeq = d.seqId;
    const myIndex = d.index;
    d.speaker = line.speaker || 'lydia';
    d.fullText = line.text || '';
    d.shownChars = 0;
    d.charTimer = 0;
    d.waitingForVoice = false;
    d.autoAdvanceTimer = null;

    if (line.voiceId && !AudioFX.isMuted()) {
      const started = AudioFX.playVoice(line.voiceId, function (info) {
        if (!state.dialogue.blocking || state.dialogue.seqId !== mySeq || state.dialogue.index !== myIndex) {
          return;
        }
        state.dialogue.waitingForVoice = false;
        state.dialogue.shownChars = state.dialogue.fullText.length;
        const endedNaturally = Boolean(info && info.endedNaturally);
        if (state.dialogue.index < state.dialogue.queue.length - 1) {
          state.dialogue.autoAdvanceTimer = endedNaturally ? 0.35 : 1.4;
        } else if (endedNaturally) {
          state.dialogue.autoAdvanceTimer = 0.45;
        }
        updateDialogueDom();
      });
      if (started) {
        d.waitingForVoice = true;
      }
    } else {
      AudioFX.playDialogueCue(d.speaker);
    }
    updateDialogueDom();
  }

  function finishDialogueQueue() {
    const d = state.dialogue;
    const callback = d.onComplete;
    dialogueSeq += 1;
    d.seqId = dialogueSeq;
    d.blocking = false;
    d.onComplete = null;
    d.waitingForVoice = false;
    d.autoAdvanceTimer = null;
    AudioFX.stopVoice();
    updateDialogueDom();
    if (typeof callback === 'function') {
      callback();
    }
  }

  function startDialogue(lines, onComplete) {
    if (!lines || lines.length === 0) {
      if (typeof onComplete === 'function') onComplete();
      return;
    }
    dialogueSeq += 1;
    state.dialogue = {
      queue: lines.slice(),
      index: 0,
      seqId: dialogueSeq,
      speaker: lines[0].speaker || 'lydia',
      fullText: lines[0].text || '',
      shownChars: 0,
      charTimer: 0,
      blocking: true,
      waitingForVoice: false,
      autoAdvanceTimer: null,
      onComplete: onComplete || null
    };
    const voiceIds = lines
      .map(function (l) {
        return l && l.voiceId;
      })
      .filter(Boolean);
    if (voiceIds.length > 0 && typeof AudioFX.prefetchVoices === 'function') {
      AudioFX.prefetchVoices(voiceIds);
    }
    state.lydia.targetX = state.lydia.x;
    if (state.lydia.animState === 'walk') {
      state.lydia.animState = 'idle';
    }
    playCurrentDialogueLine();
  }

  function advanceDialogue() {
    const d = state.dialogue;
    if (!d.blocking) return;
    if (d.shownChars < d.fullText.length && !d.waitingForVoice) {
      d.shownChars = d.fullText.length;
      updateDialogueDom();
      return;
    }
    if (d.index < d.queue.length - 1) {
      d.index += 1;
      playCurrentDialogueLine();
      return;
    }
    finishDialogueQueue();
  }

  function spawnPickupParticles(x, y, colors) {
    const cols = colors || ['#ffe382', '#fff7d2', '#f2b84b', '#e06d53', '#9ac9ae'];
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + Math.random() * 0.25;
      const spd = 65 + Math.random() * 115;
      state.particles.push({
        kind: 'star',
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: 7 + Math.random() * 7,
        life: 0.72 + Math.random() * 0.28,
        maxLife: 1.0,
        color: cols[i % cols.length]
      });
    }
  }

  function spawnCarPuff(x, y) {
    state.particles.push({
      kind: 'puff',
      x: x,
      y: y,
      vx: -45 - Math.random() * 35,
      vy: -14 - Math.random() * 16,
      size: 12 + Math.random() * 10,
      life: 0.55,
      maxLife: 0.55
    });
  }

  function triggerHint() {
    if (state.phase !== 'playing') return;
    AudioFX.unlock();
    AudioFX.playHint();
    state.hintTimer = 3.2;
    syncHud();
  }

  function startLevel(level) {
    const lv = level === 2 ? 2 : 1;
    AudioFX.unlock();
    AudioFX.stopVoice();
    AudioFX.playHint();
    dialogueSeq += 1;
    state = createInitialState(lv);
    state.dialogue.seqId = dialogueSeq;
    lastRenderedAvatarSpeaker = '';
    lastHudSignature = '';
    if (dom.overlayStart) dom.overlayStart.classList.add('is-hidden');
    if (dom.overlayComplete) dom.overlayComplete.classList.add('is-hidden');
    state.phase = 'playing';
    state.stats.startTime = Date.now();
    syncHud();

    if (lv === 2) {
      startDialogue(L2Data.dialogues.opening, function () {
        // Mom waves goodbye & car smoothly drives off behind the sidewalk!
        state.l2.dropoffCarDeparting = true;
        AudioFX.playCarStart();
      });
    } else {
      startDialogue(L1Data.openingDialogue);
    }
  }

  function showLevelSelect() {
    AudioFX.unlock();
    AudioFX.stopVoice();
    dialogueSeq += 1;
    state.dialogue.seqId = dialogueSeq;
    state.dialogue.blocking = false;
    state.dialogue.waitingForVoice = false;
    state.dialogue.autoAdvanceTimer = null;
    state.phase = 'title';
    if (dom.overlayComplete) dom.overlayComplete.classList.add('is-hidden');
    if (dom.overlayStart) dom.overlayStart.classList.remove('is-hidden');
    setPassiveDialogue('lydia', '选择第一关或第二关，陪 Lydia 一起开始今天的上学冒险吧！');
  }

  function resetLevel(autoStart) {
    if (autoStart) {
      startLevel(state.level);
    } else {
      showLevelSelect();
    }
  }

  function triggerRoomTransition(targetRoom, spawnX, faceDir) {
    if (state.transition.active) return;
    dialogueSeq += 1;
    state.dialogue.seqId = dialogueSeq;
    state.dialogue.waitingForVoice = false;
    state.dialogue.autoAdvanceTimer = null;
    AudioFX.stopVoice();
    AudioFX.playDoor();
    state.phase = 'transition';
    state.hoveredHotspotId = null;
    state.hintTimer = 0;
    state.transition = {
      active: true,
      alpha: 0,
      dir: 1,
      targetRoom: targetRoom,
      targetSpawnX: spawnX,
      targetFaceDir: faceDir
    };
    syncHud();
  }

  /* -------------------------------------------------------------
   * Level 1 checks & endings
   * ----------------------------------------------------------- */
  function triggerMomCheck() {
    const result = L1Data.getMomCheckDialogue(state.inventory);
    state.momPose = result.momPose;
    state.lydia.faceDir = 1;
    state.lydia.pendingAction = null;
    state.garageCheckedThisVisit = true;
    if (result.outcome === 'ready') {
      state.lydia.animState = 'happy';
      startDialogue(result.lines, beginLevel1Ending);
    } else {
      state.lydia.animState = 'idle';
      startDialogue(result.lines, function () {
        state.momPose = 'idle';
      });
    }
  }

  function beginLevel1Ending() {
    state.phase = 'ending';
    state.hintTimer = 0;
    state.hoveredHotspotId = null;
    state.momPose = 'happy';
    state.lydia.animState = 'walk';
    state.lydia.targetX = 895;
    state.lydia.faceDir = 1;
    state.ending = { stage: 'walkToCar', timer: 0, carOffsetX: 0, doorOpen: 0, headlightsOn: false, puffTimer: 0 };
    setPassiveDialogue('lydia', '好耶！坐上妈妈的车，出发去上学咯！');
    AudioFX.playVoice('lydiaBoarding');
    syncHud();
  }

  /* -------------------------------------------------------------
   * Level 2 checks, events & endings
   * ----------------------------------------------------------- */
  function maybeFinishPutAway() {
    const l2 = state.l2;
    if (l2.stage === 'put_away' && l2.cubbyHasBackpack && l2.shelfHasLunch) {
      l2.stage = 'art_class';
      syncHud();
      startDialogue(L2Data.dialogues.teacherStartArt);
    }
  }

  function maybeFinishPlayground() {
    const l2 = state.l2;
    if (l2.stage === 'playground' && l2.playedToy && l2.helpedFriend) {
      l2.stage = 'pack_up';
      l2.dropoffCarVisible = true;
      l2.dropoffCarDeparting = false;
      l2.carOffsetX = 0;
      l2.dropoffCheckedThisVisit = false;
      l2.teacherInD8 = false;
      l2.teacherOnPlayground = true;
      l2.teacherPlaygroundX = 115;
      l2.teacherWalkingToPlayground = true;
      l2.teacherWalkingBackToD8 = false;
      l2.teacherWalkPhase = 0;
      l2.teacherStepTimer = 0;
      state.lydia.targetX = state.lydia.x;
      state.lydia.pendingAction = null;
      state.lydia.animState = 'idle';
      state.lydia.faceDir = -1;
      AudioFX.playSchoolBell();
      syncHud();
    }
  }

  function triggerL2DismissalCheck() {
    const res = L2Data.getDismissalCheckDialogue(state);
    state.l2.dropoffCheckedThisVisit = true;
    state.lydia.pendingAction = null;
    if (res.outcome === 'ready') {
      state.lydia.animState = 'happy';
      state.teacherPose = 'happy';
      startDialogue(res.lines, beginLevel2Ending);
    } else {
      state.teacherPose = 'wave';
      startDialogue(res.lines);
    }
  }

  function beginLevel2Ending() {
    state.phase = 'ending';
    state.hintTimer = 0;
    state.hoveredHotspotId = null;
    state.teacherPose = 'happy';
    state.lydia.animState = 'walk';
    state.lydia.targetX = 290;
    state.lydia.faceDir = -1;
    state.ending = { stage: 'l2WalkToCar', timer: 0, carOffsetX: 0, doorOpen: 0, headlightsOn: true, puffTimer: 0 };
    syncHud();
  }

  function executeLevel2HotspotAction(hs) {
    const l2 = state.l2;
    state.lydia.faceDir = hs.faceDir || state.lydia.faceDir;
    state.lydia.pendingAction = null;

    if (hs.type === 'portal') {
      triggerRoomTransition(hs.targetRoom, hs.targetSpawnX, hs.targetFaceDir);
      return;
    }

    if (hs.type === 'inspect') {
      state.stats.inspections += 1;
      const dlg = L2Data.getHotspotDialogue(hs);
      if (dlg) startDialogue([dlg]);
      return;
    }

    if (hs.id === 'door_d7_closed') {
      startDialogue(L2Data.dialogues.d7ClosedPlayground);
      return;
    }

    if (hs.id === 'pg_yuanyuan') {
      state.stats.inspections += 1;
      startDialogue(L2Data.dialogues.chatYuanYuanPlayground);
      return;
    }

    if (hs.id === 'pg_joyce') {
      state.stats.inspections += 1;
      startDialogue(L2Data.dialogues.chatJoycePlayground);
      return;
    }

    if (hs.id === 'ms_sonali') {
      startDialogue(L2Data.dialogues.sonaliWelcomeD7);
      return;
    }

    if (hs.id === 'yuanyuan') {
      state.stats.inspections += 1;
      startDialogue(L2Data.dialogues.chatYuanYuan);
      return;
    }

    if (hs.id === 'joyce') {
      state.stats.inspections += 1;
      startDialogue(L2Data.dialogues.chatJoyce);
      return;
    }

    if (hs.id === 'teacher_playground') {
      startDialogue(L2Data.dialogues.missingDismissalItems);
      return;
    }

    if (hs.id === 'teacher_dropoff' || hs.id === 'pickup_car') {
      if (l2.stage === 'pack_up') {
        triggerL2DismissalCheck();
      } else {
        startDialogue(L2Data.dialogues.teacherStillSchool);
      }
      return;
    }

    if (hs.id === 'cubby') {
      if (l2.stage === 'put_away' && !l2.cubbyHasBackpack) {
        l2.holding.backpack = false;
        l2.cubbyHasBackpack = true;
        AudioFX.playPickup();
        spawnPickupParticles(252, 445);
        syncHud();
        startDialogue(L2Data.dialogues.putBackpack, maybeFinishPutAway);
      } else if (l2.stage === 'pack_up' && l2.cubbyHasBackpack) {
        l2.cubbyHasBackpack = false;
        l2.holding.backpack = true;
        AudioFX.playPickup();
        spawnPickupParticles(252, 445);
        syncHud();
        startDialogue(L2Data.dialogues.packBackpack);
      } else if (l2.stage === 'put_away') {
        startDialogue(L2Data.dialogues.needPutAway);
      }
      return;
    }

    if (hs.id === 'lunch_shelf') {
      if (l2.stage === 'put_away' && !l2.shelfHasLunch) {
        l2.holding.lunch = false;
        l2.shelfHasLunch = true;
        AudioFX.playPickup();
        spawnPickupParticles(399, 445);
        syncHud();
        startDialogue(L2Data.dialogues.putLunch, maybeFinishPutAway);
      } else if (l2.stage === 'lunch_time' && l2.shelfHasLunch && !l2.lunchEaten) {
        l2.shelfHasLunch = false;
        l2.holding.lunch = true;
        AudioFX.playPickup();
        spawnPickupParticles(399, 445);
        syncHud();
        startDialogue(L2Data.dialogues.takeLunchToEat);
      } else if (l2.stage === 'pack_up' && l2.shelfHasLunch) {
        l2.shelfHasLunch = false;
        l2.holding.lunch = true;
        AudioFX.playPickup();
        spawnPickupParticles(399, 445);
        syncHud();
        startDialogue(L2Data.dialogues.packLunchbox);
      } else if (l2.stage === 'put_away') {
        startDialogue(L2Data.dialogues.needPutAway);
      }
      return;
    }

    if (hs.id === 'art_paper') {
      l2.holding.paper = true;
      state.stats.inspections += 1;
      AudioFX.playPickup();
      spawnPickupParticles(535, 385);
      syncHud();
      startDialogue(L2Data.dialogues.getPaper);
      return;
    }

    if (hs.id === 'crayon_box') {
      l2.holding.crayons = true;
      state.stats.inspections += 1;
      AudioFX.playPickup();
      spawnPickupParticles(650, 385);
      syncHud();
      startDialogue(L2Data.dialogues.getCrayons);
      return;
    }

    if (hs.id === 'lydia_desk') {
      if (l2.holding.paper && l2.holding.crayons) {
        l2.holding.paper = false;
        l2.holding.crayons = false;
        l2.holding.artwork = true;
        state.lydia.animState = 'happy';
        AudioFX.playPickup();
        spawnPickupParticles(602, 480, ['#f2b84b', '#e06d53', '#fff7cf', '#7ab093']);
        syncHud();
        startDialogue(L2Data.dialogues.finishDrawing, function () {
          state.lydia.animState = 'idle';
        });
      } else {
        startDialogue(L2Data.dialogues.needArtSupplies);
      }
      return;
    }

    if (hs.id === 'teacher_class') {
      if (l2.stage === 'put_away') {
        startDialogue(L2Data.dialogues.needPutAway);
      } else if (l2.stage === 'art_class' && l2.holding.artwork) {
        l2.holding.artwork = false;
        l2.wallHasArtwork = true;
        l2.stage = 'lunch_time';
        AudioFX.playSchoolBell();
        spawnPickupParticles(578, 220, ['#f2b84b', '#fff7cf', '#e06d53']);
        syncHud();
        startDialogue(L2Data.dialogues.teacherPraiseArtLunch);
      } else if (l2.stage === 'art_class') {
        startDialogue(L2Data.dialogues.teacherStartArt);
      } else if (l2.stage === 'lunch_time') {
        startDialogue(L2Data.dialogues.needLunchFirst);
      } else if (l2.stage === 'playground') {
        startDialogue([L2Data.dialogues.lunchComplete[1]]);
      } else {
        startDialogue(L2Data.dialogues.missingDismissalItems);
      }
      return;
    }

    if (hs.id === 'lunch_table') {
      if (l2.holding.lunch) {
        state.lydia.animState = 'eat';
        state.lydia.animTimer = 1.45;
        AudioFX.playYum();
        spawnPickupParticles(808, 455, ['#e06d53', '#f2b84b', '#ffbfd1']);
        // After eating animation finishes in update(), finishes lunch & unlocks playground
      } else {
        startDialogue(L2Data.dialogues.needLunchFirst);
      }
      return;
    }

    if (hs.id === 'art_wall') {
      if (l2.wallHasArtwork && l2.stage === 'pack_up') {
        l2.wallHasArtwork = false;
        l2.holding.artwork = true;
        AudioFX.playPickup();
        spawnPickupParticles(578, 218, ['#f2b84b', '#fff7cf']);
        syncHud();
        startDialogue(L2Data.dialogues.packArtwork);
      }
      return;
    }

    if (hs.id === 'slide') {
      state.lydia.animState = 'slide';
      state.lydia.animTimer = 0;
      AudioFX.playSlide();
      l2.playedToy = true;
      state.stats.inspections += 1;
      syncHud();
      return;
    }

    if (hs.id === 'swing') {
      state.lydia.animState = 'swing';
      state.lydia.animTimer = 1.4;
      AudioFX.playHint();
      l2.playedToy = true;
      state.stats.inspections += 1;
      syncHud();
      return;
    }

    if (hs.id === 'sandbox') {
      state.stats.inspections += 1;
      AudioFX.playPickup();
      spawnPickupParticles(725, 480, ['#f6dfb2', '#f2b84b', '#6f9e85']);
      startDialogue(L2Data.dialogues.playSandbox);
      return;
    }

    if (hs.id === 'lost_ball') {
      l2.holding.ball = true;
      state.stats.inspections += 1;
      AudioFX.playPickup();
      spawnPickupParticles(1105, 495);
      syncHud();
      startDialogue(L2Data.dialogues.foundBall);
      return;
    }

    if (hs.id === 'classmate') {
      if (l2.holding.ball) {
        l2.holding.ball = false;
        l2.helpedFriend = true;
        AudioFX.playPickup();
        spawnPickupParticles(960, 460, ['#ffe382', '#e06d53', '#5d86ad']);
        syncHud();
        startDialogue(L2Data.dialogues.friendThanks, maybeFinishPlayground);
      } else if (l2.helpedFriend) {
        startDialogue(L2Data.dialogues.friendThanks);
      } else {
        startDialogue(L2Data.dialogues.friendAskBall);
      }
    }
  }

  function finishLevel() {
    state.phase = 'complete';
    const secs = Math.max(1, Math.round((Date.now() - state.stats.startTime) / 1000));
    if (state.level === 2) {
      if (dom.completeTitle) dom.completeTitle.textContent = '第二关完成！';
      if (dom.completeDesc) dom.completeDesc.textContent = 'Lydia 顺利找到 D8 教室、画了太阳花、吃光了妈妈做的午饭、帮了小伙伴，开开心心坐妈妈的车回家啦！';
      if (dom.completeItems) {
        dom.completeItems.innerHTML =
          '<div class="complete-chip">🏫 找到 D8 教室</div>' +
          '<div class="complete-chip">🌻 完成太阳花画作</div>' +
          '<div class="complete-chip">🥪 吃光美味午饭</div>' +
          '<div class="complete-chip">🛝 操场助人为乐</div>';
      }
      if (dom.btnNextLevel) dom.btnNextLevel.classList.add('is-hidden');
    } else {
      if (dom.completeTitle) dom.completeTitle.textContent = '第一关完成！';
      if (dom.completeDesc) dom.completeDesc.textContent = 'Lydia 带齐了书包和午饭，坐上妈妈的车开心出发去上学啦！';
      if (dom.completeItems) {
        dom.completeItems.innerHTML =
          '<div class="complete-chip">🎒 书包已带上</div>' +
          '<div class="complete-chip">🍱 午饭已带上</div>' +
          '<div class="complete-chip">🚗 已顺利出发</div>';
      }
      if (dom.btnNextLevel) dom.btnNextLevel.classList.remove('is-hidden');
    }
    if (dom.completeStats) {
      dom.completeStats.textContent = '用时 ' + secs + ' 秒 · 切换房间 ' + state.stats.roomChanges + ' 次 · 调查互动 ' + state.stats.inspections + ' 次';
    }
    if (dom.overlayComplete) dom.overlayComplete.classList.remove('is-hidden');
    syncHud();
  }

  function executeHotspotAction(hs) {
    if (state.level === 2) {
      executeLevel2HotspotAction(hs);
      return;
    }
    state.lydia.faceDir = hs.faceDir || state.lydia.faceDir;
    state.lydia.pendingAction = null;

    if (hs.type === 'item') {
      if (state.inventory[hs.itemId]) return;
      state.inventory[hs.itemId] = true;
      state.lydia.animState = 'pickup';
      state.lydia.animTimer = 0.48;
      state.stats.inspections += 1;
      AudioFX.playPickup();
      spawnPickupParticles(hs.rect.x + hs.rect.w / 2, hs.rect.y + hs.rect.h / 2);
      syncHud();
      startDialogue(L1Data.getPickupDialogue(hs.itemId, state.inventory));
      return;
    }
    if (hs.type === 'portal') {
      triggerRoomTransition(hs.targetRoom, hs.targetSpawnX, hs.targetFaceDir);
      return;
    }
    if (hs.type === 'npc') {
      triggerMomCheck();
      return;
    }
    if (hs.type === 'inspect') {
      state.stats.inspections += 1;
      const dlg = L1Data.getHotspotDialogue(hs, state);
      if (dlg && dlg.text) startDialogue([dlg]);
    }
  }

  /* -------------------------------------------------------------
   * Coordinate & pointer handling
   * ----------------------------------------------------------- */
  function clientToLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    return {
      x: ((clientX - rect.left) / rect.width) * L1Data.WIDTH,
      y: ((clientY - rect.top) / rect.height) * L1Data.HEIGHT
    };
  }

  function findHotspotAt(x, y, pad) {
    const Data = activeData();
    const hotspots = Data.getVisibleHotspots(state.currentRoom, state);
    const priority = { item: 4, l2_action: 4, npc: 3, portal: 2, inspect: 1 };
    let best = null;
    let bestScore = -1;
    for (let i = 0; i < hotspots.length; i++) {
      const hs = hotspots[i];
      const r = hs.rect;
      if (x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad) {
        const score = priority[hs.type] || 0;
        if (score > bestScore) {
          best = hs;
          bestScore = score;
        }
      }
    }
    return best;
  }

  function handleCanvasPointerDown(ev) {
    AudioFX.unlock();
    if (state.phase !== 'playing') return;
    if (state.dialogue.blocking) {
      ev.preventDefault();
      advanceDialogue();
      return;
    }
    if (state.lydia.animState === 'eat' || state.lydia.animState === 'slide' || state.lydia.animState === 'swing' || state.l2.teacherWalkingToPlayground) {
      return;
    }

    const Data = activeData();
    const pt = clientToLogical(ev.clientX, ev.clientY);
    const pad = ev.pointerType === 'touch' || ev.pointerType === 'pen' ? 16 : 6;
    const hs = findHotspotAt(pt.x, pt.y, pad);
    const room = Data.rooms[state.currentRoom];

    if (hs) {
      state.lydia.pendingAction = hs;
      state.lydia.targetX = hs.walkTargetX;
      state.tapRipple = {
        x: hs.rect.x + hs.rect.w / 2,
        y: Math.min(L1Data.WALK_Y + 6, hs.rect.y + hs.rect.h - 10),
        life: 0.48,
        maxLife: 0.48,
        isHotspot: true
      };
      if (Math.abs(state.lydia.x - hs.walkTargetX) <= 12) {
        executeHotspotAction(hs);
      }
      return;
    }

    state.lydia.pendingAction = null;
    const clampedX = Math.max(room.walkBounds.minX, Math.min(room.walkBounds.maxX, pt.x));
    state.lydia.targetX = clampedX;
    state.tapRipple = { x: clampedX, y: L1Data.WALK_Y + 4, life: 0.42, maxLife: 0.42, isHotspot: false };
  }

  function handleCanvasPointerMove(ev) {
    if (state.phase !== 'playing' || state.dialogue.blocking) {
      state.hoveredHotspotId = null;
      return;
    }
    if (ev.pointerType === 'touch') return;
    const pt = clientToLogical(ev.clientX, ev.clientY);
    const hs = findHotspotAt(pt.x, pt.y, 6);
    state.hoveredHotspotId = hs ? hs.id : null;
  }

  /* -------------------------------------------------------------
   * Main frame update
   * ----------------------------------------------------------- */
  function updateDialogue(dt) {
    const d = state.dialogue;
    if (!d.blocking) return;
    if (d.shownChars < d.fullText.length) {
      const prev = Math.floor(d.shownChars);
      d.shownChars = Math.min(d.fullText.length, d.shownChars + dt * 36);
      if (Math.floor(d.shownChars) !== prev) {
        updateDialogueDom();
      }
    }
    if (d.shownChars >= d.fullText.length && !d.waitingForVoice && d.autoAdvanceTimer === null && d.index < d.queue.length - 1) {
      d.autoAdvanceTimer = Math.max(1.8, d.fullText.length * 0.08);
      updateDialogueDom();
    }
    if (d.autoAdvanceTimer !== null) {
      d.autoAdvanceTimer -= dt;
      if (d.autoAdvanceTimer <= 0) {
        d.autoAdvanceTimer = null;
        if (d.index < d.queue.length - 1) {
          d.index += 1;
          playCurrentDialogueLine();
        } else {
          finishDialogueQueue();
        }
      }
    }
  }

  function updateParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind !== 'puff') p.vy += 170 * dt;
    }
  }

  function update(dt) {
    elapsedTime += dt;
    if (state.hintTimer > 0) {
      state.hintTimer = Math.max(0, state.hintTimer - dt);
      if (state.hintTimer === 0) syncHud();
    }
    if (state.tapRipple) {
      state.tapRipple.life -= dt;
      if (state.tapRipple.life <= 0) state.tapRipple = null;
    }
    updateParticles(dt);
    updateDialogue(dt);

    // Level 2 opening drop-off car departure
    if (state.level === 2 && state.l2.dropoffCarDeparting && state.currentRoom === 'dropoff') {
      state.l2.carOffsetX += 460 * dt;
      if (state.l2.carOffsetX > 1280) {
        state.l2.dropoffCarDeparting = false;
        state.l2.dropoffCarVisible = false;
        state.l2.carOffsetX = 0;
      }
    }

    // Room transition fade
    if (state.transition.active) {
      const tr = state.transition;
      tr.alpha += tr.dir * dt * 3.1;
      if (tr.dir > 0 && tr.alpha >= 1) {
        tr.alpha = 1;
        state.currentRoom = tr.targetRoom;
        state.visitedRooms[state.level === 2 ? L2Data.getRoomMapId(tr.targetRoom) : tr.targetRoom] = true;
        state.lydia.x = tr.targetSpawnX;
        state.lydia.targetX = tr.targetSpawnX;
        state.lydia.faceDir = tr.targetFaceDir;
        state.lydia.animState = 'idle';
        state.lydia.pendingAction = null;
        state.momPose = 'idle';
        state.stats.roomChanges += 1;

        if (state.level === 1 && tr.targetRoom === 'garage') {
          state.garageCheckedThisVisit = false;
          if (!state.garageVisited) {
            state.garageVisited = true;
            setPassiveDialogue(L1Data.garageFirstEnterHint.speaker, L1Data.garageFirstEnterHint.text);
          }
        }
        if (state.level === 2 && tr.targetRoom === 'dropoff') {
          state.l2.dropoffCheckedThisVisit = false;
        }
        if (state.level === 2 && tr.targetRoom === 'classroom' && state.l2.stage === 'pack_up') {
          state.l2.teacherOnPlayground = false;
          state.l2.teacherWalkingToPlayground = false;
          state.l2.teacherWalkingBackToD8 = false;
          state.l2.teacherInD8 = true;
        }
        syncHud();
        tr.dir = -1;
      } else if (tr.dir < 0 && tr.alpha <= 0) {
        tr.alpha = 0;
        tr.active = false;
        state.phase = 'playing';
        if (state.level === 2 && state.currentRoom === 'classroom_d7' && !state.l2.enteredD7) {
          state.l2.enteredD7 = true;
          startDialogue(L2Data.dialogues.sonaliWelcomeD7);
        }
        if (state.level === 2 && state.currentRoom === 'classroom' && !state.l2.enteredD8) {
          state.l2.enteredD8 = true;
          state.l2.stage = 'put_away';
          syncHud();
          startDialogue(L2Data.dialogues.teacherWelcomeD8);
        }
      }
      return;
    }

    // Endings
    if (state.phase === 'ending') {
      const end = state.ending;
      if (end.stage === 'walkToCar' || end.stage === 'l2WalkToCar') {
        end.doorOpen = Math.min(1, end.doorOpen + dt * 2.8);
        const dx = state.lydia.targetX - state.lydia.x;
        const dir = dx >= 0 ? 1 : -1;
        if (Math.abs(dx) > 6) {
          state.lydia.animState = 'walk';
          state.lydia.faceDir = dir;
          state.lydia.x += dir * Math.min(Math.abs(dx), L1Data.WALK_SPEED * 0.96 * dt);
          state.lydia.walkPhase += dt * 11;
          state.lydia.stepTimer -= dt;
          if (state.lydia.stepTimer <= 0) {
            AudioFX.playFootstep('concrete');
            state.lydia.stepTimer = 0.28;
          }
        } else {
          end.stage = 'boardCar';
          end.timer = 0;
          state.lydia.animState = 'inCar';
          AudioFX.playCarStart();
        }
      } else if (end.stage === 'boardCar') {
        end.timer += dt;
        end.doorOpen = Math.max(0, end.doorOpen - dt * 2.4);
        if (end.timer > 0.35) end.headlightsOn = true;
        if (end.timer >= 0.9) {
          end.stage = 'driveAway';
          end.timer = 0;
        }
      } else if (end.stage === 'driveAway') {
        end.timer += dt;
        const speed = 150 + end.timer * 380;
        if (state.level === 2) {
          state.l2.carOffsetX += speed * dt;
          end.puffTimer -= dt;
          if (end.puffTimer <= 0) {
            spawnCarPuff(110 + state.l2.carOffsetX, 560);
            end.puffTimer = 0.1;
          }
        } else {
          end.carOffsetX += speed * dt;
          end.puffTimer -= dt;
          if (end.puffTimer <= 0) {
            spawnCarPuff(768 + end.carOffsetX - 6, 566);
            end.puffTimer = 0.1;
          }
        }
        if (end.timer > 1.15) {
          state.transition.alpha = Math.min(1, (end.timer - 1.15) / 0.65);
        }
        if (end.timer >= 1.8) {
          state.transition.alpha = 0;
          finishLevel();
        }
      }
      return;
    }

    // Active gameplay animations & movement
    if (state.phase === 'playing') {
      if (state.lydia.animState === 'pickup') {
        state.lydia.animTimer -= dt;
        if (state.lydia.animTimer <= 0) state.lydia.animState = 'idle';
      } else if (state.lydia.animState === 'eat') {
        state.lydia.animTimer -= dt;
        if (state.lydia.animTimer <= 0) {
          state.lydia.animState = 'idle';
          state.l2.holding.lunch = false;
          state.l2.shelfHasLunch = true;
          state.l2.lunchEaten = true;
          state.l2.stage = 'playground';
          AudioFX.playSchoolBell();
          syncHud();
          startDialogue(L2Data.dialogues.lunchComplete);
        }
      } else if (state.lydia.animState === 'slide') {
        state.lydia.animTimer += dt;
        if (state.lydia.animTimer >= 1.1) {
          state.lydia.animState = 'idle';
          state.lydia.animTimer = 0;
          state.lydia.x = 345;
          state.lydia.targetX = 345;
          startDialogue(L2Data.dialogues.playSlide, maybeFinishPlayground);
        }
      } else if (state.lydia.animState === 'swing') {
        state.lydia.animTimer -= dt;
        if (state.lydia.animTimer <= 0) {
          state.lydia.animState = 'idle';
          startDialogue(L2Data.dialogues.playSwing, maybeFinishPlayground);
        }
      }

      if (state.level === 2 && state.l2.teacherWalkingToPlayground) {
        const l2 = state.l2;
        l2.teacherPlaygroundX += 210 * dt;
        l2.teacherWalkPhase += dt * 10;
        l2.teacherStepTimer -= dt;
        if (l2.teacherStepTimer <= 0) {
          AudioFX.playFootstep('concrete');
          l2.teacherStepTimer = 0.3;
        }
        if (l2.teacherPlaygroundX >= 215) {
          l2.teacherPlaygroundX = 215;
          l2.teacherWalkingToPlayground = false;
          startDialogue(L2Data.dialogues.missingDismissalItems, function () {
            if (state.level === 2 && state.currentRoom === 'playground' && state.l2.teacherOnPlayground) {
              state.l2.teacherWalkingBackToD8 = true;
            }
          });
        }
      } else if (state.level === 2 && state.l2.teacherWalkingBackToD8) {
        const l2 = state.l2;
        l2.teacherPlaygroundX -= 210 * dt;
        l2.teacherWalkPhase += dt * 10;
        l2.teacherStepTimer -= dt;
        if (l2.teacherStepTimer <= 0) {
          AudioFX.playFootstep('concrete');
          l2.teacherStepTimer = 0.3;
        }
        if (l2.teacherPlaygroundX <= 115) {
          l2.teacherPlaygroundX = 115;
          l2.teacherWalkingBackToD8 = false;
          l2.teacherOnPlayground = false;
          l2.teacherInD8 = true;
          AudioFX.playDoor();
        }
      }

      const busy = state.lydia.animState === 'pickup' || state.lydia.animState === 'eat' || state.lydia.animState === 'slide' || state.lydia.animState === 'swing' || state.l2.teacherWalkingToPlayground;
      if (!state.dialogue.blocking && !busy) {
        const dx = state.lydia.targetX - state.lydia.x;
        if (Math.abs(dx) > 5) {
          const dir = dx > 0 ? 1 : -1;
          state.lydia.faceDir = dir;
          state.lydia.animState = 'walk';
          const move = Math.min(Math.abs(dx), L1Data.WALK_SPEED * dt);
          state.lydia.x += dir * move;
          state.lydia.walkPhase += dt * 11.5;
          state.lydia.stepTimer -= dt;
          if (state.lydia.stepTimer <= 0) {
            const room = activeData().rooms[state.currentRoom];
            AudioFX.playFootstep(room ? room.surface : 'wood');
            state.lydia.stepTimer = 0.27;
          }
        } else {
          state.lydia.x = state.lydia.targetX;
          if (state.lydia.animState === 'walk') state.lydia.animState = 'idle';
          if (state.lydia.pendingAction) {
            executeHotspotAction(state.lydia.pendingAction);
          }
        }
      }

      // Natural proximity check: Level 1 garage
      if (state.level === 1 && state.currentRoom === 'garage' && !state.garageCheckedThisVisit && !state.lydia.pendingAction && !state.dialogue.blocking && state.lydia.x >= 535) {
        triggerMomCheck();
      }
      // Natural proximity check: Level 2 dismissal pickup at dropoff
      if (state.level === 2 && state.currentRoom === 'dropoff' && state.l2.stage === 'pack_up' && !state.l2.dropoffCheckedThisVisit && !state.lydia.pendingAction && !state.dialogue.blocking && state.lydia.x <= 515) {
        triggerL2DismissalCheck();
      }
    }
  }

  function loop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
    lastTimestamp = timestamp;
    update(dt);
    if (ctx) activeRenderer().render(ctx, state, elapsedTime);
    rafId = window.requestAnimationFrame(loop);
  }

  function handleMuteToggle() {
    const nowMuted = AudioFX.toggleMute();
    if (nowMuted && state.dialogue.blocking && state.dialogue.waitingForVoice) {
      state.dialogue.waitingForVoice = false;
      state.dialogue.shownChars = state.dialogue.fullText.length;
      updateDialogueDom();
    }
    syncHud();
  }

  function bindEvents() {
    window.addEventListener('resize', resizeCanvas);
    if (canvas) {
      canvas.addEventListener('pointerdown', handleCanvasPointerDown);
      canvas.addEventListener('pointermove', handleCanvasPointerMove);
      canvas.addEventListener('pointerleave', function () {
        state.hoveredHotspotId = null;
      });
    }
    if (dom.dialogueBox) {
      dom.dialogueBox.addEventListener('click', function () {
        AudioFX.unlock();
        if (state.phase === 'playing' && state.dialogue.blocking) advanceDialogue();
      });
    }
    if (dom.btnStartL1) dom.btnStartL1.addEventListener('click', function () { startLevel(1); });
    if (dom.btnStartL2) dom.btnStartL2.addEventListener('click', function () { startLevel(2); });
    if (dom.btnLevels) dom.btnLevels.addEventListener('click', showLevelSelect);
    if (dom.btnBackLevels) dom.btnBackLevels.addEventListener('click', showLevelSelect);
    if (dom.btnNextLevel) dom.btnNextLevel.addEventListener('click', function () { startLevel(2); });
    if (dom.btnReplay) dom.btnReplay.addEventListener('click', function () { resetLevel(true); });
    if (dom.btnHint) dom.btnHint.addEventListener('click', triggerHint);
    if (dom.btnAudio) dom.btnAudio.addEventListener('click', handleMuteToggle);
    if (dom.btnRestart) dom.btnRestart.addEventListener('click', function () { resetLevel(true); });

    window.addEventListener('keydown', function (ev) {
      if (ev.code === 'Space' && state.phase === 'playing') {
        ev.preventDefault();
        triggerHint();
      } else if (ev.code === 'Enter' && state.phase === 'playing' && state.dialogue.blocking) {
        ev.preventDefault();
        advanceDialogue();
      } else if (ev.key === 'm' || ev.key === 'M') {
        handleMuteToggle();
      }
    });
  }

  function init() {
    cacheDom();
    if (!canvas || !ctx) return;
    state = createInitialState(1);
    resizeCanvas();
    syncHud();
    updateDialogueDom();
    bindEvents();
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(loop);
  }

  window.LydiaGame.Engine = {
    init: init,
    startLevel: startLevel,
    resetLevel: resetLevel,
    getState: function () { return state; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
