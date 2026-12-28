// The Review, Progress and League tabs, and sign-in.
'use strict';

function review(main) {
  const w = el('div', 'pad');
  main.append(w);
  const recs = Object.keys(S.q)
      .filter(k => ITEM[k])
      .map(k => S.q[k]),
    nDue = due().length,
    soon = recs.filter(r => r.b >= 0 && r.due > day()).length,
    strong = recs.filter(r => r.b < 0).length;
  w.append(
    el(
      'div',
      'cards',
      `<div style="--c:#ff7d97"><small>Due today</small><b>${nDue}</b></div><div style="--c:#ffd166"><small>Coming back</small><b>${soon}</b></div><div style="--c:#3fe0b0"><small>Strong</small><b>${strong}</b></div>`,
    ),
  );
  const a = el('div', 'panel');
  a.style.marginTop = '14px';
  a.append(
    tx('b', '', "Today's mix: 10 questions"),
    tx(
      'p',
      '',
      'Miss one and it comes back after 1 day, then 3, then 7. Get all three right and it counts as strong. Each mix takes shaky ones first, then a few strong ones so you keep them.',
    ),
    btn('big', "Start today's mix", startReview),
  );
  w.append(a);
  const b = el('div', 'panel');
  b.append(tx('b', '', 'Drill one topic'), tx('p', '', '10 questions on just that topic.'));
  TOPICS.forEach(t => b.append(btn('opt', t.name, () => startTopic(t))));
  w.append(b);
}
// one score, a 0 to 100% track with the likely range and the goal line, and the gap
function meter(r) {
  const n = v => Math.round(v / 10),
    mid = n(r.mid),
    lo = n(r.lo),
    hi = n(r.hi),
    goal = n(GOAL),
    gap = goal - mid;
  const chip = { Ready: 'good', Close: 'near', 'Not yet': 'far' }[r.chance];
  const m = el('div', 'meter');
  m.setAttribute(
    'aria-label',
    'Readiness about ' +
      mid +
      ' percent, likely ' +
      lo +
      ' to ' +
      hi +
      ', goal ' +
      goal +
      '. ' +
      r.chance +
      '.',
  );
  m.innerHTML = `<div class="score"><b>${mid}%</b><em class="${chip}">${r.chance}</em></div>
<div class="track"><i class="zone" style="left:${goal}%"></i><i class="range" style="left:${lo}%;width:${hi - lo}%"></i><i class="line" style="left:${goal}%"><span>Goal ${goal}%</span></i><i class="dot" style="left:${mid}%"></i></div>
<div class="likely">likely ${lo} to ${hi}%</div>
<div class="gap"><b>${gap > 0 ? gap + ' points to your goal' : gap < 0 ? -gap + ' points above your goal' : 'Right on your goal'}</b><span>Rough estimate</span></div>`;
  return m;
}
/* ---------- practice test import ---------- */
function sheetModal() {
  const m = el('div', 'modal'),
    c = el('div', 'tall');
  m.append(c);
  m.onclick = e => {
    if (e.target === m) m.remove();
  };
  document.body.append(m);
  return { m, c };
}
// the areas saved with an earlier imported test
function testSheet(r) {
  const { m, c } = sheetModal();
  c.append(
    tx('h3', '', r.name || 'Practice test'),
    el('div', 'bigpct', `<b>${r.pct}%</b><span>goal ${GOAL / 10}%</span>`),
  );
  Object.entries(r.topics || {})
    .sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])
    .forEach(([id, [ok, n]]) => {
      const t = TOPICS.find(t => t.id === id),
        pc = (ok / n) * 100,
        row = el('div', 'row');
      row.append(tx('span', '', t ? t.name : 'Something else'), tx('span', '', ok + ' of ' + n));
      c.append(
        row,
        el(
          'div',
          'bar ' + (pc < 50 ? 'low' : pc < GOAL / 10 ? 'mid' : 'high'),
          `<i style="width:${Math.max(4, pc)}%"></i>`,
        ),
      );
    });
  c.append(btn('big ice', 'Close', () => m.remove()));
}
function stats(main) {
  const w = el('div', 'pad');
  main.append(w);
  const r = readiness(),
    p = el('div', 'panel');
  p.append(tx('small', 'ready-h', 'EXAM READINESS'));
  if (r.ready) p.append(meter(r));
  else
    p.append(
      tx('h2', '', 'Not enough yet'),
      tx('p', '', 'Answer ' + (80 - r.n) + ' more different questions, or add a practice score.'),
    );
  r.doms.forEach(d => {
    const row = el('div', 'row');
    row.append(
      tx('span', '', d.name + ' (' + d.w + '%)'),
      tx('span', '', d.n ? Math.round(d.pct * 100) + '% right' : 'not started'),
    );
    p.append(row, el('div', 'bar', `<i style="width:${d.pct * 100}%"></i>`));
  });
  const focus = focusTopics().map(id => TOPICS.find(t => t.id === id).name);
  if (focus.length) {
    const line = el('p', 'focus');
    line.append(
      'You are getting extra questions on ',
      tx('b', '', focus.join(' · ')),
      ' because you still miss some there.',
    );
    p.append(line);
  }
  const inp = el('input');
  inp.id = 'test';
  inp.type = 'number';
  inp.min = 0;
  inp.max = 100;
  inp.inputMode = 'numeric';
  inp.placeholder = 'Your score %';
  inp.setAttribute('aria-label', 'Practice test score in percent');
  p.append(
    tx('p', '', 'Took a ' + EXAM.practiceSource + ' practice exam? Type the score.'),
    inp,
    btn('big ice', 'Save score', () => {
      const v = Number(inp.value);
      if (!(v > 0 && v <= 100)) return inp.focus();
      const t = Date.now();
      S.tests[t] = { t, pct: v, day: day() };
      save();
      render();
    }),
  );
  const ts = Object.values(S.tests).sort((a, b) => a.t - b.t);
  if (ts.length) {
    p.append(tx('p', '', 'Saved scores'));
    ts.slice()
      .reverse()
      .forEach(t => {
        const b = btn(
          'opt',
          (t.name || EXAM.practiceSource + ' score') + ' · ' + t.pct + '% · ' + t.day.slice(5),
          () => t.topics && testSheet(t),
        );
        p.append(b);
      });
  }
  w.append(p);
  const all = Object.keys(S.d),
    tot = all.reduce((a, k) => a + S.d[k].n, 0),
    cor = all.reduce((a, k) => a + S.d[k].c, 0);
  const q = el('div', 'panel');
  q.append(
    tx(
      'b',
      '',
      ME + ': ' + tot + ' answered' + (tot ? ', ' + Math.round((cor / tot) * 100) + '% right first try' : ''),
    ),
    tx(
      'p',
      '',
      synced === 'online' ? 'Progress is saved online.' : 'Progress is saved on this phone only right now.',
    ),
    btn('big ice', S.mute ? 'Sound is off' : 'Sound is on', () => {
      S.mute = S.mute ? 0 : 1;
      save();
      beep(SND.ok);
      render();
    }),
    btn('link', gh ? 'Sign out' : 'Switch player', () => {
      push();
      ME = '';
      localStorage.removeItem('flurry-me');
      if (gh) {
        location.href = '/api/auth?step=logout';
        return;
      }
      view = 'who';
      render();
    }),
  );
  w.append(q);
  TOPICS.forEach(t => {
    const ids = BY[t.id].map(o => o.id),
      seen = ids.filter(i => S.q[i]),
      miss = seen.filter(i => S.q[i].b >= 0).length;
    const row = el('div', 'row');
    row.append(
      tx('span', '', t.name),
      tx('span', '', seen.length + '/' + ids.length + ' seen' + (miss ? ', ' + miss + ' shaky' : '')),
    );
    w.append(
      row,
      el('div', 'bar' + (miss ? '' : ' gold'), `<i style="width:${(seen.length / ids.length) * 100}%"></i>`),
    );
  });
}
function league(main) {
  const w = el('div', 'pad');
  main.append(w);
  w.append(tx('h2', '', 'This week'), tx('div', 'kind', 'Resets Monday'));
  const mine = summary(),
    wk = weekStart();
  const rows = [{ name: ME, summary: mine, av: AV }, ...OTHERS]
    .map(p => {
      const m = p.summary || {};
      return {
        name: p.name,
        av: p.av,
        xp: m.week === wk ? m.xp : 0,
        streak: m.day >= day(-1) ? m.streak || 0 : 0,
        units: m.units || 0,
        ready: m.ready,
      };
    })
    .sort((a, b) => b.xp - a.xp);
  rows.forEach((r, i) => {
    const c = el('div', 'panel rank' + (r.name === ME ? ' me' : ''));
    c.append(
      tx('b', '', ['🥇', '🥈', '🥉'][i] || String(i + 1)),
      el('div', 'avatar big-a', avatarFor(r.name, r.av)),
    );
    const mid = el('div');
    mid.append(
      tx('b', '', r.name),
      tx(
        'p',
        '',
        'Streak ' +
          r.streak +
          ' · ' +
          r.units +
          '/' +
          UNITN +
          ' units' +
          (r.ready ? ' · ' + Math.round(r.ready / 10) + '% ready' : ''),
      ),
    );
    c.append(mid, tx('b', 'xp', r.xp + ' XP'));
    if (r.name !== ME) {
      const sent = S.cheers[r.name] === day();
      const b = btn('cheer', sent ? 'Cheered' : 'Cheer 👏', () => {
        S.cheers[r.name] = day();
        save();
        beep(SND.ok);
        confetti();
        render();
      });
      b.disabled = sent;
      c.append(b);
    }
    w.append(c);
  });
  if (!OTHERS.length) w.append(tx('p', 'kind', 'No friends here yet. Send them your invite link.'));
  const count = id => Object.values(S.b).filter(a => a.includes(id)).length,
    total = Object.keys(BADGES).reduce((a, id) => a + count(id), 0);
  const grid = el('div', 'badges');
  Object.keys(BADGES).forEach(id => grid.append(badge(id, count(id), count(id) > 0)));
  w.append(el('div', 'bhead', `<b>Your badges</b><span>${total} earned</span>`), grid);
  w.append(
    btn('big ice', 'Invite a friend', async () => {
      const url = location.origin + '/' + (INVITE ? '?invite=' + INVITE : '');
      try {
        if (navigator.share) await navigator.share({ title: 'Flurry Dojo: ' + EXAM.name + ' quest', url });
        else {
          await navigator.clipboard.writeText(url);
          modal('Link copied', 'Text it to your friend.', [['big', 'OK']]);
        }
      } catch (e) {}
    }),
  );
}
function who() {
  app.innerHTML = '';
  const main = el('main'),
    c = el('div', 'center');
  main.append(c);
  app.append(main);
  c.append(el('div', 'm', yeti('happy')), tx('h1', '', 'Who is playing?'));
  if (gh) {
    c.append(
      tx('p', '', 'Your scores are tied to your GitHub account.'),
      btn('big ice', 'Sign in with GitHub', () => {
        const inv = new URLSearchParams(location.search).get('invite');
        location.href = '/api/auth?step=login' + (inv ? '&invite=' + encodeURIComponent(inv) : '');
      }),
    );
    return;
  }
  c.append(tx('p', '', 'Online sign-in is not set up yet. Play on this phone for now.'));
  const inp = el('input');
  inp.id = 'newname';
  inp.maxLength = 16;
  inp.placeholder = 'New player: your first name';
  inp.setAttribute('aria-label', 'Your first name');
  c.append(
    inp,
    btn('big', 'Join', () => {
      const n = inp.value.trim().replace(/[^\p{L}\p{N} _-]/gu, '');
      if (!n) return inp.focus();
      choose(n);
    }),
  );
}
