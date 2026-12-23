// Who is playing, their saved progress (S), and syncing it between devices.
'use strict';

let ME = '';
try {
  ME = localStorage.getItem('flurry-me') || '';
} catch (e) {}
const key = () => 'flurry-v1:' + ME.toLowerCase();
const blank = () => ({
  v: 1,
  q: {},
  d: {},
  l: {},
  ch: {},
  u: {},
  k: {},
  ck: {},
  xs: {},
  tests: {},
  cheers: {},
  seen: {},
  b: {},
  rh: {},
  aces: {},
  mute: 0,
});
let INVITE = '',
  AV = null,
  fresh = [];
let S = blank(),
  OTHERS = [],
  synced = 'phone',
  saving = false,
  dirty = false,
  timer = 0;
function load() {
  S = blank();
  try {
    S = Object.assign(blank(), JSON.parse(localStorage.getItem(key())) || {});
  } catch (e) {}
}
function merge(o) {
  if (!o) return;
  S = window.mergeState(S, o);
}
function save() {
  const rd = ME && readiness();
  if (rd && rd.ready) S.rh[day()] = rd.mid;
  try {
    localStorage.setItem(key(), JSON.stringify(S));
  } catch (e) {}
  dirty = true;
  clearTimeout(timer);
  timer = setTimeout(push, 1200);
}
async function api(method, body) {
  const r = await fetch('/api/state' + (method === 'GET' ? '?name=' + encodeURIComponent(ME) : ''), {
    method,
    headers: { 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    keepalive: method === 'PUT' && JSON.stringify(body).length < 60000,
  });
  if (!r.ok) throw new Error(r.status);
  return r.json();
}
async function push() {
  if (!gh || !ME || saving || !dirty) return;
  saving = true;
  dirty = false;
  try {
    const r = await api('PUT', { name: ME, state: S, summary: summary() });
    synced = 'online';
    if (r.av && !AV) {
      AV = r.av;
      if (view !== 'lesson' && view !== 'done' && view !== 'fail') render();
    }
  } catch (e) {
    synced = 'phone';
    dirty = true;
  }
  saving = false;
  if (dirty) {
    clearTimeout(timer);
    timer = setTimeout(push, 6000);
  }
}
let gh = false;
async function connect() {
  try {
    let d = await api('GET');
    gh = d.github;
    INVITE = d.invite || '';
    AV = d.av || null;
    if (gh) {
      if (!d.login) {
        ME = '';
        view = 'who';
      } else if (d.login !== ME) {
        const old = ME;
        load0(d.login);
        if (old) merge(JSON.parse(localStorage.getItem('flurry-v1:' + old.toLowerCase()) || 'null'));
        d = await api('GET');
        INVITE = d.invite || '';
        AV = d.av || null;
        view = 'home';
      }
    }
    OTHERS = d.players.filter(p => p.name !== ME);
    if (ME) {
      merge(d.me);
      synced = 'online';
      fresh = fresh.concat(award());
      save();
    }
    if (view !== 'lesson' && view !== 'done' && view !== 'fail') render();
  } catch (e) {
    synced = 'phone';
    if (view === 'who') render();
  }
}
function load0(name) {
  ME = name;
  try {
    localStorage.setItem('flurry-me', name);
  } catch (e) {}
  load();
}
function choose(name) {
  ME = name;
  try {
    localStorage.setItem('flurry-me', name);
  } catch (e) {}
  load();
  view = 'home';
  render();
  connect();
}
document.addEventListener('visibilitychange', () => {
  if (bg) {
    if (document.visibilityState === 'hidden') bg.pause();
    else {
      const p = bg.play();
      if (p) p.catch(() => {});
    }
  }
  if (document.visibilityState === 'hidden') push();
  else connect();
});
