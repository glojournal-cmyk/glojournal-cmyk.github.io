# Scholar’s Garden P1 Phase 2 parent review

Baseline a145 at `d4cd40cf907a4a93945c175657c9d98ae90049eb`, with Phase 1 audit commit `953357a6f). The candidate is on the local branch `qa/p1-academic-performance-audit`.

| Workstream | Review | Files for selective integration |
|---|---|---|
| Higher Maths | [50-question verification](maths-review.md) | [Challenge bank](challenge-bank-final-review.json) and [rotation JSON](maths-proposed-20-day-rotation.json) / [CSV](maths-proposed-20-day-rotation.csv) |
| Biology and Physics | [Curriculum and five-sitting review](science-review.md) | [Biology](biology-year8-mixed-candidates.json), [Physics](physics-year8-mixed-candidates.json), [worked answers](science-candidates.md), [five-sitting preview](science-five-sittings.json) |
| Vocabulary | [Weighted selection and simulation](vocabulary-candidate.md) | `assets/daily-vocab-20261003.js` |
| Frontend | [Implemented changes and timing risk](frontend-candidate.md) | Files in the integration matrix below |
| Performance and regressions | [Before/after results with raw traces](benchmark-results.md) | [Regression results](regression-results.md), [Chromium trace](frontend-regressions-chromium.json), [WebKit trace](frontend-regressions-webkit.json) |

## Integration instructions for Dot

The branch has separate academic, vocabulary and performance commits following the audit. Review or select each independently. The academic commit carries review data without activating the schedule or the new approved-pool entries. Hold the 50 Maths and 68 science candidates for parent approval of the wording and taught scope. The 200-question timetable is a new release proposal with the original 150 IDs and keys preserved.

| Candidate files | File-level overlap and integration check |
|---|---|
| `assets/daily-vocab-20261003.js` | Shared selector. Apply the new helpers and language-wide ordering. Recheck changes to the history inputs with saved first-answer, continuation and 20,000-record fixtures. The new selector only reads learner state. |
| `assets/index-BLVOhKhN.core.js` and `content/catalog.json` | Shared core. Apply only the school catalogue, assessment metadata and exact topic-reader hunks. Carry Dot's persistence and interaction hunks across intact. Run `build-school-index.mjs` and recheck metadata and answer parity if the source banks change. |
| `assets/daily-subject-scope-20261230.js` | Shared Daily and Recovery module. Apply only the `loadMixedDailyQuestions` batching hunk. Retest a dated mixed assignment and verify a missing pin rejects the complete read. |
| `study/maths/higher-practice/index.html`, `study/maths/higher-practice/practice.js`, `assets/math-study/higher-practice-render-20261130.js` | Treat the three as a set. Keep the integration base's scoring, ledger, answer and touch code. The new player accepts older cached pages with inline cards. An old player with the new page can fail on legacy entry. Verify coordinated release versions, including the legacy date, before rollout. |
| `assets/gloria-practice-stability-20261024.css`, `assets/gloria-practice-night-academy-20261024.webp`, `art/stages/dusk.jpg`, `art/garden-1.jpg` | Bring the CSS and WebP together and retain the PNG fallback. The JPEGs use their original URLs and dimensions. Verify cached assets and touch viewports in the release environment. |

The prior audit supplies the input files for the review generators and test fixtures. Keep its ancestry available when bringing across QA tooling. Runtime changes can be reviewed independently through the named paths.

Gate release on the Chromium large-history vocabulary feedback retest and a physical iPad check of the versioned Maths, asset and vocabulary routes. Shared receipt, first-answer, storage, service worker, backup/restore and scoring code remain with Dot. No PR, merge or deployment took place.
