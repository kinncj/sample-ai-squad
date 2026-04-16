# CHANGELOG

## [Unreleased]

### feat: Todo SPA with localStorage and GitHub Pages CI/CD

- Added `app/` — Vite + React + TypeScript SPA scaffolded with `create-vite`
- Added `src/domain/storage.ts` — pure domain module for `loadTodos`/`saveTodos` via `localStorage`
- Added `src/hooks/useTodos.ts` — React hook managing todo state; persists on every mutation
- Added `src/components/TodoList.tsx` — renders list or empty state
- Added `src/components/TodoItem.tsx` — single item with toggle checkbox and delete button
- Added `src/components/AddTodo.tsx` — form with empty-title validation
- Added `app/tests/unit/` — 30 Vitest unit tests (95% line coverage)
- Added `app/tests/e2e/` — 16 Playwright E2E tests (Chromium)
- Added `.github/workflows/ci.yml` — CI pipeline: type-check → lint → unit → build → e2e
- Added `.github/workflows/deploy.yml` — deploy `dist/` to GitHub Pages on push to `main`
- Updated `Makefile` — `build`, `test`, `lint`, `fmt`, `test-e2e`, `test-all` targets wired to `app/`
