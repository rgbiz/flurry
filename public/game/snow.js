// Falling snow and confetti.
'use strict';

const cv = $('#snow'),
  g = cv.getContext('2d');
let flakes = [],
  bits = [];
function size() {
  cv.width = innerWidth;
  cv.height = innerHeight;
  flakes = Array.from({ length: 34 }, () => ({
    x: Math.random() * cv.width,
    y: Math.random() * cv.height,
    r: 1 + Math.random() * 2.6,
    v: 0.25 + Math.random() * 0.6,
    p: Math.random() * 6,
  }));
}
addEventListener('resize', size);
size();
function frame() {
  g.clearRect(0, 0, cv.width, cv.height);
  g.fillStyle = '#dff3ff';
  const calm = view === 'lesson';
  g.globalAlpha = calm ? 0.35 : 1;
  flakes.forEach(f => {
    f.y += f.v;
    f.p += 0.01;
    f.x += Math.sin(f.p) * 0.3;
    if (f.y > cv.height) {
      f.y = -4;
      f.x = Math.random() * cv.width;
    }
    g.beginPath();
    g.arc(f.x, f.y, f.r, 0, 7);
    g.fill();
  });
  g.globalAlpha = 1;
  bits = bits.filter(b => b.y < cv.height + 20);
  bits.forEach(b => {
    b.vy += 0.18;
    b.x += b.vx;
    b.y += b.vy;
    b.a += 0.2;
    g.save();
    g.translate(b.x, b.y);
    g.rotate(b.a);
    g.fillStyle = b.c;
    g.fillRect(-4, -6, 8, 12);
    g.restore();
  });
  requestAnimationFrame(frame);
}
function confetti() {
  for (let i = 0; i < 110; i++)
    bits.push({
      x: cv.width / 2,
      y: cv.height * 0.45,
      vx: (Math.random() - 0.5) * 11,
      vy: -Math.random() * 11 - 2,
      a: Math.random() * 6,
      c: ['#7fd4ff', '#ffd166', '#ff7d97', '#3fe0b0', '#fff'][i % 5],
    });
}
