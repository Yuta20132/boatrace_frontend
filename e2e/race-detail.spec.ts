import { expect, test } from '@playwright/test';

test('opens Omura 12R from the race list', async ({ page }) => {
  await page.goto('/races?date=2026-12-19&stadium=24');
  await expect(page.getByRole('heading', { name: '開催一覧' })).toBeVisible();
  await page.getByRole('link', { name: '12R' }).click();
  await expect(page.getByRole('heading', { name: '大村 12R' })).toBeVisible();
});

test('compares six boats on the entry table', async ({ page }) => {
  await page.goto('/races/48201?tab=overview');
  await expect(page.getByRole('heading', { name: '大村 12R' })).toBeVisible();
  await expect(page.getByLabel('出走表')).toBeVisible();
  for (const boat of [1, 2, 3, 4, 5, 6]) {
    await expect(page.getByLabel(`${boat}号艇`)).toBeVisible();
  }
  await expect(page.getByText('F.02')).toBeVisible();
  await expect(page.getByText('0.00')).toBeVisible();
  await expect(page.getByText('風速 3m/s')).toBeVisible();
  await expect(page.getByText('波高 2cm')).toBeVisible();
  await expect(page.getByText('水温 14.5℃')).toBeVisible();
  await expect(page.getByText('中止 なし')).toBeVisible();
  await expect(page.getByText('欠場 なし')).toBeVisible();
  await expect(page.getByText('安定板 あり')).toBeVisible();
  await expect(page.getByText('進入固定 なし')).toBeVisible();
  await expect(page.getByText('最速')).toHaveCount(2);
});

test('keeps the entry table visible before exhibition', async ({ page }) => {
  await page.goto('/races/48201?tab=overview&scenario=before_exhibition');
  await expect(page.getByRole('heading', { name: '大村 12R' })).toBeVisible();
  await expect(page.getByText('予測待ち', { exact: true })).toBeVisible();
  await expect(page.getByLabel('出走表')).toBeVisible();
  await expect(page.getByText('山田太郎 (4001)')).toBeVisible();
  await expect(page.getByText('渡辺四郎 (4006)')).toBeVisible();
  await expect(page.getByLabel('出走表').getByText('—').first()).toBeVisible();
  await expect(page.getByText('最速')).toHaveCount(0);
});

test('distinguishes a withdrawn boat from unpublished exhibition data', async ({
  page,
}) => {
  await page.goto('/races/48201?tab=overview&scenario=withdrawn');
  await expect(page.getByText('4号艇が欠場です。')).toBeVisible();
  await expect(page.getByLabel('出走表').getByText('欠場')).toBeVisible();
  await expect(page.getByText('伊藤三郎 (4005)')).toBeVisible();
  await expect(page.getByText('欠場 4号艇')).toBeVisible();
  await expect(page.getByLabel('出走表').getByText('未掲載')).toHaveCount(0);
});

test('does not call unfetched conditions なし', async ({ page }) => {
  await page.goto('/races/48201?tab=overview&scenario=conditions_unfetched');
  await expect(page.getByText('中止 未取得')).toBeVisible();
  await expect(page.getByText('欠場 未取得')).toBeVisible();
  await expect(page.getByText('安定板 未取得')).toBeVisible();
  await expect(page.getByText('進入固定 未取得')).toBeVisible();
  await expect(page.getByText('風速 —')).toBeVisible();
});

test('shows a cancelled race as 中止', async ({ page }) => {
  await page.goto('/races/48201?tab=overview&scenario=cancelled');
  await expect(page.getByText('このレースは中止です。')).toBeVisible();
  await expect(page.getByText('中止 あり')).toBeVisible();
  await expect(page.getByLabel('出走表')).toBeVisible();
});
