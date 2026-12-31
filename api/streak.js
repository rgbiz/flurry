// Read-only streak feed for the home screen widget. There is no sign-in, so anyone with the address can read it:
// it gives out the owner's streak, done days, daily question counts and path progress (stops finished), with no
// name, no answers and nothing about anyone else.
// The owner is the first name in ALLOWED_USERS.
import { get } from '@vercel/blob';
import { slug, file } from './_session.js';
import { summarize } from './_streak.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  const owner = slug((process.env.ALLOWED_USERS || '').split(',')[0]);
  if (!owner) return res.status(404).json({ error: 'off' });
  const r = await get(file(owner), { access: 'private', useCache: false });
  const player = r ? JSON.parse(await new Response(r.stream).text()) : null;
  res.setHeader('cache-control', 'public, max-age=0, s-maxage=60');
  return res.status(200).json({ saved: Boolean(player), ...summarize(player?.state?.d, player?.state?.k) });
}
