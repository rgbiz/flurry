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
// at most this many questions of one type in a lesson, multiple choice included
const CAP = 3;
// the first n of a priority list that fit the caps; a narrow pool (one topic) may go over to fill up
function pick(list, n = 10) {
  const out = new Set(),
    used = {};
  for (const o of list) {
    if (out.size >= n) break;
    if (out.has(o) || used[o.type] >= CAP) continue;
    out.add(o);
    used[o.type] = (used[o.type] || 0) + 1;
  }
  for (const o of list) {
    if (out.size >= n) break;
    out.add(o);
  }
  return [...out];
}
// random order, never the same type twice in a row when the mix allows it
function spread(items) {
  const pools = {},
    out = [];
  shuffle(items).forEach(o => (pools[o.type] = pools[o.type] || []).push(o));
  let last;
  while (out.length < items.length) {
    const left = items.length - out.length,
      open = Object.keys(pools).filter(t => pools[t].length),
      other = open.filter(t => t !== last),
      can = other.length ? other : open,
      bag = can.flatMap(t => pools[t].map(() => t));
    // a type holding more than half of what is left has to go now
    last = can.find(t => pools[t].length * 2 > left) || bag[Math.floor(Math.random() * bag.length)];
    out.push(pools[last].pop());
  }
  return out;
}
// how weak you are in a topic, from your own answers: the share of seen questions you still miss.
// One miss is not a pattern, and the + 4 keeps a barely seen topic from looking worse than it is
function weakness(id) {
  const seen = BY[id].filter(o => S.q[o.id]),
    shaky = seen.filter(isShaky).length;
  return shaky < 2 ? 0 : shaky / (seen.length + 4);
}
// your three weakest topics: lessons lean on these, and Progress names them
const focusTopics = () =>
  TOPICS.map(t => [weakness(t.id), t.id])
    .filter(x => x[0] > 0)
    .sort((a, b) => b[0] - a[0])
    .slice(0, 3)
    .map(x => x[1]);
// up to n more questions from your three weakest topics, taking turns: new ones first,
// then the ones you saw longest ago
function fromWeak(n) {
  const when = o => (S.q[o.id] ? S.q[o.id].t : 0);
  const pools = focusTopics().map(id =>
    shuffle(BY[id].filter(o => !isShaky(o))).sort((a, b) => when(a) - when(b)),
  );
  const out = [];
  for (let i = 0; pools.length && out.length < n && i < n; i++)
    pools.forEach(p => p[i] && out.length < n && out.push(p[i]));
  return out;
}
// a lesson of 10: the style's own first, then due misses (no more than 5), then a few from
// your weak topics, then new ones, then whatever you saw longest ago
function ten(first) {
  const all = allItems();
  return spread(
    pick([
      ...first,
      ...shuffle(all.filter(isDue)).slice(0, 5),
      ...fromWeak(3),
      ...freshSpread(all, 40),
      ...shuffle(all.filter(isShaky)),
      ...all.filter(o => S.q[o.id]).sort((a, b) => S.q[a.id].t - S.q[b.id].t),
      ...shuffle(all),
    ]),
  ).map(o => o.id);
}
function ofType(types, n) {
  const rank = o => (isDue(o) ? 0 : !S.q[o.id] ? 1 : isShaky(o) ? 2 : 3);
  return shuffle(allItems().filter(o => types.includes(o.type)))
    .sort((a, b) => rank(a) - rank(b) || (S.q[a.id] ? S.q[a.id].t : 0) - (S.q[b.id] ? S.q[b.id].t : 0))
    .slice(0, n);
}
function lessonFor(style) {
  if (style === 'warm') return ten(shuffle(allItems().filter(isShaky)).sort((a, b) => isDue(b) - isDue(a)));
  if (style === 'new') return ten(freshSpread(allItems(), 10));
  if (style === 'spot') return ten(ofType(['s'], 3));
  if (style === 'pic') return ten(ofType(['p'], 3));
  if (style === 'fill') return ten([...ofType(['b'], 3), ...ofType(['o'], 3)]);
  return ten([]);
}
function startLesson(n, i) {
  const [style, name] = STYLES[i];
  begin(lessonFor(style), { kind: 'path', n, i, name });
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
function mix(pool, n = 10) {
  // mostly shaky, a few you already get right; your weak topics go first
  const due1 = o => S.q[o.id].b >= 0 && S.q[o.id].due <= day(),
    weak = Object.fromEntries(TOPICS.map(t => [t.id, weakness(t.id)])),
    byWeak = (a, b) => weak[b.t] - weak[a.t],
    shaky = shuffle(pool.filter(o => S.q[o.id] && S.q[o.id].b >= 0)).sort(
      (a, b) => due1(b) - due1(a) || byWeak(a, b),
    );
  const strong = shuffle(pool.filter(o => S.q[o.id] && S.q[o.id].b < 0)),
    fresh = shuffle(pool.filter(o => !S.q[o.id])).sort(byWeak);
  const order = [
    ...shaky.slice(0, 7),
    ...strong.slice(0, 3),
    ...fresh,
    ...shaky.slice(7),
    ...strong.slice(3),
  ];
  return spread(pick(order, n)).map(o => o.id);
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
// if the next question is the type you just answered, bring a different one forward.
// Misses stay at the back until every question has had its first try.
function nextUp(type) {
  const redo = !!L.seen[L.queue[0]],
    j = L.queue.findIndex(x => !!L.seen[x] === redo && ITEM[x].type !== type);
  if (j > 0) L.queue.unshift(...L.queue.splice(j, 1));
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
    L.queue.push(L.queue.shift()); // missed: comes back at the end
  }
  nextUp(ITEM[id].type);
  save();
}
