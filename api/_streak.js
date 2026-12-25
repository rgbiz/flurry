// The numbers the home screen widget shows. Days run on New York time, and the streak rule is the same as
// streak() in public/game/dates.js. Goals and days off come from public/content/exam.js.
import '../public/content/exam.js';

export const ZONE = 'America/New_York';
const dayIn = (now, zone) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
const shift = (day, o) => new Date(Date.parse(day + 'T12:00Z') + o * 864e5).toISOString().slice(0, 10);

export function summarize(log = {}, now = new Date()) {
  const { dailyGoal, daysOff } = globalThis.EXAM,
    date = dayIn(now, ZONE),
    count = k => log[k]?.n || 0,
    done = k => count(k) >= dailyGoal(k),
    off = k => daysOff.includes(k);
  let streak = done(date) ? 1 : 0;
  for (let i = -1; i > -400; i--) {
    const k = shift(date, i);
    if (done(k)) streak++;
    else if (!off(k)) break;
  }
  return {
    streak,
    today: { date, count: count(date), goal: dailyGoal(date), done: done(date), off: off(date) },
    days: Array.from({ length: 14 }, (_, i) => shift(date, i - 13)).map(k => ({ date: k, done: done(k), off: off(k) })),
  };
}
