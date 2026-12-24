# Contributing

Flurry Dojo is a forkable template for gamified studying. Improvements to the game help every copy; fixes to the questions help the SnowPro Core example that ships here.

Pull requests are welcome. The most useful ones fix a wrong answer, sharpen an explanation or add a good question.

Only use your own words. Do not copy questions from paid courses, practice exams or other people's material.

## Where the questions are

One file per exam area in `public/content/`. Each file holds topics, and each topic holds questions.

## Add a question

Add it to the `questions` list of the topic it belongs to. Every question needs an `id` that no other question has; the pattern is the topic id plus a number. **Never change or reuse an id**, because saved progress is stored under it.

In `why` and each wrong option's note, say in plain words what the option is and why it is or is not the answer, in about two short sentences.

Multiple choice (no `type`):

```js
{
  id: 'stg90',
  q: 'Which command uploads a file to a stage?',
  alt: 'You want a local file in a stage. What do you run?', // optional: shown when the question comes back
  answer: 'PUT',                                            // or a list, for "Choose TWO"
  hint: 'Which way is the file going?',                      // optional: else the topic tip is shown
  why: 'PUT uploads from your machine into a stage.',
  wrong: [
    ['GET', 'GET downloads.'],
    ['COPY INTO', 'COPY INTO moves staged files into a table.'],
    ['INSERT', 'INSERT adds rows, not files.'],
  ],
},
```

The other types:

```js
// Fill the blank: put ___ in the text. goal says what you are trying to do, without the answer
{ id: 'stg91', type: 'fill', goal: 'You want to see the files in a stage.', q: '___ @my_stage;', answer: 'LIST', why: '...', wrong: [['SHOW', '...']] },

// Spot the wrong one: one false line among true ones
{ id: 'stg-spot9', type: 'spot', q: 'Tap the false line about stages.', falseLine: 'PUT downloads files.', trueLines: ['GET downloads files.', 'LIST shows files.'], why: 'PUT uploads.' },

// Put in order: list the steps in the right order
{ id: 'stg93', type: 'order', q: 'Order a file load.', steps: ['PUT', 'COPY INTO', 'SELECT'], why: '...' },

// Picture: use a drawing from content/diagrams.js
{ id: 'stg94', type: 'picture', q: 'What is this?', picture: D.pipe, answer: 'Snowpipe', why: '...', wrong: [['Stream', '...']] },
```

## Check your change

```
node scripts/check.mjs
```

It catches repeated ids, missing explanations and options listed twice. GitHub runs the same check on every pull request. It cannot tell whether an answer is true, so say in the pull request where you confirmed it.

To try the game on your machine, serve the `public` folder (for example `npx serve public`). Sign-in and online saving only work on a deployed site.

## Code style

Plain HTML, CSS and JavaScript with no build step. The files in `public/game/` share one scope and load in the order listed in `public/index.html`. Format with [Prettier](https://prettier.io) using the settings in `.prettierrc`.
