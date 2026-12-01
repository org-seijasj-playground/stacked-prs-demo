# Launchpad: stacked PRs demo

I use this tiny task board to show how one feature becomes three focused,
dependent pull requests instead of one large review.

```text
main <- demo/task-model <- demo/tasks-api <- demo/tasks-ui
```

`main` is intentionally a working **static preview**. The demo branches add an
in-memory task model, an HTTP API, and an interactive interface, in that order.
The prepared stack is left open and unmerged for review. It is native
[stack #4](https://github.com/org-seijasj-playground/stacked-prs-demo/stack/4): [#1](https://github.com/org-seijasj-playground/stacked-prs-demo/pull/1) model, [#2](https://github.com/org-seijasj-playground/stacked-prs-demo/pull/2) API, and
[#3](https://github.com/org-seijasj-playground/stacked-prs-demo/pull/3) UI.

## Run locally

I use Node.js 24. There are no package dependencies and no install step.

```sh
git clone https://github.com/org-seijasj-playground/stacked-prs-demo.git
cd stacked-prs-demo
npm test
npm start
```

I open <http://127.0.0.1:3000>. `GET /health` returns `{"status":"ok"}`.
I can choose a different port with `PORT=3001 npm start` on macOS/Linux.
I stop the server with Ctrl+C. Each process starts fresh; this sample has no
database, accounts, or production persistence.

## Present the demo

My [15-20 minute walkthrough](docs/WALKTHROUGH.md) covers GitHub's native stack
navigation and reviews, adopting the existing stack with `gh stack`, a lower-layer
review fix and cascading rebase, and the same workflow in VS Code. It also has a
repeat-run recipe with unique branch names and an explicitly optional merge demo.

## Small by design

| Location | Responsibility |
| --- | --- |
| `src/index.js` | Local server startup and port configuration |
| `src/server.js` | HTTP server factory, static assets, health endpoint |
| `public/` | Accessible static task board and styling |
| `test/server.test.js` | HTTP behavior using Node's built-in test runner |
| `.github/workflows/ci.yml` | Node 24 tests on pushes and pull requests to any branch |

The later layers keep the model independent of HTTP, the API independent of the
page, and the page dependent on the API. This is a teaching sample, not a
production service. Licensed under [MIT](LICENSE).
