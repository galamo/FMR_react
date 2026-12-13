# Diagnostic: props, state, events, composition

**10 minutes, in pairs.** Read `ProductPage.tsx` and answer these questions. Don't run anything yet.

### 1. Classify each value

| Value | Prop, state or derived? | Which component? |
|---|---|---|
| `product.price` | | |
| `quantity` | | |
| `cartCount` | | |
| `isOutOfStock` | | |
| `lineTotal` | | |

### 2. Ownership
Who owns `cartCount`? Which components are allowed to change it, and how do they ask for a change?

>

### 3. Trace a click
A user clicks **"Add USB-C Cable 2m to cart"**. List in order: the handler that runs, the state that updates, and the components that re-render.

>

### 4. Find the bug
`CartBadge` keeps its own copy of the count in `useState(initialCount)`. What does the badge show after 2 clicks, and why?

>

### 5. Composition
`Layout` takes `header` and `children` props. Which prop would we otherwise have to pass *through* `Layout` even though `Layout` doesn't use it?

>

### 6. One sentence
Data flows ________, events flow ________.

---

**Now fix it:** make the badge show the real count. Done when `npm run test:lab1 -- ex0` passes.
