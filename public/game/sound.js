// Answer sounds and background music.
'use strict';

// Sounds are tiny WAV clips made here and played like any other audio.
const clips = {};
function clip(notes) {
  const rate = 22050,
    n = Math.ceil((Math.max(...notes.map(x => x[1])) + 0.25) * rate),
    v = new DataView(new ArrayBuffer(44 + n * 2));
  const text = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  v.setUint32(4, 36 + n * 2, true);
  text(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  text(36, 'data');
  v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    let a = 0;
    for (const [f, at] of notes) {
      const u = i / rate - at;
      if (u >= 0 && u < 0.24)
        a +=
          ((Math.asin(Math.sin(2 * Math.PI * f * u)) * 2) / Math.PI) *
          Math.pow(0.01, u / 0.24) *
          Math.min(1, u / 0.008);
    }
    v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, a * 0.7)) * 32767, true);
  }
  return URL.createObjectURL(new Blob([v], { type: 'audio/wav' }));
}
function beep(notes) {
  if (S.mute) return;
  try {
    const k = notes.join(),
      p = new Audio(clips[k] || (clips[k] = clip(notes))).play();
    if (p) p.catch(() => {});
    return p;
  } catch (e) {}
}
const SND = {
  ok: [
    [660, 0],
    [990, 0.1],
  ],
  no: [
    [220, 0],
    [165, 0.14],
  ],
  win: [
    [523, 0],
    [659, 0.12],
    [784, 0.24],
    [1047, 0.36],
  ],
};

/* ---------- background sound ---------- */
// One quiet loop at a time, chosen per device. '' means off.
const TRACKS = {
  snowfall: ['Snowfall', 'wind, warm chords, ice chimes'],
  wind: ['Mountain wind', 'mostly wind'],
  cabin: ['Cozy cabin', 'slow warm chords'],
  fire: ['Fireplace', 'soft crackling'],
};
const DEFAULT_TRACK = 'snowfall';
let track = DEFAULT_TRACK,
  bg = null;
try {
  const t = localStorage.getItem('flurry-music');
  if (t != null) track = t;
} catch (e) {}
function stopMusic() {
  if (bg) {
    bg.pause();
    bg = null;
  }
}
function startMusic() {
  if (!TRACKS[track] || bg) return;
  const a = (bg = new Audio('music/' + track + '.wav'));
  a.loop = true;
  a.volume = 0.5;
  const p = a.play();
  if (p)
    p.catch(() => {
      if (bg === a) {
        bg = null;
        paintMusic();
      }
    }); // browsers wait for a first tap
}
function setTrack(t) {
  stopMusic();
  track = t;
  try {
    localStorage.setItem('flurry-music', t);
  } catch (e) {}
  startMusic();
}
function musicButton() {
  const what = bg ? 'Turn the background sound off' : 'Choose a background sound';
  const b = el(
    'button',
    'music',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="' +
      (bg ? 'M15.5 9a4 4 0 010 6M18 6.500a8 8 0 010 11' : 'M16 9.500l5 5M21 9.500l-5 5') +
      '" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>',
  );
  b.type = 'button';
  b.title = what;
  b.setAttribute('aria-label', what);
  if (bg) b.classList.add('on');
  b.onclick = () => {
    if (bg) {
      setTrack('');
      paintMusic();
    } else musicSheet();
  };
  return b;
}
function paintMusic() {
  document.querySelectorAll('button.music').forEach(b => b.replaceWith(musicButton()));
}
function musicSheet() {
  const { m, c } = sheetModal();
  const draw = () => {
    c.innerHTML = '';
    c.append(tx('h3', '', 'Background sound'));
    Object.entries(TRACKS)
      .concat([['', ['Off']]])
      .forEach(([k, [name, what]]) =>
        c.append(
          btn('opt' + (track === k ? ' sel' : ''), what ? name + ' · ' + what : name, () => {
            setTrack(k);
            paintMusic();
            draw();
          }),
        ),
      );
    c.append(
      btn('opt', 'Answer sounds: ' + (S.mute ? 'off' : 'on'), () => {
        S.mute = S.mute ? 0 : 1;
        save();
        beep(SND.ok);
        draw();
      }),
      btn('big ice', 'Done', () => m.remove()),
    );
  };
  draw();
}
document.addEventListener('click', () => {
  if (!bg && TRACKS[track]) {
    startMusic();
    paintMusic();
  }
});
