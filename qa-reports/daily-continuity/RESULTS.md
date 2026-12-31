# Daily continuity — verification ledger, 2026-12-31

**Isolated QA only. Not a production release.** Both physical iPad Safari and installed Home Screen acceptance are **PENDING**. No real learner data or credentials are included.

- Candidate [8b246c7b2e59c8d66a5434c7dea6ff67663839b6](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/commit/8b246c7b2e59c8d66a5434c7dea6ff67663839b6), tree 75747359a443309e7064ab8e326ec9b9f4754df8. All 2,947 tree entries matched the local manifest. [Handover, scope, prior regressions and reproduction instructions](README.md).
- Production baseline a147 (bde3a9dd228bfb337cf0d679ef02e67dbb7b5e7d) unchanged. Do not deploy from this working branch with unchanged runtime tags. Do not downgrade during an incomplete restore. First let a147 resolve its undo transaction and verify primary, linked values and first answers. a145 is the verified settled-state rollback, not the undo handler.
- Baseline H1 timeout: promise pending after a throwing or silent abort. QA: reject once even without terminal events; late completion ignored, no incompatible writes. Both engines rendered the status and retry. Timeout tests use controlled events / accelerated clocks, not real device suspension.
- Baseline checked sitting: lost completion could leave two committed position writes while reporting failure on both submit and advance. QA: targeted readback verifies the exact first receipt and position, preserves the wrong answer, and resumes at cursor 1. Competing stale answer rejected. Maths Recovery now restores the last verified card rather than silently reporting 0/10 when Continue cannot reread the mark. The full five-remaining-item regression confirmed the exact next question after reopening and 9/10 without extras.
- Restoration: 18 persisted cut images, 36 before/after faults plus retries per engine, stale writer, standalone and persistent process restart. Local QA → baseline → a145 format check preserved 3,060 ordered rows after a new dated answer. No physical Safari evidence.
- Authentication, account balances and award rules were not modified. The pre-existing baseline test extractor missing receipt-lock bindings and the cancelled feedback-browser job are separate from the candidate suite below; no claim that those legacy jobs passed.

## Storage benchmark (ms)

Synthetic H1, 1,000 active rows, median of seven measured appended writes after two warmups. Includes codec and in-memory storage adapter; excludes UI rendering and the caller's initial serialization. Exact logical JSON compared after every write and fresh hydration. The first two columns of timings are a matched local pair; the GitHub runner is a separate observation.

| Starting rows | Local a147 | Local QA | GitHub QA |
|---:|---:|---:|---:|
| 3,000 | 18.42 | 14.04 | 12.75 |
| 5,000 | 23.89 | 17.34 | 12.72 |
| 10,000 | 43.95 | 23.08 | 14.36 |
| 15,000 | 61.30 | 18.30 | 15.41 |
| 20,000 | 67.59 | 17.15 | 16.97 |

**Stage 3 is incomplete.** For a synthetic original-date Recovery query spanning 20k unrelated rows, ten repeated lookups on the same snapshot revisited zero unrelated row day fields. Replacing the array rebuilt the index and re-read all 20k unrelated rows. The contiguous fast path also still compares bytes; transfer, export, reordering and reconciliation are not constant-cost. The historical a145 56→232 ms series used a different probe and is not claimed as a matched control.

Next engineering gate: measure both cold-index and reused-index paths per real interaction. If incremental indexing is needed, prove invalidation on append, replacement, grade change, restore, inter-tab update, date rollover and reordered history before removing any full reconciliation. Keep export complete. Run with a distinct candidate runtime before any release decision and preserve independent physical acceptance.

## GitHub evidence

All 8 required workflows and 6 additional workflows succeeded on the candidate commit above (20/20 jobs). Daily Critical unit job: 1,315 passed, 0 skipped. Both real browser engines on CI passed the checked-retry and continuation regressions. Reproduction metadata below is retained even if hosted job logs expire.

| Gate | Run | Job outcomes |
|---|---|---|
| Required | [Daily critical regression · 52942851898](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52942851898) | regression (unit): success (163913109391); regression (browser): success (163913109897); continuation: success (163913110008) |
| Required | [Daily progress regression · 52942851968](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52942851968) | daily-progress: success (163913109644) |
| Required | [Daily quiz-to-Home receipt regression · 52942851991](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52942851991) | receipt-regression: success (163913110024) |
| Required | [Daily tasks and progress reliability · 52942852059](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52942852059) | daily-progress-regression: success (163913110079) |
| Required | [Higher Maths Daily credit · 52942852085](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52942852085) | scored-student-flow: success (163913110126) |
| Required | [Recovery and Daily Record regression checks · 52942851892](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52942851892) | french-recovery-player (chromium): success (163913109558); recovery-regression: success (163913110006); french-recovery-player (webkit): success (163913110175) |
| Required | [Recovery dates and compact backup QA · 52942852063](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52942852063) | logic: success (163913109853); browser: success (163913110220) |
| Required | [iPad Finish button and Daily receipt timeout QA · 52942852037](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52942852037) | finish-qa: success (163913110319) |
| Additional | [P0 Saving Fault Injection · 52942852172](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52942852172) | saving-p0: success (163913110414) |
| Additional | [Fixed-slot Daily touch retarget regression · 52942852021](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52942852021) | webkit: success (163913109800) |
| Additional | [Review fixed slot player integration · 52942851885](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52942851885) | browser: success (163913109407); integration: success (163913110007) |
| Additional | [iPad storage quota recovery · 52942851834](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52942851834) | ipad-storage: success (163913109174) |
| Additional | [Staged Scholar restore interruption and restart · 52942851899](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52942851899) | atomic: success (163913109624) |
| Additional | [Recovery touch retarget regression · 52942851902](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52942851902) | webkit: success (163913109832) |
