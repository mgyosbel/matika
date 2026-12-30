# AGENTS.md

Matika: a math learning app for Spanish children aged 7+. SvelteKit (Svelte 5 runes) + TS, adapter-static, Rough.js, Vitest, pnpm.

## Read first

- `GLOSSARY.md`: domain language. Use these terms (English in code, Spanish in the UI). Add new terms inline as they settle.
- `docs/adr/`: decisions (Spanish-only UI and Spain notation, local-only storage, Regrouping-only subtraction).
- `docs/curriculum.md`: Units, Prerequisites, and the order they unlock in.

## Commands

- `pnpm test`, `pnpm check`, `BASE_PATH=/matika pnpm build`: all three must pass before pushing. CI also runs `pnpm test:offline`. `pnpm test:layout` is not run in CI — run it locally before pushing UI, Unit, or layout changes (and before merging any epic or layout PR into `main`).
- Local Node is 20; CI uses 22. Use `/tmp` for scratch files.
- `pnpm format` and `pnpm format:check` exist, but the repo is not yet formatted: run Prettier only on NEW files (`pnpm exec prettier --write <new files>`). In existing files, match the surrounding style by hand and never run Prettier on them until the one-off reformat (#127).

## Deploy

- `.github/workflows/ci.yml` runs test, check, build, and offline on PRs into `main` only (`test:layout` is local-only). PRs into an epic branch get no CI.
- A push to `main` only builds and deploys to GitHub Pages: https://mgyosbel.github.io/matika/
- The app is served under `/matika`. Every internal link or asset path must use `base` from `$app/paths`.

## Layout

- Tablet landscape is the primary target; phones (390 px wide portrait and landscape) must work too, with no sideways overflow.
- **One screen.** A Lesson Step and a Reto problem are exactly one screen tall. At all four sizes (390×844, 844×390, 1024×700, 1280×800), the question, its answer controls and Comprobar/Continuar/Siguiente are visible together without scrolling. `pnpm test:layout` checks this for every Step and Reto problem of every built Unit, and fails any screen whose stage can scroll at all or shows its down-arrow cue.
- **The stage.** `src/lib/theme/Fit.svelte` holds the Widget on the Lesson and Reto pages. It fills the height between the question and the button and is a size container, so Widgets can use both `cqi` and `cqb`. If the content is still too big, it scales it down, but never below the point where a tap target is under 44 px, and never at all on tablets. Past that, it scrolls inside, with a down-arrow cue. Treat scaling and scrolling as a last resort: fix the layout first.
- **Arrangement.** In landscape, the feedback and the button sit in a column beside the stage, and a Practice's picture and answer controls stay side by side (the picture gives up width). On short phones (`max-height: 500px`), the top bar and the question join that column too, and the Reto title is hidden.
- **Widget sizing.**
  - Widgets size themselves with CSS: `cqi` and `cqb` units, `clamp()`, `flex-wrap` and SVG `viewBox` scaling. Cap a picture by the stage's height with `cqb`.
  - Use `vh` only inside phone media queries (`max-height: 500px`, or `orientation: portrait` with `max-width: 600px`), so tablets keep their size. N3's compare Widgets predate this rule.
  - Never measure the viewport in JS. Only Fit measures, and only its own box and content.
  - Give a Practice root the `practice` class: the stage makes it full width and sets its column gap.
- **Keypad.** On tablets it has 3 columns of 64 px keys, and `pnpm test:layout` fails if a key there is smaller or the stage shrinks at all. Phones held upright use 4 columns of 48 px or more, and short phones in landscape use 44 px keys.
- **Tap targets** stay 44 px or larger, and `pnpm test:layout` fails on any smaller one. Pad small pictures (cubes, rods) out to 44 px buttons. N1's counters without a running count stay tap-to-tick buttons on tablets. On phones, and always in the N1 Reto, they are one SVG picture instead, so the stage's height can shrink them. A CSS phone media query picks which one shows, never JS. There are two exceptions:
  - The full Hundred chart on a phone, where the ten cells must fit.
  - N1 L1's Steps with 30 to 50 objects to count by tapping, on a phone. That can't fit at 44 px, so only the stage scrolls, with its cue. `pnpm test:layout` allows only this case, and everything else on those screens must still pass.
- **Pictures** are hand-drawn Rough.js icons from `src/lib/widgets/icons.ts`. Never use device emoji in Step pictures, hints or TTS text. The existing pencil in the «En tu cuaderno» note is fine.
- **Before merging layout changes,** run `pnpm test:layout` and look at screenshots at the four sizes (`SHOTS=<dir>` saves them with a contact sheet per size).

## Workflow: epic → issue → worktree → PR → review → merge

Topic work goes through one integration branch per Topic, an **epic**. Only the epic → `main` PR runs CI and deploys.

1. **Epic.** The orchestrator cuts `epic/<topic-slug>` (e.g. `epic/geometria`) from `main` and pushes it. It opens a tracking issue with a checklist of the Topic's Unit issues. Several epics may be open at once.
2. **Issue first.** Create a GitHub issue (`gh issue create`) with a goal and acceptance criteria before starting any work. Work is tracked only in issues.
3. **One worktree per issue.** Never work in the main checkout. Create one from the fresh epic branch:
   `git fetch origin && git worktree add -b <type>/<slug> ../matika-worktrees/issue-<N> origin/epic/<topic-slug>`
   Run `pnpm install` inside it. Do all the work for that issue there.
4. **Implement with a sub-agent.** The orchestrating agent gives a fresh sub-agent the issue number, the worktree path, the epic branch and this file. Write domain logic test-first (`tdd` skill), as pure TS with Vitest. Keep browser APIs (IndexedDB, audio, TTS) behind thin adapters.
5. **Open a PR** with `--base epic/<topic-slug>`. Use small, coherent commits. The PR body says `Closes #<N>` and covers the summary, design notes and how it was verified. There is no CI on epic PRs, so run `pnpm test`, `pnpm check`, `BASE_PATH=/matika pnpm build`, `pnpm test:offline` and `pnpm test:layout` (at least the Unit's own screens) locally, and state the results in the PR. The implementer never merges.
6. **Review with another sub-agent.** Merge the latest epic branch into the PR branch and run the same local checks. Use the `code-review` skill against `origin/epic/<topic-slug>`, with the issue as the spec. For anything bigger than a trivial diff, run its Standards and Spec reviews as two parallel sub-agents. Post the review as a PR comment.
7. **Merge or loop.**
   - Ready: the reviewer squash-merges with `gh pr merge <PR> --squash`, run on its own and never chained with cleanup. Then confirm that `gh pr view <PR> --json state` says `MERGED`; only after that, clean up (step 8). Don't use `--delete-branch`: it fails locally because `main` is checked out in the main checkout. GitHub only auto-closes issues on `main`, so the reviewer ticks the issue in the tracking checklist and closes the issue by hand.
   - Not ready: the reviewer returns the required changes to the orchestrator. The orchestrator sends them to the implementer (same worktree and branch), then asks for a re-review of the new commits. Repeat until it merges.
8. **Clean up.** Only after confirming the merge, remove the worktree (`git worktree remove ../matika-worktrees/issue-<N>`), then delete the branches: `git branch -D <branch>` and `git push origin --delete <branch>`.
9. **Keep epics up to date.** After another epic (or any PR) lands on `main`, merge `origin/main` into each open epic branch.
10. **Epic → `main`.** When every Unit of the Topic is in the epic, the orchestrator opens a PR from the epic branch to `main` that says `Closes #<tracking>`. A reviewer does a light integration review, runs `pnpm test:layout` locally, and waits until `gh pr checks <PR> --watch` passes (CI). It merges with `gh pr merge <PR> --merge` (a merge commit, not squash), run on its own, and confirms `MERGED`. Then it checks the deploy run on `main` and that the site responds, and deletes the epic branch locally and remotely.

- **Non-Topic work** (layout, narration, engine, CI) skips epics: branch from `origin/main`, run `pnpm test:layout` locally for any UI or layout change, PR to `main`, wait for CI, squash-merge, then check the deploy and the site.
- Run at most 3 issues in parallel, each in its own worktree. Issues that depend on another wait until it is merged.

## How to add a Unit

A Unit is content plus one Activity (see GLOSSARY.md). The engine (`src/lib/engine`), LessonRunner and the Lesson and Reto pages are generic, so a Unit should not need to change them.

1. **Reuse or add an Activity.** If no Activity in `src/lib/activities/` fits the problem kind, add `src/lib/activities/<kind>/activity.ts` exporting an `Activity<P, D, W>` (`src/lib/engine/types.ts`): problem type P, demo Widget data D, written work W (`null` if none). Put the maths (generators, diagnosis) in `src/lib/math/` and write it test-first. Prefix new Diagnosed mistake ids with the Activity (`clock:wrong-hand`); ids must be unique across Activities. Subtraction's ids predate this rule and stay unprefixed. `src/lib/engine/next-number.fixture.ts` is a minimal example.
2. **Add its Widgets and register it.** Add `Practice.svelte`, `Demo.svelte` and a Check-in answer Widget next to it (see `ActivityView` in `src/lib/engine/view.ts`), reusing the shared Widgets `NumberEntry`, `MultipleChoice` and `Keypad`. In `src/lib/activities/<kind>/index.ts`, pair them with `defineActivity(activity, view)`: a view that disagrees with the Activity's types fails `pnpm check`. Then add that entry to `ACTIVITIES` in `src/lib/activities/registry.ts`, which is the only place to register an Activity. Old Attempts keep their mistake ids, so never rename or drop one without a Backup migration.
3. **Write the content.** Add `src/lib/content/<unit>.ts` with `unit<X>(seed)` (Lessons that fade support: explore → guided → independent → paper) and, if it has a Reto, a Check-in generator built with `checkInProblems`. Export `defineUnit({ activity, unit, checkIn })` (a Unit with a `checkIn` is tracked; there is no separate option) and add it to `BUILT` in `src/lib/content/built.ts`. Test the content like `s7a.test.ts`.
4. **Check the catalogue.** The Unit must be listed in `src/lib/curriculum/catalogue.ts` with its Prerequisites from `docs/curriculum.md`.

## Design discussions

- The user prefers grilling-style rounds: numbered questions, each with a recommended answer. An unanswered question means the recommendation is accepted; say so explicitly.
- Offer ADRs sparingly, only for hard-to-reverse decisions.
