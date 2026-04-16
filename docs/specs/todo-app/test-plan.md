# Todo App — Test Plan

Feature slug: `todo-app`
Created: 2026-04-16

---

## Test Layers

| Layer | Runner | Location | When |
|---|---|---|---|
| Unit | Vitest + jsdom | `tests/unit/` | Every commit |
| E2E | Playwright (Chromium) | `tests/e2e/` | Post-build in CI |

Coverage threshold: 80% lines/functions/branches/statements (Vitest v8).

---

## Unit Tests

### `tests/unit/storage.test.ts`
Tests `loadTodos` and `saveTodos` utilities.

| Test | Scenario |
|---|---|
| `should return empty array when localStorage is empty` | AC-0001-2 |
| `should return parsed todos when localStorage has data` | AC-0001-1 |
| `should save todos as JSON string to localStorage` | AC-0005-1 |
| `should return empty array on JSON parse error` | NFR-2 |

### `tests/unit/useTodos.test.ts`
Tests `useTodos` hook via `renderHook`.

| Test | Scenario |
|---|---|
| `should load todos from localStorage on mount` | AC-0001-1 |
| `should add a new todo with generated id` | AC-0002-1 |
| `should not add a todo with empty title` | AC-0002-2 |
| `should toggle a todo's completed state` | AC-0003-1, AC-0003-2 |
| `should delete a todo by id` | AC-0004-1, AC-0004-2 |
| `should persist todos to localStorage after add` | AC-0005-1 |
| `should persist todos to localStorage after toggle` | AC-0005-2 |
| `should persist todos to localStorage after delete` | AC-0005-1 |

### `tests/unit/TodoList.test.tsx`
Tests `TodoList` component rendering.

| Test | Scenario |
|---|---|
| `should render a list of todo items` | AC-0001-1 |
| `should render empty state when todos array is empty` | AC-0001-2 |
| `should show empty state prompt text` | AC-0001-2 |

### `tests/unit/TodoItem.test.tsx`
Tests `TodoItem` component.

| Test | Scenario |
|---|---|
| `should render todo title` | AC-0001-1 |
| `should render a checked checkbox when todo is completed` | AC-0003-1 |
| `should render an unchecked checkbox when todo is incomplete` | AC-0003-2 |
| `should call onToggle when checkbox is clicked` | AC-0003-1 |
| `should call onDelete when delete button is clicked` | AC-0004-1 |
| `should apply strikethrough style when todo is completed` | AC-0003-1 |

### `tests/unit/AddTodo.test.tsx`
Tests `AddTodo` component.

| Test | Scenario |
|---|---|
| `should render an input field and Add button` | AC-0002-1 |
| `should call onAdd with trimmed title when form is submitted` | AC-0002-1 |
| `should clear the input after successful submit` | AC-0002-1 |
| `should show validation error when form is submitted with empty input` | AC-0002-2 |
| `should not call onAdd when input is empty` | AC-0002-2 |
| `should submit on Enter key press` | AC-0002-1 |

---

## E2E Tests

All E2E tests run against `vite preview` (built `dist/`) at `http://localhost:4173/sample-ai-squad/`.
`localStorage` is cleared between each test via `page.evaluate(() => localStorage.clear())`.

### `tests/e2e/view-todo-list.spec.ts`

| Test | AC |
|---|---|
| `displays all todos stored in localStorage on load` | AC-0001-1 |
| `shows empty state when localStorage has no todos` | AC-0001-2 |
| `shows call-to-action text in empty state` | AC-0001-2 |

### `tests/e2e/add-todo.spec.ts`

| Test | AC |
|---|---|
| `adds a new todo item when user types and clicks Add` | AC-0002-1 |
| `clears the input after adding` | AC-0002-1 |
| `adds a todo on Enter key press` | AC-0002-1 |
| `shows validation error on empty submit` | AC-0002-2 |
| `does not add item on empty submit` | AC-0002-2 |

### `tests/e2e/complete-todo.spec.ts`

| Test | AC |
|---|---|
| `marks a todo as complete when checkbox is clicked` | AC-0003-1 |
| `applies strikethrough when todo is completed` | AC-0003-1 |
| `unmarks a completed todo when checkbox is clicked again` | AC-0003-2 |

### `tests/e2e/delete-todo.spec.ts`

| Test | AC |
|---|---|
| `removes a todo item when delete button is clicked` | AC-0004-1 |
| `leaves other items intact after deletion` | AC-0004-1 |
| `shows empty state after last item is deleted` | AC-0004-2 |

### `tests/e2e/persistence.spec.ts`

| Test | AC |
|---|---|
| `todos are still visible after page reload` | AC-0005-1 |
| `completed state is preserved after page reload` | AC-0005-2 |

---

## CI YAML Validation (Story 0006)

Automated check run via `npx js-yaml`:

| Command | Expected result |
|---|---|
| `npx js-yaml .github/workflows/ci.yml` | Exits 0, no parse errors |
| `npx js-yaml .github/workflows/deploy.yml` | Exits 0, no parse errors |

These are the automated signal for PLAN-06a. Both must pass in CI and locally.

---

## Coverage Targets

| File | Min Line Coverage |
|---|---|
| `src/hooks/useTodos.ts` | 90% |
| `src/components/TodoList.tsx` | 85% |
| `src/components/TodoItem.tsx` | 90% |
| `src/components/AddTodo.tsx` | 90% |
| `src/App.tsx` | 80% |

Global threshold enforced by Vitest: 80% across all metrics.

---

## CI Execution Order

```
npm ci
npm run type-check
npm run lint
npm run test:unit -- --coverage     # Vitest, must pass 80% threshold
npm run build                        # Vite build must exit 0
npx playwright install --with-deps chromium
npm run test:e2e                     # Playwright, must exit 0
```

Deploy step runs only if all above pass.
