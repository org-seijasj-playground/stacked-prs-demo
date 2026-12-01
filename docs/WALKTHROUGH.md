# My Launchpad stacked PRs walkthrough

I allow **18 minutes**, plus setup before the audience joins. I leave the prepared
stack open and unmerged. The merge section is an optional, explicitly authorized
presenter action, not part of setup.

## What I am showing

```text
main <- demo/task-model <- demo/tasks-api <- demo/tasks-ui
        pure model         HTTP boundary      browser interaction
```

I explain the arrows as "is the base of." The bottom PR targets `main`; the API
PR targets the model branch; the UI PR targets the API branch. Each PR contains
only its own layer's diff, while checking out the top gives me the whole feature.
A branch chain alone is not proof of a native GitHub stack: I also check that the
PRs have native stack navigation.

## The prepared stack

GitHub links these PRs as native [stack #4](https://github.com/org-seijasj-playground/stacked-prs-demo/stack/4). I created them with
`gh stack init` and `gh stack submit`. They stay open and unmerged.

| Layer | PR and branch | Files in its diff | What I ask reviewers to focus on |
| --- | --- | --- | --- |
| Model | [#1](https://github.com/org-seijasj-playground/stacked-prs-demo/pull/1) `demo/task-model` → `main` | `src/tasks.js`, `test/tasks.test.js` | Seeded tasks, stable IDs, completion behavior, pure model tests |
| API | [#2](https://github.com/org-seijasj-playground/stacked-prs-demo/pull/2) `demo/tasks-api` → `demo/task-model` | `src/server.js`, `test/api.test.js` | `GET /api/tasks`, `GET`/`PATCH /api/tasks/:id`, validation and HTTP tests |
| UI | [#3](https://github.com/org-seijasj-playground/stacked-prs-demo/pull/3) `demo/tasks-ui` → `demo/tasks-api` | `public/app.js`, `public/board.js`, `public/index.html`, `public/styles.css`, `src/server.js`, `test/board.test.js`, `test/server.test.js` | Completion controls, progress, filtering, loading and error feedback |

Each layer also adds one or two rows to the README's structure table. The
contracts are:

- **Model:** `createTaskStore(seed)` returns `list()`, `get(id)`,
  `setDone(id, done)`, `complete(id)`, and `progress()`. Tasks have the shape
  `{ id, title, done }`.
- **API:** `createApp({ store })`. `GET /api/tasks` returns `{ tasks, progress }`.
  `PATCH /api/tasks/:id` takes `{"done": true|false}` and returns 200, 400, 404,
  or 415.
- **UI:** `public/app.js` calls the API. `public/board.js` holds the pure filter and
  progress helpers. The progress line is an `aria-live` region.

`main` runs without any of these additions. It serves a static preview and a
health endpoint. The completed demo is in-memory: restarting resets task changes.

## Before the session: my preflight

I use Node.js 24, Git **2.36+**, and a current GitHub CLI **2.90.0+**. The official
quickstart and CLI reference currently give different minimum versions, so I
choose the higher minimum for each tool. I verify installed command help rather
than assuming an older extension has every flag shown here. [1][3]

```sh
node --version
git --version
gh --version
gh auth login
gh auth status
gh extension install github/gh-stack
# If I already have the extension, I upgrade it instead:
# gh extension upgrade stack
gh stack checkout --help
gh stack rebase --help
gh stack merge --help
```

I confirm that:

- My account can push branches to this repository; a public repository does not
  grant write access. Every stack branch must be in the **same repository**;
  cross-fork stacks are not supported. [2][4]
- The actual repository exposes native stacks. I check with the intended account
  and deployment before the demo; I do not assume GitHub.com behavior applies to
  a particular GitHub Enterprise Server release. An unavailable feature or CLI
  exit code 9 is a reason to stop, not to simulate native metadata with PR text.
- I have permission to demonstrate reviews and, only if planned, merges. Required
  reviews, rulesets, checks, linear history, and merge-queue policy still apply.
  Passing this sample's CI is **not** merge permission. I use a second authorized
  reviewer if an approval is needed; I cannot approve my own PR. [4][7]
- The prepared `demo/*` PRs exist, are natively linked, and remain unmerged. If
  preparation is still underway, I wait; I do not initialize a second stack over
  those branch names.
- I have VS Code and the **GitHub Pull Requests and Issues** extension
  (`GitHub.vscode-pull-request-github`) installed and signed in. I open a real local
  clone, not a read-only/virtual repository, for terminals and tests. [9]

I clone once for this presentation, from a parent directory where that destination
does not already exist:

```sh
gh repo clone org-seijasj-playground/stacked-prs-demo
cd stacked-prs-demo
git config remote.pushDefault origin
npm test
gh pr list --state open --json number,title,headRefName,baseRefName,url
```

I confirm in that output that the top PR is still [#3](https://github.com/org-seijasj-playground/stacked-prs-demo/pull/3) with head
`demo/tasks-ui`. If the PRs have changed, I use the actual top PR URL from the
output instead of guessing. Then I adopt the existing stack:

```sh
gh stack checkout https://github.com/org-seijasj-playground/stacked-prs-demo/pull/3
gh stack view --json
gh stack top
npm test
```

`checkout` fetches the remote stack and sets up local tracking. This is different
from `gh stack init`, which I reserve for creating a new stack. The JSON view is
also safe for a transcript or script; bare `view` can open a terminal UI. [3]
I confirm `trunk` is `main` and the branches are ordered model, API, UI.

## 0:00-2:00: establish the problem

I say: "I want to ship task completion, but I do not want reviewers to untangle
the data rules, HTTP handling, and browser behavior in one large diff."

I briefly show the dependency chain above. I show the static baseline on `main`
in GitHub, then run the top branch locally:

```sh
npm start
```

I open <http://127.0.0.1:3000>, complete a task, and use the filter and progress
display. I explain that each of those capabilities has a specific owning PR.
I stop the server with Ctrl+C before changing branches: the server loads assets
at startup, so a running process is not a reliable view of a different branch.

## 2:00-6:00: review on GitHub

I open the top PR, [#3](https://github.com/org-seijasj-playground/stacked-prs-demo/pull/3), in GitHub:

1. I use its native stack navigation to move down to the model PR and back up.
   The documented stack icon (it reads 3/3 on the top PR) and the stack map
   show layer order and status. I use
   the controls actually present, rather than promising a particular layout. [2]
2. I open **Files changed** for each PR. I point out that the UI PR is compared
   with the API branch, not directly with `main`: the model is context, not
   duplicated review work. [5]
3. On [#1](https://github.com/org-seijasj-playground/stacked-prs-demo/pull/1) I leave a model-layer comment: "Please document that task IDs stay stable
   when completion changes." I explain that review feedback belongs to the layer
   that owns the concern, even when I am currently developing the UI.
4. I show checks and review status per layer. The trunk's protections apply to
   every layer in a native stack, even though upper PRs target feature branches.
   I do not claim that chaining ordinary PR bases alone enables those rules. [4]

## 6:00-11:00: navigate and address the review with the CLI

I demonstrate direction explicitly: up is away from `main`, down is toward it.
I keep the worktree clean before each navigation command.

```sh
gh stack top
gh stack down
gh stack up
gh stack bottom
gh stack view --json
```

For a write-enabled rehearsal, I make this exact model documentation change.
I do this **once** on the prepared stack. For repeated presentations I use the
separate repeat-run route below so I do not keep editing the shared showcase.
If `docs/TASK-MODEL.md` already exists, I show the previous fix instead of
overwriting it.

```sh
test ! -e docs/TASK-MODEL.md
printf '%s\n' \
  '# Task model contract' \
  '' \
  'Task IDs stay stable when completion changes.' \
  'Completion is represented by the done boolean field.' \
  > docs/TASK-MODEL.md
git add docs/TASK-MODEL.md
git commit -m "Document stable task IDs after model review"
npm test
gh stack rebase --upstack --remote origin
gh stack push --remote origin
gh stack top
npm test
gh stack sync --remote origin
gh stack view --json
```

I run commands individually and stop if any fails. In particular, if the `test`
guard fails I do **not** run the following `printf`. The upstack rebase replays
the dependent layers onto my model fix, and push updates the rebased branch heads
with lease protection. `sync` fetches, reconciles, rebases as needed, pushes, and
refreshes PR/stack state; it is **not** a read-only status command. [3][6]

I return to GitHub and show that the model PR gained the note, the upper branches
contain the fix, and the API/UI PRs still show their layer-only diffs.

If a rebase pauses, I resolve the files it names, stage just those files, and run
`gh stack rebase --continue`. To abandon that rebase I use
`gh stack rebase --abort`. A sync conflict restores the pre-sync stack; I run
`gh stack rebase --remote origin` to resolve it explicitly, then push. I never
use an unconditional force push as a repair. If sync reports divergent stack
composition, I stop and reconcile deliberately instead of accepting a destructive
choice on stage. [3][6][8]

## 11:00-15:00: do the same work in VS Code

I open the clone in VS Code (`code .` if I installed its shell command) and use
**Terminal > New Terminal**. I run:

```sh
gh stack view --json
gh stack bottom
npm test
gh stack top
npm test
```

I show the active branch indicator and open the model, API, and UI code while
navigating. For a live edit I use the exact model-review change above in the
integrated terminal, then the same upstack rebase and push commands.

In the **GitHub Pull Requests and Issues** extension I open the model PR, #1, read its
description, inspect its changed files, and add or submit a review comment. If I
need its local **Review Mode**, I preserve edits first, select **Checkout**, and
inspect **Changes in Pull Request**. I exit Review Mode before resuming CLI stack
navigation so an extension checkout does not surprise me. [9]

I say: "This is a CLI-backed stack workflow inside VS Code, plus the extension's
per-PR review experience." The current official VS Code GitHub guide documents
PR review, checkout, diffs, and comments; it does **not** document a native stack
map or cascading stack operations in that extension. I have not verified such a
UI and do not claim it exists. I use `gh stack` for stack-aware navigation,
rebasing, syncing, and optional merging, and GitHub.com for the native stack map.
I do not use VS Code's ordinary Sync Changes button as a substitute for stack sync.

## 15:00-18:00: explain landing safely, then stop

I leave the showcase stack **unmerged**. I show the merge requirements without
clicking a merge control. I explain:

- Selecting the top PR for a native stack merge includes every unmerged PR below
  it, landing bottom-up onto `main`. I cannot land a middle layer while skipping
  its dependencies. [7]
- A partial merge is a contiguous prefix: selecting only the bottom lands the
  model; selecting the middle lands model plus API. Afterward the next unmerged
  PR is automatically rebased to target the trunk directly. I use
  `gh stack sync --remote origin` to refresh my local state. [6][7]
- The selected PRs must satisfy the trunk's rules and the stack must be linear.
  If GitHub shows **Rebase stack**, that is the native cascading rebase action;
  it rewrites branch heads and re-runs checks. For signed-commit policies I verify
  current product behavior and prefer locally configured signing: the official
  reference and managing guide currently disagree about server-rebase signing.
  I do not promise that unchanged diffs or passing CI waive any policy. [4][6]

**Optional, only when I explicitly decide to land a disposable repeat-run
stack:** I first inspect `gh stack view --json`, confirm the intended PR URL and
included lower layers, obtain required reviews, and check repository rules. I
then use the native stack merge operation on GitHub, or this CLI operation:

```sh
# I replace TARGET_PR_NUMBER with the verified PR number.
# Bottom PR: model only. Middle PR: model + API. Top PR: all three.
gh stack merge TARGET_PR_NUMBER
gh stack sync --remote origin
```

The CLI is interactive here so I can inspect the selected group and method before
confirming; I do not add `--yes` to a presentation script. A merge queue may queue
the group instead of merging immediately, and queued PRs may land as the queue
processes them. If a merge reports an error, I inspect which PRs actually landed
before retrying. I never use `gh pr merge` or an ordinary single-PR merge path to
bypass the intended stack operation. [3][7][8]

I close with: "The feature is one dependency chain, but the review work stays
small. A change to the foundation propagates without moving its review into the
UI PR."

## Separate repeat-run route: a fresh stack with real committed changes

I use this **instead of mutating the prepared showcase** for a second session.
The source fixtures are the actual committed changes on the three prepared
`demo/*` branches. This recipe extracts each layer's diff before creating new
branches; it does not create empty commits or ask me to invent code live.
I run it only after those source branches are available, linear, and unmerged.
It creates additional PRs; it does not merge or delete the original stack.

I start from a **fresh clone in a new directory**, not a clone already tracking
the prepared stack. I choose a new `RUN` value for every run. The commands below
use a macOS/Linux POSIX-compatible shell, Node.js 24, and the installed extension.
I run them in order and stop on any error or failed patch application.

```sh
RUN="$(date -u +%Y%m%dT%H%M%SZ)-$$"
gh repo clone org-seijasj-playground/stacked-prs-demo "launchpad-repeat-$RUN"
cd "launchpad-repeat-$RUN"
git config remote.pushDefault origin
git fetch origin
git switch main
git pull --ff-only
git merge-base --is-ancestor origin/demo/task-model origin/demo/tasks-api
git merge-base --is-ancestor origin/demo/tasks-api origin/demo/tasks-ui

FIXTURES="$(mktemp -d)"
git diff --binary origin/main...origin/demo/task-model > "$FIXTURES/model.patch"
git diff --binary origin/demo/task-model...origin/demo/tasks-api > "$FIXTURES/api.patch"
git diff --binary origin/demo/tasks-api...origin/demo/tasks-ui > "$FIXTURES/ui.patch"
test -s "$FIXTURES/model.patch"
test -s "$FIXTURES/api.patch"
test -s "$FIXTURES/ui.patch"

gh stack init --base main "replay/$RUN/task-model"
git apply --index "$FIXTURES/model.patch"
git commit -m "Add the Launchpad task model"
npm test

gh stack add "replay/$RUN/tasks-api"
git apply --index "$FIXTURES/api.patch"
git commit -m "Expose the Launchpad task API"
npm test

gh stack add "replay/$RUN/tasks-ui"
git apply --index "$FIXTURES/ui.patch"
git commit -m "Add interactive Launchpad completion"
npm test

gh stack submit --auto --remote origin
gh stack view --json
rm "$FIXTURES/model.patch" "$FIXTURES/api.patch" "$FIXTURES/ui.patch"
rmdir "$FIXTURES"
```

`submit --auto` pushes the branches, creates **draft** PRs, and links them into a
native stack. For a planned ready-for-review run I use
`gh stack submit --auto --open --remote origin` instead. I confirm titles, bases,
and native stack metadata in the output and on GitHub. I can now use this stack
for the timed review/edit exercise, including the exact model note. [2][3]

If the showcase already contains that note, its model patch also contains it;
I demonstrate another precise model-layer documentation edit instead:

```sh
gh stack bottom
printf '\n%s\n' 'The HTTP and browser layers depend on this model contract.' >> docs/TASK-MODEL.md
git add docs/TASK-MODEL.md
git commit -m "Clarify the task model dependency boundary"
npm test
gh stack rebase --upstack --remote origin
gh stack push --remote origin
gh stack top
gh stack sync --remote origin
```

If `main` or the fixtures have evolved incompatibly, `git apply` must fail rather
than silently dropping changes. I stop and update the rehearsal before presenting.
I never reset the public repository or force-push `main` to make a repeat work.
Cleanup of repeat-run PRs and branches is a separate, deliberate presenter action.

## Official sources

I checked these public sources on **2026-12-01**. Features, availability, and
labels can change; I recheck installed `--help` and the actual repository before
presenting.

1. [Quickstart for stacked pull requests](https://docs.github.com/en/pull-requests/get-started/stacked-prs-quickstart)
2. [Creating stacked pull requests](https://docs.github.com/en/pull-requests/how-tos/create-pull-requests/creating-stacked-pull-requests)
3. [Stacked pull requests CLI commands](https://docs.github.com/en/pull-requests/reference/stacked-prs-cli-commands)
4. [Stacked pull requests: rules and requirements](https://docs.github.com/en/pull-requests/reference/stacked-pull-requests)
5. [Reviewing stacked pull requests](https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/reviewing-stacked-pull-requests)
6. [Managing stacked pull requests](https://docs.github.com/en/pull-requests/how-tos/create-pull-requests/managing-stacked-pull-requests)
7. [Merging stacked pull requests](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/merging-stacked-pull-requests)
8. [Troubleshooting stacked pull requests](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-stacked-pull-requests)
9. [VS Code: Work with GitHub](https://code.visualstudio.com/docs/sourcecontrol/github)
10. [Official github/gh-stack extension](https://github.com/github/gh-stack)
