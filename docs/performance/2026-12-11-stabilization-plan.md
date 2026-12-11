# Willena performance stabilization — 2026-12-11
## Applied production fixes
- study_attempts_session_correct_idx (session_id,is_correct): eliminates two full-table scans when saving an answer.
- progress_sessions_assignment_vocab_mode_idx and study_attempts_vocab_pass_lookup_idx: targeted lookups for assignment stars and vocabulary pass evidence.
- cron job 14 leaderboard refresh changed from every minute to minutes 1,6,11,...,56. Points and existing scoring remain unchanged; rankings may lag up to a refresh cycle.
- New service-role-only record_study_attempt_batch_pilot_v1: exclusively verified profiles with is_ghost=true, class=Load Test. Canonical single-answer RPC unchanged.
- Ghost rollback smoke test passed: five ordered vocabulary attempts, session summary 5/4, same-ID replay produces no extra attempts or progress_attempts, invalid second item rolls back first, deferred triggers executed, no test rows retained.
## Isolated pilot branch (not merged or deployed)
- docs/performance/study-attempt-batch-pilot.sql: pilot implementation based on current canonical function; it must be reconciled with any V1 changes before promotion.
- Cloudflare gateway pilot route verifies request owner equals authenticated user; max 5 attempts, one session, no reward-only payloads.
- shared study-progress.js: opt-in sessionStorage flag willena-study-batch-pilot-v1=1 on ghost devices only. One localStorage key per attempt, 5 attempts or 10 seconds, single-flight, retry backoff, validate every acknowledgment before deleting, coalesce progress reads by unit.
- Word Genius / Sentence Genius finish barrier flushes before rewards. Cache busts included for their pilot assets.
- Mock factory tests passed for 5 answers -> 1 request, ordered IDs, one refresh, failure retained, retry with same ID.
## P0: safety and rollout
1. Verify actual deployed Cloudflare route and build source, deploy to isolated test environment only. Ensure batch endpoint remains ghost-only and normal users retain V1.
2. End-to-end test quiz, spelling coach/test, speaking, sentence coach/unscramble/speaking, grammar, old/new homework, fresh-session cutoff, golden unit, points, stars, Jelly; test offline reload, shared devices, cross-tab acknowledgement, auth switch, storage quota, permanent rejection, pending rewards and navigation.
3. Verify batch mastery/evidence/points vs V1 for wrong/correct sequences, using distinct timestamps. Pilot has per-item mastery and trigger work, only summary deferred; do not claim full set-based write optimization. Assess timestamp and delayed homework expiry behavior.
4. Add durable completion/reward outbox and per-item terminal error handling. Completion barrier must never silently show unearned rewards. Review queue multi-tab acknowledgments and recovery.
5. Ghost load test 1,15,30,50 users, compare RPC counts, p95, failures, lock waits, job runtime, and exact attempt/reward parity. Stop on error. No real student test load.
6. Promote gradually: shared recorder opt-in for small pilot, then WG and SG, then other apps only after audit. Keep V1 rollback path and stable IDs. No blanket switching.
## P1: read-side and identity traffic
- Auth: owner verification is 5s and gateway independently verifies auth; coalesce in-flight verification across shared components, use short bounded cache scoped to session/token and invalidate on logout, token refresh, focus/identity switch. Never use stale identity for writes or disable server authorization.
- Profile: one shared per-student profile promise/cache, dedupe identical requests. Instrument auth and profile requests per screen and student session.
- Homework: use a canonical inbox / mission snapshot and dedupe assignment/progress requests across header, basket, notifications and reports. Replace per-cell repeated computation with incremental invalidation keyed by student, assignment, mode, lexical target and run/fresh-session scope. Keep exact semantics; compare snapshots to current RPC before switching.
- Teacher dashboard: lazy load heavy report tabs, share in-flight requests, stale-while-revalidate last known good snapshot with explicit stale indicator. Never show failed request as zero progress.
- Leaderboard: incremental deltas for points/stars; avoid rescanning history; stagger other cron jobs only with observed workload evidence. Retention jobs must retain required privacy windows.
## P2: app-specific recording audit
- Word Genius regular practice + pilot homework: shared canonical recorder. Legacy reward-only request separate; finish barrier staged.
- Sentence Genius ordinary practice + pilot homework: shared canonical recorder. Legacy assigned homework uses separate recordSentenceHomeworkAnswer; audit that path separately.
- Grammar Genius: verify each lesson/book/naesin/recall mode; shared activity-answer listeners skip some special modes, do not assume uniform write path.
- Free Talking Genius: /api/free-talking-grade handles grading and persistence; keep synchronous scoring/feedback, batch only eligible persistence/derived updates.
- Writing Genius: /api/writing-genius-diary and /api/writing-genius-grade; debounce autosaves while retaining drafts and final submit semantics; do not batch AI grading blindly.
- Legacy students/records.js: batch implementation drops some non-401 HTTP failures; add stable IDs/ack-before-removal, persistent queue, bounded backoff after verifying worker dedup contract. No blind re-send that duplicates points.
- Other apps incl. Listening Genius, puzzles and 내신: audit event-level write path, classify interactive grading vs persistence, share only compatible infrastructure.
## Acceptance
- No lost answers or duplicate points, no scoring or UI redesign, correct homework and Golden Unit awards.
- At least 80% fewer recording RPCs when batches contain 5; measure real batch distribution.
- Peak period target p95 under 1s, error rate below 0.1%, no prolonged attempt lock chains, no cron startup timeouts; validate at actual class changeover and compare equivalent workload.
- Keep current Supabase plan until these fixes are measured. Rollback index only if it causes material write overhead; cron rollback: cron.alter_job(14,schedule=>'* * * * *'). Disable pilot flag/route immediately if tests fail.
