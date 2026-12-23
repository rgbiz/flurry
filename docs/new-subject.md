# Use it for another subject

The game does not care what you study: another certification, a driving theory test, a language. You swap the content and keep the game.

1. **Fork** this repository.
2. **Settings:** edit `public/content/exam.js`: the name, the readiness goal, the daily goal, days off and the unit names. The number of unit names is the length of the climb.
3. **Questions:** delete the area files in `public/content/` and write your own. One file looks like this:

   ```js
   area({
     name: 'Garden birds',
     weight: 100, // share of the exam; all areas add up to 100
     topics: [
       {
         id: 'song',
         name: 'Birdsong',
         tip: 'Listen for the rhythm first.',
         questions: [
           // see CONTRIBUTING.md for every question type
         ],
       },
     ],
   });
   ```

4. **List your files** in `public/index.html`, where the old area files are listed. Delete `diagrams.js` and its line if you have no picture questions.
5. **Name it:** change the title and link preview tags in `public/index.html` (including the site address) and the name in `public/manifest.webmanifest`. Delete `vercel.json`: it only forwards the original site's old address.
6. **Check:** run `node scripts/check.mjs`.
7. **Put it online** with the steps under "Run your own" in the [README](../README.md).

Aim for at least a few hundred questions, so a day of practice does not repeat itself. An AI assistant can draft them if you give it your notes and `CONTRIBUTING.md`; check every answer before you trust it. Keep other people's paid question banks out of a public repository.

The snowy look and the yeti stay. The art is in `public/game/art.js` and `friends.js` if you want to change it.
