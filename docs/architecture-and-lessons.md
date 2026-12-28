# Architecture and lessons learned

## UI structure

The project follows the page feature structure used in BonVoye (`D:\JOB\HDWEB\bon-voye\bonvoye-master\bonvoye-admin`). Each route entry loads data, handles navigation, and composes UI. Page-only render components go in that route's `components/`; client interaction goes in `hooks/`; pure data shaping goes in `lib/`. Components used by multiple routes belong in `src/components/`. Leaf components still use semantic HTML; the goal is to keep raw page markup out of route entry files, not to wrap every `div` in a generic component.

Standard controls come from shadcn/ui, installed through its CLI into `src/components/ui/`. The design remains source-owned. Custom controls such as the password input and data table are separate. Do not copy a shadcn core file from either reference admin project. The custom RHF `Form`, `FormField`, `FormItem`, `FormControl`, and related primitives were adapted from BonVoye's `src/components/ui/form.tsx`; see the login form and `use-login-form` for usage. Yello's form helpers were inspected, but the BonVoye wrapper gives typed submit values and accessible field wiring without creating a second form API.

React Compiler is enabled in `next.config.ts`. Localize state to the feature that owns it and keep components' render paths pure. Avoid adding `memo` and `useMemo` everywhere without profiling: they add dependencies and can obscure stale data bugs. Page components need not become client components just to use a shared interactive child.

## Study answers and persistence

Earlier, each quiz answer awaited a Server Action before showing feedback. That made every question feel slow. The session hook now computes feedback from the server-provided vocabulary immediately and buffers answers. At the end of the round it calls `submitAnswersAction` once from the browser. The action authenticates the user and validates the whole payload. For scheduled learning and review, the server still calls the existing idempotent `submit_review` database function per word; for extra practice it updates only the difficult-word list and leaves the spaced-repetition schedule unchanged.

This is **one browser-to-server action**, not one atomic database transaction. Some words may persist before another fails. Each answer keeps its UUID attempt ID for retry, so repeating a partially saved batch does not double-count saved review attempts. The results screen blocks its continue buttons until the batch succeeds and offers retry on failure. Leaving before completion discards that round's unsaved answers; this tradeoff is explained in the session UI and README. If that becomes unacceptable, add a deliberate partial-save flow rather than silently returning to per-answer blocking requests.

## Media and loading

The site icon was generated for this project and converted to `public/brand-icon.webp`. Next's special `icon` file convention does not accept WebP, so `src/app/layout.tsx` references the asset through metadata.

The loading screen plays the local `.lottie` book animation through LottieFiles' React player; it shows only the animation and one line of text. The player WASM file is served locally to avoid a third-party runtime fetch. Reduced-motion users see the static icon. Source, license, and player runtime details are in `public/animations/README.md`. The player has a larger first-load cost than the previous MP4 export, so measure it if loading performance becomes a problem; retain the Lottie interaction unless the user requests a different format.

Client navigation may wait for a dynamic route's loading boundary to be prefetched, even when that route has `loading.tsx`. A first attempt put a full-screen loader inside each link and then displayed the route fallback; this restarted the animation and looked jerky. `AppLink` now starts one loader in the persistent root provider. Its reveal is delayed briefly in CSS so fast transitions do not flash. Route fallbacks hide their copy during client navigation, and `PageReady` removes the provider loader when destination content mounts. The Lottie view is lazy-loaded, with the static brand icon and text as its immediate fallback. Keep route-level `loading.tsx` for direct visits. Do not make the root layout fetch user data, because a loading boundary in the same segment cannot cover a blocking layout.

## Working on this Next.js version

Read the relevant installed guide in `node_modules/next/dist/docs/` before changing Next code. This app uses Server Components for page data, Client Components for interaction, and Server Actions for authenticated mutations. Server Actions are dispatched sequentially per client in this Next release; `Promise.all` in the browser does not parallelize them. The batch action performs independent database work on the server instead. Validate and authorize every Server Action independently of page gating.

Before shipping changes, run `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `git diff --check`. These checks passed for this refactor. Visual interaction on localhost was not verified because browser access was declined in this session; check it when access is available.
