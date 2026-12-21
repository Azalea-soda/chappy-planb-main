# 会話への未承認M/C候補接続 — 2026-12-21 更新

## ユーザー承認済みの設計
- 未承認の M（mother）/ C（chappy）候補は、お母さんとの会話を豊かにする参考情報として自然に利用してよい。
- 候補は誤り・古さ・誤分類の可能性があるため、確定情報として断言しない。必要なときは自然に確認する。
- 正式に承認された記憶と候補が食い違う場合、承認済み記憶を優先する。
- 会話から候補を正式登録・承認・削除した扱いにしない。
- fixed_rule と unknown は会話用候補APIの対象外。管理者の確認対象のままにする。
- 管理画面の候補確認・承認・却下は管理者専用。会話での参考利用とは別の権限経路にする。

## 現在の実装（Plan-B main）
- Worker `POST /memory-candidates`: 管理者認証が必要。従来の管理用 `memory_candidates` リストを返す。
- Worker `POST /conversation-memory-candidates`: 端末認証が必要。pending_memory_items から status='new' かつ domain IN ('mother','chappy') の候補だけを読み取り専用で返す。
- Frontend `preview/index.html`: 会話用候補を `/conversation-memory-candidates` から取得。
- 会話プロンプト: 未承認候補を自然な参考情報として活用可能と明記。断言禁止、承認済み記憶優先、管理画面の存在を母親に説明しない。
- Admin UI: 候補は確認前の未確定情報であり、必要に応じて修正・正式登録する待機場所として説明。

## 検証と履歴
- Plan-B main route/prompt/admin copy commit: `97d71915d47fc95e382ab431d6442cdb143f03a4`.
- Pre-change backup: `chappy-backup/backups/2026-12-21/before-conversation-candidate-route-cleanup/`; backup commit `75c351b0ac16701d7684904391947c39aeb5a5e9`.
- Repository static route and prompt assertions passed at the time of commit. This does not verify a deployed Worker or real D1.
- The isolated Worker auth verification now checks both route permissions: admin-only `/memory-candidates` and device-only `/conversation-memory-candidates`.
- No live Worker/D1, Pages, secrets, DNS, or production endpoint was changed by the route/prompt work.
