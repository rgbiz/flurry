// One private blob per player. Only signed-in GitHub users on the allow list can read or write scores.
import { put, list, get } from '@vercel/blob';
import '../public/merge.js';
import { github, session } from './_session.js';

const slug = n => String(n || '').trim().toLowerCase().replace(/[^\p{L}\p{N}_-]+/gu, '-').slice(0, 32);
async function read(pathname) {
  const r = await get(pathname, { access: 'private', useCache: false });
  return r ? JSON.parse(await new Response(r.stream).text()) : null;
}
export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  const login = session(req);
  if (!login) { // nothing about players is shown to anyone signed out
    if (req.method === 'GET') return res.status(200).json({ github: github(), login: null, players: [], me: null });
    return res.status(401).json({ error: 'signin' });
  }
  const { blobs } = await list({ prefix: 'players/' });
  if (req.method === 'GET') {
    const all = (await Promise.all(blobs.map(b => read(b.pathname)))).filter(Boolean);
    const mine = all.find(p => slug(p.name) === slug(login));
    return res.status(200).json({ github: true, login,  players: all.map(p => ({ name: p.name, summary: p.summary })), me: mine ? mine.state : null });
  }
  if (req.method === 'PUT') {
    const { state, summary } = req.body || {};
    const name = login; // players can only write their own file
    const id = slug(name);
    if (!id || !state || JSON.stringify(req.body).length > 300000) return res.status(400).json({ error: 'bad' });
    const path = `players/${id}.json`;
    if (!blobs.some(b => b.pathname === path) && blobs.length >= 10) return res.status(403).json({ error: 'full' });
    const old = blobs.some(b => b.pathname === path) ? await read(path) : null;
    const data = { name: old?.name || String(name).slice(0, 16), state: globalThis.mergeState(state, old?.state), summary };
    await put(path, JSON.stringify(data), { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json' });
    return res.status(200).json({ ok: true });
  }
  return res.status(405).end();
}
