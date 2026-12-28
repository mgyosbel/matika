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

## Design discussions

- The user prefers grilling-style rounds: numbered questions, each with a recommended answer. An unanswered question means the recommendation is accepted; say so explicitly.
- Offer ADRs sparingly, only for hard-to-reverse decisions.
