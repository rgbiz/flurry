// The drawings used by picture questions. Use them in a question as D.name.
window.D = (function () {
  const svg = (b, h = 130, w = 300) =>
    `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="diagram">${b}</svg>`;
  const box = (x, y, w, h, t, f = '#23405f', c = '#eaf6ff') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${f}" stroke="#7fd4ff" stroke-width="2"/>` +
    (t
      ? `<text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="${c}">${t}</text>`
      : '');
  const txt = (x, y, t, s = 11, c = '#9fc3de') =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="800" fill="${c}">${t}</text>`;
  const arr = (x1, y1, x2, y2, d) => {
    const a = Math.atan2(y2 - y1, x2 - x1),
      p = k => `${x2 - 9 * Math.cos(a + k)},${y2 - 9 * Math.sin(a + k)}`;
    return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#7fd4ff" stroke-width="3" ${d ? 'stroke-dasharray="6 5"' : ''} fill="none"/><path d="M${x2} ${y2}L${p(0.5)} ${p(-0.5)}Z" fill="#7fd4ff"/>`;
  };
  const Q = (x, y, w, h) => box(x, y, w, h, '?', '#ffd166', '#1a2b40');
  const dot = (x, y) =>
    `<circle cx="${x}" cy="${y}" r="7" fill="#ff8fab"/><rect x="${x - 6}" y="${y + 8}" width="12" height="11" rx="5" fill="#ff8fab"/>`;
  const queue = [0, 1, 2, 3].map(i => dot(12 + i * 17, 30)).join('');
  const big = svg(queue + arr(80, 40, 102, 40) + box(108, 6, 90, 80, 'XL'), 92, 210);
  const many = svg(
    queue + arr(80, 40, 102, 40) + [0, 1, 2].map(i => box(108, 6 + i * 28, 90, 22, 'M')).join(''),
    92,
    210,
  );
  const off = svg(queue + box(108, 6, 90, 80, 'z z z', '#1a2b40', '#6f8aa3'), 92, 210);
  const roles = (a, b) =>
    svg(
      box(90, 4, 120, 28, 'ACCOUNTADMIN') +
        (a ? Q(20, 56, 120, 28) : box(20, 56, 120, 28, 'SECURITYADMIN')) +
        box(160, 56, 120, 28, 'SYSADMIN') +
        (b ? Q(20, 108, 120, 28) : box(20, 108, 120, 28, 'USERADMIN')) +
        box(160, 108, 120, 28, 'custom roles') +
        arr(80, 56, 120, 34) +
        arr(220, 56, 180, 34) +
        arr(80, 108, 80, 86) +
        arr(220, 108, 220, 86),
      140,
    );
  const pics = {
    flow: q =>
      svg(
        box(4, 44, 76, 40, 'Laptop') +
          arr(82, 64, 110, 64) +
          box(112, 44, 76, 40, 'Stage') +
          arr(190, 64, 218, 64) +
          box(220, 44, 76, 40, 'Table') +
          (q === 1 ? Q(83, 12, 26, 24) : txt(96, 30, 'PUT')) +
          (q === 2 ? Q(191, 12, 26, 24) : txt(204, 30, 'COPY')),
        96,
      ),
    layers: svg(
      Q(50, 6, 200, 32) + box(50, 46, 200, 32, 'Compute') + box(50, 86, 200, 32, 'Database storage'),
    ),
    timeline: svg(
      box(6, 40, 90, 40, 'Active') +
        box(100, 40, 100, 40, 'Time Travel') +
        Q(204, 40, 90, 40) +
        txt(150, 100, '1 to 90 days') +
        txt(249, 100, '7 days'),
    ),
    clone: svg(
      box(20, 6, 100, 30, 'SALES') +
        box(180, 6, 100, 30, 'SALES_DEV') +
        [0, 1, 2, 3].map(i => box(62 + i * 46, 88, 38, 32, '')).join('') +
        arr(70, 38, 110, 84) +
        arr(230, 38, 190, 84) +
        txt(150, 66, 'same partitions'),
    ),
    share: svg(
      box(10, 30, 110, 70, 'Provider data') +
        box(180, 30, 110, 70, 'Consumer') +
        arr(178, 65, 124, 65, 1) +
        txt(150, 22, 'no copy'),
    ),
    repl: svg(
      txt(62, 16, 'us-east') +
        txt(238, 16, 'eu-west') +
        box(12, 28, 100, 60, 'sales DB') +
        box(188, 28, 100, 60, 'sales DB copy') +
        arr(116, 58, 184, 58) +
        txt(150, 48, 'refresh'),
      100,
    ),
    roleSec: roles(1, 0),
    roleUser: roles(0, 1),
    prune: svg(
      ['Jan', 'Feb', 'Mar', 'Apr', 'May']
        .map((m, i) =>
          box(8 + i * 58, 40, 52, 50, m, i === 2 ? '#2bb3a3' : '#1a2b40', i === 2 ? '#08202a' : '#6f8aa3'),
        )
        .join('') +
        txt(150, 22, "WHERE month = 'Mar'", 13) +
        txt(150, 112, 'only one is read'),
    ),
    spill: svg(
      box(10, 8, 280, 116, '', '#14263a') +
        txt(150, 30, 'Query Profile', 13, '#eaf6ff') +
        `<rect x="28" y="46" width="220" height="18" rx="5" fill="#ff8fab"/>` +
        txt(138, 59, 'Sort  88%', 11, '#2a0f1a') +
        `<rect x="28" y="72" width="34" height="18" rx="5" fill="#7fd4ff"/>` +
        txt(150, 112, 'Spilled to remote storage: 40 GB', 12, '#ffd166'),
      132,
    ),
    flat: svg(
      box(8, 36, 110, 56, '["a","b","c"]') +
        arr(122, 64, 176, 64) +
        Q(128, 28, 40, 26) +
        [0, 1, 2].map(i => box(182, 14 + i * 36, 90, 30, 'abc'[i])).join(''),
    ),
    pipe: svg(
      box(4, 44, 72, 40, 'Bucket') +
        arr(78, 64, 108, 64) +
        txt(93, 36, 'event') +
        Q(112, 44, 76, 40) +
        arr(190, 64, 218, 64) +
        box(222, 44, 72, 40, 'Table'),
    ),
    stream: svg(
      box(4, 40, 74, 40, 'Orders') +
        arr(80, 60, 104, 60) +
        Q(108, 40, 68, 40) +
        arr(178, 60, 202, 60) +
        box(206, 40, 44, 40, 'Task') +
        arr(252, 60, 266, 60) +
        box(268, 40, 30, 40, 'T2') +
        txt(142, 100, 'holds the changes'),
    ),
    dir: svg(
      box(8, 30, 80, 70, 'PDFs') +
        arr(92, 65, 120, 65) +
        box(126, 8, 168, 28, 'path | size | url', '#14263a') +
        [0, 1, 2]
          .map(i => box(126, 42 + i * 28, 168, 24, ['a.pdf | 2 MB', 'b.pdf | 1 MB', 'c.pdf | 4 MB'][i]))
          .join(''),
    ),
    keys: svg(
      Q(105, 4, 90, 28) +
        box(95, 46, 110, 28, 'Account key') +
        box(95, 88, 110, 28, 'Table key') +
        arr(150, 34, 150, 44) +
        arr(150, 76, 150, 86),
      122,
    ),
    mask: svg(
      ['name  | email', 'Ana   | *****', 'Ben   | *****', 'Cy    | *****']
        .map((r, i) => box(60, 4 + i * 30, 180, 26, r, i ? '#23405f' : '#14263a'))
        .join(''),
    ),
    rows: svg(
      ['region | sales', 'EMEA   |  40', 'APAC   |  hidden', 'AMER   |  hidden']
        .map((r, i) =>
          box(60, 4 + i * 30, 180, 26, r, i > 1 ? '#121d2b' : '#23405f', i > 1 ? '#4d647b' : '#eaf6ff'),
        )
        .join(''),
    ),
  };
  const all = Object.assign({ big, many, off, flowPut: pics.flow(1), flowCopy: pics.flow(2) }, pics);
  delete all.flow;
  return all;
})();
