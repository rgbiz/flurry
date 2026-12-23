// Small helpers for building the page.
'use strict';

const $ = (s, r = document) => r.querySelector(s);
function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}
const tx = (tag, cls, text) => {
  const e = el(tag, cls);
  e.textContent = text;
  return e;
};
const btn = (cls, text, fn) => {
  const b = tx('button', cls, text);
  b.type = 'button';
  b.onclick = fn;
  return b;
};
const shuffle = a => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
