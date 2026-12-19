# Willena repo edit guide

Start with the branch and the actual screen. Identical-looking files on another branch may not power that screen.

| Work | Branch | Starting point |
|---|---|---|
| Teacher dashboard / Lesson Log | `teachers` | `Teachers/index.html`; `Teachers/dashboard-v2/lesson-log.js` and `lesson-log-pages.js` |
| New Homework drawer | `teachers` and `students` | `Teachers/homework-pilot/index.html` and `students/homework-pilot/index.html` |
| Live classwork and handoff | `teachers` and `students` | `Teachers/classwork-pilot/owner.js` and `students/classwork-pilot/student.js` |
| Teacher sidebar Homework tracker | `teachers` | `Teachers/dashboard-v2/homework-tracker-native.js` |
| Student dashboard | `students` | `students/dashboard.html`; follow scripts that the live shell actually loads |
| Exam Trap audio | `students` | `students/exam-trap-adventure/shared/voice.js` for dialogue and mapped effects; `shared/audio.js` in the same app for music |
| Genius vocabulary and sentence audio | `students` | Start with the app's current audio loader; `students/sentence-genius/speech.js` distinguishes general sentence audio from Bunny Fox audio |

## How to scope an edit

- For copy, styling or a local display change, identify the exact function or section and keep the change in its owner file. Check the intended route with a preview or an existing test.
- For cross-system work, trace **UI → server call → correct Supabase project → storage → read-back**. Separate the content catalog from student progress. Inspect only metadata and synthetic/test records needed for the job. Keep the legacy tracker and the new assignment drawer distinct unless the task explicitly changes their integration.
- Do not treat an assignment, activity, and practice session as the same thing. Preserve fresh versus continued work, and do not change authorization, saved progress, or rewards as a side effect.
- For audio, first find the playing cue and reuse an existing asset when possible. Exam Trap maps many cues to repo assets. Vocabulary and Bunny Fox sentence audio use different established lookup conventions. Find the active source before uploading; dry-run paid generation and prefer create-only writes. An HTTP response or fallback sound alone does not prove the intended recording played.
- Verify the named file and the target screen. Keep public docs free of credentials, student data, and private operational details. Repository docs do not authorize live data edits, purchases, or production changes.

Use the full private assignment and audio guide when available for current database and operational details. Keep the existing branch-specific rules in `AGENTS.md` and any local instructions.
