# Từ vựng TOEIC

Next.js App Router web app for learning vocabulary by topic, answering short quizzes, and reviewing words on a schedule. The Cloudflare preview runs on Workers via OpenNext, stores data in D1, and uses Better Auth for accounts and sessions.

The interface uses source-owned shadcn/ui components (Radix preset), Tailwind CSS 4, and React Compiler. Add more core components with `npx shadcn@latest add <name>`. Shared custom components and hooks live in `src/components/`; route-specific UI, hooks, and pure data preparation live beside their route in `components/`, `hooks/`, and `lib/`. The reusable React Hook Form wrapper adapted from BonVoye is `src/components/ui/form.tsx`; the sign-in form uses it in `src/app/login/components/login-form.tsx`.

Loading screens use a compact page-turn animation built with Motion. Switching tabs keeps the header and navigation visible. Opening a focused study screen uses a translucent overlay when a previous page is available. The site icon is `public/sunstone-lexicon-icon.webp`. See the [architecture and lessons learned](docs/architecture-and-lessons.md) for the UI, navigation, and study interaction conventions.

## Local setup

1. Run `npm install`.
2. Apply the D1 migrations with `npx wrangler d1 migrations apply DB --local`.
3. Copy `.env.example` to `.dev.vars`. Generate `BETTER_AUTH_SECRET` with `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`.
4. Import the starter vocabulary with `npm run import:vocab -- data/toeic-starter-50.csv`.
5. Run `npm run dev` and open [localhost:3000](http://localhost:3000).

The demo is available before setting the auth secret. Local development uses Wrangler's local D1 data. Keep secret values in `.dev.vars` for local development and in Workers runtime secrets for deployed environments. OpenNext packages values from Next.js `.env` files into the Worker bundle.

## GitHub workflow

`dev` is the default branch for clones and new pull requests. Start each change on a topic branch from `dev` and open a pull request back into `dev`. To release, open a pull request from this repository's `dev` into `main`.

| Active ruleset | Target | Requirements |
| --- | --- | --- |
| **Only owner can merge** | `dev`, `main` | **Restrict updates** limits merge access to the actors on this ruleset's bypass list. Use that access through pull requests. The other rulesets still apply. |
| **Protect dev** | `dev` | Requires a pull request, an up-to-date branch and a passing **Lint and build** check. Keeps a linear history with **Squash** or **Rebase**. Blocks force pushes and branch deletion. |
| **Protect main** | `main` | Requires a pull request and passing **Lint and build** and **Release source** checks. Allows **Merge** commits to preserve ancestry between `dev` and `main`. Blocks force pushes and branch deletion. |

Both protected branches set **Required approvals** to `0`. **Lint and build** runs `npm ci`, ESLint and the OpenNext build on pull requests to either branch. **Release source** checks that a pull request into `main` comes from `dev` in this repository. GitHub automatically deletes eligible source branches after merge.

After merge, Cloudflare Workers Builds deploys `dev` to `sunstone-lexicon-preview` and `main` to production at `sunstonelexicon.cv`. Check **Cloudflare Build Status** in GitHub Actions for the deployment result.

## Starter vocabulary

[`data/toeic-starter-50.csv`](data/toeic-starter-50.csv) contains 10 words each for office communication, hiring, orders and shipping, travel, and finance. The headwords and ranks come from [TOEIC Service List 1.2](https://www.newgeneralservicelist.com/toeic-service-list) by Charles Browne and Brent Culligan, using the [publisher's CSV](https://www.newgeneralservicelist.com/s/TSL_12_stats.csv). The selection, topic labels, difficulty levels, Vietnamese meanings, collocations, and example sentences were added for this app. The ranking reflects the source corpus, and the difficulty labels are editorial.

The adapted CSV is available under [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/). It is a practice set based on an independent vocabulary list.

```sh
npm run validate:vocab -- data/toeic-starter-50.csv
npm run import:vocab -- data/toeic-starter-50.csv
```

### General English and multiple meanings

[`data/vocabulary-context-starter.csv`](data/vocabulary-context-starter.csv) contains original bilingual examples for multiple senses of common words. The [Vietnamese Wiktionary expansion](data/vocabulary-viwiktionary.md) combines general, TOEIC, and business headwords with Vietnamese definitions. Its entries are filtered from dictionary data and the contextual starter is written for practice. The [frequency registry](data/vocabulary-frequency.md) keeps each headword's rank in each source.

After applying the D1 migrations, validate and import the additional sets. Each file uses stable sense keys.

```sh
npm run validate:vocab -- data/vocabulary-context-starter.csv
npm run validate:vocab -- data/vocabulary-viwiktionary.csv
npm run import:vocab -- data/vocabulary-context-starter.csv
npm run import:vocab -- data/vocabulary-viwiktionary.csv
```

## Import your own vocabulary

The operator imports from their local machine; there is no public upload endpoint. Copy [`data/vocabulary-template.csv`](data/vocabulary-template.csv) and add rows, or use a JSON array with the same field names. Required fields:

| Field | Meaning |
| --- | --- |
| `key` | Stable, unique lowercase ID (`a-z`, `0-9`, `-`); reusing it updates that word |
| `term` | English word or phrase |
| `part_of_speech` | Part of speech, e.g. `noun` |
| `meaning_vi` | Vietnamese meaning in the intended context |
| `topic` | Topic shown in the library |
| `level` | `basic`, `intermediate`, `advanced`, or `unrated` |

Optional columns: `example_en`, `example_vi`, `ipa`, `collocation`, `source_title`, `source_url` (http/https), and `source_license`. Keep the CSV header exactly as in the template. Quote values containing commas or line breaks using normal CSV quoting. Record attribution and license details for content copied from open sources.

First validate, then import:

```sh
npm run validate:vocab -- data/your-words.csv
npm run import:vocab -- data/your-words.csv
```

The importer validates the entire file and upserts by `key`, preserving IDs on reimport. It writes to local D1 by default. Pass `--remote` to target the Cloudflare preview database configured in Wrangler.

## Learning flow

- A signed-in learner chooses a topic and studies up to 10 unseen words at a time. Each topic has a stable ID in its URL. Learners can revisit studied words in separate flashcard and quiz modes.
- To reveal a flashcard, pull one of its four corners toward the center. The torn edge follows the paper as the meaning below is exposed. Clicking **Xé vé xem nghĩa** or activating it with the keyboard also reveals the meaning. Try it on `/demo` without signing in.
- The library searches English headwords and Vietnamese meanings, including Vietnamese queries without accents. Each word profile shows its meaning, available examples and collocations, and the learner’s progress.
- Multiple meanings live under one headword and are grouped by part of speech. Use **Luyện các nghĩa** to practice that word. Context questions show the English example first and reveal the Vietnamese translation with feedback. Progress and bookmarks belong to the individual meaning.
- The quiz asks for the Vietnamese meaning using distractors from the imported set. With only one distinct meaning available, it switches to self-check mode. Feedback appears immediately; answers are sent together at the end of the round. Leaving before finishing discards that round's unsaved answers. If the save fails, the result screen offers a retry using the same attempt IDs.
- In new-word sessions and scheduled review, correct answers schedule reviews after 1, 3, 7, 14, 30, 60, then 90 days. Incorrect answers return in 10 minutes. D1 records each attempt and updates its progress in a single transaction. A repeated attempt ID returns the stored result.
- The review page separates scheduled review (up to 20 due words per session) from the learner's list of difficult words. Wrong quiz answers join the list automatically. Learners can also bookmark a word from its card or quiz. A correct answer from the list clears the wrong-answer entry and keeps any bookmark until the learner removes it.
- Review rounds shuffle the questions and answer positions. At the results screen, learners can repeat the same set of words in a new shuffled round. The review calendar shows 14 days in Vietnam time and includes overdue words in today’s total.
- Quick practice offers up to 5 or 10 questions from learned words, difficult words, or the learned words in one topic. Extra quizzes can add words to the difficult-word list while leaving saved learning progress and scheduled review dates intact.
- The review page offers two-choice practice for word pairs confused at least twice. It counts wrong choices from rounds completed after the confused word pairs migration when the selected meaning identifies a single published word.

The Worker validates the Better Auth session and scopes every learner query to that session's user ID. SWR keeps user-scoped data in the browser. Server requests read vocabulary directly from D1 with a projection and filter for each view.

## Deploy the Cloudflare preview

The Worker and D1 binding in `wrangler.jsonc` target the [practice preview](https://sunstone-lexicon-preview.toeic-learning.workers.dev). For a new account, create a database with `npx wrangler d1 create sunstone-lexicon-preview` and update the binding ID and `BETTER_AUTH_URL` before deploying.

```sh
npx wrangler login
npx wrangler d1 migrations apply DB --remote
npm run import:vocab -- data/toeic-starter-50.csv --remote
npm run build:cloudflare
npm run deploy:preview
npx wrangler secret put BETTER_AUTH_SECRET
```

Preview permits unverified test accounts. Production uses its own D1 database for vocabulary and learner accounts. New production accounts require email verification.

### Account emails with Resend

Verify `sunstonelexicon.cv` in Resend using the DNS records it provides. The production Worker uses `no-reply@sunstonelexicon.cv` as its sender. Add a Resend key with Sending access as the `RESEND_API_KEY` runtime secret, alongside that Worker's `BETTER_AUTH_SECRET`.

```sh
npx wrangler secret put RESEND_API_KEY --env production
```

For local email testing, set `AUTH_EMAIL_FROM` and `RESEND_API_KEY` in `.dev.vars`. Set `BETTER_AUTH_PREVIEW=false` there to require verification for local sign-ups. The sign-in page offers password recovery when delivery is enabled.

### GitHub builds on Cloudflare

In Cloudflare Workers Builds, connect the GitHub repository to the existing `sunstone-lexicon-preview` Worker. Set the deployment branch to `dev` and use the repository root.

| Setting | Value |
| --- | --- |
| Build command | `npm run lint && npm run build:cloudflare` |
| Deploy command | `npm run deploy:preview` |
| Builds for other branches | Disabled |

Set `BETTER_AUTH_SECRET` in the Worker's runtime secrets. Apply D1 migrations separately when the schema changes so the build only publishes the application.

The **Cloudflare Build Status** workflow mirrors Workers Builds in GitHub Actions. Pushes to `main` show the production build for `sunstone-lexicon`, and pushes to `dev` show the preview build for `sunstone-lexicon-preview`. Cloudflare runs the build and deploy commands. Open the workflow summary for the Cloudflare build log link.

## Commands

- `npm run dev` — local development
- `npm run lint` — ESLint
- `npx tsc --noEmit` — type check
- `npm run build` — production build
- `npm run validate:vocab -- path/to/file.csv` — validate import without writing
