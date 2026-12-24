// Checks the question files. Run with: node scripts/check.mjs
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../public/', import.meta.url);
const page = readFileSync(new URL('index.html', root), 'utf8');
const loaded = [...page.matchAll(/<script src="(content\/[^"]+)">/g)].map(m => m[1]);
const errors = [];
const fail = (where, what) => errors.push(where + ': ' + what);

for (const f of readdirSync(new URL('content/', root)))
  if (!loaded.includes('content/' + f)) fail('content/' + f, 'not listed in public/index.html');

const context = vm.createContext({});
context.window = context;
for (const f of loaded) {
  try {
    new vm.Script(readFileSync(new URL(f, root), 'utf8'), { filename: f }).runInContext(context);
  } catch (e) {
    fail(f, e.message);
  }
}

const { EXAM, AREAS = [] } = context;
if (!EXAM) fail('content/exam.js', 'window.EXAM is missing');
else {
  for (const key of ['name', 'practiceSource', 'summitAdvice'])
    if (!EXAM[key]) fail('content/exam.js', key + ' is missing');
  if (!(EXAM.readinessGoal > 0 && EXAM.readinessGoal <= 1000))
    fail('content/exam.js', 'readinessGoal is 1 to 1000');
  if (typeof EXAM.dailyGoal !== 'function') fail('content/exam.js', 'dailyGoal must be a function');
  if (!Array.isArray(EXAM.daysOff)) fail('content/exam.js', 'daysOff must be a list');
  if (!EXAM.units?.length) fail('content/exam.js', 'units needs at least one name');
}

const weight = AREAS.reduce((sum, a) => sum + a.weight, 0);
if (weight !== 100) fail('areas', 'weights add up to ' + weight + ', not 100');

const ids = new Set(),
  topicIds = new Set();
const repeats = list => new Set(list).size !== list.length;
let count = 0;

for (const area of AREAS)
  for (const topic of area.topics) {
    const at = 'topic ' + topic.id;
    if (!topic.id || topicIds.has(topic.id)) fail(at, 'topic id is missing or used twice');
    topicIds.add(topic.id);
    if (!topic.name || !topic.tip) fail(at, 'needs a name and a tip');
    if (!topic.questions?.length) fail(at, 'has no questions');

    for (const q of topic.questions || []) {
      const here = 'question ' + q.id;
      count++;
      if (!q.id || ids.has(q.id)) fail(here, 'id is missing or used twice');
      ids.add(q.id);
      if (!q.q) fail(here, 'has no question text');
      if (q.type === 'spot') {
        if (!q.falseLine || !(q.trueLines?.length >= 2))
          fail(here, 'needs a falseLine and 2 or more trueLines');
        if (repeats([q.falseLine, ...(q.trueLines || [])])) fail(here, 'the same line appears twice');
        if (!q.why) fail(here, 'has no explanation (why)');
        continue;
      }
      if (q.type === 'order') {
        if (!(q.steps?.length >= 2)) fail(here, 'needs 2 or more steps');
        continue;
      }
      if (q.type && !['fill', 'picture'].includes(q.type)) fail(here, 'unknown type ' + q.type);
      if (q.type === 'fill' && !q.q.includes('___')) fail(here, 'a fill question needs ___');
      if ('picture' in q && !q.picture) fail(here, 'picture is empty (check the D.name)');
      const answers = [].concat(q.answer ?? []);
      const wrong = q.wrong || [];
      if (!answers.length) fail(here, 'has no answer');
      if (!wrong.length) fail(here, 'has no wrong options');
      if (!q.why) fail(here, 'has no explanation (why)');
      if (wrong.some(w => !Array.isArray(w) || !w[0] || !w[1]))
        fail(here, 'each wrong option is [text, why it is wrong]');
      if (repeats([...answers, ...wrong.map(w => w[0])])) fail(here, 'the same option appears twice');
    }
  }

if (errors.length) {
  console.error(errors.join('\n'));
  console.error('\n' + errors.length + ' problem(s).');
  process.exit(1);
}
console.log('OK: ' + count + ' questions, ' + topicIds.size + ' topics, ' + AREAS.length + ' areas.');
