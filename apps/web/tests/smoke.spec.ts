import { test, expect } from '@playwright/test';

test.describe('Landing page', () => {
  test('shows product headline and join link', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText(/automatic storyteller/i)).toBeVisible();
    await expect(page.getByRole('link', { name: /join a room/i })).toBeVisible();
  });

  test('join link navigates to join page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /join a room/i }).click();
    await expect(page).toHaveURL('/join');
  });
});

test.describe('Join page', () => {
  test('shows room code and nickname fields', async ({ page }) => {
    await page.goto('/join');
    await expect(page.getByLabel(/room code/i)).toBeVisible();
    await expect(page.getByLabel(/nickname/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /join game/i })).toBeVisible();
  });
});
