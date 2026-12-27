# Lab 10f: React Performance Tracks

**Day 3 · Module 10**

The Profiler tab knows only React. **Performance Tracks** put React's work on the timeline of the browser, next to the network, your JavaScript, layout and paint.

| | React DevTools Profiler | React Performance Tracks |
|---|---|---|
| Where | its own tab (an extension) | Performance panel (Chrome and Edge) |
| Component render time | yes | yes |
| Ranked list, “why did this render?” | yes | no list, but changed props in development |
| Network, layout, paint | no | yes |
| Priorities: Transition, Suspense | no | yes |
| Effects on the timeline | no | yes |

## How to record

1. Run the app in development. The tracks are on, nothing to install.
2. DevTools, **Performance**, Record.
3. Use the app, then Stop.
4. Open the tracks **Scheduler ⚛** and **Components ⚛**.

## The Scheduler track

| Sub-track | Work |
|---|---|
| Blocking | urgent updates, usually from a click or a key |
| Transition | updates inside `startTransition`, and the late part of `useDeferredValue` |
| Suspense | showing a fallback, or replacing it with the content |
| Idle | work with the lowest priority |

| Entry | Meaning |
|---|---|
| Event: click | what the user did |
| Update | which component called `setState` |
| Render | React calls your components |
| Commit | React changes the page and runs layout Effects |
| Waiting for Paint | React lets the browser paint |
| Remaining Effects | `useEffect` |
| **Cascading Update** | an update from inside the commit: a second render. Click it to see the component |

## The Components track

| Entry | Meaning |
|---|---|
| a component name | its render time, with its children. A darker color is slower, red is very slow |
| Mount, Unmount | the component appeared or disappeared |
| Reconnect, Disconnect | the same, inside `Activity` or `Suspense` |
| click an entry | the props that changed (development only) |

## Where it works

| Build | Scheduler | Components |
|---|---|---|
| Development | yes | yes |
| Profiling (Lab 10e) | yes | only inside `<Profiler>`, or everything when React Developer Tools is installed |
| Production | no | no |

There are also **Server Requests** and **Server Components** tracks, in development, for apps with Server Components (Lab 9d).

## UI flows: what to click and what to watch

| You do | You see |
|---|---|
| **Four kinds of work**: record the four buttons | Blocking, Transition, Suspense, Remaining Effects |
| **Two renders**: record one click | a red Cascading Update, and `CopiedCount` as the reason |
| **One render**: record one click | one Render, one Commit |
| **Two priorities**: record three letters | the input on Blocking, the slow list on Transition |

## How to run

```bash
npm run day3 -- lab10f     # from the course root, or: cd day3-labs && npm run lab10f
npm run test:lab10f       # inside day3-labs/: exercise tests (they fail until you solve them)
npm run typecheck:lab10f
```

This lab does not need the course API.

---

## Exercise 1: Cascading update

**File:** `src/exercises/ex1-cascading-update/CartTotal.tsx`

**Problem:** the total and the shipping are copied into state by layout Effects, so one change renders three times.

**Students do:** record it, then calculate both values while rendering.

**Done when:** `npm run test:lab10f -- ex1` passes, and the recording has no Cascading Update.

## Exercise 2: Your own track

**File:** `src/exercises/ex2-your-own-track/measureTrack.ts`

**Students do:** use `performance.measure` to add a track group named ShopOps to the Performance panel.

**Done when:** `npm run test:lab10f -- ex2` passes, and you can see your track in a recording.

---

## Going further

- [React Performance tracks](https://react.dev/reference/dev-tools/react-performance-tracks)
- [Custom tracks in Chrome DevTools](https://developer.chrome.com/docs/devtools/performance/extension)
