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
