# AGENTS.md

Matika: a math learning app for Spanish children aged 7+. SvelteKit (Svelte 5 runes) + TS, adapter-static, Rough.js, Vitest, pnpm.

## Read first

- `GLOSSARY.md`: domain language. Use these terms (English in code, Spanish in the UI). Add new terms inline as they settle.
- `docs/adr/`: decisions (Spanish-only UI and Spain notation, local-only storage, Regrouping-only subtraction).
- `docs/curriculum.md`: Units, Prerequisites, and the order they unlock in.

## Commands

- `pnpm test`, `pnpm check`, `BASE_PATH=/matika pnpm build`: all three must pass before pushing.
- Local Node is 20; CI uses 22. Use `/tmp` for scratch files.

## Deploy

- `.github/workflows/ci.yml` runs test, check and build on every PR and push. Pushes to `main` also deploy to GitHub Pages: https://mgyosbel.github.io/matika/
- The app is served under `/matika`. Every internal link or asset path must use `base` from `$app/paths`.

## Layout

- Tablet landscape is the primary target; phones (390 px wide portrait and landscape) must work too, with no sideways overflow.
- The Lesson stage and the Reto page are inline-size containers. Widgets size themselves with CSS: `cqi` units, `clamp()`, `flex-wrap` (the picture and the Keypad wrap to stack on a phone) and SVG `viewBox` scaling. Don't measure the screen in JS.
- Tap targets stay 44 px or larger. Pad small pictures (cubes, rods) out to 44 px buttons. The only exception is the full Hundred chart on a phone, where the ten cells must fit.
- At all four sizes below, a Step's question and its answer controls (including Comprobar) must be visible together without scrolling.
- Before merging layout changes, check screenshots at 390×844, 844×390, 1024×700 and 1280×800.

## Workflow: issue → worktree → PR → review → merge

1. **Issue first.** Create a GitHub issue (`gh issue create`) with a goal and acceptance criteria before starting any work. Work is tracked only in issues.
2. **One worktree per issue.** Never work in the main checkout. Create one from fresh `main`:
   `git fetch origin && git worktree add -b <type>/<slug> ../matika-worktrees/issue-<N> origin/main`
   Run `pnpm install` inside it. Do all the work for that issue there.
3. **Implement with a sub-agent.** The orchestrating agent gives a fresh sub-agent the issue number, the worktree path and this file. Write domain logic test-first (`tdd` skill), as pure TS with Vitest. Keep browser APIs (IndexedDB, audio, TTS) behind thin adapters.
4. **Open a PR.** Use small, coherent commits. The PR body says `Closes #<N>` and covers the summary, design notes and how it was verified. Wait until `gh pr checks <PR> --watch` passes. The implementer never merges.
5. **Review with another sub-agent.** Use the `code-review` skill against `origin/main`, with the issue as the spec. For anything bigger than a trivial diff, run its Standards and Spec reviews as two parallel sub-agents. Post the review as a PR comment.
6. **Merge or loop.**
   - Ready: the reviewer squash-merges (`gh pr merge <PR> --squash --delete-branch`), then checks the deploy run on `main` and that the site responds.
   - Not ready: the reviewer returns the required changes to the orchestrator. The orchestrator sends them to the implementer (same worktree and branch), then asks for a re-review of the new commits. Repeat until it merges.
7. **Clean up.** After merging, remove the worktree: `git worktree remove ../matika-worktrees/issue-<N>`.

Independent issues can run in parallel because each has its own worktree. Issues that depend on another wait until it is merged.

## How to add a Unit

A Unit is content plus one Activity (see GLOSSARY.md). The engine (`src/lib/engine`), LessonRunner and the Lesson and Reto pages are generic, so a Unit should not need to change them.

1. **Reuse or add an Activity.** If no Activity in `src/lib/activities/` fits the problem kind, add `src/lib/activities/<kind>/activity.ts` exporting an `Activity<P, D, W>` (`src/lib/engine/types.ts`): problem type P, demo Widget data D, written work W (`null` if none). Put the maths (generators, diagnosis) in `src/lib/math/` and write it test-first. Prefix new Diagnosed mistake ids with the Activity (`clock:wrong-hand`); ids must be unique across Activities. Subtraction's ids predate this rule and stay unprefixed. `src/lib/engine/next-number.fixture.ts` is a minimal example.
2. **Add its Widgets and register it.** Add `Practice.svelte`, `Demo.svelte` and a Check-in answer Widget next to it (see `ActivityView` in `src/lib/engine/view.ts`), reusing the shared Widgets `NumberEntry`, `MultipleChoice` and `Keypad`. In `src/lib/activities/<kind>/index.ts`, pair them with `defineActivity(activity, view)`: a view that disagrees with the Activity's types fails `pnpm check`. Then add that entry to `ACTIVITIES` in `src/lib/activities/registry.ts`, which is the only place to register an Activity. Old Attempts keep their mistake ids, so never rename or drop one without a Backup migration.
3. **Write the content.** Add `src/lib/content/<unit>.ts` with `unit<X>(seed)` (Lessons that fade support: explore → guided → independent → paper) and, if it has a Reto, a Check-in generator built with `checkInProblems`. Export `defineUnit({ activity, unit, checkIn, tracked })` and add it to `BUILT` in `src/lib/content/built.ts`. Test the content like `s7a.test.ts`.
4. **Check the catalogue.** The Unit must be listed in `src/lib/curriculum/catalogue.ts` with its Prerequisites from `docs/curriculum.md`.

## Design discussions

- The user prefers grilling-style rounds: numbered questions, each with a recommended answer. An unanswered question means the recommendation is accepted; say so explicitly.
- Offer ADRs sparingly, only for hard-to-reverse decisions.
