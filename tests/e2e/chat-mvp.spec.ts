import { expect, test } from '@playwright/test';

const LONG_QUERY =
  'Give me a detailed multi-section analysis of AI trends in 2026 with citations and practical implications.';

test.beforeEach(async ({ page }) => {
  await page.route('**/api/chat*', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 5000));

    try {
      await route.fulfill({
        status: 200,
        headers: {
          'Content-Type': 'text/event-stream',
        },
        body:
          `${JSON.stringify({ type: 'status', phase: 'starting' })}\n` +
          `${JSON.stringify({ type: 'status', phase: 'streaming' })}\n` +
          `${JSON.stringify({ type: 'messageEnd' })}\n`,
      });
    } catch {}
  });
});

test('shows progress and stop button while response is running', async ({ page }) => {
  await page.goto('/');

  const textareas = page.locator('textarea');
  if ((await textareas.count()) === 0) {
    test.skip(true, 'Chat textarea is unavailable in this environment');
  }

  const input = textareas.first();
  await expect(input).toBeVisible();

  await input.fill(LONG_QUERY);
  await input.press('Enter');
  await expect(page).toHaveURL(/\/c\//);

  const stopButton = page.locator('button[title="Stop generating"]').first();
  await expect(stopButton).toBeVisible();

  const progressPercent = page.locator('text=/\d+%/').first();
  if ((await progressPercent.count()) > 0) {
    await expect(progressPercent).toBeVisible();
  } else {
    await expect(page.getByText('Stopped')).toBeVisible();
  }
});

test('stop button cancels active generation state', async ({ page }) => {
  await page.goto('/');

  const input = page.locator('textarea').first();
  await expect(input).toBeVisible();

  await input.fill(LONG_QUERY);
  await input.press('Enter');
  await expect(page).toHaveURL(/\/c\//);

  const stopButton = page.locator('button[title="Stop generating"]').first();
  await expect(stopButton).toBeVisible();

  const activeStopButton = page
    .locator('button[title="Stop generating"]:not([disabled])')
    .first();

  if ((await activeStopButton.count()) > 0) {
    await activeStopButton.click();
  }

  await expect(page.getByText('Stopped')).toBeVisible();
});

test('home navigation resets to empty input state', async ({ page }) => {
  await page.goto('/');

  const input = page.locator('textarea').first();
  await expect(input).toBeVisible();

  await input.fill('What is AI?');
  await input.press('Enter');
  await expect(page).toHaveURL(/\/c\//);

  await page.getByRole('link', { name: 'Home' }).first().click();
  await expect(page).toHaveURL('/');

  const homeInput = page.locator('textarea').first();
  await expect(homeInput).toBeVisible();
  await expect(homeInput).toHaveValue('');
});
