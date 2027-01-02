# Architecture and lessons learned

## UI structure

The project follows the page feature structure used in BonVoye (`D:\JOB\HDWEB\bon-voye\bonvoye-master\bonvoye-admin`). Each route entry loads data, handles navigation, and composes UI. Place page-only components in the route's `components/` directory, interaction in `hooks/`, and pure data shaping in `lib/`. Components used by multiple routes belong in `src/components/`. Shared UI primitives render the native HTML elements used by feature components.

Use `SignedInPage` for screens with the shared workspace header and `PageMain` for guest, study, and loading screens. The dashboard's tickets and the library's folders share the topic palette in `getTopicAppearance`. Search results and topic details share the two-column `VocabularyCabinet`, and topic details add the progress filters in `TopicWordGrid`. Use the shared paper components for surfaces, headings, and labels, and `ActionLink` for links that look like buttons.

Standard controls come from shadcn/ui, installed through its CLI into `src/components/ui/`. Feature markup also uses the local `Heading`, `Text`, `Layout`, `List`, and `ListItem` primitives from that directory. Their `as` props preserve the native element and accept its accessibility attributes. The design remains source-owned. Custom controls such as the password input and data table are separate. Do not copy a shadcn core file from either reference admin project. The custom RHF `Form`, `FormField`, `FormItem`, `FormControl`, and related primitives were adapted from BonVoye's `src/components/ui/form.tsx`. See the login form and `use-login-form` for usage.

Define form validation in feature Zod schemas and pass them to React Hook Form through `zodResolver`, as in the login form. Validate study mutations with their Zod schema in the Server Action before using the parsed values.

The flashcard uses `Button` with the ticket styles. Paper surfaces use `Card` where a standard container fits, paper labels use `Badge`, and linked rows use `Item` with `AppLink`. Semantic panels keep their `section` or `aside` element. Search and password inputs use `InputGroup` for their icons and controls.

On narrow screens, the exit and demo mode controls sit immediately above the centered study content in `SessionTopbar`. Topic and word-detail views put `BackLink` inside their paper headers. The word-detail header uses the topic link as its label and returns to `/learn/<topic-id>`. Keeping these controls in the shared components gives related screens the same target size and placement.

`VirtualCabinet` provides the scroll region for topic folders and word cards. Paged catalogs request their next cursor near the bottom of the cabinet and virtualize the rows already fetched. Keep row measurement independent of entry motion, and use persistent IDs for list keys. Reset the cabinet when the query or word filter changes so the new results start at the top.

Shared theme tokens live in `globals.css`. A route panel uses its own custom properties for its border and shadow so nested components can use the theme values. Folder tabs inherit the background color of their cover. Paper surfaces share their tone styles, and `PaperTag` supplies the same status colors in the catalog and word profile.

Keep the current workspace visible while the next tab opens so the virtual list can measure its rows. A folder click saves the loaded range, measured heights and both scroll offsets for one return from that topic in the same account. The scroll animation moves the cells while the measured rows stay stationary.

## Workspace data and cache lifetime

The workspace API serves dashboard previews and screen summaries. Catalog browsing uses the separate catalog API with a cursor, search term, and optional progress filter. The shared `SearchInput` updates immediately, and `useSearchPage` applies the reusable `useDebounce` hook before making a search request. Private keys include the authenticated user ID, and both APIs verify that ID against the current session and send private, non-cacheable responses. The public sample renders topic links and word lists on the server. Its small, fixed vocabulary is also bundled for immediate local filtering. The paginated public API uses the same search and ranking function. The two reload snapshots in session storage contain the overview and last topic summary, expire after 30 minutes and are discarded on sign-out or a study write.

Let SWR refresh mounted data on entry, focus and reconnect. Refresh the study keys after saving a round or marking a difficult word. Sign-out must also discard in-flight responses and deduplication markers. Focused rounds still choose their words on the server and keep that selection for the entire round.

Private catalog search waits 550 ms for input to settle. Clearing skips that delay. Keep the current results and count visible during the delay. Once the query changes, show a skeleton while its first page loads unless that query already has cached results. Suspend pagination and filtered review starts until the results match the input. Show retry actions in the drawer, keeping previously loaded rows when another page fails. A private cursor carries the sort key, stable ID and first-page total. Only the first page counts all matches. The carried total is display-only.

Migration 0004 keeps the UUIDs used by vocabulary and progress records. A separate integer key links normalized catalog entries to an external-content FTS5 trigram index. Keep the SQL fold and `normalizeSearch` in sync. Pass a quoted phrase to MATCH so user input stays literal. Global searches under three characters use the term index. Within one topic or a learner's queue, short queries can also match meanings. Library cards group matching senses by headword after filtering. Topic and review cards keep one entry per sense.

The Worker reads vocabulary directly from D1. Overview and search use narrow projections, topic and word pages filter by their IDs, and review reads the learner's studied and difficult words. Focused quizzes query the related senses and a bounded sample of distractors. Use the user ID from the server-side Better Auth session in every learner query.

React Compiler is enabled in `next.config.ts`. Localize state to the feature that owns it and keep components' render paths pure. Avoid adding `memo` and `useMemo` everywhere without profiling: they add dependencies and can obscure stale data bugs. Page components need not become client components just to use a shared interactive child.

## Vocabulary scope and navigation

The app teaches words and phrases through flashcards and short meaning quizzes. Practice for commonly confused pairs fits this scope because each question tests a word's meaning. Keep TOEIC exam sections and passage-completion activities out of the learning flow. Topic and word URLs use stable database IDs. Existing topic links that use a name resolve to the canonical ID URL so renaming a topic does not break its current URL.

Topic pages offer separate flashcard and quiz actions for studied words. Scheduled reviews use due dates, while the difficult-word list supports both automatic additions after incorrect answers and manual bookmarks. New learning preserves the topic sequence and follows each card with a meaning quiz. Review and practice shuffle word order per round. Quiz choices also shuffle per round. Keep the order fixed while a round is active and clear the selected answer, reveal state, and feedback when advancing to a new word.

### Headwords and senses

`vocabulary_headwords` owns the stable headword ID. Each `vocabulary` row represents one sense and references that headword. The migration backfills the relation and the trigger resolves it from normalized spelling for both old and new CSV files. Sense IDs remain the keys for progress, review attempts, and bookmarks. A headword profile groups these senses by part of speech. The old sense URLs still open the selected meaning.

The public sample uses English paths (`/toeic-vocabulary`, `/topics/<topicId>` and `/vocabulary/<wordId>`) and stable English topic IDs independent of the Vietnamese labels. The starter CSV provides shared senses, examples, levels and sources. Authored examples and usage notes supplement matching study entries by term, part of speech and meaning. Study IDs and progress always come from D1.

The quiz uses an English example to distinguish senses and shows its Vietnamese translation after the answer. If the part of speech identifies one sense, it can ask directly about that part of speech. If several senses share a part of speech and there is no useful context, self-check avoids grading a valid alternate meaning as wrong. Corpus frequency belongs to the headword and each ranking retains its source and version.

## Ticket interaction

The root `MotionProvider` loads the `domAnimation` features for `motion/react-m` and follows the system's reduced-motion preference. `FlashTicket` keeps the English word and meaning in place. The meaning sits beneath a separate paper cover and stays inert until the reveal is accepted. The rounded perforation holes are transparent cutouts and the meaning panel uses an inset shadow to show depth.

`useTicketTear` captures the pointer on a stationary button and uses both movement axes to follow the selected corner. The four corner targets accept touch gestures while the center still permits vertical scrolling. The crease is a smooth bend. Only the perforated edge tears. Adding teeth to the bend made the folded corner look like a separate piece of paper.

`getTicketFold` builds a single repeatable torn edge in paper coordinates. The upper edge flexes near the break. `drawTicketPaper` bends the loose sheet around the crease, projects its 3D mesh onto the shared `Canvas` primitive, and uses surface normals to shade it. Both ends of each strand follow the same original tooth. The loaded fibers follow the active bond. Fine strands nearby also depend on their length in 3D.

`useTicketTear` draws on Motion value changes. Keep the backing store close to the projected paper bounds and let it grow in tiles during the gesture. A large canvas and a drop shadow applied to the whole ticket made each frame more expensive. Cast the moving shadow once from the flap silhouette in the canvas. Filtering the entire canvas also shadows the moving strands and lip shading. Keep the lip gradient warm even at zero opacity to avoid dark flashes as it flexes.

Clip the stationary layers inside `.surface`. The moving sheet and the last strands at the tear belong outside that mask. The focused page clips at the viewport edges to prevent the moving sheet from widening the mobile layout. Capture the full viewport while dragging beyond the card, since a screenshot of the ticket alone hides clipping errors.

`createTicketTension` models two damped masses at the tear front and upper lip. A spring couples them until its breaking extension is reached. The next bond then takes the load. Preserve the solver across pointer moves, including reversals, and reset on the next gesture. Integrate in small steps while the paper settles, then stop scheduling frames. Check a slow pull, a pause under tension, a sudden pull and a reversal. On release, continue along the pull direction until the paper clears the far corner. Changing direction mid-release can make the torn seam appear to seal again.

A short pull or canceled gesture restores the cover and perforation. Clicking or using Enter or Space reveals the meaning and moves focus to its heading. Reduced motion retains the reveal with an immediate visual change. Check all four corners during the hold and after release, then advance to confirm a fresh ticket. On mobile, verify touch corner targets and scrolling from the center of the ticket.

## Study answers and persistence

The session hook computes feedback from the server-provided vocabulary and buffers answers. At the end of a quiz round it calls `submitAnswersAction` once from the browser. The action authenticates the user and validates the payload. For new learning and scheduled review, a D1 batch inserts attempts and the `apply_review_attempt` trigger updates progress. Extra practice and difficult-word sessions can record difficult words and confused pairs while leaving the spaced-repetition schedule intact. Flashcard-only rounds skip quiz submission.

The D1 write batch runs in one transaction. Each answer keeps its UUID attempt ID for retry, and the progress trigger runs only on an inserted attempt. The results screen offers retry until the batch succeeds. Leaving before completion discards that round's unsaved answers.

## Media and loading

The root stylesheet follows the browser’s `prefers-color-scheme` setting before the first paint and when it changes. `src/app/globals.css` owns the light palette in `:root`, the dark overrides in `.dark`, and the Tailwind mappings in `@theme inline`. Use tokens named for their role, including status foregrounds and highlights. The tear canvas reads the same ticket tokens once per color scheme.

The shared `BrandMark` uses the transparent hand-drawn Sunny with the Aa folder. Headers use `public/logo.webp` (256px) beside live text. Larger illustrations use `public/sunny.webp` (1024px). The 192px WebP at `public/sunstone-lexicon-icon.webp` remains available for documentation.

The simplified browser mark omits the tiny lettering. Next serves `src/app/icon.svg`, the 16, 32 and 48px entries in `src/app/favicon.ico`, and the 180px Apple touch icon in `src/app/apple-icon.png`. The root layout declares the shared 1200 × 630 social image. The manifest lists the standard 192px and 512px icons and a separately padded maskable icon for launchers that crop the artwork.

Run `npm run theme:sync` after changing the palette, `src/app/icon.svg` or the master `public/sunny.webp`. It embeds Sunny’s palette in the favicon, generates the ICO, logo, documentation copies and launcher icons, and exports both email palettes. The hand-drawn master and `public/og-image.png` are fixed artwork. Email templates use inline light colors for clients that do not support dark-mode media queries.

`StudyLoadingContent` renders a compact page-turn animation with the bundled Motion runtime. Loading starts without waiting for a separate animation download. It gives reduced-motion users a static illustration and the same status text.

`AppLink` marks the destination tab in the persistent `WorkspaceShell`. A translucent book overlay appears after 160 ms on any pending internal navigation, including tab changes. Tab previews skip requests while the server checks the session. Only the destination's `PageReady` publishes the shell state and dismisses the overlay, leaving local skeletons visible for any data still loading. Direct visits use a compact loader during the session check.

Keep the dashboard page and `loading.tsx` together in `src/app/(home)` so the dashboard skeleton appears only at `/`. A root-level fallback can flash during navigation to any tab.

Keep headings, navigation and independent controls outside SWR loading branches. Pass a layout-matched skeleton to `WorkspaceDataStatus` for each missing region. It announces one status for screen readers and offers a local retry when loading fails. Reserve the animated book for navigation. Keep existing content visible during background updates. Topic headers can read the cached overview without requesting it, and word pages use the vocabulary already resolved by the server while progress loads.

## Working on this Next.js version

Keep shared app settings in `src/lib/app-config.ts`. Server-side environment variables and Cloudflare bindings are read through `src/lib/server-env.ts`. Next.js route segment declarations use literal values so the compiler can analyze them statically.

Read the relevant installed guide in `node_modules/next/dist/docs/` before changing Next code. This app uses Server Components for page data, Client Components for interaction, and Server Actions for authenticated mutations. Server Actions are dispatched sequentially per client in this Next release; `Promise.all` in the browser does not parallelize them. The batch action performs independent database work on the server instead. Validate and authorize every Server Action independently of page gating.

Before shipping changes, run `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `git diff --check`. When changing navigation or study interactions, exercise the signed-in and focused layouts with a browser fixture. Include a narrow mobile viewport and inspect both the loading state and the completed destination. For the ticket, check the seam with the pointer held to catch a tear that appears only after release.
