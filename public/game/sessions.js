// Picks which questions go in a lesson and records answers. L = the lesson in progress.
'use strict';

let view = 'home',
  L = null;
const app = $('#app');
const allItems = () => TOPICS.flatMap(t => BY[t.id]);
const isShaky = o => S.q[o.id] && S.q[o.id].b >= 0,
  isDue = o => isShaky(o) && S.q[o.id].due <= day();
// unseen questions, taking the least covered topics first so every topic shows up early
function freshSpread(list, n) {
  const share = {};
  TOPICS.forEach(t => (share[t.id] = BY[t.id].filter(o => S.q[o.id]).length / BY[t.id].length));
  const pool = shuffle(list.filter(o => !S.q[o.id])),
    out = [];
  while (out.length < n && pool.length) {
    let b = 0;
    for (let i = 1; i < pool.length; i++) if (share[pool[i].t] < share[pool[b].t]) b = i;
    const o = pool.splice(b, 1)[0];
    out.push(o);
    share[o.t] += 1 / BY[o.t].length;
  }
  return out;
}
// top a lesson up to 10: due misses (no more than 5), then new ones, then whatever you saw longest ago
function ten(first) {
  const out = [],
    have = new Set(),
    add = l => {
      for (const o of l) {
        if (out.length >= 10) break;
        if (!have.has(o)) {
          have.add(o);
          out.push(o);
        }
      }
    };
  const all = allItems().filter(o => o.type !== 'm');
  add(first);
  add(shuffle(all.filter(isDue)).slice(0, 5));
  add(freshSpread(all, 10));
  add(shuffle(all.filter(isShaky)));
  add(all.filter(o => S.q[o.id]).sort((a, b) => S.q[a.id].t - S.q[b.id].t));
  add(shuffle(all));
  return shuffle(out).map(o => o.id);
}
function ofType(types, n) {
  const rank = o => (isDue(o) ? 0 : !S.q[o.id] ? 1 : isShaky(o) ? 2 : 3);
  return shuffle(allItems().filter(o => types.includes(o.type)))
    .sort((a, b) => rank(a) - rank(b) || (S.q[a.id] ? S.q[a.id].t : 0) - (S.q[b.id] ? S.q[b.id].t : 0))
    .slice(0, n);
}
function lessonFor(style) {
  if (style === 'warm')
    return ten(
      shuffle(allItems().filter(isShaky))
        .sort((a, b) => isDue(b) - isDue(a))
        .slice(0, 10),
    );
  if (style === 'new')
    return ten(
      freshSpread(
        allItems().filter(o => o.type !== 'm'),
        10,
      ),
    );
  if (style === 'match') return ten(ofType(['m'], 3));
  if (style === 'pic') return ten(ofType(['p'], 5));
  if (style === 'fill') return ten(ofType(['b', 'o'], 6));
  return ten([]);
}
function startLesson(n, i) {
  const [style, name] = STYLES[i];
  begin(lessonFor(style), { kind: 'path', n, i, name, lives: style === 'boss' });
}
function startExtra(n) {
  begin(mix(allItems().filter(o => S.q[o.id])), { kind: 'extra', n, name: 'Extra practice' });
}
function startPack() {
  begin(mix(allItems()), { kind: 'pack', name: 'Summit pack' });
}
// the next thing on the mountain
function goNext() {
  const n = doneUnits();
  if (n >= UNITN) return startPack();
  startLesson(
    n,
    STYLES.findIndex((x, i) => !S.k[n + '.' + i]),
  );
}
function begin(queue, opts) {
  if (!queue.length) return;
  L = Object.assign(
    {
      queue,
      total: queue.length,
      done: 0,
      hearts: 3,
      xp: 0,
      first: 0,
      right: 0,
      seen: {},
      t0: Date.now(),
      missed: 0,
    },
    opts,
  );
  view = 'lesson';
  L.wasMet = met(day());
  render();
}
// topics under 60% on the latest imported test
function weakTopics() {
  const t = Object.values(S.tests)
    .filter(t => t.topics)
    .sort((a, b) => b.t - a.t)[0];
  return new Set(t ? Object.keys(t.topics).filter(k => BY[k] && t.topics[k][0] / t.topics[k][1] < 0.6) : []);
}
function mix(pool, n = 10) {
  // mostly shaky, a few you already get right
  const due1 = o => S.q[o.id].b >= 0 && S.q[o.id].due <= day(),
    weak = weakTopics(),
    w = o => (weak.has(o.t) ? 1 : 0);
  const shaky = shuffle(pool.filter(o => S.q[o.id] && S.q[o.id].b >= 0)).sort(
    (a, b) => due1(b) - due1(a) || w(b) - w(a),
  );
  const strong = shuffle(pool.filter(o => S.q[o.id] && S.q[o.id].b < 0)),
    fresh = shuffle(pool.filter(o => !S.q[o.id])).sort((a, b) => w(b) - w(a));
  const out = shaky.slice(0, 7);
  out.push(...strong.slice(0, Math.min(3, n - out.length)));
  for (const src of [fresh, shaky.slice(7), strong.slice(3)])
    for (const o of src) {
      if (out.length >= n) break;
      if (!out.includes(o)) out.push(o);
    }
  return shuffle(out).map(o => o.id);
}
const extraRec = n => S.xs[n] || (S.xs[n] = { stars: 0, starDay: '' });
function extraPanel(n) {
  const r = extraRec(n);
  if (!unitFull(n))
    return modal('Extra practice', 'Finish all six lessons in unit ' + (n + 1) + ' to open it.', [
      ['big ice', 'OK'],
    ]);
  modal(
    'Extra: unit ' + (n + 1),
    '★'.repeat(r.stars) +
      '☆'.repeat(3 - r.stars) +
      ' · 10 questions, mostly ones you missed. Get 9 right for a star, one a day.',
    [
      ['big', 'Start', () => startExtra(n)],
      ['link', 'Not now'],
    ],
  );
}
function startTopic(tp) {
  begin(mix(BY[tp.id]), { kind: 'topic', id: tp.id, name: tp.name });
}
function startReview() {
  let open = allItems().filter(o => S.q[o.id]);
  if (open.length < 10) open = allItems();
  begin(mix(open), { kind: 'review', name: 'Daily mix' });
}
function record(id, ok) {
  const r = S.q[id] || { b: -1, due: '', n: 0, t: 0 };
  r.n++;
  r.t = Date.now();
  r.ok = ok ? 1 : 0;
  if (!ok) {
    r.b = 0;
    r.due = day(1);
  } else if (r.b >= 0 && r.due <= day()) {
    r.b++;
    if (r.b > 2) {
      r.b = -1;
      r.due = '';
    } else r.due = day([1, 3, 7][r.b]);
  }
  S.q[id] = r;
}
function answered(id, ok, hinted) {
  const k = day(),
    d = S.d[k] || (S.d[k] = { n: 0, x: 0, c: 0 }),
    first = !L.seen[id];
  if (first) {
    L.seen[id] = 1;
    L.first++;
    d.n++;
    if (ok) {
      L.right++;
      d.c++;
    }
    record(id, ok);
  }
  if (ok) {
    const gain = (first ? (hinted ? 5 : 10) : 5) * (L.mult || 1);
    d.x += gain;
    L.xp += gain;
    L.done++;
    L.queue.shift();
  } else {
    L.missed++;
    if (L.lives) L.hearts--;
    L.queue.push(L.queue.shift());
  }
  save();
}
