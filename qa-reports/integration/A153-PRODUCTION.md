# a153 production · 31 December 2026

Authorised release e9322030958c8e605406fbdb751bc6f8504a6bb5, runtime a153202612310001. Non-force fast-forward from ad6ac607c1f2cfdab01e241ed433423c69dd1d65 with expected previous ref. [Pages run 52990624168](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990624168) succeeded. No candidate edits or rebuild. Existing candidate QA reused, not rerun.

**Report-only follow-on.** The pre-existing Gloria Practice workflow executed git push origin HEAD:main at 15:31 UTC, creating [077e8df50da9efb0bb54451d585385d0a1568bfb](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/commit/077e8df50da9efb0bb54451d585385d0a1568bfb) and [Pages run 52991161482](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52991161482). This was not a separately authorised release. Diff: only qa-reports/practice-ipad-20261024.json; all 1,838 application manifest Git blobs identical. Runtime and application payload remain the approved a153. No forced rollback, no further production push. Move automated reporting off main before a future release.

## Production verification

- [Approved manifest](core-manifest.json), digest 7e5c7b31ee2c21e44bda2d0bcc970c8ffdcd89394af681e1ee3478571e94e97e. Fetched and verified 1,838/1,838 live files against both SHA-256 and the pinned Git blobs. 1,478 matched first pass, including 224 changed runtime files. Temporary HTTP rate limiting during bulk verification; 360 remaining paths matched after retry with the runtime query. Bare homepage subsequently matched the pinned index.html. Application-level coverage overlaps these totals.
- Real HTTPS site, clean cloud WebKit isolated context, only same-origin GETs. Initial route probe timed out during bulk requests. Successful independent route check: 301 resources, Home, Daily, dated Recovery, Higher Maths, five lazy bank reads, WebP and all seven approved science visuals decoded. London current-day check: 11 enabled tasks, 175 targets, all 11 generated route URLs matched candidate HTML after retry. Task availability, not an assertion of answering all 175. No contact with student-device state.
- Unchanged 150-question Higher Maths rotation file vs a151, no new proposal in the runtime manifest. 50 Maths and 68 Science proposals remain inactive. No answer reset, forced migration, backup import or PWA removal.
- Desktop Recovery and physical iPad Safari/PWA manual acceptance **WAIVED BY PARENT — NOT TESTED**.

## Failure evidence

1. Notes quality, answer-key audit and Whole site QA all fail on tests/study-experience-qa.mjs:13. The VM harness extracts the body starting at attachReleasedExamPapers; it omits the new schoolOverlayIndex helper at core line 285 and released-paper loader bindings above the extraction boundary. Unchanged isolated excerpt reproduced ReferenceError; supplying the omitted bindings in a diagnostic environment passed its three-paper concurrent fixture. Live module loaded all four released topic banks once each, with readable note overviews and identical results under repeated concurrent reads (40, 72, 202 and 69 questions). Whole site browser job passed, aggregate 1/87 commands failed. This diagnosis does not turn red CI into a pass or repeat academic verification.
2. Gloria Practice iPad QA, simulated portrait WebKit 820×1180. The live screenshot places navigation above rather than below the form. Reproduced on a153: nav top 14 px at first question readiness, form bottom 465.5; after layout settled nav top 1194, form bottom 384.625, submit hit-test passed. Confirmed transient layout shift, not proven physical behaviour; no persistent obstruction observed. Test waits for seven links, not layout stability. No assertions weakened or fixes deployed.

The separate Phase 5 iPad display workflow completed successfully. This does not negate the independently reproduced portrait layout shift. Preserve the pinned a151 rollback source at qa/a151-core-reliability-20261231 (ad6ac607c1f2cfdab01e241ed433423c69dd1d65). If separately authorised, first reconcile pending restores and verify current records and linked balances, then roll back code only. No storage wipe, forced import or app removal. No student device accessed.

## Decision and final workflow outcomes

Retain a153; no further production changes authorised. All eight required workflow conclusions successful. Main skips the conditional French player matrix by design; it is not counted as a post-deployment pass. Its completed release evidence is on the identical candidate SHA. Across 62 release push workflows: 58 successful, 4 failed, 0 cancelled. No reruns to mask failures.

- [Latin Vocabulary Booklet 277 QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627417): success
- Required: [Recovery and Daily Record regression checks](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627405): success
- [Gloria automatic progress backup QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627472): success
- [Chemistry marking regression](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627250): success
- [Backup Download Permission and Daily Completion QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627307): success
- Required: [Daily progress regression](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627555): success
- [Cloud Backup Client QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627682): success
- Required: [Daily tasks and progress reliability](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627375): success
- [14 November cross-subject academic content QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627332): success
- [AQA Science 12 question release QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627684): success
- [French linker feedback regression](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627753): success
- [Progress and 48-hour recovery safety](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627734): success
- [P0 Saving Fault Injection](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627847): success
- [Standalone Scholar JSON Import QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627641): success
- [French Year 8 plural marking and scorer QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627717): success
- [Gloria Notes Library QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627793): success
- [Verify Latin Booklet Daily Live](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627672): success
- [Gloria Notes Public Site Check](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627752): success
- [Recovery Phase 2 QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627648): success
- [Notes quality](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627924): failure
- [November 14 Academic Content QA (all subjects)](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627841): success
- [iPad storage quota recovery](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627367): success
- [Phase 7 companion feedback QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627951): success
- [Five-subject GCSE exam practice QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627389): success
- [All Assessments — question, answer and marking QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627344): success
- [Year 8 question supply preflight and forecast](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627858): success
- [Chemistry Assessment 2 School Mock QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627556): success
- Required: [iPad Finish button and Daily receipt timeout QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627363): success
- [Pet Level 10 QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627309): success
- [Academic QA - food tests and numeric marking](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627673): success
- [Scholar export preserves Pet wallet without writes](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627845): success
- Required: [Daily quiz-to-Home receipt regression](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627675): success
- [Phase 3 feedback QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627697): success
- [Synchronize production route shells](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627787): success
- [Y9 Word papers Maths Daily](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627838): success
- [Recovery Phase 3 Stability QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627758): success
- Required: [Recovery dates and compact backup QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627839): success
- [Recovery RPG Browser On Demand 20261024](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627872): success
- [Latin Daily Home answer replay QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627433): success
- [Latin and French Daily Vocabulary 27 + 3 QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627770): success
- [Physics Year 9 GCSE expansion QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627767): success
- [Biology 16 November school-scope QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627757): success
- [iPad save overlay QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627462): success
- [Latin November 2026 Exam Revision QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627761): success
- [Year 9 general assessment question clarity QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627586): success
- [Weekly Boss Chapter QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627727): success
- [Daily V3 ordinary repetition and Recovery matrix](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627974): success
- [Home Journey V2 UX QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990628019): success
- [November school assessment integration QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627762): success
- [Assessment iPad Preview QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627904): success
- [Assessment Result Readability — iPad Contrast QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627705): success
- [Daily long-answer semantic marking](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627863): success
- [Study Navigation V2 Preview QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627852): success
- [Staged Scholar restore interruption and restart](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627715): success
- [Chemistry Exam Revision independent mode QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627760): success
- [Mission Complete V2 QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627738): success
- Required: [Higher Maths Daily credit](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627298): success
- [answer-key audit](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627844): failure
- [Gloria Practice iPad QA (24 October)](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627709): failure
- Required: [Daily critical regression](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627795): success
- [Whole site QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627429): failure
- [Phase 5 iPad display QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52990627425): success
