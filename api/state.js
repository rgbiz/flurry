// One private blob per player. Only the owner and players who joined by invite can read or write scores.
import { put, list, get } from '@vercel/blob';
import '../public/game/merge.js';
import '../public/game/avatars.js';
import { github, session, allowed, inviteCode, slug, file, MAX_PLAYERS } from './_session.js';

async function read(pathname) {
  const r = await get(pathname, { access: 'private', useCache: false });
  return r ? JSON.parse(await new Response(r.stream).text()) : null;
}
export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  const login = session(req);
  const signedOut = () =>
    req.method === 'GET'
      ? res.status(200).json({ github: github(), login: null, players: [], me: null })
      : res.status(401).json({ error: 'signin' });
  if (!login) return signedOut(); // nothing about players is shown to anyone signed out
  const { blobs } = await list({ prefix: 'players/' });
  if (!allowed(login) && !blobs.some(b => b.pathname === file(login))) return signedOut();
  if (req.method === 'GET') {
    const all = (await Promise.all(blobs.map(b => read(b.pathname)))).filter(Boolean);
    const mine = all.find(p => slug(p.name) === slug(login));
    return res.status(200).json({
      github: true,
      login,
      invite: inviteCode(),
      players: all.map(p => ({ name: p.name, summary: p.summary, av: p.av })),
      me: mine ? mine.state : null,
      av: mine?.av || null,
    });
  }
  if (req.method === 'PUT') {
    const { state, summary } = req.body || {};
    const name = login; // players can only write their own file
    if (!slug(name) || !state || JSON.stringify(req.body).length > 300000)
      return res.status(400).json({ error: 'bad' });
    const path = file(name);
    if (!blobs.some(b => b.pathname === path) && blobs.length >= MAX_PLAYERS)
      return res.status(403).json({ error: 'full' });
    const old = blobs.some(b => b.pathname === path) ? await read(path) : null;
    let av = old?.av; // each player gets a look once, different from the others
    if (!av)
      av = globalThis.pickAvatar(
        (await Promise.all(blobs.filter(b => b.pathname !== path).map(b => read(b.pathname)))).map(
          p => p?.av,
        ),
      );
    const data = { name: old?.name || name, state: globalThis.mergeState(state, old?.state), summary, av };
    await put(path, JSON.stringify(data), {
      access: 'private',
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: 'application/json',
    });
    return res.status(200).json({ ok: true, av });
  }
  return res.status(405).end();
}
