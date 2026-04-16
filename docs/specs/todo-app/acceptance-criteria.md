# Todo App — Acceptance Criteria

Feature slug: `todo-app`
Created: 2026-04-16

---

## AC-0001: View Todo List

### AC-0001-1: Items render on load
- **Given** the app loads with todos in localStorage
- **When** the page finishes rendering
- **Then** every stored todo item is visible in the list
- **And** each item displays its title and a checkbox reflecting completion state

### AC-0001-2: Empty state
- **Given** localStorage contains no todos
- **When** the page finishes rendering
- **Then** the list is empty and an empty-state message is displayed
- **And** a prompt/call-to-action to add the first todo is visible

---

## AC-0002: Add Todo Item

### AC-0002-1: Successful add
- **Given** the input field is visible
- **When** the user types a non-empty title and clicks Add (or presses Enter)
- **Then** a new todo with that title appears at the bottom of the list
- **And** the input field is cleared

### AC-0002-2: Empty input validation
- **Given** the input field is empty
- **When** the user submits the form
- **Then** no new item is added to the list
- **And** a validation error message is shown on or near the input

---

## AC-0003: Complete/Uncomplete Todo Item

### AC-0003-1: Mark complete
- **Given** an incomplete todo item is in the list
- **When** the user clicks its checkbox
- **Then** the item is visually marked as complete (e.g., strikethrough text)
- **And** the completed state is written to localStorage

### AC-0003-2: Toggle back to incomplete
- **Given** a completed todo item is in the list
- **When** the user clicks its checkbox
- **Then** the item is no longer marked as complete
- **And** the incomplete state is written to localStorage

---

## AC-0004: Delete Todo Item

### AC-0004-1: Delete one item from many
- **Given** there are two or more todo items in the list
- **When** the user clicks the delete button on one item
- **Then** that item is removed from the list
- **And** all other items remain unchanged

### AC-0004-2: Delete the last item
- **Given** there is exactly one todo item in the list
- **When** the user clicks its delete button
- **Then** the list is empty
- **And** the empty-state message is shown

---

## AC-0005: Persist Todos Across Sessions

### AC-0005-1: Items survive refresh
- **Given** the user has added one or more todo items
- **When** the user performs a full page refresh
- **Then** all items are still visible with correct titles

### AC-0005-2: Completion state survives refresh
- **Given** the user has marked at least one item complete
- **When** the user refreshes the page
- **Then** every previously completed item is still shown as complete

---

## AC-0006: GitHub Pages Deployment

### AC-0006-1: Auto-deploy on merge to main
- **Given** a commit is merged to the `main` branch
- **When** the GitHub Actions CI pipeline runs
- **Then** `npm run build` succeeds
- **And** the built `dist/` is published to the `gh-pages` branch
- **And** the live GitHub Pages URL reflects the new version

### AC-0006-2: Broken build blocks deploy
- **Given** a commit introduces a build or test failure
- **When** the CI pipeline runs
- **Then** the pipeline exits non-zero
- **And** the deploy step is skipped
- **And** the previously deployed version remains live

---

## Global Non-functional Criteria

| # | Criterion |
|---|---|
| NFR-1 | No backend, no server — pure static SPA |
| NFR-2 | All state stored in `localStorage` under key `todos` |
| NFR-3 | Unit test coverage ≥ 80% (Vitest) |
| NFR-4 | All Playwright e2e scenarios pass in CI |
| NFR-5 | Build output is a static `dist/` folder deployable to any CDN |
| NFR-6 | App loads and is interactive in Chrome, Firefox, and Safari |
