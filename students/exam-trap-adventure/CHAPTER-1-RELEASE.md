# Exam Trap — Chapter 1 staged release

Decision (2026-12-14): the existing 13-mission campaign ends Chapter 1. Chapter 2 is TBD; no title, plot commitment or date. No general release until Will approves after testing as Student A, B and C.

## Phase 1 — legacy demo promotion (implemented)
- Remove the old dashboard auto-popup, reward advertisement, demo leaderboard fetch and notice acknowledgement; retain old demo card eligibility and route until the new campaign pilot entry is ready.
- Commit 7a7fd623c93312d46d28e3d06a59aad3885f0f2d. Pigfish and homework pilot unchanged.
- GitHub commit is verified; live Cloudflare deployment and browser inspection still required.

## Phase 2 — private records foundation (implemented)
- Applied Supabase migration `exam_trap_ch1_private_pilot_records`.
- `public.exam_trap_ch1_pilot_members`: own enabled membership only, no student mutation. Seeded exactly three approved non-ghost student accounts A/B/C. No general access.
- `public.exam_trap_ch1_attempts`: append-only pilot records. Key (student_id, attempt_id); authenticated identity default, no client grant to set student_id or completed_at. Only own enabled membership can read/insert. No anon grant; no update/delete grant. Mission ID constrained to 13 registered IDs, positive bounded time, fixed exam 15 questions and no restart. Generated adjusted_ms = raw_ms + 5000*mistakes except school11. No points or jelly.
- Verified in rolled-back SQL tests: retry 60s + 2 mistakes = 70s; fixed exam = 60s; A reads own record; B/C cannot read A's; nonmember cannot read or insert. Persisted attempts = 0.
- Client-submitted pilot metrics are not proof against manipulation; do not use these records for rewards or competitive public ranking. Before public competition, add server-side validation/anti-abuse policy and decide how pilot data is excluded.

## Phase 3 — pilot client and progression (implemented; live browser acceptance pending)
- Use existing Willena auth/token flow (see v6/rewards.js for identity/token binding); verify own enabled membership using Supabase and fail closed. Dashboard card for A/B/C links to story, not v6. Keep normal students off new pilot entry; old standalone/designer routes stay intact. Existing static previews are not authenticated access boundaries; verify all campaign entry points and make pilot record writes require valid account access.
- Integrate once through shared/core.js finishMission; retain existing rawMs semantics and scoring. Reuse canonical launch/progression owners in story/state.js and story/chapter-two.js; do not add a parallel mission engine.
- Account-scope campaign progress; derive or reconcile completion from authenticated mission records across devices. Never assign unowned browser-local demo/preview history to a signed-in user. Preserve previous legacy data separately. Validate replay, re-login/account switch, failed writes/retry, duplicate attempt UUID and network loss. Do not advance authenticated progress on failed/unconfirmed save without recoverable pending state.
- Persist actual completed attempts only. Admin playtest, standalone, incomplete and failed missions must not write pilot records. Replays should improve PB but never erase an earlier record.
- Report best adjusted time for each retry mission; classroom best accuracy (fewest mistakes) then shortest raw time. Display raw/penalty/accuracy as useful; missing records are blank, never invented. Total is sum of selected 13 PBs, clearly not a continuous run. Use canonical 13 IDs/metadata, independent of player route order.
- Test all 13 missions, both final-route orders, and A/B/C account isolation before offering pilot links. No new point/jelly reward or public ranking in this phase.
- Pilot leaderboard (implemented 2026-12-14): title screen automatically opens the private Chapter 1 board on each authorised entry; trophy button reopens it; Continue dismisses to Yerin/Jihoon. Overall = sum of best adjusted records across all 13, only complete accounts qualify. Individual mission boards use the existing mission metadata; school11 prioritises correct answers then time. Pilot labels A/B/C only. The public invoker RPC calls a private, membership-checking definer; no raw attempt exposure or general access. SQL transaction tests passed for best-record selection, penalty, classroom accuracy, complete-only overall, own row, nonmember denial; no fixture records persisted. Title integration commit 2ed21d61d2b3754bc184abe064765f37100cbe9e. Phase 3 record saving now supplies this board; no test fixtures are persisted. Live browser/deployment check remains required.

## Phase 4 — chapter report (implemented; live browser acceptance pending)
- Reuse current `chapterClear()` semantics (all 13) with authenticated progress in pilot; trigger once after final genuine completion and allow access again from maps. Keep final individual report card.
- Style consistent with retro report cards in shared/core.js. Show Chapter 1 clear, 13 mission personal records, exam accuracy, total personal best time only when complete, replay actions for unlocked missions, return to map/dashboard. Chapter 2: Coming Soon only (TBD).
- No fake records, no admin credit, no premature completion, no new cinematic artwork until approved.

## Phase 5 — Will's acceptance test (pilot implementation ready; user playthrough pending)
- A: normal progression, all 13 missions, both routes, ending, replay to improve one record.
- B: mistakes, restarts, failures, exam accuracy ordering, reload / reconnect.
- C: mobile, sound settings, account switch, return from dashboard, verify own history and no cross-account leakage.
- Nonpilot and unauthenticated sessions cannot write pilot records or see pilot dashboard access; confirm admin previews unchanged. Test deployed Cloudflare site, not just syntax.
- General release requires explicit Will approval and a reviewed decision on ranking/rewards, pilot-data separation, access rollout, and rollback. Do not enable all students merely because the pilot build works.

## 2026-12-14 implementation and verification
- Supabase migration `exam_trap_ch1_progress_and_record`: caller-owned progress snapshot, mission prerequisite checks in recording RPC, idempotent attempt UUID retries, and best-record selection. Retry missions use adjusted time; fixed school exam uses accuracy then time. The earlier append-only RLS table remains pilot-only; client-reported data is not suitable for tamper-resistant public competition.
- `shared/pilot.js` binds the authenticated owner to the pilot session and pending-save keys. It loads and reconciles Supabase records at page entry, persists pending writes before network calls, retries same UUID, and blocks advancement from the result screen until the write is acknowledged. Pilot progress is never copied from legacy browser saves. Nonmember pilot entry fails closed. Unauthenticated static previews and legacy developer/admin paths are preserved as previews; they do not participate in authenticated records.
- Existing `ExamTrapStory`, `ExamTrapCentral` and `ExamTrapCore.finishMission` remain the canonical owners. All 11 mission pages (13 registered missions, including dual routes) load the shared pilot client; no duplicate mission engine. Both final escape orders work. The pilot leaderboard opens at game entry, reopens via trophy button, and mission report rankings refresh after successful saves.
- Chapter report at `chapter-report/?pilot=1`: final result Continue links to report only when the thirteenth unique mission is saved; maps and title expose the report afterward. It shows best times and replay links, exam correct count, sum of 13 personal bests (not a continuous run), and Chapter 2 Coming Soon. No rewards, plot extension, or general release.
- Dashboard replaces the old demo card link with the authenticated Chapter 1 entry only when the pilot membership endpoint confirms access. Pigfish and homework pilot unchanged.
- Verified: syntax compilation for changed JS and inline scripts; mocked actual story/core engine with A girl-first, B boy-first, both escape orders, no local premature advancement, account C isolation, denied and legacy paths; full rolled-back DB integration tests covering 26 mission completions, two route orders, duplicate record retry, locked mission refusal, personal best and classroom accuracy ordering, complete-only overall ranking, C isolation and nonmember denial. Persisted test attempt count: zero.
- NOT YET VERIFIED: deployed Cloudflare build, actual signed-in browser end-to-end and mobile/audio runs as A/B/C, network-loss/reload in real browser, visual ending. Do not label these as passed. Will must approve general release separately.

- Dialogue timing fairness (2026-12-14): five dialogue-heavy missions now exclude blocking conversations from live timer and saved raw time using the same shared pause-lease clock. Natural completion, Skip, cancellation, nested leases, stale release, restart, final freeze, muted and voiced timing tested with deterministic fake time; all affected scripts syntax-checked. Existing records are not retroactively recalculated; retest affected missions before general release. Real browser timing remains an acceptance check.


### Willena rewards (Chapter 1 pilot)
- Five stars for zero mistakes; subtract one per mistake, minimum zero. Grade remains the existing accuracy percentage; points are separate.
- Two points per distinct correct question in each completed mission attempt (retry levels: all required questions; fixed exam: questions minus mistakes). Restarted checkpoints within a run do not increase the reward. Completed replays earn points; retrying the same save never duplicates the reward. Best stars per mission follow existing Willena aggregation.
- Pilot save uses `exam_trap_ch1_record_reward` to atomically save the record and existing Willena progress ledger. No jelly or public rollout. Client-reported performance remains pilot-only, not validated for general release. Previous completions are not backfilled automatically.
