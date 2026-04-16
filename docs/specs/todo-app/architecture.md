# Architecture: Todo SPA

## 1. Executive Summary

Client-side single-page application. No backend, no authentication, no network calls at runtime. Todos are persisted in `localStorage`. Deployed as static assets to GitHub Pages via GitHub Actions.

Stack: React 18, Vite, TypeScript, Vitest (unit), Playwright (e2e), GitHub Actions.

---

## 2. Context & Problem Statement

A personal todo manager that must work without a server. All state is local to the browser. The build pipeline must lint, test, build, and deploy on every push to `main`.

---

## 3. Goals & Non-goals

**Goals**
- Add, toggle, delete todos — persisted across page reloads.
- Full CI pipeline: lint → unit tests → build → e2e → deploy.
- Clean Architecture layer boundaries: domain has zero framework imports.

**Non-goals**
- Multi-user, authentication, or cloud sync.
- Offline-first PWA / service worker.
- Server-side rendering.
- Real-time collaboration.

---

## 4. Architecture Overview

```mermaid
graph TD
    subgraph UI["UI Layer (React Components)"]
        App["App.tsx"]
        AddTodo["AddTodo.tsx"]
        TodoList["TodoList.tsx"]
        TodoItem["TodoItem.tsx"]
    end

    subgraph Hooks["Hooks Layer"]
        useTodos["useTodos.ts"]
    end

    subgraph Domain["Domain Layer"]
        storage["storage.ts"]
        types["types/todo.ts"]
    end

    subgraph Browser["Browser API"]
        LS["localStorage"]
    end

    App --> AddTodo
    App --> TodoList
    TodoList --> TodoItem
    App --> useTodos
    useTodos --> storage
    useTodos --> types
    storage --> types
    storage --> LS
```

Layer rules:
- Domain layer: zero React imports. Pure TypeScript.
- Hooks layer: depends on domain only. No direct `localStorage` calls.
- UI layer: depends on hooks and types only. No domain imports.

---

## 5. Component Details

### types/todo.ts

**Responsibility:** defines the `Todo` type — single source of truth for the data shape.

**SOLID:** SRP — one file, one concern (type definition). No logic.

```
interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}
```

---

### domain/storage.ts

**Responsibility:** read and write the `todos` key in `localStorage`. Serialize/deserialize JSON.

**SOLID:**
- SRP — one concern: persistence adapter.
- DIP — `useTodos` depends on the functions exported here, not on `window.localStorage` directly.
- OCP — swap storage backend (e.g. IndexedDB) by replacing this file without touching hooks or UI.

No React imports. No side effects at module load time.

---

### hooks/useTodos.ts

**Responsibility:** own React state for the todo list. Expose `add`, `toggle`, `remove`. Sync state to storage on every mutation.

**SOLID:**
- SRP — one concern: todo state management.
- DIP — calls `storage.ts` functions; never calls `localStorage` directly.
- ISP — exposes only the operations components need.

---

### components/AddTodo.tsx

**Responsibility:** controlled input + submit handler. Calls `onAdd(title)` prop.

**SOLID:** SRP — form capture only. No storage or state management.

---

### components/TodoList.tsx

**Responsibility:** render list of `TodoItem` components from a `todos` prop.

**SOLID:** SRP — list rendering only. No mutation logic.

---

### components/TodoItem.tsx

**Responsibility:** render one todo row. Toggle checkbox and delete button call prop callbacks.

**SOLID:** SRP — single item rendering. No direct state access.

---

### App.tsx

**Responsibility:** compose all components. Wire `useTodos` to component props.

**SOLID:** SRP — composition root only. No business logic. No direct storage calls.

---

## 6. Data Flow

```mermaid
sequenceDiagram
    participant User
    participant Component as UI Component
    participant Hook as useTodos
    participant Store as storage.ts
    participant LS as localStorage

    User->>Component: Add / Toggle / Delete
    Component->>Hook: add(title) / toggle(id) / remove(id)
    Hook->>Hook: compute next state
    Hook->>Store: saveTodos(nextState)
    Store->>LS: localStorage.setItem("todos", JSON)
    LS-->>Store: ok
    Store-->>Hook: void
    Hook->>Hook: setState(nextState)
    Hook-->>Component: new todos array
    Component-->>User: re-render
```

On initial load:

```
App mounts → useTodos initializes → storage.loadTodos() → localStorage.getItem("todos") → JSON.parse → setState
```

---

## 7. Data Model

```mermaid
erDiagram
    LOCALSTORAGE {
        string key "todos"
        string value "JSON array"
    }

    TODO {
        string id "uuid v4"
        string title "max 255 chars"
        boolean completed
        string createdAt "ISO 8601"
    }

    LOCALSTORAGE ||--o{ TODO : "serializes"
```

localStorage schema:

- **Key:** `todos`
- **Value:** JSON array of `Todo` objects
- **Fallback:** missing key or parse failure → empty array `[]`
- **Quota:** browser default ~5 MB. Titles capped at 255 chars to limit growth.

No migrations. Schema changes require a version bump and a migration function in `storage.ts`.

---

## 8. Security Architecture (STRIDE)

See `/docs/specs/todo-app/threat-model.md` for the full STRIDE table.

Summary:

| Category | Verdict |
|---|---|
| Spoofing | N/A — no identity model |
| Tampering | Accepted risk — localStorage is user-controlled |
| Repudiation | Accepted — no server audit log |
| Information Disclosure | Mitigated — React escapes output by default |
| Denial of Service | Partial — title length cap recommended |
| Elevation of Privilege | N/A — no privilege model |

---

## 9. Infrastructure & Deployment

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant GH as GitHub
    participant CI as ci.yml (Actions)
    participant CD as deploy.yml (Actions)
    participant Pages as GitHub Pages

    Dev->>GH: git push main
    GH->>CI: trigger ci.yml
    CI->>CI: npm run lint
    CI->>CI: npm run test (Vitest)
    CI->>CI: npm run build (Vite)
    CI->>CI: npx playwright test (e2e)
    CI-->>GH: pass / fail
    GH->>CD: trigger deploy.yml (on ci pass)
    CD->>CD: npm run build
    CD->>Pages: deploy dist/ to gh-pages branch
    Pages-->>Dev: live at <org>.github.io/<repo>
```

Infrastructure notes:

- No servers, no containers, no databases.
- Build output: `dist/` — static HTML/JS/CSS.
- Deploy: `peaceiris/actions-gh-pages` or native GitHub Pages action writes to `gh-pages` branch.
- `GITHUB_TOKEN` built-in secret — no custom secrets required.
- `base` in `vite.config.ts` must match the repository path for asset URLs.

---

## 10. Trade-offs & Risks

| Trade-off | Decision | Risk |
|---|---|---|
| localStorage vs IndexedDB | localStorage — simpler API, sufficient for this scale | 5 MB quota; no structured query |
| Client-only persistence | No backend — eliminates infra cost and ops burden | Data loss if user clears browser storage |
| No auth | Out of scope for personal todo | Data accessible to anyone with browser access to the device |
| Vite over CRA | Faster builds, modern defaults | Smaller ecosystem of legacy plugins |
| Vitest over Jest | Shared Vite config, faster HMR | Smaller community; some Jest plugins unavailable |
| GitHub Pages for hosting | Zero cost, no ops | No custom headers, no server-side redirects, no API routes |
| No migration strategy | Acceptable for v1 | Schema changes require manual migration code in `storage.ts` |
