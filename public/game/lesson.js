// One lesson: questions, explanations and the finish screens.
'use strict';

// after an answer: why your pick was wrong, why the right one is right, and the rest on request
const whyNot = (it, v) => (it.notes || [])[it.w ? it.w.indexOf(v) : -1];
function whyCard(cls, label, note) {
  const c = el('div', 'card ' + cls);
  c.append(tx('b', '', label));
  if (note) c.append(tx('p', '', note));
  return c;
}
function explain(body, it, ok, detail, picks) {
  const name = v => (v.startsWith('<svg') ? 'the picture marked in red' : v);
  if (it.type === 's') {
    picks.forEach(v => body.append(whyCard('bad', 'Your pick: ' + v, 'That line is true.')));
    if (ok) body.append(tx('p', '', it.why));
    else body.append(whyCard('good', 'The false line: ' + it.a[0], it.why));
    return;
  }
  picks.forEach(v => body.append(whyCard('bad', 'Your pick: ' + name(v), whyNot(it, v))));
  if (!ok && detail) body.append(whyCard('good', 'Correct: ' + detail, it.why));
  else if (it.why) body.append(tx('p', '', it.why));
  const rest = (it.w || []).filter(v => !picks.includes(v) && whyNot(it, v));
  if (!rest.length) return;
  const more = btn('more', 'Why the other options are wrong', () => {
    more.replaceWith(
      ...rest.map(v => whyCard('', v.startsWith('<svg') ? 'Another picture' : v, whyNot(it, v))),
    );
  });
  body.append(more);
}
function lesson() {
  if (L.lives && L.hearts <= 0) {
    view = 'fail';
    return render();
  }
  if (!L.queue.length) {
    view = 'done';
    return finishSession();
  }
  const it = ITEM[L.queue[0]],
    missedBefore = S.q[it.id] && S.q[it.id].b >= 0;
  let hinted = false;
  const head = el('div', 'lhead');
  head.append(
    btn('x', '×', () =>
      modal('Quit this lesson?', 'Questions you answered still count toward today.', [
        ['big ice', 'Keep going'],
        [
          'link',
          'Quit',
          () => {
            view = 'home';
            render();
          },
        ],
      ]),
    ),
    el('div', 'bar', `<i style="width:${(L.done / L.total) * 100}%"></i>`),
    el('div', 'stat', L.lives ? I.heart + `<span>${L.hearts}</span>` : I.redo),
    musicButton(),
  );
  $('.x', head).setAttribute('aria-label', 'Quit lesson');
  const main = el('main'),
    q = el('div', 'q');
  main.append(q);
  const foot = el('div', 'foot');
  const hint = el('button', 'hint', I.bulb);
  hint.type = 'button';
  hint.setAttribute('aria-label', 'Hint');
  const check = btn('big', 'Check', null);
  check.disabled = true;
  foot.append(hint, check);
  app.append(head, main, foot);
  const kind = {
    c: it.a && it.a.length > 1 ? 'Choose ' + it.a.length : 'Pick one',
    p: 'Picture round',
    b: 'Fill the blank',
    o: 'Put in order',
    s: 'Spot the wrong one',
  }[it.type];
  // first tries count up to the lesson's length; misses coming back have their own count
  const redo = L.seen[it.id],
    misses = L.first - L.right,
    label = tx('div', 'kind top', '');
  label.append(
    tx('span', '', (missedBefore && !redo ? 'Back again · ' : '') + kind),
    tx(
      'span',
      'count',
      redo ? `Redo ${misses - L.queue.length + 1} of ${misses}` : `${L.first + 1} of ${L.total}`,
    ),
  );
  q.append(label);
  const tip = () => {
    const t = tx('div', 'tip', 'Hint: ' + (it.hint || TIPS[it.t]));
    q.append(t);
    t.scrollIntoView({ block: 'nearest' });
  };
  const done = (ok, detail, picks) => {
    check.disabled = true;
    hint.disabled = true;
    q.querySelectorAll('button').forEach(b => (b.disabled = true));
    answered(it.id, ok, hinted);
    beep(ok ? SND.ok : SND.no);
    $('.bar i', head).style.width = (L.done / L.total) * 100 + '%';
    const hs = $('.stat span', head);
    if (hs) hs.textContent = L.hearts;
    const sh = el('div', 'sheet' + (ok ? '' : ' no'));
    sh.append(
      tx(
        'h3',
        '',
        ok ? shuffle(['Nailed it!', 'Ice cold!', 'Nice!', 'Snow problem!', 'Great job!'])[0] : 'Not quite',
      ),
    );
    const body = el('div', 'why');
    sh.append(body);
    explain(body, it, ok, detail, picks || []);
    const go = btn('big' + (ok ? '' : ' rose'), 'Continue', () => render());
    sh.append(go);
    foot.replaceWith(sh);
    go.focus({ preventScroll: true });
  };

  if (it.type === 'c' || it.type === 'p' || it.type === 's') {
    const stem = missedBefore && it.alt ? it.alt : it.s;
    if (it.type !== 'p') {
      const say = el('div', 'say');
      say.append(el('div', 'm', lpal('happy')), tx('div', 'bubble', stem));
      q.append(say);
    } else {
      q.append(tx('h2', '', stem));
      if (it.pic) q.append(el('div', 'pic', it.pic));
    }
    const need = it.a.length,
      sel = new Set();
    const opts = shuffle(it.a.concat(it.w)).map(v => {
      const art = v.startsWith('<svg'),
        b = art ? el('button', 'opt', v) : btn('opt', v);
      b.type = 'button';
      b._v = v;
      b.onclick = () => {
        if (sel.has(b)) {
          sel.delete(b);
        } else {
          if (sel.size >= need) {
            const f = sel.values().next().value;
            f.classList.remove('sel');
            sel.delete(f);
          }
          sel.add(b);
        }
        opts.forEach(o => o.classList.toggle('sel', sel.has(o)));
        check.disabled = sel.size !== need;
      };
      q.append(b);
      return b;
    });
    hint.onclick = () => {
      hinted = true;
      hint.disabled = true;
      const wrong = shuffle(opts.filter(o => !it.a.includes(o._v)))[0];
      if (wrong) {
        wrong.classList.add('gone');
        wrong.classList.remove('sel');
        wrong.disabled = true;
        sel.delete(wrong);
        check.disabled = sel.size !== need;
      }
      tip();
    };
    check.onclick = () => {
      const ok = [...sel].every(b => it.a.includes(b._v));
      opts.forEach(o => {
        if (it.a.includes(o._v)) o.classList.add('good');
        else if (sel.has(o)) o.classList.add('bad');
        o.classList.remove('sel');
      });
      done(
        ok,
        it.a[0].startsWith('<svg') ? 'the one marked in green' : it.a.join(' and '),
        [...sel].map(b => b._v).filter(v => !it.a.includes(v)),
      );
    };
  }
  if (it.type === 'b') {
    q.append(tx('h2', '', 'Tap the missing word'));
    if (it.goal) q.append(tx('p', 'goal', it.goal));
    const code = el('div', 'code'),
      parts = it.s.split('___'),
      slot = tx('span', 'slot', ' ');
    code.append(parts[0], slot, parts[1] || '');
    q.append(code);
    code.style.marginTop = '14px';
    const chips = el('div', 'chips');
    q.append(chips);
    let val = null;
    const bs = shuffle(it.a.concat(it.w)).map(v => {
      const b = btn('opt', v, () => {
        val = v;
        slot.textContent = v;
        bs.forEach(o => o.classList.toggle('sel', o === b));
        check.disabled = false;
      });
      chips.append(b);
      return b;
    });
    hint.onclick = () => {
      hinted = true;
      hint.disabled = true;
      shuffle(bs.filter(b => b.textContent !== it.a[0]))
        .slice(0, 2)
        .forEach(b => {
          b.classList.add('gone');
          b.disabled = true;
          if (val === b.textContent) {
            val = null;
            slot.textContent = ' ';
            check.disabled = true;
            b.classList.remove('sel');
          }
        });
      tip();
    };
    check.onclick = () => done(val === it.a[0], it.a[0], val === it.a[0] ? [] : [val]);
  }
  if (it.type === 'o') {
    q.append(tx('h2', '', it.s), tx('div', 'kind', 'Tap the steps from first to last'));
    const placed = el('div', 'steps'),
      pool = el('div', 'steps'),
      line = el('hr');
    line.style.cssText = 'border:1px solid var(--line);margin:18px 0 6px';
    q.append(placed, line, pool);
    const order = [];
    let cards = shuffle(it.steps);
    if (cards.join() === it.steps.join()) cards.reverse();
    const bs = cards.map(v => {
      const b = btn('opt', v, () => {
        if (b.parentNode === pool) {
          placed.append(b);
          order.push(v);
        } else {
          pool.append(b);
          order.splice(order.indexOf(v), 1);
        }
        check.disabled = order.length !== it.steps.length;
      });
      b._v = v;
      pool.append(b);
      return b;
    });
    hint.onclick = () => {
      hinted = true;
      hint.disabled = true;
      let k = 0;
      while (k < order.length && order[k] === it.steps[k]) k++;
      bs.filter(b => b.parentNode === placed && order.indexOf(b._v) >= k).forEach(b => b.click());
      const nx = bs.find(b => b._v === it.steps[k]);
      if (nx) nx.click();
      tip();
    };
    check.onclick = () => {
      order.forEach((v, i) => bs.find(b => b._v === v).classList.add(v === it.steps[i] ? 'good' : 'bad'));
      done(order.join() === it.steps.join(), it.steps.join(' → '));
    };
  }
}
function finishSession() {
  const k = day(),
    d = S.d[k] || (S.d[k] = { n: 0, x: 0, c: 0 });
  let bonus = L.lives ? L.hearts * 2 : 0;
  if (L.kind === 'path') {
    const was = unitFull(L.n);
    S.k[L.n + '.' + L.i] = S.k[L.n + '.' + L.i] || Date.now();
    if (!was && unitFull(L.n)) L.cleared = L.n + 1;
  }
  if (L.kind === 'extra') {
    const r = extraRec(L.n);
    if (L.right >= 9 && r.starDay !== day() && r.stars < 3) {
      r.stars++;
      r.starDay = day();
      L.star = true;
    }
    if (L.right >= 9) S.aces[day()] = 1;
  }
  d.x += bonus;
  L.xp += bonus;
  L.secs = Math.round((Date.now() - L.t0) / 1000);
  L.newStreak = !L.wasMet && met(k);
  save();
  beep(SND.win);
  confetti();
  render();
}
function finished() {
  const main = el('main'),
    c = el('div', 'center');
  main.append(c);
  app.append(main);
  const t = today(),
    goal = goalFor(day()),
    left = Math.max(0, goal - t.n);
  c.append(
    el('div', 'm', lpal('wow')),
    tx(
      'h1',
      '',
      L.cleared
        ? 'Unit ' + L.cleared + ' done!'
        : L.newStreak
          ? streak() + ' day streak!'
          : L.star
            ? 'Star earned!'
            : L.kind === 'path'
              ? 'Lesson complete!'
              : 'Practice complete!',
    ),
  );
  const acc = L.first ? Math.round((L.right / L.first) * 100) : 0;
  c.append(
    el(
      'div',
      'cards',
      `<div style="--c:#ffd166"><small>XP</small><b>${L.xp}</b></div><div style="--c:#3fe0b0"><small>Accuracy</small><b>${acc}%</b></div><div style="--c:#7fd4ff"><small>Time</small><b>${(L.secs / 60) | 0}:${String(L.secs % 60).padStart(2, '0')}</b></div>`,
    ),
  );
  const miss = L.first - L.right;
  c.append(
    tx(
      'p',
      '',
      (miss ? miss + ' miss' + (miss > 1 ? 'es come' : ' comes') + ' back tomorrow. ' : 'No misses. ') +
        (left ? left + " more to hit today's goal." : 'Daily goal done.'),
    ),
  );
  const go = left || L.kind === 'path';
  if (go)
    c.append(btn('big', L.cleared && !left ? 'Bonus: start unit ' + (L.cleared + 1) : 'Keep going', goNext));
  c.append(
    btn(go ? 'link' : 'big', go ? 'Back to the mountain' : 'Continue', () => {
      view = 'home';
      render();
    }),
  );
}
function failed() {
  const main = el('main'),
    c = el('div', 'center');
  main.append(c);
  app.append(main);
  c.append(
    el('div', 'm', lpal('sad')),
    tx('h1', '', 'Out of lives'),
    tx('p', '', 'Your answers still count toward today. Try the lesson again with a fresh mix.'),
    btn('big', 'Try again', () => startLesson(L.n, L.i)),
    btn('link', 'Back to the mountain', () => {
      view = 'home';
      render();
    }),
  );
}
