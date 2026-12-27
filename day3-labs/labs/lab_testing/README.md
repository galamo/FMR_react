# Testing lab: User management

**Day 3 · Testing**

One small app, tested with four kinds of tests: static, unit, integration and e2e.

The app manages users and roles: create, edit and remove a user, add a role, and assign roles to a user.

```mermaid
flowchart LR
  S["Static<br/>TypeScript + ESLint"] --> U["Unit<br/>one function or component"]
  U --> I["Integration<br/>the whole page, mocked network"]
  I --> E["E2E<br/>real browser, real server"]
```

From left to right the tests get slower, and closer to what a real user does.

| Kind | Finds | Tool | What is fake |
|---|---|---|---|
| **Static** | typos, wrong types, forgotten fields | TypeScript, ESLint | nothing runs |
| **Unit** | a bug inside one function, component or hook | Vitest, React Testing Library | everything around it |
| **Integration** | parts that do not work together | Vitest, React Testing Library, MSW | only the network |
| **E2E** | a flow that is broken in a real browser | Playwright | nothing |

**Do integration tests exist for a client app?** Yes. We render the whole page and use it like a user. MSW (Mock Service Worker) catches every `fetch` and sends a fake answer.

The **How the tests work** page in the app animates the last three kinds.

## How to run

Run these once at the course root:

```bash
npm install                        # installs MSW and Playwright too
npm run day3 -- e2e:install        # downloads Chromium for Playwright
```

Then, inside `day3-labs/`:

| Command | What it does |
|---|---|
| `npm run lab_testing` | Opens the app. It has its own small API, so you do not need `npm run api` |
| `npm run static:lab_testing` | Static checks: TypeScript and ESLint |
| `npm run test:lab_testing` | All unit and integration tests |
| `npm run test:lab_testing:unit` | Only the unit tests |
| `npm run test:lab_testing:integration` | Only the integration tests |
| `npm run test:lab_testing:watch` | Runs the tests again after every change |
| `npm run test:lab_testing:ui` | Shows the tests in the browser (Vitest UI) |
| `npm run coverage:lab_testing` | Unit and integration tests, with a coverage report |
| `npm run e2e:lab_testing` | E2E tests, without a window |
| **`npm run e2e:lab_testing:show`** | **E2E tests in a browser window, slowly, so you can watch** |
| `npm run e2e:lab_testing:ui` | Playwright UI: run a test and look at every step |
| `npm run e2e:lab_testing:report` | Opens the report of the last e2e run |
| `npm run check:lab_testing` | Everything: static, coverage, e2e |

---

## The tests, part by part

### 1. Static: [`tests/1-static`](tests/1-static/types.test-d.ts)

TypeScript reads the code and does not run it. The test file says which code must compile, and which code must **not** compile (`@ts-expect-error`).

**Try it:** in `src/app/types.ts`, change `'roles:write'` in the `PERMISSIONS` array to `'roles:edit'`. Run `npm run static:lab_testing`. TypeScript shows you every place that you must fix. Undo the change.

### 2. Unit: [`tests/2-unit`](tests/2-unit)

Read the files in order. Each file starts with a comment that explains the new tools.

| Part | Tests | New idea |
|---|---|---|
| [`01-validation`](tests/2-unit/01-validation.test.ts) | `validateUser`, `validateRole` | `describe`, `it`, `expect`, `it.each`, and Arrange / Act / Assert |
| [`02-permissions`](tests/2-unit/02-permissions.test.ts) | `rolesOf`, `permissionsOf` | a test documents a business rule |
| [`03-users-table`](tests/2-unit/03-users-table.test.tsx) | `UsersTable` | `render`, `screen`, `getByRole`, `userEvent`, `vi.fn()` |
| [`04-user-form`](tests/2-unit/04-user-form.test.tsx) | `UserForm` | a `setup()` function, async saves, `findBy` |
| [`05-role-form`](tests/2-unit/05-role-form.test.tsx) | `RoleForm` | a form that clears itself |
| [`06-remove-user-dialog`](tests/2-unit/06-remove-user-dialog.test.tsx) | `RemoveUserDialog` | check that something did **not** happen |
| [`07-users-api`](tests/2-unit/07-users-api.test.ts) | `usersApi` | replace `fetch` with `vi.spyOn` |
| [`08-use-user-management`](tests/2-unit/08-use-user-management.test.tsx) | `useUserManagement` | `renderHook`, `act`, `waitFor`, `vi.mock` |

**How one unit test works:**

```tsx
it('calls onCancel', async () => {
  const onCancel = vi.fn();                                              // 1. a fake function
  render(<UserForm roles={roles} onSave={vi.fn()} onCancel={onCancel} />); // 2. show the component
  await userEvent.click(screen.getByRole('button', { name: 'Cancel' })); // 3. do what a user does
  expect(onCancel).toHaveBeenCalledOnce();                               // 4. check the result
});
```

Find elements like a user does: first `getByRole`, then `getByLabelText`, then `getByText`. The test still passes when you change a class name or move a `<div>`.

### 3. Integration: [`tests/3-integration`](tests/3-integration)

The form, the hook, the table and `fetch` run together.

| Part | Tests |
|---|---|
| [`01-users`](tests/3-integration/01-users.test.tsx) | load, create, edit, remove, cancel |
| [`02-roles`](tests/3-integration/02-roles.test.tsx) | add a role, then assign it to a user |
| [`03-errors`](tests/3-integration/03-errors.test.tsx) | the server fails, or refuses an email |

[`tests/support/mockApi.ts`](tests/support/mockApi.ts) holds the MSW handlers, one for each endpoint. For one test you can change one answer with `mockApi.use(...)`.

**Try it:** in `src/app/UserManagementPage.tsx`, delete the line `await createRole(draft);`. All unit tests still pass, but an integration test fails. Undo the change.

### 4. E2E: [`tests/4-e2e`](tests/4-e2e)

Playwright starts the app, opens Chromium, and clicks through the most important flows. The tests reload the page, to check that the server saved the change. Only an e2e test can check that.

`playwright.config.ts` has two projects with the same tests: `e2e` has no window, and `show` has a window and waits a little after every action.

---

## Coverage

`npm run coverage:lab_testing` shows which lines the tests ran. Open `labs/lab_testing/coverage/index.html` to see them in color.

The limit is 100% in `vitest.config.ts`, so the command fails when a line of `src/app` has no test.

**100% coverage does not mean "no bugs".** It means that every line ran, not that a test checked the result. A good question for every test: *if I break the code, does this test fail?*

**Try it:** delete the last test in `tests/3-integration/01-users.test.tsx` ("can be cancelled") and look at the report. Undo the change.

---

## Exercise 1: Write unit tests

**Problem:** `src/exercises/ex1-invite-users/InviteUsers.tsx` works, but it has no tests.

**Students do:** in `ex1.test.tsx`, replace every `it.todo` with a real test.

**Done when:**
- `npm run test:lab_testing:exercises -- ex1` passes, with no `todo` left;
- `npm run coverage:lab_testing:ex1` shows 100%;
- your tests find these bugs. Add one bug at a time, see a red test, and undo it:
  1. remove `.toLowerCase()`
  2. remove `setText('')`
  3. remove `|| invalid.length > 0`

## Exercise 2: The last Admin

**Problem:** the server does not let you remove the last Admin. No test checks that the page handles it.

**Students do:**
1. In `src/exercises/ex2-last-admin/ex2.test.tsx`, write the three integration tests.
2. In `ex2.spec.ts`, change `test.fixme` to `test` and write the e2e test.

**Done when:**
- `npm run test:lab_testing:exercises -- ex2` passes, with no `todo` left;
- `npm run e2e:lab_testing:exercises` passes, with no test skipped.

---

## Where to look

| Folder | What it holds |
|---|---|
| `src/app/` | the app |
| `server/` | the small users API: the rules, and the plugin that adds it to Vite |
| `tests/` | the four kinds of tests, and `support/` with the shared helpers |
| `vitest.config.ts`, `playwright.config.ts` | the test settings |

## Going further

- [Vitest](https://vitest.dev/guide/) · [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) · [which query should I use?](https://testing-library.com/docs/queries/about/#priority)
- [MSW](https://mswjs.io/docs/) · [Playwright](https://playwright.dev/docs/intro)
