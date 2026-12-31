// The numbers the home screen widget shows. Days run on New York time, and the streak rule is the same as
// streak() in public/game/dates.js. Goals and days off come from public/content/exam.js.
import '../public/content/exam.js';

export const ZONE = 'America/New_York';
const dayIn = (now, zone) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
const shift = (day, o) => new Date(Date.parse(day + 'T12:00Z') + o * 864e5).toISOString().slice(0, 10);

// Stops finished on the mountain, out of every stop on it. A stop is saved as "unit.stop" (public/game/mountain.js).
const STOPS_PER_UNIT = 6;
function path(stops = {}) {
  const units = globalThis.EXAM.units.length;
  const done = Object.keys(stops).filter(key => {
    const [unit, stop] = key.split('.').map(Number);
    return stops[key] && unit >= 0 && unit < units && stop >= 0 && stop < STOPS_PER_UNIT;
  }).length;
  return { done, total: units * STOPS_PER_UNIT };
}

export function summarize(log = {}, stops = {}, now = new Date()) {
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
    path: path(stops),
    today: { date, count: count(date), goal: dailyGoal(date), done: done(date), off: off(date) },
    days: Array.from({ length: 14 }, (_, i) => shift(date, i - 13)).map(k => ({
      date: k,
      count: count(k),
      done: done(k),
      off: off(k),
    })),
  };
}
