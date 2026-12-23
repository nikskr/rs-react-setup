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
