// Weekly badges and the league summary.
'use strict';

/* ---------- weekly badges ---------- */
const addDays = (k, n) => {
  const d = new Date(k + 'T12:00');
  d.setDate(d.getDate() + n);
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
};
const mondayOf = k => addDays(k, -((new Date(k + 'T12:00').getDay() + 6) % 7));
const weekDays = w => [0, 1, 2, 3, 4, 5, 6].map(i => addDays(w, i));
const weekTotal = w => weekDays(w).reduce((a, k) => a + (S.d[k] ? S.d[k].x : 0), 0);
const BADGES = {
  win: [
    'Weekly top XP',
    'Most XP among friends',
    '#d9902b',
    '<path d="M-18 12L-22-12l12 9L0-18l10 15 12-9-4 24z"/>',
    'Earn the most XP of anyone in your league over a week (Monday to Sunday).',
  ],
  week: [
    'Perfect week',
    'Daily goal all 7 days',
    '#e8637f',
    '<path d="M3-20c2 9 13 10 13 21a16 16 0 01-32 0c0-8 6-9 6-15 4 2 6 4 6 8 4-4 6-8 7-14z"/>',
    'Hit your daily goal every day from Monday to Sunday. Days off count.',
  ],
  star: [
    'Extra ace',
    '9 of 10 on an extra',
    '#7d6bf0',
    '<path d="M0-20l6 13 14 2-10 10 3 14-13-7-13 7 3-14-10-10 14-2z"/>',
    'Get at least 9 of 10 right on an extra practice. Tap the friend beside a finished unit.',
  ],
  up: [
    'Readiness up',
    'Higher than last week',
    '#179f9a',
    '<path d="M0-20L18 0H8v18H-8V0h-10z"/>',
    'End a week with a higher exam readiness than before.',
  ],
};
// Badges are handed out once, the first time the app is open after a week ends.
function award() {
  const wk = mondayOf(day()),
    last = addDays(wk, -7);
  let won = [];
  const theirs = (p, w) => {
    const m = p.summary || {};
    return m.week === w ? m.xp : m.prev && m.prev.week === w ? m.prev.xp : 0;
  };
  [...new Set(Object.keys(S.d).map(mondayOf))]
    .filter(w => w < wk && !S.b[w])
    .sort()
    .forEach(w => {
      const days = weekDays(w),
        mine = weekTotal(w),
        got = [];
      if (w === last && mine > 0 && OTHERS.length && OTHERS.every(p => mine >= theirs(p, w))) got.push('win');
      if (days.every(k => EXAM.daysOff.includes(k) || met(k))) got.push('week');
      if (days.some(k => S.aces[k])) got.push('star');
      const before = Object.keys(S.rh)
          .filter(k => k < w)
          .sort()
          .pop(),
        inWeek = days.filter(k => S.rh[k] != null);
      if (inWeek.length && S.rh[inWeek[inWeek.length - 1]] > S.rh[before || inWeek[0]]) got.push('up');
      S.b[w] = got;
      if (w === last) won = got;
    });
  return won;
}
function badge(id, count, on) {
  const [name, how, col, icon, full] = BADGES[id],
    times = count ? 'Earned ' + count + (count > 1 ? ' times.' : ' time.') : 'Not earned yet.',
    what = full + ' Handed out after each week ends.';
  const b = el(
    'button',
    'badge',
    `<svg viewBox="-46 -46 92 92" aria-hidden="true"><polygon points="0,-40 34.6,-20 34.6,20 0,40 -34.6,20 -34.6,-20" fill="${on ? col : '#2a3b50'}" stroke="${on ? col : '#3a4e66'}" stroke-width="6" stroke-linejoin="round"/><g fill="${on ? '#fff' : '#56708c'}">${icon}</g></svg><b>${name}</b><small>${how}</small>${count > 1 ? `<em>${count}x</em>` : ''}`,
  );
  b.type = 'button';
  b.title = what + ' ' + times;
  b.onclick = () => modal(name, what + ' ' + times, [['big ice', 'Got it']]);
  return b;
}
function wonPopup(ids) {
  const m = el('div', 'modal'),
    c = el('div'),
    row = el('div', 'won');
  ids.forEach(i => row.append(badge(i, 0, true)));
  c.append(
    tx('p', '', 'Last week'),
    tx('h3', '', ids.length === 1 ? 'You won a badge!' : 'You won ' + ids.length + ' badges!'),
    row,
    btn('big', 'Nice', () => m.remove()),
  );
  m.append(c);
  document.body.append(m);
  beep(SND.win);
  confetti();
}
function summary() {
  const r = readiness();
  return {
    prev: { week: addDays(mondayOf(day()), -7), xp: weekTotal(addDays(mondayOf(day()), -7)) },
    week: weekStart(),
    xp: weekXp(),
    streak: streak(),
    units: doneUnits(),
    ready: r.ready ? r.mid : null,
    cheers: S.cheers,
    day: day(),
  };
}
