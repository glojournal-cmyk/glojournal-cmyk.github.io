# Scholar’s Garden Physics Stage 9C technical acceptance

## 1. Executive summary

**GO for parent review and isolated device testing. NO-GO for production.** The public homepage returned HTTP 200 and identified runtime `a133202612300001`. GitHub `main` was at `8374f3ffe95665dfb52063f21fa5def23979b904`. The candidate includes that commit and keeps its production fixes. The tested starting candidate was `8fb95bd0f6df6aa39e4db51fbc24f36772f6b41c`, on `qa/physics-stage9c-integration-20261230`.

The 46 Daily Workbook questions, 74 manually assessed Workbook questions, 33 Mock questions, 15 Notes topics and 11 original figures retain their previous scope. This review used the source hashes and existing academic evidence. It did not redo academic marking or reconstruct graphs.

## 2. Confirmed defects and repairs

| Finding | Resolution | Status |
| --- | --- | --- |
| Physics Workbook first marks in Daily and Recovery depended on a readwrite IndexedDB transaction. The same workspace had documented a physical iPad failure where readonly reads still succeeded. | Reused the existing Maths local-first receipt path, compact receipt format, exact readonly lookup, origin lock, checked archive and backup format for Workbook Daily and Recovery. The shared lock name and storage keys are unchanged. A stored first mark wins, and a missing or unverifiable exact lookup cannot silently create a replacement receipt. Browsers without Web Locks use the existing IndexedDB path. | PASS in Chromium and simulated WebKit with answer-store writes blocked. Physical iPad PENDING. |
| The portable Recovery receipt normalizer omits the redundant `slotId` for a base presentation. The versioned scorer had required that field even when the exact protected attempt ID and original question ID established the base slot. | Accept the implied base slot only if the protected attempt ID, allocated slot, question, date, subject, year, topic, mode and independence checks match. Repeated presentations still need their explicit slot suffix. No existing receipt or archive is rewritten. | PASS. The browser tests reproduced the loss of credit before the correction and restored the credit after reload with the correction. |
| Fixed Daily loaded the full first-answer store before filtering. Physics Recovery also read all marked answers on entry. | Read the exact dated task's protected key ranges for fixed Daily and mixed Physics Recovery. Verify duplicate marks within the scoped input before merging. Keep the unrelated history already in memory. | PASS in both browsers. |
| Standalone Workbook and Mock persistence was implicit. | State the tab-scoped save and reload behavior on both pages. | PASS in both browsers. |

The local-first path performs a readonly get before a new receipt, preserves the original choice on retry, and uses the existing cross-tab lock. It does not call `IDBTransaction.commit()` on the local path. The established Maths IDB fallback still controls its own explicit commit behavior. Archive cleanup uses the same lock when Workbook receipts are present, and removes local copies only after archive readback. An unreadable IndexedDB store, lock refusal, local quota failure or an unavailable secure context can still prevent a save. The UI keeps the student on the same item and reports a save error.

## 3. Physics acceptance and compatibility

| Check | Status and evidence |
| --- | --- |
| 46 eligible Daily IDs and selection | PASS. Production planner, bank loader, submission bridge and reconciliation exercised all 46 IDs in route tests, including a pool with all items previously seen. Standard B remains 10 credits. All 11 current Daily quotas total 175. |
| Browser selection across dates | PASS. Chromium and WebKit each selected and submitted 14 distinct Workbook questions through live Home plans on 30 December and 2 January. Scope includes calculation, multipart, written alternatives and graph reading. |
| Diagrams and original material | PASS. The source test verifies the bytes of three JSON imports and all 11 PNGs. Both browsers decoded all figures and tested the original drawing grid. |
| Marking, Save & Continue and correction | PASS. Tests cover equivalent units, requested units, original mark groups, partial marks, an incorrect first answer, and the exact repeat in the next round. Full marks earn one existing Daily credit. |
| Reload, Recovery and protected backup | PASS. Both browsers resumed a partially completed Daily and a Recovery sitting interrupted after feedback. The dated six-credit assignment recovered its four missing credits, including two Workbook answers, within the 72-hour window. The protected backup round trip retained Daily attempt identities and mark fields. |
| Historical credit and XP | PASS for the isolated fixture. Its earlier completed task retained all 11 receipts and its 10 credits. XP remained 8,017 through reload and Recovery. No live profile was accessed. |
| Runtime version | PASS. A static check found only `a133202612300001` across 16 affected entry, store, player and worker files. Browser automation used isolated test origins with service workers blocked. A previously installed PWA's update and service-worker behavior remain PENDING on physical hardware. |
| Physical iPad Safari and installed PWA | PENDING. Chromium and Playwright WebKit used touch at 1194 × 834 and 820 × 1180. Playwright WebKit is simulated browser testing. |

## 4. Manual-assessment questions

**PASS for preservation.** All 74 remain in Workbook Study and Practice with the original schemes. The [integration report](physics-stage9c-integration-20261230.md#workbook-questions-for-manual-assessment) lists each ID. Drawing, plotting, practical design, open explanations, holistic levels and follow-through marking require judgment or the learner’s own prior work. Those limitations do not derive from a freshness rule, old bank ID or cross-date reservation. Automated component checks remain feedback when they cannot account for every original mark.

Potential later additions include `e20` with separate value, unit and comparison criteria, and `e23` with verified intermediate working and original follow-through rules. `13-2` needs access to the learner’s plot from `13-1` to preserve the task design. Expanding the pool is outside the release condition.

## 5. Preview, physical verification and rollback

The private Wi-Fi preview is [Scholar’s Garden QA on port 4175](http://192.168.0.202:4175/?preview=physics-stage9c). The local and Wi-Fi Workbook endpoints returned HTTP 200 on the host. The iPad must be on the same network and able to reach this computer while the preview server is running. The HTTP preview has a separate browser origin and an empty profile on first use. Use test work and keep the live profile and any live backup on the production origin.

The plain HTTP preview can exercise Safari layout and normal IndexedDB on the physical device. Secure-context features such as Web Locks and installed-PWA behavior need a trusted HTTPS preview. No trusted iPad HTTPS endpoint was available in this run. The preview command accepts `--cert` and `--key` when a suitable certificate is available. Local and HTTPS origins each have separate storage.

1. In iPad Safari, follow Study → Physics → Workbook. Read a graph, enter a multipart response, rotate, reload and verify the response remains in the same tab. Open the separate Mock and confirm it shows its mark scheme only after submission.
2. On the trusted HTTPS candidate, open a test Physics Standard B assignment. Save one partly correct Workbook answer, close or background the app after feedback, then resume. Confirm the first mark and partial marks remain, finish the correction round, and confirm only the original Daily target is credited. Repeat the resume in the installed PWA.
3. With an isolated missed-date fixture inside 72 hours, finish its remaining Recovery questions. Reopen the date, verify its original credit, Recovery credit and XP, and check that the current day stays separate. Use the same short fixture in Safari and installed PWA.

**Rollback PASS for issuance pause.** Serve the candidate with `node scripts/serve-physics-stage9c-preview.mjs --rollback` on the isolated origin, or set the same candidate constant `PHYSICS_WORKBOOK_ISSUANCE` to `false` in a separately packaged future rollback. Both engines verified that new Physics assignments use the existing supply while issued Workbook slots, historical credit and completed Recovery remain interpretable. The pre-Physics production bundle alone cannot resolve issued Workbook slots, so it is an unsafe rollback after issuance. Future publication must generate a consistent runtime version for either package and repeat installed-PWA verification. No production rollback or runtime publication was performed.

## 6. Regression failure register

The initial Windows counts were 770 passes and 52 failures on production `main`, and 774 passes and the same 52 failures on the starting candidate. A clean LF-byte baseline reran 822 tests and produced 789 passes and 33 failures. The 19 recovered tests read raw bytes, and the Git index already contained the expected LF blobs. No hashes or signed assets were repinned.

The register below uses the line numbers from the starting candidate. The first line is the test declaration. Where shown, the second line is the assertion or invocation that originally failed.


### Test environment — byte-exact files (19)

PASS with LF bytes in the isolated baseline. Windows automatic CRLF conversion altered the bytes seen by the raw Git blob and SHA checks. Latin source pinning fails in tests/daily-v3-academic-approved-20261122.test.mjs:33, Maths pin and candidate loaders fail at the individual assertions, and Science asset validation fails at tests/science-standard-b-integration-20261206.test.mjs:31. Run these checks from an LF checkout. Retain all byte validations.

| ID | Exact test | File, start and failure |
| ---: | --- | --- |
| 11 | Every approved ID resolves to the SAME unchanged source bank, correct key, and active unscaffolded formal status | `tests/daily-v3-academic-approved-20261122.test.mjs:30` → 33 |
| 12 | 18 original difficulty holds replaced; source links and credit gates intact | `tests/daily-v3-maths-demand-changing-subject18-20261124.test.mjs:11` → 12 |
| 13 | 12 original indices difficulty holds replaced; source links and credit gates preserved | `tests/daily-v3-maths-demand-indices12-20261124.test.mjs:13` → 14 |
| 14 | all 92 original difficulty holds mapped to source-linked current candidates; 200 unique IDs remain unapproved | `tests/daily-v3-maths-demand-simultaneous26-and-all200-20261124.test.mjs:14` → 15 |
| 15 | 16 difficulty holds have source-linked replacements and all credit gates remain closed | `tests/daily-v3-maths-demand-standard-form16-20261124.test.mjs:12` → 13 |
| 16 | twenty original graph difficulty holds replaced; source links and credit gates intact | `tests/daily-v3-maths-demand-straight-line-graphs20-20261124.test.mjs:14` → 15 |
| 18 | exact latest staged bank passes all ten dated QA selections and denies altered inputs | `tests/daily-v3-maths-qa-preview-20261122.test.mjs:70` → 94 |
| 19 | the entire canonical 200 and all 17 versioned Maths candidate packs are source-blob pinned and release-denied | `tests/daily-v3-maths-v322-source-candidate-global-registry-20261124.test.mjs:15` → 19 |
| 20 | V320 N9 final-answer discrimination is mathematically necessary; V321 review lineage cannot be mistaken for learner approval | `tests/daily-v3-maths-v322-source-candidate-global-registry-20261124.test.mjs:154` → 158 |
| 21 | V323 exact 200 original source IDs, unchanged all topic counts, formal approval zero and Git-pinned reviewer evidence | `tests/daily-v3-maths-v323-200-canonical-source-academic-release-holds-20261124.test.mjs:21` → 24 |
| 22 | V324 four new source-linked distinct reasoning drafts preserve original 200, 0 approvals and zero learner credit | `tests/daily-v3-maths-v324-four-reasoning-independent-20261124.test.mjs:18` → 20 |
| 23 | V325: 12 actual source-linked graph redesigns, six options each and no release or credit | `tests/daily-v3-maths-v325-graphs12-source-and-reasoning-20261124.test.mjs:18` → 19 |
| 24 | V326: complete the 40 Graphs source-ID draft coverage without altering the canonical 200 or approving learner credit | `tests/daily-v3-maths-v326-graphs25-source-and-reasoning-20261124.test.mjs:17` → 18 |
| 25 | V327 completes 40 source-ID Indices draft coverage; canonical bank and all credit gates unchanged | `tests/daily-v3-maths-v327-indices25-source-and-reasoning-20261124.test.mjs:14` → 15 |
| 26 | V328: all 40 standard-form IDs represented by candidate drafts; no official approval or learner credit | `tests/daily-v3-maths-v328-standard-form17-source-and-reasoning-20261124.test.mjs:12` → 13 |
| 27 | V329: all 40 changing-subject source IDs have staged candidates; canonical bank and credit holds intact | `tests/daily-v3-maths-v329-changing-subject15-source-and-reasoning-20261124.test.mjs:12` → 13 |
| 28 | V330 completes simultaneous equations source draft coverage while withholding credit | `tests/daily-v3-maths-v330-simultaneous15-source-and-reasoning-20261124.test.mjs:12` → 13 |
| 29 | 42 actual replacement records and all 200 source IDs are covered by reasoning drafts, never approved | `tests/daily-v3-maths-v331-v332-editorial42-reasoning-review-20261124.test.mjs:17` → 18 |
| 47 | all 180 exact runtime payloads and referenced assets match hashes; old bank IDs isolated | `tests/science-standard-b-integration-20261206.test.mjs:19` → 31 |


### Test fixtures — extracted runtime dependencies (7)

PASS after binding the real imported usesLanguageVocabulary and, where needed, mixedDailyTask. The isolated snippets previously omitted the imports used by compactDailyTasks and recordDailyVocabAttempt in assets/index-BLVOhKhN.js:1503 and :3203. All seven existing assertions were preserved.

| ID | Exact test | File, start and failure |
| ---: | --- | --- |
| 2 | Home hydration does not recreate fourteen Daily tasks or remove verified extra work | `tests/daily-20261103-inflight-and-window.test.mjs:139` → 154 |
| 3 | 11 Nov 4 and later 10-task History resists asynchronous legacy shell reinsertion | `tests/daily-20261103-inflight-and-window.test.mjs:459` → 493 |
| 5 | Current-day dated record may correct old inflated attempts without erasing prior dates | `tests/daily-correct-only-20261024.test.mjs:75` → 93 |
| 6 | iPad retained 29/30 task but lost word IDs: exactly one NEW marked correct word completes it | `tests/daily-ipad-reliability-20261023.test.mjs:102` → 120 |
| 7 | Oct 23 dated Record becomes the original eight completions without losing the erroneous previous snapshot | `tests/daily-mastered-loop-20261023.test.mjs:108` → 129 |
| 42 | French and Latin correct Daily words count after 23/30 saved, without false repeats or wrong credit | `tests/daily-vocab-ipad-credit-20261110.test.mjs:8` → 25 |
| 45 | ordinary daily Vocab remains on today's ledger | `tests/recovery-quest.test.mjs:84` → 85 |


### Approved policy change — remainder-only Recovery (18)

NOT APPLICABLE as a five-extra-question release criterion. The central extras() rule at assets/recovery-policy.js:36 returns zero. The affected functions are planMixedRecovery and planPinnedV3Recovery, prepare/scorePinnedV3Recovery, and reassessmentState/submitReassessment at assets/v3-french-separate-reassessment-20261213.js:47 and :60. Latin legacy findRecoveryVocabSource assembles the original remainder. The changed counts are the original targets or remaining credits with five fewer compulsory items. The separate French reassessment still offers its core questions and preserves historical credit. Update these specifications in a separate suite maintenance change with explicit remainder and optional-practice coverage.

| ID | Exact test | File, start and failure |
| ---: | --- | --- |
| 8 | Latin Recovery preserves ten distinct Daily Year 9 words with a 19-concept bank (Recovery first) | `tests/daily-recovery-integration.test.mjs:28` → 36 |
| 9 | Latin Recovery preserves ten distinct Daily Year 9 words with a 19-concept bank (Daily first) | `tests/daily-recovery-integration.test.mjs:28` → 36 |
| 30 | a 10-concept science topic supplies 15 Recovery slots by repeating approved questions | `tests/daily-v3-recovery-coverage-matrix-20261206.test.mjs:50` → 61 |
| 31 | twelve approved concepts supply a twenty-slot Year 9 Light recovery without a second reward | `tests/daily-v3-recovery-coverage-matrix-20261206.test.mjs:67` → 77 |
| 32 | Mastery recovery repeats an approved 20-concept topic to supply 25 slots | `tests/daily-v3-recovery-coverage-matrix-20261206.test.mjs:98` → 105 |
| 33 | Recovery Home still links to all remaining repeated slots after first presentations are checked | `tests/daily-v3-recovery-coverage-matrix-20261206.test.mjs:126` → 137 |
| 34 | saved repeated ordinary Standard B uses original slot credit, not distinct concept count, in Recovery | `tests/daily-v3-recovery-coverage-matrix-20261206.test.mjs:438` → 449 |
| 35 | published Science repeated Daily can open a dated Recovery allocation with exact runtime payload hashes | `tests/daily-v3-recovery-coverage-matrix-20261206.test.mjs:485` → 496 |
| 36 | short practice Recovery allocates unique retry slots after wrong first marks, keeping prior marks | `tests/daily-v3-recovery-coverage-matrix-20261206.test.mjs:507` → 518 |
| 37 | historical French Quick rules requires exact archived answer evidence and retains saved credit | `tests/daily-v3-recovery-coverage-matrix-20261206.test.mjs:577` → 595 |
| 38 | screenshot French Mastery A/B exact topics use only 40 individually reviewed questions and retain dated targets | `tests/daily-v3-recovery-coverage-matrix-20261206.test.mjs:600` → 624 |
| 39 | historical Quick rules remains playable when every original approved question is reserved by today | `tests/daily-v3-recovery-coverage-matrix-20261206.test.mjs:643` → 655 |
| 40 | partially corrected pinned Daily keeps its nine earned credits entering 72h Recovery | `tests/daily-v3-recovery-coverage-matrix-20261206.test.mjs:667` → 681 |
| 48 | new evidence saved and independently re-marked, old marks untouched, replay refused | `tests/v3-french-separate-reassessment-20261213.test.mjs:23` → 26 |
| 49 | wrong first answer stays wrong; quota or changed assignment fails closed | `tests/v3-french-separate-reassessment-20261213.test.mjs:30` → 32 |
| 50 | genuine complete archive restores 9 marks, one missing credit and five extra | `tests/v3-quick-rules-archive-proof-20261213.test.mjs:12` → 15 |
| 51 | reconcile an archived schema-2 language sitting from exact approved first receipts without rewriting attempts | `tests/v3-scoped-question-reuse-20261226.test.mjs:56` → 76 |
| 52 | parent-authorised original-only Recovery retains exact legacy first credit and reissues only independently receipted supported questions | `tests/v3-scoped-question-reuse-20261226.test.mjs:99` → 123 |


### Obsolete implementation and transport assertions (6)

NOT APPLICABLE as assertions about the active architecture. See the per-test evidence below. Replace spelling- and filename-dependent assertions with active-route or behavioral checks. Keep any useful historical scenario as an isolated fixture.

| ID | Exact test | File, start and failure |
| ---: | --- | --- |
| 1 | practice window only enlarges unfinished non-Mastery, non-Recovery sessions | `tests/daily-20261103-inflight-and-window.test.mjs:120` → 127 |
| 4 | installed iPad Practice and Home use the same updated Daily mode scorer | `tests/daily-biology-fifteen-credit-20261025.test.mjs:76` → 87 |
| 10 | iPad loads refreshed Science Daily modules from active production route | `tests/daily-session-credit-20261021.test.mjs:77` → 86 |
| 17 | Live Maths Daily page is fail-closed, never imports Scholar state or writes a student store | `tests/daily-v3-maths-qa-preview-20261122.test.mjs:35` → 47 |
| 43 | Both deployed Science and Latin/French Practice wait for saved original wrong questions | `tests/daily-wrong-question-resume-20261025.test.mjs:89` → 100 |
| 46 | RPG Recovery actually loads the dated task panel on tap, not an empty-state timer | `tests/recovery-rpg-on-demand-20261024.test.mjs:13` → 17 |

- **1** Both files no longer share the literal vocabSessionSeed,W implementation. The live practice route uses readVocabularyBanks and requestedSize while preserving a bounded legacy window. Verify player behavior separately.
- **4** The route imports versioned receipts with the a133 runtime and loads the y8fix player. The older modeguard and byte-identical Home/404 link assertions describe the former bundle.
- **10** The core actually imports study._subject.practise-y8fix-20260920.js. The D_PWgUd7 chunk is a legacy artifact. Check the live Study/Science route instead.
- **17** The released Maths page now uses the shared a133 archive gate and its authorized protected receipt journal. The old preview expected a sealed no-storage page. Isolate all new browser smoke data and verify the canonical mark rather than disabling production receipt handling.
- **43** The language-vocabulary lane uses its own allowed supply and explicit versioned pins. PracticeWithWorkbook and the fixed-slot player use saved assignments. The older freshRecoverySafeU literal no longer describes both cases.
- **46** home-rpg-live-20261019.js:197 and :211 import the same a133 Recovery module and pass the date to mountRecoveryPanel. The test expects an obsolete unscoped import-call spelling.


### Conditional compatibility risk — legacy cross-task credit (1)

PENDING for any future change to legacy duplicate policy. v3ScopedQuestionEvidence and languageEvidence at assets/daily-tasks-v3-20261122.js:101 and :132 require exact task attribution. The test supplies both a foreign-task receipt and a new exact-task receipt and expects zero, but the exact-task answer earns one. Mixed slots prove each distinct first mark by task and slot ID. Keep the parent-approved reuse policy and add a legacy test that separately proves a foreign receipt alone earns zero.

| ID | Exact test | File, start and failure |
| ---: | --- | --- |
| 41 | cross-task duplicate question credited in Standard A or Year9 Light cannot inflate Standard B or Languages | `tests/daily-v3-scoring-integrity-20261122.test.mjs:233` → 245 |


### Approved exact Recovery receipts versus local acceptance fixture (1)

NOT APPLICABLE as a global host-denial rule. Commit c7423b24 deliberately replaced the localhost-only fixture gate with exact authorised pins in assets/academic-registry.js:53 and the existing rolling window in recoveryScope at :110. On production the fixture global is ignored. The test expects even exact authorised pins to be globally unavailable on the production host. Preserve the narrow pin match and window. If policy later distinguishes historical and synthetic pin labels for production, verify that with an explicit parent decision and a dedicated boundary test.

| ID | Exact test | File, start and failure |
| ---: | --- | --- |
| 44 | 58 permission records stay isolated by host, fixture, date, and exact assignment | `tests/recovery-58-isolation.test.mjs:6` → 20 |

## 7. Before-and-after results

| Run | Pass | Fail | Notes |
| --- | ---: | ---: | --- |
| Production baseline, Windows checkout | 770 | 52 | Same initial failures as the starting candidate. |
| Starting candidate, Windows checkout | 774 | 52 | The four added Stage 9C unit and route tests passed. |
| Production baseline, isolated LF bytes | 789 | 33 | The 19 original raw-byte checks passed. |
| Repaired candidate, Windows checkout | 781 | 45 | Seven fixture failures fixed with the original assertions intact. |
| Repaired candidate, isolated LF bytes | 800 | 26 | All 26 are accounted for in the obsolete, policy and conditional groups above. |
| Targeted backup, import, pet and wallet suite | 50 | 0 | Includes older backup merge, duplicate evidence, historical Maths slots, and untouched pet-wallet bytes. |
| Chromium and simulated WebKit | 2 engines | 0 | Both passed Study/Mock navigation, Physics Daily and Recovery with writes blocked, retry identity, Maths write-block smoke, Biology Daily, French and Latin Grammar, rollback and double restore of all 11 exact protected first marks in a fresh profile. |

Vocabulary preservation was exercised by the corrected French/Latin dated-credit fixtures and the wider Daily/Recovery suite. The browser smoke covered both Grammar sections and one other Science task. Full browser runs of both Vocabulary sittings, personal rewards and achievements were not repeated on a live student account. Backup tests used isolated data only. No study profile, rewards, outfits, pets or achievements were migrated or rewritten.

## 8. Changed files and entry points

This table covers changes after `8fb95bd0f6df6aa39e4db51fbc24f36772f6b41c`. The original integration file list is in the [integration report](physics-stage9c-integration-20261230.md#files). The runtime repair is in commit `f162fceea7f545d269df6492e3dc2c0adca74e0b`. The candidate branch includes the consolidated report and final preview and test updates.

| File and line | Function or change |
| --- | --- |
| `assets/durable-study-evidence-20261018.js:78`, `:185`, `:527`, `:543`, `:627`, `:683`, `:726`, `:735`, `:741` | `strictFirstAnswerFallback`, `archiveVerifiedAnswerFallback`, `saveFirstMathsAnswer`, shared `saveProtectedFirstAnswer`, `readExactFirstAnswer`, `saveFirstPinnedRecoveryAnswer`, `saveFirstApprovedDailySlot`, `readFirstApprovedDailySlots` and `readScopedProtectedFirstAnswers`. |
| `assets/daily-approved-slot-view-20261206.js:30` | `ApprovedDailySlotView` restores only the current task's dated slots. |
| `assets/daily-v3-pinned-recovery-view-20261206.js:43` | `PinnedRecoveryView` checks the mixed Physics task's dated protected evidence. |
| `assets/daily-v3-pinned-recovery-ledger-20261206.js:181` | `scorePinnedV3Recovery` verifies the implied base slot with the exact protected attempt ID. |
| `assets/recovery-core.js:58` | `submitRecovery` validates and stores original Workbook mark counts in the existing receipt fields. |
| `assets/daily-subject-scope-20261230.js:75`, `assets/daily-tasks-v3-20261122.js:623`, `assets/physics-stage9c.js:7` | `issueMixedDailyTask`, `buildDailyV3` and the issuance pause flag. Existing task resolution still uses the full registry. |
| `assets/physics-stage9c-study.js:227` | `showQuestions` communicates tab-scoped Study and Mock drafts. |
| `scripts/serve-physics-stage9c-preview.mjs:23` | `serve` supplies the isolated static preview, optional HTTPS and issuance-pause rehearsal. |
| `tests/physics-stage9c-browser.mjs:168`, `:244`, `:282`, `:295`, `:344`, `:372` | Daily fault injection and retries, adjacent subjects, Recovery, rollback and portable restore. |
| `tests/daily-20261103-inflight-and-window.test.mjs:4`, `tests/daily-correct-only-20261024.test.mjs:87`, `tests/daily-ipad-reliability-20261023.test.mjs:3`, `tests/daily-mastered-loop-20261023.test.mjs:130`, `tests/daily-vocab-ipad-credit-20261110.test.mjs:19`, `tests/recovery-quest.test.mjs:3` | Supply the real module bindings to the sliced functions and VM context. Existing assertions are unchanged. |
| `qa-reports/physics-stage9c-final-technical-acceptance.md:1` | Consolidated evidence and release review. |

## 9. Remaining blockers and recommendation

**PENDING** trusted HTTPS for the isolated iPad preview, physical Safari and installed-PWA sign-off, and explicit parent approval. The candidate deliberately retains original Daily quotas and the existing 72-hour Recovery clock. The Windows byte-check failures require an LF checkout. The remaining 26 LF-suite failures are classified above and should stay visible for suite maintenance and review of the legacy cross-task expectation.

**GO for review and the physical acceptance checklist. NO-GO for production release.** Main has not been merged or deployed from this branch.
