# boatrace_frontend

大村の当日レースを選び、締切前の出走表・展示・予測確率・解説を確認するための React SPA です。設計は [docs/boatrace_frontend_design.md](docs/boatrace_frontend_design.md) を参照してください。

通信先は同一オリジンの `/api/v1` です。開発時は `VITE_USE_MOCKS=true` で MSW を使い、実APIではモックを無効にします。

## 必要環境

- Node.js 22.22 以降
- npm

TypeScript は 5.9 系に固定しています。設計書が指定する `openapi-typescript` 7.13 が TypeScript 7 では動きません。

## インストールと起動

```bash
npm ci
VITE_USE_MOCKS=true npm run dev
```

ブラウザで `http://localhost:5173/races?date=2026-12-19&stadium=24` を開くと、モックの大村 12R を確認できます。初回表示の日付は日本時間の当日、場は大村です。一覧の `GET /api/v1/races` は `date` と任意の `stadium_number` で絞ります。2026-12-19 は大村 10R と 12R、2026-12-20 は大村 10R・11R・12R、2026-12-18 は開催なしです。全場では仮置きの別場も含みます。仮置き場の番号と名称はモック専用であり、API契約ではありません。日本時間の当日がこれらの日付以外なら、初回表示用に当日も開催ありとします。一覧は締切順、同時刻は場番号・レース番号順です。締切後で結果が未確定の行は「結果待ち」と出します。一覧行に結果確定のキーは設計に無いため、締切時刻と開催状態から出しています。

モック開発用の `scenario` クエリで状態を切り替えられます。このクエリは MSW 用であり、API契約ではありません。

- 通常: `/races/48201?tab=overview`
- 展示前: `/races/48201?tab=overview&scenario=before_exhibition`
- 欠場: `/races/48201?tab=overview&scenario=withdrawn`
- 条件未取得: `/races/48201?tab=overview&scenario=conditions_unfetched`
- 中止: `/races/48201?tab=overview&scenario=cancelled`
- 全120組: `/races/48201?tab=trifectas`
- 倍率欠測: `/races/48201?tab=trifectas&scenario=odds_missing`
- オッズ不通: `/races/48201?tab=overview&scenario=offline`
- 解説生成中: `/races/48201?tab=overview&scenario=analysis_running`
- 解説失敗: `/races/48201?tab=overview&scenario=analysis_failed`
- 解説の代替表示: `/races/48201?tab=overview&scenario=analysis_fallback`
- 根拠欠測: `/races/48201?tab=overview&scenario=evidence_missing`
- 過去時点（解説公開前）: `/races/48201?tab=overview&as_of=2026-12-19T11:35:08Z`
- 過去時点（解説公開後）: `/races/48201?tab=overview&as_of=2026-12-19T11:36:00Z`
- 過去表示: `/races/48201?tab=overview&scenario=historical&as_of=2026-12-19T11:35:08Z`
- 同着結果: `/races/48201?tab=result&scenario=result_tie`
- 同着以外の確定結果: `/races/48201?tab=result&scenario=result_confirmed`
- 予測ID変更: `/races/48201?tab=overview&scenario=prediction_changed`
- 根拠取得失敗: `/races/48201?tab=overview&scenario=evidence_error`
- 一覧の初回失敗: `/races?date=2026-12-19&stadium=24&scenario=list_error`
- 更新失敗後の前回値: `/races?date=2026-12-19&stadium=24&scenario=refresh_fail`
- 全場: `/races?date=2026-12-19&stadium=all`
- 選手（出走表の選手名または登録番号から）: `/racers/4001`

選手ページは設計書に無い画面です。表示は選手名、登録番号、その選手が出走したレースだけです。モックの `GET /api/v1/racers/{racer_number}` と `races_provisional`、`meeting_date_provisional` は仮置きであり、API契約ではありません。レース一覧は既存の架空出走表から組み立てます。

中止・欠場・安定板・進入固定のモック項目名は設計書に無いため仮置きです。オッズの `combination`、`odds`、`source_updated_at_utc`、取得時刻、`is_closing` もフロント側の提案であり、API契約ではありません。解説と根拠の応答形も、欠けている設計書では未確定のため仮置きです。確定結果の `status`、`entries`、`payouts`、`refund_entries` はフロント側の提案で、着順・本番ST・決まり手・払戻の項目名も仮置きであり、API契約ではありません。モックの締切は 20:40 JST のまま、解説ポーリングを確認できるよう当日または翌日の開いた時刻にしています。過去表示の `historical` だけは設計例の 2026-12-19 20:40 JST を使います。最新表示では `as_of` を送りません。

その他のコマンド:

```bash
npm run storybook
npm run typecheck
npm run test -- --run
npm run test:e2e
npm run build
```

Playwright を初めて使うときは、先にブラウザを入れます。

```bash
npx playwright install chromium
```

## 実APIへの切り替え

FastAPI の `docs/openapi.json` を `openapi/openapi.json` に同期したあと、型を生成します。

```bash
npm exec -- openapi-typescript openapi/openapi.json -o src/api/generated/schema.d.ts
VITE_USE_MOCKS=false npm run dev
```

開発プロキシは `/api` を `API_PROXY_TARGET`（既定 `http://127.0.0.1:8000`）へ転送します。設定例は `.env.example` にあります。`VITE_` 変数には公開可能な値だけを入れてください。

`openapi/openapi.json` は FastAPI の `docs/openapi.json` と同期します。予測が未公開のときは一覧と詳細が `pending` を返し、仮想購入は空配列です。空や待ちはエラーではなく、予測待ちまたは公開済みなしとして表示します。ミニPCではビルドした `dist` を配信し、`/api/` だけを FastAPI へ転送します。
