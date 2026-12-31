# Targeted regression results

| Check | Result |
|---|---|
| Existing 150 Higher Maths schedule contract | 150 exact IDs and pinned keys. Passed. |
| Independent challenge review and option verifier | 50 stems and 300 checked options. Passed. |
| Proposed rotation | 200 unique IDs, 20 days, two slots per topic each day, three or four Grade 9 items per day. Passed. |
| Biology and Physics preview | 34 inactive candidate rows per subject and five screened sittings of ten distinct families. Passed. |
| Published syllabus index | Metadata agrees with all 28 Year 9 bundle topics, 20 delta topics, and four released assessment banks. Passed. |
| Single-student vocabulary | 11 existing cases covering quotas, split baseline, wrong retry, identity and dated evidence. Passed. |
| Weighted vocabulary simulation | 2,160 selections per language across reference and weighted policies. Exact replay, assisted-record exclusion and continuation assertions passed. |
| Single-student Daily scope | 13 existing cases exercising plan pins, progress and dated Recovery boundaries on the mixed reader’s shared module. Passed. |
| Mixed read gate and archived HTML | Concurrency capped at four, stable order, one read per topic and rejection on a changed pin. Original 200 legacy card markups and keys preserved after normalising source line endings. Passed. |
| Chromium and WebKit frontend | Five scenarios per engine covering catalogue parity and fallback, three Maths date regimes, manual Maths navigation and the three Thermal Physics entry modes. Passed. |
| Chromium and WebKit operations | Actual answers and continuation at 3,000 and 20,000 synthetic attempts. Exact next word on reopen for both languages. Maths continued in-session offline. One WebKit follow-up emitted a note-resource error and the repeat was clean. |

Run the focused local QA commands from the repository root. The browser scripts accept `SG_PLAYWRIGHT_MODULE` and `SG_BROWSER_EXECUTABLE` for existing local Chromium and WebKit. The before/after tests use a detached a145 checkout at `../p1-phase2-baseline`, or an equivalent path passed to the harness.

```text
node qa-reports/p1-phase2/build-school-index.mjs --check
node qa-reports/p1-phase2/validate-frontend.mjs
node qa-reports/p1-phase2/validate-vocabulary.mjs
node qa-reports/p1-phase2/frontend-browser.mjs chromium ../p1-phase2-baseline
node qa-reports/p1-phase2/frontend-browser.mjs webkit ../p1-phase2-baseline
node qa-reports/p1-phase2/summarise-benchmarks.mjs
```

See the [benchmark report](benchmark-results.md) for the timings, variability and raw logs.
