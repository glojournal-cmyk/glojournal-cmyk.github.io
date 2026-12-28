# Storage performance optimisation candidate — reconstruction checkpoint
Release status: NO-GO; isolated QA branch only. No deployment approval.
Production baseline: e73ff70186d70b00b3e9f1429a0fdf8271ee5451.
Branch: qa/storage-performance-optimisation-20261227.
Latest implementation SHA: be1c92af52c43fa806aaa256e294c75642f51bf8 (P1; latest checkpoint is branch HEAD).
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
Next: P2 startup and review-date optimisation; push each independently verified stage immediately, update this checkpoint with implementation SHA and actual results.
