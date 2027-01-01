# Decision log — Mini-shop (Task 3)

## 2026-12-23 — State library choice

- **Did:** Compared Redux Toolkit and Zustand criterion by criterion; no code written yet.
- **Options considered:** Redux Toolkit vs Zustand. Criteria: structure vs boilerplate, selective subscriptions, immutability model, tooling/persistence middleware, testing and store reset. Reminded of the pairing with Task 4 (Redux → RTK Query, Zustand → TanStack Query). Reading: `docs/state-management.md` (Theory, Questions to weigh), React Redux `useSelector` equality docs, Zustand `useShallow`, RTK Immer reducers, Zustand updating state, RTK `configureStore` / redux-persist usage, Zustand `devtools` / `persist`, Redux "Writing tests", Zustand "Testing".
- **Decision & justification:** Zustand — "it provides freedom and less code, built-in persist for localStorage, resets store for tests with `__mocks__` without needing a wrapper."
- **Concepts explained:** selectors re-run on every store change and re-render only when the selected value changes (`Object.is`); new object/array from a selector forces re-renders → `shallowEqual` / `useShallow` or select primitives separately; Immer drafts (RTK) vs `set` with new references (Zustand), mutation in place breaks change detection; RTK immutability check is dev-only; DevTools default-on (RTK) vs opt-in middleware (Zustand); rehydration always happens — sync storage (`localStorage`) rehydrates before first render (no empty-cart flash), async storage after (hence `PersistGate` / `hasHydrated()`); reducer tests as pure functions vs `getState()`/`setState()`; fresh store per test vs resetting a singleton via `__mocks__` + `vi.mock('zustand')`.
- **TODO:** Install Zustand; decide store shape / slices next.

## 2026-12-23 — Store shape

- **Did:** Planned the cart store shape; no code written yet.
- **Options considered:** products in store vs in the component; cart item as `{ id, quantity }` reference vs product snapshot `{ ...product, quantity }`; `CartItem[]` vs `Record<number, CartItem>`; stored vs derived totals; full vs partial persistence (`partialize`). Reading: Zustand TypeScript guide, `persist` → `partialize`, React "Choosing the state structure".
- **Decision & justification:**
  - Store holds only the cart; products live in the product list component — "products fetch are being defined in Task 4."
  - Cart item = product snapshot + quantity — survives reload without waiting for the API; refresh the snapshot when a fresh API response differs.
  - `Record<number, CartItem>` — "makes every action an instant O(1) and prevents duplicate entries for the same id by design."
  - `totalPrice` / `itemCount` derived via selectors — "storing them creates redundant state."
  - Actions: `addItem`, `updateQuantity`, `removeItem`, `clearCart`. Selectors: cart badge (total count), product card (single item quantity), cart total, cart item list with `useShallow`.
  - Persist only the cart items — "functions cannot be serialized to JSON anyway."
- **Concepts explained:** server data vs client state; redundant/derived state; O(1) keyed lookup; `partialize`.
- **TODO:** Open questions under review — display order of a numeric-keyed `Record`; behaviour of `updateQuantity` at 0; which price wins when snapshot and API differ.

## 2026-12-23 — Store shape: edge cases

- **Did:** Resolved the open store-shape questions; no code written yet.
- **Options considered:** order — rely on key order vs add ordering data; quantity 0 — remove / refuse / keep a zero row; price conflict — keep snapshot price vs update to fresh price (with or without notice).
- **Decision & justification:**
  - Order: each cart item gets an `addedToCartAt` timestamp; the list is sorted by it, since a numeric-keyed `Record` iterates in ascending key order, not insertion order.
  - Quantity: setting 0 keeps the row with quantity zero; negative quantities are not allowed. Removal goes through `removeItem`.
  - Price conflict: the cart takes the fresh API price and the user sees a message that it changed.
- **Concepts explained:** integer-key iteration order in JS objects.
- **TODO:** Decide how negative input is handled (ignore vs clamp to 0); where the "price changed" notice lives; write the store (student).

## 2026-12-23 — Cart store implementation (`src/store/store.ts`)

- **Did:** Student wrote the Zustand cart store with `persist` (`name: 'products-cart'`, `partialize` → items only), `Record<number, CartItem>` items, actions `addItem`, `removeItem`, `updateQuantity`, `clearCart`, and plain selector functions (count, total, single-item quantity, list sorted by `addedToCartAt`). Iterated through reviews: fixed module-level hook calls, in-place `.sort()` on store state, crash on missing item lookup, wrong `updateQuantity` arithmetic, array initial state, O(n) lookup on a `Record`.
- **Options considered:** selector style — inline / named selector functions / custom hooks (criteria: reuse, testing without React, encapsulation of store shape); `updateQuantity` — `'add' | 'remove'` vs numeric delta vs absolute value; `addItem` — caller builds `CartItem` vs store builds it from a `Product`; negative quantities — ignore vs clamp. Reading: Zustand auto-generating selectors, practice with no store actions, TypeScript guide (middlewares).
- **Decision & justification:**
  - Plain `selectX` functions — "keep selectors reusable, testable without React, composable with wrappers like `useShallow` without duplicating logic."
  - `updateQuantity(id, delta)` — "a numeric delta handles step changes or bulk updates with a single addition without branching on string flags." Result clamped to 0 with `Math.max`.
  - `addItem(product)` builds the `CartItem` in the store — "centralizes cart data and keeps components simpler without CartItem data." Repeat add increments quantity by 1.
- **Concepts explained:** hooks only inside render (module-level calls throw); `Array#sort` mutates in place, `Object.values` returns a new array; selectors returning new arrays need `useShallow`; delta vs absolute semantics; `lib` target and ES2023 `toSorted` typings; optional parameters in function types.
- **TODO:** `addItem` type still declares an unused `quantity` param; formatting (`pnpm format:fix`); decide on `no-array-sort` warning (keep vs ES2023 + `toSorted`).

## 2026-12-23 — Minimal UI plan

- **Did:** Chose to build a minimal UI before unit tests, to see the store working; planned data source and component tree. No UI code yet.
- **Options considered:** order — store tests first vs minimal UI first; data source — FakeStore API vs local `products.json` (criteria: loading/error handling, external dependency, Task 4 replacement, E2E stubbing). Reading: React "Synchronizing with Effects → Fetching data", FakeStore API docs.
- **Decision & justification:**
  - Minimal UI first — student preferred to see the store working in the browser.
  - FakeStore API — "for real loading/error/success states."
  - Tree: `ProductList` holds fetched products + loading/error; `ProductCard` → `addItem`, `selectCartItemQuantity`; `Header` cart badge → `selectCartItemsCount`; `Cart` → `selectSortedList` + `useShallow`, `removeItem`, `updateQuantity`; `CartSummary` → `selectCartTotalPrice`, `clearCart`.
- **Concepts explained:** which components re-render on one quantity change; `useShallow` compares array elements by reference, so a replaced item object still re-renders the list; per-row subscriptions.
- **TODO:** Decide whether to split `Cart` into per-item rows that subscribe individually; router, theme, styling later.

## 2026-12-23 — Cart re-render granularity

- **Did:** Analysed which components re-render on a single quantity change; designed a fine-grained alternative. No code yet.
- **Options considered:** A — build fine-grained from the start (`Cart` selects sorted ids with `useShallow`, `CartRow` selects its item by `id`); B — start with a plain `Cart` mapping full items, refactor later and measure with React DevTools Profiler.
- **Decision & justification:** B — "to measure before/after."
- **Concepts explained:** parent re-render re-renders all children by default; `useShallow` compares array elements by reference, so a replaced item object triggers a re-render while primitive ids compare by value; `Cart` subscribing to ids re-renders only on add/remove/clear, `CartRow` re-renders only for its own item.
- **TODO:** After the plain `Cart` works, profile it, refactor to ids + `CartRow`, profile again, and record the result (evidence for the Context-vs-store rationale).

## 2026-12-24 — `ProductList` fetching plan

- **Did:** Planned `ProductList` state, effect cleanup, error handling and response typing. No code yet.
- **Options considered:** state — separate `useState` flags vs one discriminated union; cleanup — `ignore` flag vs `AbortController`; response typing — `as Product[]` (no runtime check) vs hand-written type guard vs schema library (Zod/Valibot, `z.infer`). Reading: React "Fetching data in effects", MDN "Checking that the fetch was successful".
- **Decision & justification:**
  - One status union (`loading` / `error` / `success`) — "only a single status can exist at a moment."
  - `AbortController`, `controller.abort()` in the effect cleanup.
  - Check `response.ok` and switch to the error status on failure.
  - Hand-written type guard — "response is an array of objects with primitives, so a guard avoids additional dependencies and bundle size."
- **Concepts explained:** discriminated-union narrowing; setState after unmount is ignored in React 18+ — real risks are race conditions and StrictMode double effects; abort makes `fetch` reject with `AbortError`; `fetch` resolves on 4xx/5xx and rejects only on network failure.
- **TODO:** Decide how `AbortError` is distinguished from real failures; whether the error variant carries `products`; guard must also validate nested `rating`.
- **Follow-up (2026-12-24):** Abort is ignored via `error.name === 'AbortError'` or `signal.aborted` → return without setting state. The error variant carries only a message ("Failed to load products"), no `products`. Still open: whether the guard validates nested `rating`.

## 2026-12-25 — `ProductList` implemented

- **Did:** Student wrote `api/fetchProducts.ts` (`response.ok` check, guard validation), `guards/productsGuard.ts` (`isProduct` incl. nested `isRating`, `isProductArray`), `hooks/useProducts.ts` (discriminated-union state starting at `loading`, `AbortController` cleanup, abort ignored via `signal.aborted`), `ProductList` / `ProductCard`, and a static "Mini-shop" `<h1>` in `App` so the smoke test passes. First draft used three `useState`s + `idle`; after review it was brought back in line with the logged union decision (removed the idle flash and impossible state combinations).
- **Options considered:** — (implementation of the 2026-12-24 plan)
- **Decision & justification:** As logged on 2026-12-24; guard validates nested `rating`.
- **Concepts explained:** first-render fallthrough with an `idle` state; impossible states with separate flags; `no-shadow`; why `.every(fn)` passes extra args (`map(parseInt)` pitfall); `role="status"` / `role="alert"` vs headings.
- **TODO:** wire "Add to cart" to the store; guard does not check `category` though it is rendered; unused `Status` type; lint warnings (`max-lines-per-function`, `no-array-sort`, `no-array-callback-reference`); unit tests currently hit the real API.

## 2026-12-25 — Store connected to UI + status semantics

- **Did:** `ProductCard` selects `addItem` and `selectCartItemQuantity(product.id)`, button `type="button"`, shows "In cart: N". Verified manually that quantity survives a reload (`persist`). Guard now checks `category`. Loading state rendered as `<output>` (implicit `role="status"`), error as `<div role="alert">`.
- **Options considered:** loading element — `<output>` vs `div` + `aria-live` vs disabling `prefer-tag-over-role`; error element — `<output role="alert">` vs a neutral element with `role="alert"`. Reading: MDN `<output>`.
- **Decision & justification:** `<output>` for loading, neutral `<div role="alert">` for error — "`output` has an implicit `role='status'` for polite updates, whereas errors require an explicit `role='alert'` on a container, because HTML has no native alert element." (Justification initially owed, provided by student the same day.)
- **Concepts explained:** implicit ARIA roles; `no-redundant-roles`; action selectors are stable references, so selecting `addItem` doesn't re-render the card.
- **TODO:** remaining lint warnings; commit UI work; next: Cart + CartSummary or Header badge.

## 2026-12-25 — Cart + CartSummary plan

- **Did:** Chose Cart + CartSummary as the next step (full cart loop) over the Header badge; planned UI details. No code yet.
- **Options considered:** placement (temporary, until Feature 4 flyout/navigation); empty state; − button at 0 (enabled no-op vs disabled); accessible names for per-row buttons (`aria-label`); money display (raw floats vs `Intl.NumberFormat` currency, shared location).
- **Decision & justification:**
  - Cart + CartSummary first — completes the remove / change quantity / clear / total loop.
  - Rendered before the product list in `App` for now.
  - Empty state text: "Cart is empty".
  - − button disabled at quantity 0.
  - Per-row buttons get product-specific `aria-label`s (e.g. `add 1 ${title} to cart`).
  - Shared `utils/formatPrice.ts` used across the app.
- **Concepts explained:** floating-point sums (`0.1 + 0.2`); `Intl.NumberFormat` currency style; accessible names for repeated controls; `useShallow` import path.
- **TODO:** implement; later move Cart into the Feature 4 flyout.

## 2026-12-25 — Cart + CartSummary implemented

- **Did:** Student wrote `utils/formatPrice.ts` (module-level `Intl.NumberFormat` USD, non-finite → 0), `Cart` (`useShallow(selectSortedList)`, +/−/Remove with product-specific `aria-label`s, − disabled at 0, "Cart is empty"), `CartSummary` (total + Clear cart), and switched `ProductCard` price to `formatPrice`. Verified the full cycle manually in the browser (add, +/−, 0, remove, clear, reload).
- **Options considered:** where Feature 4's item count lives — `CartSummary`, Header badge, or both.
- **Decision & justification:** Both — "badge gives the user the total items quantity number"; implemented as one `CartBadge` component that uses `selectCartItemsCount` once and is rendered in both the Header and `CartSummary`.
- **Concepts explained:** visible label text included in `aria-label` (label-in-name); passing selector functions directly instead of pass-through arrows.
- **TODO:** add count to `CartSummary` + Header badge; remove pass-through arrow in `CartSummary`; commit; take the "before" React Profiler baseline for the plain `Cart`.

## 2026-12-26 — Header + CartBadge

- **Did:** Student added `Header` (`<header>` outside `<main>`) and `CartBadge` (selects `selectCartItemsCount`), rendered in both `Header` and `CartSummary`; removed the pass-through selector arrow in `CartSummary`.
- **Options considered:** badge at 0 — show "0" vs hide.
- **Decision & justification:** Hide at 0 — "user doesn't need a notification if the cart is empty."
- **Concepts explained:** page landmarks; `return null` for intentional empty render; accessible name for a bare number; `aria-label` on a role-less `div` is unreliable; visually-hidden text pattern.
- **TODO:** badge accessible name; brand vs page `<h1>` ("Mini-shop" duplicated); `pnpm format:fix`; commit; report the "before" profile.
- **Follow-up (2026-12-26):** Badge got visually-hidden "Number of items in the cart" text (inline style; `clipPath` typo to fix, consider a reusable `.sr-only` class). Header brand renamed to "The best things"; `<h1>` "Mini-shop" stays in `main`. `return null` for the empty badge.

## 2026-12-26 — Re-render baseline ("before" profile)

- **Did:** Student profiled the plain `Cart` with React DevTools: 3 items in cart, clicked + on one item.
- **Result:** Re-rendered — `Cart` (whole list, rows are inline `<li>` so all re-render with it), `CartBadge`, `CartSummary` (total changed), and the `ProductCard` of that product (its quantity changed). Other `ProductCard`s and `ProductList` did not re-render.
- **Concepts explained:** each component re-renders only when its own selected value changes; inline rows inherit the parent's re-render; Flamegraph vs highlight view.
- **TODO:** refactor to sorted ids + `CartRow` and profile again ("after").

## 2026-12-26 — Fine-grained cart: ids + `CartRow` ("after" profile)

- **Did:** Added `selectSortedIds` (items sorted by `addedToCartAt`, mapped to ids); `Cart` subscribes to it with `useShallow` and renders `<CartRow key={id} id={id} />`; `CartRow` selects `s.items[id]` (O(1)) and returns `null` if the item was just removed. Removed the now-unused `selectSortedList`. Moved the global `styles.css` import to `main.tsx`; added reusable `.sr-only` class. Fixed along the way: indexing the sorted array by product id (wrong row / undefined), selecting the whole `items` Record (still re-rendered `Cart`, and didn't type-check as an array).
- **Options considered:** — (implementing option A from 2026-12-23 "Cart re-render granularity" after measuring B)
- **Decision & justification:** As logged — "to measure before/after."
- **Result (React Profiler, 3 items, + on one):** Before — `Cart` + all rows, `CartBadge`, `CartSummary`, that `ProductCard`. After — only that one `CartRow`, both `CartBadge`s, `CartSummary`, that `ProductCard`; `Cart`, the other rows, other `ProductCard`s and `ProductList` did not re-render.
- **Concepts explained:** `useShallow` on an array of primitive ids; `key` belongs on the element returned from `.map()`; composing selectors to avoid duplicated logic.
- **TODO:** decide on `no-array-sort` warning; commit.

## 2026-12-26 — `no-array-sort` lint warning

- **Did:** Closed the open question on the sort in `selectSortedIds`.
- **Options considered:** keep `.sort()` on the fresh `Object.values` array (safe, but leaves a lint warning) vs raise `lib`/`target` to ES2023 and use `toSorted()` (needs a tsconfig change and a browser-support check) vs copy + sort (flagged by `no-useless-spread`).
- **Decision & justification:** Keep the warning — "to avoid changing settings files."
- **Concepts explained:** —
- **TODO:** —

## 2026-12-26 — Context vs store: rationale (draft)

- **Did:** Worked through the Context-vs-store criteria using the before/after profile. No code yet.
- **Options considered:** theme in Context vs store; cart in Context vs store. Criteria: change frequency, number of readers, selective subscription (Context has none — every consumer re-renders on any value change). Reading: `docs/context-api.md` → Understanding Context API; React "Passing data deeply with context", `useContext` → optimizing re-renders.
- **Decision & justification (student's words):**
  - Frequency — "theme usually changes once per session; cart state changes constantly because every click on Add/Remove changes it."
  - Readers — "all components need theme to manage styles, but special components (Cart, CartSummary, CartBadge, ProductCard) need the cart."
  - Cart in Context — "state changes will cause all context consumers to re-render."
  - Theme re-rendering everything is fine — "all visible components need to be updated when the theme changes, so the entire screen switches colors simultaneously without visual tearing."
- **Concepts explained:** consumers vs non-consuming children of a provider; with `data-theme` + CSS variables most components restyle without reading the theme in React.
- **TODO:** refine point 2 (who actually reads the theme in React); Part 2 design decisions (value shape/memoisation, how applied, initial value/persistence, toggle placement, missing-provider behaviour); write the final rationale into README.md or CHANGELOG.md (Feature 6).

## 2026-12-26 — Theme Context design

- **Did:** Decided the ThemeContext design. No code yet.
- **Options considered:** value — `theme` only vs `{ theme, toggleTheme }`, memoised or not; applying — `data-theme` on `<html>` + CSS variables vs classes passed down; initial value — fixed light / `prefers-color-scheme` / `localStorage`; toggle placement and accessible name; `useTheme()` outside provider — default vs throw. Reading: React `useContext` → optimizing re-renders.
- **Decision & justification:**
  - `{ theme, toggleTheme }` memoised with `useMemo` — "so consumer components don't re-render if the parent provider re-renders for unrelated reasons."
  - `data-theme` on `<html>` (set in `useEffect`) + CSS variables — "so components don't even need to consume the context just to style themselves."
  - Initial value from `prefers-color-scheme`, fallback `'light'`; no `localStorage` — "avoiding extra complexity."
  - Toggle on the right side of the Header, dynamic `aria-label` ("Switch to dark mode" / "Switch to light mode").
  - `useTheme()` throws outside the provider — "missing providers fail fast during development."
- **Concepts explained:** memoised value needs a stable `toggleTheme`; lazy `useState` initialiser; first-paint flash before the effect runs.
- **TODO:** implement `ThemeProvider`, `useTheme`, toggle, CSS variables.

## 2026-12-27 — Theme Context implemented

- **Did:** Student wrote `context/ThemeContext.tsx`: `ThemeProvider` with lazy `useState(getInitialTheme)` (`matchMedia` guarded, fallback `'light'`), `useEffect` setting `document.documentElement.dataset.theme`, `useMemo` value `{ theme, toggleTheme }` with functional `setTheme` and deps `[theme]`; `useTheme()` throws outside the provider. CSS variables in `styles.css` for `:root`, `[data-theme="dark"]`, plus a `@media (prefers-color-scheme: dark)` fallback for first paint. Toggle in `Header` with dynamic `aria-label`. Provider wraps the tree in `App`.
- **Options considered:** — (implementation of the 2026-12-26 design)
- **Decision & justification:** As logged on 2026-12-26. Provider placed in `App`.
- **Concepts explained:** functional `setState` makes the memo depend only on `theme`; lazy initialiser runs once; `matchMedia` is absent in jsdom (the guard makes tests fall back to light); label-in-name (visible "Dark" inside "Switch to dark mode"); `color-scheme` for native controls.
- **TODO:** button text colour in dark mode; `color-scheme`; formatting; commit; Feature 6 written rationale.
- **Follow-up (2026-12-27):** Buttons use `color: var(--text)`; `color-scheme` set in light, dark and fallback blocks; removed SSR-only `typeof window` guard. Flagged drift between the two duplicated dark blocks (`--border`).

## 2026-12-27 — Feature 6: Context-vs-store rationale written

- **Did:** Student wrote the rationale as a `## Context-vs-store rationale` section in `README.md`, revised after review (corrected "theme isn't read in React" → "almost nothing reads it", added `Cart` as a reader, added before/after profile evidence, added an explicit conclusion).
- **Options considered:** location — `README.md` vs `CHANGELOG.md`.
- **Decision & justification:** `README.md`; content covers change frequency, readers, lack of selective subscription in Context vs store selectors, the measured before/after re-render result, and the conclusion (theme → Context, cart → Zustand store).
- **Concepts explained:** stating claims a reviewer can verify in code; answering the task FAQ "why not put the cart in Context?".
- **TODO:** optional — make the "cart in Context" consequence concrete (one + would re-render every cart reader incl. all `ProductCard`s); commit README.

## 2026-12-27 — Unit testing strategy

- **Did:** Chose to do unit tests (Feature 8) before the router / Feature 4 navigation; planned the strategy. No tests yet.
- **Options considered:** test levels (pure functions, store actions, fetching, components, theme); store isolation — `__mocks__/zustand.ts` auto-reset vs `setState` in `beforeEach`; `localStorage` and `data-theme` cleanup; `fetch` mocking — `vi.spyOn(globalThis, 'fetch')` / `vi.stubGlobal` / MSW; `matchMedia` stub per test vs global; fake timers for `addedToCartAt`; co-located vs `__tests__/`. Reading: Zustand Testing, Vitest Mocking, RTL query priority, coverage thresholds in `vite.config.ts`.
- **Decision & justification:**
  - Regression tests for quantity going negative and lookup of a product not in the cart.
  - Store isolation via the `__mocks__/zustand.ts` reset pattern (consistent with the state-library choice: "resets store for tests with `__mocks__` without needing a wrapper").
  - Clear `localStorage` before the store reset; reset `data-theme` globally.
  - Mock `fetch` in unit tests — "the best feature for unit tests"; exact API (`spyOn` vs `stubGlobal`) still to pick.
  - Stub `matchMedia` once in `vitest.setup.ts`; test both light and dark starting values.
  - Fake timers for `addedToCartAt`.
  - Tests co-located with the code; update `App.test.tsx` to intercept the network request.
- **Concepts explained:** test isolation for module-level stores, persisted storage and DOM attributes; jsdom lacks `matchMedia`.
- **TODO:** pick `spyOn` vs `stubGlobal`; how to override the global `matchMedia` stub per test for the dark case; fuller case list per layer to reach coverage; justification owed for co-location.
- **Follow-up (2026-12-27):**
  - `fetch`: `vi.stubGlobal('fetch', vi.fn())` — "MSW has a more expensive setup cost."
  - `matchMedia`: a `vi.fn()` with a default light-mode implementation assigned in a global `beforeEach` in `vitest.setup.ts`, overridden per test before `render` for the dark case.
  - `__mocks__/zustand.ts` at the project root (next to `node_modules`), `vi.mock('zustand')` in `vitest.setup.ts`; since resetting the store writes to `localStorage` again (via `persist`), `localStorage` is cleared after the store reset.

## 2026-12-28 — Test setup + store tests

- **Did:** Student added `__mocks__/zustand.ts` (auto-reset of every store + `localStorage.clear()` after the reset in `afterEach`), `vitest.setup.ts` (`vi.mock('zustand')`, `matchMedia` stub re-created in `beforeEach` with light default, `data-theme` cleanup, global `vi.useRealTimers()` in `afterEach`), added `__mocks__` to `tsconfig.json` `include`, and `src/store/store.test.ts` (9 tests total incl. App smoke): `addItem` new + repeat with fake time (keeps `addedToCartAt`), `removeItem`, `clearCart`, regressions (negative delta clamps to 0; missing id is a no-op checked by reference), selectors on a hand-built state. Removed the redundant manual store reset — tests still pass, proving the mock works. `store.ts` coverage 100%.
- **Options considered:** include `__mocks__` in tsconfig vs leave it unchecked; where to restore real timers; one vs two `localStorage.clear()` calls.
- **Decision & justification:** include `__mocks__` so the test helper is type-checked; real timers restored globally in `afterEach` so a failing assertion can't leak fake time; single `localStorage.clear()` after the store reset (per the earlier reasoning that the reset writes to storage).
- **Concepts explained:** proving a mock is active by removing the fallback; `toBe` vs `toEqual` for no-op updates; v8 text reporter hides fully covered files (check HTML report).
- **TODO:** coverage 59% stmts / 61% lines / 27% branches — below 80/80/50; `App.test.tsx` still hits the real API; `max-lines-per-function` on test `describe` blocks (split / accept / disable for tests); commit.

## 2026-12-28 — Pure-function and hook tests

- **Did:** `App.test.tsx` stubs `fetch` (`vi.stubGlobal`) and waits for the "Products" heading; `vi.unstubAllGlobals()` moved to the global `afterEach`. Added `guards/productGuards.test.ts` (`it.each` over every invalid field incl. nested `rating`, `null`, primitives, arrays), `utils/formatPrice.test.ts` (finite values incl. negative and thousands separator; `NaN`/`±Infinity` → `$0.00`), `hooks/useProducts.test.ts` (mocks `fetchProducts` with `vi.mock`; loading → success; `TypeError` / `Error` / non-Error messages; abort on unmount).
- **Bug found by tests:** `isProductArray` used `data.every(() => isProduct)` (introduced while fixing `no-array-callback-reference`) — returned the function (truthy), so every array passed validation. Fixed to `data.every((item) => isProduct(item))`.
- **Options considered:** —
- **Decision & justification:** —
- **Concepts explained:** a returned function reference is truthy; after `unmount`, `renderHook`'s `result.current` no longer updates, so a "state stays loading" assertion can't detect a missing abort guard; one `await Promise.resolve()` may not flush an async chain.
- **TODO:** coverage 76% stmts / 76% branches / 69% funcs / 79% lines — components (`CartRow`, `ProductCard`, `CartSummary`) and `ThemeContext` still low; formatting; commit.

## 2026-12-28 — Component tests; coverage thresholds met

- **Did:** Abort-on-unmount test renamed to what it proves (signal aborted). Added a StrictMode test for the abort guard in `useProducts` (first fetch rejects with `AbortError` when its signal aborts, second resolves). Added `ProductCard.test.tsx` (details rendered by role/text, "Add to cart" increments "In cart: N") and `CartSummary.test.tsx` (`$0.00` empty, total of seeded store, Clear cart empties store). 43 tests passing.
- **Coverage:** 84.3% statements / 78.0% branches / 80% functions / 86.8% lines — all thresholds met.
- **Options considered:** StrictMode via `wrapper` vs RTL `reactStrictMode: true` (an AI probe showed an arrow-function `<StrictMode>` wrapper ran the effect once, `reactStrictMode` twice; the student's `wrapper: StrictMode` version does reach the abort branch — `useProducts.ts` 100% covered).
- **Decision & justification:** —
- **Concepts explained:** a test must be able to fail (mutation check: remove the guard and re-run); microtask ordering of an abort rejection vs a resolved second fetch.
- **TODO:** verify the StrictMode test fails without the abort guard; `CartRow` and `ThemeContext` tests; formatting; commit (guard bug fix + 5 test files uncommitted).
- **Follow-up (2026-12-28):** Committed the guard fix separately (`fix: fix isProductArray return statement`) and the tests.

## 2026-12-28 — ThemeContext tests

- **Did:** `context/ThemeContext.test.tsx` with a small test consumer: light by default, dark when `matchMedia` is overridden to `matches: true` before render, light fallback when `matchMedia` is unavailable (`vi.stubGlobal`), toggle flips text and `<html data-theme>` both ways, `useTheme` outside the provider throws (React's error log silenced with a `console.error` spy). `ThemeContext.tsx` 100% covered. Totals: 87.3% statements / 86.4% branches / 83.6% functions / 89.3% lines, 48 tests.
- **Options considered:** test consumer vs the real `Header`.
- **Decision & justification:** test consumer — isolates the context from UI.
- **Concepts explained:** restoring spies even when an assertion fails; reusing the setup's `matchMedia` factory.
- **TODO:** formatting; commit; optional `CartRow` tests and Header toggle label test.
- **Follow-up (2026-12-28):** `vi.restoreAllMocks()` added to the global `afterEach`; `createMatchMediaMock` moved to `src/test/mocks.ts` (imported by setup and tests); `src/test/**` excluded from coverage.

## 2026-12-28 — Router choice

- **Did:** Chose a router to finish Feature 4 ("persists across navigation"). No code yet.
- **Options considered:** React Router, TanStack Router, no router (single page + flyout / state-based views). Criteria: what "persists across navigation" requires, setup cost vs prior Routing-task knowledge, fit with the chosen stack (Zustand → TanStack Query in Task 4), E2E navigation journey, host fallback for client-side routes. Reading: `docs/router.md`.
- **Decision & justification:** TanStack Router — "it has built-in type safety and I'll want to use TanStack Query in the next task."
- **Concepts explained:** —
- **TODO:** route structure; file-based vs code-based routes; where the persistent cart summary lives (root layout); history type vs host fallback.

## 2026-12-28 — Routing plan

- **Did:** Planned routes. No code yet.
- **Options considered:** route set; file-based (Vite plugin + generated route tree) vs code-based routes; cart summary in a page vs the root layout; browser vs hash history given the host. Reading: TanStack Router Quick Start, routing concepts, `docs/router.md`.
- **Decision & justification:**
  - Routes `/` (products) and `/cart`.
  - Code-based routes — "plain TypeScript without needing to explain naming conventions."
  - Cart summary stays inside `Cart` on `/cart`. Student's understanding: an unmounted route component's state is destroyed; the root layout stays mounted and keeps its local UI state.
  - Deploy target: GitHub Pages (no SPA fallback).
  - Component tests only need a router if the component uses TanStack Router hooks/components.
- **Concepts explained:** —
- **TODO:** confirm the summary placement satisfies Feature 4 ("summary … persists across navigation"); pick browser vs hash history (or a 404 workaround) for GitHub Pages; GitHub Pages base path.
- **Follow-up (2026-12-28):** Revised — `CartSummary` moves into the Header (root layout) "to meet the task requirements," so count + total stay visible on every route. Open: overlap with the existing Header `CartBadge`, whether "Clear cart" belongs in the header.
- **Follow-up (2026-12-28):** `CartSummary` (incl. Clear cart) lives only in the Header and is removed from `Cart` — "it is needed across navigation." Hash history (`createHashHistory`) — "no need to create additional pages or choose another host" (avoids the GitHub Pages 404 problem). Open: duplicate `CartBadge` in the Header; Vite `base` for the `/<repo>/` path at deploy time.

## 2026-12-28 — TanStack Router implemented (Feature 4)

- **Did:** Installed `@tanstack/react-router`; `src/router.tsx` with a code-based tree (root layout: `Header` + `<main>` with `<h1>Mini-shop</h1>` + `<Outlet />`; `/` → `ProductList`; `/cart` → `Cart`), `createHashHistory()`, `Register` module declaration for typed links. `App` renders `ThemeProvider` → `RouterProvider`. Header has `<Link>` nav (Products, Cart) and `CartSummary` (count + total + Clear cart); Header's own `CartBadge` removed to avoid the duplicate; `CartSummary` removed from `Cart`. Student verified in the browser: add on `/` → navigate to `/cart` → summary stays in the header → reload on `/#/cart` → cart restored → back button works.
- **Options considered:** `<h1>` in the root layout vs per-route headings.
- **Decision & justification:** `<h1>` in the root layout — choice made, no reason given.
- **Concepts explained:** `<Link>` vs `<a>` (client-side navigation without a full reload); a module-level router + hash history share state across tests (same issue as the store before the mock).
- **TODO:** formatting; commit; fresh router / clean hash per test before writing App-level navigation tests.

## 2026-12-28 — E2E plan (Playwright)

- **Did:** Planned Feature 9 specs. No specs yet.
- **Options considered:** journeys; network — `page.route()` stub vs real FakeStore API (criteria: CI reliability, what the spec proves); isolation (fresh context, URL hash); structure — inline locators vs page-object helper, spec per journey vs per page; locators by role/accessible name; running against `pnpm build && pnpm preview` (already in `playwright.config.ts`). Reading: Playwright writing tests, locators, mock APIs, page object models.
- **Decision & justification:**
  - Journeys (one spec each): `addToCart` (add on `/` → CartSummary changes); `changeQuantity` (add → `/cart` → + increases, − decreases); `cartNavigation` (add → `/cart` → back to `/` → `/cart` → summary unchanged); `cartReload` (add → `/cart` → `page.reload()` → URL still `#/cart`, summary + list unchanged); `themeToggle` (initial theme → toggle → reload).
  - Network stubbed with `page.route()` in `beforeEach` — "makes tests deterministic and offline-safe."
  - Isolation: Playwright's fresh `BrowserContext` starts with empty `localStorage`; URL checks use a regex for `#/cart`.
  - Small page-object helper in `e2e/fixtures`.
  - `CartSummary` given a better accessible name for locators.
- **Concepts explained:** theme is not persisted by design (2026-12-26), so "saved after reload" contradicts the logged decision; deterministic initial theme via `colorScheme` emulation.
- **TODO:** resolve the theme-after-reload expectation; stub fixture data; reason for stubbing; replace `e2e/example.spec.ts`.

## 2026-12-28 — E2E specs implemented (Feature 9)

- **Did:** `e2e/fixtures/products.json` (3 products passing `isProductArray`), `e2e/fixtures/ShopPage.ts` page object (`stubProducts()` via `page.route('**/products')`, nav links with `exact: true`, `cartSummary` region, `productCard`, `cartRow`, `decrementButton`, add / increase / decrease helpers). Five specs, one per journey: `add-to-cart`, `change-quantity` (row stays at 0 with − disabled, per design), `cart-navigation`, `cart-reload`, `theme-toggle` (`colorScheme: 'light'`, toggle → dark, reload → light). Removed the starter `example.spec.ts`. All 5 pass against `pnpm build && pnpm preview`.
- **Bugs found by E2E:** (1) the badge's hidden text rendered as "…cart -1" (no space), which a screen reader may read as "minus one" — reworded to "Items in cart: N"; (2) a broader route glob (`https://fakestoreapi.com**`) silently stopped matching, letting real API data through — reverted to `**/products`.
- **Options considered:** `CartSummary` as a labelled `<section>` region; stub in a shared page-object method vs copied `beforeEach`.
- **Decision & justification:** stub moved into `ShopPage.stubProducts()` to avoid five copies.
- **Concepts explained:** assertions that can't fail (`'0'`/`'1'` matched inside prices; fixed with "Items in cart: N" and "x N"); reading Playwright `error-context.md` snapshots; deterministic colour scheme via `colorScheme`.
- **TODO:** formatting; commit; optional — assert URL after `goToProducts`, check the toggle's accessible name in `theme-toggle`.
- **Follow-up (2026-12-28):** Theme persistence confirmed out of scope (not required by TASK.md; keeps the 2026-12-26 design). `themeToggle` spec checks that the toggle flips the theme; after reload the theme returns to the system preference.
