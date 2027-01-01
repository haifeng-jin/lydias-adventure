(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const SKIN_BAR_ITEMS = [
    { id: 'classic', skin: 'classic', name: '可爱宝贝', accent: '#7b66a8', hint: '温柔的平时装扮，能让害羞的朋友敞开心扉！' },
    { id: 'rainbow', skin: 'rainbow', name: '彩虹公主', accent: '#e82c8b', hint: '彩虹王冠与透视眼，能看穿彩虹秘密与点亮棱镜！' },
    { id: 'elsa', skin: 'elsa', name: '艾莎公主', accent: '#2aa8d8', hint: '冰雪魔法可以冻住湖面造冰桥，还能唤醒冰晶莲花！' },
    { id: 'rapunzel', skin: 'rapunzel', name: '长发公主', accent: '#9f4bc0', hint: '长长的金色编发可以勾住星光悬钩荡过峡谷！' },
    { id: 'wizard', skin: 'wizard', name: '魔法少女', accent: '#9b2936', hint: '魔法棒可以唤醒石头雕像，解开星光封印！' },
    { id: 'aurora', skin: 'aurora', name: '睡美人', accent: '#d84a83', hint: '温柔的玫瑰催眠魔法，能让睡不着的伙伴呼噜入睡！' }
  ];

  function getCarriedItems(plot) {
    return {
      honey: Boolean(plot && plot.hasHoney && !plot.gaveHoney),
      feather: Boolean(plot && plot.hasFeather && !plot.frogAwakened),
      cloudPillow: Boolean(plot && plot.hasCloudPillow && !plot.dragonAsleep),
      windchime: Boolean(plot && plot.hasWindchime && !plot.gemFrost),
      hairRibbon: Boolean(plot && plot.hasHairRibbon && !plot.chasmCrossed)
    };
  }

  function hasAllFourGems(plot) {
    return Boolean(
      (plot.gemSun || plot.placedSun) &&
      (plot.gemFrost || plot.placedFrost) &&
      (plot.gemRose || plot.placedRose) &&
      (plot.gemStar || plot.placedStar)
    );
  }

  function getMomHint(plot, D) {
    const hasUnplaced =
      (plot.gemSun && !plot.placedSun) ||
      (plot.gemFrost && !plot.placedFrost) ||
      (plot.gemRose && !plot.placedRose) ||
      (plot.gemStar && !plot.placedStar);
    if (hasUnplaced) {
      return hasAllFourGems(plot) ? D.momHintTower : D.momHintPlaceOne;
    }
    if (!plot.hasHoney || !plot.hasFeather) return D.momHintMarket;
    if (!plot.gemSun || !plot.hasCloudPillow) return D.momHintForest;
    if (!plot.dragonAsleep || !plot.gemRose) return D.momHintRose;
    if (!plot.gemFrost || !plot.hasHairRibbon) return D.momHintLake;
    if (!plot.gemStar) return D.momHintChasm;
    return D.momHintTower;
  }

  /**
   * Build the full Star Festival cast so every single Level 5 friend walks smoothly
   * out of the portal leading from their realm to a well-spaced non-overlapping spot
   * that stays clear of wherever Lydia stands when lighting the tower.
   */
  function createFinaleCast(lydiaX) {
    const C = window.LydiaGame.Constants;
    const walkY = C.WALK_Y;
    const lx = lydiaX != null ? lydiaX : 545;
    // Left portal: x=89; Rose Garden portal: x=268; Mirror Lake portal: x=923; Right chasm portal: x=1189
    const raw = [
      { id: 'sarah', speaker: 'sarah', startX: 89, targetX: 174, y: walkY, speed: 120, delay: 0.0, finalFace: 1 },
      { id: 'sherry', speaker: 'sherry', startX: 89, targetX: 254, y: walkY, speed: 145, delay: 0.28, finalFace: 1 },
      { id: 'friend', speaker: 'friend', startX: 89, targetX: 326, y: walkY, speed: 165, delay: 0.56, finalFace: 1 },
      { id: 'dragon', speaker: 'dragon', startX: 268, targetX: 506, y: 530, speed: 155, delay: 0.36, finalFace: 1 },
      { id: 'joyce', speaker: 'joyce', startX: 89, targetX: 744, y: walkY, speed: 245, delay: 0.14, finalFace: -1 },
      { id: 'frog', speaker: 'frog', startX: 89, targetX: 644, y: 534, speed: 220, delay: 0.44, finalFace: -1 },
      { id: 'dad', speaker: 'dad', startX: 923, targetX: 846, y: walkY, speed: 125, delay: 0.18, finalFace: -1 },
      { id: 'teacher', speaker: 'teacher', startX: 1189, targetX: 958, y: walkY, speed: 165, delay: 0.12, finalFace: -1 },
      { id: 'sonali', speaker: 'sonali', startX: 1189, targetX: 1068, y: walkY, speed: 130, delay: 0.46, finalFace: -1 }
    ];
    return raw.map(function (m) {
      let tx = m.targetX;
      // Avoid overlapping Lydia on the walkable line no matter where she stood when placing the gem
      if (m.y === walkY && Math.abs(tx - lx) < 72) {
        tx = tx < lx ? Math.max(150, lx - 78) : Math.min(1110, lx + 78);
      }
      return {
        id: m.id,
        speaker: m.speaker,
        startX: m.startX,
        x: m.startX,
        targetX: tx,
        y: m.y,
        speed: m.speed,
        delay: m.delay,
        faceDir: tx >= m.startX ? 1 : -1,
        finalFace: m.finalFace,
        walkPhase: 0,
        alpha: 0,
        started: false,
        arrived: false
      };
    });
  }

  function startRapunzelChasmSwing(plotCtx, fromLeft) {
    const state = plotCtx.state;
    const plot = state.plot;
    const D = window.LydiaGame.Content.Level5DreamDialogues.dialogues;
    state.lydia.animState = 'hairSwing';
    state.lydia.swingPivotX = 645;
    state.lydia.swingPivotY = 212;
    state.lydia.swingRadius = 295;
    state.lydia.swingAngle = fromLeft ? 0.74 : -0.74;
    state.lydia.faceDir = fromLeft ? 1 : -1;
    state.lydia.pendingAction = null;
    plot.hairSwing = {
      active: true,
      t: 0,
      dur: 1.35,
      fromAngle: fromLeft ? 0.74 : -0.74,
      toAngle: fromLeft ? -0.74 : 0.74,
      landX: fromLeft ? 895 : 405,
      firstClear: !plot.chasmCrossed
    };
    if (plotCtx.audio && typeof plotCtx.audio.playSfx === 'function') {
      plotCtx.audio.playSfx('hairSwing');
    }
    plotCtx.spawnPickupParticles(645, 212, ['#ffe078', '#fff6c4', '#d4a6ff', '#f28aa8']);
  }

  function getEffectiveWalkBounds(state) {
    const rooms = window.LydiaGame.Content.Level5DreamRooms.rooms;
    const room = rooms[state.currentRoom];
    if (!room) return { minX: 115, maxX: 1165 };
    const p = state.plot || {};
    if (state.currentRoom === 'mirror_lake' && !p.iceBridgeBuilt) {
      return { minX: room.walkBounds.minX, maxX: 462 };
    }
    if (state.currentRoom === 'starlight_chasm' && !p.chasmCrossed) {
      return { minX: room.walkBounds.minX, maxX: 432 };
    }
    return room.walkBounds;
  }

  window.LydiaGame.Content.Level5Dream = {
    id: 5,
    meta: {
      numLabel: '第五关',
      title: '✨ 奇幻梦境',
      desc: '在七个梦境王国里自由切换六种造型，哄睡月光小龙、用长发荡过峡谷，集齐四颗宝石点亮月亮灯塔！',
      cardClass: 'level-card-l5'
    },
    initialRoom: 'starlight_plaza',
    initialSpawnX: 528,
    get rooms() {
      return window.LydiaGame.Content.Level5DreamRooms.rooms;
    },
    get roomMapOrder() {
      return window.LydiaGame.Content.Level5DreamRooms.roomMapOrder;
    },
    createPlotState: function () {
      return {
        sherryRevealedChest: false,
        hasHoney: false,
        gaveHoney: false,
        hasFeather: false,
        sarahTaughtSpell: false,
        frogAwakened: false,
        hasCloudPillow: false,
        hasWindchime: false,
        iceBridgeBuilt: false,
        hasHairRibbon: false,
        chasmCrossed: false,
        prismLit: false,
        dragonAsleep: false,
        roseBloomProgress: 0,
        gemSun: false,
        gemFrost: false,
        gemRose: false,
        gemStar: false,
        placedSun: false,
        placedFrost: false,
        placedRose: false,
        placedStar: false,
        gemFlights: [],
        finaleCast: [],
        festivalLit: false,
        festivalElapsed: 0,
        festivalTimer: 0,
        chestScanGlow: 0,
        hairSwing: null,
        skinEgg: null,
        rapunzelEgg: null
      };
    },
    createInitialCharacters: function () {
      return {};
    },
    getSquadMembers: function () {
      return SKIN_BAR_ITEMS;
    },
    getSelectedSquadId: function (state) {
      return (state && state.skin) || 'classic';
    },
    onSelectSquadMember: function (plotCtx, skinId) {
      const state = plotCtx && plotCtx.state;
      if (!state) return;
      if (state.lydia && state.lydia.animState === 'hairSwing') return;
      if (window.LydiaGame.Content.PlotHelpers && window.LydiaGame.Content.PlotHelpers.hasActiveSkinEgg(state)) return;
      if (window.LydiaGame.Dialogue && window.LydiaGame.Dialogue.isLocked(state)) return;
      const item = SKIN_BAR_ITEMS.find(function (s) { return s.id === skinId; });
      if (!item) return;
      if (window.LydiaGame.Engine && typeof window.LydiaGame.Engine.setSkin === 'function') {
        window.LydiaGame.Engine.setSkin(item.skin, { playSound: false });
      } else {
        state.skin = item.skin;
      }
      if (plotCtx.audio && typeof plotCtx.audio.playSfx === 'function') {
        plotCtx.audio.playSfx('dreamTransform');
      }
      plotCtx.spawnPickupParticles(state.lydia.x, 495, [item.accent, '#fff6c4', '#ffffff', '#d5b8ff']);
      plotCtx.setPassiveDialogue('lydia', '变身' + item.name + '！' + item.hint);
    },
    getMainTask: function () {
      return null;
    },
    getCompletionConfig: function () {
      return {
        title: '第五关完成！',
        desc: 'Lydia 灵活切换六种魔法造型，集齐四颗梦境宝石点亮了月亮灯塔，开启了最闪耀的星光节！',
        chips: ['☀️ 阳光水晶', '❄️ 冰晶雪花', '🌸 梦境玫瑰', '🔑 星光钥匙'],
        nextLevelId: 6
      };
    },
    getTimeOfDay: function (state) {
      return state && state.currentRoom === 'mirror_lake' ? 'night' : 'dream';
    },
    getBgmTheme: function () {
      return 'dream_wonderland';
    },
    getInitialVoiceIds: function () {
      return [];
    },
    getAllVoiceIds: function () {
      const Meta = window.LydiaGame.Content.CharactersMeta;
      return Meta && typeof Meta.collectVoiceIds === 'function'
        ? Meta.collectVoiceIds(window.LydiaGame.Content.Level5DreamDialogues)
        : [];
    },
    renderScene: function (ctx, state, t) {
      window.LydiaGame.Scenes.Level5Dream.render(ctx, state, t);
    },
    renderHero: function (ctx, state, t) {
      window.LydiaGame.Art.Characters.drawLydia(ctx, state, t, getCarriedItems(state.plot));
      if (
        state &&
        state.currentRoom === 'starlight_plaza' &&
        window.LydiaGame.Scenes.Level5Dream &&
        typeof window.LydiaGame.Scenes.Level5Dream.drawFlyingGems === 'function'
      ) {
        window.LydiaGame.Scenes.Level5Dream.drawFlyingGems(ctx, state, t);
      }
    },
    isInputBlocked: function (state) {
      return Boolean(
        (state.lydia && state.lydia.animState === 'hairSwing') ||
        (state.plot && state.plot.gemFlights && state.plot.gemFlights.length > 0) ||
        (state.plot && state.plot.festivalLit) ||
        (window.LydiaGame.Content.PlotHelpers && window.LydiaGame.Content.PlotHelpers.hasActiveSkinEgg(state))
      );
    },
    onStart: function (plotCtx) {
      const D = window.LydiaGame.Content.Level5DreamDialogues.dialogues;
      plotCtx.startDialogue(D.opening);
    },
    onBeforePortal: function (plotCtx, hs) {
      const state = plotCtx.state;
      const plot = state.plot;
      const D = window.LydiaGame.Content.Level5DreamDialogues.dialogues;
      if (hs.id === 'to_moon_castle' && !plot.chasmCrossed) {
        if (state.skin !== 'rapunzel') {
          plotCtx.startDialogue(D.chasmWrongSkin);
        } else if (!plot.hasHairRibbon) {
          plotCtx.startDialogue(D.chasmNeedRibbon);
        } else {
          startRapunzelChasmSwing(plotCtx, true);
        }
        return false;
      }
      return true;
    },
    onPointerDown: function (plotCtx, pt) {
      const state = plotCtx.state;
      const plot = state.plot;
      const D = window.LydiaGame.Content.Level5DreamDialogues.dialogues;
      // Handle clicking across the unfrozen river in Mirror Lake or across the uncrossed chasm in Starlight Chasm cleanly!
      if (state.currentRoom === 'mirror_lake' && !plot.iceBridgeBuilt && pt.x > 495) {
        state.lydia.pendingAction = {
          id: 'star_river',
          type: 'action',
          walkTargetX: 448,
          faceDir: 1,
          rect: { x: 495, y: 472, w: 290, h: 148 }
        };
        state.lydia.targetX = 448;
        state.tapRipple = { x: pt.x, y: Math.min(595, pt.y), life: 0.45, maxLife: 0.45, isHotspot: true };
        return true;
      }
      if (state.currentRoom === 'starlight_chasm' && !plot.chasmCrossed && pt.x > 465) {
        state.lydia.pendingAction = {
          id: 'moon_hook_swing',
          type: 'action',
          walkTargetX: 422,
          faceDir: 1,
          rect: { x: 525, y: 155, w: 240, h: 375 }
        };
        state.lydia.targetX = 422;
        state.tapRipple = { x: 645, y: 212, life: 0.48, maxLife: 0.48, isHotspot: true };
        return true;
      }
      return false;
    },
    onPostMove: function (plotCtx) {
      const state = plotCtx.state;
      const bounds = getEffectiveWalkBounds(state);
      if (state.lydia.x > bounds.maxX) {
        state.lydia.x = bounds.maxX;
        if (state.lydia.targetX > bounds.maxX) state.lydia.targetX = bounds.maxX;
      }
    },
    onHotspotAction: function (plotCtx, hs) {
      const state = plotCtx.state;
      const plot = state.plot;
      const skin = state.skin;
      const D = window.LydiaGame.Content.Level5DreamDialogues.dialogues;

      // ---- ROOM 1: STARLIGHT PLAZA ----
      if (hs.id === 'dream_mom') {
        plotCtx.startDialogue(getMomHint(plot, D));
        return;
      }

      if (hs.id === 'moon_lantern_tower') {
        if (plot.gemFlights && plot.gemFlights.length > 0) return;
        const toPlace = [];
        if (plot.gemSun && !plot.placedSun) toPlace.push({ kind: 'sun', targetY: 325 });
        if (plot.gemFrost && !plot.placedFrost) toPlace.push({ kind: 'frost', targetY: 360 });
        if (plot.gemRose && !plot.placedRose) toPlace.push({ kind: 'rose', targetY: 395 });
        if (plot.gemStar && !plot.placedStar) toPlace.push({ kind: 'star', targetY: 430 });

        if (toPlace.length > 0) {
          const C = window.LydiaGame.Constants;
          const sx = state.lydia.x + (state.lydia.faceDir >= 0 ? 18 : -18);
          const sy = C.WALK_Y - 96;
          plot.gemFlights = toPlace.map(function (g, idx) {
            return {
              kind: g.kind,
              startX: sx,
              startY: sy,
              targetX: 640,
              targetY: g.targetY,
              t: -idx * 0.36,
              dur: 0.88,
              done: false
            };
          });
          state.lydia.animState = 'happy';
          if (plotCtx.audio && typeof plotCtx.audio.playSfx === 'function') {
            plotCtx.audio.playSfx('dreamTransform');
          }
          plotCtx.spawnPickupParticles(sx, sy, ['#ffd35c', '#7ce2ff', '#ff7fb8', '#d698ff', '#fffdf4']);
          return;
        }
        if (plot.placedSun && plot.placedFrost && plot.placedRose && plot.placedStar) return;
        plotCtx.startDialogue(D.towerEmpty);
        return;
      }

      // ---- ROOM 2: RAINBOW CLOUD MARKET ----
      if (hs.id === 'dream_sherry') {
        if (plot.gaveHoney) {
          plotCtx.startDialogue(D.sherryAllDone);
          return;
        }
        if (plot.hasHoney) {
          plotCtx.startDialogue(D.sherryGiveBaker);
          return;
        }
        if (plot.sherryRevealedChest) {
          plotCtx.startDialogue(D.sherryAfterSecret);
          return;
        }
        if (skin !== 'rainbow') {
          plotCtx.startDialogue(D.sherryWrongSkin);
          return;
        }
        plot.sherryRevealedChest = true;
        plotCtx.audio.playHint();
        plotCtx.spawnPickupParticles(404, 465, ['#ff8aa8', '#ffe678', '#8ce3a4', '#85d4ff']);
        plotCtx.startDialogue(D.sherryRainbowSecret);
        return;
      }

      if (hs.id === 'mystery_cloud_chest') {
        if (plot.hasHoney) {
          plotCtx.startDialogue(D.chestAlreadyOpen);
          return;
        }
        if (!plot.sherryRevealedChest) {
          plotCtx.startDialogue(D.chestNeedSherry);
          return;
        }
        if (skin !== 'rainbow') {
          plotCtx.startDialogue(D.chestWrongSkin);
          return;
        }
        plot.hasHoney = true;
        plot.chestScanGlow = 1.6;
        if (plotCtx.audio && typeof plotCtx.audio.playSfx === 'function') {
          plotCtx.audio.playSfx('rainbowBeam');
        }
        plotCtx.spawnPickupParticles(680, 470, ['#ff8aa8', '#ffe078', '#8ce3c4', '#9ec8ff', '#d4a6ff']);
        plotCtx.startDialogue(D.chestOpenHoney);
        return;
      }

      if (hs.id === 'dream_baker') {
        if (plot.gaveHoney) {
          if (hasAllFourGems(plot)) {
            plotCtx.startDialogue(D.bakerAllDone);
          } else if (plot.gemSun) {
            plotCtx.startDialogue(D.bakerAfterForest);
          } else {
            plotCtx.startDialogue(D.bakerDone);
          }
          return;
        }
        if (!plot.hasHoney) {
          plotCtx.startDialogue(D.bakerNeedHoney);
          return;
        }
        plot.gaveHoney = true;
        plot.hasFeather = true;
        plotCtx.audio.playPickup();
        plotCtx.spawnPickupParticles(975, 455, ['#ffe078', '#e8d4ff', '#fff7cf']);
        plotCtx.startDialogue(D.bakerGiveFeather);
        return;
      }

      // ---- ROOM 3: ENCHANTED FOREST ----
      if (hs.id === 'dream_sarah') {
        if (plot.frogAwakened) {
          plotCtx.startDialogue(D.sarahAfterFrog);
          return;
        }
        if (plot.sarahTaughtSpell) {
          plotCtx.startDialogue(D.sarahRemindFeather);
          return;
        }
        if (skin !== 'wizard') {
          plotCtx.startDialogue(D.sarahWrongSkin);
          return;
        }
        plot.sarahTaughtSpell = true;
        if (plotCtx.audio && typeof plotCtx.audio.playSfx === 'function') {
          plotCtx.audio.playSfx('wandCast');
        }
        plotCtx.spawnPickupParticles(310, 420, ['#ffe078', '#c88ef0', '#fff7cf']);
        plotCtx.startDialogue(D.sarahTeachWizard);
        return;
      }

      if (hs.id === 'stone_frog_statue') {
        if (plot.frogAwakened) {
          plotCtx.startDialogue(hasAllFourGems(plot) ? D.frogAllDone : D.frogDone);
          return;
        }
        if (!plot.sarahTaughtSpell) {
          plotCtx.startDialogue(D.frogNeedSarah);
          return;
        }
        if (!plot.hasFeather) {
          plotCtx.startDialogue(D.frogNeedFeather);
          return;
        }
        if (skin !== 'wizard') {
          plotCtx.startDialogue(D.frogWrongSkin);
          return;
        }
        plot.frogAwakened = true;
        plot.gemSun = true;
        if (plotCtx.audio && typeof plotCtx.audio.playSfx === 'function') {
          plotCtx.audio.playSfx('transfigurePop');
        }
        plotCtx.spawnPickupParticles(648, 450, ['#ffd35c', '#98e89a', '#fff7cf', '#d4a6ff']);
        plotCtx.startDialogue(D.frogAwakenGem);
        return;
      }

      if (hs.id === 'dream_joyce') {
        if (plot.hasCloudPillow) {
          if (plot.gemFrost) {
            plotCtx.startDialogue(D.joyceAfterLake);
          } else if (plot.hasWindchime) {
            plotCtx.startDialogue(D.joyceAfterRose);
          } else {
            plotCtx.startDialogue(D.joyceDone);
          }
          return;
        }
        if (skin !== 'classic') {
          plotCtx.startDialogue(D.joyceWrongSkin);
          return;
        }
        plot.hasCloudPillow = true;
        plotCtx.audio.playPickup();
        plotCtx.spawnPickupParticles(955, 465, ['#ffffff', '#e8d4ff', '#ffe699', '#ffc8e2']);
        plotCtx.startDialogue(D.joyceClassicGift);
        return;
      }

      // ---- ROOM 4: FROZEN MIRROR LAKE ----
      if (hs.id === 'star_river') {
        if (plot.iceBridgeBuilt) return;
        if (skin !== 'elsa') {
          plotCtx.startDialogue(D.riverWrongSkin);
          return;
        }
        plot.iceBridgeBuilt = true;
        if (plotCtx.audio && typeof plotCtx.audio.playSfx === 'function') {
          plotCtx.audio.playSfx('iceMagic');
        }
        plotCtx.spawnPickupParticles(640, 540, ['#a8ecff', '#ffffff', '#6ec6e6', '#d8f6ff']);
        plotCtx.startDialogue(D.riverElsaFreeze);
        return;
      }

      if (hs.id === 'dream_dad') {
        if (plot.gemFrost) {
          plotCtx.startDialogue(plot.gemStar ? D.dadAfterStar : D.dadDone);
          return;
        }
        if (skin !== 'elsa') {
          plotCtx.startDialogue(D.dadWrongSkin);
          return;
        }
        if (!plot.hasWindchime) {
          plotCtx.startDialogue(plot.hasCloudPillow ? D.dadNeedRoseWindchime : D.dadNeedWindchime);
          return;
        }
        plot.gemFrost = true;
        plot.hasHairRibbon = true;
        if (plotCtx.audio && typeof plotCtx.audio.playSfx === 'function') {
          plotCtx.audio.playSfx('gemPlace');
        }
        plotCtx.spawnPickupParticles(1040, 465, ['#7ce2ff', '#ffe078', '#ffffff']);
        plotCtx.startDialogue(D.dadGiveFrostAndRibbon);
        return;
      }

      // ---- ROOM 5: STARLIGHT CHASM ----
      if (hs.id === 'dream_meng') {
        if (plot.gemStar) {
          plotCtx.startDialogue(D.mengGoPlaza);
          return;
        }
        if (plot.chasmCrossed) {
          plotCtx.startDialogue(D.mengAfterSwing);
          return;
        }
        if (skin !== 'rapunzel') {
          plotCtx.startDialogue(D.mengWrongSkin);
          return;
        }
        if (!plot.hasHairRibbon) {
          plotCtx.startDialogue(D.mengNeedRibbon);
          return;
        }
        plotCtx.startDialogue(D.mengReadySwing);
        return;
      }

      if (hs.id === 'moon_hook_swing') {
        if (skin !== 'rapunzel') {
          plotCtx.startDialogue(D.chasmWrongSkin);
          return;
        }
        if (!plot.hasHairRibbon) {
          plotCtx.startDialogue(D.chasmNeedRibbon);
          return;
        }
        const fromLeft = state.lydia.x < 645;
        startRapunzelChasmSwing(plotCtx, fromLeft);
        return;
      }

      // ---- ROOM 6: MOON CASTLE ----
      if (hs.id === 'dream_sonali') {
        if (plot.gemStar) {
          plotCtx.startDialogue(hasAllFourGems(plot) ? D.sonaliDone : D.sonaliNeedOthers);
        } else if (plot.prismLit) {
          plotCtx.startDialogue(D.sonaliNeedWizard);
        } else {
          plotCtx.startDialogue(D.sonaliIntro);
        }
        return;
      }

      if (hs.id === 'prism_pedestal') {
        if (plot.gemStar) {
          plotCtx.startDialogue(D.pedestalEmpty);
          return;
        }
        if (!plot.prismLit) {
          if (skin !== 'rainbow') {
            plotCtx.startDialogue(D.pedestalNeedRainbow);
            return;
          }
          plot.prismLit = true;
          if (plotCtx.audio && typeof plotCtx.audio.playSfx === 'function') {
            plotCtx.audio.playSfx('rainbowBeam');
          }
          plotCtx.spawnPickupParticles(640, 390, ['#ff8aa8', '#ffe078', '#8ce3c4', '#85d4ff', '#d4a6ff']);
          plotCtx.startDialogue(D.pedestalRainbowLit);
          return;
        }
        if (skin !== 'wizard') {
          plotCtx.startDialogue(D.pedestalNeedWizard);
          return;
        }
        plot.gemStar = true;
        if (plotCtx.audio && typeof plotCtx.audio.playSfx === 'function') {
          plotCtx.audio.playSfx('gemPlace');
        }
        plotCtx.spawnPickupParticles(640, 385, ['#d698ff', '#ffe078', '#ffffff', '#8be4ff']);
        plotCtx.startDialogue(D.pedestalWizardOpen);
        return;
      }

      // ---- ROOM 7: ROSE DREAM GARDEN (Aurora Sleep Magic + Joyce's Cloud Pillow -> Windchime + Rose Gem!) ----
      if (hs.id === 'sleepy_dragon') {
        const PH = window.LydiaGame.Content.PlotHelpers;
        if (plot.dragonAsleep) {
          if (plotCtx.audio && typeof plotCtx.audio.playSnore === 'function') {
            plotCtx.audio.playSnore({ cycles: 1, volume: 0.22 });
          }
          plotCtx.startDialogue(D.dragonSnoozing);
          return;
        }
        if (skin !== 'aurora') {
          plotCtx.startDialogue(D.dragonWideAwake);
          return;
        }
        if (!plot.hasCloudPillow) {
          plotCtx.startDialogue(D.dragonNeedPillow);
          return;
        }
        if (PH && typeof PH.startSkinMagicEgg === 'function') {
          PH.startSkinMagicEgg(plotCtx, {
            kind: 'aurora',
            charId: 'sleepy_dragon',
            targetX: 652,
            targetY: 540,
            size: 'child',
            lines: D.dragonFallAsleep,
            onDone: function () {
              plot.dragonAsleep = true;
              plot.hasWindchime = true;
              plotCtx.syncHud();
            }
          });
        }
        return;
      }

      if (hs.id === 'dream_rose_bloom') {
        if (plot.gemRose) {
          plotCtx.startDialogue(hasAllFourGems(plot) ? D.roseAllDone : D.roseAlreadyCollected);
          return;
        }
        if (!plot.dragonAsleep) {
          plotCtx.startDialogue(D.roseNeedSleep);
          return;
        }
        plot.gemRose = true;
        if (plotCtx.audio && typeof plotCtx.audio.playSfx === 'function') {
          plotCtx.audio.playSfx('gemPlace');
        }
        plotCtx.spawnPickupParticles(968, 412, ['#ff7fb8', '#ffd86b', '#ffc2df', '#fff7e8']);
        plotCtx.startDialogue(D.roseCollectGem);
        return;
      }
    },
    onUpdate: function (plotCtx, dt) {
      const state = plotCtx.state;
      const plot = state.plot;
      const D = window.LydiaGame.Content.Level5DreamDialogues.dialogues;
      const PH = window.LydiaGame.Content.PlotHelpers;
      if (state.phase !== 'playing') return false;

      if (plot.chestScanGlow > 0) {
        plot.chestScanGlow = Math.max(0, plot.chestScanGlow - dt * 1.1);
      }

      // Step Aurora sleep-magic beam on the Moonlight Dragon -> falls asleep on Cloud Pillow, releases Windchime & blooms Dream Rose!
      if (PH && typeof PH.stepSkinMagicEgg === 'function') {
        const egg = PH.getActiveSkinEgg(state);
        if (egg && egg.charId === 'sleepy_dragon' && (egg.phase === 'snore' || egg.phase === 'dialogue') && !plot.dragonAsleep) {
          plot.dragonAsleep = true;
          plot.hasWindchime = true;
          plotCtx.spawnPickupParticles(652, 465, ['#a8ecff', '#ffffff', '#e8d4ff', '#ffe078']);
          plotCtx.spawnPickupParticles(968, 418, ['#ff8ec4', '#ffd86b', '#ffe6f2', '#ffffff']);
          plotCtx.syncHud();
        }
        PH.stepSkinMagicEgg(plotCtx, dt);
      }
      if (plot.dragonAsleep && (plot.roseBloomProgress || 0) < 1) {
        plot.roseBloomProgress = Math.min(1, (plot.roseBloomProgress || 0) + dt * 1.05);
      }

      // Flying Dream Crystal Placement Animation (from Lydia -> exact Moon Lantern Tower sockets!)
      if (plot.gemFlights && plot.gemFlights.length > 0) {
        let allDone = true;
        plot.gemFlights.forEach(function (f) {
          if (f.done) return;
          f.t += dt;
          if (f.t < 0) {
            allDone = false;
            return;
          }
          const u = Math.min(1, f.t / f.dur);
          const col = f.kind === 'sun' ? '#ffd35c' : (f.kind === 'frost' ? '#7ce2ff' : (f.kind === 'rose' ? '#ff7fb8' : '#d698ff'));
          if (u < 1) {
            allDone = false;
            if (Math.random() < 0.55) {
              const ease = 0.5 - 0.5 * Math.cos(u * Math.PI);
              const gx = f.startX + (f.targetX - f.startX) * ease;
              const gy = f.startY + (f.targetY - f.startY) * ease - Math.sin(u * Math.PI) * 96;
              state.particles.push({
                kind: 'star',
                x: gx + (Math.random() - 0.5) * 14,
                y: gy + (Math.random() - 0.5) * 14,
                vx: (Math.random() - 0.5) * 32,
                vy: -18 - Math.random() * 24,
                size: 5 + Math.random() * 4,
                life: 0.48,
                maxLife: 0.48,
                color: Math.random() < 0.7 ? col : '#fffdf4'
              });
            }
          } else {
            f.done = true;
            if (f.kind === 'sun') plot.placedSun = true;
            if (f.kind === 'frost') plot.placedFrost = true;
            if (f.kind === 'rose') plot.placedRose = true;
            if (f.kind === 'star') plot.placedStar = true;
            if (plotCtx.audio && typeof plotCtx.audio.playSfx === 'function') {
              plotCtx.audio.playSfx('gemPlace');
            }
            plotCtx.spawnPickupParticles(f.targetX, f.targetY, [col, '#fffdf4', '#ffe078']);
            plotCtx.syncHud();
          }
        });

        if (allDone) {
          plot.gemFlights = [];
          if (plot.placedSun && plot.placedFrost && plot.placedRose && plot.placedStar) {
            plot.festivalLit = true;
            plot.festivalElapsed = 0;
            plot.finaleCast = createFinaleCast(state.lydia.x);
            state.lydia.animState = 'happy';
            plotCtx.spawnPickupParticles(640, 245, ['#ffd35c', '#7ce2ff', '#ff7fb8', '#d698ff', '#fffdf4']);
            plotCtx.startDialogue(D.towerPlaceAll, function () {
              plot.festivalTimer = 2.4;
            }, { locked: true });
          } else {
            plotCtx.startDialogue(D.towerPlaceOne, function () {
              if (state.lydia.animState === 'happy') state.lydia.animState = 'idle';
            });
          }
        }
        return true;
      }

      // Animated Rapunzel Golden-Hair Pendulum Swing across the Starlight Chasm!
      if (plot.hairSwing && plot.hairSwing.active) {
        const sw = plot.hairSwing;
        sw.t += dt;
        const u = Math.min(1, sw.t / sw.dur);
        const ease = 0.5 - 0.5 * Math.cos(u * Math.PI);
        state.lydia.swingAngle = sw.fromAngle + (sw.toAngle - sw.fromAngle) * ease;
        if (Math.random() < 0.65) {
          const sx = 645 - Math.sin(state.lydia.swingAngle) * 240;
          const sy = 212 + Math.cos(state.lydia.swingAngle) * 240;
          state.particles.push({
            kind: 'star',
            x: sx + (Math.random() - 0.5) * 24,
            y: sy + (Math.random() - 0.5) * 24,
            vx: (Math.random() - 0.5) * 40,
            vy: -20 - Math.random() * 35,
            size: 6 + Math.random() * 5,
            life: 0.55,
            maxLife: 0.55,
            color: Math.random() < 0.6 ? '#ffe078' : '#fff7cf'
          });
        }
        if (u >= 1) {
          sw.active = false;
          plot.hairSwing = null;
          plot.chasmCrossed = true;
          state.lydia.animState = 'happy';
          state.lydia.x = sw.landX;
          state.lydia.targetX = sw.landX;
          state.lydia.faceDir = sw.landX > 645 ? 1 : -1;
          plotCtx.spawnPickupParticles(sw.landX, 540, ['#ffe078', '#fff6c4', '#d4a6ff']);
          plotCtx.syncHud();
          if (sw.firstClear) {
            plotCtx.startDialogue(D.chasmSwungSuccess, function () {
              if (state.lydia.animState === 'happy') state.lydia.animState = 'idle';
            });
          } else {
            state.lydia.animState = 'idle';
          }
        }
        return true;
      }

      // Grand Star Festival Finale: advance portal walk-in choreography + staggered rising sky lanterns!
      if (plot.festivalLit) {
        plot.festivalElapsed = (plot.festivalElapsed || 0) + dt;
        const cast = plot.finaleCast || [];
        let allArrived = true;
        cast.forEach(function (m) {
          if (plot.festivalElapsed < m.delay) {
            allArrived = false;
            return;
          }
          m.started = true;
          m.alpha = Math.min(1, m.alpha + dt / 0.35);
          if (!m.arrived) {
            const dx = m.targetX - m.x;
            const step = m.speed * dt;
            if (Math.abs(dx) <= step) {
              m.x = m.targetX;
              m.arrived = true;
              m.faceDir = m.finalFace;
            } else {
              m.x += Math.sign(dx) * step;
              m.faceDir = dx >= 0 ? 1 : -1;
              m.walkPhase += dt * (m.speed * 0.055);
              allArrived = false;
            }
          }
        });

        if (plot.festivalTimer > 0 && !state.dialogue.blocking && allArrived) {
          plot.festivalTimer -= dt;
          if (Math.random() < 0.35) {
            plotCtx.spawnPickupParticles(
              180 + Math.random() * 920,
              160 + Math.random() * 220,
              ['#ffe078', '#ff8aa8', '#7ce2ff', '#d698ff', '#8ce3a4']
            );
          }
          if (plot.festivalTimer <= 0) {
            plotCtx.finishLevel();
            return true;
          }
        }
      }

      return false;
    }
  };
})();
