# sample-ai-squad

A Todo SPA built entirely by an orchestrated multi-agent AI pipeline. This repo is also the **harness itself** — it defines the 27-agent squad, the 8-phase pipeline, the skill library, and the CI/CD infrastructure that produced the application.

Live: [kinncj.github.io/sample-ai-squad](https://kinncj.github.io/sample-ai-squad)

---

## What it is

Two things at once:

1. **A working Todo app** — React + TypeScript + Vite, persisted in localStorage, deployed to GitHub Pages via GitHub Actions.
2. **A demonstration of AI-orchestrated development** — every line of production code, every test, every ADR, and every GitHub issue was written by specialist agents directed by an orchestrator that never touches code itself.

---

## The pipeline

Eight phases, each producing artifacts in `docs/specs/{feature-slug}/`:

| Phase | Name | Owner | Output |
|-------|------|-------|--------|
| 0 | SPEC | spec-kit | `PROBLEM.md`, `SPEC.md` |
| 1 | DISCOVER | product-owner | user stories, acceptance criteria |
| 2 | ARCHITECT | architect | ADRs, architecture doc, threat model |
| 3 | PLAN | architect | technical plan, test plan |
| 4 | INFRA | docker / terraform / k8s | containers, migrations |
| 5 | IMPLEMENT | react-vite / typescript / … | application code |
| 6 | VALIDATE | qa | RED tests → GREEN, coverage ≥ 80% |
| 7 | DOCUMENT | docs | feature summary, runbooks |
| 8 | FINAL GATE | orchestrator | `make test-all` must pass |

The orchestrator enforces three rules: it never writes code, failing tests block the next phase, and three consecutive agent failures escalate to a human.

---

## The squad

27 specialist agents, each with a scoped role and a Makefile contract:

| Group | Agents |
|-------|--------|
| Pipeline control | orchestrator, product-owner, architect, qa, docs |
| Frontend | react-vite, nextjs |
| Backend | typescript, javascript, java, dotnet, springboot |
| Infrastructure | docker, kubernetes, terraform |
| Data stores | postgresql, redis, supabase |
| Platforms | vercel, stripe |
| Data / ML | data-science, data-engineer, tensorflow, pytorch, pandas-numpy, scikit, jupyter |
| Review | a11y-auditor, design-system-author |

Agents communicate through task outputs and shared artifacts — not direct calls between agents.

---

## The app

A minimal but fully-tested Todo SPA:

- Add a todo (validates non-empty title)
- Complete / uncomplete a todo (checkbox toggle)
- Delete a todo
- Persist all state in `localStorage` across page reloads
- Empty-state message when the list is clear

### Architecture

```
app/src/
├── types/todo.ts        ← domain model (no framework imports)
├── domain/storage.ts    ← loadTodos / saveTodos (pure functions)
├── hooks/useTodos.ts    ← state: add / toggle / delete + persistence
└── components/          ← AddTodo, TodoList, TodoItem (UI only)
```

Three dependency layers. Domain has zero React imports. Hooks depend on domain only. Components depend on hooks only.

---

## Tech stack

| Concern | Tool |
|---------|------|
| UI framework | React 19 |
| Build | Vite 8 |
| Language | TypeScript 6 |
| Unit tests | Vitest 4 |
| E2E tests | Playwright 1.59 |
| BDD tests | Behave (Python) |
| Linting | ESLint 9 + TS rules |
| CI | GitHub Actions |
| Deployment | GitHub Pages |

---

## Test coverage

| Suite | Count | Status |
|-------|-------|--------|
| Vitest unit | 30 tests, 95.74% statement coverage | passing |
| Playwright e2e | 16 tests (5 suites) | passing |
| Behave BDD | 12 scenarios, 48 steps | passing |

---

## Getting started

```bash
cd app
npm install
npm run dev          # dev server at http://localhost:5173
```

### Run tests

```bash
make test            # unit tests
make test-e2e        # Playwright e2e (runs vite preview internally)
make test-cucumber   # Behave BDD (requires Python + pip install)
make test-all        # all suites — must pass before any merge
```

### Build

```bash
make build           # produces app/dist/
```

---

## Repository layout

```
/app        React + Vite application (src, tests/unit, tests/e2e)
/tests      BDD test root (Behave + Playwright Python)
/docs       Specs, ADRs, stories, architecture, runbooks
/infra      Infrastructure configs (Terraform, K8s — scaffolded)
/.claude    Agent definitions, skills, hooks, settings
/.github    CI workflow (ci.yml) and deployment workflow (deploy.yml)
Makefile    Unified build / test / lint contract for all agents
```

---

## Skills

34 skill packs available to agents under `.claude/skills/`:

- **Architecture:** `rfc-adr`, `threat-modeling`, `spec-kit`, `rubber-duck`
- **Testing:** `tdd-workflow`, `playwright-cli`, `cucumber-automation`, `gherkin-authoring`
- **Infrastructure:** `docker-patterns`, `kubernetes-patterns`, `terraform-patterns`, `postgresql-patterns`, `redis-patterns`, `supabase-patterns`, `vercel-patterns`, `stripe-patterns`
- **Frontend:** `design-tokens`, `visual-identity`, `component-scaffold`, `mockup`, `a11y-audit`
- **Workflow:** `story-issue-sync`, `gh-projects`, `gh-issues`, `github-cli`, `mermaid-diagrams`
- **Ops:** `sre-review`, `finops-review`, `superpower-runner`, `jupyter-patterns`

---

## Running the agent pipeline

Requires Claude Code CLI with the project loaded.

```
/feature {description}      full 8-phase pipeline
/tdd {requirement}          single RED → GREEN → REFACTOR cycle
/bugfix {description}       reproduce → fix → validate → CHANGELOG
/validate                   run full test suite
```

The orchestrator picks up from `CLAUDE.md`, reads the relevant skills, and delegates to specialist agents. No human input required between phases unless a 3-strike escalation fires.

---

## Stories

Six user stories drive the application. Each has a Gherkin spec, unit tests, E2E tests, and a BDD scenario:

- **0001** — View Todo List
- **0002** — Add Todo Item
- **0003** — Complete Todo Item
- **0004** — Delete Todo Item
- **0005** — Persist Todos Across Sessions
- **0006** — GitHub Pages Deployment

Full specs in `docs/stories/` and `docs/specs/todo-app/`.

---

## CI/CD

Every push runs:

```
type-check → lint → unit tests + coverage → build → e2e tests
```

Every merge to `main` additionally deploys to GitHub Pages automatically.
