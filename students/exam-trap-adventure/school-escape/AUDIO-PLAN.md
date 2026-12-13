# Level 12A — pacing, voices and sound effects
December 13, 2026 · Production plan, not generated audio

## Pacing implemented (v21)
Only Y04 (glass-door escape) is accelerated, from 5.3 to 2.15 s. All other checkpoints retain their original durations. Forced action total: 63.35 s; grammar answers, opening dialogue and ending are excluded. A recurring distant synthetic siren is now active through the escape, with action-bridge music from Y04. Recorded dialogue and additional SFX remain production tasks.
After the opening, play brief spoken lines during action or the question, never as an additional blocking conversation. Keep the OMR ending as a separate comic payoff. No changes to grammar, geometry, reward or save behavior.

## Voice production queue
Reuse the approved voices and eleven_v4 model from scripts/exam-trap-approved-voices.json:
Yerin DGDjWy2CQ8Ishu0meQte; Subin oGV8pbtfEm7fbDPdSfrx; Jihoon Ir7oQcBXWiq4oFGROCfj; Jimin IQt4I2Udet4gAwcFGAlU; teacher sqVhTFppANMZhAtdJ0qs.
Use one MP3 per line, names school12a-<cue>.mp3 in lab/voices/. These are proposed stable IDs; wire them through the existing voice timeline, not a second audio system.

| Cue | Beat / trigger | Speaker | Korean text | Performance |
|---|---|---|---|---|
| leave-01 | Y01 opening | Subin | 예린아, 우리 빨리 집에 가자. | hurried, natural |
| leave-02 | Y01 opening | Yerin | 응. 일단 여기서 나가자. | decisive, relaxed |
| door | Y04 question | Subin | 어? 문이 왜 저래? | startled, short |
| warning | Y04 .045 | Yerin | 수빈아, 뒤로! | sharp warning, not a long scream |
| retreat | Y05 action start | Yerin | 이쪽으로 와! 빨리! | urgent, breathless |
| hello | Y06 .38 | Yerin | 안녕. | completely casual, no panic, under 0.5 s if possible |
| reply | Y06 .49 | Jihoon | 응. | matter-of-fact, very short |
| stairs | Y07 action start | Subin | 야, 같이 가! | running, slightly annoyed |
| roof | Y10 action start | Yerin | 옥상으로 가자! | decisive |
| teacher-check | Y11 stop at teachers' office | Teacher | 답이랑 오엠알 카드, 다시 다 확인했니? | routine, completely unfazed |
| girls-check-yerin | Y11 response | Yerin | 네, 확인했습니다, 선생님! | polite, brisk |
| girls-check-subin | Y11 response | Subin | 네, 확인했습니다, 선생님! | polite, brisk; combine with Yerin response |
| helicopter | Y12 action start | Subin | 예린아! 헬리콥터다! | sudden relief |
| board | Y12 .25 | Subin | 예린아! 빨리 타! | urgent |
| jump | Y12 .48 | Yerin | 먼저 타! 나 괜찮아! | confident, breathless |
| ending-01 | external skid | Yerin | 휴… 이제 살았다. | genuine relief |
| ending-02 | external skid / music cut | Yerin | 잠깐만… 우리 오엠알 카드 어디 있어? | dawning realization; spell acronym phonetically in TTS |
| ending-03 | seated inside open cabin | Subin | 교실에 있잖아. | completely matter-of-fact |
| ending-04 | cabin | Yerin | 나 이번에 진짜 백 점인데… | devastated about exam, not aliens |

The Y11 teacher check is an intentional comic conversation pause; the rest of the action remains nonblocking. rooftop soldier “빨리 타세요!” requires a separate voice approval. No extra blocking dialogues. Jimin does not need a new spoken line for the existing crossover.
Optional exertion: 2 short Yerin kick grunts and 2 Subin breaths. Never loop or trigger every footstep.

## Ambient soundscape revised (v30)
- Remove original school recording, continuous sirens, and indoor score from this level only. Quiet 48-second soundscape with scattered muffled distant gunfire, occasional brief alarms, distant creature-like echoes and uneasy air. No continuously cycling alarm. Rooftop uses quieter distant activity plus rotor/wind; airborne uses rotor and wind only. Ending comic score remains and cuts on the OMR realization.
- New synthesized local effects: glass rattle at Y04 question; creature growl at Y03 inspection; glass shatter at Y04 .29; alien lunge and gallop during chase; lunge, hit and defeat sounds around each authored fight contact. Effects fire once per animation beat. No new paid recordings installed. Voices remain the next production task.
- Validated finite sample values, peak limits and matched loop boundary samples. Browser listening/visual sync still requires playtest.

## Effects and music
Verified in students branch: ambience/school.mp3; existing shared synthesized foot, slide, rail, land, hit, grab, exam-impact, exam-roar, exam-siren, exam-rotor, correct, wrong, page, cloth, rattle and wind-gust. Existing score names exam-tension, action-bridge, exam-proud. School 11 recorded siren/roar/rotor/impact/electric/bell are in manifest but not in current lab/voices listing; do not claim installed. Keep existing synth fallbacks until recorded MP3s are available. Check original approved history before paying to regenerate.

Priority new sound effects (one clean clip per variant, no voices/music unless specified):
| Name | Prompt | Duration |
|---|---|---|
| school12-sfx-glass-rattle | Glass entrance doors shaking sharply in metal frames, close interior perspective, no break | 0.8 s |
| school12-sfx-glass-break | Large glass door shatters, sharp initial crack with short scattering glass debris, stylized arcade scene | 1.2 s |
| school12-sfx-run-shoes | Quick alternating rubber school-shoe footsteps on hard tiled corridor, isolated loop | 1.2 s |
| school12-sfx-stair-shoes | Rapid footsteps on concrete school stairs, isolated loop | 1.2 s |
| school12-sfx-rail | Clothing and shoes sliding along a metal banister, short metallic scrape | 0.9 s |
| school12-sfx-alien-gallop | Heavy fictional creature scuttling on all fours, rhythmic taps and low thuds, isolated loop | 1.2 s |
| school12-sfx-kick-whoosh | Fast stylized spinning martial-arts kick air whoosh, dry arcade sound | 0.3 s |
| school12-sfx-alien-hit | Punchy arcade impact with a short fictional creature grunt, non-graphic | 0.5 s |
| school12-sfx-alien-fall | Brief sci-fi creature collapse and dissolving electronic fizz, non-graphic | 0.65 s |
| school12-sfx-vault | Brief shoe push-off, fabric rustle and solid landing, no voices | 0.65 s |
| school12-sfx-rotor-close | Close helicopter rotor wash, rhythmic blades, steady seamless loop, no radio | 4 s |
| school12-sfx-skid-grab | Short metallic clank and hand grip on helicopter skid | 0.4 s |

Reuse/confirm school11 recorded distant siren, roar, impact, rotor; add no paid duplicate if available. Existing school bed continues at low level, then close rotor and wind take over on rooftop. Optional distant emergency activity outside, no constant screams.
Triggers: Y02 banister / landing; Y03 rattle and distant roar; Y04 warning then glass break at .29, gallop from breach animation end; Y05, Y08, Y09, Y10 kick whoosh at stunt start, hit at model.impactPhases, fall once after impact; Y09 vault; Y11 paper rustle as teacher passes; Y12 rotor bed while visible, grip at .62; hold through departure and ending, rotor continues through OMR music cut.
Use existing exam-tension before breach, proposed action-bridge from breach through escape, exam-proud on safe extraction; stop music exactly on OMR realization, preserve rotor/ambient bed. Keep greeting deliberately casual and clear against all effects.

## Implementation / acceptance
1. Produce 19 dialogue MP3s using established approved voice IDs. Match existing script and exact cue IDs. Use direct TTS import path; validate MP3 headers/durations; do not modify earlier voices.
2. Reuse installed assets and approved generations where possible. Generate only missing effects; separate looping beds from one-shot effects. Register school-escape in shared effectAssets and manifest; do not use browser TTS.
3. Extend shared timeline for timed motion cues and retain dialogue skip for opening/ending. No forced pauses after Y01 except questions. Feed voice IDs to audio.tick every frame while cue active; do not clear the audio cue prematurely. Very short greetings must fit within the roughly .8-second passing window or play over continuing movement.
4. Sync footsteps by actual travel and grounded run frames (stop on questions, jumps, rail, pause), stagger Subin's steps. Trigger kick effects exactly once per contact, not every frame. Keep rotor as an ambient loop, not repeated one-shots. Use shared mute/voice-toggle controls and existing music ducking while dialogue plays.
5. Test mobile playback, unlock on Start, skip, mute, question waits, retries, restart, background tab, and ending. Verify audio files are actually served and audible before claiming completed. No progress/reward writes.
