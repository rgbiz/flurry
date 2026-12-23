// GitHub sign-in. No scopes requested, so GitHub only shares the public profile. The access token is used once and dropped.
import { randomBytes } from 'node:crypto';
import { github, allowed, sign, cookies } from './_session.js';

const set = (name, value, age) => `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
const go = (res, url, cookie) => { if (cookie) res.setHeader('set-cookie', cookie); res.setHeader('location', url); res.status(302).end(); };

export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  const home = '/';
  if (!github()) return res.status(404).end();
  if (req.query.step === 'login') {
    const nonce = randomBytes(16).toString('hex');
    return go(res, `https://github.com/login/oauth/authorize?client_id=${encodeURIComponent(process.env.GITHUB_CLIENT_ID)}&state=${nonce}`, set('flurry_state', nonce, 600));
  }
  if (req.query.step === 'logout') return go(res, home, set('flurry', '', 0));
  if (!req.query.code || req.query.state !== cookies(req).flurry_state) return res.status(400).send('Sign-in expired. Open Flurry and try again.');
  const t = await (await fetch('https://github.com/login/oauth/access_token', { method: 'POST', headers: { accept: 'application/json', 'content-type': 'application/json' },
    body: JSON.stringify({ client_id: process.env.GITHUB_CLIENT_ID, client_secret: process.env.GITHUB_CLIENT_SECRET, code: req.query.code }) })).json();
  const u = t.access_token && await (await fetch('https://api.github.com/user', { headers: { authorization: 'Bearer ' + t.access_token, 'user-agent': 'flurry' } })).json();
  if (!u || !u.login) return res.status(401).send('GitHub did not confirm the sign-in. Try again.');
  if (!allowed(u.login)) return res.status(403).send(u.login.replace(/[^\w-]/g, '') + ' is not on the player list yet. Ask Rob to add you.');
  return go(res, home, set('flurry', sign(u.login), 31536000));
}
