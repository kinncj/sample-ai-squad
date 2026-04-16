# Todo App — Feature Documentation

Feature slug: `todo-app`
Completed: 2026-04-16

---

## Overview

A single-page Todo application built with React + Vite + TypeScript. Todos are persisted to `localStorage` and the app is deployed to GitHub Pages via GitHub Actions.

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + TypeScript |
| Build | Vite 8 with `base: '/sample-ai-squad/'` |
| Unit tests | Vitest 4 + jsdom + Testing Library |
| E2E tests | Playwright (Chromium) |
| Storage | Browser `localStorage` |
| CI | GitHub Actions (ci.yml) |
| Deploy | GitHub Pages (deploy.yml) |

---

## User Stories Delivered

| Story | Description | Status |
|---|---|---|
| 0001 | View Todo List | Done |
| 0002 | Add Todo Item | Done |
| 0003 | Complete / Uncomplete Todo | Done |
| 0004 | Delete Todo Item | Done |
| 0005 | Persist Todos Across Sessions | Done |
| 0006 | GitHub Pages CI/CD | Done |

---

## Architecture

```
app/
  src/
    types/todo.ts          # Todo interface (pure type, no deps)
    domain/storage.ts      # loadTodos / saveTodos (pure domain, no React)
    hooks/useTodos.ts      # React hook — state + mutations + persistence
    components/
      TodoList.tsx          # Renders list or empty state
      TodoItem.tsx          # Single item with toggle + delete
      AddTodo.tsx           # Form with validation
    App.tsx                # Root — wires hook to components
  tests/
    unit/                  # Vitest unit tests
    e2e/                   # Playwright E2E tests
.github/workflows/
  ci.yml                   # install → type-check → lint → test:unit → build → test:e2e
  deploy.yml               # push to main → build → deploy to GitHub Pages
```

### Clean Architecture compliance

- `src/domain/storage.ts` has zero React imports. It is a pure domain module.
- `src/hooks/useTodos.ts` depends on `storage.ts` via import — not the reverse.
- Components depend on the hook interface, not on storage directly.

---

## Acceptance Criteria Coverage

All ACs from `docs/specs/todo-app/acceptance-criteria.md` are covered by tests.

| AC | Test file |
|---|---|
| AC-0001-1 | `tests/unit/TodoList.test.tsx`, `tests/e2e/view-todo-list.spec.ts` |
| AC-0001-2 | `tests/unit/TodoList.test.tsx`, `tests/e2e/view-todo-list.spec.ts` |
| AC-0002-1 | `tests/unit/AddTodo.test.tsx`, `tests/e2e/add-todo.spec.ts` |
| AC-0002-2 | `tests/unit/AddTodo.test.tsx`, `tests/e2e/add-todo.spec.ts` |
| AC-0003-1 | `tests/unit/TodoItem.test.tsx`, `tests/e2e/complete-todo.spec.ts` |
| AC-0003-2 | `tests/unit/TodoItem.test.tsx`, `tests/e2e/complete-todo.spec.ts` |
| AC-0004-1 | `tests/unit/useTodos.test.ts`, `tests/e2e/delete-todo.spec.ts` |
| AC-0004-2 | `tests/e2e/delete-todo.spec.ts` |
| AC-0005-1 | `tests/unit/storage.test.ts`, `tests/e2e/persistence.spec.ts` |
| AC-0005-2 | `tests/unit/useTodos.test.ts`, `tests/e2e/persistence.spec.ts` |

---

## Test Results

| Suite | Tests | Result |
|---|---|---|
| Unit (Vitest) | 30 | All pass |
| E2E (Playwright Chromium) | 16 | All pass |
| Coverage (lines) | 95.12% | Exceeds 80% threshold |
| Build | — | Exit 0 |

---

## Running Locally

```bash
cd app
npm install
npm run dev          # dev server at http://localhost:5173/sample-ai-squad/

npm run test:unit    # unit tests
npm run test:e2e     # e2e tests (requires built dist — run build first)
npm run build        # production build to dist/
```

Or via Makefile from repo root:

```bash
make build
make test
make test-e2e
make test-all
```

---

## CI/CD

- **ci.yml**: triggers on every push and PR. Runs type-check → lint → unit tests (with coverage) → build → E2E.
- **deploy.yml**: triggers on push to `main`. Builds and deploys `dist/` to GitHub Pages at `https://kinncj.github.io/sample-ai-squad/`.
