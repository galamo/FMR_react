/**
 * E2E. A real browser opens the real app, and the app talks to a real server. No mocks.
 *
 *   page        one browser tab
 *   getByRole   the same idea as in Testing Library
 *   await expect(…).toBeVisible()   waits and tries again until it is true
 *
 * E2E tests are slow, so we test only the most important flows.
 */
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page, request }) => {
  await request.post('/api/reset'); // every test starts with the same three users
  await page.goto('/');
});

test('create a user, and the user is still there after a refresh', async ({ page }) => {
  await page.getByRole('button', { name: 'New user' }).click();
  const form = page.getByRole('form', { name: 'New user' });
  await form.getByLabel('Name').fill('Dan Mor');
  await form.getByLabel('Email').fill('dan@shopops.dev');
  await form.getByRole('checkbox', { name: 'Editor' }).check();
  await form.getByRole('button', { name: 'Save user' }).click();
  await expect(page.getByRole('status')).toHaveText('Dan Mor was added');

  // Only an e2e test can check this: the server really saved the user.
  await page.reload();
  await expect(page.getByRole('row', { name: /Dan Mor/ })).toContainText('Editor');
});

test('edit a user', async ({ page }) => {
  await page.getByRole('button', { name: 'Edit Ben Levi' }).click();
  await page.getByLabel('Name', { exact: true }).fill('Benny Levi');
  await page.getByRole('button', { name: 'Save user' }).click();

  await expect(page.getByRole('row', { name: /Benny Levi/ })).toBeVisible();
  await expect(page.getByRole('row', { name: /Ben Levi/ })).toHaveCount(0);
});

test('remove a user', async ({ page }) => {
  await page.getByRole('button', { name: 'Remove Chen Katz' }).click();
  await page.getByRole('button', { name: 'Yes, remove' }).click();

  await expect(page.getByRole('status')).toHaveText('Chen Katz was removed');
  await expect(page.getByRole('row', { name: /Chen Katz/ })).toHaveCount(0);
});
