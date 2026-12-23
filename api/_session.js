import { createHmac, timingSafeEqual } from 'node:crypto';
// Sign-in turns on once the GitHub app keys are set. ALLOWED_USERS is a comma list of GitHub usernames who may play.
export const github = () => Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
export const allowed = login => (process.env.ALLOWED_USERS || '').toLowerCase().split(',').map(s => s.trim()).includes(String(login).toLowerCase());
export const sign = login => login + '.' + createHmac('sha256', process.env.GITHUB_CLIENT_SECRET).update('flurry-session:' + login).digest('base64url');
export const cookies = req => Object.fromEntries((req.headers.cookie || '').split(';').map(c => c.trim().split('=')).filter(c => c[1]));
export function session(req) {
  const v = cookies(req).flurry || '', login = v.split('.')[0];
  if (!login || !github() || !allowed(login)) return null;
  const good = Buffer.from(sign(login)), got = Buffer.from(v);
  return got.length === good.length && timingSafeEqual(got, good) ? login : null;
}
