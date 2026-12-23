// The mountain screen.
'use strict';

// unit banner colors, in turn
const COLORS = ['blue', 'violet', 'coral', 'teal', 'amber', 'blue', 'violet', 'teal', 'coral'];
function render() {
  app.innerHTML = '';
  if (!ME) {
    view = 'who';
    return who();
  }
  if (view === 'lesson') return lesson();
  if (view === 'done') return finished();
  if (view === 'fail') return failed();
  const t = today(),
    goal = goalFor(day()),
    top = el('div', 'top');
  const me = el('button', 'avatar', avatarFor(ME, AV));
  me.type = 'button';
  me.setAttribute('aria-label', 'You. Open the league');
  me.onclick = () => {
    view = 'league';
    render();
  };
  me.title = 'You: open the league';
  // hover or tap to see what each number is
  const stat = (icon, val, name, what) => {
    const b = el('button', 'stat', icon + `<span>${val}</span>`);
    b.type = 'button';
    b.title = name + ': ' + what;
    b.setAttribute('aria-label', name + ' ' + val + '. ' + what);
    b.onclick = () => modal(name, what, [['big ice', 'Got it']]);
    return b;
  };
  top.append(
    me,
    stat(
      I.flame(met(day()) ? '#ff9f45' : '#56708c'),
      streak(),
      'Day streak',
      'Days in a row you hit your daily goal.',
    ),
    stat(I.gem, xp(), 'XP', 'Points for right answers. The league ranks them each week.'),
    stat(
      I.target,
      t.n + '/' + goal,
      "Today's goal",
      'Questions answered today, out of the ' + goal + ' to hit.',
    ),
  );
  top.append(musicButton());
  const gl = el(
    'div',
    'goal',
    `<small><span>${t.n >= goal ? 'Daily goal done. Streak safe!' : 'Today: answer ' + goal + ' questions'}</span><span>${Math.max(0, goal - t.n) ? Math.max(0, goal - t.n) + ' to go' : '+extra'}</span></small><div class="bar gold"><i style="width:${Math.min(100, (t.n / goal) * 100)}%"></i></div>`,
  );
  const main = el('main');
  app.append(top, gl);
  if (view === 'home') app.append(readyLine());
  app.append(main);
  const nav = el('nav', 'tabs');
  [
    ['home', 'Learn', I.home],
    ['review', 'Review', I.redo],
    ['stats', 'Progress', I.chart],
    ['league', 'League', I.cup],
  ].forEach(([v, n, ic]) => {
    const b = el(
      'button',
      view === v ? 'on' : '',
      ic + `<span>${n}${v === 'review' && due().length ? ' (' + due().length + ')' : ''}</span>`,
    );
    b.onclick = () => {
      view = v;
      render();
    };
    nav.append(b);
  });
  app.append(nav);
  ({ home, review, stats, league })[view](main);
  if (fresh.length) {
    const ids = [...new Set(fresh)];
    fresh = [];
    wonPopup(ids);
  }
  const cheer = OTHERS.filter(
    p => p.summary && p.summary.cheers && p.summary.cheers[ME] === day() && S.seen[p.name] !== day(),
  );
  if (cheer.length) {
    cheer.forEach(p => (S.seen[p.name] = day()));
    save();
    beep(SND.ok);
    confetti();
    modal('You got a cheer', cheer.map(p => p.name).join(' and ') + ' cheered you on today.', [
      ['big', 'Nice'],
    ]);
  }
}
// exam readiness stays pinned under today's goal; tap it for the detail
function readyLine() {
  const r = readiness(),
    now = r.ready ? Math.round(r.mid / 10) : null,
    goal = GOAL / 10;
  const b = el(
    'button',
    'ready',
    '<small><span></span><span></span></small><div class="bar"><i></i><u></u></div>',
  );
  b.type = 'button';
  const [a, c] = b.querySelectorAll('span');
  a.textContent = now == null ? 'Exam readiness' : 'Exam readiness ' + now + '%';
  c.textContent =
    now == null ? 'shows after ' + Math.max(0, 80 - r.n) + ' more questions' : 'goal ' + goal + '%';
  $('i', b).style.width = (now || 0) + '%';
  $('u', b).style.left = goal + '%';
  $('i', b).style.background =
    now == null ? '' : now >= goal ? 'var(--mint)' : now >= goal - 8 ? 'var(--gold)' : 'var(--rose)';
  b.onclick = () => {
    view = 'stats';
    render();
  };
  return b;
}
function home(main) {
  const r = readiness(),
    done = doneUnits(),
    top = done >= UNITN,
    summit = top && r.ready && r.mid >= GOAL;
  const goal = GOAL / 10,
    now = r.ready ? Math.round(r.mid / 10) : null;
  let current = null;
  for (let n = 0; n < UNITN; n++) {
    const full = unitFull(n),
      here = !top && n === done,
      open = full || here,
      color = COLORS[n % COLORS.length];
    const head = el('div', 'unit ' + color, I.cap + '<small></small><b></b>');
    const stops = STYLES.filter((x, i) => S.k[n + '.' + i]).length;
    $('small', head).textContent =
      'UNIT ' +
      (n + 1) +
      ' OF ' +
      UNITN +
      ' · ' +
      (full ? 'DONE' : stops + ' OF ' + STYLES.length + ' STOPS');
    $('b', head).textContent = NAMES[n];
    main.append(head);
    const path = el('div', 'path ' + color);
    main.append(path);
    const sway = [0, 46, 66, 46, 0, -46],
      sign = n % 2 ? -1 : 1;
    const at = here ? STYLES.findIndex((x, i) => !S.k[n + '.' + i]) : -1;
    STYLES.forEach((x, i) => {
      const ok = !!S.k[n + '.' + i],
        can = ok || i === at;
      const d = el('div', 'node ' + (ok ? 'done' : can ? '' : 'locked'));
      d.style.setProperty('--x', sway[i] * sign + 'px');
      const b = el('button', 'disc', ok ? I.check : can ? I.star : I.lock);
      b.setAttribute('aria-label', x[1] + ' · ' + x[2] + ', unit ' + (n + 1) + (can ? '' : ' (locked)'));
      b.onclick = () =>
        can
          ? startLesson(n, i)
          : modal(
              x[1],
              n > done
                ? 'Finish the units above first. Ahead of schedule is fine: play as many as you like.'
                : 'Finish the stop before it to open this one.',
              [['big ice', 'Got it']],
            );
      d.append(b, tx('div', 'name', x[1] + ' · ' + x[2]));
      if (i === at) {
        d.classList.add('now');
        d.append(tx('div', 'start', 'START'));
        current = d;
      }
      path.append(d);
    });
    const side = el(
      'button',
      'side ' + (n % 2 ? 'r' : 'l') + (open ? '' : ' dim'),
      pal(n, open ? 'happy' : 'sad') +
        '<span class="stars">' +
        [0, 1, 2]
          .map(
            k =>
              '<svg class="' +
              (k < ((S.xs[n] || {}).stars || 0) ? 'on' : '') +
              '" viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.5 5.7 21l1.5-7L2 9.3l7-.8z" stroke-width="3" stroke-linejoin="round"/></svg>',
          )
          .join('') +
        '</span>',
    );
    side.type = 'button';
    side.setAttribute(
      'aria-label',
      'Extra practice, unit ' + (n + 1) + ', ' + ((S.xs[n] || {}).stars || 0) + ' of 3 stars',
    );
    side.onclick = () => extraPanel(n);
    path.append(side);
    const key = 'u' + n,
      got = S.ch[key];
    const chest = el('button', '', I.chest(!!got));
    chest.setAttribute('aria-label', 'Unit ' + (n + 1) + ' reward chest');
    chest.onclick = () => {
      if (got || !full) {
        modal(
          got ? 'Chest already opened' : 'Locked chest',
          got ? 'You earned this one.' : 'Finish all six stops in this unit to open it.',
          [['big ice', 'OK']],
        );
        return;
      }
      S.ch[key] = 1;
      const k = day(),
        d = S.d[k] || (S.d[k] = { n: 0, x: 0, c: 0 });
      d.x += 50;
      save();
      beep(SND.win);
      confetti();
      render();
      modal('+50 XP', 'Unit ' + (n + 1) + ' cleared. Nice work.', [['big', 'Sweet']]);
    };
    path.append(chest);
  }
  const peak = el(
    'div',
    'peak' + (summit ? ' won' : ''),
    '<svg viewBox="0 0 200 110" aria-hidden="true"><path d="M0 110L100 18L200 110z" fill="#1d3352"/><path d="M100 18L130 46L116 43L104 58L90 41L72 44z" fill="#eef8ff"/><path d="M100 18V0" stroke="#ffd166" stroke-width="4"/><path d="M102 1L126 8L102 17z" fill="#ffd166"/></svg>',
  );
  peak.append(
    tx('b', '', summit ? 'Summit reached' : 'Summit'),
    tx(
      'p',
      '',
      summit
        ? 'All units done and ' + goal + '% ready. ' + EXAM.summitAdvice
        : 'Needs all ' + UNITN + ' units and ' + goal + '% ready.',
    ),
  );
  if (top) {
    if (!summit)
      peak.append(
        tx(
          'p',
          '',
          now == null || now < goal
            ? 'Keep playing summit packs, and add a new ' + EXAM.practiceSource + ' score.'
            : '',
        ),
      );
    peak.append(btn('big', summit ? 'Play a summit pack' : 'Summit pack: your weak spots', startPack));
  }
  main.append(peak, el('div', 'pad'));
  const target = top ? peak : current;
  if (target && Object.keys(S.k).length)
    requestAnimationFrame(() => target.scrollIntoView({ block: 'center' }));
  checkIn();
}
// at units 10 and 20: where you are heading and what to fix
function checkIn() {
  const done = doneUnits(),
    n = [Math.round((UNITN * 2) / 3), Math.round(UNITN / 3)].find(n => done >= n && !S.ck[n]);
  if (!n || document.querySelector('.modal')) return;
  S.ck[n] = Date.now();
  save();
  const r = readiness(),
    first = Object.keys(S.rh).sort()[0];
  const weak = TOPICS.map(t => {
    const seen = BY[t.id].filter(o => S.q[o.id]);
    return { name: t.name, miss: seen.length ? seen.filter(isShaky).length / seen.length : 0 };
  })
    .filter(t => t.miss > 0)
    .sort((a, b) => b.miss - a.miss)
    .slice(0, 3)
    .map(t => t.name);
  let text = r.ready ? 'You are about ' + Math.round(r.mid / 10) + '% ready. Goal ' + GOAL / 10 + '%.' : '';
  if (r.ready && first && first !== day()) {
    const guess = Math.max(
      0,
      Math.min(95, Math.round((r.mid + ((r.mid - S.rh[first]) / done) * (UNITN - done)) / 10)),
    );
    text += ' At this pace, about ' + guess + '% by unit ' + UNITN + ' (rough).';
  }
  text += weak.length ? ' Work on: ' + weak.join(', ') + '.' : '';
  text += Object.keys(S.tests).length
    ? ''
    : ' Add a ' + EXAM.practiceSource + ' score under Progress for a truer number.';
  modal('Unit ' + n + ' check', text, [['big', 'Keep climbing']]);
}
function modal(title, text, actions) {
  const m = el('div', 'modal'),
    c = el('div');
  c.append(tx('h3', '', title), tx('p', '', text));
  actions.forEach(([cls, label, fn]) =>
    c.append(
      btn(cls, label, () => {
        m.remove();
        fn && fn();
      }),
    ),
  );
  m.onclick = e => {
    if (e.target === m) m.remove();
  };
  m.append(c);
  document.body.append(m);
}
