# Scholar’s Garden P1 academic and performance audit

Audit base `d4cd40cf907a4a93945c175657c9d98ae90049eb` (a145). Local branch `qa/p1-academic-performance-audit`.

| Deliverable | Readable report | Review data and evidence |
|---|---|---|
| Question-bank audit | [Seven-subject and 11-task audit](01-question-banks.md) | [Topic CSV](bank-topics.csv) · [Full bank and eligibility ledger](bank-inventory.json) |
| 150-question Higher Maths review | [Difficulty assessment](02-maths-difficulty.md) | [All stems, options, keys and solutions in CSV](maths-rotation-150.csv) · [Rotation JSON](maths-rotation-150.json) |
| 50 Grade 9 candidates | [Questions, answers and worked solutions](challenge-bank-50.md) | [Parent-review JSON with verification](challenge-bank-50.json) · [Verification script](verify-challenge.mjs) |
| French and Latin selection | [Vocabulary audit and recommendation](04-vocabulary.md) | [Simulation CSV](vocabulary-simulation.csv) · [Percentiles and full metrics](vocabulary-simulation.json) |
| Performance | [Non-storage browser and static audit](05-performance.md) | [Browser trace](performance-trace.json) |
| Improvement plan | [Prioritised changes and benefit estimates](06-improvement-plan.md) | [Profiling harness](profile-browser.mjs) |

## Parent-review handoff

`challenge-bank-50.json` contains 50 stable `SG-P1-G9-*` IDs, ten per requested topic, with UI-ready UTF-8 text, A–F choices, an explicit correct option ID, concept families, Grade 9 justifications, worked solutions and independent option verification. Every item carries `approvalStatus: pending-parent-review` and `dailyEligible: false`. Its IDs have no runtime pins. The approved 150 are included as a read-only exact-ID export and retain their original provenance, category, answer keys and worked solution steps.

The new challenge JSON uses a review schema that can be consumed directly by a preview. For later integration, map the topic and approved concept-family IDs, preserve all six option IDs with the verified key, render maths text and solutions in the target player, and attach the authorised taught-scope and editorial decisions. The runtime validators require explicit approval fields and pedagogical distractor rationales for their selected import path. These remain review decisions. All 50 are proposals for Grade 9 demand. Ofqual assigns grades to exam outcomes across papers. The challenge verification checks mathematical non-equivalence of the options and the specified domains. It does not measure pupil difficulty.

## Reproduction

Run from the repository root with Node 24 or compatible Node:

```text
node qa-reports/p1-academic-performance/export-maths.mjs
node qa-reports/p1-academic-performance/verify-challenge.mjs
node qa-reports/p1-academic-performance/inventory.mjs
node qa-reports/p1-academic-performance/simulate-vocabulary.mjs
node qa-reports/p1-academic-performance/profile-browser.mjs
```

The browser harness needs Playwright with Chromium installed. It accepts `SG_PLAYWRIGHT_MODULE` and `SG_BROWSER_EXECUTABLE` for a local installation. It serves the local checkout on loopback, blocks third-party network and opens isolated synthetic contexts. Existing Academic QA evidence is linked from the relevant report. No deployment, merge, or student-data operation was needed.
