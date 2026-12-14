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

## Phase 3 — pilot client and progression (not implemented)
- Use existing Willena auth/token flow (see v6/rewards.js for identity/token binding); verify own enabled membership using Supabase and fail closed. Dashboard card for A/B/C links to story, not v6. Keep normal students off new pilot entry; old standalone/designer routes stay intact. Existing static previews are not authenticated access boundaries; verify all campaign entry points and make pilot record writes require valid account access.
- Integrate once through shared/core.js finishMission; retain existing rawMs semantics and scoring. Reuse canonical launch/progression owners in story/state.js and story/chapter-two.js; do not add a parallel mission engine.
- Account-scope campaign progress; derive or reconcile completion from authenticated mission records across devices. Never assign unowned browser-local demo/preview history to a signed-in user. Preserve previous legacy data separately. Validate replay, re-login/account switch, failed writes/retry, duplicate attempt UUID and network loss. Do not advance authenticated progress on failed/unconfirmed save without recoverable pending state.
- Persist actual completed attempts only. Admin playtest, standalone, incomplete and failed missions must not write pilot records. Replays should improve PB but never erase an earlier record.
- Report best adjusted time for each retry mission; classroom best accuracy (fewest mistakes) then shortest raw time. Display raw/penalty/accuracy as useful; missing records are blank, never invented. Total is sum of selected 13 PBs, clearly not a continuous run. Use canonical 13 IDs/metadata, independent of player route order.
- Test all 13 missions, both final-route orders, and A/B/C account isolation before offering pilot links. No new point/jelly reward or public ranking in this phase.
- Pilot leaderboard (implemented 2026-12-14): title screen automatically opens the private Chapter 1 board on each authorised entry; trophy button reopens it; Continue dismisses to Yerin/Jihoon. Overall = sum of best adjusted records across all 13, only complete accounts qualify. Individual mission boards use the existing mission metadata; school11 prioritises correct answers then time. Pilot labels A/B/C only. The public invoker RPC calls a private, membership-checking definer; no raw attempt exposure or general access. SQL transaction tests passed for best-record selection, penalty, classroom accuracy, complete-only overall, own row, nonmember denial; no fixture records persisted. Title integration commit 2ed21d61d2b3754bc184abe064765f37100cbe9e. Still requires browser/deployment check and Phase 3 attempt recording; until then board has no real records.

## Phase 4 — chapter report (not implemented)
- Reuse current `chapterClear()` semantics (all 13) with authenticated progress in pilot; trigger once after final genuine completion and allow access again from maps. Keep final individual report card.
- Style consistent with retro report cards in shared/core.js. Show Chapter 1 clear, 13 mission personal records, exam accuracy, total personal best time only when complete, replay actions for unlocked missions, return to map/dashboard. Chapter 2: Coming Soon only (TBD).
- No fake records, no admin credit, no premature completion, no new cinematic artwork until approved.

## Phase 5 — Will's acceptance test (not implemented)
- A: normal progression, all 13 missions, both routes, ending, replay to improve one record.
- B: mistakes, restarts, failures, exam accuracy ordering, reload / reconnect.
- C: mobile, sound settings, account switch, return from dashboard, verify own history and no cross-account leakage.
- Nonpilot and unauthenticated sessions cannot write pilot records or see pilot dashboard access; confirm admin previews unchanged. Test deployed Cloudflare site, not just syntax.
- General release requires explicit Will approval and a reviewed decision on ranking/rewards, pilot-data separation, access rollout, and rollback. Do not enable all students merely because the pilot build works.
