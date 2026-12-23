// The yeti, the unit friends and the icons.
'use strict';

function yeti(mood) {
  const mouth =
    mood === 'sad' ? 'M48 82q12-9 24 0' : mood === 'wow' ? 'M46 74q14 24 28 0z' : 'M48 76q12 11 24 0';
  return `<svg viewBox="0 0 120 130" aria-hidden="true"><ellipse cx="60" cy="122" rx="38" ry="6" fill="#000" opacity=".25"/>
 <path d="M22 118C6 100 10 40 34 24c2-9 8-13 12-6 4-10 12-13 15-3 6-9 15-6 16 4 26 12 37 80 20 99z" fill="#eaf8ff"/>
 <path d="M34 30l-9-18 18 9zM86 30l9-18-18 9z" fill="#7fd4ff"/>
 <ellipse cx="60" cy="66" rx="30" ry="29" fill="#9fdcff"/>
 <circle cx="48" cy="58" r="8" fill="#fff"/><circle cx="72" cy="58" r="8" fill="#fff"/><circle cx="49.5" cy="59" r="4.5" fill="#12243a"/><circle cx="70.5" cy="59" r="4.5" fill="#12243a"/><circle cx="51" cy="57" r="1.6" fill="#fff"/><circle cx="72" cy="57" r="1.6" fill="#fff"/>
 <path d="${mouth}" stroke="#12243a" stroke-width="4" stroke-linecap="round" fill="${mood === 'wow' ? '#12243a' : 'none'}"/>
 <path d="M26 92q34 16 68 0l-4 13q-30 12-60 0z" fill="#ff7d97"/><path d="M80 102l10 22-13 1-6-20z" fill="#ff7d97"/>
 <ellipse cx="38" cy="120" rx="14" ry="7" fill="#9fdcff"/><ellipse cx="82" cy="120" rx="14" ry="7" fill="#9fdcff"/></svg>`;
}
// each unit has its own friend (friends.js); mixed reviews keep the yeti
const pal = (ui, mood) => window.CREW[ui % window.CREW.length].svg(mood);
const lpal = mood => (L.n == null ? yeti(mood) : pal(L.n, mood));
// before the server has given someone a look, derive a steady one from their name
function avatarFor(name, av) {
  if (!av) {
    let n = 0;
    for (const ch of String(name).toLowerCase()) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
    av = { h: n % 8, s: (n >>> 4) % 8, f: (n >>> 8) % 5 };
  }
  return window.avatar(av);
}
const I = {
  flame: c =>
    `<svg viewBox="0 0 24 24"><path d="M13 2c1 5 7 6 7 12a8 8 0 01-16 0c0-4 3-5 3-8 2 1 3 2 3 4 2-2 3-5 3-8z" fill="${c}"/></svg>`,
  gem: `<svg viewBox="0 0 24 24"><path d="M12 2l9 7-9 13L3 9z" fill="#7fd4ff"/><path d="M12 2l4 7-4 13-4-13z" fill="#c4ecff"/></svg>`,
  target: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ff7d97"/><circle cx="12" cy="12" r="6" fill="#fff"/><circle cx="12" cy="12" r="2.5" fill="#ff7d97"/></svg>`,
  heart: `<svg viewBox="0 0 24 24"><path d="M12 21C-4 11 4-2 12 6c8-8 16 5 0 15z" fill="#ff7d97"/></svg>`,
  lock: `<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3" fill="#56708c"/><path d="M8 11V8a4 4 0 018 0v3" stroke="#56708c" stroke-width="3" fill="none"/></svg>`,
  star: `<svg viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.5 5.700 21l1.500-7L2 9.300l7-.8z" fill="#fff" stroke="#fff" stroke-width="1.500" stroke-linejoin="round"/></svg>`,
  check: `<svg viewBox="0 0 24 24"><path d="M4 13l5 5L20 6" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  bulb: `<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 014 12.700V17H8v-2.300A7 7 0 0112 2z" fill="#ffd166"/><path d="M9 19.500h6M10 22h4" stroke="#8fb0cc" stroke-width="2" stroke-linecap="round"/></svg>`,
  home: `<svg viewBox="0 0 24 24"><path d="M2 12L12 3l10 9v9H2z" fill="#7fd4ff"/><path d="M1 13L12 3l11 10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="9" y="14" width="6" height="7" fill="#12243a"/></svg>`,
  redo: `<svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 11-3-5.700" stroke="#3fe0b0" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M14 1l7 5-8 4z" fill="#3fe0b0"/></svg>`,
  chart: `<svg viewBox="0 0 24 24"><rect x="3" y="12" width="5" height="9" rx="1.500" fill="#ffd166"/><rect x="10" y="7" width="5" height="14" rx="1.500" fill="#ff7d97"/><rect x="17" y="3" width="5" height="18" rx="1.500" fill="#7d6bf0"/></svg>`,
  cup: `<svg viewBox="0 0 24 24"><path d="M7 3h10v6a5 5 0 01-10 0zM10 15h4l1 4h2v2H7v-2h2z" fill="#ffd166"/><path d="M7 5H3c0 4 2 6 4 6M17 5h4c0 4-2 6-4 6" stroke="#ffd166" stroke-width="2" fill="none"/></svg>`,
  chest: o =>
    `<svg viewBox="0 0 80 64" width="80"><rect x="6" y="28" width="68" height="32" rx="6" fill="${o ? '#d9902b' : '#3a4e66'}"/><path d="${o ? 'M6 24L14 4h52l8 20z' : 'M6 30Q6 8 40 8t34 22z'}" fill="${o ? '#ffd166' : '#4b617b'}"/><rect x="33" y="26" width="14" height="16" rx="4" fill="${o ? '#fff3c4' : '#7890a8'}"/></svg>`,
  cap: `<svg class="cap" viewBox="0 0 300 34" preserveAspectRatio="none"><path d="M2 22C0 6 16 4 40 4h220c26 0 40 3 38 20-3 9-13 8-14 1-2-10-14-6-24-6-12 0-12 9-24 9s-10-10-30-10-16 6-34 6-20-7-40-7-18 12-30 12-8-11-28-11-18 5-34 5c-12 0-4 9-10 10s-8-3-8-11z" fill="#dff3ff"/></svg>`,
};
