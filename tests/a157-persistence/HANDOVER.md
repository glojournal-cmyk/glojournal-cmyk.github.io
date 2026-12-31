# Scholar’s Garden a157 persistence handover

This is the historical investigation at evidence commit `c099de8fc65643845d6932f12fc8cda92a99f1b5`. The owner approved the architecture and assigned implementation and testing to Dot. Use the [master engineering handover](../../qa/a157-persistence/DOT_IMPLEMENTATION_HANDOVER.md) for current decisions, commands and release gates.

**NO-GO. Decision needed before changing the authoritative first-answer storage design.** This branch contains diagnostic tests only. Base and production reference: `4262c8713fe6d4fd253501912c197bfb0d1c5cc8`, runtime `a157202612310001`. Branch: `repair/a157-daily-persistence`. The evidence commit is the first commit on this branch after the base. No release candidate, rollback candidate or deployment.

## Reproduced on the pinned baseline

All tests used disposable loopback profiles. The two engines were Playwright Chromium and WebKit on Windows. The supplied 132 observations and earlier academic audit remain reference evidence. The tests here cover selected causes, not the full workflow matrix.

| Controlled condition | Chromium | WebKit |
|---|---|---|
| Hold a real read/write transaction on `marked` for 9.7 s | Submission failed at 7,049 ms | Submission failed at 7,102 ms |
| Hold the shared exclusive receipt lock, then submit Latin | Immediate busy rejection | Immediate busy rejection |
| Abort one Next checkpoint after a committed vocabulary answer | French and Latin retained the original answer and cursor 0. A later advance succeeded | Same for both languages |
| Interleave the released Latin Vocabulary and Maths Daily players | Maths showed “Answer saved”. After reload its protected receipt was absent and the retry button returned. Retrying restored B | Same result |
| Repeat the interleaving directly at the journal API | Verified B, then read zero protected rows after reload. The same attempt accepted A | Same result |

The long transaction produced a main-thread exact-read timeout followed by a Worker range read on the same store. Neither engine attempted an insert. For cross-subject lock ownership, the supplied `duel-chromium` and `duel-webkit` traces additionally show two active subject pages. The vocabulary tests read the committed position and answer in an independent IDB transaction. These timings are controlled fault observations. The physical iPad trigger remains unknown.

## Why the repair scope needs a decision

In `assets/index-BLVOhKhN.js`, `recordAttemptTransaction` calls `saveMarkedAnswer` for vocabulary. In `assets/durable-study-evidence-20261018.js`, this calls `fallbackSave` without the protected receipt lock. It reads the whole fallback array, appends to the snapshot and replaces the whole array. Meanwhile `saveProtectedFirstAnswer` can return a verified local-only Maths receipt. A resumed writer can overwrite that receipt with its older snapshot. The test delayed one native vocabulary write to select this ordering. The application built every receipt and performed every read, write and verification.

The real Maths player retained its separate pending choice and recovered B on manual retry. The alternate A was accepted in the journal API probe only. Neither test establishes loss on a student's device. The discrepancy matters for backup, reload and any caller that relies on the journal after it reports success.

Serialising **every updated writer** repairs the new/new case. An already-open a157 vocabulary page can still write its old array without participating in the new protocol. Its existing codec checks the restore generation and undo record, but an ordinary concurrent answer save does not change either. The writer can also reopen under an old runtime. Shorter locks, a second readback or a new lock name cannot protect a sole local copy from a later legacy write. Simply requiring an IDB write would remove the existing Maths path for devices on which reads work and writes stall.

Other identified contributors in the same journal include `archiveVerifiedAnswerFallback` (one write transaction across the entire fallback, followed by an unscoped readback), `restoreProtectedFirstAnswers` (full-store read/merge inside the atomic restore transaction) and `hasDatedAnswerTrace` (unscoped cursor). Restore also holds the receipt lock through snapshot preparation. These operations can contend. The diagnostic evidence does not identify which, if any, ran during the physical incident.

## Resume

1. Obtain a decision on the release boundary. Recommended: design one recoverable, immutable record per attempt when IDB writes are unavailable. Prove how active a157 writers are retired or isolated, how old and new receipts are verified and merged, and how the rollback reader sees every acknowledged answer. A coordinated cutover that proves **all** fallback writers share one lock is an alternative requiring explicit release controls. Preserve in-flight choices in either design.
2. First acceptance case: run an a157 vocabulary tab against the candidate Maths writer, including IDB write refusal, a sleeping tab, reload, export, restore and the rollback reader. Verify the same attempt remains B throughout with no repeated credit or manual submission. Also reverse versions and writer order. Retain the a157 scripts as baseline controls.
3. Once that invariant holds, proceed with per-attempt exclusion, bounded original-answer recovery, checked cursor recovery and progress reconstruction. Complete first-question-through-Finish, reward and performance matrices on the integrated build. Record candidate and rollback SHAs, full CI results, separate median/P95/max transition timings and physical Safari/PWA acceptance. These release gates are outstanding.

Run the existing controls from the checkout root with Playwright and both browsers installed. They assert the reproduced a157 defects, so passing them is **not** release acceptance.

```sh
node tests/a157-persistence/verify.cjs baseline
node tests/a157-persistence/mixed-writers.cjs baseline
node tests/a157-persistence/mixed-writers.cjs baseline --players
```
