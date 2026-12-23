// The Flurry crew: one friend per unit, all drawn in the same 120x130 box as the yeti.
(function (g) {
  const INK = '#12243a';
  const eyes = (y = 58, a = 48, b = 72, r = 8) =>
    `<circle cx="${a}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${b}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${a + 1.2}" cy="${y + 1}" r="${r * 0.57}" fill="${INK}"/><circle cx="${b - 1.2}" cy="${y + 1}" r="${r * 0.57}" fill="${INK}"/><circle cx="${a + 2.6}" cy="${y - 1.4}" r="${r * 0.2}" fill="#fff"/><circle cx="${b + 0.2}" cy="${y - 1.4}" r="${r * 0.2}" fill="#fff"/>`;
  const cheeks = (y = 73, a = 34, b = 86) =>
    `<ellipse cx="${a}" cy="${y}" rx="5" ry="3.2" fill="#ff7d97" opacity=".55"/><ellipse cx="${b}" cy="${y}" rx="5" ry="3.2" fill="#ff7d97" opacity=".55"/>`;
  const mouth = (mood, y = 76) =>
    mood === 'sad'
      ? `<path d="M50 ${y + 6}q10-8 20 0" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" fill="none"/>`
      : mood === 'wow'
        ? `<path d="M49 ${y - 1}q11 20 22 0z" fill="${INK}"/>`
        : `<path d="M50 ${y}q10 9 20 0" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
  const floor = '<ellipse cx="60" cy="123" rx="40" ry="6" fill="#000" opacity=".22"/>';
  const feet = c =>
    `<ellipse cx="42" cy="120" rx="14" ry="7" fill="${c}"/><ellipse cx="78" cy="120" rx="14" ry="7" fill="${c}"/>`;
  const scarf = c =>
    `<path d="M27 92q33 15 66 0l-4 13q-29 11-58 0z" fill="${c}"/><path d="M79 102l10 21-13 1-6-19z" fill="${c}"/>`;

  const crew = [
    {
      name: 'Flurry',
      kind: 'yeti',
      body: m =>
        `<path d="M22 118C6 100 10 40 34 24c2-9 8-13 12-6 4-10 12-13 15-3 6-9 15-6 16 4 26 12 37 80 20 99z" fill="#eaf8ff"/><path d="M34 30l-9-18 18 9zM86 30l9-18-18 9z" fill="#7fd4ff"/><ellipse cx="60" cy="66" rx="30" ry="29" fill="#9fdcff"/>${eyes()}${cheeks()}${mouth(m)}${scarf('#ff7d97')}${feet('#9fdcff')}`,
    },

    {
      name: 'Pip',
      kind: 'penguin',
      body: m =>
        `<path d="M26 118C10 86 18 20 60 20s50 66 34 98z" fill="#2b3f63"/><path d="M14 74q-12 22 2 36l14-22zM106 74q12 22-2 36l-14-22z" fill="#2b3f63"/><path d="M36 118C24 92 28 48 46 46q9-1 14 10 5-11 14-10c18 2 22 46 10 72z" fill="#fff"/>${eyes(56, 48, 72, 8)}${cheeks(70, 36, 84)}<path d="M50 68q10-6 20 0-4 12-10 14-6-2-10-14z" fill="#ffb03a"/>${m === 'wow' ? '<path d="M53 72h14l-7 7z" fill="' + INK + '"/>' : ''}<path d="M32 34q4-24 28-24t28 24z" fill="#ffd166"/><rect x="26" y="32" width="68" height="8" rx="4" fill="#f0b23a"/><rect x="54" y="10" width="12" height="22" rx="4" fill="#ffe08f"/>${feet('#ffb03a')}`,
    },

    {
      name: 'Juno',
      kind: 'arctic fox',
      body: m =>
        `<path d="M86 112q34-2 28-44-6 16-20 14-6 14-18 20z" fill="#d8e4f5"/><path d="M114 68q2 14-4 22-2-12-16-8 14 2 20-14z" fill="#fff"/><path d="M34 118q-8-32 8-46h36q16 14 8 46z" fill="#d8e4f5"/><path d="M24 46L20 8l30 22zM96 46l4-38-30 22z" fill="#d8e4f5"/><path d="M27 36l-2-20 16 12zM93 36l2-20-16 12z" fill="#ff9db2"/><path d="M18 58q4-34 42-34t42 34L60 92z" fill="#e9f0fb"/><path d="M18 58q20 2 30 16l12 8 12-8q10-14 30-16L60 92z" fill="#fff"/>${eyes(54, 45, 75, 8)}${cheeks(68, 32, 88)}<ellipse cx="60" cy="74" rx="6" ry="4.5" fill="${INK}"/>${mouth(m, 81)}${scarf('#7d6bf0')}${feet('#c3d3ec')}`,
    },

    {
      name: 'Mochi',
      kind: 'snow bunny',
      body: m =>
        `<ellipse cx="42" cy="28" rx="11" ry="28" fill="#fff" transform="rotate(-10 42 28)"/><ellipse cx="42" cy="30" rx="5" ry="19" fill="#ffb3c4" transform="rotate(-10 42 30)"/><path d="M68 46q-2-34 16-38 18 0 20 24-10-10-18-6-8 6-6 22z" fill="#fff"/><path d="M28 118q-12-26 6-44h52q18 18 6 44z" fill="#f2f6ff"/><ellipse cx="60" cy="66" rx="37" ry="32" fill="#fff"/>${eyes(60, 46, 74, 8)}${cheeks(76, 32, 88)}<path d="M55 71h10l-5 6z" fill="#ff7d97"/>${mouth(m, 80)}${m === 'happy' ? '<rect x="55.5" y="83" width="9" height="7" rx="2" fill="#fff" stroke="#c9d6ea" stroke-width="1.5"/>' : ''}${scarf('#3fe0b0')}${feet('#e3ebfa')}`,
    },

    {
      name: 'Bruno',
      kind: 'polar bear',
      body: m =>
        `<circle cx="30" cy="34" r="14" fill="#f4efe4"/><circle cx="90" cy="34" r="14" fill="#f4efe4"/><circle cx="30" cy="34" r="6" fill="#d9c9ae"/><circle cx="90" cy="34" r="6" fill="#d9c9ae"/><path d="M20 118Q4 30 60 28t40 90z" fill="#f4efe4"/>${eyes(56, 46, 74, 7)}<ellipse cx="60" cy="76" rx="20" ry="16" fill="#fffaf0"/><ellipse cx="60" cy="69" rx="8" ry="5.5" fill="${INK}"/>${mouth(m, 79)}<g fill="none" stroke="#c98b2e" stroke-width="3.5"><circle cx="46" cy="56" r="11"/><circle cx="74" cy="56" r="11"/><path d="M57 54q3-4 6 0"/></g>${scarf('#e8637f')}${feet('#e6dcc8')}`,
    },

    {
      name: 'Wally',
      kind: 'walrus',
      body: m =>
        `<path d="M14 120Q8 26 60 26t46 94z" fill="#b08a86"/><path d="M12 92Q-4 112 18 120l14-8zM108 92q16 20-6 28l-14-8z" fill="#9a7673"/>${eyes(50, 45, 75, 7)}<path d="M36 72l4 28 9-24zM84 72l-4 28-9-24z" fill="#fff" stroke="#e4dcd0" stroke-width="1.5"/><ellipse cx="46" cy="70" rx="17" ry="13" fill="#d2b2ab"/><ellipse cx="74" cy="70" rx="17" ry="13" fill="#d2b2ab"/><ellipse cx="60" cy="61" rx="8" ry="5" fill="${INK}"/><g fill="#8a6a68"><circle cx="40" cy="69" r="1.6"/><circle cx="46" cy="74" r="1.6"/><circle cx="50" cy="68" r="1.6"/><circle cx="70" cy="68" r="1.6"/><circle cx="74" cy="74" r="1.6"/><circle cx="80" cy="69" r="1.6"/></g>${m === 'wow' ? '<ellipse cx="60" cy="86" rx="7" ry="8" fill="' + INK + '"/>' : ''}<path d="M32 32q6-24 28-24t28 24z" fill="#179f9a"/><rect x="28" y="28" width="64" height="10" rx="5" fill="#0f716d"/><circle cx="60" cy="8" r="7" fill="#fff"/>`,
    },

    {
      name: 'Nori',
      kind: 'seal',
      body: m =>
        `<path d="M100 108q20-6 16 14-10-6-20 0z" fill="#9bb4cc"/><path d="M14 120Q10 34 60 34q46 0 46 78-4 10-46 10-40 0-46-2z" fill="#b9cde2"/><ellipse cx="60" cy="104" rx="30" ry="18" fill="#e4eefa"/>${eyes(62, 44, 76, 10)}<ellipse cx="60" cy="82" rx="17" ry="11" fill="#e4eefa"/><ellipse cx="60" cy="77" rx="6" ry="4" fill="${INK}"/>${mouth(m, 85)}<path d="M42 80l-18-3M42 85l-17 4M78 80l18-3M78 85l17 4" stroke="#6f879f" stroke-width="2" stroke-linecap="round"/>${cheeks(80, 30, 90)}<path d="M20 92q-16 12-8 26l20-12zM100 92q16 12 8 26l-20-12z" fill="#9bb4cc"/><path d="M26 46q34-30 68 0" stroke="#d9902b" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="16" y="42" width="14" height="24" rx="7" fill="#ffd166"/><rect x="90" y="42" width="14" height="24" rx="7" fill="#ffd166"/>`,
    },

    {
      name: 'Maple',
      kind: 'reindeer',
      body: m =>
        `<g stroke="#e8c48f" stroke-width="7" stroke-linecap="round" fill="none"><path d="M42 34Q30 26 28 6M32 20L16 14M78 34Q90 26 92 6M88 20l16-6"/></g><path d="M34 118q-8-32 8-48h36q16 16 8 48z" fill="#a8693f"/><ellipse cx="24" cy="50" rx="14" ry="8" fill="#a8693f" transform="rotate(25 24 50)"/><ellipse cx="96" cy="50" rx="14" ry="8" fill="#a8693f" transform="rotate(-25 96 50)"/><ellipse cx="60" cy="62" rx="33" ry="34" fill="#bd7c4d"/>${eyes(55, 47, 73, 8)}<ellipse cx="60" cy="79" rx="21" ry="15" fill="#f1d9bd"/><ellipse cx="60" cy="72" rx="8" ry="6" fill="#e8637f"/><circle cx="57.5" cy="70" r="2" fill="#fff" opacity=".8"/>${mouth(m, 82)}${cheeks(68, 35, 85)}${scarf('#2f7fe0')}${feet('#6f4428')}`,
    },

    {
      name: 'Bo',
      kind: 'snowman',
      body: m =>
        `<path d="M20 76L4 58M12 67L4 70M100 76l16-18M108 67l8 3" stroke="#8a5a36" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="96" r="30" fill="#f4fbff"/><circle cx="60" cy="52" r="30" fill="#fff"/>${eyes(48, 49, 71, 7)}<path d="M60 56l26 6-26 6z" fill="#ff9a3c"/>${mouth(m, 69)}<circle cx="60" cy="100" r="3.5" fill="${INK}"/><circle cx="60" cy="113" r="3.5" fill="${INK}"/><path d="M33 74q27 14 54 0l-3 12q-24 10-48 0z" fill="#e8637f"/><path d="M76 84l8 22-12 1-5-20z" fill="#e8637f"/><rect x="36" y="20" width="48" height="9" rx="4" fill="#2b3f63"/><path d="M43 22l3-20h28l3 20z" fill="#2b3f63"/><rect x="44" y="14" width="32" height="7" fill="#7fd4ff"/>`,
    },
  ];
  crew.forEach(c => {
    const draw = c.body;
    c.svg = (mood = 'happy') => `<svg viewBox="0 0 120 130" aria-hidden="true">${floor}${draw(mood)}</svg>`;
    c.inner = (mood = 'happy') => floor + draw(mood);
  });
  g.CREW = crew;
})(typeof module === 'object' ? module.exports : window);
