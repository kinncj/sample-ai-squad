# Threat Model: Todo SPA

**Date:** 2026-04-16
**Scope:** Client-side SPA, localStorage persistence, GitHub Pages, GitHub Actions CI/CD
**Framework:** STRIDE
**Author:** Architect agent

---

## System Context

No backend. No authentication. No network calls at runtime. All data lives in the browser's `localStorage` under the key `todos`. The only external systems are GitHub (source, Actions, Pages) and the end-user's browser.

Trust boundaries:

1. **Browser sandbox** — separates this origin's localStorage from other origins.
2. **Same-origin policy** — JavaScript from this origin can read `localStorage`; cross-origin scripts cannot.
3. **GitHub Actions** — CI/CD pipeline has access to `GITHUB_TOKEN` and the repository.

---

## STRIDE Threat Table

| # | Threat | Component | Likelihood | Impact | Mitigation | Status |
|---|---|---|---|---|---|---|
| T-01 | **Spoofing** — Attacker impersonates a user | N/A | None | None | No identity model exists. No login, no session, no tokens. | Accepted — out of scope |
| T-02 | **Tampering** — User edits `localStorage` directly via DevTools | `storage.ts` / `localStorage` | High | Low | User owns their own data. No integrity check is applied. Corrupted JSON triggers fallback to `[]`. | Accepted risk |
| T-03 | **Tampering** — XSS script modifies `localStorage` todos | `localStorage` | Low | Medium | React escapes all JSX output by default. `dangerouslySetInnerHTML` is not used anywhere. No inline script execution from todo content. | Mitigated |
| T-04 | **Repudiation** — User denies performing an action | N/A | N/A | None | No server-side audit log. All actions are local. | Accepted — out of scope |
| T-05 | **Information Disclosure** — XSS reads todo titles | `localStorage` / UI components | Low | Medium | React escapes output. No `eval`, no `innerHTML`, no `dangerouslySetInnerHTML`. CSP header would further reduce attack surface but is not configurable on GitHub Pages. | Partially mitigated — CSP not available on GitHub Pages static hosting |
| T-06 | **Information Disclosure** — Browser extension reads `localStorage` | `localStorage` | Medium | Low | Extensions with `tabs` permission can read same-origin storage. This is a browser-level risk outside application control. | Accepted — user responsibility |
| T-07 | **Denial of Service** — `localStorage` quota exhaustion | `storage.ts` | Low | Medium | `localStorage` quota is ~5 MB per origin. A todo with an unbounded title could fill quota over time. Recommendation: cap `title` input at 255 characters in `AddTodo.tsx`. | Partially mitigated — cap recommended, not yet enforced |
| T-08 | **Denial of Service** — CI/CD pipeline abuse (fork PR triggers) | GitHub Actions (`ci.yml`) | Low | Low | GitHub Actions does not run on fork PRs by default for secrets. Public repo workflows run on fork PRs but without access to `GITHUB_TOKEN` write scopes. | Mitigated by GitHub defaults |
| T-09 | **Elevation of Privilege** — Attacker gains write access to GitHub Pages | `deploy.yml` / `GITHUB_TOKEN` | Low | High | `GITHUB_TOKEN` is a built-in short-lived token scoped to the repository. No custom PAT or long-lived secrets are used. Token is write-scoped only to the `gh-pages` branch. | Mitigated |
| T-10 | **Elevation of Privilege** — Compromised npm dependency executes arbitrary code | Build pipeline / `node_modules` | Low | High | `npm audit --audit-level=high` runs in CI and fails the build on high-severity findings. Lockfile (`package-lock.json`) is committed. | Mitigated |
| T-11 | **Supply Chain** — Malicious package introduced via dependency update | Build pipeline | Low | High | Lockfile pinning. `npm audit` in CI. No automatic dependency update bot configured. Manual review required on dependency PRs. | Partially mitigated — no Dependabot or Renovate alerts configured |

---

## Component Risk Summary

| Component | Primary Threats | Residual Risk |
|---|---|---|
| `localStorage` | T-02, T-03, T-05, T-06, T-07 | Low — browser sandbox limits blast radius |
| `storage.ts` | T-02, T-07 | Low — fallback to `[]` on parse failure |
| React UI components | T-03, T-05 | Low — React escapes output by default |
| `AddTodo.tsx` | T-07 | Low-Medium — title length cap not yet enforced |
| GitHub Actions (`ci.yml`, `deploy.yml`) | T-08, T-09, T-11 | Low — built-in token, no custom secrets |
| npm dependency graph | T-10, T-11 | Medium — `npm audit` catches known CVEs, not zero-days |

---

## Accepted Risks

The following threats are explicitly accepted and do not require mitigations given the scope (personal todo, no auth, no sensitive data):

- **T-01 Spoofing** — no identity model is in scope.
- **T-04 Repudiation** — no audit log is in scope.
- **T-06 Information Disclosure via browser extension** — outside application control.

---

## Open Recommendations

| ID | Recommendation | Priority |
|---|---|---|
| R-01 | Cap `title` input at 255 characters in `AddTodo.tsx` to prevent localStorage quota exhaustion (T-07). | Medium |
| R-02 | Enable Dependabot or Renovate for automated dependency vulnerability alerts (T-11). | Low |
| R-03 | Add `npm audit --audit-level=high` as an explicit step in `ci.yml` if not already present (T-10). | Medium |
| R-04 | Catch and handle `localStorage` `QuotaExceededError` in `storage.ts` to degrade gracefully rather than silently drop writes (T-07). | Medium |
