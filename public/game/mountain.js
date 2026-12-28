// Readiness, weekly XP, and the units and stops on the mountain.
'use strict';

const weekStart = () => {
  const d = new Date();
  return day(-((d.getDay() + 6) % 7));
};
const weekXp = () =>
  Object.keys(S.d)
    .filter(k => k >= weekStart())
    .reduce((a, k) => a + S.d[k].x, 0);
/* the mountain: 30 units of six lessons, about an hour each */
const NAMES = EXAM.units,
  UNITN = NAMES.length,
  STYLES = [
    ['warm', 'Warm-up', 'what you missed'],
    ['new', 'New stuff', 'first looks'],
    ['spot', 'Spot the wrong one', 'find the false line'],
    ['pic', 'Picture round', 'spot it in a diagram'],
    ['fill', 'Fill and order', 'gaps and steps'],
    ['boss', 'Boss round', 'mixed, clear them all'],
  ];
const unitFull = n => STYLES.every((x, i) => S.k[n + '.' + i]);
const doneUnits = () => {
  let n = 0;
  while (n < UNITN && unitFull(n)) n++;
  return n;
};
const right = r => (r.ok != null ? r.ok : r.b < 0 ? 1 : 0);
function domainScore(ids) {
  const all = ids.flatMap(i => BY[i]),
    seen = all.filter(o => S.q[o.id]),
    c = seen.reduce((a, o) => a + right(S.q[o.id]), 0);
  const cov = seen.length / all.length,
    acc = (c + 2) / (seen.length + 4);
  return { n: seen.length, pct: seen.length ? c / seen.length : 0, est: cov * acc + (1 - cov) * 0.45 };
}
// Readiness goal, in tenths of a percent (800 = 80%). The real exam passes at 750 of 1000.
const GOAL = EXAM.readinessGoal;
function readiness() {
  const doms = DOMAINS.map(([name, w, ids]) => Object.assign({ name, w }, domainScore(ids)));
  const n = doms.reduce((a, d) => a + d.n, 0),
    tests = Object.values(S.tests)
      .sort((a, b) => a.t - b.t)
      .slice(-3);
  if (n < 80 && !tests.length) return { doms, n, ready: false };
  let est = doms.reduce((a, d) => a + d.w * d.est, 0) / 100;
  if (tests.length) {
    const tw =
      tests.reduce((a, t, i) => a + t.pct * (i + 1), 0) / tests.reduce((a, t, i) => a + i + 1, 0) / 100;
    est = n < 80 ? tw : tw * 0.6 + est * 0.4;
  }
  const mid = Math.round(est * 100) * 10,
    half = Math.round((40 + 80 * (1 - Math.min(1, n / 220)) + (tests.length ? 0 : 30)) / 10) * 10;
  return {
    doms,
    n,
    ready: true,
    mid,
    lo: Math.max(0, mid - half),
    hi: Math.min(1000, mid + half),
    chance: mid >= GOAL ? 'Ready' : mid >= GOAL - 80 ? 'Close' : 'Not yet',
  };
}
