# Storage performance optimisation candidate — reconstruction checkpoint
Release status: NO-GO; isolated QA branch only. No deployment approval.
Production baseline: e73ff70186d70b00b3e9f1429a0fdf8271ee5451.
Branch: qa/storage-performance-optimisation-20261227.
Latest implementation SHA: 2237f69ebb5d3693c80d850b60ae22fb24c0cb0c (P4; branch HEAD includes checkpoint).
Prior local commits 72a8b5af, b4562f37, f0795811, c48c7d77, c0665d38, 1f74834f, 015228e6 are not recoverable from the restored object store or remote. No private data or fixtures are included.
Reconstruction scope:
- P0: immutable IndexedDB archive lux-scholar-formal-history-v1, ordered manifests, verified committed readback before projecting physical primary, working tail 1000 plus recent seven days, batched migration (500 or older than 90 days), H1 envelope inside LZW1, fail closed on incomplete archive, preserve full logical reads and legacy compatibility. Remove destructive retention only with archive safety.
- P1: synchronous persist.batch around marked attempt, await required durability and flush before acknowledgment; one primary and one safety write.
- P2: parsed primary cache, exact scalar comparisons, date/correct ID index, reuse London formatter, avoid redundant initial pageshow replay; cheap predicates before date formatting.
- P3: scoped date/assignment key-prefix Maths reads in worker/fallback/checked store; Recovery original + recovery prefixes; preserve first answer and pre-XP guard.
- P4: reuse checked-sittings connection and safely retire/reopen; monotonic dated-vault batches.
- Safety: read-only rescue, full logical and raw archive/order capture, await readiness, stale plain versus H1 fail closed, retry UI.
Testing: P0 codec unit tests 5/5; isolated synthetic archive browser cases 6/6 (3,059/10,000/20,000 in Chromium and WebKit): exact chronological history, immutable answer conflict rejection, new answer reload, XP and permanent fields retained, primary/safety equality. P1 unit tests 23/23; three real-fixture French vocabulary answers per Chromium/WebKit (one incorrect, two correct, reload): all original history retained and one primary plus one safety write every sample. End-to-end submit samples C 463/406/583 ms, W 977/484/770 ms. Integrated acceptance remains outstanding. Required isolated Chromium/WebKit history at 3,059/10,000/20,000, ordinary Daily and correction, Maths Daily and Recovery, backup/restore, archive-aware rollback, performance. Actual device not verified. Keep 72-hour window, XP, rewards, newer records, and all historical evidence. No academic changes or production writes.
Risk: unmodified baseline is not a valid rollback after archive activation. Retain P0 and safety guards in rollback.
Next: Final safety guards and integrated backup/rollback/benchmark.

- P2 verified implementation 3062f1763d89e6efb9194be16221c6896c37b65f; files: assets/daily-answer-replay-20261021.js, assets/daily-answer-replay-boot-20261021.js, assets/daily-vocab-total-20261020.js, assets/formal-history-date-index-20261228.js, assets/index-BLVOhKhN.js, assets/primary-progress-compact-20261226.js. 22/22 codec, dated vocab and replay tests passed; integrated cold-start benchmark pending.

- P2 follow-up verified implementation aebc0e7db0f1c049751e94e5c4735677176fd51b; files: assets/daily-approved-slot-evidence-20261206.js, assets/daily-tasks-v3-20261122.js, assets/daily-v3-ordinary-practice-slot-candidate-20261207.js, assets/v3-languages-slot-candidate-20261212.js, assets/v3-review-practice-slot-candidate-20261212.js, assets/weekly-evidence-20261004.js. 40/40 review, languages and Maths scope tests passed. No bank or scoring-rule changes. Integrated benchmark pending.

- P3 verified implementation 2ff17355716f7879cf6b62c975f888473bb7ec9f; files: assets/durable-study-evidence-20261018.js, assets/first-answer-worker-20261212.js, assets/math-study/daily-v31-student.js, study/maths/higher-practice/practice.js, tests/storage-maths-journal-scope-20261228.py. 18/18 Maths unit tests; scoped synthetic journal 1817 full rows to one Daily row in both browsers, three Recovery prefixes, injected main read failure worker returns same first answer; actual Daily 10/10 submissions with deliberate wrong, corrections and reload both; Chromium Recovery 15/15, WebKit Recovery final in progress.

- P4 verified implementation 2237f69ebb5d3693c80d850b60ae22fb24c0cb0c; files: assets/daily-ledger-vault-20261023.js, assets/durable-study-evidence-20261018.js, tests/storage-db-batch-20261228.py. 22/22 unit tests; injected dated-vault stall PASS; both browsers absent/reuse/retire/reopen and 2-date monotonic batch PASS. WebKit Maths Recovery subsequently 15/15 and reload, with all originals preserved.
