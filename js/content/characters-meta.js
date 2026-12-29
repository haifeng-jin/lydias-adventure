(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  // Shared character/speaker metadata & synthetic voice fallback cues
  const SPEAKERS = {
    lydia: {
      name: 'Lydia',
      cssClass: 'speaker-lydia',
      cue: { freq: 523.25, dur: 0.075, vol: 0.03, type: 'triangle', slideTo: 587.33 }
    },
    mom: {
      name: '妈妈',
      cssClass: 'speaker-mom',
      cue: { freq: 392.0, dur: 0.09, vol: 0.035, type: 'sine', slideTo: 440.0 }
    },
    teacher: {
      name: 'Ms. Meng',
      cssClass: 'speaker-teacher',
      cue: { freq: 440.0, dur: 0.09, vol: 0.035, type: 'sine', slideTo: 493.88 }
    },
    sarah: {
      name: 'Ms. Sarah',
      cssClass: 'speaker-sarah',
      cue: { freq: 415.3, dur: 0.09, vol: 0.035, type: 'sine', slideTo: 466.16 }
    },
    friend: {
      name: '小伙伴',
      cssClass: 'speaker-friend',
      cue: { freq: 587.33, dur: 0.08, vol: 0.032, type: 'triangle', slideTo: 659.25 }
    },
    sonali: {
      name: 'Ms. Sonali',
      cssClass: 'speaker-sonali',
      cue: { freq: 466.16, dur: 0.09, vol: 0.035, type: 'sine', slideTo: 523.25 }
    },
    sherry: {
      name: 'Sherry',
      cssClass: 'speaker-sherry',
      cue: { freq: 554.37, dur: 0.08, vol: 0.032, type: 'triangle', slideTo: 622.25 }
    },
    joyce: {
      name: 'Joyce',
      cssClass: 'speaker-joyce',
      cue: { freq: 587.33, dur: 0.08, vol: 0.032, type: 'triangle', slideTo: 659.25 }
    },
    hint: {
      name: '小提示',
      cssClass: 'speaker-hint',
      cue: { freq: 587.33, dur: 0.08, vol: 0.03, type: 'sine', slideTo: 659.25 }
    }
  };

  // All 86 active Gemini TTS voice clips (21 Level 1 + 65 Level 2)
  const VOICE_MANIFEST = {
    // Level 1 (21 clips)
    lydiaOpening: 'audio/lydia-opening.wav',
    lydiaBedBunny: 'audio/lydia-bed-bunny.wav',
    lydiaAlarmClock: 'audio/lydia-alarm-clock.wav',
    lydiaWindow: 'audio/lydia-window.wav',
    lydiaFridgeBeforeLunch: 'audio/lydia-fridge-before-lunch.wav',
    lydiaFridgeAfterLunch: 'audio/lydia-fridge-after-lunch.wav',
    lydiaWallClock: 'audio/lydia-wall-clock.wav',
    lydiaScooter: 'audio/lydia-scooter.wav',
    lydiaPickupBackpackOnly: 'audio/lydia-pickup-backpack-only.wav',
    lydiaPickupBackpackAll: 'audio/lydia-pickup-backpack-all.wav',
    lydiaPickupLunchOnly: 'audio/lydia-pickup-lunch-only.wav',
    lydiaPickupLunchAll: 'audio/lydia-pickup-lunch-all.wav',
    lydiaMissingBoth: 'audio/lydia-missing-both.wav',
    lydiaMissingBackpack: 'audio/lydia-missing-backpack.wav',
    lydiaMissingLunch: 'audio/lydia-missing-lunch.wav',
    lydiaReady: 'audio/lydia-ready.wav',
    lydiaBoarding: 'audio/lydia-boarding.wav',
    momMissingBoth: 'audio/mom-missing-both.wav',
    momMissingBackpack: 'audio/mom-missing-backpack.wav',
    momMissingLunch: 'audio/mom-missing-lunch.wav',
    momReady: 'audio/mom-ready.wav',

    // Level 2 (69 clips; total 90 clips)
    l2MomDropoff: 'audio/l2-mom-dropoff.wav',
    l2TeacherGreet: 'audio/l2-teacher-greet.wav',
    l2LydiaDropoff: 'audio/l2-lydia-dropoff.wav',
    l2SignHint: 'audio/l2-sign-hint.wav',
    l2DoorC4: 'audio/l2-door-c4.wav',
    l2DoorC5: 'audio/l2-door-c5.wav',
    l2DoorD6: 'audio/l2-door-d6.wav',
    l2SonaliNotYourClass: 'audio/l2-sonali-not-your-class.wav',
    l2LydiaReplySonali: 'audio/l2-lydia-reply-sonali.wav',
    l2LydiaToSherry: 'audio/l2-lydia-to-sherry.wav',
    l2SherryReply: 'audio/l2-sherry-reply.wav',
    l2LydiaToJoyce: 'audio/l2-lydia-to-joyce.wav',
    l2JoyceReply: 'audio/l2-joyce-reply.wav',
    l2D7ClosedPlayground: 'audio/l2-d7-closed-playground.wav',
    l2PgLydiaToSherry: 'audio/l2-pg-lydia-to-sherry.wav',
    l2PgSherryReply: 'audio/l2-pg-sherry-reply.wav',
    l2PgLydiaToJoyce: 'audio/l2-pg-lydia-to-joyce.wav',
    l2PgJoyceReply: 'audio/l2-pg-joyce-reply.wav',
    l2Flowerbed: 'audio/l2-flowerbed.wav',
    l2TeacherWelcomeD8: 'audio/l2-teacher-welcome-d8.wav',
    l2PutBackpack: 'audio/l2-put-backpack.wav',
    l2PutLunch: 'audio/l2-put-lunch.wav',
    l2NeedPutAway: 'audio/l2-need-put-away.wav',
    l2MengHandoffArt: 'audio/l2-meng-handoff-art.wav',
    l2SarahStartArt: 'audio/l2-sarah-start-art.wav',
    l2GetPaper: 'audio/l2-get-paper.wav',
    l2GetCrayons: 'audio/l2-get-crayons.wav',
    l2NeedArtSupplies: 'audio/l2-need-art-supplies.wav',
    l2FinishDrawing: 'audio/l2-finish-drawing.wav',
    l2SarahPraiseArt: 'audio/l2-sarah-praise-art.wav',
    l2MengStartLunch: 'audio/l2-meng-start-lunch.wav',
    l2TakeLunchToEat: 'audio/l2-take-lunch-to-eat.wav',
    l2NeedLunchFirst: 'audio/l2-need-lunch-first.wav',
    l2EatingLunch: 'audio/l2-eating-lunch.wav',
    l2TeacherGoPlayground: 'audio/l2-teacher-go-playground.wav',
    l2PlaySlide: 'audio/l2-play-slide.wav',
    l2PlaySwing: 'audio/l2-play-swing.wav',
    l2PlaySandbox: 'audio/l2-play-sandbox.wav',
    l2FriendAskBall: 'audio/l2-friend-ask-ball.wav',
    l2FoundBall: 'audio/l2-found-ball.wav',
    l2FriendThanks: 'audio/l2-friend-thanks.wav',
    l2PackBackpack: 'audio/l2-pack-backpack.wav',
    l2PackLunchbox: 'audio/l2-pack-lunchbox.wav',
    l2PackArtwork: 'audio/l2-pack-artwork.wav',
    l2TeacherStillSchool: 'audio/l2-teacher-still-school.wav',
    l2TeacherMissingItems: 'audio/l2-teacher-missing-items.wav',
    l2LydiaGoBackPack: 'audio/l2-lydia-go-back-pack.wav',
    l2TeacherPlaygroundDismissal: 'audio/l2-teacher-playground-dismissal.wav',
    l2LydiaPlaygroundDismissal: 'audio/l2-lydia-playground-dismissal.wav',
    l2TeacherAllPackedGoCar: 'audio/l2-teacher-all-packed-go-car.wav',
    l2LydiaAllPackedGoCar: 'audio/l2-lydia-all-packed-go-car.wav',
    l2TeacherGoodbye: 'audio/l2-teacher-goodbye.wav',
    l2MomPickup: 'audio/l2-mom-pickup.wav',
    l2LydiaGoHome: 'audio/l2-lydia-go-home.wav',
    // Level 2 - Dismissal Mom check + 7 specific missing-item lines
    l2MomCheckForgot: 'audio/l2-mom-check-forgot.wav',
    l2LydiaForgotAll: 'audio/l2-lydia-forgot-all.wav',
    l2LydiaForgotBpLu: 'audio/l2-lydia-forgot-bp-lu.wav',
    l2LydiaForgotBpArt: 'audio/l2-lydia-forgot-bp-art.wav',
    l2LydiaForgotLuArt: 'audio/l2-lydia-forgot-lu-art.wav',
    l2LydiaForgotBp: 'audio/l2-lydia-forgot-bp.wav',
    l2LydiaForgotLu: 'audio/l2-lydia-forgot-lu.wav',
    l2LydiaForgotArt: 'audio/l2-lydia-forgot-art.wav',
    // Level 2 - Main-task off-task reminders (Lydia)
    l2TaskFindD8: 'audio/l2-task-find-d8.wav',
    l2TaskPutAway: 'audio/l2-task-put-away.wav',
    l2TaskArtClass: 'audio/l2-task-art-class.wav',
    l2TaskLunchTime: 'audio/l2-task-lunch-time.wav',
    l2TaskPlayground: 'audio/l2-task-playground.wav',
    l2TaskPackUp: 'audio/l2-task-pack-up.wav',
    l2TaskGoHome: 'audio/l2-task-go-home.wav'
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
    VOICE_MANIFEST: VOICE_MANIFEST,
    getSpeakerCues: getSpeakerCues
  };
})();
