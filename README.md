# Flurry Dojo

**A forkable, gamified study tool. Fork it, add your own questions, and study anything as a daily game.**

## Why it exists

Studying is easier to stick with when it feels like a game. Flurry Dojo turns a subject into short daily lessons, with a streak to keep and a few friends to keep you honest. It is built to be copied: the game stays the same and you bring what you want to learn.

| It is | It is not |
|---|---|
| A template for any exam or subject | Only a Snowflake app |
| Daily practice and memory, in small pieces | A replacement for courses or practice exams |
| Free, open source and yours to change | Official or affiliated with anyone |

## Make it yours

1. Fork this repo.
2. Swap the files in `public/content/` for your own subject: settings and questions, no database.
3. Put it online for free.

Certification, driving theory, a language: all fine. Step by step: [docs/new-subject.md](docs/new-subject.md).

## The example: SnowPro Core

This repo ships set up for the SnowPro Core (COF-C03) exam, so you can see a full one working.

**Play it:** https://flurrydojo.vercel.app (the league is invite-only)

> **This is just for fun.** It was built quickly by a few people studying for that exam and should be treated that way. It is not official exam prep, the questions are not all verified, and the readiness score is a rough guess. Check anything important against Snowflake's own documentation and study guide.

## How it works

```mermaid
flowchart LR
  A[Unit: 6 stops, about an hour] --> B[Chest, +50 XP] --> C[Next unit]
  C --> D{All 30 done and 80% ready?}
  D -- yes --> E[Summit: book the exam]
  D -- not yet --> F[Summit packs on your weak spots]
  F --> D
```

**The mountain.** 30 units, each with a snowy name and six stops of 10 questions. You go in order. A half-finished unit waits for you, and you can run ahead as far as you like.

| Stop | What you get |
|---|---|
| 1. Warm-up | Questions you missed |
| 2. New stuff | Questions you haven't seen, spread across topics |
| 3. Spot the wrong one | Four lines, tap the false one, plus a mix |
| 4. Picture round | Spot it in a diagram, plus a mix |
| 5. Fill and order | Fill the gap and order the steps, plus a mix |
| 6. Boss round | A mix of everything. Misses come back until you get them all |

**Memory.** A question you miss comes back after 1 day, then 3, then 7. Get it right each time and it counts as strong. After each answer you see why the right one is right and why each wrong one is wrong.

**Readiness.** A rough score out of 100 with a goal of 80, pinned under your daily goal. It shows after 80 different questions, or as soon as you type a practice test score. With both, it is about 60% practice tests (newest counts most) and 40% your answers here, weighted by exam area.

**Check-ins and summit.** At units 10 and 20 you see where you're heading and what to work on. The summit needs all 30 units **and** 80% readiness.

**Daily goal and rewards.**
- 30 questions a day (about half an hour) keeps your streak. 25 December and 1 January are days off.
- XP for right answers. A chest after each unit.
- The friend beside a finished unit offers extra practice: 9 of 10 earns a star, one a day, up to three.
- A weekly league with cheers. Badges after each week: weekly top XP, perfect week, extra ace, readiness up.

**Background sound.** The speaker button up top offers four quiet, original loops (Snowfall, Mountain wind, Cozy cabin, Fireplace) or off. Snowfall plays by default, starting with your first tap.

**Also.** The Review tab has a daily mix and single-topic drills. There are 551 original questions, weighted like the exam outline. Progress is saved on your device, and online once you sign in.

## What's where

```
public/
  content/    the subject: settings, questions and diagrams
  game/       the game itself, one file per job
  index.html  the page, which lists every file it loads
  styles.css  how it looks
  music/      background loops
api/          GitHub sign-in, online saving, and /api/streak (public: the owner's streak, daily counts and path progress only, for a phone widget and dashboards)
public/widget/  the scenes that widget shows
scripts/      check.mjs, the question check
docs/         how to use it for another subject
```

## Run your own
1. Fork this repo and import it into [Vercel](https://vercel.com).
2. In the Vercel project, create a **private** Blob store and connect it.
3. Create a GitHub OAuth app with the callback `https://<your-site>/api/auth`.
4. Add these environment variables, then redeploy:
   - `GITHUB_CLIENT_ID`
   - `GITHUB_CLIENT_SECRET`
   - `ALLOWED_USERS`: your own GitHub username
5. Sign in, then send friends the invite link from the League tab (up to 10 players).

Before the GitHub keys are set, the game runs without sign-in and saves only on your device.

The link preview tags in `public/index.html` point at the original site. Change them to your own address.

To remove a player, delete their file in the Blob store under `players/`.

## Contributing
Pull requests are welcome, especially fixes to questions. See [CONTRIBUTING.md](CONTRIBUTING.md). Only people with write access can change this repo, so the owner decides what gets in.

## Credits
The game design is inspired by [Duolingo](https://www.duolingo.com): the lesson path, streaks, lives and leagues are their ideas done well. Flurry is not affiliated with, made or endorsed by Duolingo or Snowflake, and uses none of their art or code. All characters and artwork here are original.

SnowPro and Snowflake are trademarks of Snowflake Inc. Duolingo is a trademark of Duolingo, Inc.

Built with [Claude](https://claude.com/claude-code).

## License
[MIT](LICENSE)
