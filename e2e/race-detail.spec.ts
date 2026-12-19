import { expect, test } from '@playwright/test';

test('opens Omura 12R from the race list', async ({ page }) => {
  await page.goto('/races?date=2026-12-19&stadium=24');
  await expect(page.getByRole('heading', { name: '開催一覧' })).toBeVisible();
  await page.getByRole('link', { name: '12R' }).click();
  await expect(page.getByRole('heading', { name: '大村 12R' })).toBeVisible();
});
