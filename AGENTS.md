This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx @expo/agent-cli install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx @expo/agent-cli start              # start the dev server
npx @expo/agent-cli lint               # lint
npx tsc --noEmit            # typecheck
npx @expo/agent-cli doctor             # diagnose dependency and config issues
npx @expo/agent-cli install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Cross-platform (Windows + Linux/macOS)

This team uses both Windows and Linux/macOS. Keep everything cross-platform:

- Set up env with `npm run setup` (never `cp .env.example .env.local` in docs or scripts).
- Do not add OS-specific shell commands (`cp`, `rm`, `export`, `chmod`) to `package.json`; write a Node script in `scripts/` instead.
- Line endings are LF via `.gitattributes`. Never normalize them by hand.
- Use `/` in paths (or the `@/` alias), never Windows `\`.
- Run `npm run check` and `npm run build:web` before declaring done. CI also runs `windows-checks`.
- Setup/troubleshooting per OS: `docs/SETUP.md`.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Product direction

The product spec was rewritten on 2026-12-11. Read these before any feature work:

- `SEUMULA_FEATURE_SPECIFICATION.md` — **source of truth for the product**. If
  any other document disagrees, this one wins.
- `PRD.md` — short summary. `CONTRACTS.md` — file ownership, routes, shared
  functions. `PLAN.md` — module order (0-6) and open defects.

Do not work outside the MVP scope in spec §6 unless the team updates the spec in
the same PR. Never add a button, menu or screen that has no real action; a
disabled state with a "belum tersedia" label is the only exception.

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Git workflow and branching (MANDATORY)

This is a collaborative team repository with strict branching and merge-history
rules. Follow every rule below on **every** task, without exception.

### 1. Branching policy

- **NEVER commit or push directly to `main`.** Treat `main` as a protected
  branch that must always stay stable. Branch protection enforces this; do not
  try to bypass it.
- **One feature/fix = one branch.** Always create a new branch from the latest
  `main` before starting any task.
- **Branch naming** (clear, descriptive prefix):
  - `feat/<short-description>` — new feature, e.g. `feat/autentikasi-user`
  - `fix/<short-description>` — bug fix, e.g. `fix/tampilan-navbar`
  - `chore/<short-description>` — maintenance, configuration, refactoring,
    e.g. `chore/update-dependensi`
  - `docs/<topic>` — documentation only.

### 2. Standard development cycle

Before writing any code, make sure the local repository is in sync with `main`:

1. `git checkout main`
2. `git pull origin main`
3. `git checkout -b <prefix>/<task-name>`
4. Commit gradually with meaningful [Conventional Commits](https://www.conventionalcommits.org/)
   messages, e.g. `feat: tambah validasi form login`,
   `fix: perbaiki error saat submit`. Use `feat:`, `fix:`, `chore:`, `docs:`,
   `ci:`.
5. Push the feature branch: `git push -u origin <prefix>/<task-name>`
6. Open a **Pull Request** targeting `main`.

Never squash your commits into one "because the history is long" — the small
commits are the record of the work.

### 3. Merge strategy (keep the Git graph readable)

- **Preserve the branching graph.** The Git history must show feature branches
  forking off and merging back into `main`. A flat/linear history is a violation.
- **Squash merge and rebase merge are FORBIDDEN** when merging a PR into `main`.
- Always merge the Pull Request with **Create a merge commit** (`--no-ff`).
  The repository is configured so this is the only allowed method:
  `allow_merge_commit=true`, `allow_squash_merge=false`,
  `allow_rebase_merge=false`.
- Never use `git rebase`, `git merge --squash`, or fast-forward when integrating
  into `main`.
- If merging locally through the terminal — **only when the owner explicitly
  allows it** — always pass the `--no-ff` flag:

  ```bash
  git checkout main
  git pull origin main
  git merge --no-ff <branch-name>
  git push origin main
  ```

- Delete the feature branch (head branch) after the PR is merged into `main`.
  Do not leave stale local or remote branches behind; `main` should be the only
  long-lived branch.

### 4. Conflict prevention

- If `main` receives new commits while a feature is still in progress, update
  the feature branch by **merging `main` into it** — never by rebasing:

  ```bash
  git checkout <prefix>/<task-name>
  git merge main
  # resolve any conflicts locally, then:
  git push origin <prefix>/<task-name>
  ```

- Resolve conflicts locally and push again **before** merging the PR. Never
  resolve conflicts by editing `main` directly.
- Re-run `npm run check` after resolving conflicts.
- Keep PRs small (ideally under 400 lines) so conflicts stay rare and easy.

### Reference

`GIT-WORKFLOW.md` is the human-facing version of these rules. If they ever
disagree, this section wins and `GIT-WORKFLOW.md` must be updated in the same PR.

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx @expo/agent-cli run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

<!-- BEGIN EXPO AGENT CLI MANAGED BLOCK -->
<!-- Generated by `npx @expo/agent-cli agents:setup`. Everything inside the markers is overwritten on the next run. -->

## Expo project

- Project: seumula-project
- State: run `npx @expo/agent-cli status` for the SDK version, the native directories, whether Expo Go can run the project, and whether `expo-dev-client` is installed. This file does not state them, because an install, a pull or a branch switch changes them.

## Commands

For the operations listed below, use `@expo/agent-cli` in place of the equivalent commands elsewhere in this file or in loaded skills. Package installation still uses Expo’s SDK-compatible version resolution. Use `bunx` instead of `npx` when `bun.lock` is present.

Most commands take `--json` for a machine-readable report.

New to this CLI? Run `npx @expo/agent-cli help workflow`: the commands in order, the exit codes, and the `--json` contract.

- `npx @expo/agent-cli status` — where the project is right now, and what would happen next: which sources changed since the last build, whether an update can ship over the air, and whether EAS already has a build for this fingerprint
- `npx @expo/agent-cli status --json` — the same report as one object, with the raw project probe under `probe`
- `npx @expo/agent-cli status --assert js-only` — a gate on what a change costs: exit 20 when it costs more than the class named, 22 when nothing could be measured, 0 otherwise
- `npx @expo/agent-cli dev --<platform>` — get the app onto that platform's device: it prints the plan, then runs it. The platform flag (--ios, --android, --web) is required; add --plan to print the steps without running them
- `npx @expo/agent-cli start` — `expo start` and nothing else: a dev server no planning may touch
- `npx @expo/agent-cli install <pkg>` — install a package and report what it changes natively
- `npx @expo/agent-cli install --fix` — fix incompatible package versions using Expo's SDK-compatible version resolution
- `npx @expo/agent-cli lint` — run the project's Expo lint command
- `npx @expo/agent-cli doctor` — diagnose dependency and configuration issues with expo-doctor
- `npx @expo/agent-cli typecheck` — run the TypeScript compiler of this project as a gate: exit 20 with the diagnostics, exit 0 when there are none. A bundle that builds and an app that does not throw do not cover this.
- `npx @expo/agent-cli runtime:eval <js>` — evaluate JavaScript in the running app
- `npx @expo/agent-cli runtime:errors` — collect the runtime errors of the running app
- `npx @expo/agent-cli navigate <route>` — open a route as a deep link on a device
- `npx @expo/agent-cli runtime:tree` — what is on the screen of the running app, by testID
- `npx @expo/agent-cli runtime:tap <testID>` — tap an element; `--verify` reports what changed
- `npx @expo/agent-cli runtime:type <text> --testID <id>` — type into an input
- `npx @expo/agent-cli skills:list` — the agent skills the installed packages ship
- `npx @expo/agent-cli new <dir>` / `npx @expo/agent-cli deploy` — create a project headlessly / deploy web and native
- `npx @expo/agent-cli smoke --<platform>` — the whole gate in one command: the dev server bundles, the app is up, and nothing threw. The platform flag (--ios, --android) is required

## Expo docs

The full Expo docs for this project’s SDK can be local Markdown files.
- `npx @expo/agent-cli docs:sync` downloads them and prints two directories: all docs, and this SDK’s API reference. Grep those directories.
- `npx @expo/agent-cli docs:search <query>` returns ranked pages with file paths and line numbers.
Links in the docs point to `https://docs.expo.dev/<path>.md`. To read one locally, open `<path>.md` in the docs directory that `docs:sync` printed.
Prefer the local docs over web fetches of docs.expo.dev.

## Devices

Run `npx @expo/agent-cli dev` before `navigate`, `runtime:reload` or `runtime:stop`, or they refuse with `NO_BOUND_DEVICE` and name the command. Never boot, shut down or delete a simulator named `agent-cli …` yourself, and never kill an emulator instance started with `-read-only`; it may be bound to another worktree.

## Expo skills

For Expo or EAS work, start with the `expo-overview` skill when it is available in your agent’s skill list. It routes your goal to the relevant Expo or EAS skill. Then read any matching package skills listed below for guidance specific to the installed packages.

<!-- BEGIN EXPO PACKAGE SKILLS -->
## Package skills

No package skills are available.

Run `npx @expo/agent-cli skills:sync` after changing dependencies to refresh this index. Run `npx @expo/agent-cli skills:list` to see available package skills.
<!-- END EXPO PACKAGE SKILLS -->

Commands end with a `Suggested next:` section — suggested follow-up commands, not required steps. Run one only when it serves your current goal.

## Feedback

Send feedback to the Expo team with `npx @expo/agent-cli feedback` when an Expo tool slowed you down:
- a command failed, hung, or printed output you could not act on
- a skill or doc was wrong, unclear, or did not have what you needed
- you had to guess or use a workaround

Example: `npx @expo/agent-cli feedback -c agent-cli -s "npx @expo/agent-cli status" -m "Goal: <what you were doing>. Ran: <the full command with its arguments>. Got: <the error code and the error lines that matter>. Expected: <what should have happened>. Next: <what you did instead, or that you are blocked>."`

Write the message so that someone who was not in the session can act on it: the goal, the exact command, what happened, and what you expected. The command adds versions, the agent, and project details on its own.

Categories: skills, expo-cli, eas-cli, agent-cli, mcp, docs, evals, simulator, unknown. `npx @expo/agent-cli feedback --help` names the subject of each category. The message needs 40–5,000 characters. Do not put secrets or personal data in it.

A command can end with a `Feedback` line that offers this command. It is an offer, not a required step.

Ask the user before you send feedback. Show them the message, and say that it describes what happened in this task and includes telemetry data. Send it only after they agree. If they decline, do not ask again in this session.
<!-- END EXPO AGENT CLI MANAGED BLOCK -->
