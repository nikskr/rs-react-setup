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

## 2026-12-18 — Route definition style (TanStack Router)

- **Did:** Chose how routes are defined (no code yet).
- **Options considered:** File-based routing (Vite plugin generates `routeTree.gen.ts`) vs code-based routing (`createRootRoute` / `createRoute({ getParentRoute })` / `addChildren`). Criteria: where the whole tree is visible, impact of a generated file on lint/format/`tsc`, how parent/child is expressed, how tests get the route tree, what teaches the most about the router. Reading: TanStack Router docs — File-Based Routing, Code-Based Routing, Installation with Vite.
- **Decision & justification:** Code-based — student wants the whole route tree in one code file to understand how TanStack Router works under the hood and to write the routing logic by hand; the `routeTree` will be exported from the router file so tests can build a router with `createRouter` + memory history.
- **Concepts explained:** Generated files are excluded via linter/formatter ignore config, never with disable comments or `ts-ignore`; file-based nesting uses folders or dots in file names.
- **TODO:** How `/$id` coexists with `/about` and the 404 page; data-loading approach.

## 2026-12-18 — Router skeleton (Feature 2)

- **Did:** Student installed `@tanstack/react-router` and wrote `src/router.tsx`: root route with a shared layout (header links + `<Outlet />`), `notFoundComponent`, index route `/` (placeholder list) and `/about`; exported `routeTree`, created the router and registered its type. `main.tsx` now renders `<RouterProvider>`. Pages are named components in `src/pages/` (`Home`, `About`, `NotFound`). Lint, build, unit and E2E smoke tests pass; formatting still to fix.
- **Options considered:** n/a: implementation of the logged router, URL-schema and route-style decisions. The index path was briefly `/characters`, then reverted to `/` to match the logged schema.
- **Decision & justification:** Implements the earlier logged decisions; no new design choice.
- **Concepts explained:** `<Outlet />` renders the matched child route of the route it lives in (the same mechanism will nest the detail under the list); debugging a failing E2E test by reading the exact locator error rather than changing routes; passing components directly to `component:` rather than wrapping them.
- **Skills used:** /code-review (run by student)
- **TODO:** `pnpm format:fix`; extract the layout component; `<nav>` around header links and an `<h1>` on the 404 page; About page needs author info and the RS School React course link; remove or replace `App.tsx` and its test; next decision is the data-loading approach.

## 2026-12-19 — `App` wraps the router; smoke test made async

- **Did:** `App` now renders `<RouterProvider router={router} />` (the router is still created once at module level in `router.tsx`); `main.tsx` renders `<App />` again. The header links are now a `<ul>` list inside `<nav>`; the 404 page uses an `<h1>`. `App.test.tsx` was fixed to `await screen.findByRole(...)` in an `async` test. Lint, build, unit and E2E tests pass.
- **Options considered:** Keep `RouterProvider` in `main.tsx` vs wrap it in `App` vs move the whole route tree into `App.tsx`. Criteria: create the router once (not per render), keep the route tree in one file, testing with memory history vs the real browser URL.
- **Decision & justification:** Wrap it in `App`, with routes kept in `router.tsx`. Student: "to keep alive the predefined test, and it's a more comfortable and understandable way for me."
- **Concepts explained:** Why `createRouter` must not run inside a component body; `getBy*` (sync, returns an element) vs `findBy*` (returns a Promise, waits for async rendering, about 1 s default timeout). Student explained: the test needs `await` because `findByRole` resolves only after TanStack Router finishes rendering. jsdom doesn't implement `window.scrollTo` (harmless warning; it can be stubbed in `vitest.setup.ts`). Valid list markup (`<li>` inside `<ul>`) inside `<nav>`.
- **TODO:** `pnpm format:fix` (`App.tsx`, `App.test.tsx`); pass components directly instead of `() => <X />` wrappers; extract the layout component; About page author info and course link; tests that need a specific URL will build a router from `routeTree` with memory history; next decision is the data-loading approach.

## 2026-12-20 — Data-loading approach

- **Did:** Chose how the list and detail load data (no code yet). Reviewed the earlier E2E failure: the student identified the missing "Character catalog" heading plus their own misunderstanding. In fact both A (heading text) and then B (`/` hitting the 404 page after the path moved to `/characters`) applied.
- **Options considered:** A) fetch in components (`useEffect` + `fetch`); B) TanStack Router loaders (`loader`, `loaderDeps`, `pendingComponent`/`errorComponent`); C) TanStack Query (`useQuery`, optionally with loaders). Criteria: caching between pages, where loading/error is declared, aborting stale requests, mocking in Vitest, when to introduce TanStack Query, setup cost. Reading: TanStack Router docs (Data Loading, External Data Loading, Search Params), TanStack Query docs (Overview, Quick Start, Query Keys), React docs on `useEffect` data fetching.
- **Decision & justification:** B, TanStack Router loaders. Student: the router has a built-in cache; it declares the pending and error components on the route and provides an `abortController` out of the box; using the built-in loader avoids redundant tools (TanStack Query is planned for later).
- **Concepts explained:** Router loader cache (`staleTime`/`gcTime`); `pendingComponent` + `pendingMs`; loader context `abortController`; putting fetch functions in their own module so tests can mock them with `vi.fn()`/`vi.mock`.
- **TODO:** Create the fetch module; add `validateSearch` (page defaults to 1, optional search) and a loader with `loaderDeps` on the list route; route-level pending/error components; then the detail route and how `/$id` coexists with the 404 page.

## 2026-12-20 — Fetch module and "no results" handling

- **Did:** Student created `src/api/consts.ts`, `src/api/fetchCharacters.ts` and `src/types.ts`. `fetchCharacters(page, signal, name?)` builds the query with `URLSearchParams`, adds `name` only when it is non-empty, passes the `AbortSignal` to `fetch`, throws when the response isn't OK, and has an explicit `Promise<CharacterResponse>` return type. Response types were modelled from the real API (a shared `CharacterPlacement` for origin/location, a `CharacterStatus` union).
- **Options considered:** For a search with no matches (the API returns `404 {"error":"There is nothing here"}`): show the error block vs a calm empty state. For `name`: required vs optional.
- **Decision & justification:** Empty state. Student: "User should see a calm empty state." `name` is optional "to sync with the optional search and avoid errors", and only added when present.
- **Concepts explained:** The API's `name` filter parameter; `URLSearchParams` turns `undefined` into the string `"undefined"`; annotating `response.json()` is an unchecked assertion, not validation; union types for known API values.
- **TODO:** Implement the 404 → empty-result branch before the generic throw (and decide on `?page=999`); `pnpm format:fix`; slice 2 `validateSearch`; explain-back on `loaderDeps`.

## 2026-12-20 — Empty result, and search validation on the list route

- **Did:** `fetchCharacters` returns `EMPTY_CHARACTER_RESPONSE` (`count: 0, pages: 0`, empty `results`) on 404 instead of throwing. An earlier attempt returned `[]` with an `as` cast and failed type-check; it was replaced with a real `CharacterResponse`. Student added `validateSearch` on the index route: raw input typed `Record<string, unknown>`; `page` goes through `Number`, `isFinite`, `>= 1` and `Math.floor`, defaulting to 1; blank or missing `search` becomes `undefined`. This made `page` required, so typed `<Link to="/">`s now need a `search` prop.
- **Options considered:** For links to `/` once `page` is required: (a) pass `search` explicitly on each link; (b) optional input / required output (validation adapters, search middlewares `retainSearchParams` / `stripSearchParams`). Reading: TanStack Router docs, Search Params (validation, search middlewares) and Navigation.
- **Decision & justification:** (a), explicit `search` on links. The student first picked `stripSearchParams` "because it removes the default value from the URL" and rejected `retainSearchParams` because it carries params to routes that don't need them. After re-reading the task FAQ (`?page=1` must always be in the URL), they chose to keep `page` in the URL by putting it on the links. Using `pages: 0` for an empty result means `Home` hides the pagination when `pages === 0`.
- **Concepts explained:** `async` functions wrap return values in a Promise (student explained this); don't change a type (`as`, making a field optional) just to silence an error; `unknown` as the honest type for raw URL input. Student explained `loaderDeps`: they form the loader's cache key, so changed search params load fresh data instead of showing stale data. Link `search` prop (object or `prev => …` function).
- **TODO:** Make `HomeSearch.page` required again; add `search` to the header Home link and the 404 link; `pnpm format:fix`; then slice 3 (`loaderDeps` + loader + pending/error components).

## 2026-12-20 — List loader with pending and error states

- **Did:** `HomeSearch.page` is required again; the header Home link and the 404 link pass `search={{ page: 1 }}`. On `indexRoute`, `loaderDeps` picks only `page` and `search`, and the `loader` calls `fetchCharacters({ page, signal: abortController.signal, name: search })`. `fetchCharacters` was refactored to take one options object; type-check caught the stale call site. `pendingComponent: Loader` (`<output>Loading...</output>`) and `errorComponent: ErrorComponent` (typed `ErrorComponentProps`, narrows `error` via `instanceof Error`, then string, then a fallback; `role="alert"`). `Home` reads typed data with `getRouteApi('/').useLoaderData()`, renders the names with stable keys, and shows "No characters found" when `results` is empty.
- **Options considered:** Route option values: element (`<Loader />`) vs component reference (`Loader`). Loading indicator semantics: `<div role="status">` vs `<output>` (lint rule `jsx-a11y/prefer-tag-over-role`).
- **Decision & justification:** Component references, because "the route expects a component; TanStack Router passes `error` in itself." Chose `<output>` over `<div role="status">`: "it's the native HTML5 aria-live element for screen readers" (implicit `role="status"`, polite live region).
- **Concepts explained:** JSX element vs component; the router renders route components and injects props; reading TS syntax errors (`;` vs `,` in object literals and function bodies); `role="status"` / `role="alert"`; testing loading and error states with DevTools throttling. The current unit test passes only because it hits the real API; student identified that `fetchCharacters` is what to replace with a mock (`vi.mock` / `vi.mocked`), deferred to the testing-strategy step.
- **TODO (from list loader step):** CSS spinner as planned (keep readable text); is "No characters found" a heading or a message; commit; next are the pagination controls; the testing-strategy decision is pending.

## 2026-12-21 — Pagination design (Feature 3)

- **Did:** Settled the design of the pagination controls before writing them (no code yet).
- **Options considered:** `<Link>` with `search` vs `<button>` + `navigate`; object vs `prev => …` function form of `search`; boundary handling (hide, disable, or render plain text; `<a>` has no native `disabled`); out-of-range pages (`?page=999`) vs no-match search, which both return a 404 that becomes the same empty response; pagination inline in `Home` vs a separate component. Reading: TanStack Router docs, Navigation (`Link` with `search`, `useNavigate`) and Search Params.
- **Decision & justification:**
  - **Links**: "pagination describes a page state that can be shared, and links add native browser features" (open in a new tab, URL on hover).
  - **Function form** `search={(prev) => ({ ...prev, page: … })}` so `search` is kept while only `page` changes.
  - **Boundaries**: Prev/Next use the TanStack `Link` `disabled` prop on page 1 and on the last page.
  - **Any 404** (no search match or a page out of range) shows the same empty state; the pagination is hidden by an early return when `pages === 0`. The student first wanted the pagination shown on `?page=999`, then accepted that this contradicts `pages: 0` and that both cases are indistinguishable at the fetch layer.
  - **Separate `Pagination` component**: "it contains isolated logic (boundary checks, search params); `Home` focuses on layout and data loading; dividing simplifies unit-test coverage of pagination."
- **Concepts explained:** `Link` serializes search params itself (no manual `URLSearchParams`); an arrow function returning an object literal needs `({ … })`; `<a>` has no native `disabled`, so verify what `Link disabled` renders (`href`, `aria-disabled`).
- **TODO:** Build `Pagination`; check the disabled link's DOM and keyboard behaviour; then the search input in the header (Feature 5).

## 2026-12-21 — Pagination component built; detail stays open on page change

- **Did:** Student built `src/components/Pagination/Pagination.tsx`: props `page` and `pages` come from `Home`; it returns early when `pages < 1`; it renders `<nav aria-label="Pagination">` with Prev/Next as `<Link to="." search={(prev) => ({ ...prev, page: … })}>` and TanStack `Link` `disabled` at the boundaries, plus "Page X of Y". `Home` reads `page` via `getRouteApi('/').useSearch()`, which removed a circular import of `indexRoute` from `router.tsx`. On empty results, "No characters found" becomes the page `<h1>`. Fixed during review: a copy-paste `aria-disabled={isLastPage}` on Prev.
- **Options considered:** Props from `Home` vs `Pagination` reading search params itself. For an open detail when the page changes: close it (link to the list route) vs keep it open (`to="."`). `aria-current` on the "Page X of Y" text: keep vs remove.
- **Decision & justification:**
  - **Props from `Home`**: "easier to test without a TanStack wrapper for every test, and simpler to reuse."
  - **The detail stays open when the page changes** (this **changes** the earlier URL-schema decision, "changing the page closes an open detail"). Student: "I'm going to put the `Outlet` in `Home`; I had planned to put it on the same level as `Home` when I decided to close it." The detail can therefore show a character that isn't on the visible page.
  - **Remove `aria-current`**: "there is no list of pages in this case."
- **Concepts explained:** Circular imports and why `getRouteApi` avoids them; `to="."` resolves to the current route (so from `/5` it stays on `/5`); `aria-current` marks the current item within a set of related items; a live region (e.g. `<output>`) is what would announce "Page X of Y" changes.
- **TODO:** Remove `aria-current`; commit; be ready to give the user-facing reason for keeping the detail open; next is the header search (Feature 5).

## 2026-12-21 — Header search design (Feature 5)

- **Did:** Settled the header search design (no code yet).
- **Options considered:** Search on each keystroke (debounced ~300 ms) vs on submit; a `<form>` with `onSubmit` vs a loose input; controlled vs uncontrolled input; whether the input reflects `search` from the URL; where a submit navigates from `/`, `/$id` and `/about` (always `/` vs keep the current path); how to clear the search; accessible name (`<label>` vs `aria-label`, `<search>` / `role="search"`). Reading: TanStack Router docs, Navigation (`useNavigate`, `useMatchRoute`); React docs on `<form>`, `<input>`, controlled vs uncontrolled.
- **Decision & justification:**
  - **Submit with a button**, not debounced typing: "input + button for better performance"; a debounce still fires a request per pause.
  - **`<form onSubmit>`**: "it supports sending form data on submit, also by pressing Enter in the input"; the page reload is prevented in the handler.
  - **Uncontrolled input**, read on submit: "a controlled input needs extra state synchronization after Back; uncontrolled avoids extra state, handlers and typing." Corrected along the way: controlled vs uncontrolled doesn't change the number of requests (only navigation triggers the loader).
  - **The input reflects the URL `search`**: "visible state matching the URL is a requirement". Student's plan: `defaultValue` (applied only on mount) plus a `key` that changes with the search, so the input remounts on Back/Forward.
  - **Submit always navigates to `/` with `page=1`**, closing an open detail: "keep my first plan." Chosen over keeping the current path for the list or detail.
  - **Clearing**: an explicit reset button or link; an empty submit also shows the full list, because `validateSearch` turns a blank `search` into `undefined`.
  - **Visible `<label>`**: "it helps both sighted users and screen readers."
- **Concepts explained:** Requests come from navigation, not from re-renders; `defaultValue` applies only on mount; changing `key` remounts a component; using both `<label>` and `aria-label` makes `aria-label` override the visible label; `<search>` / `role="search"` landmark.
- **TODO:** Build the search form in the header; consider a `<search>` landmark; reset control; check direct visits to `/?search=rick` and Back/Forward.

## 2026-12-21 — Header search built (Feature 5)

- **Did:** Student built `src/components/Search/Search.tsx` and rendered it in the root layout header. A `<search>` landmark wraps a `<form onSubmit>` with a visible `<label>` ("Search characters"), an uncontrolled `<input type="search" name="query">` with `defaultValue={search ?? ''}` and `key={search ?? ''}`, a submit button and a Reset button. Submit calls `preventDefault()`, reads and trims the value via `FormData`, then `navigate({ to: '/', search: { search: query || undefined, page: 1 } })`. Reset navigates to `/` with `page: 1` and no search. The current search is read with `useSearch({ strict: false })`, so the header works on `/about` and the 404 page too.
- **Options considered:** `as SearchParams` cast plus a hand-written interface vs the router-inferred type of `useSearch({ strict: false })`; object vs `prev => …` form of `search` for an "always reset" navigation.
- **Decision & justification:** Removed the cast and the duplicate interface (the router already infers a merged, all-optional search type). Object form, because the search always lands on `/?page=1&search=…` regardless of the previous params.
- **Concepts explained:** `strict: false` on route hooks used in layouts rendered on every route; casts duplicating inferred types can drift out of sync; `<search>` landmark.
- **TODO:** Commit; next is the detail route (Feature 4); the testing-strategy decision is pending (the unit test still hits the real API).

## 2026-12-21 — Detail route design (Feature 4)

- **Did:** Settled the design of the detail view (no code yet). Checked the API: `/api/character/5` returns a `CharacterResult`; `/api/character/99999` returns `404 {"error":"Character not found"}`.
- **Options considered:** Where `notFound()` is thrown (API module vs route loader); where a 404 appears (detail pane vs whole page; `notFoundComponent` per route, `notFoundMode`); id validation (`Number(...)` vs a regex; in `params.parse`); a malformed id (`/abc`) vs a well-formed but unknown id (`/99999`) against Feature 7; detail-only `pendingComponent`; open/close links and their `search`; layout when a detail is open. Reading: TanStack Router docs, Path Params (parsing), Not Found Errors, Data Loading.
- **Decision & justification:**
  - **The API module only reports "not found"; the `/$id` loader throws `notFound()`**: "the API module should just report not found and let the loader translate it"; also "easier to unit-test with `vi.fn()`."
  - **`/99999?page=1`**: the list stays visible and "not found" shows in the detail pane.
  - **`/abc`**: the global 404 page. After weighing Feature 7 ("any unknown route shows a 404 page"): "according to the task, throw notFound for the entire page, not just the detail pane."
  - **id validation** with `/^[1-9]\d*$/` in `params.parse`, "because it guarantees only clean, positive integer strings pass", and it converts the id to a number so `useParams()` returns a typed `id`.
  - **A `pendingComponent` on the detail route only**: the rest of the page stays visible while the detail loads.
  - **Open**: each item `Link` keeps the current `page`/`search` and adds the `id` to the path. **Close**: a `Link` to `/` that keeps the current `page`/`search`.
  - **Layout**: no detail selected means the list takes the full width; with a detail open, the list and detail split 50/50.
- **Concepts explained:** Keeping router concerns (`notFound`) out of the API layer; nearest `notFoundComponent` vs the root one (`notFound({ routeId: rootRouteId })`); `params.parse` for typed params; `Number(...)` accepts `'1e3'` and `' 5 '`; `<Outlet />` renders nothing when no child matches; `useMatchRoute` / `useChildMatches` to detect an open detail.
- **TODO:** Confirm the `search` form for the close link (it must keep the current values); decide how `Home` detects an open detail for the layout; build the `fetchCharacter(id)` API function, the `/$id` route, `CharacterDetail`, and the layout CSS.

## 2026-12-21 — Detail route built; pathless `_home` layout

- **Did:** Student added `src/api/fetchCharacter.ts` (returns `CharacterResult`, or `null` on 404, and throws on other failures). The list's `validateSearch`/`loaderDeps`/`loader`/`pendingComponent`/`errorComponent` and `Home` moved from the index route onto a new **pathless layout route** (`id: '_home'`); the index route `/` and `characterRoute` (`$id`) are its children. `characterRoute` has `params.parse` with `/^[1-9]\d*$/u`, which throws `notFound({ routeId: rootRoute.id })` for malformed ids (global 404); its loader throws `notFound()` when `fetchCharacter` returns `null`; it has its own `pendingComponent: Loader` and `notFoundComponent: CharacterNotFound`. `CharacterDetail` reads typed loader data via `getRouteApi('/_home/$id')`, shows the attributes in a `<dl>`, and closes with a `Link` to `/` that keeps `page`/`search`. List items in `Home` are `Link`s to `/$id` that keep `page`/`search`, and `Home` renders `<Outlet />`. A close `<button>` + `navigate` was replaced with a `Link`, per the earlier decision.
- **Options considered:** `$id` as a child of the index route vs a pathless layout route that is the parent of both; `id` as a string vs a number.
- **Decision & justification:** Pathless layout. Student: "the index route is a strict leaf node that only matches when the URL ends at that exact path, so nesting `$id` under it violates the rules. A pathless route with `id: '_home'` adds nothing to the URL; it adds a shared parent wrapper in the component tree that holds `Home` and the `Outlet` for both child routes." `id` type: currently a string ("to avoid extra conversion, because params arrive as a string"); the student is reconsidering a number because the API uses numbers, so the final choice is pending.
- **Concepts explained:** Index routes are leaves; pathless (layout) routes; `params.parse`/`stringify`; `'5' === 5` is false, so the type matters when the route id is compared with API ids; `<dl>`/`<dt>`/`<dd>` for label/value pairs.
- **TODO:** Final string vs number `id` decision, and remove the commented-out `stringify`; drop the `page || 1` fallback; the 50/50 layout (`useChildMatches`/`useMatchRoute` + CSS); `pnpm format:fix`; check `/abc`, `/99999` and Slow 3G in the browser; commit.

## 2026-12-21 — Detail: numeric id and the close link

- **Did:** `params.parse` now returns `{ id: Number(params.id) }` after the regex check and `stringify` returns `String(id)`; the loader passes `id` straight to `fetchCharacter({ id: number })`; list links pass `params={{ id: character.id }}`. The close link is `<Link from="/$id" to="/" search={(prev) => prev}>`, which keeps the current `page`/`search` with no fallback. `Home` moved to `src/pages/Home/` with `Home.module.css` (flex container, list and detail columns); global `src/styles.css` (reset + `.container`) is imported in `App`.
- **Options considered:** `id` as a string (no conversion from the URL) vs a number (matches the API's ids, and comparisons like `'5' === 5` stay correct). Close link: object `search` with a fallback vs `from` + `prev => prev` / `search={true}`.
- **Decision & justification:** Number. Student: "it only needs to be a string for the router params, so I convert at that boundary and keep it a number, as the API returns it." `from="/$id"` gives `prev` the route's typed search, so `page` is never `undefined` and the fallback isn't needed.
- **Concepts explained:** `parse`/`stringify` as the single conversion boundary; why a `Link` without `from` sees a merged all-optional search type; CSS Modules class hashing vs global classes.
- **TODO:** Finish the 50/50 layout (equal flex columns; handle the empty detail wrapper via CSS `:empty` or `useChildMatches`); decide whether the global `list-style-type: none` is intended; commit; then About content (Feature 6), the testing-strategy decision, E2E and deploy.

## 2026-12-22 — Unit-testing strategy (Feature 8)

- **Did:** About page now has a description, the RS School React course link and the author's GitHub link (Feature 6). Settled the unit-testing strategy (no tests yet).
- **Options considered:** What to test (`validateSearch`, `fetchCharacters`/`fetchCharacter`, `Search`, `Pagination`, routing, `ErrorComponent`); rendering route-aware components via a shared memory-history router helper vs testing pure components in isolation; mocking via `vi.mock` of API modules, `vi.stubGlobal('fetch', vi.fn())`, or MSW. Reading: `docs/README.md` (Vitest, RTL), Vitest docs (Mocking modules and globals), TanStack Router `createMemoryHistory`.
- **Decision & justification:**
  - **Priority** `validateSearch` → `fetchCharacters`/`fetchCharacter` → `Search` → `Pagination` → routing → `ErrorComponent`: "the first four hold custom edge-case and URL-state logic that breaks silently."
  - **A shared `renderWithRouter` helper** (`createMemoryHistory` + `RouterProvider`) for anything rendering `<Link>` or using router hooks.
  - **Combined mocking:** `vi.stubGlobal('fetch', vi.fn())` to unit-test the 404 and error handling inside the fetch functions; `vi.mock` of the API modules in component and route tests "to keep component specs fast and concise". No MSW.
- **Concepts explained:** Components using `Link` need router context; a router built from the real `routeTree` runs the real loaders, so API mocks must be set up before rendering; inline `validateSearch` / `params.parse` must be extracted to be unit-testable directly.
- **TODO:** Extract the search validation (and the id check) into importable functions; write the `renderWithRouter` helper; replace the `App.test.tsx` smoke test that hits the live API; reach ≥ 80% statements (`pnpm coverage`); lint fix in `About.tsx` (`'` → `&apos;`); 50/50 layout classes; then decision B (E2E).

## 2026-12-22 — First unit tests and a router test helper

- **Did:** Extracted `validateCharacterSearch` and `parseCharacterId` into `src/utils/` (used by `router.tsx`). Added tests: `validateCharacterSearch.test.ts` (`it.each` table: missing, `abc`, `-3`, `2.7`, `2`, blank search, `rick`); `fetchCharacters.test.ts` and `fetchCharacter.test.ts` with `vi.stubGlobal('fetch', vi.fn())` (200 + URL with/without `name`, 404 → empty result / `null`, 500 → throws); `Search.test.tsx` (input reflects URL, trimmed submit → `/` with `page: 1`, blank submit → `search: undefined`, Reset). Added `src/test/renderWithRouter.tsx`: a memory-history router that wraps a given element in a throwaway route tree (or uses the real `routeTree`), `defaultPendingMinMs: 0`, and `await router.load()` before `render`. 19 tests pass; statements at 84%, partly from the old `App.test.tsx` hitting the live API.
- **Options considered:** n/a: implementation of the logged testing strategy.
- **Decision & justification:** Implements the earlier strategy. Student's explanation of the helper: router hooks (`useNavigate`, `useSearch`) need a `RouterProvider`; the throwaway tree isolates `Search` so mounting it doesn't run `homeLayoutRoute`'s `fetchCharacters` loader; `await router.load()` is needed because matching, search validation and loaders resolve asynchronously, so without it `getBy*` would run before the component is mounted; `defaultPendingMinMs: 0` removes the artificial minimum pending time per navigation. Student found that no current test needs the `$` route or the element-or-options overload, and chose to remove the overload (YAGNI).
- **Concepts explained:** `pendingMinMs` (minimum time a pending component stays visible once shown, default 500 ms); test helpers inflate coverage unless excluded; coverage earned through live network calls isn't reliable; `rootRouteId` constant instead of `'__root__'`; casting partial fixtures in tests is a trade-off to defend.
- **TODO:** Simplify `renderWithRouter` (overload, and the `$` route if unused); exclude `src/test/` from coverage; replace `App.test.tsx` with routing tests using `vi.mock` for the API modules (`/`, `/5`, `/99999`, `/abc`, `/about`); `Pagination`, `ErrorComponent` and `parseCharacterId` tests; `u` flags and splitting the long `describe` in `Search.test.tsx`; `pnpm format:fix`; commit.

## 2026-12-22 — Unit tests complete (Feature 8)

- **Did:** `renderWithRouter` simplified (single signature; optional real `routeTree`; no `$` route). `App.test.tsx` replaced with routing tests against the real `routeTree`, mocking `fetchCharacters`/`fetchCharacter` via `vi.mock` with fully typed fixtures: `/?page=1` lists the names; `/5?page=1` shows the list and the detail `<h2>`; `/99999` (mocked `null`) shows the list plus "Character not found."; `/abc` shows the heading matching `/404|not found/` and calls no API; `/about` shows the course link. Added `ErrorComponent.test.tsx` (`Error`, string, unknown fallback; `role="alert"`) and `Pagination.test.tsx` (empty → nothing rendered; Prev/Next `aria-disabled` at the boundaries; Next keeps `search`). Fetch mocks use `() => Promise.resolve(...)`. Result: 30 tests, 99% statements, no live network. An accidental overwrite of `Pagination.tsx` with test code was restored from the last commit with `git restore`.
- **Options considered:** Weak vs specific assertions: `/abc` asserting any `<h1>` (would pass on the list page) vs the 404 heading by name; "at least two Jerry Smith texts" vs the detail `<h2>` by role.
- **Decision & justification:** Student strengthened both assertions so the tests fail when the behaviour is wrong.
- **Concepts explained:** A test must be able to fail for the right reason; targeting elements by role and name; the Pagination test confirmed that TanStack `Link disabled` renders `aria-disabled="true"`; commit often (the overwrite was only recoverable because the component had been committed).
- **TODO:** `pnpm format:fix` and commit; optionally split the four long `describe` callbacks (lint warnings); E2E decision (B); 50/50 layout CSS; deploy.

## 2026-12-22 — E2E scope and structure (Feature 9)

- **Did:** Settled the Playwright strategy (no specs yet).
- **Options considered:** Extra journeys beyond the required ones (direct `/5?page=2`, `/99999`, `/about`, Back/Forward); inline locators vs a page-object helper; live API vs `page.route()` mocks; `getByRole`/`getByLabel` vs test ids vs CSS selectors. Reading: `docs/README.md` (Playwright), Playwright docs (Locators, Page Object Models, Mock APIs).
- **Decision & justification:**
  - **Journeys:** the required ones (paginate, open/close a detail, search, 404) plus **Back/Forward**: direct `/5?page=2`, `/99999` and `/about` are already covered by the unit tests, "whereas real browser history navigation is the one user journey a real browser proves best."
  - **Page object** (`goto()`, `search()`, `nextPage()`, `openCharacter()`): "at least 3–4 specs will search, paginate or open a character, so a button change only requires editing one place."
  - **Live API with structural assertions** rather than hard-coded names: the URL becomes `page=2`; page 2's first name differs from page 1's; every result of a "rick" search contains "rick" (case-insensitive); the opened detail heading matches the clicked name.
  - **`getByRole` / `getByLabel`**: "they survive CSS/DOM refactors without adding `data-testid` to production markup, and they verify accessible labels and roles automatically."
- **Concepts explained:** Live-API flakiness and Playwright `retries`; web-first assertions (`await expect(...)`) retry until they pass or time out; after Back/Forward, also assert the search input and list match the URL.
- **TODO:** Write `e2e/` page object and specs; replace the smoke spec; run `pnpm e2e` headless against the build.

## 2026-12-22 — E2E specs (Feature 9)

- **Did:** Student wrote `e2e/pages/CatalogPage.ts` (role/label locators: search input, Search/Reset buttons, results list items via `getByRole('list', { name: /characters/ })`, Prev/Next, detail `<h2>`, Close; actions `goto`, `search`, `nextPage`, `prevPage`, `openCharacter`, `close`) and five specs: `pagination` (`/` and `/?page=abc` become `?page=1`; Next/Prev change the list and the URL), `detail` (open from page 2, the heading matches the clicked name, the URL is `/<id>?page=2`, Close keeps `page=2`), `search` (`search=Rick&page=1`, every result contains "rick"), `history` (after two searches, Back/Forward keep the URL, search input and list in sync), `not-found` (`/abc` shows the 404 heading, "Return to Home" leads to `/?page=1`). Added `aria-label="Characters"` to the results `<ul>` so it has an accessible name. 7/7 pass headless against `pnpm build && pnpm preview`, using the live API with structural assertions.
- **Options considered:** CSS `main ul > li` vs a role-based list locator; regex `/page=1/` (also matches `page=10`) vs `searchParams.get('page') === '1'`.
- **Decision & justification:** Role-based list locator via an accessible name, consistent with the logged locator decision and better for screen-reader users; exact `searchParams` checks. The student verified in the browser that `/` becomes `/?page=1`, and turned that into an assertion.
- **Concepts explained:** An accessible name on a `<ul>` enables `getByRole('list', { name })`; strict URL assertions; with a pending loader, the old UI stays visible until data arrives, so wait for the new content before reading `count()`.
- **TODO:** Make `search.spec` wait for the new results before `count()`; delete `e2e/example.spec.ts`; commit; 50/50 layout CSS; optional: split the long `describe` blocks (lint warnings); deploy with SPA fallback; PR into `routing` with the live link.
