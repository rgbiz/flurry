'use strict';

// Turns the content files (content/) into the lists the game plays from.
// TOPICS: every topic. ITEM: question by id. BY: questions by topic. TIPS: hint by topic.
const TOPICS = [],
  ITEM = {},
  BY = {},
  TIPS = {};
const TYPES = { match: 'm', fill: 'b', order: 'o', picture: 'p' }; // no type = multiple choice ('c')
const DOMAINS = AREAS.map(a => [a.name, a.weight, a.topics.map(t => t.id)]);

function toItem(q, topic) {
  const type = q.type ? TYPES[q.type] : 'c';
  const item = { id: q.id, type, t: topic.id, why: q.why };
  if (type === 'm') return { ...item, pairs: q.pairs };
  if (type === 'o') return { ...item, s: q.q, steps: q.steps };
  return {
    ...item,
    s: q.q,
    alt: q.alt,
    pic: q.picture,
    a: [].concat(q.answer),
    w: q.wrong.map(x => x[0]),
    notes: q.wrong.map(x => x[1]),
  };
}

AREAS.forEach(area =>
  area.topics.forEach(topic => {
    TOPICS.push({ id: topic.id, name: topic.name });
    TIPS[topic.id] = topic.tip;
    BY[topic.id] = [];
    topic.questions.forEach(q => {
      const item = toItem(q, topic);
      ITEM[item.id] = item;
      BY[topic.id].push(item);
    });
  }),
);
