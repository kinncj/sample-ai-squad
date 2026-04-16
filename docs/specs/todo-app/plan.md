# Todo App — Implementation Plan

Feature slug: `todo-app`
Created: 2026-04-16

---

## Ordering Rules

1. Every implementation task is preceded by a QA task that writes the failing test.
2. Tests MUST fail (RED) before the implementation agent sees the path.
3. Stories are delivered in dependency order: types → hook → components → infra.

---

## Phase 4 — INFRA Tasks

- [ ] INFRA-01: @react-vite Scaffold `app/` directory with `package.json`, `tsconfig.json`, `index.html`, `vite.config.ts`
- [ ] INFRA-02: @react-vite Create `app/src/main.tsx` and `app/src/App.tsx` stubs
- [ ] INFRA-03: @react-vite Create `app/src/test/setup.ts` with `@testing-library/jest-dom` matchers
- [ ] INFRA-04: @react-vite Create `src/types/todo.ts`: `interface Todo { id: string; title: string; completed: boolean; createdAt: string }`
- [ ] INFRA-04b: @react-vite Create `src/domain/storage.ts` with `loadTodos()` / `saveTodos()` using localStorage key `"todos"`. This is a pure domain module — no React imports.
- [ ] INFRA-04c: @react-vite Create `playwright.config.ts` at repo root
- [ ] INFRA-05: @react-vite Update `Makefile` targets: `build=cd app && npm run build`, `test=cd app && npm run test:unit`, `lint=cd app && npm run lint`, `fmt=cd app && npm run fmt`, `test-e2e=cd app && npm run test:e2e`, `test-all` runs all. Note: Makefile `test` target must call `npm run test:unit` (not `npm run test`).
- [ ] INFRA-06: @react-vite Create `.github/workflows/ci.yml`
- [ ] INFRA-07: @react-vite Create `.github/workflows/deploy.yml`

---

## Phase 5 — TDD Loop (Story by Story)

### Story 0001 — View Todo List

- [ ] PLAN-01a: @qa Write failing unit tests for `TodoList` component (renders items, renders empty state) → `tests/unit/TodoList.test.tsx`
- [ ] PLAN-01b: @react-vite Implement `src/types/todo.ts` and `src/components/TodoList.tsx` to make PLAN-01a pass
- [ ] PLAN-01c: @qa Write failing e2e test for view todo list → `tests/e2e/view-todo-list.spec.ts`
- [ ] PLAN-01d: @react-vite Wire `TodoList` into `App.tsx`, ensure e2e PLAN-01c passes

### Story 0002 — Add Todo Item

- [ ] PLAN-02a: @qa Write failing unit tests for `AddTodo` component (add item, empty validation) → `tests/unit/AddTodo.test.tsx`
- [ ] PLAN-02b: @react-vite Implement `src/components/AddTodo.tsx` to make PLAN-02a pass
- [ ] PLAN-02c: @qa Write failing unit tests for `useTodos` hook (addTodo) → `tests/unit/useTodos.test.ts`
- [ ] PLAN-02d: @react-vite Implement `src/hooks/useTodos.ts` addTodo logic to make PLAN-02c pass
- [ ] PLAN-02e: @react-vite Rewire `App.tsx` to use `useTodos` hook (replace static in-memory list wired in story 0001 with real hook state + mutations)
- [ ] PLAN-02f: @qa Write failing e2e test for add todo → `tests/e2e/add-todo.spec.ts`
- [ ] PLAN-02g: @react-vite Wire `AddTodo` + `useTodos` into `App.tsx`, ensure e2e PLAN-02f passes

### Story 0003 — Complete/Uncomplete Todo Item

- [ ] PLAN-03a: @qa Write failing unit tests for `TodoItem` component (toggle checkbox) → `tests/unit/TodoItem.test.tsx`
- [ ] PLAN-03b: @react-vite Implement `src/components/TodoItem.tsx` to make PLAN-03a pass
- [ ] PLAN-03c: @qa Write failing unit tests for `useTodos` hook (toggleTodo) → `tests/unit/useTodos.test.ts` (extend)
- [ ] PLAN-03d: @react-vite Implement `useTodos.ts` toggleTodo logic to make PLAN-03c pass
- [ ] PLAN-03e: @qa Write failing e2e test for complete/uncomplete → `tests/e2e/complete-todo.spec.ts`
- [ ] PLAN-03f: @react-vite Wire toggle into `TodoItem` + `App.tsx`, ensure e2e PLAN-03e passes

### Story 0004 — Delete Todo Item

- [ ] PLAN-04a: @qa Write failing unit tests for delete button in `TodoItem` → `tests/unit/TodoItem.test.tsx` (extend)
- [ ] PLAN-04b: @react-vite Implement delete button in `TodoItem` to make PLAN-04a pass
- [ ] PLAN-04c: @qa Write failing unit tests for `useTodos` hook (deleteTodo) → `tests/unit/useTodos.test.ts` (extend)
- [ ] PLAN-04d: @react-vite Implement `useTodos.ts` deleteTodo logic to make PLAN-04c pass
- [ ] PLAN-04e: @qa Write failing e2e test for delete → `tests/e2e/delete-todo.spec.ts`
- [ ] PLAN-04f: @react-vite Wire delete into `App.tsx`, ensure e2e PLAN-04e passes

### Story 0005 — Persist Todos Across Sessions

- [ ] PLAN-05a: @qa Write failing unit tests for `loadTodos` / `saveTodos` in storage module → `tests/unit/storage.test.ts`
- [ ] PLAN-05b: @react-vite Implement `src/hooks/useTodos.ts` localStorage read/write to make PLAN-05a pass
- [ ] PLAN-05c: @qa Write failing e2e test for persistence (refresh) → `tests/e2e/persistence.spec.ts`
- [ ] PLAN-05d: @react-vite Ensure `useTodos` persists on every mutation, e2e PLAN-05c passes

### Story 0006 — GitHub Pages Deployment

- [ ] PLAN-06a: @qa Validate `.github/workflows/ci.yml` and `.github/workflows/deploy.yml` by running `npx js-yaml .github/workflows/ci.yml` and `npx js-yaml .github/workflows/deploy.yml` — both must parse without error. This is the automated signal for CI YAML correctness.
- [ ] PLAN-06b: @react-vite Fix any YAML issues found in PLAN-06a

---

## Commit Sequence

Each story completes with:
```
git commit -m "feat(todo-app): story-{N} — {short description}"
```

Infra commits:
```
git commit -m "infra: scaffold app structure, Makefile, CI/CD workflows"
```
