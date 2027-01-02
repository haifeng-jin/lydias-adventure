(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const roomMapOrder = [
    { id: 'cabin_flight', label: '空中客舱' },
    { id: 'beijing_baggage', label: '北京机场' }
  ];

  const rooms = {
    cabin_flight: {
      id: 'cabin_flight',
      name: '跨太平洋宽体客机客舱',
      shortName: '空中客舱',
      surface: 'wood',
      walkBounds: { minX: 165, maxX: 1110 },
      defaultSpawnX: 350,
      hotspots: [
        {
          id: 'lydia_seat',
          type: 'action',
          label: 'Lydia 的靠窗座位',
          actionVerb: '系安全带',
          rect: { x: 244, y: 348, w: 168, h: 224 },
          walkTargetX: 350,
          faceDir: -1
        },
        {
          id: 'cabin_window',
          type: 'action',
          label: '大飞机舷窗',
          actionVerb: '看云朵',
          rect: { x: 185, y: 136, w: 660, h: 180 },
          walkTargetX: 455,
          faceDir: -1
        },
        {
          id: 'route_map',
          type: 'action',
          label: '航线地图屏幕',
          actionVerb: '看航线',
          rect: { x: 422, y: 352, w: 144, h: 104 },
          walkTargetX: 495,
          faceDir: 1
        },
        {
          id: 'cozy_blanket',
          type: 'action',
          label: '粉色飞机小毛毯',
          actionVerb: '盖毛毯小睡',
          rect: { x: 108, y: 392, w: 128, h: 162 },
          walkTargetX: 245,
          faceDir: -1,
          visible: function (state) {
            const p = state && state.plot;
            return Boolean(p && p.routeMapDone && !p.napDone && !p.napAnimating);
          }
        },
        {
          id: 'meal_cart',
          type: 'action',
          label: '空中美味餐车',
          actionVerb: '吃飞机餐',
          rect: { x: 798, y: 406, w: 148, h: 182 },
          walkTargetX: 755,
          faceDir: 1,
          visible: function (state) {
            const p = state && state.plot;
            return Boolean(p && p.mealCartReady && !p.napAnimating && !p.napDone);
          }
        },
        {
          id: 'mom_cabin',
          type: 'npc',
          label: '妈妈',
          actionVerb: '聊聊天',
          rect: { x: 582, y: 318, w: 94, h: 280 },
          walkTargetX: 540,
          faceDir: 1,
          charInRoom: ['mom', 'cabin_flight']
        },
        {
          id: 'dad_cabin',
          type: 'npc',
          label: '爸爸',
          actionVerb: '聊聊天',
          rect: { x: 688, y: 308, w: 96, h: 290 },
          walkTargetX: 645,
          faceDir: 1,
          charInRoom: ['dad', 'cabin_flight']
        },
        {
          id: 'flight_attendant',
          type: 'npc',
          label: '空乘阿姨',
          actionVerb: '打招呼',
          rect: { x: 956, y: 316, w: 96, h: 282 },
          walkTargetX: 905,
          faceDir: 1,
          charInRoom: ['flightAttendant', 'cabin_flight']
        }
      ]
    },

    beijing_baggage: {
      id: 'beijing_baggage',
      name: '北京机场到达行李大厅',
      shortName: '北京机场',
      surface: 'concrete',
      walkBounds: { minX: 150, maxX: 1130 },
      defaultSpawnX: 285,
      hotspots: [
        {
          id: 'baggage_carousel',
          type: 'action',
          label: '行李转盘',
          actionVerb: '找行李箱',
          rect: { x: 452, y: 382, w: 668, h: 204 },
          walkTargetX: 432,
          faceDir: 1
        },
        {
          id: 'mom_baggage',
          type: 'npc',
          label: '妈妈',
          actionVerb: '打招呼',
          rect: { x: 158, y: 318, w: 96, h: 280 },
          walkTargetX: 265,
          faceDir: -1,
          charInRoom: ['mom', 'beijing_baggage']
        },
        {
          id: 'dad_baggage',
          type: 'npc',
          label: '爸爸',
          actionVerb: '打招呼',
          rect: { x: 336, y: 308, w: 98, h: 290 },
          walkTargetX: 285,
          faceDir: 1,
          charInRoom: ['dad', 'beijing_baggage']
        }
      ]
    }
  };

  function getVisibleHotspots(roomId, state) {
    return window.LydiaGame.World.getVisibleHotspots(rooms, roomId, state);
  }

  window.LydiaGame.Content.Level8FlightRooms = {
    roomMapOrder: roomMapOrder,
    rooms: rooms,
    getVisibleHotspots: getVisibleHotspots
  };
})();
