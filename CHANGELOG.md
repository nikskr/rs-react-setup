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
