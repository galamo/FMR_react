# Total 20 Hours

## Course schedule

| **Day** | **Focus**                                           | **Hours** |
|:-------:|-----------------------------------------------------|:---------:|
|    1    | React alignment, rendering internals and TypeScript |     5     |
|    2    | State, server data, forms and reusable composition  |     5     |
|    3    | Modern React, performance and lazy loading          |     5     |
|    4    | Embedding, AI workflows and integrations            |     5     |
|  Total  | 15 modules including guided practice                |    20     |

## Prerequisites:

Javascript, Async programing

Typescript

Working knowledge of JSX/TSX props,

React Hooks

UI Packages

# Day 1 React foundations in depth

## Module 1 React alignment

- Align the team on declarative UI, one-way data flow, component purity, and the Rules of React.

- Review JSX, React elements, component functions, and how a component becomes part of a rendered tree.

- Clarify props, state, events, and composition through a short diagnostic exercise.

- Establish project conventions for feature folders, Hook linting, accessibility, and component responsibilities.

- Practice: review an existing widget and identify unclear ownership and common React mistakes.

## Module 2 Rendering and the diffing algorithm

- Trace update scheduling, render, reconciliation, commit, browser paint, and Effect execution.

- Understand Fiber as units of work, update priority, interruptible rendering, and atomic commits at a conceptual level.

- Explain React’s diffing heuristics: element type, tree position, and sibling keys; compare reuse with remounting.

- Predict state preservation, parent-driven renders, identity changes, batching, and development Strict Mode behavior.

- Practice: investigate a reordered list and a remounting form; explain which DOM and state changes occur.

## Module 3 Advanced TypeScript for component APIs

- Model component variants and asynchronous states with discriminated unions and exhaustive narrowing.

- Build generic list and table contracts with constraints, keyof, and indexed access types.

- Apply utility types, ComponentProps, and satisfies to extend APIs without duplicating types.

- Type callbacks, children, refs, and custom Hooks; distinguish unknown validation from unsafe assertions.

- Practice: refactor a reusable widget so invalid prop combinations fail at compile time.

## Module 4 Effects and reusable behavior

- Use render-time derivation and event handlers appropriately; reserve Effects for synchronization with external systems.

- Understand closures, dependency identity, stale values, and functional state updates.

- Handle cleanup, subscriptions, cancellation, and overlapping requests; compare useEffect and useLayoutEffect.

- Extract custom Hooks with explicit contracts; use refs for mutable values that should not trigger rendering.

- Practice: repair a widget with stale results and leaking listeners, then extract its reusable behavior.

# Day 2 State and reusable component design

## Module 5 State ownership and boundaries

- Classify local UI state, derived values, server state, navigation state, and host-owned state.

- Colocate state, lift it only when necessary, and choose controlled or uncontrolled component contracts.

- Use useReducer for related transitions; use Context deliberately and understand provider-driven renders.

- Compare a shared React tree with separate roots and iframes; introduce explicit host contracts and useSyncExternalStore.

- Practice: design ownership for filters, selections, and shared identity across two independently mounted widgets.

## Module 6 Server state with TanStack Query

- Use typed query functions and stable query keys; represent loading, error, empty, and background-refresh states.

- Configure staleTime, garbage collection, retries, cancellation, and refetch behavior intentionally.

- Implement mutations, invalidation, optimistic updates, and rollback without duplicating cached data in local state.

- Decide QueryClient ownership: separate providers can receive one shared instance in the same runtime; separate caches and iframes require explicit coordination.

- Practice: let one widget update data displayed by another; scope keys and cache lifetime by user or tenant.

## Module 7 Modern forms and asynchronous interactions

- Use React 19 form Actions, useActionState, and useFormStatus for submission and pending feedback.

- Apply useOptimistic with failure recovery; distinguish temporary optimistic UI from persisted server data.

- Compare local form state, client Actions, and TanStack Query mutations; choose one owner for each write.

- Introduce use with supported resources and Suspense; explain stable Promise ownership and why it does not replace a query cache.

- Practice: build an accessible edit form with validation, pending feedback, and an unsuccessful-save scenario.

## Module 8 Composition and component contracts

- Design small components through composition, slots, and controlled APIs; avoid unnecessary configuration props.

- Build on the customer’s UI package and design tokens; preserve semantic HTML, labels, and keyboard behavior.

- Use refs and imperative handles sparingly; cover React 19 ref-as-prop, ref cleanup, and provider shorthand.

- Package shared components with typed exports, examples, peer dependencies, and stable public contracts.

- Practice: assemble a reusable panel and document how another independently developed widget consumes it.

# Day 3 Modern React and measured performance

## Module 9 Current React capabilities

- Use Activity to preserve hidden UI state and useEffectEvent for non-reactive Effect logic; respect their lifecycle rules.

- Explore React 19.3 ViewTransition and addTransitionType, including browser support and reduced-motion behavior.

- Overview: Server Components and Server Functions, hydration.

- Practice: classify features by host compatibility and compare a small modern UI demonstration with its supported fallback.

## Module 10 Performance metrics and diagnosis

- Measure Core Web Vitals: LCP ≤ 2.5 seconds, INP ≤ 200 milliseconds, CLS ≤ 0.1 at the 75th percentile.

- Distinguish field data from lab measurements; use browser tooling, Lighthouse, and web-vitals appropriately.

- Read React DevTools Profiler and React Performance Tracks; separate render cost from network, layout, and paint.

- Identify long tasks, request waterfalls, layout shifts, heavy bundles, and excess renders; distinguish host-page metrics from widget timings.

- Practice: capture a reproducible baseline in the embedding harness and identify the highest-impact bottleneck.

## Module 11 Rendering optimization and React Compiler

- Reduce unnecessary work through state colocation, component boundaries, stable keys, and narrower subscriptions.

- Use memo, useMemo, and useCallback only when measurements justify their cost; diagnose unstable object and function props.

- Explain React Compiler 1.0 automatic memoization, purity requirements, lint feedback, and incremental adoption.

- Apply useTransition and useDeferredValue for responsiveness; compare them with debouncing and list virtualization.

- Practice: improve a slow filterable widget and compare profiles before and after, including a Compiler-enabled build.

## Module 12 Lazy loading and loading boundaries

- Use dynamic import, React.lazy, and Suspense to split heavy widget features at meaningful interaction boundaries.

- Place loading and error boundaries so one delayed or failed feature does not block neighboring widgets.

- Distinguish code loading from data fetching; discuss preloading, caching, and avoiding lazy-loading waterfalls.

- Review chunk URLs, asset base paths, stylesheet loading, and host content policies for embedded deployments.

- Practice: defer a heavy details panel, simulate a chunk failure, and measure initial bundle and loading behavior.

# Day 4 Embedding and AI assisted development

## Module 13 Embedding and lightweight routing

- Cover React Router Routes, Route, Link, and parameters with a simple list-to-details example.

## Module 14 Cursor Figma and the customer UI package

- Install the approved UI package in the project; expose its exports, TypeScript declarations, design tokens, docs, and Storybook examples to Cursor.

- Write scoped project rules specifying required imports, supported variants, accessibility, and forbidden replacement primitives.

- Connect Cursor to the official Figma MCP server and obtain relevant design context; explain MCP host, client, and server roles.

- Use Figma Code Connect to map design components to real package components. Figma context complements the installed code package.

## Module 15 AI capabilities inside a React widget

- Distinguish AI-assisted development from runtime AI features; React provides the UI while a backend orchestrates model and tool calls.

- Handle streamed output, cancellation, retry, pending states, and recoverable errors in a component.

- Map validated structured responses to an allowlisted component registry built from the UI package.
