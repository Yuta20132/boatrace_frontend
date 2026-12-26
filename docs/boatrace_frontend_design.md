# boatrace_frontend 設計書

**React・TypeScript・Mantine ｜ 初期設計案 ｜ 2026-12-19**

最初の完成目標は、大村の当日レースを選び、締切前の出走表・展示・予測確率・解説を1画面で確認できること。レース後は、予測時点の記録と確定結果を見比べられるようにする。まず固定JSONで画面を作り、同じコンポーネントをFastAPIに接続する。

本書の画面、ファイル、コマンドは実装案。データ契約は `boatrace_api_design.md` と `boatrace_agent_design.md` のv1を参照する。例は架空の大村12Rで統一した。

## 1. システム内の役割

```mermaid
flowchart TD
    A["crawler・出走表と展示"] --> B["FastAPI"]
    C["predictor・予測確率"] --> B
    C --> D["agent・解説と根拠"]
    D --> B
    B --> E["React・レース詳細"]
    F["MSW・固定JSON"] -. 開発時 .-> E
    E --> G["予測時点の表示"]
    E --> H["最新情報と確定結果"]
```

フロントエンドは表示、並べ替え、絞り込み、時刻の切り替えを担当する。通信先は同一オリジンの `/api/v1` に集約する。MySQL、モデル、LLMへ直接接続しない。確率の補正、欠場による予測の失効、根拠の生成は各バックエンドで行う。

| 採用案 | 用途 |
|---|---|
| React、TypeScript、Vite | ブラウザ向けSPA。型チェックはstrict |
| Mantine、Tabler Icons | 表、タブ、通知、ドロワー、アイコン |
| React Router | 開催日、場、対象レース、タブ、過去の参照時刻をURLに保持 |
| TanStack Query、fetch | キャッシュ、再取得、キャンセル、ポーリング |
| openapi-typescript | FastAPIから出力したOpenAPI定義から通信型を生成 |
| MSW、Storybook | 固定JSONによる開発、状態別の表示確認 |
| Vitest、Testing Library、Playwright | 変換関数、画面操作、ブラウザの一連の動作を検証 |

## 2. 画面とURL

| 画面 | URL例 | 主な操作 |
|---|---|---|
| 開催一覧 | `/races?date=2026-12-19&stadium=24` | 前日・今日・翌日、場の切り替え、レース選択 |
| レース詳細 | `/races/48201?tab=overview` | 6艇の比較、上位5組、解説、根拠の確認 |
| 全組番・オッズ | `/races/48201?tab=trifectas` | 120組の検索、1着艇の絞り込み、確率・倍率の並べ替え |
| 確定結果 | `/races/48201?tab=result` | 着順、本番ST、決まり手、払戻、返還、予測順位の照合 |
| 過去時点 | `/races/48201?tab=overview&as_of=2026-12-19T11:36:00Z` | 指定時点で公開済みの情報を表示、最新へ戻る |

初回は日本時間の当日・大村を選択する。場の選択肢は「全場」と指定日にレースがある場に限る。選択中の場に開催がなければ「全場」に戻す。ブラウザの戻る操作で日付・場・一覧のスクロール位置を戻す。別のレースに移動したら開いていた根拠と艇番フィルターを解除する。

### 開催一覧

- ヘッダーに日付・場・更新時刻・再読み込みを置く。複数場では締切順、同時刻は場番号・レース番号順とする。
- 行には場名、R番号、締切、開催状態、予測状態を表示する。締切済みでも結果が未確定なら「結果待ち」とする。
- 成功かつ空配列なら「この日は開催がありません」。通信失敗なら日付と場を維持したまま再試行を表示する。

### レース詳細の配置

| 位置 | PC | スマートフォン |
|---|---|---|
| 上部 | 大村 12R、締切20:40、状態、最新／過去、更新時刻 | 場・R・締切を最上部に固定。警告を直下に表示 |
| 本文 | 左側約60%に出走表・展示・気象、右側約40%に上位5組と解説 | 上位5組、出走表、解説の順。画面全体の横スクロールを防ぐ |
| 詳細 | 選んだ根拠を右ドロワーで開く | 全幅ドロワー。閉じると元の操作位置へ戻る |
| 下部 | 全組番と結果はタブで切り替える | タブを上部に置き、現在の画面をURLに反映 |

### 出走表の列

| 表示 | データ | 整形ルール |
|---|---|---|
| 艇番・選手 | entry_number、racer_name、racer_number | 1〜6号艇の順。枠色に加えて数字を常に表示 |
| 平均ST | average_st | 出走表の平均値。展示ST・本番STとは列を分ける |
| 展示ST・進入 | exhibition_st、exhibition_course | 負の展示STは F.02 のように表示。0は0.00、nullは「—」 |
| 展示タイム | exhibition_time_sec | 秒単位、小数2桁。全6艇が揃えば同率を含む最速艇を強調 |
| 1着確率 | first_place_probabilities | 配列の添字は艇番−1。欠場で行を隠しても添字を詰めない |

スマートフォンでは艇番・選手名を固定し、進入や平均STは表内で横にスクロールできるようにする。気象は表の上に風速・波高・水温をまとめる。中止・欠場・安定板・進入固定を区別し、取得できていない条件を「なし」と断定しない。

## 3. FastAPIとの対応

すべてGET。以下のパスには `/api/v1` を付ける。成功時は data と meta、失敗時は error を扱う。IDは文字列として維持する。開催一覧は指定日の全レースを取得し、画面の stadium と stadium_number を照合して絞り込む。

| 利用箇所 | パス | 取得タイミング |
|---|---|---|
| 場選択 | /stadiums | 一覧初回。場名解決にも使う |
| 一覧 | /races | 初回・日付変更・明示更新 |
| 詳細 | /races/{race_id} | 初回・参照時刻変更・明示更新。出走表、気象、上位5組、解説状態をまとめて描画 |
| 予測状態 | /races/{race_id}/predictions | 予測待ちの間。ID・状態が変われば詳細を更新 |
| 予測分布 | /predictions/{prediction_id} | ready時に1着確率用にlimit=5。全組番表示時はlimit=120 |
| 解説 | /predictions/{prediction_id}/analysis | 詳細で生成中の場合のみ定期取得 |
| 根拠 | /predictions/{prediction_id}/evidence | 「根拠を見る」を押したとき |
| オッズ | /races/{race_id}/odds | 全組番タブを開いたとき。予測と独立して再試行できる |
| 確定結果 | /races/{race_id}/result | 最新表示の結果タブを開いたときだけ |

### 3連単とオッズの表示

1. 組番は順序を保った3整数の配列として受け取る。配列をハイフンで連結した値で同じレースのオッズを照合する。行番号では結合しない。
2. 確率は0〜1の値を百分率に変換し、0.084は8.4%と表示する。比較は丸める前の値で行い、上位5組の和を100%に調整しない。
3. 同率なら艇番の辞書順。確率以外で並べ替えても元の予測順位を保持する。倍率が欠測なら「—」とし、並び順の末尾に置く。
4. オッズの参照時刻、配信元の更新時刻、締切時オッズかどうかを明示する。予測時点の倍率を見る場合はオッズAPIだけに prediction_at_utc を指定する。最新倍率とは列見出しを分ける。
5. 結果の予測順位を示す場合は対象予測の全120組を取得する。未取得なら「順位未確認」とし、上位5組にないだけで圏外と判定しない。同着は複数の的中組番を表示する。

### Agentの解説

payload.summary、observations、limitationsをそれぞれ「予測の要約」「確認できた事実」「不足している情報」として配置する。各observationsのevidence_idsを根拠一覧へ対応付け、艇番・値・単位・利用可能時刻を表示する。見つからない根拠は「根拠を取得できません」とし、最新の展示値で埋めない。本文はテキストとして描画する。

## 4. 時刻、キャッシュ、状態管理

### 予測と公開時刻の違い

| 日本時間の例 | 起きたこと | その時点で見せる内容 |
|---|---|---|
| 20:35:00 | 20:40締切の5分前。予測入力を確定 | 公開までは「予測待ち」 |
| 20:35:04 | pred_001を公開 | 確率と「解説を生成中」 |
| 20:35:12 | ana_001を公開 | 同じ予測IDに対応する解説 |
| 20:36:00 | 表示の参照時刻 | 予測・解説とも表示可能 |

過去表示で20:35:08を選んだ場合、20:35:12の解説は表示しない。prediction_at_utc は入力の基準時刻であり、画面の as_of とは異なる。最新モードでは as_of を送信せず、過去モードでは対応する全リクエストに同じUTC値を渡す。過去モードではポーリングと結果取得を止める。結果タブのURLに as_of があれば過去の概要に戻す。

### TanStack Queryのキー案

```ts
type AsOf = string | null;
export const keys = {
  races: (date: string, stadium: number | null) => ['races', date, stadium] as const,
  detail: (raceId: string, at: AsOf) => ['race', raceId, at] as const,
  status: (raceId: string, at: AsOf) => ['prediction-status', raceId, at] as const,
  prediction: (id: string, at: AsOf, limit: number) => ['prediction', id, at, limit] as const,
  analysis: (id: string, at: AsOf) => ['analysis', id, at] as const,
  evidence: (id: string, at: AsOf) => ['evidence', id, at] as const,
  odds: (raceId: string, at: AsOf) => ['odds', raceId, at] as const,
  result: (raceId: string) => ['result', raceId] as const,
};
```

nullは最新表示。取得関数はQueryが渡すAbortSignalをfetchに渡す。別レース・別時点への切り替え中は前のデータを表示しない。予測IDの変更時は古い解説のポーリングと根拠ドロワーを閉じ、応答の prediction_id が一致するか再確認する。

| 状態 | 表示と動作 |
|---|---|
| 初回取得中 | 対象領域のSkeleton。既に取得済みの独立した領域は残す |
| prediction_status=pending | 出走表を表示。最新表示かつ締切前のみ予測状態を15秒ごとに確認する案 |
| ready | 予測を表示。締切前は詳細を30秒ごとに再取得し、欠場・締切変更を反映する案 |
| unavailable | 古い予測と解説を隠し、warningsから対象外・欠場・中止などの理由を示す |
| analysis=null | 対象の予測が未公開なら解説待ちの通信も行わない |
| pending / running | 解説を5秒間隔で最大12回確認。上限後は「解説を再確認」を表示し、失敗とは断定しない |
| ready / fallback | 本文を表示。fallbackには「固定ルールによる要約」と明記 |
| failed | 解説欄だけに「解説を取得できません」。確率は維持 |
| 400 / 401 / 403 / 404 | 入力修正・再認証・権限不足・対象なしを区別し、自動再試行しない |
| 503・通信断 | 最終取得時刻と更新失敗を表示。前回値を最新として扱わず、手動再試行を出す |

非表示タブでは自動更新を中断する。復帰時は最新モードのレース状態を再確認する。解説の回数は予測IDごとに管理し、詳細の再取得でリセットしない。締切到達・画面離脱・予測失効で停止する。再試行を含め自動通信が上限を超えないようにする。

## 5. ディレクトリ構成

```text
boatrace_frontend/
├── AGENTS.md
├── README.md
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── .env.example
├── .storybook/
├── openapi/openapi.json
├── src/
│   ├── main.tsx
│   ├── app/
│   │   ├── App.tsx
│   │   ├── providers.tsx
│   │   ├── router.tsx
│   │   └── theme.ts
│   ├── api/
│   │   ├── generated/schema.d.ts
│   │   ├── client.ts
│   │   ├── queryKeys.ts
│   │   └── errors.ts
│   ├── pages/
│   │   ├── RaceListPage.tsx
│   │   └── RaceDetailPage.tsx
│   ├── features/
│   │   ├── races/
│   │   │   ├── api.ts
│   │   │   ├── RaceFilters.tsx
│   │   │   ├── RaceList.tsx
│   │   │   ├── RaceHeader.tsx
│   │   │   └── EntryTable.tsx
│   │   ├── predictions/
│   │   │   ├── api.ts
│   │   │   ├── TopCombinations.tsx
│   │   │   ├── TrifectaTable.tsx
│   │   │   └── usePredictionStatus.ts
│   │   ├── analysis/
│   │   │   ├── AnalysisSection.tsx
│   │   │   ├── EvidenceDrawer.tsx
│   │   │   └── useAnalysis.ts
│   │   ├── odds/
│   │   │   ├── api.ts
│   │   │   └── joinOdds.ts
│   │   └── results/ResultSection.tsx
│   ├── components/
│   │   ├── BoatBadge.tsx
│   │   ├── FetchError.tsx
│   │   └── Timestamp.tsx
│   ├── lib/
│   │   ├── datetime.ts
│   │   └── formatters.ts
│   └── mocks/
│       ├── browser.ts
│       ├── handlers.ts
│       ├── scenarios.ts
│       └── fixtures/
├── e2e/race-detail.spec.ts
└── docs/boatrace_frontend_design.md
```

ページはURLと配置を管理し、機能ごとのフックが通信と状態を扱う。表やカードはpropsで表示に必要な値を受け取る。テストとStorybookのストーリーは対象ファイルと同じ場所に置く。OpenAPIから生成したファイルは直接編集しない。

## 6. モックから実APIへ

### 最初に用意するfixture

API設計書と同じ `GET /api/v1/predictions/pred_001?limit=1` の例。1件取得の表示確認に使う。全組番のテストには重複しない120組が必要。

```json
{
  "data": {
    "race_id": "48201",
    "prediction_id": "pred_001",
    "run_id": "v001_baseline_20261219_010000",
    "prediction_at_utc": "2026-12-19T11:35:00Z",
    "published_at_utc": "2026-12-19T11:35:04Z",
    "first_place_probabilities": [0.52, 0.15, 0.18, 0.08, 0.04, 0.03],
    "trifectas": [{"combination": [1, 3, 2], "probability": 0.084}]
  },
  "meta": {"total": 120, "limit": 1, "as_of": "2026-12-19T11:36:00Z"}
}
```

| シナリオ | モックの応答 | 確認する動作 |
|---|---|---|
| before_exhibition | 6艇、展示のみnull、予測待ち | 出走表が消えない |
| analysis_running | pred_001の解説を2回running、3回目にready | 確率を先に表示して解説だけ切り替わる |
| prediction_changed | pred_002に変更後、遅れてpred_001の解説を返す | 古い解説が混ざらない |
| withdrawn | 欠場情報とunavailable | 古い確率と根拠が残らない |
| historical | 同じレースで参照時刻だけ変更 | 解説の公開前後を再現し、結果APIへの通信はゼロ |
| odds_missing | 一部の組番の倍率なし | 行のずれがなく欠測は「—」 |
| result_tie | 同着・複数の払戻 | 対象組番をすべて表示 |
| offline | オッズだけ503 | 展示・確率・解説は引き続き参照できる |

### 開発コマンド案

初期案ではnpmを使用する。以下はpackage.jsonのスクリプトとロックファイルを用意した後の操作例。

```bash
npm ci
VITE_USE_MOCKS=true npm run dev
npm run storybook
npm run typecheck
npm run test -- --run
npm run test:e2e
npm run build
```

実APIへの切り替え時は、FastAPIの `docs/openapi.json` をフロントの `openapi/openapi.json` に同期する。npmの開発依存にopenapi-typescriptを固定し、次のコマンドで型を生成する。

```bash
npm exec -- openapi-typescript openapi/openapi.json -o src/api/generated/schema.d.ts
VITE_USE_MOCKS=false npm run dev
```

- モック時も同じURLにfetchする。開発時だけMSWを起動し、初回リクエストの前に準備を完了する。モック未定義のAPIはテストでエラーにする。
- 実APIではViteの開発プロキシで `/api` をFastAPIへ転送する。同じホストでの開発例は `http://127.0.0.1:8000`。別コンテナで動かす場合は共有ネットワーク上のAPIサービス名を使う。
- ミニPCではビルドしたdistを配信し、同一オリジンの `/api/` だけをFastAPIに転送する。SPAの直接アクセスはindex.htmlに戻し、APIの404をHTMLで置換しない。VITE_変数には公開可能な設定だけを入れる。

### APIと実装前に合意する項目

API設計書では詳細の一部が項目一覧で示されている。次のキーはフロント側の提案であり、OpenAPI確定時に照合する。

| 対象 | 提案 |
|---|---|
| 詳細の上位5組 | data.prediction.trifectas に全組番APIと同じ要素型を使う |
| 根拠一覧 | data を evidence_id、metric、entry_number、value、unit、available_at_utc を持つ配列にする |
| オッズ | data.items の各要素に combination と odds を持たせ、スナップショット単位で source_updated_at_utc、取得時刻、is_closing を添える |
| 結果 | data.status、entries、payouts、refund_entries を返し、未確定と返還を区別する |

## 7. 実装順と完了条件

| Phase | 成果物 | 完了条件 |
|---|---|---|
| 1 | Vite・Mantine・ルーティング・MSW | FastAPIを起動せず大村の一覧から12Rを開ける |
| 2 | 出走表・展示・気象・条件 | 6艇を比較でき、欠損とゼロ、欠場と未掲載が区別できる |
| 3 | 予測とオッズ | 上位5組から全120組へ移動でき、並べ替え後も倍率が一致する |
| 4 | Agent連携 | 解説の生成待ち、失敗、代替表示、根拠の確認ができる |
| 5 | 過去表示・結果 | 同じレースを異なる参照時刻で開いても未来の情報が混ざらない |
| 6 | FastAPI接続・ミニPC配信 | モック無効で動作し、PCとスマートフォン両方で再読み込みできる |

### リリース前チェック

- [ ] Vitestで確率表示、展示STの負数・ゼロ・null、組番照合、日本時間の日付境界を確認する。
- [ ] 仮想時計で5秒間隔・最大12回と、締切・画面離脱・予測変更による停止を検証する。
- [ ] Storybookで通常・取得中・失敗・欠場・非開催・締切後を比較する。
- [ ] Playwrightで幅390pxと1280pxの表示、一覧から詳細へ進んで戻る操作、直接URLの再読み込みを検証する。
- [ ] キーボードでタブ・行・根拠を操作でき、色を使わずに艇番と異常状態が判別できる。
- [ ] APIのJSON例とモックを照合し、型生成後に差分と型エラーを確認する。
