# Exam Trap — Standalone Android / Google Play porting plan

**Decision record: 2026-12-15. Status: planning only.** This document does not authorize a build, deployment, purchase setup, or change to the live Willena game.

## 1. Product and commercial intent

This is a low-cost indie game experiment, not a new education business. We are making Exam Trap anyway; the public edition should reuse the work rather than create a second project.

- Position it as a Korean comedy adventure game parodying education, not as an educational app or a manifesto about teaching methods. All educational approaches are fair game; keep the English underneath accurate.
- Chapter 1: all 13 missions, free, complete and replayable, no registration or advertising.
- Chapter 2: proposed one-time non-consumable in-app purchase; initial price hypothesis ₩4,900, not a committed price. Future chapters can be sold individually or as a bundle later.
- Willena students continue to receive all authorized chapters without purchase in the existing web edition; never charge a Willena student to access the academy game.
- No subscriptions, pay-to-win, purchasable lives, mandatory online leaderboards, user-generated content, chat, runtime AI, or mandatory account creation in the first public release.
- Korea first; Korean-first dialogue and interface, with English learning content and multilingual characters as the story expands. Other markets and localization are later decisions.
- Chapter 1 can ship before Chapter 2 exists. Show a simple Chapter 2 Coming Soon message, not a premature payment screen. Do not sell unfinished content.

## 2. Architecture: one game, two distributions

Use Capacitor to package the existing web game as a locally hosted Android WebView application. Do not rewrite the engine in Unity, Godot, React Native, or Kotlin. Native code should be limited to platform services (storage, lifecycle/back navigation, billing, and build tooling).

Keep the existing `students` branch game source canonical. Create a separate porting work branch when implementation is authorized. Use an allowlisted build/export script that collects only the game and its actual runtime dependencies into the native web asset directory. Generated distribution output must never become a second editable game source. Preserve the existing directory layout where practical, including root-relative URLs, or resolve those through a single asset/base-path owner. No copying the whole Willena website into the APK; no production teacher/admin tools, test fixtures, source maps containing private data, or login modules in the public bundle.

| Concern | Willena web | Standalone public |
|---|---|---|
| Identity | Existing authenticated student | Local save profile, no Willena account |
| Access | Existing school access policy | Ch1 free; later chapter entitlement |
| Progress | Existing server records and pending-save reconciliation | Versioned local save with mission records |
| Rewards | Existing points, jelly and best-per-mission stars | Game score, stars and personal bests only |
| Rankings | Existing authorized school ranking if enabled | Local personal best; no fake global leaderboard |
| Audio and artwork | Existing approved assets | Same assets, bundled or licensed download packs |
| Admin / designer | Existing protected tools | Absent |
| Billing | None for school access | Google Play Billing for optional paid content |

A build-time distribution flag selects the platform adapter; a URL parameter must never change authorization or unlock a purchase. Prefer an explicit adapter contract over branching inside each level: initialization, chapter entitlement, mission authorization, record completion, personal-best retrieval, return destination, settings and platform lifecycle. Keep the existing Willena authentication and reward paths unchanged. Do not grant a public build access to school APIs or Supabase credentials/tokens; use network tests to prove isolation. No Netlify.

### Existing code inspected

The current source already has a useful local/guest foundation, but the normal student route is not simply an offline game today.

- `story/state.js`: shared story/launch/navigation and local storage; currently depends on ExamTrapPilot when requested.
- `story/chapter-two.js`: despite the historical filename, it owns part of the existing Chapter 1 district/school progression and contains an authenticated admin fetch. Do not treat its filename as permission to rename the campaign or break its callers. Route actual future chapter metadata through existing shared owners.
- `shared/pilot.js`: Willena auth, student/pilot RPCs, account-scoped pending saves, rewards/records, and result handling. Public build must not initialize this module's school network path.
- `shared/core.js`: canonical finishMission, score, timing, guest personal bests, report and ranking UI. Extend platform behavior at this shared boundary; do not create a second result engine.
- `story/map-splash.js`, `shared/story-loading.js`, `shared/ui.js`, `shared/hud.js`, `shared/voice.js`: retain canonical launch, cinematic, Skip, questions, HUD and audio owners.

Before changing code read root AGENTS.md, local AGENTS.md, SHARED-ELEMENTS.md and NEW-LEVEL-CHECKLIST.md. Inventory all actual script imports, CSS, fonts, images, voices, BGM, external URLs and module dependencies recursively; above is an initial targeted audit, not a complete dependency closure.

## 3. Implementation phases and acceptance gates

### Phase A — Android proof of concept
- [ ] Create a reproducible local asset export and minimal Capacitor Android shell. Pin compatible Capacitor, Node, Android Gradle/JDK and SDK versions. Use the currently required target SDK (API 36 as of this plan; recheck at submission).
- [ ] Build a debug APK and install on physical Android hardware; preserve the existing cinematic and landscape-friendly layout, including orientation, safe areas, edge-to-edge and fullscreen behavior.
- [ ] Prove one complete mission in airplane mode from title to map to results to replay; ensure all assets load from the installed bundle.
- [ ] Check WebView performance, touch controls, back button, audio unlock, pause/resume, screen sleep, interruption, reload, low memory and renderer recreation.
- [ ] No school API calls from the public proof of concept. No production web changes without separate regression checks.

### Phase B — Public edition, full Chapter 1
- [ ] Implement platform adapter and local save schema with explicit version, stable mission IDs, completion UUIDs, prerequisites, selected character, personal best time/accuracy/stars and settings.
- [ ] Use durable native app storage where warranted (Capacitor Preferences or a suitable local file/database); atomically commit completion, protect against retry/duplicate attempts, preserve save on app updates; test migration from earlier public builds. Uninstall may erase saves; say so. Google purchase restoration does not restore campaign progress. No import of private Willena progress.
- [ ] Separate lifetime progress from fresh/replay session state. Preserve Chapter 1's 13-mission progression, both character paths, school exam fixed-attempt rules, result display and chapter report.
- [ ] Remove Willena login, points/jelly, admin/test links, personal student records, school API requests and unsupported ranking controls from public presentation. Preserve in-game stars and scores (do not call them Willena points).
- [ ] Bundle all Chapter 1 assets. Audit package size and audio/image formats; use compression and Play Asset Delivery only if needed. No unnecessary external audio or CDN dependency.
- [ ] Complete all 13 missions on at least one real device, both route orders, failures, restarts, Skip, settings, personal bests and replay. Run regressions on authenticated Willena student and admin routes using approved test accounts. No fake records or live student rewards during tests.

### Phase C — Google Play readiness and classification
- [ ] Create/verify developer account and choose publisher identity, contact details, package ID and upload-key custody. The account fee is US$25 one time. Choose a stable package ID once; no hardcoded signing secrets in Git.
- [ ] Produce signed Android App Bundle (AAB), configure Play App Signing, version code/name, target SDK, required device/ABI compatibility and current Play policies.
- [ ] Prepare Korean store title, short/full description, icon, screenshots, feature graphic and honest gameplay trailer if desired. Describe comedy adventure, grammar challenges and actual released content. No misleading educational claims.
- [ ] Complete IARC questionnaire in Play Console. Aim for Korea 12세 이용가 if the actual material qualifies; this is a target, not an issued rating. Disclose stylized alien violence, combat, gunfire/explosions, fear, language and toilet humour accurately; review the final build including sound/dialogue and future content. Check Korean GRAC requirements and any additional local classification/distribution obligations. Do not misstate or assume the rating; reassess when content changes.
- [ ] Declare actual target age groups (middle-school players may include under-13s); check Google Families rules and Korean requirements for minors, even without ads. A rating is separate from audience declaration. Avoid manipulative purchase pressure; adults can control purchases through platform controls.
- [ ] Publish a privacy policy, complete Data Safety based on actual bundled code, SDKs and network behavior; minimal data collection by default. Verify Android permissions, no school identifiers, microphone access, analytics, or trackers unless later explicitly justified and declared.
- [ ] Audit commercial rights and provenance for every asset category: original sprites/graphics, generated images, ElevenLabs recordings and music/sound effects, fonts, third-party code, names and references. Verify the applicable license at generation/acquisition, not merely today's subscription. Remove/replace anything without commercial distribution clearance. Do not include copyrighted textbook extracts or exam paper reproductions unless licensed.
- [ ] Internal test, closed test and production access. For applicable new personal accounts, at least 12 continuously opted-in testers for 14 days before production application; confirm current account-specific requirement. Use consenting testers, not mandatory academy participation; capture real feedback and fix issues. Release initially to South Korea with staged rollout and rollback plan.

### Phase D — Chapter 2 purchases (only when Chapter 2 is ready)
- [ ] Use a maintained, policy-compliant Google Play Billing integration via a small native bridge. One non-consumable product ID (e.g. `chapter_2`, provisional). Use Play-provided localized pricing; do not hardcode the displayed price.
- [ ] Verify successful purchases before granting access, handle pending/cancelled/failed states, acknowledge within the required window (generally three days after PURCHASED), never consume the chapter purchase.
- [ ] Implement restore/query owned purchases after reinstall or device switch; reconcile refunds/revocations on connection; cache previously confirmed entitlement for offline play. A local boolean or URL flag alone is not proof of purchase. Protect entitlements from casual tampering; a purely client-only app is not piracy-proof.
- [ ] Prefer a small isolated verification service if needed for reliable receipt validation/refunds: existing Cloudflare architecture with separate public-game namespace and least-privilege credentials, no Willena student data. Review Google Play Developer API/notification requirements and costs before choosing; no service for Chapter 1 unless needed. Do not require a new player account merely to buy.
- [ ] Decide whether to bundle locked Chapter 2 content or deliver separately after purchase based on size and piracy trade-offs. Verify chapter entitlement at every public entry, including deep links and restored navigation.
- [ ] Test license purchases, pending payment, cancellation, duplicate callbacks, restoration, reinstall, refund, offline launch after confirmed purchase, locked chapter without purchase, and upgrade from free Ch1 without losing progress. Ch1 always remains free; school edition never routes through the public purchase wall.
- [ ] Update store description, rating, privacy/data declarations and release notes as appropriate.

## 4. Cost, success criteria and non-goals

Rough initial estimate: 15–30 engineering hours for a simple Chapter 1 port and submission preparation **if** the dependency audit, asset licenses and device tests are straightforward. Not a delivery commitment; extra time may be required for packaging, performance, licensing, policies or testing. Chapter 2 billing and verification are separate scope; estimate after proof of concept. Play account fee US$25; no advertising budget; no ongoing AI usage cost. Google fees, taxes, payment compliance and any verification hosting costs reduce revenue. Closed testing adds calendar time independent of engineering effort.

Success: a stranger can install and complete Chapter 1 without a Willena account, without internet, and without corrupting existing academy progress; they voluntarily enjoy it and may want the next chapter. Keep marketing experimental. Do not collect analytics just to measure curiosity; Play Console aggregate installs and later purchase results plus voluntary feedback are sufficient initially. Do not claim download or sales forecasts as guaranteed.

No iOS/Steam port, online multiplayer, public accounts, global leaderboard or complex monetization in the first release. Keep the creative direction and game quality independent of commercial pressure.

## 5. Official references (checked 2026-12-15; recheck at implementation)

- Capacitor: https://capacitorjs.com/docs/android and https://capacitorjs.com/docs/getting-started
- Play target SDK: https://support.google.com/googleplay/android-developer/answer/11926878
- Play developer registration: https://support.google.com/googleplay/android-developer/answer/6112435
- Testing requirements: https://support.google.com/googleplay/android-developer/answer/14151465
- IARC/content ratings: https://support.google.com/googleplay/android-developer/answer/9898843
- Target audience/content: https://support.google.com/googleplay/android-developer/answer/9859655
- Families: https://support.google.com/googleplay/android-developer/answer/9893335
- Payments policy: https://support.google.com/googleplay/android-developer/answer/9858738
- Billing integration and security: https://developer.android.com/google/play/billing/integrate and https://developer.android.com/google/play/billing/security

## 6. Next authorized action

When Will asks to begin: Phase A only. Establish an offline APK on a test device, estimate remaining work based on the actual dependency audit, and report observed defects before expanding scope. No Play listing, purchase setup, public release or live Willena changes until separately authorized. All checklist items remain untested.
