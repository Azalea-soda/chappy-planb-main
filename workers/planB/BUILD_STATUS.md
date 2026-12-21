# Plan-B build status — 2026-12-21

## Current source status
- Canonical source: `Azalea-soda/chappy-planb-main`, branch `main`.
- Mother-facing frontend, Worker, PWA assets, D1 schema and provenance migration are present in the repository.
- The Plan-B Worker name is `super-violet-planb`; the development config intentionally has `CHAPPY_LOCAL_ONLY=true`.
- Production template references the existing Plan-B D1 binding and Workers AI binding, but is not deployed.
- `preview/worker-config.js` intentionally has an empty Worker URL. Do not restore or fall back to the retired TEST Worker.
- Pending M/C candidates are available to conversation as unconfirmed reference information. The device-authenticated route is `/conversation-memory-candidates`; `/memory-candidates` is admin-authenticated.
- Voice synthesis is integrated into the same Worker through the TTS Quest VOICEVOX endpoint and explicitly checks for ずんだもん ノーマル (speaker 3).

## Verified from repository source
- 39 application files were imported into this repository and exact path/blob matches were verified against the archived source snapshot.
- Candidate/admin route split and prompt/admin-copy changes are committed in Plan-B main commit `97d71915d47fc95e382ab431d6442cdb143f03a4`.
- Changed files were fetched back and matched their committed blob SHAs.
- Pre-change backups for the route/prompt/admin copy are stored under `chappy-backup/backups/2026-12-21/before-conversation-candidate-route-cleanup/`.
- The earlier authentication verification script referenced the old route contract; it has now been aligned with admin-only and device-only candidate routes.

## Soft-delete work in progress
- Soft-delete implementation is being prepared on branch `feature/soft-delete-records-2026-12-21`; `main` remains unchanged.
- Formal M/C/fixed-rule records retain their original IDs, content, status and provenance; `deleted_at` marks deletion.
- Deleted records are excluded from normal app reads, chat memory-extraction context, and candidate add/correction targets; admin list retains them as read-only entries.
- Migration `0003_soft_delete.sql` is source-only and must not be applied to any D1 without separate explicit approval.

## Not yet verified / blockers
- Runtime: NOT VERIFIED. No live Plan-B Worker is connected or deployed.
- External chat, voice synthesis and memory extraction are blocked by `CHAPPY_LOCAL_ONLY=true` in the current Wrangler config.
- Browser app cannot connect while `preview/worker-config.js` is blank.
- D1 schema/migration application and real memory data migration are NOT VERIFIED and have not been performed.
- Pages publication/production URL are NOT VERIFIED; the repository README records a candidate URL only.
- Android arrows W2 and Galaxy A25-5G behavior, microphone permission, actual speech output, and TTS provider behavior are NOT VERIFIED.
- GitHub Actions: the only workflow currently present in `.github/workflows` is the legacy source-import workflow. It is not a build/test workflow and must not be run as a readiness check; it can overwrite imported paths from the archived source branch.

## Safety boundaries
- No Worker deployment, Pages publication/settings, Cloudflare change, D1 schema/data mutation, secrets, DNS, or Worker URL change has been performed during this review.
- Do not apply `schema.sql` or `migrations/0002_record_sources.sql` to any D1 until the exact target and operation are reviewed and explicitly approved.
- No production/remote endpoint should be connected before auth, D1 schema, secrets, CORS and voice behavior are validated.

## Next safe step
- Finish static source alignment and run the repository's isolated verification suite without any live Cloudflare resources. Then prepare a separate, explicit approval step for any isolated Worker/D1 setup or deployment.
