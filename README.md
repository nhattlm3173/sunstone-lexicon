# Sunstone Lexicon

<img src="public/sunstone-lexicon-icon.webp" alt="Sunstone Lexicon icon" width="80" height="80" align="right">

Sunstone Lexicon helps Vietnamese learners build English vocabulary for TOEIC with topic-based flashcards, short quizzes, and spaced repetition.

[Open Sunstone Lexicon](https://sunstonelexicon.cv) · [Try a lesson without an account](https://sunstonelexicon.cv/demo) · [Preview site](https://sunstone-lexicon-preview.toeic-learning.workers.dev)

[Learning flow](#learning-flow) · [Local setup](#local-setup) · [Vocabulary data](#vocabulary-data) · [GitHub workflow](#github-workflow) · [Cloudflare deployment](#cloudflare-deployment)

## Learning flow

| Feature | How it works |
| --- | --- |
| **Topics and flashcards** | Study up to 10 new words per round. Pull a corner of the paper ticket, click **Xé vé xem nghĩa**, or activate the button with the keyboard to reveal the meaning. Revisit studied topics in flashcard or quiz mode. |
| **Bilingual library** | Search English headwords or Vietnamese meanings, including Vietnamese queries without accents. Each word profile groups meanings by part of speech and shows available examples, collocations, and progress for each meaning. Choose **Luyện các nghĩa** to practice a word in context. |
| **Quizzes** | Get immediate feedback. The app saves a completed round together and can safely retry a failed save. Context questions show the English example first and reveal the Vietnamese translation with feedback. |
| **Scheduled review** | Review up to 20 due words per round. Correct answers reschedule a word after 1, 3, 7, 14, 30, 60, then 90 days. Incorrect answers return in 10 minutes. The calendar covers 14 days in Vietnam time and includes overdue words in today's total. |
| **Difficult words and extra practice** | Revisit incorrect answers, bookmark words, or run a 5- or 10-question practice round. Practice can add difficult words and help distinguish commonly confused pairs while preserving the scheduled review dates. |

## Local setup

Use Node.js 24 to match the GitHub Actions environment.

```sh
npm ci
npx wrangler d1 migrations apply DB --local
npm run import:vocab -- data/toeic-starter-50.csv
npm run dev
```

Open [localhost:3000](http://localhost:3000). For the demo, run `npm ci` and `npm run dev`, then open [localhost:3000/demo](http://localhost:3000/demo).

### Local accounts and email

Copy [`.env.example`](.env.example) to `.dev.vars`. For account testing, generate a secret and put the output in `BETTER_AUTH_SECRET` in that file.

```sh
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

| Setting | Purpose |
| --- | --- |
| `BETTER_AUTH_SECRET` | Enables local accounts and sessions. The demo works before you set it. |
| `AUTH_EMAIL_FROM` and `RESEND_API_KEY` | Enable account email delivery through Resend. Use a sender on a verified Resend domain. |
| `BETTER_AUTH_PREVIEW=false` | Require email verification for local sign-ups. Configure Resend before testing registration in this mode. |

Restart the dev server after updating `.dev.vars`. If you use a different local port, set the `BETTER_AUTH_URL` environment variable to the matching origin before starting the server.

Store local secrets in `.dev.vars` and deployed secrets in Cloudflare Workers. OpenNext can package values from Next.js `.env` files into the Worker bundle.

## Vocabulary data

Start with the [50-word TOEIC set](data/toeic-starter-50.csv), which covers office communication, hiring, orders and shipping, travel, and finance. Headwords and ranks come from [TOEIC Service List 1.2](https://www.newgeneralservicelist.com/toeic-service-list) by Charles Browne and Brent Culligan. The app adds topic labels, difficulty levels, Vietnamese meanings, collocations, and example sentences. The adapted starter CSV is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). [Publisher's CSV](https://www.newgeneralservicelist.com/s/TSL_12_stats.csv)

The [context starter](data/vocabulary-context-starter.csv) adds original bilingual examples for multiple senses. The [Vietnamese Wiktionary expansion](data/vocabulary-viwiktionary.md) covers general, TOEIC, and business vocabulary. The [frequency registry](data/vocabulary-frequency.md) records headword ranks by source.

### Import a vocabulary set

Copy [`data/vocabulary-template.csv`](data/vocabulary-template.csv) or use a JSON array with the same fields.

| Required field | Meaning |
| --- | --- |
| `key` | Stable lowercase ID using letters, digits, and hyphens. Reusing a key updates the same entry. |
| `term` | English word or phrase |
| `part_of_speech` | Part of speech, such as `noun` |
| `meaning_vi` | Vietnamese meaning in the intended context |
| `topic` | Topic shown in the library |
| `level` | `basic`, `intermediate`, `advanced`, or `unrated` |

Optional fields include `example_en`, `example_vi`, `ipa`, `collocation`, `source_title`, `source_url`, and `source_license`. Keep the CSV header from the template. Use standard CSV quoting for commas or line breaks, and record attribution for material you import.

```sh
npm run validate:vocab -- data/your-words.csv
npm run import:vocab -- data/your-words.csv
```

The importer validates the whole file and preserves entry IDs on reimport. Imports use local D1 by default. Add `--remote` to target the preview D1 binding in [`wrangler.jsonc`](wrangler.jsonc).

## Project structure

The app uses Next.js App Router and React Compiler, with Tailwind CSS, source-owned shadcn/ui components, and Motion for the ticket interaction. OpenNext runs the app on Cloudflare Workers. D1 stores vocabulary, accounts, and study progress. Better Auth manages sessions, Resend delivers account emails, and SWR caches learner-specific data in the browser.

| Path | Contents |
| --- | --- |
| [`src/app/`](src/app) | Routes, feature components, hooks, and validation schemas |
| [`src/components/`](src/components) | Shared UI and study interactions |
| [`src/lib/app-config.ts`](src/lib/app-config.ts) | Branding, routes, and study settings |
| [`src/lib/server-env.ts`](src/lib/server-env.ts) | Worker bindings and server environment |
| [`d1/migrations/`](d1/migrations) | Auth and vocabulary schema migrations |
| [`data/`](data) · [`scripts/`](scripts) | Vocabulary sets, import templates, and import tooling |

See the [architecture notes](docs/architecture-and-lessons.md) for UI conventions, data access, and the study interaction design.

The interface follows the device's light or dark appearance. The web manifest supplies launcher icons, Next.js serves the browser and Apple touch icons, and shared links use the Sunny preview image. The palette lives in [`src/app/globals.css`](src/app/globals.css). Run `npm run theme:sync` after changing the palette or the [Sunny master artwork](public/sunny.webp).

## GitHub workflow

`dev` is the default branch for clones and new pull requests. Start changes on a topic branch from the latest `dev`. After verifying the changes locally, share them for the user's review. Wait for the user to request each follow-up action, including staging, committing, pushing, opening or updating a pull request, merging, and releasing. Feature pull requests target `dev`. Release pull requests go from this repository's `dev` into `main`.

| Active ruleset | Target | Requirements |
| --- | --- | --- |
| **Only owner can merge** | `dev`, `main` | **Restrict updates** limits merge access to the ruleset's bypass list. Use that access through pull requests. The other rulesets still apply. |
| **Protect dev** | `dev` | Requires a pull request, an up-to-date branch, and **Lint and build**. Allows **Squash** or **Rebase** to keep linear history. Blocks force pushes and branch deletion. |
| **Protect main** | `main` | Requires a pull request and passing **Lint and build** and **Release source** checks. Allows **Merge** commits to preserve ancestry between the branches. Blocks force pushes and branch deletion. |

Both protected branches set **Required approvals** to `0`. **Lint and build** installs dependencies, runs the palette check and ESLint, then builds with OpenNext on PRs to either branch. **Release source** checks the source branch and repository for PRs into `main`. GitHub deletes eligible source branches automatically after merge.

## Cloudflare deployment

Cloudflare Workers Builds runs `npm run lint && npm run build:cloudflare` from the repository root, then deploys the Worker for the branch that was updated. **Cloudflare Build Status** in GitHub Actions shows the deployment result and links to the Cloudflare build log.

| Branch | Worker | Deploy command |
| --- | --- | --- |
| `dev` | `sunstone-lexicon-preview` | `npm run deploy:preview` |
| `main` | `sunstone-lexicon` | `npx opennextjs-cloudflare deploy --env production` |

For a manual deploy, run `npm run build:cloudflare` before the deploy command. The Workers use separate D1 databases. For a new Cloudflare account, create both databases and update their binding IDs and URLs in [`wrangler.jsonc`](wrangler.jsonc). Apply D1 migrations separately when the schema changes.

```sh
npx wrangler d1 migrations apply DB --remote
npx wrangler d1 migrations apply DB --remote --env production
```

### Production accounts and email

Set a separate `BETTER_AUTH_SECRET` on each Worker. The preview permits unverified test accounts. Production requires verification for new sign-ups and uses `no-reply@sunstonelexicon.cv` for account verification and password recovery.

Verify `sunstonelexicon.cv` in Resend using the DNS records it provides. Configure a Resend key with Sending access as a production Worker secret.

```sh
npx wrangler secret put BETTER_AUTH_SECRET
npx wrangler secret put BETTER_AUTH_SECRET --env production
npx wrangler secret put RESEND_API_KEY --env production
```

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local app |
| `npm run lint` | Check theme colors and run ESLint |
| `npm run theme:sync` | Regenerate logo and favicon exports, launcher icons, and email palettes |
| `npx tsc --noEmit` | Check TypeScript types |
| `npm run build` | Build the Next.js app |
| `npm run build:cloudflare` | Build the OpenNext Worker |
| `npm run preview:cloudflare` | Run the built Worker locally |
| `npm run validate:vocab -- path/to/file.csv` | Validate a vocabulary set |
| `npm run import:vocab -- path/to/file.csv` | Import vocabulary into local D1 |
