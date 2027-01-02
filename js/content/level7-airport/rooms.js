(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const roomMapOrder = [
    { id: 'sfo_checkin', label: '值机大厅' },
    { id: 'sfo_security', label: '机场安检' },
    { id: 'sfo_gate', label: '国际候机厅' }
  ];

  const rooms = {
    sfo_checkin: {
      id: 'sfo_checkin',
      name: '旧金山机场 · 出发大厅',
      shortName: '值机大厅',
      surface: 'tile',
      walkBounds: { minX: 115, maxX: 1145 },
      defaultSpawnX: 430,
      hotspots: [
        // Peeking pink bunny ears (priority 4, appears right above suitcase zipper before rescued)
        {
          id: 'checkin_bunny',
          type: 'item',
          label: '小粉兔',
          actionVerb: '抱出来',
          rect: { x: 522, y: 376, w: 98, h: 112 },
          walkTargetX: 472,
          faceDir: 1,
          visible: function (state) {
            const p = state && state.plot;
            return Boolean(p && p.bunnyPeeking && !p.bunnyRescued);
          }
        },
        // Family luggage cart & suitcases on scale
        {
          id: 'checkin_luggage',
          type: 'action',
          label: '大行李箱',
          actionVerb: '托运行李',
          rect: { x: 474, y: 422, w: 168, h: 170 },
          walkTargetX: 446,
          faceDir: 1,
          visible: function (state) {
            return !(state && state.plot && state.plot.checkedIn);
          }
        },
        // Check-in counter & baggage belt
        {
          id: 'checkin_counter',
          type: 'action',
          label: '值机柜台',
          actionVerb: '办理托运',
          rect: { x: 650, y: 405, w: 298, h: 155 },
          walkTargetX: 625,
          faceDir: 1,
          visible: function (state) {
            return !(state && state.plot && state.plot.checkedIn);
          }
        },
        // Airport check-in agent behind counter
        {
          id: 'checkin_agent',
          type: 'npc',
          label: '地勤姐姐',
          actionVerb: '打招呼',
          rect: { x: 758, y: 292, w: 96, h: 165 },
          walkTargetX: 668,
          faceDir: 1,
          charInRoom: ['airportAgent', 'sfo_checkin']
        },
        // Mom & Dad in check-in hall
        {
          id: 'checkin_mom',
          type: 'npc',
          label: '妈妈',
          actionVerb: '聊聊天',
          rect: { x: 158, y: 318, w: 96, h: 282 },
          walkTargetX: 280,
          faceDir: -1,
          charInRoom: ['mom', 'sfo_checkin']
        },
        {
          id: 'checkin_dad',
          type: 'npc',
          label: '爸爸',
          actionVerb: '聊聊天',
          rect: { x: 286, y: 308, w: 98, h: 292 },
          walkTargetX: 405,
          faceDir: -1,
          charInRoom: ['dad', 'sfo_checkin']
        },
        // Departure flight board SFO -> PEK · G8
        {
          id: 'checkin_board',
          type: 'inspect',
          label: '航班信息牌',
          actionVerb: '看看',
          rect: { x: 428, y: 118, w: 344, h: 108 },
          walkTargetX: 590,
          faceDir: 1
        },
        // Right doorway -> Security checkpoint
        {
          id: 'portal_to_security',
          type: 'portal',
          label: '前往机场安检',
          actionVerb: '去安检',
          rect: { x: 1075, y: 210, w: 205, h: 390 },
          fullHeight: true,
          walkTargetX: 1135,
          faceDir: 1,
          targetRoom: 'sfo_security',
          targetSpawnX: 165,
          targetFaceDir: 1
        }
      ]
    },

    sfo_security: {
      id: 'sfo_security',
      name: '旧金山机场 · 机场安检区',
      shortName: '机场安检',
      surface: 'tile',
      walkBounds: { minX: 115, maxX: 1145 },
      defaultSpawnX: 165,
      hotspots: [
        // Left doorway <- Check-in hall
        {
          id: 'portal_back_checkin',
          type: 'portal',
          label: '返回出发大厅',
          actionVerb: '回大厅',
          rect: { x: 0, y: 210, w: 120, h: 390 },
          fullHeight: true,
          walkTargetX: 125,
          faceDir: -1,
          targetRoom: 'sfo_checkin',
          targetSpawnX: 1085,
          targetFaceDir: -1
        },
        // X-ray conveyor belt & glowing monitor
        {
          id: 'security_conveyor',
          type: 'action',
          label: 'X 光安检传送带',
          actionVerb: '过安检',
          rect: { x: 426, y: 318, w: 296, h: 240 },
          walkTargetX: 432,
          faceDir: 1
        },
        // Metal detector walk-through arch
        {
          id: 'security_arch',
          type: 'action',
          label: '安检门',
          actionVerb: '走过安检门',
          rect: { x: 830, y: 242, w: 138, h: 356 },
          walkTargetX: 795,
          faceDir: 1
        },
        // Friendly TSA Security Officer
        {
          id: 'security_officer',
          type: 'npc',
          label: '安检警官',
          actionVerb: '打招呼',
          rect: { x: 720, y: 306, w: 96, h: 292 },
          walkTargetX: 678,
          faceDir: 1,
          charInRoom: ['securityOfficer', 'sfo_security']
        },
        // Mom & Dad (rects synced dynamically before/after walking through the arch)
        {
          id: 'security_mom',
          type: 'npc',
          label: '妈妈',
          actionVerb: '聊聊天',
          rect: { x: 184, y: 318, w: 94, h: 282 },
          walkTargetX: 295,
          faceDir: -1,
          charInRoom: ['mom', 'sfo_security']
        },
        {
          id: 'security_dad',
          type: 'npc',
          label: '爸爸',
          actionVerb: '聊聊天',
          rect: { x: 278, y: 308, w: 98, h: 292 },
          walkTargetX: 392,
          faceDir: -1,
          charInRoom: ['dad', 'sfo_security']
        },
        // Right doorway -> International Gate Hall
        {
          id: 'portal_to_gate',
          type: 'portal',
          label: '前往国际候机厅',
          actionVerb: '去候机厅',
          rect: { x: 1085, y: 210, w: 195, h: 390 },
          fullHeight: true,
          walkTargetX: 1138,
          faceDir: 1,
          targetRoom: 'sfo_gate',
          targetSpawnX: 160,
          targetFaceDir: 1
        }
      ]
    },

    sfo_gate: {
      id: 'sfo_gate',
      name: 'SFO · 国际候机厅',
      shortName: '国际候机厅',
      surface: 'tile',
      walkBounds: { minX: 115, maxX: 1125 },
      defaultSpawnX: 160,
      hotspots: [
        // Left doorway <- Security checkpoint
        {
          id: 'portal_back_security',
          type: 'portal',
          label: '返回安检区',
          actionVerb: '回安检',
          rect: { x: 0, y: 210, w: 112, h: 390 },
          fullHeight: true,
          walkTargetX: 120,
          faceDir: -1,
          targetRoom: 'sfo_security',
          targetSpawnX: 1088,
          targetFaceDir: -1,
          visible: function (state) {
            return !(state && state.plot && state.plot.boardingAnim);
          }
        },
        // Cute blue airport water-bottle refill fountain
        {
          id: 'gate_water_fountain',
          type: 'action',
          label: '蓝色饮水机',
          actionVerb: '接满水壶',
          rect: { x: 204, y: 390, w: 104, h: 198 },
          walkTargetX: 332,
          faceDir: -1,
          visible: function (state) {
            return !(state && state.plot && state.plot.boardingAnim);
          }
        },
        // Three clear numbered boarding gates (G6, G7, G8)
        {
          id: 'gate_g6',
          type: 'action',
          label: 'G6 登机口',
          actionVerb: '看看 G6',
          rect: { x: 582, y: 382, w: 112, h: 168 },
          walkTargetX: 636,
          faceDir: 1,
          visible: function (state) {
            return !(state && state.plot && state.plot.boardingAnim);
          }
        },
        {
          id: 'gate_g7',
          type: 'action',
          label: 'G7 登机口',
          actionVerb: '看看 G7',
          rect: { x: 718, y: 382, w: 112, h: 168 },
          walkTargetX: 772,
          faceDir: 1,
          visible: function (state) {
            return !(state && state.plot && state.plot.boardingAnim);
          }
        },
        {
          id: 'gate_g8',
          type: 'action',
          label: 'G8 登机口',
          actionVerb: '刷登机牌',
          rect: { x: 856, y: 356, w: 102, h: 228 },
          walkTargetX: 838,
          faceDir: 1,
          visible: function (state) {
            return !(state && state.plot && state.plot.boardingAnim);
          }
        },
        // Gate Agent at G8
        {
          id: 'gate_agent',
          type: 'npc',
          label: '地勤姐姐',
          actionVerb: '打招呼',
          rect: { x: 962, y: 312, w: 94, h: 286 },
          walkTargetX: 890,
          faceDir: 1,
          charInRoom: ['airportAgent', 'sfo_gate'],
          visible: function (state) {
            return !(state && state.plot && state.plot.boardingAnim);
          }
        },
        // Mom & Dad waiting near window
        {
          id: 'gate_mom',
          type: 'npc',
          label: '妈妈',
          actionVerb: '聊聊天',
          rect: { x: 352, y: 318, w: 92, h: 282 },
          walkTargetX: 465,
          faceDir: -1,
          charInRoom: ['mom', 'sfo_gate'],
          visible: function (state) {
            return !(state && state.plot && state.plot.boardingAnim);
          }
        },
        {
          id: 'gate_dad',
          type: 'npc',
          label: '爸爸',
          actionVerb: '聊聊天',
          rect: { x: 452, y: 308, w: 96, h: 292 },
          walkTargetX: 562,
          faceDir: -1,
          charInRoom: ['dad', 'sfo_gate'],
          visible: function (state) {
            return !(state && state.plot && state.plot.boardingAnim);
          }
        },
        // Giant panoramic tarmac airliner outside window (optional fun tap!)
        {
          id: 'gate_window_plane',
          type: 'inspect',
          label: '窗外大飞机',
          actionVerb: '看大飞机',
          rect: { x: 245, y: 122, w: 525, h: 242 },
          walkTargetX: 470,
          faceDir: 1,
          visible: function (state) {
            return !(state && state.plot && state.plot.boardingAnim);
          }
        }
      ]
    }
  };

  function getVisibleHotspots(roomId, state) {
    return window.LydiaGame.World.getVisibleHotspots(rooms, roomId, state);
  }

  window.LydiaGame.Content.Level7AirportRooms = {
    roomMapOrder: roomMapOrder,
    rooms: rooms,
    getVisibleHotspots: getVisibleHotspots
  };
})();
