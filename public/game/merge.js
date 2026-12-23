// Combine two copies of one player's progress without losing anything (used by the page and the server).
(function (root) {
  function mergeState(a, b) {
    const s = JSON.parse(JSON.stringify(a || {})),
      o = b || {};
    for (const f of ['q', 'd', 'l', 'ch', 'u', 'tests', 'cheers', 'seen']) s[f] = s[f] || {};
    for (const k in o.q || {}) if (!s.q[k] || o.q[k].t > s.q[k].t) s.q[k] = o.q[k];
    for (const k in o.d || {}) {
      const x = s.d[k] || { n: 0, x: 0, c: 0 },
        y = o.d[k];
      s.d[k] = { n: Math.max(x.n, y.n), x: Math.max(x.x, y.x), c: Math.max(x.c, y.c) };
    }
    for (const f of ['l', 'ch']) for (const k in o[f] || {}) s[f][k] = Math.max(s[f][k] || 0, o[f][k]);
    for (const k in o.u || {}) {
      const x = s.u[k] || { runs: {}, stars: 0, starDay: '' },
        y = o.u[k],
        runs = { ...x.runs };
      for (const d in y.runs) runs[d] = Math.max(runs[d] || 0, y.runs[d]);
      s.u[k] = {
        runs,
        stars: Math.max(x.stars, y.stars),
        starDay: x.starDay > y.starDay ? x.starDay : y.starDay,
      };
    }
    for (const k in o.tests || {}) s.tests[k] = o.tests[k];
    for (const f of ['b', 'rh', 'aces', 'k', 'ck', 'xs']) s[f] = s[f] || {};
    for (const f of ['k', 'ck']) for (const k in o[f] || {}) if (!s[f][k]) s[f][k] = o[f][k];
    for (const k in o.xs || {}) {
      const x = s.xs[k] || { stars: 0, starDay: '' },
        y = o.xs[k];
      s.xs[k] = { stars: Math.max(x.stars, y.stars), starDay: x.starDay > y.starDay ? x.starDay : y.starDay };
    }
    for (const k in o.b || {}) s.b[k] = [...new Set([...(s.b[k] || []), ...o.b[k]])];
    for (const k in o.rh || {}) if (s.rh[k] == null) s.rh[k] = o.rh[k];
    Object.assign(s.aces, o.aces || {});
    for (const f of ['cheers', 'seen'])
      for (const k in o[f] || {}) if (!s[f][k] || o[f][k] > s[f][k]) s[f][k] = o[f][k];
    s.v = 1;
    if (a && a.mute != null) s.mute = a.mute;
    else s.mute = o.mute || 0;
    return s;
  }
  root.mergeState = mergeState;
})(typeof window !== 'undefined' ? window : globalThis);
