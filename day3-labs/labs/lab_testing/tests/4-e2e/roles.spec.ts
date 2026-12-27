import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page, request }) => {
  await request.post('/api/reset');
  await page.goto('/');
});

test('add a role and assign it to a user', async ({ page }) => {
  // test.step gives a name to a part of the test. You see the names in the report.
  await test.step('add the role', async () => {
    await page.getByLabel('Role name').fill('Role manager');
    await page.getByRole('checkbox', { name: 'Edit roles' }).check();
    await page.getByRole('button', { name: 'Add role' }).click();
    await expect(page.getByRole('list', { name: 'Roles' })).toContainText('Role manager');
  });

  await test.step('assign it to Chen', async () => {
    await page.getByRole('button', { name: 'Edit Chen Katz' }).click();
    await page.getByRole('checkbox', { name: 'Role manager' }).check();
    await page.getByRole('button', { name: 'Save user' }).click();
  });

  await test.step('the table shows the new role after a refresh', async () => {
    await expect(page.getByRole('status')).toHaveText('Chen Katz was saved');
    await page.reload();
    await expect(page.getByRole('row', { name: /Chen Katz/ })).toContainText('Viewer, Role manager');
  });
});
