# Scholar’s Garden • answer progression and safety • isolated only

Application: a166202612310001 at `91a00a109222e0e93d03eb5c03350be8469a36f1`. No production change. Previous synthetic profile rollback: a163 `480e26a2c72bfc5c261532b682f2b34f5b86cb1c` (already admitted data only; never interrupt an unfinished restore or transfer a live profile). The HTTPS test wrapper is a separate, synthetic build: `8c84bf4138fd3730654ea25d45c22f3a6bc2e251`. It changes the test-origin gate, manifest and fixture only, not the production app. Chromium and Playwright WebKit on Linux are not physical iPad results. No pupil was asked to debug this build.

## What changed and why

* A wallet initialising between database upgrade and first admission turned the previously blank profile into an unrecognised active receiver. Forced at the upgrade boundary, both engines returned “missing admission” before the fix. The matching bootstrap proof now fences an unused receiver and resumes staged verification rather than discarding the wallet. Both engines kept the exact synthetic 873 MP across reopen. See first-answer-store-v2.js, cutover(). This is a reproducible path to a real error, not proof of the physical device's exact sequence.
* Home store updates could be swallowed while visibility lagged, even though the page remained interactive. In the visible/hidden/visible control the middle XP update did not replace the rail on a165 in either engine. a166 did all three, retaining navigation and opening Recovery. home-rpg-live-20261019.js coalesces progress on a microtask, respecting real touch/modal guards. The CI failure was an unchanged rail; it did not capture the precise visibility sequence.
* primary-progress-compact-20261226.js reuses validated exact history prefixes and already decoded totals. Nonmatching order goes through the full validator. Finish checks the entire canonical attempt set in one readonly transaction against a single ledger revision. No new payment is inferred from totals. Transient admission to the reward publisher has bounded rereads, one reconciliation of the same decision, and fails closed for unverified outcomes. This is not unlimited retry and cannot guarantee success on permanent storage loss.
* Maths loadMathsSnapshot reuses only byte-identical source data while refreshing protected marks. Fixed Daily slots may speculatively load one safe local diagram. No whole-bank reload was indicated on normal progression. Delayed history compaction and automatic protection use a study-input quiet interval; the secondary dated view refresh yields, not the dated write. Explicit backup and hidden-page protection are preserved.
* The remote candidate matched all 1,840 manifest entries. Compared with a164, only those seven runtime modules (including daily-ledger-vault and permanent-progress-protection) changed beyond the common version stamp. No question bank or academic-rule edits.

## How to read the measurements

distribution.csv: per row n/median/P95/maximum ms (nearest rank, not an interpolated percentile). interactions.csv records both browser two-frame observation and the more conservative automation observation, plus storage transactions completing while the timer was active. The second timer includes driver scheduling. It is not an additional user delay to add to the first. Vocabulary Finish detects publisher completion without the in-flight marker; Maths ends at its final score. A single Finish per session is a sample, not a population P95. Full validation reopens after completion, checking IDs, counts and completion. Automated session scripts do not click Retry or reload to work around failures.

The root CSVs are the first instrumented pass with other checks running. The serial subfolder measures consecutive sessions with no competing test suite. Each pass used the a164 baseline with the isolated Home patch versus a166. Same dated synthetic assignments, 3,000 pre-existing rows, 30 Latin, 30 French, 10 Maths Daily and 10 prior-day Maths Recovery per engine/build. Both Maths sessions deliberately include a wrong first answer. The other route logs cover the broader synthetic selection separately. Partial timing observations (a following tap arriving before a second paint or navigation changing documents) are not relabelled as passes. Task completion is checked independently.

One parallel WebKit French Finish was observed at 1,963 ms in-page and 2,882 ms via driver. Eleven transactions were seen, the last at 1,344 ms, including two dated-row reads. Fourteen large JSON parses and eleven serialisations were seen. These timings do not establish one sole blocker. The conservative observation missed budget. Earlier development stress runs also exceeded the thresholds; they are not evidence of normal device latency.



## Serial run • timings (ms)

Browser observations. Each cell shows median / nearest-rank P95 / maximum. Per engine/build: 80 submissions, 76 transitions and 4 finishes. See serial/distribution.csv for per-session breakdown and driver-inclusive checks. Question order was generated naturally: same synthetic history and quotas, but vocabulary items may differ, so this is not a controlled estimate of how much any individual iPad will improve.

| Engine | Build | Submit | Continue | Finish | Manual retries |
|---|---|---:|---:|---:|---:|
| webkit | a164+Home | 188 / 312 / 669 | 90.5 / 152 / 280 | 155 / 647 / 647 | 0 |
| webkit | a166 | 162.5 / 270 / 661 | 77 / 138 / 229 | 296.5 / 774 / 774 | 0 |
| chromium | a164+Home | 103 / 184 / 327 | 49.5 / 57 / 150 | 87.5 / 174 / 174 | 0 |
| chromium | a166 | 101 / 150 / 273 | 49 / 53 / 74 | 84.5 / 125 / 125 | 0 |


Across the serial a166 sample no stage exceeded its budget, including the driver observations. WebKit's slowest French Finish was 774 ms in-page / 1,016 ms via driver with no concurrent suite. WebKit Finish did not improve over the comparator; only four completions per build/engine were observed. Large (>50,000-character) submission parses fell from 629 to 420 on WebKit, 555 to 420 on Chromium. This is observed performance, not an iPad guarantee. The earlier high-load Finish outlier remains documented, not removed. A manual retry count of zero means all measured sessions completed without using that control. The first large-archive invocation stopped without results; 9415 is its completed rerun. The timing scripts in harness require an isolated fixture (localhost, synthetic current and previous day, no learner data). Do not run them against a live profile.

**Decision:** ready for one parent-operated synthetic iPad acceptance; NO-GO for live migration or production. Safari and installed home-screen acceptance pending. Legacy clients and the existing installation stay untouched.

## Verified isolated acceptance

[Sealed application](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/commit/91a00a109222e0e93d03eb5c03350be8469a36f1) · [compatible rollback](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/commit/480e26a2c72bfc5c261532b682f2b34f5b86cb1c)

* [iPad Finish button and Daily receipt timeout QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53047481753): success, 1 jobs
* [Recovery and Daily Record regression checks](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53047481757): success, 3 jobs
* [Daily quiz-to-Home receipt regression](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53047481738): success, 1 jobs
* [Daily tasks and progress reliability](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53047481678): success, 1 jobs
* [Higher Maths Daily credit](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53047481689): success, 1 jobs
* [Daily progress regression](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53047481668): success, 1 jobs
* [Recovery dates and compact backup QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53047481686): success, 2 jobs
* [Daily critical regression](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53047481702): success, 3 jobs

All eight push workflows and their 13 jobs succeeded on this same commit. The earlier a164 and a165 failures are not counted as successes. The Home assertion remains in force. The Daily Critical browser job completed the synthetic quota, historical French, Standard B and Languages UI cases; the expected image failure is a deliberate fault injection. A test-server broken pipe was logged and did not fail the job. [Browser evidence](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53047481702/job/164261534047).

* R1/R2: both orders of cross-subject Maths/Latin contention preserved the mark and advanced after reopen. R3/R5: simultaneous and staggered French/Latin submissions retained distinct attempts and awards (8 XP total). A single injected AbortError reconciled automatically to 4 XP. Forced quota rejection showed no confirmed success, then recovered exactly once on reopen. An interrupted Latin Finish reconciled 30 attempts plus one Finish and was unchanged on another reload.
* R4: parent-confirmed cutover remains a synthetic design only; not a live transfer. R6/R7: interrupted suffix recovery and compatible rollback passed. The first large-history runner was interrupted before producing evidence. Both clean reruns verified 20,001 unique answers including original wrong Maths mark, 9,100 XP, 67 MP, assessment 90, draft and 19,001 archived rows, stale-writer protection and rejection of tampering. No wallet re-grant on code rollback.
* R8/R9: each engine exercised the eight ordinary Daily tasks (105 answers), both 30-question vocabularies and Maths (10), 175 total. Nine dated Recovery task types completed locally (155 slots). Standard B proved 10/10 recovered with today's progress zero; Languages Standard verified a partially answered mixed assignment with the three remaining French slots recovered. These are separate fixtures, not a claim of 175 unanswered Recovery slots in one profile. Local 11-route coverage and CI are different from the HTTPS smoke check, which verified 11 cards, prior-day Maths and Latin submission/next/reopen on both engines. Browser automation used synthetic profiles, service workers disabled. No standalone installation or physical-device result.
* R10: see recorded timings. These are targeted release checks, not universal proof against storage failure or device-specific stalls. The original offline reopening limitation remains. Do not clear or replace the current PWA. No deployment, live migration or academic changes authorised.
