// Player avatars: the mascot in different winter gear. av = {h: hat, s: scarf colour, f: fur colour}.
(function (g) {
  const SCARF = ['#ff7d97', '#3fe0b0', '#ffd166', '#7d6bf0', '#ff9a3c', '#2f7fe0', '#e5484d', '#7ac74f'];
  const FUR = [
    ['#eaf8ff', '#9fdcff'],
    ['#f3eaff', '#cdb4ff'],
    ['#eafff6', '#a5ecd0'],
    ['#fff1e8', '#ffcfae'],
    ['#ffeef4', '#ffc2d6'],
  ];
  const HATS = [
    // pom beanie
    c =>
      `<path d="M30 36q4-28 30-28t30 28z" fill="${c}"/><rect x="26" y="32" width="68" height="10" rx="5" fill="#fff"/><circle cx="60" cy="9" r="8" fill="#fff"/>`,
    // earmuffs
    c =>
      `<path d="M24 64C18 8 102 8 96 64" fill="none" stroke="#2b3f63" stroke-width="7" stroke-linecap="round"/><circle cx="23" cy="66" r="14" fill="${c}"/><circle cx="97" cy="66" r="14" fill="${c}"/>`,
    // ski goggles
    c =>
      `<rect x="24" y="24" width="72" height="24" rx="12" fill="#2b3f63"/><rect x="31" y="29" width="27" height="14" rx="7" fill="${c}"/><rect x="62" y="29" width="27" height="14" rx="7" fill="${c}"/><path d="M36 32h10M67 32h10" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`,
    // trapper hat with ear flaps
    c =>
      `<path d="M26 40q0-32 34-32t34 32z" fill="${c}"/><path d="M26 34q-10 4-8 40 2 10 14 4l4-40zM94 34q10 4 8 40-2 10-14 4l-4-40z" fill="${c}"/><rect x="28" y="28" width="64" height="14" rx="7" fill="#8a5a36"/>`,
    // santa hat
    c =>
      `<path d="M30 36Q36 2 70 6q26 4 30 40-14-18-26-16z" fill="#e5484d"/><rect x="26" y="30" width="62" height="11" rx="5.5" fill="#fff"/><circle cx="100" cy="46" r="8" fill="#fff"/>`,
    // long striped stocking cap
    c =>
      `<path d="M30 36q6-30 34-30 30 2 42 40l-10 6q-8-24-22-18l8 2z" fill="${c}"/><path d="M40 16q20-10 40 4M34 26q26-8 54 2" stroke="#fff" stroke-width="5" fill="none"/><rect x="26" y="31" width="68" height="10" rx="5" fill="#2b3f63"/><circle cx="101" cy="51" r="7" fill="#fff"/>`,
    // headlamp beanie
    c =>
      `<path d="M28 38q4-30 32-30t32 30z" fill="#2b3f63"/><rect x="26" y="30" width="68" height="10" rx="5" fill="${c}"/><circle cx="60" cy="24" r="11" fill="#8fb0cc"/><circle cx="60" cy="24" r="7" fill="#ffd166"/>`,
    // snow crown
    c =>
      `<path d="M34 36l-4-28 16 14 14-20 14 20 16-14-4 28z" fill="#ffd166"/><rect x="32" y="30" width="56" height="9" rx="4" fill="#d19c2e"/><circle cx="60" cy="24" r="5" fill="${c}"/>`,
  ];
  g.avatar = av => {
    const [body, face] = FUR[av.f % FUR.length],
      sc = SCARF[av.s % SCARF.length],
      hat = HATS[av.h % HATS.length];
    return `<svg viewBox="0 0 120 130" aria-hidden="true"><ellipse cx="60" cy="122" rx="38" ry="6" fill="#000" opacity=".22"/><path d="M22 118C6 100 10 40 34 24c2-9 8-13 12-6 4-10 12-13 15-3 6-9 15-6 16 4 26 12 37 80 20 99z" fill="${body}"/><ellipse cx="60" cy="66" rx="30" ry="29" fill="${face}"/><circle cx="48" cy="58" r="8" fill="#fff"/><circle cx="72" cy="58" r="8" fill="#fff"/><circle cx="49.5" cy="59" r="4.5" fill="#12243a"/><circle cx="70.5" cy="59" r="4.5" fill="#12243a"/><circle cx="51" cy="57" r="1.6" fill="#fff"/><circle cx="72" cy="57" r="1.6" fill="#fff"/><path d="M48 76q12 11 24 0" stroke="#12243a" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M26 92q34 16 68 0l-4 13q-30 12-60 0z" fill="${sc}"/><path d="M80 102l10 22-13 1-6-20z" fill="${sc}"/><ellipse cx="38" cy="120" rx="14" ry="7" fill="${face}"/><ellipse cx="82" cy="120" rx="14" ry="7" fill="${face}"/>${hat(sc)}</svg>`;
  };
  // a random look that nobody else in the league is wearing
  g.pickAvatar = used => {
    const pick = (n, k) => {
      const free = [...Array(n).keys()].filter(i => !used.some(u => u && u[k] === i));
      const from = free.length ? free : [...Array(n).keys()];
      return from[(Math.random() * from.length) | 0];
    };
    return { h: pick(HATS.length, 'h'), s: pick(SCARF.length, 's'), f: pick(FUR.length, 'f') };
  };
})(typeof window !== 'undefined' ? window : globalThis);
