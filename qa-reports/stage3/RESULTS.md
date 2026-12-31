# Stage 3 · Daily and Recovery evidence indexing

2026-12-31 • QA only • No deployment • Physical iPad Safari: **PENDING** • Installed Home Screen: **PENDING**

**Engineering result:** the full index rebuild after a verified single chronological insertion is removed on the measured fixed-slot paths. This is not a universal responsiveness guarantee. The end-to-end result is mixed. **Do not promote automatically.** The next decision should use physical-device evidence and explicit parental approval.

- Integrated candidate: [ffba1349292a4b38679b17e438260a734825c1e7](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/commit/ffba1349292a4b38679b17e438260a734825c1e7), runtime **a149202612310001**, tree 0f759bdba0f67ce43818aa7f76854348942358ab. The fetched tree matched the local manifest exactly. [Scope and reproduction](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/blob/ffba1349292a4b38679b17e438260a734825c1e7/qa-reports/stage3/README.md).
- Integrated parent: [8b246c7](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/commit/8b246c7b2e59c8d66a5434c7dea6ff67663839b6). [Earlier handover and gates](../daily-continuity/RESULTS.md). No Work changes were merged.
- Production: bde3a9dd228bfb337cf0d679ef02e67dbb7b5e7d, a147202612310002. Settled-state a145 rollback retained at d4cd40cf907a4a93945c175657c9d98ae90049eb. Never downgrade through a pending restore. Finish recovery on the version that wrote the transaction and check complete primary, linked balances and first marks.

## Changes and correctness limits

The former WeakMap reused a single array but treated each newly appended copy as cold. Three Daily submissions created six fresh indexes (provisional and committed); three Recovery submissions created three. For each validated single append the implementation constructs its own child and copies affected date/task buckets, retaining the original Recovery date. The existing slot scorer, original attempt IDs, deduplication, correction ordering and reward logic remain authoritative. It does not trust a new array merely because its endpoints or length match an older one.

An update is not always an append. Replacement, projection of adult marks, out-of-order timestamps, reordered history, restored data and peer snapshots deliberately take the rebuild path. A stale H1 reader was reproduced during a peer's change of archive manifest. The first attempt stopped with “Permanent answer history is not ready” rather than returning an empty record. A read-only refresh now checks the manifest, both physical snapshots and restore generation; stale writes remain blocked.

Automatic backup now emits verified compact JSON directly and reuses its parsed object when comparing signatures. It does not change backup scheduling or bypass full answer, wallet or snapshot checks. The ordinary pretty export and compact automatic copy were compared as parsed full documents. No academic content, quotas, scoring rules, student storage or compensation changed.

## What the isolated benchmark means

[Cost probe](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/blob/ffba1349292a4b38679b17e438260a734825c1e7/tests/stage3-index-cost.mjs). Existing 3k–20k continuity fixture; 11 measured runs after two warmups. Comparative operation: one dated append in chronological order, including sorting if required, then a scoped lookup. The numbers below are **not** tap latency. The one-time cold path can cost more than before because it also checks ordering.

| Prior rows | Cold build ms | Sorted append + lookup ms | Warm lookup µs |
|---:|---:|---:|---:|
| 3000 | 0.1556→0.2186 | 0.1807→0.0172 | 0.0338→0.0699 |
| 5000 | 0.2801→0.2851 | 0.3881→0.0066 | 0.0368→0.0398 |
| 10000 | 0.4970→0.7102 | 0.7391→0.0362 | 0.0393→0.0367 |
| 15000 | 0.7157→0.9601 | 1.1548→0.0419 | 0.0334→0.0361 |
| 20000 | 1.1328→1.0936 | 1.8758→0.0723 | 0.0382→0.0336 |

The counter test independently checks that after a warm parent, a single append plus ten reads does not revisit the unrelated historic day fields. A distinct snapshot revisits them by design. The parent array still has to be copied, and byte comparisons, primary encoding, full export, ID checks and broader reconciliation are not constant-cost. The cache contract is immutable snapshots; future code must not mutate routing fields or reorder an already published array in place.

## Full interaction benchmark

[Harness](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/blob/ffba1349292a4b38679b17e438260a734825c1e7/tests/stage3-interactions.mjs) · [Synthetic paired samples](pair-results.json) · [20k WebKit confirmation](confirmation.json).

Separate, fresh, loopback-only Playwright contexts using the actual app and real IndexedDB. Service workers blocked. 1194×834 touch layout, London 8 December 2026; 7 December for the dated replacement Recovery. Physics Standard B Daily and Biology Standard B Recovery are two representative routes; not a benchmark of all 11 or a physical device. The two snapshots used the same fixture sizes with a 1,000-row working tail, matching question order, IDs, balances, progress and archive counts. No actual student answer, draft or archive was used. Three consecutive answers per route/volume/build/engine; alternating build order by volume. One incomplete runner ended without the last 20k WebKit Recovery result; that missing route alone was collected in a fresh matching fixture. All 20 paired cells were checked. Startup is separate in the raw samples.

**Reading the table:** parent → candidate. Feedback and Next start at browser pointerdown, ending after the corresponding visible feedback or enabled next input plus two animation frames and measurement handoff. Active is the median of the sums, not the sum of the two medians. Human typing and study time excluded. Driver is the wider end-to-end sum including Playwright input dispatch, waiting for actionability and transport; it is intentionally reported too. Cold is a cloned snapshot's first query on the current page, warm is 100,000 subsequent queries expressed in µs each, outside the timed action. A cold 0 is below timer resolution. Hits and rebuilds are aggregate counts across the three answers from a test-only WeakMap observer. Cold probe operations excluded. These timings contain scheduling noise and are descriptive, not statistical proof.

| Engine / rows / route | Feedback ms | Next ms | Active ms | Driver ms | Cold ms | Warm µs | Hits | Full rebuilds |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| chromium 3000 daily | 56→75 | 54→43 | 99→123 | 245→257 | 0→1 | 0.05→0.1 | 96→108 | 6→0 |
| chromium 3000 recovery | 77→53 | 42→50 | 118→103 | 253→326 | 0→1 | 0.03→0.09 | 179→221 | 3→0 |
| chromium 5000 daily | 80→72 | 52→40 | 126→109 | 267→278 | 1→1 | 0.05→0.09 | 99→108 | 6→0 |
| chromium 5000 recovery | 64→81 | 45→40 | 107→137 | 254→313 | 0→0 | 0.04→0.09 | 197→221 | 3→0 |
| chromium 10000 daily | 93→92 | 53→40 | 146→132 | 282→317 | 1→2 | 0.05→0.07 | 99→108 | 6→0 |
| chromium 10000 recovery | 72→83 | 34→33 | 129→118 | 302→282 | 1→1 | 0.03→0.06 | 197→221 | 3→0 |
| chromium 15000 daily | 106→70 | 41→50 | 139→122 | 331→325 | 1→2 | 0.03→0.09 | 81→108 | 6→0 |
| chromium 15000 recovery | 45→94 | 30→36 | 75→127 | 297→328 | 1→2 | 0.03→0.06 | 197→203 | 3→0 |
| chromium 20000 daily | 69→92 | 45→54 | 114→130 | 296→336 | 2→3 | 0.07→0.08 | 99→111 | 6→0 |
| chromium 20000 recovery | 97→57 | 29→39 | 126→103 | 308→294 | 1→2 | 0.03→0.06 | 197→221 | 3→0 |
| webkit 3000 daily | 121→87 | 51→64 | 208→389 | 491→596 | 0→0 | 0.04→0.05 | 99→93 | 6→0 |
| webkit 3000 recovery | 117→114 | 45→39 | 162→183 | 579→661 | 0→0 | 0.03→0.04 | 171→195 | 3→0 |
| webkit 5000 daily | 55→95 | 47→50 | 102→142 | 436→583 | 1→0 | 0.03→0.04 | 60→90 | 6→0 |
| webkit 5000 recovery | 143→153 | 45→50 | 188→203 | 508→379 | 0→2 | 0.03→0.04 | 189→195 | 3→0 |
| webkit 10000 daily | 112→145 | 51→46 | 178→189 | 472→642 | 0→1 | 0.04→0.05 | 99→93 | 6→0 |
| webkit 10000 recovery | 181→70 | 42→51 | 223→114 | 633→732 | 1→2 | 0.07→0.05 | 189→177 | 3→0 |
| webkit 15000 daily | 132→107 | 58→51 | 179→156 | 654→351 | 1→3 | 0.06→0.04 | 99→93 | 6→0 |
| webkit 15000 recovery | 105→66 | 45→45 | 143→113 | 363→527 | 1→2 | 0.04→0.05 | 171→159 | 3→0 |
| webkit 20000 daily | 110→120 | 50→55 | 160→237 | 273→618 | 2→1 | 0.04→0.04 | 81→108 | 6→0 |
| webkit 20000 recovery | 144→111 | 48→34 | 187→154 | 527→795 | 2→2 | 0.04→0.04 | 189→213 | 3→0 |

### Interpretation and risks

Across all five sizes, 15 active pairs per route/engine, Chromium Daily 128→123 ms and Recovery 118→116 ms; WebKit Daily 178→168 ms and Recovery 187→158 ms. The broader driver medians went the other way: 293→317, 297→313, 472→618 and 527→661 ms respectively. At 20k the initial WebKit Daily active median worsened from 160 to 237 ms, while Recovery improved from 187 to 154 ms. Do not use the microbenchmark reduction as an app speedup.

The 20k WebKit tie-break used two additional runs per build, in candidate–parent–parent–candidate order, six pairs per route per build. Daily active 170.5→186.5 ms, driver 405.5→441.5 ms; Recovery active 157.5→140.5 ms, driver 448.5→769.5 ms. This still does not establish an across-the-board gain. The same question order, attempt IDs and final states were asserted against the paired parent run. The earlier exploratory measurements used different timer granularity and scheduling, so [pilot samples](pilot.json) are retained separately and not pooled. At 20k, sorting a single append and selecting its scoped bucket dropped from 1.8758 to 0.0723 ms in the Node fixture. The measured saving is much smaller than the spread in the complete interaction times.

Investigation profiles also found full export, serialization, backup, layout and rendering on the critical time span. They should not be removed or postponed at the expense of durability. Cold-start archive availability, native keyboard, PWA update caching, lifecycle suspension, large repeated imports and actual device load remain separate risks. No guarantee is made for a device where storage cannot be read. Do not clear an existing profile or retry with a replacement answer.

## Data integrity

- Both engines demonstrated a 20,001-row full export → fresh restore → reload comparison in exact order, including a wrong first Maths answer and original ID, XP 9,100, MP 67, synthetic assessment 90 and Maths draft. Duplicate conflicting restore was rejected; the older tab could not overwrite restored state. 19,001 archived rows were rehydrated. Separate local readback with the verified production a147 codec agreed on the same data, XP and MP. These figures describe fixtures, not a live learner.
- Unit cases include same-length middle replacement, reorder, changed grade without re-answer, duplicate attempt ID, conflicting original response, year rollover, original-date attribution and corrupt/unavailable append input. Existing targeted suites exercise correction rounds, concurrent retry and limits. Reusing prior published findings does not convert unresolved prior device checks into passes.

## GitHub verification

All eight mandatory workflows successful. Full candidate push: 23/23 workflows; 30 successful jobs. Daily Critical units: 1,320 passes, zero skipped. Host-triggered workflows are listed, not manually rerun as academic audits. This is evidence for the QA commit only, not production deployment or iPad acceptance.

|Gate|Actions run|Verified jobs|
|---|---|---|
|Required|[Daily critical regression · 52955694833](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955694833)|continuation 163956006584: success; regression (unit) 163956006810: success; regression (browser) 163956006883: success|
|Required|[Daily progress regression · 52955695056](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955695056)|daily-progress 163956006813: success|
|Required|[Daily quiz-to-Home receipt regression · 52955695054](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955695054)|receipt-regression 163956006914: success|
|Required|[Daily tasks and progress reliability · 52955694800](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955694800)|daily-progress-regression 163956006317: success|
|Required|[Higher Maths Daily credit · 52955694974](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955694974)|scored-student-flow 163956006526: success|
|Required|[Recovery and Daily Record regression checks · 52955694969](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955694969)|recovery-regression 163956007100: success; french-recovery-player (webkit) 163956007415: success; french-recovery-player (chromium) 163956007465: success|
|Required|[Recovery dates and compact backup QA · 52955695052](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955695052)|logic 163956006930: success; browser 163956007351: success|
|Required|[iPad Finish button and Daily receipt timeout QA · 52955694813](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955694813)|finish-qa 163956006018: success|
|Additional|[Latin and French Daily Vocabulary 27 + 3 QA · 52955694759](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955694759)|test-vocab 163956006067: success|
|Additional|[Academic QA - food tests and numeric marking · 52955694796](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955694796)|regression 163956006134: success|
|Additional|[Complete Scholar Progress Backup QA · 52955695071](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955695071)|complete-export 163956007084: success|
|Additional|[Cloud Backup Client QA · 52955694864](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955694864)|test 163956007313: success|
|Additional|[Synchronize production route shells · 52955694996](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955694996)|sync 163956007329: success|
|Additional|[Backup Download Permission and Daily Completion QA · 52955694832](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955694832)|browser-backup 163956006617: success|
|Additional|[Gloria automatic progress backup QA · 52955694805](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955694805)|qa 163956006488: success|
|Additional|[Progress and 48-hour recovery safety · 52955694906](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955694906)|recovery-safety 163956006817: success|
|Additional|[P0 Saving Fault Injection · 52955695014](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955695014)|saving-p0 163956006778: success|
|Additional|[Fixed-slot Daily touch retarget regression · 52955694779](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955694779)|webkit 163956006373: success|
|Additional|[Staged Scholar restore interruption and restart · 52955694890](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955694890)|atomic 163956006198: success|
|Additional|[Review fixed slot player integration · 52955694896](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955694896)|integration 163956006473: success; browser 163956006989: success|
|Additional|[iPad storage quota recovery · 52955694835](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955694835)|ipad-storage 163956006909: success|
|Additional|[Vocabulary projection and Physics first-answer presentation · 52955694857](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955694857)|acceptance (chromium) 163956006889: success; acceptance (webkit) 163956007290: success|
|Additional|[Recovery touch retarget regression · 52955695058](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52955695058)|webkit 163956006906: success|

