# Decision log — Character Catalog (Task 2)

## 2026-12-18 — Initial plan

- **Did:** Sketched the app plan before writing code (no code changes).
- **Options considered:** n/a — planning step (what routes exist, who fetches, what lives in the URL, how loading/errors surface).
- **Decision & justification:** Student's plan:
  - Routes: main page with paginated Rick & Morty character list + nested detail view; About; 404.
  - Search lives in the header; submitting it redirects to the main page and resets the URL to `page=1`, because a new search is a new result set.
  - URL holds `page`, `search` and selected `id`; everything else is component state.
  - Main list component fetches the list; detail view fetches the detail.
  - Loading shown via a `Loader` (spinner); errors via an `ErrorComponent` block with the message.
- **Concepts explained:** Why search must live in the URL (shareable links, Feature 5); header search is part of the shared layout so it's visible on every page; path segments vs query params flagged as a separate upcoming decision.
- **TODO:** URL schema decision; data-loading approach.

## 2026-12-18 — Router choice

- **Did:** Chose the router (not installed yet).
- **Options considered:** React Router vs TanStack Router. Criteria: reading/updating typed search params, nested routes via `Outlet`, component fetching vs loaders, rendering routes in Vitest/RTL, learning/bundle cost, pairing with later state/query libraries. Reading: `docs/router.md` (Getting Started, Basic Routing, Hooks) and TanStack Router docs (Overview, Search Params, Comparison).
- **Decision & justification:** TanStack Router — `useSearch()` returns a validated, typed object so TypeScript checks the search-param shape; student wants to learn the route tree, router type registration and file-based routing, and to pair it with TanStack Query, which is new to them.
- **Concepts explained:** `validateSearch` and typed `useSearch()`; code-based vs file-based route trees; optional loaders; in tests, TanStack Router renders asynchronously, so use `findBy*` queries (this is async rendering, not a performance cost).
- **Skills used:** /options (applied manually; the command wasn't available in the session)
- **TODO:** Decide file-based vs code-based routing; URL schema; data-loading approach; testing setup with memory history.

## 2026-12-18 — URL schema

- **Did:** Chose the URL schema for list, pagination, search and detail (no code yet).
- **Options considered:** A) all in query (`/?page=2&search=rick&details=5`); B) page + search in query, detail in path; C) page + detail in path, search in query (`/2/5?search=rick`). Criteria: whether the detail needs a child route for the `Outlet`, what `/` becomes with `page=1` by default, back/forward behaviour, which values go through `validateSearch`/`useSearch()` vs `useParams()`, what happens to an open detail on page change. Reading: TanStack Router docs — Path Params, Search Params, Nested routes/Outlets, Pathless Layout Routes, Index Routes.
- **Decision & justification:** Variant of B — list at `/?page=2&search=rick`, detail at `/5?page=2&search=rick`. Student: "it provides a page with list of items, routing to details page, also it provides searchParams, which we can use differently." `page` and `search` are read via `useSearch()`, `id` via `useParams()`; `/` normalises to `/?page=1`; changing the page closes an open detail.
- **Concepts explained:** Path params vs search params; the list must be the parent route of the detail for the `Outlet` (here `/` is a prefix of `/5`); every `navigate` pushes a history entry by default (`replace` option exists); pick one trailing-slash style and use it consistently.
- **TODO:** Decide how `/$id` coexists with `/about` and the 404 page (e.g. `/abc` also matches a dynamic `/$id` segment); file-based vs code-based routing; data-loading approach.
