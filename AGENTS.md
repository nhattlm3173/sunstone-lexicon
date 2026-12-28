<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project conventions

Read `docs/architecture-and-lessons.md` for the reasoning and tradeoffs behind these rules.

- Keep `page.tsx`, `loading.tsx`, and `not-found.tsx` focused on routing, data loading, and composing components. Put page-specific UI in that route's `components/` directory; promote a component to `src/components/` only when it is reused across routes. Semantic HTML belongs inside those components.
- Put interactive state, event handlers, and async UI behavior in hooks. Place route-specific hooks beside the route in `hooks/`; put shared feature hooks with their shared component. Put pure server-side data preparation in `lib/` rather than trying to use client hooks in Server Components.
- Use the project's source-owned shadcn/ui components for standard controls. Add missing shadcn core components with `npx shadcn@latest add <name>` instead of copying them from reference projects. Keep custom components distinct from shadcn core.
- Use the reusable React Hook Form primitives in `src/components/ui/form.tsx` (adapted from BonVoye) for interactive forms. Feature forms own their `useForm` setup and submit logic in a feature hook. The login form is the working example.
- React Compiler is enabled. Keep render functions pure and state local; add manual memoization only when it solves a measured problem.
- Quiz feedback is immediate and local. Persist the round's answers together through `submitAnswersAction` on completion, retaining attempt IDs for safe retries. Make unsaved and saving states clear; leaving before completion discards that round's answers. Keep extra practice from changing the spaced-repetition schedule.
- Loading screens use the local LottieFiles `.lottie` asset through `StudyLoadingAnimation`, followed by one line of text. Respect reduced-motion preference. Keep animation attribution and license details in `public/animations/README.md`.
- Use `AppLink` for in-app navigation and keep route-level `loading.tsx` for direct loads. The root navigation provider owns one visible loader across a slow client transition; `PageReady` ends it when destination content mounts. Do not show a second full-screen loader during that handoff.
