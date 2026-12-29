(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Art = window.LydiaGame.Art || {};

  const AVATARS = {
    lydia:
      '<svg viewBox="0 0 72 72">' +
      '<ellipse cx="36" cy="43" rx="23" ry="25" fill="#281f24" stroke="#3b2e35" stroke-width="2"/>' +
      '<ellipse cx="34" cy="18" rx="16.5" ry="7.8" transform="rotate(-5 34 18)" fill="#281f24" stroke="#3b2e35" stroke-width="1.9"/>' +
      '<rect x="31" y="52" width="10" height="9" rx="3" fill="#ffe2cb" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<path d="M18 69 Q20 56 36 56 Q52 56 54 69 Z" fill="#edd8ee" stroke="#3b2e35" stroke-width="2"/>' +
      '<ellipse cx="36" cy="57.8" rx="9.5" ry="4" fill="#e0c2e5" stroke="#3b2e35" stroke-width="1.4"/>' +
      '<ellipse cx="36" cy="57.4" rx="6.2" ry="2.2" fill="#faf3fa"/>' +
      '<ellipse cx="33.8" cy="65.2" rx="2.3" ry="4.4" transform="rotate(-12 33.8 65.2)" fill="#b798c4"/>' +
      '<ellipse cx="38.8" cy="65.6" rx="2.2" ry="4.1" transform="rotate(14 38.8 65.6)" fill="#b798c4"/>' +
      '<ellipse cx="38.5" cy="65.2" rx="2.7" ry="1.6" fill="#7ab8df"/>' +
      '<ellipse cx="36" cy="40.5" rx="19.5" ry="17.8" fill="#ffe2cb" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M14.5 36.2 A21.8 21.8 0 0 1 57.5 36.2 Q48 36.8 43 36.4 Q42.2 34.0 41.4 36.4 Q35 36.8 31.2 36.4 Q30.4 34.0 29.6 36.4 Q22 36.8 14.5 36.2 Z" fill="#281f24"/>' +
      '<path d="M25 27.5 Q36 25.0 47.5 27.8" fill="none" stroke="#554652" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M25.5 38.2 Q28.8 36.9 32.0 38.1" fill="none" stroke="#3b2b2f" stroke-width="1.3" stroke-linecap="round"/>' +
      '<path d="M40.0 38.1 Q43.2 36.9 46.5 38.2" fill="none" stroke="#3b2b2f" stroke-width="1.3" stroke-linecap="round"/>' +
      '<ellipse cx="26.5" cy="46.2" rx="3.1" ry="1.8" fill="#ecac9a" opacity="0.28"/>' +
      '<ellipse cx="45.5" cy="46.2" rx="3.1" ry="1.8" fill="#ecac9a" opacity="0.28"/>' +
      '<ellipse cx="29.5" cy="41.8" rx="2.8" ry="2.1" fill="#241b20"/>' +
      '<ellipse cx="42.5" cy="41.8" rx="2.8" ry="2.1" fill="#241b20"/>' +
      '<circle cx="30.2" cy="41.1" r="0.95" fill="#ffffff"/>' +
      '<circle cx="43.2" cy="41.1" r="0.95" fill="#ffffff"/>' +
      '<path d="M34.8 44.8 Q36 45.9 37.2 44.8" fill="none" stroke="#d39a82" stroke-width="1.2" stroke-linecap="round"/>' +
      '<path d="M32.2 48.2 Q36 50.4 39.8 48.2" fill="none" stroke="#b86b64" stroke-width="1.75" stroke-linecap="round"/>' +
      '</svg>',
    mom:
      '<svg viewBox="0 0 72 72">' +
      '<ellipse cx="36" cy="43" rx="24.5" ry="25.5" fill="#684433" stroke="#3b2e35" stroke-width="2"/>' +
      '<rect x="31" y="51" width="10" height="10" rx="3" fill="#fde0c8" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<path d="M17 69 Q19 56 36 56 Q53 56 55 69 Z" fill="#7f9888" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M31 56 L36 65 L41 56 Z" fill="#fbf5e8"/>' +
      '<line x1="36" y1="64" x2="36" y2="70" stroke="#d7dad8" stroke-width="2.2"/>' +
      '<line x1="25" y1="57" x2="48" y2="69" stroke="#2a282e" stroke-width="5.2" stroke-linecap="round"/>' +
      '<ellipse cx="36" cy="39.5" rx="18.2" ry="19.2" fill="#fde0c8" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M14.5 39 A21.8 21.8 0 0 1 57.5 39 Q53 28 39 24.5 Q36 22.8 33 24.5 Q19 28 14.5 39 Z" fill="#684433"/>' +
      '<path d="M22 25.5 Q30 19.8 35 20.5 M39 20.8 Q45 21 51 26" fill="none" stroke="#895e47" stroke-width="2.1" stroke-linecap="round"/>' +
      '<path d="M24.2 33.4 Q28.2 31.8 32.0 33.2 M40.0 33.2 Q43.8 31.8 47.8 33.4" fill="none" stroke="#5a3f32" stroke-width="1.3" stroke-linecap="round"/>' +
      '<ellipse cx="26" cy="45.5" rx="3.4" ry="2.0" fill="#eba896" opacity="0.28"/>' +
      '<ellipse cx="46" cy="45.5" rx="3.4" ry="2.0" fill="#eba896" opacity="0.28"/>' +
      '<ellipse cx="29" cy="39.8" rx="2.3" ry="1.9" fill="#2a201f"/>' +
      '<ellipse cx="43" cy="39.8" rx="2.3" ry="1.9" fill="#2a201f"/>' +
      '<rect x="22" y="34.5" width="12.6" height="10.8" rx="4.4" fill="none" stroke="#878362" stroke-width="1.9"/>' +
      '<rect x="37.4" y="34.5" width="12.6" height="10.8" rx="4.4" fill="none" stroke="#878362" stroke-width="1.9"/>' +
      '<line x1="34.6" y1="39.2" x2="37.4" y2="39.2" stroke="#878362" stroke-width="1.8"/>' +
      '<path d="M31.4 48.2 Q36 51.8 40.6 48.2" fill="none" stroke="#b86258" stroke-width="1.9" stroke-linecap="round"/>' +
      '</svg>',
    teacher:
      '<svg viewBox="0 0 72 72">' +
      '<circle cx="22" cy="18" r="9" fill="#33252a" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="36" cy="35" r="21" fill="#33252a" stroke="#3b2e35" stroke-width="2"/>' +
      '<rect x="31" y="51" width="10" height="10" rx="3" fill="#fde0c8" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<path d="M18 69 Q20 56 36 56 Q52 56 54 69 Z" fill="#5a789c" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M27 56 L36 68 L45 56" fill="none" stroke="#fbf1dc" stroke-width="4"/>' +
      '<circle cx="36" cy="39" r="18.5" fill="#fde0c8" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M15 36 A21 21 0 0 1 57 36 Q44 37 32 33 Q22 36 15 36 Z" fill="#33252a"/>' +
      '<ellipse cx="26" cy="46" rx="3.6" ry="2.2" fill="#e88880" opacity="0.34"/>' +
      '<ellipse cx="46" cy="46" rx="3.6" ry="2.2" fill="#e88880" opacity="0.34"/>' +
      '<circle cx="29" cy="40" r="6" fill="none" stroke="#6c523e" stroke-width="1.9"/>' +
      '<circle cx="43" cy="40" r="6" fill="none" stroke="#6c523e" stroke-width="1.9"/>' +
      '<circle cx="29" cy="40" r="2.3" fill="#3b2e35"/>' +
      '<circle cx="43" cy="40" r="2.3" fill="#3b2e35"/>' +
      '<path d="M30 48 Q36 52.5 42 48" fill="none" stroke="#b95a50" stroke-width="2.1" stroke-linecap="round"/>' +
      '</svg>',
    friend:
      '<svg viewBox="0 0 72 72">' +
      '<circle cx="36" cy="37" r="20" fill="#402e2f" stroke="#3b2e35" stroke-width="2"/>' +
      '<rect x="31" y="52" width="10" height="9" rx="3" fill="#ffe0c7" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<path d="M20 69 Q22 57 36 57 Q50 57 52 69 Z" fill="#f6d27a" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="36" cy="41" r="18" fill="#ffe0c7" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M16 28 Q36 12 56 28 Z" fill="#5d86ad" stroke="#3b2e35" stroke-width="2"/>' +
      '<rect x="12" y="27" width="28" height="6" rx="3" fill="#5d86ad" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<ellipse cx="26" cy="47" rx="3.6" ry="2.2" fill="#eb867c" opacity="0.36"/>' +
      '<ellipse cx="46" cy="47" rx="3.6" ry="2.2" fill="#eb867c" opacity="0.36"/>' +
      '<circle cx="29" cy="41" r="2.7" fill="#3b2e35"/>' +
      '<circle cx="43" cy="41" r="2.7" fill="#3b2e35"/>' +
      '<path d="M30 49 Q36 53.5 42 49" fill="none" stroke="#c45e53" stroke-width="2.2" stroke-linecap="round"/>' +
      '</svg>',
    sonali:
      '<svg viewBox="0 0 72 72">' +
      '<ellipse cx="36" cy="42" rx="23" ry="25" fill="#241a1d" stroke="#3b2e35" stroke-width="2"/>' +
      '<rect x="31" y="51" width="10" height="10" rx="3" fill="#c6895f" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<path d="M18 69 Q20 56 36 56 Q52 56 54 69 Z" fill="#9b5b82" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M25 56 Q36 64 47 56" fill="none" stroke="#f2b84b" stroke-width="5"/>' +
      '<circle cx="36" cy="39" r="18.5" fill="#c6895f" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M15 37 A21 21 0 0 1 57 36 Q44 37 32 33 Q22 36 15 37 Z" fill="#241a1d"/>' +
      '<circle cx="36" cy="31" r="2" fill="#c94c4c"/>' +
      '<ellipse cx="26" cy="46" rx="3.6" ry="2.2" fill="#da6c66" opacity="0.34"/>' +
      '<ellipse cx="46" cy="46" rx="3.6" ry="2.2" fill="#da6c66" opacity="0.34"/>' +
      '<circle cx="29" cy="40" r="2.5" fill="#3b2e35"/>' +
      '<circle cx="43" cy="40" r="2.5" fill="#3b2e35"/>' +
      '<path d="M30 48 Q36 52.5 42 48" fill="none" stroke="#6c2d35" stroke-width="2.1" stroke-linecap="round"/>' +
      '</svg>',
    sherry:
      '<svg viewBox="0 0 72 72">' +
      '<circle cx="17" cy="24" r="9" fill="#332429" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="55" cy="24" r="9" fill="#332429" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="22" cy="30" r="3.4" fill="#f49bb4"/>' +
      '<circle cx="50" cy="30" r="3.4" fill="#f49bb4"/>' +
      '<circle cx="36" cy="35" r="21" fill="#332429" stroke="#3b2e35" stroke-width="2"/>' +
      '<rect x="31" y="52" width="10" height="9" rx="3" fill="#ffe0c7" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<path d="M21 69 Q22 57 36 57 Q50 57 51 69 Z" fill="#5fb3a9" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="36" cy="40" r="18.5" fill="#ffe0c7" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M15 37 A21 21 0 0 1 57 37 Q44 39 36 34 Q26 39 15 37 Z" fill="#332429"/>' +
      '<ellipse cx="26" cy="46" rx="3.8" ry="2.3" fill="#eb867c" opacity="0.42"/>' +
      '<ellipse cx="46" cy="46" rx="3.8" ry="2.3" fill="#eb867c" opacity="0.42"/>' +
      '<circle cx="29" cy="41" r="2.7" fill="#3b2e35"/>' +
      '<circle cx="43" cy="41" r="2.7" fill="#3b2e35"/>' +
      '<path d="M31 48 Q36 52.5 41 48" fill="none" stroke="#c45e53" stroke-width="2.2" stroke-linecap="round"/>' +
      '</svg>',
    joyce:
      '<svg viewBox="0 0 72 72">' +
      '<rect x="14" y="38" width="9" height="22" rx="4" fill="#3b292e" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<rect x="49" y="38" width="9" height="22" rx="4" fill="#3b292e" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<circle cx="36" cy="35" r="21" fill="#3b292e" stroke="#3b2e35" stroke-width="2"/>' +
      '<rect x="31" y="52" width="10" height="9" rx="3" fill="#ffe0c7" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<path d="M21 69 Q22 57 36 57 Q50 57 51 69 Z" fill="#9e8ac7" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="36" cy="40" r="18.5" fill="#ffe0c7" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M15 37 A21 21 0 0 1 57 37 Q44 39 36 34 Q26 39 15 37 Z" fill="#3b292e"/>' +
      '<path d="M18 28 Q36 15 54 28" fill="none" stroke="#f2b84b" stroke-width="4.5"/>' +
      '<ellipse cx="26" cy="46" rx="3.8" ry="2.3" fill="#eb867c" opacity="0.42"/>' +
      '<ellipse cx="46" cy="46" rx="3.8" ry="2.3" fill="#eb867c" opacity="0.42"/>' +
      '<circle cx="29" cy="41" r="2.7" fill="#3b2e35"/>' +
      '<circle cx="43" cy="41" r="2.7" fill="#3b2e35"/>' +
      '<path d="M31 48 Q36 52.5 41 48" fill="none" stroke="#c45e53" stroke-width="2.2" stroke-linecap="round"/>' +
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

  window.LydiaGame.Art.UI = {
    AVATARS: AVATARS,
    HUD_ICONS: HUD_ICONS
  };
})();
