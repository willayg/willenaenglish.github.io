## Start here: Willena assignment and audio edits

Read [the Willena repo edit guide](docs/agent/willena-edit-guide.md) before changing teacher tools, homework/classwork, Supabase-related behavior, or audio. Start from the correct branch and live screen, then follow the existing data or playback path. Keep the new homework drawer separate from the legacy tracker unless the task says otherwise. For a small change, target the owning file; for a backend change, verify the applicable contract and test the relevant teacher/student flow. Keep private data and credentials out of the public repo.

# Willena architecture rules

## Never use Netlify

DO NOT USE NETLIFY FOR WILLENA.

- Do not create files under `netlify/functions/`.
- Do not propose or implement Netlify Functions.
- Do not route Willena APIs through Netlify.
- Do not assume a Netlify deployment exists.
- Do not use Netlify as a fallback or temporary backend.

## Approved architecture

Willena uses:

- Cloudflare Pages for hosted web apps.
- Cloudflare Workers / the existing Cloudflare API gateway for server-side API logic when needed.
- Supabase for authentication, database, storage, RLS, and direct data operations where appropriate.

For new backend work, first determine whether it belongs in an existing Cloudflare Worker/API route or can be done safely through Supabase with RLS. Do not introduce another backend platform.

## Existing legacy paths

Some existing frontend code may still contain historical `/.netlify/functions/...`-shaped paths because the Cloudflare gateway maps legacy route names. Do not interpret those strings as permission to create or depend on Netlify infrastructure. Prefer migrating new work to explicit Cloudflare/Supabase architecture when practical.

---

# READ THIS BEFORE TOUCHING TEST PREP V2 OR THE RENDER LAB

If you duplicate the question renderer, you have broken the architecture.

This rule is non-negotiable.

## SINGLE SOURCE OF TRUTH

The only question rendering implementation across the student apps is:

`shared/questions/question-renderer.js`

`students/test-prep-v2/question-renderer.js` is a compatibility re-export only.

The canonical question adapter/model is:

`students/test-prep-v2/question-model.js`

The renderer lab at:

`students/question-render-lab/`

MUST import those exact files. The lab is a test harness, not a second renderer.

## ABSOLUTELY FORBIDDEN

Do NOT:

- copy `question-renderer.js` into the lab
- paste renderer functions into `question-render-lab/index.html`
- create a lab-only `renderChoice`, `renderWrite`, `renderOrder`, etc.
- create a vocab renderer, grammar renderer, reading renderer, seosul renderer, review renderer, or performance renderer
- patch rendered question DOM after the canonical renderer runs
- add `*-render-fix.js`, `*-layout-fix.js`, MutationObserver renderer patches, or equivalent workaround files
- fork the renderer because one screen needs a slightly different layout

If a question renders incorrectly, fix `shared/questions/question-renderer.js`.

If source data cannot be converted into the canonical question shape, fix the source adapter/model. Do NOT fix the renderer by teaching it random database schemas.

## THE LAB MUST MATCH PRODUCTION RENDERING

The purpose of `students/question-render-lab/` is to reproduce rendering problems safely.

Therefore a question shown in the lab and the same normalized question shown in Test Prep v2 MUST pass through the exact same renderer module. "Similar", "copied from", and "kept in sync" are not acceptable.

Different lab navigation, filters, fixture selection, and diagnostic styling are allowed. A different rendering implementation is not.

## SHARED PREPROCESSING

When preprocessing changes what the renderer receives, share that logic too.

Example: textbook passage sentence splitting must use the shared Test Prep v2 passage utility. Do not create a second sentence splitter in the lab. This specifically protects abbreviations such as `Dr.`, `Mr.`, `Mrs.`, `Ms.`, `Prof.`, `St.`, `a.m.`, `p.m.`, `e.g.`, `i.e.`, `U.S.`, and `U.K.` from drifting into different behavior.

---

# TEST PREP V2 NAVIGATION IS ALSO SINGLE-SOURCE

The only browser/history navigation owner for Test Prep v2 is:

`students/test-prep-v2/navigation.js`

This rule is non-negotiable too.

Only `navigation.js` may:

- call `history.pushState()`
- call `history.replaceState()`
- listen to `popstate`
- decide how Test Prep history routes are encoded/restored

`app.js`, vocabulary, 수행평가, 오답, Ask Willi, modals, and future workflows may request navigation or provide leave/cleanup hooks. They may NOT create their own browser-history implementation.

UI back buttons must go through the canonical navigator (`back()` / browser history). Do not manually call an older screen renderer as a substitute for Back.

A `popstate` render must NEVER push a new history entry. If Back causes a screen to reopen, fix the route/render ownership or stale async work; do not add a Back-button patch script.

Do NOT add:

- another `popstate` listener in Test Prep v2
- `navigation-fix.js`, `back-fix.js`, `history-patch.js`, or equivalent workaround files
- direct `pushState` / `replaceState` calls outside `navigation.js`
- workflow-specific history stacks

If navigation is wrong, fix `students/test-prep-v2/navigation.js` or the single route renderer in `app.js`.

## BEFORE ADDING A FILE

Ask:

1. Does an existing module already own this responsibility?
2. Can I subtract/replace old code instead of adding another layer?
3. Would this create a second implementation of rendering, navigation, grading, tracking, stats, source loading, or review state?

If yes, stop and use the existing owner.

## TEST PREP V2 MODULE OWNERSHIP

- `question-model.js` — canonical question shape / adaptation
- `shared/questions/question-renderer.js` — ALL question answer UI / DOM
- `question-grader.js` — grading only
- `navigation.js` — ALL browser/device history ownership and route transitions
- `app.js` — the single route-to-screen renderer/controller; it requests navigation but does not own browser history
- content/source modules — question generation/loading only
- `tracking-client.js` — attempts/sessions only
- stats module/service — Test Prep metrics only
- review service — wrong-answer state/queue only

A module may call another owner. It may not reimplement that owner's job.

## RULE FOR FUTURE AGENTS

If a requested fix seems easiest by adding one more patch file, that is a warning sign. Investigate the owning module and fix the root cause there.


---

# Reuse-first architecture rule — all Willena apps

**Do not create new logic without a documented technical reason.** Before implementation, locate the existing owner of the behavior (including shared modules, utilities, state, UI, API routes and engines). Reuse it or extend its configuration/interface. Different chapters, apps, characters, layouts, data or assets do not by themselves justify another implementation.

If reuse genuinely cannot work, document in the change description and beside the new implementation: (1) the existing owner inspected, (2) the concrete incompatibility, (3) why extending/refactoring the owner is worse, and (4) how duplicate behavior will be prevented or retired. Do not bypass an existing owner with a copied function, parallel engine, local patch, or alternate lifecycle merely because it is faster to implement. Verify existing callers and new callers after changing shared logic. If the reason is unclear, do not add the duplicate.

## Exam Trap: canonical shared launch

- Map launch, character confirmation, animal establishing shot and fade: `students/exam-trap-adventure/story/map-splash.js` (all district maps call `ExamTrapMapLaunch.launch`).
- Loading screen: `shared/story-loading.js` within Exam Trap.
- Automatic launch/fullscreen/return navigation: `story/state.js` within Exam Trap (`installLaunch`); chapter-specific progress/access remains separate and must call the same lifecycle.
- Shared cinematic timing/skip presentation: Exam Trap `shared/ui.js`. Level code owns only its camera path, animation/assets, question data and game-specific interactions. New districts register mission metadata and call these owners, not a new launch flow.
- Preserve admin playtest authorization, no-reward semantics, and student completion history. A new level is not a reason to duplicate the launch engine.


### Exam Trap opening cinematic standard

All playable story missions MUST begin with the same actual-world cinematic and time/location overlay (camera motion is optional for fixed-camera scenes such as the classroom) after the shared animal splash and D-0 loading. Use `ExamTrapUI.createOpening(missionId, onDone)`, `introPan`, and the common 3.8-second eased timeline; the mission metadata owns the in-story time and district, not hard-coded HTML. The level supplies camera targets/scene rendering only. Hide HUD/questions during the opening, use the common text-only Skip, and start the gameplay timer when the opening ends. Do not create another local opening overlay or timeline.


### Exam Trap mission completion standard

Every story mission must call the shared `ExamTrapCore.finishMission({level,rawMs,questions,mistakes,restarts})` in `shared/core.js` once after its last action; freeze the scene during the shared fade. Use `adjustedTime` in the gameplay HUD; always pass unadjusted milliseconds at completion. Five seconds per wrong answer is added exactly once. Opening and results animations are outside gameplay time. Provisional arcade mission score = rounded 100 × questions / (questions + mistakes), 3 stars for zero mistakes, 2 for at least 80% unrounded accuracy, otherwise 1. Repeated correct answers after a restart must not inflate the score. The shared results panel owns the fade, score animation and stars. Scores are display-only, including admin previews; no account points, jelly, new ranking or backend writes are authorized by this rule.

### Exam Trap quiet review missions
Both schoolward walking missions use one `review-walk/index.html` lifecycle and `lab/review-walk-model.js` scene renderer with data in `shared/review-data.js`. New scene logic is justified by the required conversation instead of physical punishment, distinct from stunt-based action models. It must continue using the existing launch, opening, question UI, HUD, sound timeline, results and progress engines. No account rewards or new backend storage. Character-specific routes are registered with prerequisite IDs in Chapter 2.


### Exam Trap shared component audit gate

Before any further Exam Trap level work, consult `students/exam-trap-adventure/SHARED-ELEMENTS.md`. All in-scene dialogue MUST use `ExamTrapUI.speechBubble`; no custom visible subtitle boxes or duplicate drawing functions. Use the existing shared conversation lifecycle and `ExamTrapVoice.createTimeline`. Update the inventory when adding a shared owner or documenting a concrete standalone exception. The classroom fixed-attempt exam remains a standalone preview until campaign integration is explicitly authorized; static camera is valid. Shared intro and result transitions are mandatory; scene-level duplicate fades are forbidden.

All in-mission Skip controls must use `ExamTrapUI.claimSkip(action,{label})` (including openings, conversations and endings). One shared DOM button and style, one active callback lease; no local Skip markup, CSS, or handlers. Map launch is a separate screen.
