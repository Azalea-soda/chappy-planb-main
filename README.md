# お母さんの相棒チャッピー — Plan-B

このリポジトリは、チャッピーのPlan-B再構築版の管理元です。

## 構成
- `preview/` — お母さんが使う画面、画像、PWA設定
- `workers/planB/` — Plan-B Worker、D1スキーマ、マイグレーション、検証資料
- `.github/workflows/` — ソース検査と手動実行に限定したPages公開ワークフロー

## 運用ルール
- このリポジトリの `main` をPlan-Bの正本として扱います。
- 旧リポジトリ `chappy-room-main` は履歴・参照用として変更しません。
- 旧TEST Workerへ自動接続・フォールバックしません。
- Worker接続先は、Plan-B Workerの構成・セキュリティ・動作を確認するまで空欄のままです。
- Cloudflare Worker/D1の作成・変更・デプロイ、Pages公開は、別途確認と明示的な承認を得てから行います。
- 秘密情報はソースに書かず、GitHub/CloudflareのSecrets等で管理します。
- お母さん向け画面のレイアウト・画像・ボタン寸法は、明示的な承認なしに変更しません。

## Pages
公開先候補: https://azalea-soda.github.io/chappy-planb-main/

Pagesの有効化・公開はまだ行っていません。ワークフローは誤公開防止のため `workflow_dispatch`（手動実行）のみです。公開設定と実行は、内容確認後に別途承認を得て行います。

## Worker接続
`preview/worker-config.js` のWorker URLは意図的に空欄です。実際のPlan-B Workerを構築・検証するまで変更しません。
