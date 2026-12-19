# AGENTS.md

このリポジトリはボートレース予測のフロントエンドです。実装の正は `docs/boatrace_frontend_design.md` です。

- 画面は React、TypeScript（strict）、Vite、Mantine で作る。
- 通信先は同一オリジンの `/api/v1` に限る。MySQL、モデル、LLM へ直接つなない。
- 開発中は `VITE_USE_MOCKS=true` で MSW を使い、同じ URL に `fetch` する。
- `src/api/generated/schema.d.ts` は OpenAPI から生成する。直接編集しない。
- テストと Storybook のストーリーは対象ファイルと同じ場所に置く。
- 設計書に無いライブラリや機能は足さない。
