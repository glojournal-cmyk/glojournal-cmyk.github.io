# a149 WebKit repeat • 31 December 2026
Isolated loopback; no production writes, no release. Safari on physical iPad and installed Home Screen app: **PENDING**. No change to a149 or incorporation of unrelated P1 work.

Reproduction: use [the exact Stage 3 harness](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/blob/ffba1349292a4b38679b17e438260a734825c1e7/tests/stage3-interactions.mjs) with SITE set to each local tree, webkit 20000. [Prior results](RESULTS.md) are not pooled. Six blocks, all permutations of the three conditions, run sequentially with a fresh WebKit process per condition and independent contexts per route. Each run exercises three consecutive answers, including the first response. 18 observations per route per condition; not 18 independent sessions. Synthetic fixed-slot Physics Daily and Biology dated Recovery, London clock, touch enabled, service workers blocked.

* base = 8b246c7b2e59c8d66a5434c7dea6ff67663839b6 (prior QA, not production)
* qa = ffba1349292a4b38679b17e438260a734825c1e7 (a149202612310001)
* off = diagnostic only. Same a149 with a loopback response substitution in formal-history-date-index-20261228.js: replace "const prior=cache.get(history);" with "const prior=undefined;" to invoke its existing cold path. No edits to candidate, scoring, storage or verification.

All times ms. Open and two UI phases reported as separate medians. Feedback = answer tap to Continue visible after frames, not a separate disk-write timer. Continue = Continue tap to different, enabled question after frames. Active = median of per-answer sums, excluding thinking time; p90 nearest rank. Driver total also counts automation actionability waits. Full builds exclude initial load, incremental cache insertion and synthetic probes. Matched deltas compare the same question in the same block. No assumption that difference of medians equals median paired difference. See [raw observations](repeat.json).

blocks 6
## daily
|Build|Open|Feedback|Continue|Active|Active p90|Driver total|Full builds|
|---|---:|---:|---:|---:|---:|---:|---:|
| base | 2750.0 | 173.0 | 57.0 | 250.5 | 620 | 625.0 | 36 |
| qa | 2313.0 | 145.0 | 51.5 | 237.0 | 491 | 529.5 | 0 |
| off | 2690.0 | 139.0 | 57.0 | 225.5 | 547 | 624.0 | 36 |

* qa minus base matched tap delta median -19.0 ms; per-block medians [-9, 207, 39, -124, -81, -138] ms; faster / tied / slower: 11 0 7

* qa minus off matched tap delta median -25.5 ms; per-block medians [46, 67, 75, -52, -68, -80] ms; faster / tied / slower: 11 0 7

## recovery
|Build|Open|Feedback|Continue|Active|Active p90|Driver total|Full builds|
|---|---:|---:|---:|---:|---:|---:|---:|
| base | 3135.5 | 200.5 | 46.0 | 262.5 | 498 | 648.5 | 18 |
| qa | 2697.5 | 190.0 | 48.0 | 240.0 | 534 | 653.0 | 0 |
| off | 3631.0 | 205.5 | 48.0 | 272.5 | 532 | 721.5 | 18 |

* qa minus base matched tap delta median 32.5 ms; per-block medians [206, 42, 23, -34, 100, -119] ms; faster / tied / slower: 7 0 11

* qa minus off matched tap delta median 4.5 ms; per-block medians [198, 13, 0, 23, -159, -109] ms; faster / tied / slower: 8 1 9

## Decision
The earlier +16 ms Daily result did not repeat consistently. Daily active medians reversed (−13.5 ms vs parent), and the same-build control gives three faster and three slower block medians with incremental indexing. Not evidence for a fixed +16 ms tax or proof of zero cost. Recovery improved on pooled medians but was slower in 11/18 matched interactions and p90 rose; no general speed claim. Feedback is the larger phase. If confirmed slow on hardware, separate verified save, backup serialization and render waits before considering further index work. Do not loosen credit or durability gates.

All 108 measured answer/advance pairs completed. Each route ended with three distinct attempted IDs, 20,003 rows and matching tracked balances/progress across builds; direct selection agreed after each answer. None of this implies real device persistence. This is a shared cloud host, not a dedicated performance lab. A separate fixture setup probe overlapped part of block 4 and launcher checks overlapped later blocks. No samples dropped. Avoid tuning to this noise.

Physical protocol: only the isolated TEST a149 hostname, never production. Add the test launcher to Home Screen before starting. Use synthetic data only. In each mode record three answer/Continue pairs for Daily and yesterday's Recovery, check next question enabled, then reopen the same mode and verify first answers and progress. Stop on a verification warning; never clear storage. Record mode and date separately. An access/login screen is not an app result.

## Preview follow-up (not pooled)
Initial preview incomplete: omitted assessment imports including biology-marking-20261003.js; one navigation timeout and a modal interception. Do not use that preview for acceptance. Replacement static preview uses the same app SHA plus a synthetic-only launcher and restrictive same-origin script/connect headers; not a full-site mirror. Verified 11 hosted files byte-for-byte including four assessment JSON files, biology marking, pet CSS, uncredited hold review, primary codec, date index, slot evidence and route. Hosted WebKit loaded a149202612310001 and 20,000 synthetic rows; Daily Standard B advanced and reloaded with 20,001 and one matching dated attempt. Local preview mirror WebKit: after a combined test was interrupted by a concurrent navigation following reload, a separate Recovery run advanced and reloaded with 20,001 rows and one pinned 30 Dec attempt. This was not a hosted Recovery or physical device pass. Replacement plan preparation can be substantially slower than answering a prepared question; not included in tap medians. Verify first entry separately from answer/Continue. No changes to application code or production.
