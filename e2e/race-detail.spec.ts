import { expect, test } from '@playwright/test';

test('opens Omura 12R from the race list', async ({ page }) => {
  await page.goto('/races?date=2026-12-19&stadium=24');
  await expect(page.getByRole('heading', { name: '開催一覧' })).toBeVisible();
  await expect(page.getByText(/日付/)).toBeVisible();
  await expect(page.getByText('場 大村')).toBeVisible();
  await expect(page.getByText(/更新時刻/)).toBeVisible();
  await expect(page.getByRole('button', { name: '再読み込み' })).toBeVisible();
  await page.getByRole('link', { name: '12R' }).click();
  await expect(page.getByRole('heading', { name: '大村 12R' })).toBeVisible();
});

test('switches between venue tiles and the full schedule', async ({ page }) => {
  await page.goto('/races?date=2026-12-19&stadium=24');
  const venues = page.getByRole('group', { name: '開催場を選択' });
  const omura = venues.getByRole('button', { name: /大村/ });
  await expect(omura).toHaveAttribute('aria-pressed', 'true');
  await expect(omura).toContainText('12R 締切 20:40');
  await expect(venues.getByRole('button')).toHaveCount(3);
  await venues.getByRole('button', { name: /全場/ }).click();
  await expect(page).toHaveURL(/stadium=all/);
  await expect(page.getByRole('combobox', { name: '場' })).toHaveValue('全場');
  await expect(page.getByRole('table').getByRole('row')).toHaveCount(4);
  await venues.getByRole('button', { name: /仮置き場/ }).click();
  await expect(page).toHaveURL(/stadium=99/);
  await expect(omura).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('table').getByRole('row')).toHaveCount(2);
});

test('offers only venues racing on the selected day', async ({ page }) => {
  await page.goto('/races?date=2026-12-19&stadium=24');
  const select = page.getByRole('combobox', { name: '場' });
  await expect(select).toHaveValue('大村');
  await select.click();
  await expect(page.getByRole('option')).toHaveText(['全場', '大村', '仮置き場']);
  await page.getByRole('option', { name: '仮置き場' }).click();
  await expect(page).toHaveURL(/stadium=99/);
  await expect(page.getByRole('link', { name: '12R' })).toHaveCount(0);
  await expect(page.getByRole('cell', { name: '仮置き場' })).toBeVisible();
});

test('changes the mock list with 前日, 今日, and 翌日', async ({ page }) => {
  await page.goto('/races?date=2026-12-19&stadium=24');
  await expect(page.getByRole('link', { name: '12R' })).toBeVisible();
  await expect(page.getByRole('link', { name: '11R' })).toHaveCount(0);

  await page.getByRole('button', { name: '翌日' }).click();
  await expect(page).toHaveURL(/date=2026-12-20/);
  await expect(page.getByRole('link', { name: '11R' })).toBeVisible();
  await expect(page.getByRole('link', { name: '12R' })).toBeVisible();

  await page.getByRole('button', { name: '前日' }).click();
  await expect(page).toHaveURL(/date=2026-12-19/);
  await expect(page.getByRole('link', { name: '12R' })).toBeVisible();
  await expect(page.getByRole('link', { name: '11R' })).toHaveCount(0);

  await page.getByRole('button', { name: '前日' }).click();
  await expect(page).toHaveURL(/date=2026-12-18/);
  await expect(page.getByText('この日は開催がありません')).toBeVisible();
  await expect(page.getByText('場 全場')).toBeVisible();
  await expect(page).toHaveURL(/stadium=all/);
  await page.getByRole('combobox', { name: '場' }).click();
  await expect(page.getByRole('option')).toHaveText(['全場']);
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: '今日' }).click();
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  await expect(page).toHaveURL(new RegExp(`date=${today}`));
  await expect(page.getByText(/日付/)).toBeVisible();
});

test('compares six boats on the entry table', async ({ page }) => {
  await page.goto('/races/48201?tab=overview');
  await expect(page.getByRole('heading', { name: '大村 12R' })).toBeVisible();
  await expect(page.getByLabel('出走表')).toBeVisible();
  for (const boat of [1, 2, 3, 4, 5, 6]) {
    await expect(page.getByLabel('出走表').getByLabel(`${boat}号艇`)).toBeVisible();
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

test('opens all 120 combinations from the top five', async ({ page }) => {
  await page.goto('/races/48201?tab=overview');
  await expect(page.getByRole('heading', { name: '上位5組' })).toBeVisible();
  await expect(page.getByLabel('上位5組').getByText('1-3-2')).toBeVisible();
  await expect(page.getByLabel('上位5組').getByText('8.4%')).toBeVisible();
  await page.getByRole('link', { name: '全120組を見る' }).click();
  await expect(page).toHaveURL(/tab=trifectas/);
  await expect(page.getByRole('table', { name: '全組番' })).toBeVisible();
  await expect(page.getByText('120組を表示')).toBeVisible();
  await expect(page.getByRole('table', { name: '全組番' }).locator('tbody tr')).toHaveCount(120);
});

test('keeps odds matched after sorting and can search or filter', async ({
  page,
}) => {
  await page.goto('/races/48201?tab=trifectas');
  await expect(page.getByRole('table', { name: '全組番' })).toBeVisible();
  const topRow = page.locator('[data-combination="1-3-2"]');
  await expect(topRow.getByText('29.8')).toBeVisible();

  await page.getByRole('button', { name: '最新倍率で並べ替え' }).click();
  await expect(page.locator('[data-combination="1-3-2"]').getByText('29.8')).toBeVisible();
  await expect(page.locator('[data-combination="1-3-2"] td').first()).toHaveText('1');

  await page.getByLabel('組番を検索').fill('6-5-4');
  await expect(page.getByText('1組を表示')).toBeVisible();
  await page.getByLabel('組番を検索').fill('');
  await page.getByLabel('1着艇').selectOption('6');
  await expect(page.getByText('20組を表示')).toBeVisible();
});

test('shows missing odds as an em dash without shifting rows', async ({
  page,
}) => {
  await page.goto('/races/48201?tab=trifectas&scenario=odds_missing');
  await expect(page.getByRole('table', { name: '全組番' })).toBeVisible();
  await expect(page.getByText('120組を表示')).toBeVisible();
  await expect(page.locator('[data-combination="1-3-2"]').getByText('—')).toBeVisible();
  await expect(page.locator('[data-combination="1-2-3"]').getByText('8.4%')).toHaveCount(0);
  await page.getByRole('button', { name: '最新倍率で並べ替え' }).click();
  const lastRow = page.getByRole('table', { name: '全組番' }).locator('tbody tr').last();
  await expect(lastRow).toHaveAttribute('data-combination', /1-3-2|2-1-3|6-5-4/);
  await expect(page.locator('[data-combination="1-3-2"]').getByText('—')).toBeVisible();
});

test('keeps exhibition, probabilities, and commentary when odds are offline', async ({
  page,
}) => {
  await page.goto('/races/48201?tab=overview&scenario=offline');
  await expect(page.getByLabel('出走表')).toBeVisible();
  await expect(page.getByLabel('上位5組').getByText('8.4%')).toBeVisible();
  await expect(page.getByText('1号艇の1着確率が高い。')).toBeVisible();

  await page.goto('/races/48201?tab=trifectas&scenario=offline');
  await expect(page.getByText('取得に失敗しました')).toBeVisible();
  await expect(page.getByRole('button', { name: '再試行' })).toBeVisible();
  await expect(page.getByRole('table', { name: '全組番' })).toBeVisible();
  await expect(page.getByText('120組を表示')).toBeVisible();
  await expect(page.locator('[data-combination="1-3-2"]').getByText('8.4%')).toBeVisible();
});

test('does not poll commentary before the prediction is published', async ({
  page,
}) => {
  const analysisRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/api/v1/predictions/') && request.url().includes('/analysis')) {
      analysisRequests.push(request.url());
    }
  });

  await page.goto('/races/48201?tab=overview&scenario=before_exhibition');
  await expect(page.getByText('予測待ち', { exact: true })).toBeVisible();
  await expect(page.getByText('解説待ち')).toBeVisible();
  await page.waitForTimeout(1500);
  expect(analysisRequests).toEqual([]);
});

test('shows probabilities first, then commentary after analysis_running', async ({
  page,
}) => {
  await page.goto('/races/48201?tab=overview&scenario=analysis_running');
  await expect(page.getByLabel('上位5組').getByText('8.4%')).toBeVisible();
  await expect(page.getByText('解説を生成中')).toBeVisible();
  await expect(page.getByText('1号艇の1着確率が高い。')).toBeVisible({
    timeout: 20_000,
  });
  await expect(page.getByRole('heading', { name: '予測の要約' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '確認できた事実' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '不足している情報' })).toBeVisible();
});

test('keeps probabilities when commentary fails', async ({ page }) => {
  await page.goto('/races/48201?tab=overview&scenario=analysis_failed');
  await expect(page.getByLabel('上位5組').getByText('8.4%')).toBeVisible();
  await expect(page.getByLabel('解説').getByText('解説を取得できません')).toBeVisible();
  await expect(page.getByLabel('出走表')).toBeVisible();
});

test('labels fallback commentary as a fixed-rule summary', async ({ page }) => {
  await page.goto('/races/48201?tab=overview&scenario=analysis_fallback');
  await expect(page.getByText('固定ルールによる要約')).toBeVisible();
  await expect(page.getByText('1号艇の1着確率が高い。')).toBeVisible();
  await expect(page.getByLabel('上位5組').getByText('8.4%')).toBeVisible();
});

test('opens evidence in a drawer and shows missing evidence without exhibition fill', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/races/48201?tab=overview');
  await page.getByRole('button', { name: '根拠を見る' }).click();
  const drawer = page.getByRole('dialog', { name: '根拠' });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByLabel('1号艇')).toBeVisible();
  await expect(drawer.getByText('値 6.72 sec')).toBeVisible();
  await expect(drawer.getByText(/利用可能時刻/)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(page.getByRole('button', { name: '根拠を見る' })).toBeFocused();

  await page.goto('/races/48201?tab=overview&scenario=evidence_missing');
  await page.getByRole('button', { name: '根拠を見る' }).click();
  await expect(page.getByRole('dialog', { name: '根拠' }).getByText('根拠を取得できません')).toBeVisible();
  await expect(page.getByRole('dialog', { name: '根拠' }).getByText('値 6.72 sec')).toHaveCount(0);
});

test('does not send as_of in latest mode', async ({ page }) => {
  const apiRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/api/v1/')) {
      apiRequests.push(request.url());
    }
  });

  await page.goto('/races/48201?tab=overview');
  await expect(page.getByRole('heading', { name: '大村 12R' })).toBeVisible();
  await expect(page.getByText('最新', { exact: true })).toBeVisible();
  await expect(page.getByText('1号艇の1着確率が高い。')).toBeVisible();
  expect(apiRequests.length).toBeGreaterThan(0);
  expect(apiRequests.every((url) => !new URL(url).searchParams.has('as_of'))).toBe(
    true,
  );
});

test('hides commentary published after 20:35:08 and keeps later commentary at 20:36:00', async ({
  page,
}) => {
  const pastRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/api/v1/')) {
      pastRequests.push(request.url());
    }
  });

  await page.goto('/races/48201?tab=overview&as_of=2026-12-19T11:35:08Z');
  await expect(page.getByText('過去', { exact: true })).toBeVisible();
  await expect(page.getByLabel('上位5組').getByText('8.4%')).toBeVisible();
  await expect(page.getByText('解説を生成中')).toBeVisible();
  await expect(page.getByText('1号艇の1着確率が高い。')).toHaveCount(0);

  const matching = pastRequests.filter(
    (url) =>
      url.includes('/api/v1/races/48201') ||
      url.includes('/api/v1/predictions/pred_001'),
  );
  expect(matching.length).toBeGreaterThan(0);
  expect(
    matching.every(
      (url) =>
        new URL(url).searchParams.get('as_of') === '2026-12-19T11:35:08Z',
    ),
  ).toBe(true);

  await page.goto('/races/48201?tab=overview&as_of=2026-12-19T11:36:00Z');
  await expect(page.getByText('1号艇の1着確率が高い。')).toBeVisible();
  await expect(page.getByRole('heading', { name: '予測の要約' })).toBeVisible();
});

test('returns a result-tab URL with as_of to the past overview', async ({
  page,
}) => {
  await page.goto('/races/48201?tab=result&as_of=2026-12-19T11:35:08Z');
  await expect(page).toHaveURL(/tab=overview/);
  await expect(page).toHaveURL(/as_of=2026-12-19T11(?:%3A|:)35(?:%3A|:)08Z/);
  await expect(page.getByText('過去', { exact: true })).toBeVisible();
  await expect(page.getByLabel('出走表')).toBeVisible();
});

test('makes no result request in the historical past view', async ({ page }) => {
  const resultRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/api/v1/races/') && request.url().includes('/result')) {
      resultRequests.push(request.url());
    }
  });

  await page.goto(
    '/races/48201?tab=overview&scenario=historical&as_of=2026-12-19T11:35:08Z',
  );
  await expect(page.getByText('過去', { exact: true })).toBeVisible();
  await expect(page.getByText('解説を生成中')).toBeVisible();
  await expect(page.getByText('1号艇の1着確率が高い。')).toHaveCount(0);
  await page.getByRole('tab', { name: '確定結果' }).click();
  await expect(page).toHaveURL(/tab=overview/);
  await page.waitForTimeout(1000);
  expect(resultRequests).toEqual([]);

  await page.goto(
    '/races/48201?tab=overview&scenario=historical&as_of=2026-12-19T11:36:00Z',
  );
  await expect(page.getByText('1号艇の1着確率が高い。')).toBeVisible();
  expect(resultRequests).toEqual([]);
});

test('fetches the confirmed result only on the latest result tab', async ({
  page,
}) => {
  const resultRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/api/v1/races/') && request.url().includes('/result')) {
      resultRequests.push(request.url());
    }
  });

  await page.goto('/races/48201?tab=overview');
  await expect(page.getByLabel('出走表')).toBeVisible();
  expect(resultRequests).toEqual([]);

  await page.getByRole('tab', { name: '確定結果' }).click();
  await expect(page.getByText('結果待ち')).toBeVisible();
  expect(resultRequests.length).toBeGreaterThan(0);
  expect(resultRequests.every((url) => !new URL(url).searchParams.has('as_of'))).toBe(
    true,
  );
});

test('shows every tied winning combination on the result tab', async ({
  page,
}) => {
  await page.goto('/races/48201?tab=result&scenario=result_tie');
  await expect(page.getByLabel('確定結果の内容')).toBeVisible();
  await expect(page.getByLabel('的中組番')).toContainText('1-2-3');
  await expect(page.getByLabel('的中組番')).toContainText('1-3-2');
  await expect(page.getByText('4号艇を返還')).toBeVisible();
  await expect(page.getByText('予測順位 1')).toBeVisible();
});

test('opens a racer page from the entry table', async ({ page }) => {
  await page.goto('/races/48201?tab=overview');
  await expect(page.getByLabel('出走表')).toBeVisible();
  await page.getByRole('link', { name: '山田太郎' }).click();
  await expect(page).toHaveURL(/\/racers\/4001/);
  await expect(page.getByRole('heading', { name: '山田太郎' })).toBeVisible();
  await expect(page.getByText('登録番号 4001')).toBeVisible();
  await expect(page.getByLabel('出走したレース')).toBeVisible();
  await expect(page.getByText('2026/12/19(土)').first()).toBeVisible();
  await expect(page.getByRole('link', { name: '10R' }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: '12R' }).first()).toBeVisible();
  await expect(page.getByText('級別')).toHaveCount(0);
  await expect(page.getByText('勝率')).toHaveCount(0);
  await expect(page.getByText('平均ST')).toHaveCount(0);
});

test('shows waiting results, Japanese prediction labels, and multi-stadium order', async ({
  page,
}) => {
  await page.goto('/races?date=2026-12-19&stadium=24');
  await expect(page.getByRole('link', { name: '10R' })).toBeVisible();
  await expect(page.getByText('結果待ち')).toBeVisible();
  await expect(page.getByText('公開済み').first()).toBeVisible();

  await page.goto('/races?date=2026-12-19&stadium=all');
  await expect(page.getByRole('cell', { name: '仮置き場' })).toBeVisible();
  const rows = page.locator('tbody tr');
  await expect(rows.nth(0)).toContainText('10R');
  await expect(rows.nth(1)).toContainText('仮置き場');
  await expect(rows.nth(2)).toContainText('12R');
});

test('restores date and stadium from 開催一覧へ戻る and browser back', async ({
  page,
}) => {
  await page.goto('/races?date=2026-12-20&stadium=24');
  await page.getByRole('link', { name: '12R' }).click();
  await expect(page.getByRole('heading', { name: '大村 12R' })).toBeVisible();
  await page.getByRole('link', { name: '開催一覧へ戻る' }).click();
  await expect(page).toHaveURL(/date=2026-12-20/);
  await expect(page).toHaveURL(/stadium=24/);
  await expect(page.getByRole('link', { name: '11R' })).toBeVisible();

  await page.getByRole('link', { name: '12R' }).click();
  await expect(page.getByRole('heading', { name: '大村 12R' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/date=2026-12-20/);
  await expect(page.getByRole('heading', { name: '開催一覧' })).toBeVisible();
});

test('clears combination search and first-place filter after changing race', async ({
  page,
}) => {
  await page.goto('/races/48201?tab=trifectas&date=2026-12-20&stadium=24');
  await page.getByLabel('組番を検索').fill('1-3-2');
  await expect(page.getByText('1組を表示')).toBeVisible();
  await page.getByLabel('組番を検索').fill('');
  await page.getByLabel('1着艇').selectOption('6');
  await expect(page.getByText('20組を表示')).toBeVisible();

  await page.goto('/races/48200?tab=trifectas&date=2026-12-20&stadium=24');
  await expect(page.getByRole('heading', { name: '大村 11R' })).toBeVisible();
  await expect(page.getByLabel('組番を検索')).toHaveValue('');
  await expect(page.getByLabel('1着艇')).toHaveValue('');
  await expect(page.getByText('120組を表示')).toBeVisible();
});

test('loads prediction-time odds with as_of equal to prediction_at_utc', async ({
  page,
}) => {
  const oddsRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/api/v1/races/') && request.url().includes('/odds')) {
      oddsRequests.push(request.url());
    }
  });

  await page.goto('/races/48201?tab=trifectas');
  await expect(page.getByRole('columnheader', { name: /最新倍率/ })).toBeVisible();
  await page.getByRole('button', { name: '予測時点の倍率' }).click();
  await expect(page.getByRole('columnheader', { name: /予測時点の倍率/ })).toBeVisible();
  await expect
    .poll(() =>
      oddsRequests.some(
        (url) =>
          new URL(url).searchParams.get('as_of') === '2026-12-19T11:35:00Z',
      ),
    )
    .toBe(true);

  oddsRequests.length = 0;
  await page.goto('/races/48201?tab=trifectas&as_of=2026-12-19T11:36:00Z');
  await expect(page.getByRole('columnheader', { name: /指定時点の倍率/ })).toBeVisible();
  await expect(page.getByRole('button', { name: '予測時点の倍率' })).toHaveCount(0);
  expect(oddsRequests.length).toBeGreaterThan(0);
  expect(
    oddsRequests.every(
      (url) =>
        new URL(url).searchParams.get('as_of') === '2026-12-19T11:36:00Z',
    ),
  ).toBe(true);
});

test('shows empty paper comparison and history without treating them as errors', async ({
  page,
}) => {
  await page.goto('/races/48201?tab=paper');
  await expect(page.getByRole('alert', { name: '仮想購入' })).toBeVisible();
  await expect(
    page.getByText('公開済みの仮想購入はありません。予測待ち、または公開前です。'),
  ).toBeVisible();
  await expect(page.getByText('取得に失敗しました')).toHaveCount(0);

  await page.goto('/paper?start_date=2026-12-19&end_date=2026-12-19');
  await expect(page.getByRole('heading', { name: '仮想購入履歴' })).toBeVisible();
  await expect(page.getByLabel('戦略別の精算')).toBeVisible();
  await expect(
    page.getByText('この期間の公開済み仮想購入はありません。'),
  ).toBeVisible();
  await expect(page.getByText('取得に失敗しました')).toHaveCount(0);
});

test('shows an unavailable reason from provisional warnings', async ({ page }) => {
  await page.goto('/races/48201?tab=overview&scenario=withdrawn');
  await expect(
    page.getByText('4号艇が欠場したため、このレースの予測は利用できません。'),
  ).toBeVisible();
});

test('keeps previous list values after a failed refresh', async ({ page }) => {
  await page.goto('/races?date=2026-12-19&stadium=24&scenario=refresh_fail');
  await expect(page.getByRole('link', { name: '12R' })).toBeVisible();
  await page.waitForTimeout(1600);
  await page.getByRole('button', { name: '再読み込み' }).click();
  await expect(page.getByText('更新に失敗しました')).toBeVisible();
  await expect(page.getByText(/最終取得時刻/)).toBeVisible();
  await expect(
    page.getByText('前回取得した値を表示しています。この表示は最新の成功更新ではありません。'),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: '12R' })).toBeVisible();
  await expect(page.getByRole('button', { name: '再試行' })).toBeVisible();
});

test('shows a confirmed latest result other than the tie scenario', async ({
  page,
}) => {
  await page.goto('/races/48201?tab=result&scenario=result_confirmed');
  await expect(page.getByLabel('確定結果の内容')).toBeVisible();
  await expect(page.getByLabel('的中組番')).toContainText('1-3-2');
  await expect(page.getByText('2980円')).toBeVisible();
  await expect(page.getByText('返還なし')).toBeVisible();
  const results = page.getByRole('table', { name: '着順' });
  await expect(results.getByText('1:48.6')).toBeVisible();
  await results.getByRole('link', { name: '4001' }).click();
  await expect(page.getByRole('heading', { name: '山田太郎' })).toBeVisible();
  await expect(page.getByRole('table', { name: '出走したレース' })).toBeVisible();
});

test('does not mix delayed pred_001 commentary after prediction_changed', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.goto('/races/48201?tab=overview&scenario=prediction_changed');
  await expect(page.getByRole('heading', { name: '大村 12R' })).toBeVisible();
  await expect(page.getByText('古い予測の解説。')).toBeVisible({
    timeout: 10_000,
  });
  await expect(page.getByText('新しい予測の解説。')).toBeVisible({
    timeout: 25_000,
  });
  await expect(page.getByText('古い予測の解説。')).toHaveCount(0);
});

test('retries evidence fetch failure', async ({ page }) => {
  await page.goto('/races/48201?tab=overview&scenario=evidence_error');
  await page.getByRole('button', { name: '根拠を見る' }).click();
  await expect(page.getByRole('dialog', { name: '根拠' }).getByText('根拠を取得できません')).toBeVisible();
  await expect(page.getByRole('dialog', { name: '根拠' }).getByRole('button', { name: '再試行' })).toBeVisible();
});

test('reloads a direct race URL', async ({ page }) => {
  await page.goto('/races/48201?tab=trifectas');
  await expect(page.getByRole('table', { name: '全組番' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: '大村 12R' })).toBeVisible();
  await expect(page.getByRole('table', { name: '全組番' })).toBeVisible();
});

test('uses keyboard for tabs, list rows, and evidence', async ({ page }) => {
  await page.goto('/races?date=2026-12-19&stadium=24');
  await page.getByRole('link', { name: '12R' }).focus();
  await expect(page.getByRole('link', { name: '12R' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: '大村 12R' })).toBeVisible();

  await page.getByRole('tab', { name: '概要' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: '全組番・オッズ' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('table', { name: '全組番' })).toBeVisible();
  await page.locator('[data-combination="1-3-2"]').focus();
  await expect(page.locator('[data-combination="1-3-2"]')).toBeFocused();

  await page.getByRole('tab', { name: '概要' }).click();
  await page.getByRole('button', { name: '根拠を見る' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: '根拠' })).toBeVisible();
  await page.keyboard.press('Escape');
});

test('opens a full-width evidence drawer on a smartphone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/races/48201?tab=overview');
  await page.getByRole('button', { name: '根拠を見る' }).click();
  const drawer = page.getByRole('dialog', { name: '根拠' });
  await expect(drawer).toBeVisible();
  const box = await drawer.boundingBox();
  expect(box?.width ?? 0).toBeGreaterThan(360);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: '根拠を見る' })).toBeFocused();
});

test('opens the detail from the deadline area of a race row', async ({ page }) => {
  await page.goto('/races?date=2026-12-19&stadium=24');
  const row = page.getByRole('row').filter({ hasText: '12R' });
  await expect(row).toBeVisible();
  const deadline = await row.getByText('20:40').boundingBox();
  if (!deadline) throw new Error('締切が表示されていません');
  await page.mouse.click(deadline.x + deadline.width / 2, deadline.y + deadline.height / 2);
  await expect(page.getByRole('heading', { name: '大村 12R' })).toBeVisible();
});

test('opens odds directly and fits rank, combination, probability and odds together', async ({ page }) => {
  await page.goto('/races?date=2026-12-19&stadium=all');
  await page.getByRole('link', { name: '大村 第12レース オッズ' }).click();
  await expect(page.getByRole('tab', { name: '全組番・オッズ' })).toHaveAttribute('aria-selected', 'true');
  const odds = page.getByRole('table', { name: '全組番' });
  await expect(odds.locator('tbody tr').first().locator('td').last()).toBeInViewport({ ratio: 1 });
  await page.getByRole('link', { name: '開催一覧へ戻る' }).click();
  await expect(page).toHaveURL(/date=2026-12-19&stadium=all/);
  await page.getByRole('link', { name: '大村 第12レース 結果' }).click();
  await expect(page.getByRole('tab', { name: '確定結果' })).toHaveAttribute('aria-selected', 'true');
});

test('switches reference time from the collapsed controls and returns to latest', async ({ page }) => {
  await page.goto('/races/48201?tab=overview');
  const input = page.getByLabel('参照時刻（日本時間）');
  await expect(page.getByRole('table', { name: '出走表' })).toBeVisible();
  await expect(input).toBeHidden();
  await page.getByText('参照時刻を変更').click();
  await input.fill('2026-12-19T20:36:00');
  await page.getByRole('button', { name: 'この時刻を表示' }).click();
  await expect(page).toHaveURL(/as_of=2026-12-19T11%3A36%3A00Z/);
  await page.getByRole('button', { name: '最新へ戻る' }).click();
  await expect(page).not.toHaveURL(/as_of/);
});

test('compares entry data without losing the boat and racer on narrow screens', async ({ page }) => {
  await page.goto('/races/48201?tab=overview');
  const table = page.getByRole('table', { name: '出走表' });
  const first = table.getByRole('row').filter({ hasText: '山田太郎' });
  const switchView = (name: string) =>
    page.getByRole('group', { name: '比較項目' }).getByRole('button', { name, exact: true }).click();
  await expect(first).toContainText('A1長崎');
  await switchView('選手');
  await expect(first).toContainText('52.5kg');
  await switchView('成績');
  await expect(first.getByRole('cell').allTextContents()).resolves.toEqual([
    expect.stringContaining('山田太郎'), '6.85', '48.32%', '67.41%', '7.12', '55.00%', '72.50%',
  ]);
  await expect(table.getByRole('row').filter({ hasText: '伊藤三郎' }).getByText('—')).toHaveCount(3);
  await switchView('機力');
  await expect(first).toContainText('38.52%');
  await first.getByText('50.00%').scrollIntoViewIfNeeded();
  await expect(first.getByRole('link', { name: '山田太郎' })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await switchView('直前');
  await expect(first).toContainText('52.2kg');
  await expect(first).toContainText('-0.5°');
  await expect(first).toContainText('0個');
  await switchView('概要');
  await expect(table.getByText('最速')).toHaveCount(2);
  await page.goto('/races/48201?tab=overview&scenario=before_exhibition');
  await switchView('直前');
  await expect(first.getByText('—')).toHaveCount(5);
});

test('compares historical results by frame, meeting and winning technique', async ({ page }) => {
  await page.goto('/races/48201?tab=overview');
  const table = page.getByRole('table', { name: '出走表' });
  const first = table.getByRole('row').filter({ hasText: '山田太郎' });
  const views = page.getByRole('group', { name: '比較項目' });
  const frame = page.getByRole('combobox', { name: '対象枠' });
  await views.getByRole('button', { name: '枠別勝率' }).click();
  await expect(first.getByRole('cell')).toHaveText([
    /山田太郎/, '1枠', '12走', '8.00', '50.0%', '75.0%', '83.3%',
  ]);
  await frame.selectOption('6');
  await expect(first.getByText('0.0%', { exact: true })).toBeVisible();
  await views.getByRole('button', { name: '決まり手' }).click();
  await expect(frame).toHaveValue('all');
  await expect(first.getByText('14勝')).toBeVisible();
  await frame.selectOption('current');
  await expect(first.getByText('6勝')).toBeVisible();
  await expect(first.getByText('83.3%')).toBeVisible();
  await frame.selectOption('6');
  await expect(first.getByText('0勝')).toBeVisible();
  await expect(first.getByText('—')).toHaveCount(7);
  await views.getByRole('button', { name: '今節成績' }).click();
  await expect(first.getByText('ST 0.14')).toBeVisible();
  await expect(first.getByText('2枠 → 2コース')).toBeVisible();
  await first.getByText('ST 0.09').scrollIntoViewIfNeeded();
  await expect(first.getByRole('link', { name: '山田太郎' })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('compares venue measurements, comments, standings, course outcomes and starts', async ({page}) => {
  await page.goto('/races/48201?tab=overview');
  const table = page.getByRole('table', {name:'出走表'});
  const first = table.getByRole('row').filter({hasText:'山田太郎'});
  const select = (name:string) => page.getByRole('button',{name,exact:true}).click();
  await select('独自展示');
  await expect(table.getByRole('cell').filter({hasText:'36.62'})).toHaveCount(2);
  await expect(first.getByText('1位 / 6艇')).toHaveCount(2);
  await select('機力評価');
  await expect(first.getByText('◎')).toBeVisible();
  await expect(first.getByText(/出足に余裕/)).toBeVisible();
  await select('今節成績');
  await select('得点率・前検順位');
  await expect(first.getByText('8.50')).toBeVisible();
  await expect(first.getByText('6.68秒')).toBeVisible();
  await expect(first.getByText('48人中')).toBeVisible();
  await select('展開');
  await expect(first.getByText('50.0%')).toBeVisible();
  await expect(first.getByText('5 / 12走')).toBeVisible();
  await select('近況・ST');
  await expect(first.getByText('10走',{exact:true})).toBeVisible();
  await page.getByRole('combobox',{name:'集計対象'}).selectOption('30');
  await expect(first.getByText('30走',{exact:true})).toBeVisible();
  await first.getByRole('cell').last().scrollIntoViewIfNeeded();
  await expect(first.getByRole('link',{name:'山田太郎'})).toBeInViewport();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.goto('/races/48201?tab=overview&scenario=before_exhibition');
  await select('独自展示');
  await expect(first.getByText('—')).toHaveCount(6);
});

test('compares model outputs, odds returns and water conditions', async ({page}) => {
  await page.goto('/races/48201?tab=overview');
  const table = page.getByRole('table', {name:'出走表'});
  const first = table.getByRole('row').filter({hasText:'山田太郎'});
  await page.getByRole('button',{name:'AI予測',exact:true}).click();
  await expect(page.getByText(/14 \/ 80走/)).toBeVisible();
  await expect(first.getByText(/前 32.0%/)).toBeVisible();
  await page.getByText('算出方法と予測の根拠').click();
  await expect(page.getByText(/1号艇 展示タイム/)).toBeVisible();
  await page.getByRole('button',{name:'水面別'}).click();
  const filter=page.getByRole('combobox',{name:'比較条件'});
  await expect(filter).toHaveValue('向かい風');
  await expect(first.getByText('18走')).toBeVisible();
  await filter.selectOption('night');
  await expect(first.getByText('29走')).toBeVisible();
  await page.getByText('当日の潮位（日本時間）').click();
  await expect(page.getByRole('img',{name:/天文潮位/})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.getByRole('link',{name:'全120組を見る'}).click();
  const row=page.locator('[data-combination="1-3-2"]');
  await expect(row.getByText('250.3%')).toBeVisible();
  await page.getByRole('button',{name:'期待回収率で並べ替え'}).click();
  await expect(row.getByText('250.3%')).toBeVisible();
});
