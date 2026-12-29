(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Art = window.LydiaGame.Art || {};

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

  window.LydiaGame.Art.UI = {
    HUD_ICONS: HUD_ICONS
  };
})();
