# Architecture Decision Records — Todo App

Feature slug: `todo-app`
Created: 2026-04-16

---

# ADR-001: React + Vite + TypeScript as the Frontend Stack

## Status
Accepted

## Context
The todo app is a pure client-side SPA with no backend. We need a component model, a build tool, and a type system. The repo already targets GitHub Pages (static hosting), so the build output must be a flat `dist/` folder with no server runtime.

## Goals
- Fast local dev iteration (HMR under 100 ms for typical edits)
- Strong type safety across domain, UI, and test layers
- Minimal build configuration to maintain
- Output: static files deployable to any CDN or GitHub Pages

## Non-goals
- Server-side rendering (SSR) or streaming
- Backend API layer
- Multi-page routing (single view is sufficient for v1)

## Proposal
Use **React 18** with functional components and hooks as the component model. Use **Vite 5** as the bundler and dev server. Use **TypeScript 5** strict mode throughout. Entry point: `src/main.tsx`. Build output: `dist/`.

```
vite.config.ts
├── base: "/sample-ai-squad/"   # GitHub Pages sub-path
├── build.outDir: "dist"
└── test: { environment: "jsdom" }   # shared with Vitest
```

## Alternatives Considered

### Option A: Create React App (CRA)
**Description:** Webpack-based scaffolding by Meta (now deprecated).
**Pros:** Familiar, zero config.
**Cons:** Deprecated upstream; Webpack cold starts are 5–15× slower than Vite; no official migration path.

### Option B: Next.js (static export mode)
**Description:** React meta-framework with `output: "export"`.
**Pros:** SSR option available later; large ecosystem.
**Cons:** Unnecessary complexity for a single-view SPA; file-system routing adds friction; larger dependency surface.

### Option C: Svelte + SvelteKit
**Description:** Compile-time component framework.
**Pros:** Smallest bundle; no VDOM overhead.
**Cons:** Smaller hiring pool; deviates from project's React-first stance.

## Trade-offs and Risks
- Vite config changes (e.g., `base` path) must stay in sync with the GitHub Pages repo name. A rename breaks the deployment.
- React 18 concurrent features are opt-in; misuse of `useTransition` or `Suspense` in future iterations could introduce subtle rendering bugs.

## Impact

### Cost (FinOps)
Zero runtime cost. Static files served by GitHub Pages (free tier). CI minutes are the only cost — ~1–2 min per push on the free Actions tier.

### Operations (SRE)
No servers to operate. Failure mode is a bad deploy to GitHub Pages; rollback is a revert commit + re-run pipeline. No on-call requirement.

### Security
No server attack surface. XSS is the primary risk — see ADR-004 and threat-model.md. React's JSX escaping mitigates most injection vectors by default.

### Team
Any engineer familiar with React + TypeScript can contribute. No new skill acquisition needed.

## Decision
Accepted. React 18 + Vite 5 + TypeScript 5 strict. Decision recorded 2026-04-16.

## Next Steps
- [x] `vite.config.ts` configured with correct `base` path for GitHub Pages
- [x] `tsconfig.json` set to `strict: true`
- [ ] Confirm Vite `base` path matches GitHub Pages repo name on first deploy

---

# ADR-002: Vitest for Unit Testing

## Status
Accepted

## Context
Unit and integration tests need a runner that shares the Vite build pipeline so TypeScript, path aliases, and environment are identical between tests and production code. Tests run in jsdom to simulate the browser DOM without a real browser.

## Goals
- Tests run in the same TypeScript compilation context as source
- Fast watch mode (< 500 ms re-run on file save)
- Coverage reports usable in CI (lcov + text-summary)
- Co-located test files: `*.test.ts(x)` next to source

## Non-goals
- Browser-based test execution (that is Playwright's job — ADR-003)
- Visual regression testing

## Proposal
Use **Vitest** with `@testing-library/react` and `@testing-library/user-event`. Configure inside `vite.config.ts`:

```ts
test: {
  environment: "jsdom",
  globals: true,
  setupFiles: ["./src/test/setup.ts"],
  coverage: {
    provider: "v8",
    thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
  },
}
```

## Alternatives Considered

### Option A: Jest
**Description:** Industry-standard test runner with Babel/ts-jest transforms.
**Pros:** Mature, ubiquitous documentation.
**Cons:** Requires a separate Babel/ts-jest config; ESM support is fragile; cold start is 2–4× slower than Vitest for this project size.

### Option B: Mocha + Chai
**Description:** Low-level test framework requiring manual setup.
**Pros:** Maximum flexibility.
**Cons:** No built-in TypeScript or jsdom integration; significantly more boilerplate.

## Trade-offs and Risks
- Vitest's jsdom environment is not a real browser; bugs that only appear in real Chrome/Firefox/Safari are caught by Playwright (ADR-003), not Vitest.
- Coverage thresholds at 80% could be gamed by trivial tests. Code review must enforce meaningful assertions.

## Impact

### Cost (FinOps)
No cost. Runs locally and in GitHub Actions free tier.

### Operations (SRE)
Failing unit tests block the CI pipeline (ADR-005). No additional ops burden.

### Security
No impact. Test utilities run in CI sandbox.

### Team
Vitest API is nearly identical to Jest. Engineers familiar with Jest need zero ramp-up.

## Decision
Accepted. Vitest with jsdom, `@testing-library/react`, coverage threshold 80%. Decision recorded 2026-04-16.

## Next Steps
- [x] `vitest` and `@testing-library/react` added to devDependencies
- [x] `src/test/setup.ts` created with `@testing-library/jest-dom` matchers

---

# ADR-003: Playwright for End-to-End Testing

## Status
Accepted

## Context
Unit tests cover domain logic and component rendering in jsdom. We also need tests that verify the full user journey in a real browser: add → complete → delete → refresh (persistence). These must run in CI without a headed browser.

## Goals
- Test full user flows against the built app in a real browser engine
- Run headless in GitHub Actions with no extra infrastructure
- Cover all 6 acceptance-criteria stories at the E2E layer
- Fail fast on regressions in localStorage read/write paths

## Non-goals
- Cross-browser matrix beyond Chromium in CI (Chromium is sufficient for a static SPA)
- Visual regression snapshots (out of scope for v1)
- Mobile device emulation (out of scope for v1)

## Proposal
Use **Playwright** with the `@playwright/test` runner. Tests live in `tests/e2e/`. The CI step starts `vite preview` on the built `dist/` before running tests:

```yaml
- run: npm run build
- run: npx playwright test --reporter=list
  env:
    CI: true
```

`playwright.config.ts`:
```ts
{
  webServer: { command: "npm run preview", port: 4173, reuseExistingServer: !process.env.CI },
  testDir: "./tests/e2e",
  use: { baseURL: "http://localhost:4173" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
}
```

## Alternatives Considered

### Option A: Cypress
**Description:** Component and E2E test runner with a GUI-first philosophy.
**Pros:** Good developer experience; real-time test runner UI.
**Cons:** Slower CI execution; limited multi-tab/multi-origin support; component test mode overlaps with Vitest causing confusion.

### Option B: Selenium / WebDriver
**Description:** W3C WebDriver protocol-based automation.
**Pros:** Broadest browser support.
**Cons:** Significantly more verbose; slow; no built-in test runner; maintenance overhead.

## Trade-offs and Risks
- Playwright tests run against the production build (`dist/`), not the dev server. A mismatch between dev and build behavior would appear only at E2E, not unit tests.
- `localStorage` is cleared between test files by default; tests that expect prior state must seed it explicitly via `page.evaluate`.

## Impact

### Cost (FinOps)
No cost beyond CI minutes. Playwright Chromium downloads ~120 MB; cached in GitHub Actions.

### Operations (SRE)
Flaky E2E tests are the main operational risk. Network timeouts in CI can cause false failures. Mitigated by `retries: 1` in CI config.

### Security
No impact. Tests run in an isolated CI runner.

### Team
Playwright's auto-wait API is more reliable than explicit sleeps. Engineers may need a 30-minute orientation if unfamiliar.

## Decision
Accepted. Playwright with Chromium, `webServer` pointed at `vite preview`. Decision recorded 2026-04-16.

## Next Steps
- [x] `@playwright/test` added to devDependencies
- [x] `playwright.config.ts` configured with `webServer` and Chromium project
- [ ] Add `npx playwright install --with-deps chromium` to CI cache step

---

# ADR-004: localStorage as the Persistence Layer

## Status
Accepted

## Context
The app has no backend (NFR-1). Todos must survive page refresh (AC-0005). The only client-side persistence options without a server are `localStorage`, `sessionStorage`, `IndexedDB`, and cookies.

## Goals
- Todos persist across browser sessions (not just the current tab)
- Read/write API is synchronous and simple
- No external service dependency
- State key is stable: `"todos"`

## Non-goals
- Multi-device or multi-user sync
- Offline-first with background sync
- Encryption at rest (see threat-model.md)

## Proposal
Serialize the todo list as JSON and store under the key `"todos"` in `localStorage`. A custom React hook `useTodos` owns all read/write operations:

```ts
// domain/useTodos.ts
const STORAGE_KEY = "todos";

export function loadTodos(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Todo[]) : [];
  } catch {
    return [];
  }
}

export function saveTodos(todos: Todo[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}
```

Schema:
```ts
interface Todo {
  id: string;       // crypto.randomUUID()
  title: string;    // non-empty string
  completed: boolean;
  createdAt: string; // ISO 8601
}
```

## Alternatives Considered

### Option A: sessionStorage
**Description:** Same API as localStorage but cleared when the tab closes.
**Pros:** Slightly more private.
**Cons:** Does not satisfy AC-0005 (persistence across sessions). Rejected.

### Option B: IndexedDB (via idb library)
**Description:** Async key-value / object store with larger quota.
**Pros:** Handles larger datasets; async API works well with React.
**Cons:** Significantly more complex API for a simple list; async reads complicate synchronous init; overkill for < 1 000 items.

### Option C: Supabase / backend DB
**Description:** Server-side persistence with auth.
**Pros:** Multi-device sync; no storage limit.
**Cons:** Violates NFR-1 (no backend); introduces auth complexity; cost.

## Trade-offs and Risks
- `localStorage` quota is ~5 MB per origin. A todo list will never approach this.
- `JSON.parse` errors on corrupted data are caught and return an empty list (data loss). Acceptable for a demo app; not acceptable for production — noted in threat-model.md.
- Data is unencrypted and readable by any JavaScript on the same origin (XSS risk — threat-model.md entry TM-003).

## Impact

### Cost (FinOps)
Zero. Browser-native API with no service cost.

### Operations (SRE)
No server to operate. Failure mode is browser storage being cleared (user action or browser policy). No alerting needed.

### Security
Stored data is accessible to any script on the same origin. XSS is the primary threat vector. Mitigated by React's JSX escaping and Content Security Policy headers (see threat-model.md).

### Team
No new skills required. `localStorage` is universally understood.

## Decision
Accepted. `localStorage` key `"todos"`, JSON-serialized `Todo[]`, managed through `useTodos` hook. Decision recorded 2026-04-16.

## Next Steps
- [x] `Todo` interface defined in `src/domain/todo.ts`
- [x] `loadTodos` / `saveTodos` utilities in `src/domain/storage.ts`
- [ ] Add schema migration path if `Todo` shape changes in a future version

---

# ADR-005: GitHub Actions + GitHub Pages for CI/CD

## Status
Accepted

## Context
Every merge to `main` should publish the latest built app to a public URL (Story 0006, AC-0006). The repository is on GitHub. We need a CI pipeline that builds, tests, and deploys without external infrastructure.

## Goals
- Build and test on every pull request
- Deploy to GitHub Pages on every merge to `main`
- Broken builds must block deployment (AC-0006-2)
- Zero-cost for a public open-source repo

## Non-goals
- Preview deployments per PR (out of scope for v1)
- Blue/green or canary deployments
- Multi-environment promotion (staging → prod)

## Proposal
Two workflow files:

**`.github/workflows/ci.yml`** — runs on every push and PR:
```yaml
on: [push, pull_request]
jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm run type-check
      - run: npm run test:unit -- --coverage
      - run: npm run build
      - run: npx playwright install --with-deps chromium
      - run: npm run test:e2e
```

**`.github/workflows/deploy.yml`** — runs only on push to `main`, after CI passes:
```yaml
on:
  push:
    branches: [main]
jobs:
  deploy:
    needs: [ci]   # or triggered separately with environment protection
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci && npm run build
      - uses: actions/upload-pages-artifact@v3
        with: { path: dist }
      - uses: actions/deploy-pages@v4
```

## Alternatives Considered

### Option A: Vercel
**Description:** Git-connected deployment platform with preview URLs per PR.
**Pros:** Preview deployments; zero config; excellent DX.
**Cons:** Requires external account; free tier limits; cross-org secret sharing; overkill for a demo.

### Option B: Netlify
**Description:** Similar to Vercel; form handling and edge functions available.
**Pros:** Free tier; preview deploys.
**Cons:** Same external dependency concern as Vercel.

### Option C: Manual deploy script
**Description:** Developer runs `npm run deploy` locally.
**Pros:** Simple.
**Cons:** No automation; human error risk; violates Story 0006.

## Trade-offs and Risks
- GitHub Pages serves from the `gh-pages` branch or Actions artifact. The `base` path in `vite.config.ts` must match the repo name (`/sample-ai-squad/`). A repo rename breaks the deployment URL.
- GitHub Actions free tier: 2 000 minutes/month for public repos (unlimited for public). No cost concern.
- Playwright Chromium install takes ~30 s; cached after first run.

## Impact

### Cost (FinOps)
Zero for a public repository. Private repo would consume ~1–2 Actions minutes per push.

### Operations (SRE)
Deployment failure sends a GitHub notification. Rollback: revert the offending commit and push to `main`. RTO < 5 min.

### Security
`GITHUB_TOKEN` is scoped to `pages: write` only. No third-party secrets required. The deployed app is static HTML/JS — no server credentials exposed.

### Team
All engineers already have GitHub accounts. No additional tooling or access management needed.

## Decision
Accepted. GitHub Actions CI + GitHub Pages deployment. `ci.yml` blocks `deploy.yml` via `needs`. Decision recorded 2026-04-16.

## Next Steps
- [x] `.github/workflows/ci.yml` created
- [x] `.github/workflows/deploy.yml` created
- [ ] Enable GitHub Pages in repo settings (source: GitHub Actions)
- [ ] Verify `vite.config.ts` `base` matches repo path on first deploy
