# Flurry

A snowy, game-style study app for the SnowPro Core (COF-C03) exam. A few friends study, keep streaks and cheer each other on.

**Play:** https://flurry-snowpro.vercel.app (the live league is invite-only)

> **This is just for fun.** It was built quickly by a few people studying for the exam and should be treated that way. It is not official exam prep, the questions are not all verified, and the readiness score is a rough guess. Check anything important against Snowflake's own documentation and study guide.

## What's in it
- A mountain of 30 units, about an hour each: six lessons with their own style (warm-up, new stuff, match-up, picture round, fill and order, boss round). Finish early and keep climbing
- The summit needs all 30 units and 80% readiness, with check-ins at units 10 and 20 and endless weak-spot packs at the top
- 503 original items, weighted like the exam outline: multiple choice, matching, fill in the blank, ordering and picture questions, with hints
- Daily goal of 60 questions (about an hour), streaks, XP, and 3 lives in the boss round
- Missed questions come back after 1, 3 and 7 days
- After each answer: why the right one is right, and why each wrong option is wrong
- Extra practice beside each finished unit, with up to 3 stars
- A Review tab for your daily mix or drilling one topic
- A readiness meter with an 80% goal that blends your answers with practice test scores you type in
- A weekly league with cheers, badges and a winter-gear avatar for each player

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

## Changing things
Pull requests are welcome. Changes need the code owner's approval (see `.github/CODEOWNERS`).

Question ids come from each row's position, so add new questions at the end of a topic and never reorder them.

## Credits
The game design is inspired by [Duolingo](https://www.duolingo.com): the lesson path, streaks, lives and leagues are their ideas done well. Flurry is not affiliated with, made or endorsed by Duolingo or Snowflake, and uses none of their art or code. All characters and artwork here are original.

SnowPro and Snowflake are trademarks of Snowflake Inc. Duolingo is a trademark of Duolingo, Inc.

Built with [Claude](https://claude.com/claude-code).

## License
[MIT](LICENSE)
