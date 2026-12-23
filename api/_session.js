import { createHmac, timingSafeEqual } from 'node:crypto';
// Sign-in turns on once the GitHub app keys are set. ALLOWED_USERS lists the owner(s); everyone else joins with the invite link.
// A player is a member once players/<name>.json exists, so deleting that file removes them.
export const github = () => Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
export const allowed = login =>
  (process.env.ALLOWED_USERS || '')
    .toLowerCase()
    .split(',')
    .map(s => s.trim())
    .includes(String(login).toLowerCase());
export const MAX_PLAYERS = 10;
export const slug = n =>
  String(n || '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}_-]+/gu, '-')
    .slice(0, 32);
export const file = login => `players/${slug(login)}.json`;
export const inviteCode = () =>
  createHmac('sha256', process.env.GITHUB_CLIENT_SECRET)
    .update('flurry-invite')
    .digest('base64url')
    .slice(0, 20);
export const sign = login =>
  login +
  '.' +
  createHmac('sha256', process.env.GITHUB_CLIENT_SECRET)
    .update('flurry-session:' + login)
    .digest('base64url');
export const cookies = req =>
  Object.fromEntries(
    (req.headers.cookie || '')
      .split(';')
      .map(c => c.trim().split('='))
      .filter(c => c[1]),
  );
export function session(req) {
  const v = cookies(req).flurry || '',
    login = v.split('.')[0];
  if (!login || !github()) return null;
  const good = Buffer.from(sign(login)),
    got = Buffer.from(v);
  return got.length === good.length && timingSafeEqual(got, good) ? login : null;
}
