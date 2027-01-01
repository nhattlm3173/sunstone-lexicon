<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Git and release workflow

- Finish and verify changes locally, then present them for the user's review. Wait for an explicit user instruction for each follow-up action, including staging, committing, pushing, creating or updating a pull request, merging, and releasing.
- Start changes on a topic branch from the latest `dev`. When the user asks for a pull request, target `dev`. Both `dev` and `main` require pull requests and block force pushes and deletion.
- Follow the **Only owner can merge** ruleset on both protected branches. Use merge access through pull requests. The separate branch rulesets still enforce their checks.
- Keep pull requests into `dev` up to date with `dev`. Wait for **Lint and build** to pass, then use **Squash** or **Rebase** to preserve linear history.
- Release through a pull request from `dev` in this repository into `main`. Wait for **Lint and build** and **Release source** to pass, then use **Merge** to create a merge commit. GitHub requires zero approving reviews on both branches.
- Cloudflare Workers Builds deploys the preview Worker from `dev` and production from `main` after merge. **Cloudflare Build Status** reports those results in GitHub Actions.
- `dev` is the default branch. GitHub automatically deletes eligible pull request source branches after merge. See the [GitHub workflow in the README](README.md#github-workflow) for the rulesets and check names.

## Project conventions

Read `docs/architecture-and-lessons.md` for the reasoning and tradeoffs behind these rules.

- Keep `page.tsx`, `loading.tsx`, and `not-found.tsx` focused on routing, data loading, and composing components. Put page-specific UI in that route's `components/` directory; promote a component to `src/components/` only when it is reused across routes. Semantic HTML belongs inside those components.
- Put interactive state, event handlers, and async UI behavior in hooks. Place route-specific hooks beside the route in `hooks/` and shared feature hooks with their shared component. Keep pure data preparation and calculations in `lib/`.
- Use the project's source-owned shadcn/ui components for standard controls. Add missing shadcn core components with `npx shadcn@latest add <name>` instead of copying them from reference projects. Keep custom components distinct from shadcn core.
- Define app colors in `src/app/globals.css` under `:root` and `.dark`. Reuse semantic tokens in components, Tailwind, CSS modules, Canvas, SVG, and email. Run `npm run theme:sync` after palette changes to update standalone brand assets and email colors. The lint command checks palette coverage and rejects inline color literals.
- Compose feature markup with the shared `Heading`, `Text`, `Layout`, `List`, and `ListItem` primitives for headings, inline and paragraph text, regions, and lists. Preserve the native semantics through `as`. Keep native tags inside UI primitives, including drawing surfaces such as `Canvas`. Reuse the existing primitive or add one before composing feature markup. Share equivalent visuals and interactions across routes.
- Use the reusable React Hook Form primitives in `src/components/ui/form.tsx` (adapted from BonVoye) for interactive forms. Feature forms own their `useForm` setup and submit logic in a feature hook. The login form is the working example.
- Define form validation in feature Zod schemas and connect them to React Hook Form with `zodResolver` in the feature hook, following Yello and BonVoye. Keep individual field rules out of the form components. Use `safeParse` in Server Actions before processing incoming payloads. Keep shared limits in `src/lib/app-config.ts` and reference them from the schemas.
- Design mobile first. Center the focused study flow and align `SessionTopbar` immediately above the study content. Keep return links inside the header of topic and word-detail paper surfaces using `BackLink`. Preserve the compact two-column topic grid, its progress filters, and the shared paper styles for dashboard tickets and review drawers.
- React Compiler is enabled. Keep render functions pure and state local; add manual memoization only when it solves a measured problem.
- Keep the product focused on vocabulary study. TOEIC exam sections and passage-completion exercises are outside the scope. Use stable IDs in topic and word URLs. Preserve separate flashcard and quiz actions for studied topics. Shuffle word order in review and practice rounds and shuffle quiz choices within each round. Reset feedback before showing the next word. Keep scheduled review separate from the difficult-word list, which accepts incorrect answers and manual bookmarks.
- Quiz feedback is immediate and local. Persist the round's answers together through `submitAnswersAction` on completion, retaining attempt IDs for safe retries. Make unsaved and saving states clear; leaving before completion discards that round's answers. Keep extra practice from changing the spaced-repetition schedule.
- Use the bundled Motion runtime for paper and study interactions. Keep the meaning on a stationary layer below the ticket cover. The cover follows the pointer from the grabbed corner. Derive the fixed and moving torn edges from the same geometry and advance the seam only as the paper reaches it. Preserve short-pull cancellation, click and keyboard reveal, focus transfer, and reduced-motion behavior.
- Loading screens use the compact bundled Motion illustration in `StudyLoadingContent` and respect reduced-motion preference.
- Use `AppLink` for in-app navigation and keep route-level `loading.tsx` for direct loads. On tab navigation, `WorkspaceShell` keeps the header and bottom navigation visible while its main area loads. Full-page transitions show a translucent overlay above the previous view when available. `PageReady` hands off the single loader when destination content mounts.
- Check UI changes on a narrow mobile viewport and through their actual entry routes. Inspect a drag during pointer hold as well as after release. Use mouse, touch, and keyboard where the interaction supports them.
