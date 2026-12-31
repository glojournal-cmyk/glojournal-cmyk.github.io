# Daily continuity | 2026-12-31 | QA only

Baseline: [a147 / bde3a9d](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/commit/bde3a9dd228bfb337cf0d679ef02e67dbb7b5e7d), runtime a147202612310002. Comparison: a145 / d4cd40cf907a4a93945c175657c9d98ae90049eb. No merge, runtime promotion, live browser data, real backups or academic revisions in this work. **Physical iPad Safari: PENDING. Installed Home Screen: PENDING.** Never use this branch as a live cache update with the same runtime. A future separately approved release must issue a coherent runtime and repeat its release gates.

## Reusable baseline evidence

- Pages [52935969275](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52935969275), 248/248 published assets verified in the release check. a147 QA passed 20 workflows / 26 jobs. Post-release push runs (excluding QA and Pages): 57 success, 2 failures (same missing withRestoreReceiptLock dependency in the isolated complete-backup-qa extractor), 1 cancelled during browser installation; not 60 passes. All eight required workflow suites passed. No evidence that the missing dependency applies to the live module graph.
- [Restore interruption matrix](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52934358860): synthetic Chromium and WebKit, 18 cut images plus 36 before/after exceptions per engine, restart, stale writer, retry, conflicting first answer. The 20,010-row restore kept prior records on vault failure. 100,010 rows on WebKit: immediate second import can be refused for undo space. Original verified state survived, retry after archival succeeded. **Never downgrade an unresolved restore.** Finish a147 undo recovery and verify the state before using the a145 rollback. No locks or no readable storage is a stop, not an empty archive. No automatic compensation.
- Prior timing evidence: 20k Home >1M-character JSON parses 112 → 24, stringifies 19 → 19, primary/safety writes 4+4 unchanged. Stalled journal-first insert with readable IDB + verified fallback ~21 → ~3 seconds, not a global storage deadline. Previous synthetic 100k completion-to-Home: Chromium 9644 → 7413 ms, WebKit 12915 → 10175 ms. These figures are not physical device measurements.

## Three-stage change ledger

1. **Still reproducible**. primary-progress-compact transact waited for an abort event even after its own deadline. Throwing and silent abort both left the a147 readiness promise PENDING under an injected timer. Reject exactly once before best-effort abort; ignore late completion and late archive writes. The shared codec paints an independent status before awaited entry modules start. The original safe retry and emergency export remain on failure. A busy interrupted-restore lock is not a licence to read a partial primary.
2. **Partly repaired on a147**. Higher Maths Daily already caches dated confirmations, fixed Daily and pinned Recovery already use protected first marks, vocabulary protects repeated reloads. Do not replace these mechanisms. A lost checked-sitting acknowledgement still reported failure after the transaction actually committed. practice-drafts now probes exact answer ID plus checked cursor or exact advanced position. Bounds: write 3.5s (answer) or 2.5s (advance), then up to 2.5s readback. The same durable cursor format is retained for rollback. Answer feedback stays locked during failed Next; retry does not submit an answer. Maths Recovery reproduced 0/10 on Continue after a saved answer when the journal read and Worker failed. Keep the verified card and retry only the dated read if the last first mark is absent. Preserve day/expiry checks.
3. **Partly repaired on a147**. Prior display projection and subject-supply reuse do not remove H1 historical scans. For a verified contiguous prefix, compare exact serialized bytes, validate working rows/entitlements, verify reconstructed bytes and both physical copies. Other orders and noncanonical layouts retain general validation. Dated task projections separate ordinary day from original recoveryFor. Scorers check slot and attempt scope in source order. Reuse derived rounds for score and remaining items within one session calculation. Cache contract: immutable evidence snapshots, not a mutable ledger. No persistent index, changed answer key, quota, time window or XP/MP rule.
   
**Remaining work, not a PASS**: byte comparisons and callers' serialization still grow with logical payload size. A new evidence array requires a new index. General reordered layouts, reconciliation, export, dated-vault reads, full draft snapshots and large duplicate restores are not constant-cost. No claim that all taps are bounded or that any mechanism is the unique cause of a device report. Do not discard data or relax verification to meet a timing target.

## Reproduce with synthetic data

Run from repository root using Node 24. See [branch CI](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions?query=branch%3Aqa%2Fa147-daily-continuity-20261231). Never point the tests at a real student profile.

- node --test tests/continuity-archive.test.mjs tests/primary-progress-compact-20261226.test.mjs
- node tests/continuity-bench.mjs (VM H1 write, 1,000 active rows, seven measurements after two warmups, each write appends one synthetic row and changes XP; exact reopened JSON required). Benchmark source and numbers are specific to the fixture, not directly comparable to the independent a145 probe (56 ms at 3k, 232 ms at 20k). The original probe files were not included; this is a reconstructed workload, not an exact rerun.
- node tests/continuity-gates.mjs (Playwright, timeout/late event, lost ACK, locked retry, blocked cursor, reload).
- Serve static checkout on loopback port 8765, then node tests/continuity-maths-next.mjs. Use the Daily Critical browser job for tests/p0-checked-retry-20261215.mjs. Both use synthetic dates. Local Chromium and WebKit: exactly one first row, retained wrong answer, next cursor 1, no duplicate after retry/reload. Original Maths Recovery card retained on failed read, next question after retry.
- Preserve existing full restore and stale-shell coverage. Before acceptance, test all 11 tasks on physical Safari and Home Screen separately, including keyboard submission, background/resume, update with warm cache, competing tabs, midnight, saved-but-not-advanced, and restoring on a separate test origin. Do not reload during an unverified student save.

### Matched local baseline → QA H1 write median (ms)

| Rows | a147 | QA | Exact reopen |
|---:|---:|---:|---|
| 3000 | 18.42 | 14.04 | yes |
| 5000 | 23.89 | 17.34 | yes |
| 10000 | 43.95 | 23.08 | yes |
| 15000 | 61.3 | 18.3 | yes |
| 20000 | 67.59 | 17.15 | yes |

### Compatibility and regression notes

- In both Chromium and WebKit, a synthetic real IndexedDB H1 store (3,059 rows including 2,059 archived) created by a147 was loaded by the isolated codec. After a new dated wrong answer was appended, QA, a147 and a145 all read exactly the same 3,060 logical rows in order, with unchanged synthetic balances. This is a storage-format check, not a production rollback or physical iPad test.
- Initial QA run [52942360131](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52942360131) exposed a missing import in the extracted Recovery projector VM, not a changed entitlement. The fixture now injects the same recoveryHistory helper used by the real module. The original assertions still apply.
- The checked-cursor browser test also reopens the same synthetic sitting in a peer tab and attempts a stale answer. The peer must retain cursor 1 and the original wrong answer. Both engines must retain the H1 bytes after a late completion.
- [First integration run](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52942360204) caught the old checked card still visible while advancing. Reproduced locally at tests/recovery-all-tasks-browser.mjs:399. The corrected transition hides the old card immediately, displays progress, and restores the locked card with its verified feedback if the dated read fails. No route assertion was relaxed.
