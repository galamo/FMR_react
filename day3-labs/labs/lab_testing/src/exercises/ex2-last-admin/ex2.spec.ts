import { test } from '@playwright/test';

// The same rule, now in a real browser with the real server.
// test.fixme skips a test that is not written yet: change it to test when you start.

test.beforeEach(async ({ page, request }) => {
  await request.post('/api/reset');
  await page.goto('/');
});

test.fixme('the last Admin is still there after a refresh', async () => {
  // 1. Try to remove Ada Cohen
  // 2. Check the message
  // 3. Reload the page and check that Ada is still in the table
});
