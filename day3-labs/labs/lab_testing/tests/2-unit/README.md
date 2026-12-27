# Unit tests: the plan

This file has two uses:

- **For you:** the plan of all the unit tests, before you read the code.
- **For an AI agent:** the prompt that builds them. The agent gets this whole file.

## How to give it to an agent

The tests already exist in this folder, so work on a copy of the lab. From `day3-labs/`:

```bash
cp -R labs/lab_testing labs/lab_testing_agent
rm labs/lab_testing_agent/tests/2-unit/*.test.ts*
```

Then send the agent:

> Read `labs/lab_testing_agent/tests/2-unit/README.md` and build the tests it describes. `LAB` is `labs/lab_testing_agent`. Do not open `labs/lab_testing`.

When it finishes, compare its tests with the originals in `labs/lab_testing/tests/2-unit`. Delete the copy when you are done.

---

# The prompt

## Goal

Write the unit tests of a small user management app: **8 files, 50 tests**, in `LAB/tests/2-unit/`. `LAB` is the lab folder you were given.

The app is finished and correct. You write tests only.

## Before you write

Read these files:

1. `LAB/src/app/`: the code to test. Skip `UserManagementPage.tsx`, because the integration tests cover it.
2. `LAB/tests/support/testData.ts`: `adminRole`, `viewerRole`, `roles` and `makeUser(changes)`. The default user is Ada Cohen, `ada@shopops.dev`, id `u1`, with the role `admin`.
3. `LAB/tests/support/setup.ts`: it already runs `cleanup()` and `vi.restoreAllMocks()` after every test. Do not repeat them.

## Rules

**Scope**
- Create only the 8 files below. Do not change `src/`, `tests/support/`, or any config file.
- If a file already exists, do not overwrite it. Stop and say so.
- If a test fails because the app looks wrong, do not change the app, and do not weaken the test. Report it.
- Do not install packages.

**Style**
- Import `describe`, `it`, `expect` and `vi` from `vitest`. There are no globals.
- Use the test names from the plan, word for word.
- Start each file with a short comment: the part number, what it tests, and the tools that are new in this part. Students read the files in order.
- Use simple English and short tests. One test checks one behaviour.
- When every test in a file needs the same steps, put them in a `setup()` function.
- Use `it.each` for the same test with different data.

**What to test**
- Test what a user sees and what the parent receives. Never test state, class names or the HTML structure.
- Find elements with `getByRole` first, then `getByLabelText`, then `getByText`. Do not use `data-testid`.
- Use `userEvent`, not `fireEvent`.
- Use `queryBy…` only to check that something is not there. Use `findBy…` to wait for something.
- Do not use snapshots or `setTimeout`.
- Fake only what is outside the unit: callbacks, `fetch`, or the API module. Render child components for real.

## The plan

| File | Tests | Fake | Teaches |
|---|---|---|---|
| `01-validation.test.ts` | 14 | nothing | `describe`, `it`, `expect`, `it.each`, Arrange / Act / Assert |
| `02-permissions.test.ts` | 4 | nothing | a test documents a business rule |
| `03-users-table.test.tsx` | 3 | callbacks | `render`, `screen`, `within`, `userEvent`, `vi.fn()` |
| `04-user-form.test.tsx` | 6 | callbacks | `setup()`, async saves, `findBy` |
| `05-role-form.test.tsx` | 3 | callbacks | a form that clears itself |
| `06-remove-user-dialog.test.tsx` | 4 | callbacks | check that something did not happen |
| `07-users-api.test.ts` | 7 | `fetch` | `vi.spyOn` |
| `08-use-user-management.test.tsx` | 9 | the `usersApi` module | `renderHook`, `act`, `waitFor`, `vi.mock` |

The order goes from easy to hard: pure functions, then components, then the network, then a hook.

### 01 · `validation.ts`

Data: a valid user (`Dan`, `dan@shopops.dev`, role `viewer`) and a valid role (`Support`, `users:read`). Each test changes one field. Compare the whole result with `toEqual`, so an unexpected extra error also fails the test.

**`validateUser`**

| Test | Input | Expected |
|---|---|---|
| returns no errors for a valid user | the valid user | `{}`. Write this one with Arrange / Act / Assert comments |
| asks for a name with at least 2 characters | name `' D '` | `name: 'Enter at least 2 characters'` |
| rejects the email "%s" | `it.each`: empty, `dan`, `dan@`, `@shopops.dev`, `dan@shopops`, `dan cohen@shopops.dev` | `email: 'Enter a valid email'` |
| asks for at least one role | no roles | `roleIds: 'Choose at least one role'` |
| reports every problem at once | everything empty | the keys `name`, `email`, `roleIds` |

**`validateRole`**

| Test | Input | Expected |
|---|---|---|
| returns no errors for a valid role | the valid role | `{}` |
| asks for a name | name of only spaces | `name: 'Enter a role name'` |
| rejects a name that exists, also with other upper and lower case | name `ADMIN` | `name: 'This role already exists'` |
| asks for at least one permission | no permissions | `permissions: 'Choose at least one permission'` |

### 02 · `permissions.ts`

The rule: a user can do everything that **any** of their roles allows.

**`rolesOf`**

| Test | Expected |
|---|---|
| returns the full role objects of the user | the viewer role object, not only its id |
| ignores a role id that does not exist | `[]` |

**`permissionsOf`**

| Test | Expected |
|---|---|
| joins the permissions of all roles, without duplicates | for Admin + Viewer: the permissions of Admin. Both have `users:read`, and it appears once |
| returns nothing for a user without roles | `[]` |

### 03 · `UsersTable`

Users: Ada (`u1`, Admin and Viewer) and Ben Levi (`u2`, `ben@shopops.dev`, Viewer).

| Test | Check |
|---|---|
| shows one row per user with email, roles and permissions | inside Ben's row (`within`): the email, `Viewer` and `View users`. In the table: `Admin, Viewer` |
| shows a message when there are no users | `No users yet.` is shown, and there is no table |
| tells the parent which user to edit or remove | `Edit Ada Cohen` calls `onEdit` once with Ada. `Remove Ben Levi` calls `onRemove` once with Ben |

### 04 · `UserForm`

`setup(editedUser?)` renders the form with an `onSave` that succeeds. It returns the user, both callbacks, the two inputs and the save button.

| Test | Do | Check |
|---|---|---|
| sends the new user to onSave, without extra spaces | type a name with spaces around it and an email, choose Viewer, save | `onSave` was called once with the clean draft |
| shows the errors and does not save an empty form | save | the name is invalid and its accessible description is the error. The email and roles errors are shown. `onSave` was not called |
| starts with the data of the edited user, and can remove a role | edit a user with Admin and Viewer, uncheck Admin, save | the name was filled in, and `onSave` received only `viewer` |
| disables the button while it is saving | `onSave` returns a promise that never ends; save | the button is disabled and says `Saving…` |
| shows the server error and lets the user try again | `onSave` rejects with `This email is already in use`; save | an alert has the message, and the button is enabled |
| calls onCancel | click Cancel | `onCancel` was called once |

### 05 · `RoleForm`

Unlike `UserForm`, this form stays open after a save.

| Test | Do | Check |
|---|---|---|
| sends the new role to onSave and clears the form | type `Support`, choose `View users`, add | `onSave` was called once with the draft. The name is empty and the checkbox is not checked |
| shows the errors and does not save an empty form | add | both errors are shown, and `onSave` was not called |
| shows the server error and keeps what the user typed | `onSave` rejects with `Server error`; fill in and add | an alert has the message, and the name is still `Support` |

### 06 · `RemoveUserDialog`

A dangerous action: nothing may happen without a "yes".

| Test | Check |
|---|---|
| asks about the right user | there is an `alertdialog` named `Remove Ada Cohen?` |
| removes only after "Yes, remove" | `onConfirm` was not called before the click, and was called once after it |
| does not remove after "Cancel" | `onCancel` was called once, and `onConfirm` was not |
| shows why the server said no | `onConfirm` rejects with `At least one user must be an Admin`, and an alert shows it |

### 07 · `usersApi`

A unit test never sends a real request. Write `fakeFetch(status, body?)`: it uses `vi.spyOn(globalThis, 'fetch')` and answers with a real `Response`.

| Test | Check |
|---|---|
| listUsers returns the users from the response | the result is the list. The request was `GET /api/users` |
| $name sends $method $url | `it.each`, 4 rows: `listRoles` → `GET /api/roles`; `createUser` → `POST /api/users`; `updateUser` → `PUT /api/users/u1`; `createRole` → `POST /api/roles`. Check the JSON body too |
| removeUser accepts an empty 204 response | it resolves to `undefined`. The request was `DELETE /api/users/u1` |
| throws an Error with the message of the server | a 409 with `This email is already in use` rejects with that message |

### 08 · `useUserManagement`

Mock the whole module: `vi.mock('../../src/app/usersApi')`. In `beforeEach`, call `vi.resetAllMocks()`, then let `listUsers` return Ada and Ben, and `listRoles` return Admin. Write `renderReadyHook()`, which waits for the status `ready`.

| Test | Check |
|---|---|
| starts with "loading" and then has the data | `loading`, then `ready` with the users and roles |
| reports an error, and retry loads again | only the first `listUsers` fails: `error`. After `retry()`: `loading`, then `ready` |
| adds a created user to the end of the list | Ada, Ben, Dan |
| replaces only the updated user | Ada is the same, and Ben has the new name |
| takes a removed user out of the list | the API received `u1`, and only Ben is left |
| keeps the user when the server refuses to remove them | the call rejects, and the list did not change |
| adds a created role | Admin, Viewer |
| ignores a late $answer after unmount | `it.each`, 2 rows: success and failure. Unmount before the answer arrives; the status stays `loading` |

## Check your work

Run these from `day3-labs/`, with the real path in place of `LAB`. `npx` always runs from there, so the paths are needed.

```bash
npx vitest run --config LAB/vitest.config.ts --project unit
npx tsc --noEmit -p LAB
npx eslint LAB/tests/2-unit
npx vitest run --config LAB/vitest.config.ts --project unit --coverage --coverage.exclude=src/app/UserManagementPage.tsx
```

Then check that the tests can fail. For each row, make the change in `src/`, run the tests, see the red test, and **undo the change**. This is the only time you may touch `src/`.

| File | Break this | This part must fail |
|---|---|---|
| `validation.ts` | in `validateRole`, compare `role.name` without `.toLowerCase()` | 01 |
| `permissions.ts` | `userRoles.some` → `userRoles.every` | 02 |
| `UsersTable.tsx` | the Remove button calls `onEdit` | 03 |
| `UserForm.tsx` | remove `setSaving(false)` | 04 |
| `RoleForm.tsx` | remove `setPermissions([])` | 05 |
| `RemoveUserDialog.tsx` | the Cancel button calls `confirm` | 06 |
| `usersApi.ts` | remove the `if (!response.ok)` line | 07 |
| `useUserManagement.ts` | in `updateUser`, replace every user with `updated` | 08 |

## Done when

- [ ] 8 files, 50 tests, all green, with no `skip` or `todo`
- [ ] TypeScript and ESLint report nothing
- [ ] Coverage is 100% for `src/app`, without the page
- [ ] Every row of the "break this" table gave a red test, and `src/` is back to how it was

Finish with a short report: the number of tests in each file, the results of the four commands, and anything that surprised you.

**The prompt ends here. Agent: do not build the next section.**

---

# What these tests miss

Coverage is 100%, but two bugs can still get in. Try it: make the change, and all 50 tests stay green.

| Change | Why no test fails | A test that catches it |
|---|---|---|
| `UserForm.tsx`: `email.trim()` → `email` | only the name is typed with spaces | save a user whose email has spaces around it, and check what `onSave` received |
| `useUserManagement.ts`: remove the `ignore` checks | after unmount React ignores state updates anyway, so the last test of part 08 passes with or without them | call `retry()` while the first request is still waiting. Let the second one answer, then the first one. The list must keep the second answer |

Good exercise: write these tests yourself, or add them to the plan above and let an agent build them. **A plan is only as good as the cases you put in it.**
