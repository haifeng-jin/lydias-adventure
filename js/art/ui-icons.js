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
      '<path d="M17 69 Q19 56 36 56 Q53 56 55 69 Z" fill="#f8f6f2" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M31 56 L36 65 L41 56 Z" fill="#ffffff"/>' +
      '<line x1="36" y1="64" x2="36" y2="70" stroke="#c8ccca" stroke-width="2.2"/>' +
      '<line x1="47" y1="57" x2="24" y2="69" stroke="#3b2e35" stroke-width="7.0" stroke-linecap="round"/>' +
      '<line x1="47" y1="57" x2="24" y2="69" stroke="#efe6f4" stroke-width="4.4" stroke-linecap="round"/>' +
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
      '<ellipse cx="36" cy="44" rx="23.5" ry="25.5" fill="#261e22" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="17.8" cy="45.5" r="2.6" fill="#f8f4ec" stroke="#9c9285" stroke-width="1"/>' +
      '<circle cx="54.2" cy="45.5" r="2.6" fill="#f8f4ec" stroke="#9c9285" stroke-width="1"/>' +
      '<rect x="31" y="51" width="10" height="10" rx="3" fill="#fce0c8" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<path d="M17 69 Q19 56 36 56 Q53 56 55 69 Z" fill="#5b7ca1" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M30 56 L36 66 L42 56 Z" fill="#fffdf8" stroke="#3b2e35" stroke-width="1.3"/>' +
      '<polygon points="27,55 35,58 30,63 24,59" fill="#fffdf8" stroke="#3b2e35" stroke-width="1.2"/>' +
      '<polygon points="45,55 37,58 42,63 48,59" fill="#fffdf8" stroke="#3b2e35" stroke-width="1.2"/>' +
      '<circle cx="36" cy="67.5" r="1.7" fill="#fbf5e8"/>' +
      '<circle cx="46.5" cy="63.5" r="3.2" fill="#f2b84b"/>' +
      '<circle cx="46.5" cy="63.5" r="1.5" fill="#784e30"/>' +
      '<ellipse cx="36" cy="39.5" rx="17.6" ry="19.2" fill="#fce0c8" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M15 39 A21.5 21.5 0 0 1 57 39 Q53 26.5 36 22.8 Q19 26.5 15 39 Z" fill="#261e22"/>' +
      '<path d="M24 25.5 Q36 20.5 48 25.5" fill="none" stroke="#50454d" stroke-width="2.1" stroke-linecap="round"/>' +
      '<path d="M25.0 34.4 Q28.8 32.8 32.4 34.2 M39.6 34.2 Q43.2 32.8 47.0 34.4" fill="none" stroke="#382c30" stroke-width="1.3" stroke-linecap="round"/>' +
      '<ellipse cx="26.5" cy="45.2" rx="3.2" ry="1.9" fill="#eba896" opacity="0.27"/>' +
      '<ellipse cx="45.5" cy="45.2" rx="3.2" ry="1.9" fill="#eba896" opacity="0.27"/>' +
      '<ellipse cx="29.4" cy="40.0" rx="2.3" ry="1.8" fill="#241b20"/>' +
      '<ellipse cx="42.6" cy="40.0" rx="2.3" ry="1.8" fill="#241b20"/>' +
      '<circle cx="30.0" cy="39.3" r="0.85" fill="#ffffff"/>' +
      '<circle cx="43.2" cy="39.3" r="0.85" fill="#ffffff"/>' +
      '<path d="M34.8 43.8 Q36 44.8 37.2 43.8" fill="none" stroke="#cf957b" stroke-width="1.15" stroke-linecap="round"/>' +
      '<path d="M32.0 47.6 Q36 50.0 40.0 47.6" fill="none" stroke="#b56157" stroke-width="1.7" stroke-linecap="round"/>' +
      '</svg>',
    friend:
      '<svg viewBox="0 0 72 72">' +
      '<circle cx="36" cy="38" r="20.5" fill="#54382b" stroke="#3b2e35" stroke-width="2"/>' +
      '<rect x="31" y="52" width="10" height="9" rx="3" fill="#ffe0c7" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<path d="M19 69 Q21 57 36 57 Q51 57 53 69 Z" fill="#f6d27a" stroke="#3b2e35" stroke-width="2"/>' +
      '<rect x="21" y="63" width="30" height="5" fill="#fbf5e8"/>' +
      '<circle cx="44" cy="60" r="2.8" fill="#5d86ad"/>' +
      '<ellipse cx="36" cy="41.5" rx="18.2" ry="17.2" fill="#ffe0c7" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M18 32 L24 37 L30 32 L36 37 L42 32 L48 37 L54 32 Z" fill="#54382b"/>' +
      '<path d="M15 29 Q36 12 57 29 Z" fill="#5d86ad" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="30" cy="23" r="3" fill="#f6d27a"/>' +
      '<rect x="11" y="27" width="30" height="6.5" rx="3" fill="#4c7194" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<path d="M25.5 39.0 Q29.0 37.5 32.5 39.0 M39.5 39.0 Q43.0 37.5 46.5 39.0" fill="none" stroke="#3d2a20" stroke-width="1.3" stroke-linecap="round"/>' +
      '<ellipse cx="26.5" cy="47.2" rx="3.1" ry="1.8" fill="#ecac9a" opacity="0.28"/>' +
      '<ellipse cx="45.5" cy="47.2" rx="3.1" ry="1.8" fill="#ecac9a" opacity="0.28"/>' +
      '<ellipse cx="29.4" cy="42.4" rx="2.5" ry="2.0" fill="#241b20"/>' +
      '<ellipse cx="42.6" cy="42.4" rx="2.5" ry="2.0" fill="#241b20"/>' +
      '<circle cx="30.0" cy="41.7" r="0.85" fill="#ffffff"/>' +
      '<circle cx="43.2" cy="41.7" r="0.85" fill="#ffffff"/>' +
      '<path d="M32.4 49.0 Q36 51.4 39.6 49.0" fill="none" stroke="#b86b64" stroke-width="1.75" stroke-linecap="round"/>' +
      '</svg>',
    sonali:
      '<svg viewBox="0 0 72 72">' +
      '<ellipse cx="36" cy="43" rx="23.5" ry="25.5" fill="#241a1d" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="17.8" cy="47.5" r="3.4" fill="none" stroke="#f2be49" stroke-width="1.9"/>' +
      '<circle cx="54.2" cy="47.5" r="3.4" fill="none" stroke="#f2be49" stroke-width="1.9"/>' +
      '<rect x="31" y="51" width="10" height="10" rx="3" fill="#c6895f" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<path d="M17 69 Q19 56 36 56 Q53 56 55 69 Z" fill="#9b5b82" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M23 56 Q36 64 49 56" fill="none" stroke="#f2b84b" stroke-width="6.5" stroke-linecap="round"/>' +
      '<circle cx="36" cy="64" r="1.7" fill="#f2b84b"/>' +
      '<ellipse cx="36" cy="39.5" rx="18.0" ry="18.8" fill="#c6895f" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M14.5 38 A21.8 21.8 0 0 1 57.5 38 Q48 31 38 25.5 Q24 28 14.5 38 Z" fill="#241a1d"/>' +
      '<path d="M24 25.5 Q36 20.5 48 26" fill="none" stroke="#504248" stroke-width="2.1" stroke-linecap="round"/>' +
      '<circle cx="36" cy="30.5" r="2.0" fill="#c94c4c"/>' +
      '<path d="M25.0 34.8 Q28.8 33.2 32.4 34.6 M39.6 34.6 Q43.2 33.2 47.0 34.8" fill="none" stroke="#241a1d" stroke-width="1.3" stroke-linecap="round"/>' +
      '<ellipse cx="26.5" cy="45.2" rx="3.2" ry="1.9" fill="#da8072" opacity="0.28"/>' +
      '<ellipse cx="45.5" cy="45.2" rx="3.2" ry="1.9" fill="#da8072" opacity="0.28"/>' +
      '<ellipse cx="29.4" cy="40.0" rx="2.4" ry="1.9" fill="#22181c"/>' +
      '<ellipse cx="42.6" cy="40.0" rx="2.4" ry="1.9" fill="#22181c"/>' +
      '<circle cx="30.0" cy="39.3" r="0.85" fill="#ffffff"/>' +
      '<circle cx="43.2" cy="39.3" r="0.85" fill="#ffffff"/>' +
      '<path d="M32.0 47.6 Q36 50.0 40.0 47.6" fill="none" stroke="#6c2d35" stroke-width="1.75" stroke-linecap="round"/>' +
      '</svg>',
    sherry:
      '<svg viewBox="0 0 72 72">' +
      '<circle cx="17" cy="24" r="9.2" fill="#2e2227" stroke="#3b2e35" stroke-width="2"/>' +
      '<circle cx="55" cy="24" r="9.2" fill="#2e2227" stroke="#3b2e35" stroke-width="2"/>' +
      '<ellipse cx="22.5" cy="30" rx="4.2" ry="2.8" transform="rotate(28 22.5 30)" fill="#f49bb4" stroke="#3b2e35" stroke-width="1"/>' +
      '<ellipse cx="49.5" cy="30" rx="4.2" ry="2.8" transform="rotate(-28 49.5 30)" fill="#f49bb4" stroke="#3b2e35" stroke-width="1"/>' +
      '<circle cx="36" cy="35" r="21.5" fill="#2e2227" stroke="#3b2e35" stroke-width="2"/>' +
      '<rect x="31" y="52" width="10" height="9" rx="3" fill="#ffe0c7" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<path d="M19 69 Q21 57 36 57 Q51 57 53 69 Z" fill="#5fb3a9" stroke="#3b2e35" stroke-width="2"/>' +
      '<ellipse cx="36" cy="58" rx="8.5" ry="3.4" fill="#52a399" stroke="#3b2e35" stroke-width="1.2"/>' +
      '<circle cx="36" cy="65" r="3" fill="#fffcf5"/>' +
      '<circle cx="36" cy="61.5" r="2.2" fill="#f6d165"/>' +
      '<ellipse cx="36" cy="40.5" rx="18.8" ry="17.5" fill="#ffe0c7" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M15 37 A21.5 21.5 0 0 1 57 37 Q46 39 40 36 Q36 39.2 32 36 Q26 39 15 37 Z" fill="#2e2227"/>' +
      '<path d="M26 28 Q36 25.2 46 28" fill="none" stroke="#56444b" stroke-width="2.1" stroke-linecap="round"/>' +
      '<path d="M25.5 38.4 Q28.8 37.0 32.0 38.2 M40.0 38.2 Q43.2 37.0 46.5 38.4" fill="none" stroke="#3b2c31" stroke-width="1.25" stroke-linecap="round"/>' +
      '<ellipse cx="26.5" cy="46.4" rx="3.1" ry="1.8" fill="#ecac9a" opacity="0.28"/>' +
      '<ellipse cx="45.5" cy="46.4" rx="3.1" ry="1.8" fill="#ecac9a" opacity="0.28"/>' +
      '<ellipse cx="29.4" cy="41.8" rx="2.6" ry="2.0" fill="#241b20"/>' +
      '<ellipse cx="42.6" cy="41.8" rx="2.6" ry="2.0" fill="#241b20"/>' +
      '<circle cx="30.1" cy="41.1" r="0.9" fill="#ffffff"/>' +
      '<circle cx="43.3" cy="41.1" r="0.9" fill="#ffffff"/>' +
      '<path d="M32.4 48.2 Q36 50.4 39.6 48.2" fill="none" stroke="#b86b64" stroke-width="1.75" stroke-linecap="round"/>' +
      '</svg>',
    joyce:
      '<svg viewBox="0 0 72 72">' +
      '<rect x="13" y="38" width="9" height="22" rx="4" fill="#3b292e" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<rect x="50" y="38" width="9" height="22" rx="4" fill="#3b292e" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<circle cx="17.5" cy="59" r="3" fill="#f2b84b" stroke="#3b2e35" stroke-width="1"/>' +
      '<circle cx="54.5" cy="59" r="3" fill="#f2b84b" stroke="#3b2e35" stroke-width="1"/>' +
      '<circle cx="36" cy="35" r="21.5" fill="#3b292e" stroke="#3b2e35" stroke-width="2"/>' +
      '<rect x="31" y="52" width="10" height="9" rx="3" fill="#ffe0c7" stroke="#3b2e35" stroke-width="1.6"/>' +
      '<path d="M19 69 Q21 57 36 57 Q51 57 53 69 Z" fill="#9e8ac7" stroke="#3b2e35" stroke-width="2"/>' +
      '<ellipse cx="30.5" cy="58.5" rx="5.6" ry="3.2" transform="rotate(14 30.5 58.5)" fill="#fffdf8" stroke="#3b2e35" stroke-width="1.2"/>' +
      '<ellipse cx="41.5" cy="58.5" rx="5.6" ry="3.2" transform="rotate(-14 41.5 58.5)" fill="#fffdf8" stroke="#3b2e35" stroke-width="1.2"/>' +
      '<circle cx="36" cy="65.5" r="1.8" fill="#f2b84b"/>' +
      '<ellipse cx="36" cy="40.5" rx="18.6" ry="17.5" fill="#ffe0c7" stroke="#3b2e35" stroke-width="2"/>' +
      '<path d="M15 37 A21.5 21.5 0 0 1 57 37 Q46 39 36 34.5 Q26 39 15 37 Z" fill="#3b292e"/>' +
      '<path d="M18 28 Q36 14 54 28" fill="none" stroke="#f2b84b" stroke-width="5"/>' +
      '<ellipse cx="46" cy="21" rx="4.2" ry="2.5" transform="rotate(20 46 21)" fill="#f2b84b" stroke="#3b2e35" stroke-width="1"/>' +
      '<path d="M25.5 38.4 Q28.8 37.0 32.0 38.2 M40.0 38.2 Q43.2 37.0 46.5 38.4" fill="none" stroke="#3b292e" stroke-width="1.25" stroke-linecap="round"/>' +
      '<ellipse cx="26.5" cy="46.4" rx="3.1" ry="1.8" fill="#ecac9a" opacity="0.28"/>' +
      '<ellipse cx="45.5" cy="46.4" rx="3.1" ry="1.8" fill="#ecac9a" opacity="0.28"/>' +
      '<ellipse cx="29.4" cy="41.8" rx="2.6" ry="2.0" fill="#241b20"/>' +
      '<ellipse cx="42.6" cy="41.8" rx="2.6" ry="2.0" fill="#241b20"/>' +
      '<circle cx="30.1" cy="41.1" r="0.9" fill="#ffffff"/>' +
      '<circle cx="43.3" cy="41.1" r="0.9" fill="#ffffff"/>' +
      '<path d="M32.4 48.2 Q36 50.4 39.6 48.2" fill="none" stroke="#b86b64" stroke-width="1.75" stroke-linecap="round"/>' +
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
