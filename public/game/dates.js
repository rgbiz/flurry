// Days, the daily goal and the streak.
'use strict';

const day = (o = 0) => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + o);
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
};
// the daily goal and days off are set in content/exam.js
const goalFor = EXAM.dailyGoal;
const today = () => S.d[day()] || { n: 0, x: 0, c: 0 };
const met = k => S.d[k] && S.d[k].n >= goalFor(k);
function streak() {
  let n = met(day()) ? 1 : 0;
  for (let i = -1; i > -400; i--) {
    const k = day(i);
    if (met(k)) n++;
    else if (!EXAM.daysOff.includes(k)) break;
  }
  return n;
}
const xp = () => Object.values(S.d).reduce((a, b) => a + b.x, 0);
const due = () => Object.keys(S.q).filter(k => ITEM[k] && S.q[k].b >= 0 && S.q[k].due <= day());
