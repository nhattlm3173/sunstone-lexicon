# Từ vựng TOEIC

Next.js App Router web app for learning vocabulary by topic, answering short quizzes, and reviewing words on a schedule. Accounts and progress use Supabase. A starter set of 50 words is available for import.

The interface uses source-owned shadcn/ui components (Radix preset), Tailwind CSS 4, and React Compiler. Add more core components with `npx shadcn@latest add <name>`. Shared custom components and hooks live in `src/components/`; route-specific UI, hooks, and pure data preparation live beside their route in `components/`, `hooks/`, and `lib/`. The reusable React Hook Form wrapper adapted from BonVoye is `src/components/ui/form.tsx`; the sign-in form uses it in `src/app/login/components/login-form.tsx`.

Loading screens use a compact page-turn animation built with Motion. Switching tabs keeps the header and navigation visible. Opening a focused study screen uses a translucent overlay when a previous page is available. The site icon is `public/brand-icon.webp`. See the [architecture and lessons learned](docs/architecture-and-lessons.md) for the UI, navigation, and study interaction conventions.

## Local setup

1. Install dependencies: `npm install`.
2. Create a Supabase project. Apply [the initial migration](supabase/migrations/20261228000000_initial.sql), [the topic and review list migration](supabase/migrations/20261228000100_vocabulary_topics_and_review_words.sql), [the confused word pairs migration](supabase/migrations/20261228000200_vocabulary_confusions.sql), and [the headword migration](supabase/migrations/20261228000300_vocabulary_headwords.sql) in that order through the SQL editor or the Supabase CLI. For an existing database, apply only the migrations it is missing.
3. Copy `.env.example` to `.env.local`. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the Supabase project settings. Set `NEXT_PUBLIC_SITE_URL=http://localhost:3000` locally.
4. In Supabase Auth URL configuration, add `http://localhost:3000/auth/callback` and the production callback URL as allowed redirect URLs. Email/password authentication must be enabled.
5. Run `npm run dev` and open `http://localhost:3000`.

Without Supabase environment variables, the public landing page and a setup notice render; authenticated features require the database.

## Starter vocabulary

[`data/toeic-starter-50.csv`](data/toeic-starter-50.csv) contains 10 words each for office communication, hiring, orders and shipping, travel, and finance. The headwords and ranks come from [TOEIC Service List 1.2](https://www.newgeneralservicelist.com/toeic-service-list) by Charles Browne and Brent Culligan, using the [publisher's CSV](https://www.newgeneralservicelist.com/s/TSL_12_stats.csv). The selection, topic labels, difficulty levels, Vietnamese meanings, collocations, and example sentences were added for this app. The ranking reflects the source corpus, and the difficulty labels are editorial.

The adapted CSV is available under [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/). It is a practice set based on an independent vocabulary list.

```sh
npm run validate:vocab -- data/toeic-starter-50.csv
npm run import:vocab -- data/toeic-starter-50.csv
```

### General English and multiple meanings

[`data/vocabulary-context-starter.csv`](data/vocabulary-context-starter.csv) contains original bilingual examples for multiple senses of common words. The [Vietnamese Wiktionary expansion](data/vocabulary-viwiktionary.md) combines general, TOEIC, and business headwords with Vietnamese definitions. Its entries are filtered from dictionary data and the contextual starter is written for practice. The [frequency registry](data/vocabulary-frequency.md) keeps each headword's rank in each source.

After applying the headword migration, validate and import the additional sets. Repeat the same commands to retry a partial import. Each file uses stable sense keys.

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

Set `SUPABASE_SECRET_KEY` (or the legacy `SUPABASE_SERVICE_ROLE_KEY`) in **local** `.env.local` only when importing. This key bypasses row security: never expose it in client code or set it in Vercel. The importer validates every row before writing, imports in batches of 100, and upserts by `key`. If a later batch fails, fix the issue and rerun the same file; already written keys update rather than duplicate. A dry run needs no Supabase credentials.

## Learning flow

- A signed-in learner chooses a topic and studies up to 10 unseen words at a time. Each topic has a stable ID in its URL. Learners can revisit studied words in separate flashcard and quiz modes.
- To reveal a flashcard, pull one of its four corners toward the center. The torn edge follows the paper as the meaning below is exposed. Clicking **Xé vé xem nghĩa** or activating it with the keyboard also reveals the meaning. Try it on `/demo` without signing in.
- The library searches English headwords and Vietnamese meanings, including Vietnamese queries without accents. Each word profile shows its meaning, available examples and collocations, and the learner’s progress.
- Multiple meanings live under one headword and are grouped by part of speech. Use **Luyện các nghĩa** to practice that word. Context questions show the English example first and reveal the Vietnamese translation with feedback. Progress and bookmarks belong to the individual meaning.
- The quiz asks for the Vietnamese meaning using distractors from the imported set. With only one distinct meaning available, it switches to self-check mode. Feedback appears immediately; answers are sent together at the end of the round. Leaving before finishing discards that round's unsaved answers. If the save fails, the result screen offers a retry using the same attempt IDs.
- In new-word sessions and scheduled review, correct answers schedule reviews after 1, 3, 7, 14, 30, 60, then 90 days. Incorrect answers return in 10 minutes. The schedule is implemented atomically in the `submit_review` database function, including an idempotent attempt ID.
- The review page separates scheduled review (up to 20 due words per session) from the learner's list of difficult words. Wrong quiz answers join the list automatically. Learners can also bookmark a word from its card or quiz. A correct answer from the list clears the wrong-answer entry and keeps any bookmark until the learner removes it.
- Review rounds shuffle the questions and answer positions. At the results screen, learners can repeat the same set of words in a new shuffled round. The review calendar shows 14 days in Vietnam time and includes overdue words in today’s total.
- Quick practice offers up to 5 or 10 questions from learned words, difficult words, or the learned words in one topic. Extra quizzes can add words to the difficult-word list while leaving saved learning progress and scheduled review dates intact.
- The review page offers two-choice practice for word pairs confused at least twice. It counts wrong choices from rounds completed after the confused word pairs migration when the selected meaning identifies a single published word.

All learner records are scoped by Supabase Row Level Security. The browser receives only the publishable key; no service role key is needed at runtime.

## Deploy to Vercel

Import the repository into Vercel. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL` (your production URL) in project environment variables. Add `https://your-domain/auth/callback` to Supabase allowed redirect URLs and set the Supabase Site URL to your production site. Apply the SQL migrations and import content separately. Keep the Supabase import key in your local environment.

## Commands

- `npm run dev` — local development
- `npm run lint` — ESLint
- `npx tsc --noEmit` — type check
- `npm run build` — production build
- `npm run validate:vocab -- path/to/file.csv` — validate import without writing
