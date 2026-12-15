# Decision log — Weather Dashboard (Task 1)

## 2026-12-10 — Concepts session: reducers, effect cleanup, custom hooks, Error Boundaries

- **Did:** No code yet. Read through `docs/TASK.md`, `docs/hooks.md` and `docs/README.md`. Covered four
  core concepts using examples unrelated to the task, and the student explained each one back. Started
  planning the components, beginning with the search form's data flow.
- **Options considered:** None decided yet. Reading pointed to: react.dev `useReducer` ("Comparing
  useState and useReducer"), `useEffect` ("Fetching data with Effects"), "Reusing Logic with Custom Hooks",
  "Catching rendering errors with an Error Boundary", "Sharing State Between Components".
- **Decision & justification:** Unresolved (not student's call). None of the task's decision points was
  reached this session: state tool for saved locations, custom-hook boundary, Error Boundary design,
  testing strategy.
- **Concepts explained:**
  - `useReducer`: a pure `(state, action) => nextState` function, with no side effects. Student, in their
    own words: "Reducers [can be] called twice, we'll get duplicated requests. Fetches should be called in
    useEffect." Refined together: the deeper reasons are purity and the need to return the next state
    immediately; StrictMode's double call only happens in development.
  - `useEffect` cleanup: race conditions and stale responses. Student: with no cleanup the user sees the
    'Par' result; fix it by aborting with an `AbortController` in the effect's return function.
  - Custom hooks share logic, not state. Student correctly answered that each `useCounter()` call has its
    own count.
  - Error Boundaries catch errors thrown during render, but not errors from event handlers or async code.
    Student correctly answered that a throw inside `onClick` shows no fallback.
  - Draft input vs submitted query: the results area changes only when the user submits.
- **TODO:** Decide where the search form's draft city/units state lives: (a) lifted to the parent, or
  (b) local state plus an `onSearch` callback. Then finish the component/state plan.

## 2026-12-10 — Search form: where the draft city/units state lives

- **Did:** Decided where the search form's state lives. No code written yet.
- **Options considered:** (a) state lifted to the parent, which passes value and setters down; (b) local
  `useState` in the form, which calls an `onSearch(city, units)` callback prop on submit. Criteria: which
  components re-render on each keystroke, how many props the form needs, how to test the form alone, whether
  the parent must clear or pre-fill the input, whether the parent needs the draft text. Reading:
  react.dev "Sharing State Between Components". The student filled in a comparison table, and the coach
  corrected factual errors (in (b) the form itself still re-renders; (b) needs one prop, `onSearch`; in (a)
  the parent resets with its setter, not with default props).
- **Decision & justification:** (b) local state + `onSearch`. Student, in their own words: "keep state in
  search form to avoid parent rerendering, we have no need to put states and handlers as parameters, we can
  use mock handler to test form, parent doesn't see the draft, it only receives the submitted values".
- **Concepts explained:** Lifting state vs local state; callback props (events go up, data comes down);
  re-render scope belongs to the component that owns the state; resetting local state by changing a
  component's `key`.
- **TODO:** Write the search form (Feature 2). Decide what the parent does with the submitted values.

## 2026-12-10 — SearchBar first version + where input validation lives

- **Did:** The student wrote `src/components/SearchBar/SearchBar.tsx`, a controlled city input plus a
  controlled units `<select>` that calls `onSearch` on submit. The `Units` type lives in
  `src/types/types.ts`, and the `isUnits` type guard in `src/utils/typeGuard.ts`. Review fixes so far: the
  `"Imperial"` option value didn't match `Units`; the select is now controlled (`value={units}`); `<p>` inside
  `<label>` replaced with `<span>`; the `as Units` cast in `onChange` replaced with the type guard.
- **Options considered:** Validate and trim the city (a) in the form before calling `onSearch`, or (b) in
  whatever receives `onSearch`. Criteria: what callers of `onSearch` can assume, who can show the user the
  error, which component the "empty city" test would render.
- **Decision & justification:** Validation lives in the form. Student: "Every consumer can be confident
  that city is valid. Form can inform user about mistake. Empty city test should be created for form."
- **Concepts explained:** Type assertions (`as`) vs type guards (`value is T`). An assertion isn't checked at
  runtime, while a guard narrows the type with a real runtime check. Controlled vs uncontrolled `<select>`
  (`value` vs `defaultValue`). `event.preventDefault()` stops the browser's default form submission, a page
  reload. React's `htmlFor` and `useId`. Only phrasing content is allowed inside `<label>`.
- **TODO:** Implement trim + empty-input rejection with a user-facing message in the form; remove `.trim()`
  from `App`; fix the `App.test.tsx` import after the switch to a default export; type `useState` without a
  cast; rename the `unit` prop to match; run `pnpm format:fix`.

## 2026-12-11 — SearchBar validation finished (Feature 2)

- **Did:** The student finished `SearchBar`. The city is trimmed on submit, not in `onChange`: trimming
  there removed every space as it was typed, which the student debugged by tracing what the controlled
  input displayed. An empty or whitespace-only city shows a `role="alert"` message and doesn't call
  `onSearch`; the typed text is kept. A valid submit clears the error, calls `onSearch(value, units)` and
  clears the input. `useState<Units>('metric')` is typed without a cast. The `isUnits` guard narrows the
  select's `e.target.value`. `App` is a named export again, and the test and `main.tsx` import it that way.
  `pnpm lint`, `pnpm format`, `pnpm test` and `pnpm build` all pass.
- **Options considered:** No new decision. This step carries out the 2026-12-10 decision that validation
  lives in the form. Two UX choices made by the student along the way: the error message clears on the next
  successful submit, not on typing; the input clears only after a successful search.
- **Decision & justification:** See the 2026-12-10 entry.
- **Concepts explained:**
  - State as a snapshot. The first version read `errorMessage` right after calling `setErrorMessage`, so
    validation ran one submit late. Student, in their own words: "errorMessage holds value of current call.
    It doesn't change the variable inside handler." Refined together: it holds the value from the render
    that created the handler, and a setter only schedules the next render, so decide using local values.
  - Controlled inputs display exactly what's in state. That's why trimming in `onChange` swallowed spaces.
  - A typed `useState<Units>` lets TypeScript catch an unguarded `string` (the TS2345 error), which an `as`
    cast had hidden earlier.
  - `role="alert"` lets screen readers announce the message, and lets tests find it.
- **TODO:** Behaviour tests for `SearchBar` (Feature 8, once the testing strategy is decided). Next:
  Feature 3/6, fetching the weather with `useEffect`.

## 2026-12-12 — Plan for the search fetch (Features 3 + 6)

- **Did:** Planned the search fetch. No code yet. API fact covered: Open-Meteo needs two requests,
  geocoding (city → lat/lon) and then the forecast (lat/lon + units).
- **Options considered:**
  - Fetch lifecycle model: separate booleans (`isLoading`, `isError`) vs one status value
    (`'idle' | 'loading' | 'success' | 'error'`, like `Status` in TASK.md). Criteria: contradictory
    combinations, where the error text lives. Reading: react.dev "Choosing the State Structure" → "Avoid
    contradictions in state".
  - Where the fetch error renders: inside `SearchBar` (via a new prop) vs the results area. Criteria: where
    the user is looking, validation error vs result error, the earlier `onSearch`-only decision, keeping
    all status UI in one place.
  - Effects: two chained effects (geocode → coordinates state → forecast) vs one effect running both
    requests in order. Criteria: cancelling both requests, intermediate state, reuse for the per-item
    refetch. Reading: react.dev `useEffect` "Fetching data with Effects"; "You Might Not Need an Effect" →
    "Chains of computations".
- **Decision & justification:**
  - One `status` value. Student: "status makes our states scalable". The `'idle'` state shows a prompt
    such as "Enter location to get forecast".
  - The fetch error is stored in the parent and rendered in the results area, along with loading and the
    result. Student: "users attention is on results area. adding a prop with fetch error is not good. I
    think they should be render in one place".
  - A single `useEffect` running both requests in order. Student: "we can simplify our logic and use chain
    of fetches".
  - Units: chosen in `SearchBar` and passed to the parent through `onSearch`.
- **Concepts explained:** Effects run after render when their dependencies change, not on a click, so the
  parent must store something that triggers them. Avoiding contradictory state. Fetching in a chain inside
  one effect vs chaining effects through state.
- **TODO:** Decide the exact shape of the parent's search-request state (city + units), and whether
  repeating the same search should re-run the effect.

## 2026-12-12 — Parent's search-request state

- **Did:** Decided how the parent stores the submitted search. No code yet.
- **Options considered:** Two separate state strings (`city`, `units`) vs one `{ city, units }` object.
  Criteria: whether repeating an identical search re-runs the effect (primitives compare by value, a new
  object by reference), how many entries go in the dependency array, the initial "no search yet" value.
- **Decision & justification:** Two strings. Student: "store two strings to avoid repeated requests. In
  case with strings there are 2 values, in case with object there is 1 object, which [re]state are causing
  effects on every change. Before search there are '' as city and last chosen units." The effect does
  nothing while the city is `''` (idle).
- **Concepts explained:** Dependency comparison uses `Object.is`, so equal strings mean no re-run, while a
  new object always means a re-run. React batches several `setX` calls in one event handler into one render
  (and so one effect run).
- **TODO:** Implement the geocoding request in a single effect with `status`, `fetchError` and an
  `AbortController` cleanup; then chain the forecast request.

## 2026-12-12 — Search fetch, first working version (Features 3 + 6, in progress)

- **Did:** The student wrote one `useEffect` in `App` that runs while `city` is non-empty. It geocodes the
  city, then fetches the forecast with `temperature_unit` added for imperial. It checks `response.ok`,
  throws a readable error for "city not found", and skips aborted requests in the `catch`
  (`controller.signal.aborted`); the cleanup aborts the request. New `ResultArea` component renders
  idle / loading / error / success from `status`, with `fetchError` passed down. Worked through several
  review rounds: calling the async function, storing results in state rather than a local variable, an
  async function returning a Promise, removing the inner `try/catch` that swallowed errors and returned
  `undefined`.
- **Options considered:** No new decision. This carries out the 2026-12-12 plan (one `status`, one effect
  chaining both fetches, error rendered in the results area).
- **Decision & justification:** See the 2026-12-12 plan entries.
- **Concepts explained:**
  - An `async` function always returns a Promise; a defined function does nothing until it's called.
  - Only state setters trigger a re-render; a local variable doesn't.
  - `fetch` doesn't reject on HTTP errors (check `response.ok`), but rejects with a `TypeError` on network
    failure.
  - `TypeError` is a subclass of `Error`. Student's answer: catch with `instanceof Error`; give a friendly
    network message; fall back to "Undefined error. Try again later" for anything that isn't an `Error`.
  - Aborts land in `catch` and must be ignored.
  - `.json()` returns `any`, so `as` or a type annotation on it isn't checked at runtime.
  - Use `<output>` rather than `role="status"`.
- **TODO:**
  - Now: put the `catch` answers into the code (`instanceof Error` + fallback); allow `undefined` for
    `ResultArea`'s `data`; use `<output>`; run `pnpm format:fix`.
  - Next session:
    - Replace `as` and the annotated `.json()` with `unknown` + type guards, and trim the response types
      (make `results` optional).
    - Real weather display (temperature with its unit).
    - Reset `fetchError` when a search starts, not in cleanup.
    - `typeof … === 'number'` check for coordinates.
    - Drop the wind and precipitation params.
    - Rename the shadowed `onSearch` params; move the inline comments in `types.ts`.
  - Next decision: custom-hook boundary (`App` is 100 lines; Oxlint `max-lines-per-function`).

## 2026-12-12 — Custom-hook boundary for the search fetch

- **Did:** Decided how to split the fetch logic out of `App`. The refactor comes next.
- **Options considered:**
  - (a) Keep it inline in `App`.
  - (b) A custom hook.
  - (c) Plain async fetch functions in a module, with the effect staying in `App`.
  - (d) A hook that uses those plain functions.

  Criteria: reuse by the per-item refetch (Feature 4), how each layer is tested (calling a function
  directly vs `renderHook` vs rendering the whole component), readability of `App`, the hook's
  inputs/outputs, the cost of extra layers. Reading: react.dev "Reusing Logic with Custom Hooks";
  `docs/hooks.md` → Custom Hooks.

- **Decision & justification:** (d), a hook built on plain fetch functions, with the signature
  `useX(city, units) => { status, data, fetchError }` (name to be chosen). Student: "useEffect read city and
  units, ResultArea needs fetchError, data, status. [Refetch] needs just fetch for weather data, not for
  location." So the forecast function is reusable on its own for saved items, which already have
  coordinates.
- **Concepts explained:** A hook's interface is its inputs (what the effect reads) and its outputs (what
  the UI renders). Test layers: plain functions with a stubbed `fetch`, hooks with `renderHook` + `waitFor`,
  inline logic only by rendering the whole component. The cost of extraction is worth paying when a piece
  is reused or hard to test where it sits.
- **TODO:** Implement the module of fetch functions plus the hook; slim down `App`.

## 2026-12-12 — Fetch refactor: `src/api/` + `useForecastData` hook

- **Did:** The student extracted `fetchLocation(city, signal)` and
  `fetchForecastData(latitude, longitude, units, signal)` into `src/api/`; these are plain functions with
  no React, which return or throw. `useForecastData(city, units)` in `src/hooks/` owns `status`, `data`,
  `fetchError` and the effect, with abort handling and cleanup. `App` keeps only `city` and `units`, calls
  the hook, and passes the results to `ResultArea`, which only displays. Fixes during review: the abort
  check and `error.message` mapping had been lost in the move and were restored; the `<h1>` was restored so
  the smoke test passes; the coordinates check became `typeof … === 'number'` (an inverted
  `Number.isNaN` check had briefly broken every search). Both `max-lines-per-function` warnings are gone.
- **Options considered:** Call the hook in `ResultArea` (fetch and display together) vs in `App` (pass the
  results down). Criteria: whether Feature 4's saved list can reach the current result, data flowing only
  downward between siblings.
- **Decision & justification:** Hook in `App`. Student: "data should live in App so we can use it in
  different parts of our app." (At first the student said they moved it "because you asked". The coach
  pointed out that the question wasn't a hint, and the student then gave their own reason.)
- **Concepts explained:** A refactor must not change behaviour (compare with `git diff`). Delete
  commented-out code rather than keeping it, since git keeps history. `typeof` vs `Number.isNaN` for
  checking a value's type.
- **TODO:**
  - Replace `as` and the annotated `.json()` with `unknown` + type guards.
  - Store only `{ tempC, code, fetchedAt }`-style weather rather than the whole response.
  - Delete the commented-out params in `fetchForecastData.ts`.
  - Rename the shadowed `onSearch` params; move the inline comments in `types.ts`.

## 2026-12-12 — State tool for saved locations: `useReducer`

- **Did:** Chose the state tool for the saved-locations collection (Feature 4). No code yet.
- **Options considered:** `useState` vs `useReducer` for the `SavedLocation[]` collection plus each item's
  fetch lifecycle. Criteria: keeping add/remove/refetch updates consistent, expressing one item's
  `idle → loading → success/error`, testing the update logic in isolation. Reading: `docs/hooks.md` → Basic
  Hooks (`useState`), Advanced Hooks (`useReducer`, "Comparing useState and useReducer").
- **Decision & justification:** `useReducer`. Student: "to make scalable, simple logic with pure functions
  for easy testing". The student's analysis, in their words:
  - Consistency: "useReducer collects all mutation logic in single pure function, so all transform rules
    are put in single place".
  - Lifecycle: "useState requires array handler to find special element and change its status. useReducer
    gets action from component without understanding array structure".
  - Testing: "pure function, we can import it in test and call imperatively".
- **Concepts explained:** `useState` with pure helper functions outside the component is also testable,
  so the real difference is whether the rules sit together in one function or in separate helpers.
- **TODO:** Design the action types (add, remove, refetch start/success/error); write the reducer;
  "Save" button on the current result; `SavedLocations` list; per-item refetch via `useEffect`;
  persistence via `useLocalStorage` (Feature 5).

## 2026-12-12 — Saved-locations action design, duplicates, temperature storage

- **Did:** The student wrote the `Action` union: `added` (full `SavedLocation`), `removed` (`id`),
  `refetch_started` (`id`), `refetch_succeeded` (`id` + `SavedLocation['weather']`), `refetch_failed`
  (`id` + `error`). Changed `refetch_succeeded` from the raw `WeatherDataResponse` to the stored weather
  shape. Corrected during review: refetch actions identify the item by `id`, not by name (several cities
  share a name).
- **Options considered:**
  - Where `id` / `fetchedAt` are created: inside the reducer vs before dispatch.
  - Where `Action` lives: `types.ts` vs next to the reducer.
  - What counts as a duplicate: same name, same coordinates, same coordinates + units.
  - Temperature storage, since the fixed shape says `tempC` but items have `units`: (a) always store
    Celsius and convert at display vs (b) store the value in the item's units. Criteria: does the field
    name stay truthful, what happens to the cache if units change, where conversion lives and how it's
    tested, the effect on `fetchForecastData`.
- **Decision & justification:**
  - `id` / `fetchedAt` are created before dispatch. Student: "pure functions can't make side effects".
    Refined: the real issue is that they return a different value on every call.
  - `Action` lives with the reducer. Student: "It's a better way to save actions type with reducer."
  - Same coordinates = duplicate, so the same place in the other units is also rejected. The student
    confirmed this consequence.
  - Temperature: (a′). Searches fetch in the selected units; saved items always store Celsius in `tempC`
    (a °F result is converted to °C before dispatching `added`, and saved imperial items convert back for
    display). Student: "According to task we need to choose unit to fetch, but savedLocation requires
    tempC, which supposes Celsius, so I'll use units to fetch, but save with Celsius." (TASK.md Feature 3:
    "fetch current weather … in the selected units".) Alternative considered: (a), fetch Celsius
    everywhere and convert only for display.
- **Concepts explained:** Identify items by `id`, not a display field. Indexed access types
  (`SavedLocation['weather']`) and `NonNullable`. Non-deterministic values (`randomUUID`, `Date.now`) don't
  belong in a reducer.
- **TODO:** `NonNullable` on the `refetch_succeeded` payload; °F→°C helper (used before saving) and °C→°F
  helper (used when displaying saved imperial items); decide which unit the per-item refetch requests;
  write the reducer with the duplicate check.

## 2026-12-12 — Saved-locations reducer + temperature helpers

- **Did:** The student wrote `src/reducers/reducer.ts`, holding the `Action` union (with `NonNullable` on
  the weather payload) and a pure reducer:
  - `added` returns the state unchanged when an item with the same coordinates already exists;
  - `removed` filters by `id`;
  - `refetch_started` sets `'loading'` and clears `error`;
  - `refetch_succeeded` / `refetch_failed` update only the matching item via `map` + spread, with the
    callback typed `(location): SavedLocation`.

  There's no `default`, so TypeScript enforces that every action is handled through the declared return
  type. Also wrote `src/utils/degreesConversion.ts` with `celsiusToFahrenheit` and `fahrenheitToCelsius`.
  Bugs found and fixed in review:
  - inverted `filter` in `removed`;
  - swapped conversion formulas;
  - `map` callbacks returning nothing (`void[]`);
  - objects mutated inside `map`;
  - semicolons inside arrow-expression bodies;
  - `'loading'` widened to `string`;
  - the duplicate check also compared `name`, against the logged rule.

- **Options considered:** No new decision. This carries out the `useReducer` decision and the action
  design.
- **Decision & justification:** See the 2026-12-12 entries.
- **Concepts explained:**
  - Immutable updates: `map` + `{ ...item, field }`. Student: "objects store by links and we mutate our
    old object with this notation". Refined: spreading an array is a shallow copy; the objects inside are
    still shared.
  - `filter` keeps the items for which the callback returns true.
  - `map` builds its result from the callback's return values.
  - Expression-bodied arrows can't contain `;`.
  - Literal widening in object literals, fixed by annotating the callback's return type.
  - Exhaustive switches.
  - camelCase for functions vs PascalCase for components.
- **TODO:** Wire `useReducer` into `App`; "Save" button on the search result; `SavedLocations` list with
  remove/refetch; per-item refetch through `useEffect`; persistence via `useLocalStorage` (Feature 5);
  reducer and conversion unit tests (Feature 8).

## 2026-12-12 — Plan for "Save" (Feature 4)

- **Did:** Planned the Save flow; `fetchLocation` now also returns the city `name`.
- **Options considered:**
  - Where `useReducer` lives (`App` vs a child).
  - When Save is shown.
  - How the hook exposes location info: a second return value vs one combined result.
  - What `data` holds: the full `WeatherDataResponse` vs only the fields used.
  - Where the °F→°C conversion and item building go: inline in `App` vs a pure helper.
- **Decision & justification:**
  - `useReducer` in `App`, following the earlier reasoning that shared data lives in `App`.
  - Save only on `'success'`.
  - One combined result object returned as `data`.
  - Only temperature and code kept. Student: "we are needed only them according to task".
  - New items get `status: 'success'`. Student: it "describes it honestly, but we can't prove that it's
    fresh data without fetchedAt".
  - Conversion and item building in a small helper. Student: "we need to split our code in small pieces
    to make testing more effective and make our code more readable".
  - The combined `data` holds everything `SavedLocation` describes. `fetchedAt` is taken from the fetched
    data, not from the Save click. Student: "because we can define time of forecast receiving". (See the
    note below on `current.time`.)
- **Concepts explained:** —
- **TODO:** Implement it: combined `data` from the hook, `useReducer` in `App`, Save button + helper,
  temporary debug output; test with Paris, Paris again, London.

## 2026-12-13 — Search result vs saved item

- **Did:** The hook's `data` no longer pretends to be a `SavedLocation` (an earlier draft hard-coded
  `id: '1'` and copied a stale `status` snapshot from inside the effect). `fetchedAt` is now `Date.now()`
  when the forecast resolves.
- **Options considered:**
  - `fetchedAt`: the API's `current.time` (when the sensor reading was taken; a string with no timezone
    marker) vs `Date.now()` when the response arrives.
  - New item status: `'idle'` vs `'success'`.
  - Id: `Date.now()` (millisecond collisions) vs `crypto.randomUUID()`.
  - Where °F→°C happens: in the hook vs in the save helper.
- **Decision & justification:**
  - `fetchedAt = Date.now()` on fetch. Student: `current.time` is "time of getting data from sensor".
  - A new item keeps `'success'`. Student: "idle is not correct status for this situation".
  - `crypto.randomUUID()`, called in the save helper.
  - Convert only when saving; the search result keeps the temperature in its fetched units. Student: "i
    need to convert degrees only after saving". (Reason for preferring this over converting in the hook
    wasn't stated; the coach had pointed out the °F→°C→°F round trip.)
- **Concepts explained:** A search result is not a saved item (it has no `id` and no per-item `status`).
  `Omit<T, K>`. Naming shared types. Stale state snapshots inside effects. `Date.now()` collisions vs
  `randomUUID()`.
- **TODO:** Search-result type; save helper (id, status, °F→°C); `useReducer` in `App`; Save button.

## 2026-12-13 — Save flow working (Feature 4, part 1)

- **Did:**
  - New `SearchResult` type (name, coordinates, units, `temperature` in the fetched units, code,
    `fetchedAt`); the hook returns it.
  - `ResultArea` shows the temperature with °C/°F, an idle prompt, and a Save button only on success.
  - `toSavedLocation(result, id = crypto.randomUUID())` builds a `SavedLocation`: status `'success'`,
    °F→°C for imperial. The id is a default parameter, so tests can pass a fixed one.
  - `useReducer(savedLocationsReducer, [])` in `App`; Save dispatches `added`.
  - Conversion helpers take `number`, reject non-finite input, and round to 1 decimal.
  - Verified in the browser: Paris metric saved, Paris imperial rejected as a duplicate (same
    coordinates), London imperial saved with `tempC: 7.6`.
  - Bugs fixed in review: imperial temperatures converted twice for display; `if (tempC)` threw on 0;
    `data!` non-null assertion; `| undefined` spreading through `onSave` / `handleSave` / the helpers.
- **Options considered:** No new decision. This carries out the 2026-12-12/13 Save plan.
- **Decision & justification:** See the earlier entries.
- **Concepts explained:**
  - Non-null assertion `!` is "trust me", like `as`.
  - Narrowing a property access doesn't carry into callbacks; narrowing a `const` does.
  - Fix the type at its source instead of widening every consumer.
  - Default parameters as test seams.
  - Truthiness vs `typeof` / `Number.isFinite`.
- **TODO:** Delete dead `if (!result)` in `toSavedLocation`; run `pnpm format:fix`; `SavedLocations`
  component with remove + per-item refetch through `useEffect`; `useLocalStorage` (Feature 5).

## 2026-12-13 — Per-item refetch design (Features 4 + 6)

- **Did:** Planned remove and refetch for saved items. No code yet.
- **Options considered:**
  - What triggers the refetch effect: the click itself vs a status change caused by the click.
  - Where the effect lives: (a) one effect in `App` / a hook that watches the whole list vs (b) one effect
    per `SavedLocationItem` component. Criteria: avoiding duplicate in-flight requests, cleanup when an
    item is removed mid-request, readability, testability.
  - Refetch units: the item's own units (then convert to °C) vs always Celsius.
- **Decision & justification:**
  - The click dispatches `refetch_started`; the item's `status` (`'loading'`) is the effect's trigger.
    Student: "click updates the status which we can put as dependency in effect to load data".
  - (b) An effect in `SavedLocationItem`. Student: "we can cleanup our fetch with return statement in
    effect if user deleted item … small SavedLocationItem is easier for reading and testing."
  - Refetch in the item's saved units. Student: "use its defined units from first fetch". Consistent
    with (a′): the °F result is converted to °C before dispatching `refetch_succeeded`.
- **Concepts explained:** Effects run on render + dependency change, not on clicks. Unmounting a
  component runs its effect cleanup.
- **TODO:** Build `SavedLocations` + `SavedLocationItem`: remove, refetch, and the per-item effect with
  abort + error mapping.

## 2026-12-15 — Saved list + per-item refetch done (Features 4 + 6); `useLocalStorage` design (Feature 5)

- **Did:**
  - Feature 4/6 (committed in `e849528`). `SavedLocations` renders `<li key={id}>` items.
    `SavedLocationItem`:
    - shows the name, the temperature in the item's own units, Remove, and Refetch (disabled while
      loading), plus `<output>` Loading and a `role="alert"` error inside the item;
    - runs its own `useEffect`, keyed on `status === 'loading'`, which calls `fetchForecastData` with the
      item's coordinates and units, converts °F→°C, and reports through
      `onRefetchSuccess` / `onRefetchError`;
    - has abort cleanup, skips aborted requests, and maps network / `Error` / unknown errors.

    `App` wraps the two refetch result handlers in `useCallback(…, [])`.

  - Bugs fixed in review:
    - the Rules of Hooks were broken twice (an early `return` above `useEffect`);
    - there was no dependency array, and later `props` as a dependency;
    - metric items were shown in °F;
    - imperial refetches stored °F in `tempC`;
    - an aborted request set `'error'` under StrictMode;
    - the error state replaced the whole item, so it could not be retried or removed;
    - callback types lacked `NonNullable`.
  - Feature 5: design decision only, no code yet.
- **Options considered:**
  - Feature 6, keeping the refetch callbacks stable: (a) `useCallback` in `App` vs (b) passing `dispatch`
    down (its identity is guaranteed stable). Reading: `docs/hooks.md` → Advanced Hooks → useCallback.
  - Feature 5, the shape of `useLocalStorage` when the list lives in `useReducer`:
    - (a) `useLocalStorage(key, initialValue)` → `[value, setValue]`, like `useState`;
    - (b) a read/write-only sync hook (`useReducer`'s init function loads the list);
    - (c) a `usePersistentReducer` wrapper.

    Criteria: reusability, reading storage only once, corrupted or old stored data, a persisted
    `'loading'` status after a reload, testing with `renderHook`. Reading: react.dev "Reusing Logic with
    Custom Hooks"; `useReducer` → "Avoiding recreating the initial state".
- **Decision & justification:**
  - Feature 6: (a) `useCallback`. Justification given later (2026-12-15). Student: "Wrapping callback in
    useCallback in App keeps their function references stable across parent re-renders so the child's
    fetch effect doesn't unnecessarily re-run or abort mid-flight when unrelated state in App updates."
  - Feature 5: (a). Student: "It makes hook reusable and allows to sync with useReducer through useEffect
    easily."
- **Concepts explained:**
  - Function identity changes on every render; `useCallback`; `dispatch` is stable.
  - Destructuring props for precise effect dependencies.
  - Every hook comes before any early `return`.
  - Unmounting runs the effect cleanup.
- **TODO:**
  - Feature 4: browser test results (only one item loading; remove mid-refetch leaves a clean console;
    offline shows an error on the item).
  - Feature 5: implement `useLocalStorage` and wire it to the reducer.
  - Then Feature 7 (Error Boundary), Feature 8 (tests), deploy (Vite `base` + Pages workflow).

## 2026-12-15 — `useLocalStorage` implemented (Feature 5)

- **Did:**
  - `src/hooks/useLocalStorage.ts`: generic `useLocalStorage<T>(key, initialValue, validate?)` →
    `[value, setValue]`. It reads storage lazily inside `useState(() => …)`, guarded by `try/catch` and an
    optional validator, and writes `JSON.stringify(value)` in an effect.
  - `isSavedLocationArray` type guard.
  - `App` loads the stored list as `useReducer`'s initial state, with the init function
    `setStatusForInitialLocations` (`'loading'` → `'idle'`), and syncs the reducer state back to storage
    in an effect.
- **Options considered:** What to do with items persisted in `'loading'` status: leave them (they would
  auto-refetch on mount) vs reset them on load.
- **Decision & justification:** Reset `'loading'` → `'idle'` when loading from storage, so elements "will
  not load after reload with status='loading'" (student).
- **Concepts explained:** The student explained, in their own words:
  - Lazy `useState` initialisation: "it is called once with mounting, not on every render".
  - `useReducer`'s init function: "called once within initialization".
  - The `catch` around `JSON.parse`: "if error occurs while app get data from localStorage, we return
    defined value".

  Coach notes: the guard leaves `item` as an implicit `any`; `units` / `status` / `weather` are
  under-checked; `parsed as T` is unchecked when no validator is passed; the empty `catch` in `setItem`
  needs a comment.

- **TODO:** Tighten `isSavedLocationArray` (narrow `item`, use `isUnits`, add a status check, check
  `weather`); comment the empty `catch`; `import type { Dispatch, SetStateAction }`; run
  `pnpm format:fix`; browser test (reload / remove + reload / corrupted value); commit.
  - Done 2026-12-15: `isRecord` narrowing, `isUnits` / `isStatus` / `isWeatherData` guards, commented
    `catch`, explicit type imports. All checks pass.

## 2026-12-15 — Error Boundary design (Feature 7)

- **Did:** Designed the Error Boundary. No code yet.
- **Options considered:** Criteria: where the boundary sits (whole app vs part of the tree), what the
  fallback shows, how the user recovers, what gets logged, how a test button can cause an error during
  render (a `throw` in `onClick` isn't caught). Reading: react.dev "Catching rendering errors with an
  Error Boundary" (`docs/README.md`).
- **Decision & justification:**
  - Placement: around `ResultArea` and `SavedLocations`, not the whole app. Student: "so error occurred
    in one of them will not cause app crash. So we could use SearchBar or manage savedLocations list."
  - Fallback: a human-readable message with `role="alert"` and a "Try again" button that resets the
    boundary's state.
  - Logging: `componentDidCatch(error, errorInfo)` → `console.error` with the error and
    `errorInfo.componentStack`.
  - Test trigger: the click handler sets a boolean in state, and the component throws during the
    re-render. (This solves the "Lesson 4" puzzle.)
- **Concepts explained:** —
  - Two boundaries, one per section. Student: "if ResultArea crashes only the result block is replaced
    by fallback, while SavedLocations still available".
  - The trigger's `shouldThrow` state lives inside `<CrashTest />`, within the boundary. Student: "React
    unmounts the broken subtree and destroys that component's state when the crash happens", so
    "Try again" re-mounts it with fresh state and recovers.
- **Concepts explained:** A shared boundary hides every section it wraps, while per-section boundaries
  isolate failures. State placed above the boundary survives the crash, so a reset would immediately
  re-throw. In development React logs caught errors itself as well.
- **TODO:** Implement the `ErrorBoundary` class (`getDerivedStateFromError`, `componentDidCatch`, reset)
  and `CrashTest`; browser test: crash → fallback while the other section works → Try again → recovers.

## 2026-12-15 — Error Boundary implemented (Feature 7)

- **Did:**
  - `src/components/ErrorBoundary/ErrorBoundary.tsx`: a typed class `Component<Props, State>` with an
    optional `fallbackMessage`. `getDerivedStateFromError` → `{ hasError: true }`. `componentDidCatch` →
    `console.error(error, errorInfo)`. The fallback has `role="alert"` and a "Try again" button that
    resets `hasError` through an arrow-function class field.
  - `src/components/CrashTest/CrashTest.tsx`: a button sets local `shouldThrow`, and the component throws
    during render.
  - `App` has two boundaries, one around `ResultArea` + `CrashTest` and one around `SavedLocations`.
  - Student reported testing it in the browser.
- **Options considered:** See the 2026-12-15 design entry.
- **Decision & justification:** See the 2026-12-15 design entry.
- **Concepts explained:** The student answered three explain-back questions later (2026-12-15), in their
  own words:
  - "getDerivedStateFromError runs during the render phase, componentDidCatch runs during the commit
    phase, making side effects like logging safe".
  - "Passing unbound class method loses its this binding, causing this.setState to throw at runtime".
  - "React's development runtime automatically logs any error caught during rendering, componentDidCatch
    also log[s] the second message".
- **TODO:** Run `pnpm format:fix`; commit.

## 2026-12-15 — Testing strategy (Feature 8)

- **Did:** Chose the testing strategy. No tests written yet.
- **Options considered:**
  - What to test: pure functions, API functions, hooks, components. Criteria: logic that can break
    silently, user-visible behaviour vs implementation detail, coverage per effort.
  - Network mocking: (a) Vitest mocks (`vi.stubGlobal('fetch', …)` or `vi.mock` on the API modules) vs
    (b) MSW. Criteria: which layer is mocked, setup cost, simulating not-found / HTTP 500 / offline.
  - Reading: Vitest (Mocking), React Testing Library intro + guiding principles (`docs/README.md`).
- **Decision & justification:**
  - Scope: pure logic (reducer, type guards, helpers), the custom hooks, and key components. Reason not
    stated, and "key components" not yet named.
  - Mocking: (a) stub global `fetch`. Student: "It doesn't require unnecessary dependencies, it allows to
    test API-functions and imitates different responses."
- **Concepts explained:** Mocking at the `fetch` layer keeps the API functions under test; mocking the
  modules skips them.
- **TODO:** Name the key components and the rule for choosing them; write the tests, starting with the
  pure logic; reach the coverage bar so CI passes.

## 2026-12-15 — Unit tests written (Feature 8)

- **Did:**
  - 31 tests in 14 files: the reducer (with a `makeLocation` factory, duplicate check by reference,
    untouched items keep their reference), the type guards, the conversion helpers, `toSavedLocation`,
    `setStatusForInitialLocations`, the API functions, `useForecastData`, `useLocalStorage`, and the
    `SearchBar`, `ResultArea`, `SavedLocationItem` and `ErrorBoundary` components.
  - Coverage: 92.6% statements, 94.7% branches, 85.2% functions, 93.2% lines. Lint, format and the
    type-check pass.
- **Options considered:** Mocking layer per test level: stub `fetch` everywhere vs stub `fetch` for the
  API functions and `vi.mock` the API modules for hooks and components.
- **Decision & justification:** Layered mocking, refining the earlier "stub `fetch`" decision. Student:
  "We test API directly through stub global 'fetch', but in hook tests we mock API modules to pass
  necessary responses and errors directly."
- **Concepts explained:** The student explained, in their own words:
  - `waitFor`: "necessary to save expect statement from sync call". Refined: the effect and the fetch
    resolve after render; `waitFor` retries the assertion until it passes or times out.
  - `clearAllMocks`: "reset call's counters and mockResolvedValueOnce". Corrected: `clearAllMocks` clears
    call history only; queued `…Once` implementations are removed by `mockReset` / `resetAllMocks`.
  - `toBe` vs `toEqual`: "toEqual checks only array content, toBe checks links".

  Coach suggestions: split multi-behaviour `it` blocks; annotate rather than use `as` on complete fixtures;
  add the `u` regex flag.

- **TODO:** Commit the tests; deploy (Vite `base` + GitHub Pages workflow); open the PR into
  `functional-components` with the live link.
