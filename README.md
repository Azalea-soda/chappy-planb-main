# お母さんの相棒チャッピー — Plan-B

このリポジトリは、チャッピーのPlan-B再構築版の正本です。

## 構成
- `preview/` — お母さんが使う画面、画像、PWA設定
- `workers/planB/` — Plan-B Worker、D1スキーマ、マイグレーション、隔離検証資料
- `.github/workflows/` — 現在は旧ソース取込用ワークフローのみ

## 運用ルール
- このリポジトリの `main` をPlan-Bの正本として扱います。
- 旧リポジトリ `chappy-room-main` は履歴・参照用として扱い、通常の作業先にしません。
- 旧TEST Workerへ自動接続・フォールバックしません。
- Worker接続先は、実際のPlan-B Workerを構築・検証するまで空欄のままです。
- Cloudflare Worker/D1の作成・変更・デプロイ、Pages公開は、別途確認と明示的な承認を得てから行います。
- 秘密情報はソースに書かず、GitHub/CloudflareのSecrets等で管理します。
- お母さん向け画面のレイアウト・画像・ボタン寸法は、明示的な承認なしに変更しません。

## GitHub Actionsに関する注意
現在の `.github/workflows/import-planb-source.yml` は旧リポジトリのブランチからファイルを再コピーするための履歴的なワークフローです。現在の `main` には、Pages公開やビルド・検証を行うワークフローはありません。**Import Plan-B source は実行しないでください。** 現在のPlan-Bコードを過去のソースで上書きするおそれがあります。

## Pages
公開先候補: https://azalea-soda.github.io/chappy-planb-main/

Pagesの有効化・公開は未確認です。候補URLを公開済みURLとして扱わないでください。

## Worker接続
`preview/worker-config.js` のWorker URLは意図的に空欄です。実際のPlan-B Workerを構築・検証するまで変更しません。
