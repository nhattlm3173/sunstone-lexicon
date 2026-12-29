# Architecture and lessons learned

## UI structure

The project follows the page feature structure used in BonVoye (`D:\JOB\HDWEB\bon-voye\bonvoye-master\bonvoye-admin`). Each route entry loads data, handles navigation, and composes UI. Place page-only components in the route's `components/` directory, interaction in `hooks/`, and pure data shaping in `lib/`. Components used by multiple routes belong in `src/components/`. Shared UI primitives render the native HTML elements used by feature components.

Use `SignedInPage` for screens with the shared workspace header and `PageMain` for guest, study, and loading screens. The dashboard's tickets and the library's folders share the topic palette in `getTopicAppearance`. Search uses `VocabularyList` and topic details use a two-column `TopicWordGrid` with progress filters. Use the shared paper components for surfaces, headings, and labels, and `ActionLink` for links that look like buttons.

Standard controls come from shadcn/ui, installed through its CLI into `src/components/ui/`. Feature markup also uses the local `Heading`, `Text`, `Layout`, `List`, and `ListItem` primitives from that directory. Their `as` props preserve the native element and accept its accessibility attributes. The design remains source-owned. Custom controls such as the password input and data table are separate. Do not copy a shadcn core file from either reference admin project. The custom RHF `Form`, `FormField`, `FormItem`, `FormControl`, and related primitives were adapted from BonVoye's `src/components/ui/form.tsx`. See the login form and `use-login-form` for usage.

The flashcard uses `Button` with the ticket styles. Paper surfaces use `Card` where a standard container fits, paper labels use `Badge`, and linked rows use `Item` with `AppLink`. Semantic panels keep their `section` or `aside` element. Search and password inputs use `InputGroup` for their icons and controls.

On narrow screens, the exit and demo mode controls sit immediately above the centered study content in `SessionTopbar`. Topic and word-detail views put `BackLink` inside their paper headers. The word-detail header uses the topic link as its label and returns to `/learn/<topic-id>`. Keeping these controls in the shared components gives related screens the same target size and placement.

React Compiler is enabled in `next.config.ts`. Localize state to the feature that owns it and keep components' render paths pure. Avoid adding `memo` and `useMemo` everywhere without profiling: they add dependencies and can obscure stale data bugs. Page components need not become client components just to use a shared interactive child.

## Vocabulary scope and navigation

The app teaches words and phrases through flashcards and short meaning quizzes. Practice for commonly confused pairs fits this scope because each question tests a word's meaning. Keep TOEIC exam sections and passage-completion activities out of the learning flow. Topic and word URLs use stable database IDs. Existing topic links that use a name resolve to the canonical ID URL so renaming a topic does not break its current URL.

Topic pages offer separate flashcard and quiz actions for studied words. Scheduled reviews use due dates, while the difficult-word list supports both automatic additions after incorrect answers and manual bookmarks. New learning preserves the topic sequence and follows each card with a meaning quiz. Review and practice shuffle word order per round. Quiz choices also shuffle per round. Keep the order fixed while a round is active and clear the selected answer, reveal state, and feedback when advancing to a new word.

## Ticket interaction

The root `MotionProvider` loads the `domAnimation` features for `motion/react-m` and follows the system's reduced-motion preference. `FlashTicket` keeps the English word and meaning in place. The meaning sits beneath a separate paper cover and stays inert until the reveal is accepted. The rounded perforation holes are transparent cutouts and the meaning panel uses an inset shadow to show depth.

`useTicketTear` captures the pointer on a stationary button and uses both movement axes to follow the selected corner. The four corner targets accept touch gestures while the center still permits vertical scrolling. The crease is a smooth bend. Only the perforated edge tears. Adding teeth to the bend made the folded corner look like a separate piece of paper.

`getTicketFold` builds a single repeatable torn edge in paper coordinates. The upper edge flexes near the break. `drawTicketPaper` bends the loose sheet around the crease, projects its 3D mesh onto the shared `Canvas` primitive, and uses surface normals to shade it. Both ends of each strand follow the same original tooth. The loaded fibers follow the active bond. Fine strands nearby also depend on their length in 3D.

`useTicketTear` draws on Motion value changes. Keep the backing store close to the projected paper bounds and let it grow in tiles during the gesture. A large canvas and a drop shadow applied to the whole ticket made each frame more expensive. Cast the moving shadow once from the flap silhouette in the canvas. Filtering the entire canvas also shadows the moving strands and lip shading. Keep the lip gradient warm even at zero opacity to avoid dark flashes as it flexes.

Clip the stationary layers inside `.surface`. The moving sheet and the last strands at the tear belong outside that mask. The focused page clips at the viewport edges to prevent the moving sheet from widening the mobile layout. Capture the full viewport while dragging beyond the card, since a screenshot of the ticket alone hides clipping errors.

`createTicketTension` models two damped masses at the tear front and upper lip. Above the breaking extension, fibers release from the free side over roughly 90 ms on a slow pull. Faster pulls shorten this interval. Keep the lip displacement visible in the plane of the screen as well as in depth. Increasing height alone barely moved the projected edge.

Preserve the solver across pointer moves, including reversals, and reset on the next gesture. Integrate in small steps while the paper settles or fibers are breaking, then stop scheduling frames. Check a slow pull, a pause under tension, a sudden pull and a reversal. On release, continue along the pull direction until the paper clears the far corner. Changing direction mid-release can make the torn seam appear to seal again.

A short pull or canceled gesture restores the cover and perforation. Clicking or using Enter or Space reveals the meaning and moves focus to its heading. Reduced motion retains the reveal with an immediate visual change. Check all four corners during the hold and after release, then advance to confirm a fresh ticket. On mobile, verify touch corner targets and scrolling from the center of the ticket.

## Study answers and persistence

Earlier, each quiz answer awaited a Server Action before showing feedback. That made every question feel slow. The session hook now computes feedback from the server-provided vocabulary immediately and buffers answers. At the end of a quiz round it calls `submitAnswersAction` once from the browser. The action authenticates the user and validates the whole payload. For new learning and scheduled review, the server calls the idempotent `submit_review` database function per word. Extra practice and difficult-word sessions can record difficult words and confused pairs while leaving the spaced-repetition schedule intact. Flashcard-only rounds skip quiz submission.

This is **one browser-to-server action**, not one atomic database transaction. Some words may persist before another fails. Each answer keeps its UUID attempt ID for retry, so repeating a partially saved batch does not double-count saved review attempts. The results screen blocks its continue buttons until the batch succeeds and offers retry on failure. Leaving before completion discards that round's unsaved answers; this tradeoff is explained in the session UI and README. If that becomes unacceptable, add a deliberate partial-save flow rather than silently returning to per-answer blocking requests.

## Media and loading

The site icon was generated for this project and converted to `public/brand-icon.webp`. Next's special `icon` file convention does not accept WebP, so `src/app/layout.tsx` references the asset through metadata.

`StudyLoadingContent` renders a compact page-turn animation with the bundled Motion runtime. Loading starts without waiting for a separate animation download. It gives reduced-motion users a static illustration and the same status text.

`AppLink` starts one loader in the root navigation provider. Navigation within the workspace keeps the persistent `WorkspaceShell` header and mobile navigation mounted and shows the loader inside the content area. Full-page transitions use a translucent overlay over the previous view when available. Route fallbacks provide a compact loader for direct visits and yield to the root loader during an app-link transition. `PageReady` publishes the destination's shell state and ends the pending transition. The root layout stays free of authentication reads so route fallbacks can stream.

## Working on this Next.js version

Read the relevant installed guide in `node_modules/next/dist/docs/` before changing Next code. This app uses Server Components for page data, Client Components for interaction, and Server Actions for authenticated mutations. Server Actions are dispatched sequentially per client in this Next release; `Promise.all` in the browser does not parallelize them. The batch action performs independent database work on the server instead. Validate and authorize every Server Action independently of page gating.

Before shipping changes, run `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `git diff --check`. When changing navigation or study interactions, exercise the signed-in and focused layouts with a browser fixture. Include a narrow mobile viewport and inspect both the loading state and the completed destination. For the ticket, check the seam with the pointer held to catch a tear that appears only after release.
