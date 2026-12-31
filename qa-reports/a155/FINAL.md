# Scholar’s Garden | a155 engineering decision
**Conditional technical GO for parent decision, not for unattended publication.** Online use with local storage available. No reproducible ordinary-use blocker identified. Offline cold startup and consistently short latency at 100k are not guaranteed.

**Isolated branch only. No deployment, main change, student access or academic activation.**

- Candidate [7003d69e90a5cc3097fe7ab2fbaf3136b7c99a32](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/commit/7003d69e90a5cc3097fe7ab2fbaf3136b7c99a32) · `qa/a155-whole-system-20261231` · `a155202612310001`. Git tree verified locally and through GitHub: 39c9f32fc97972a96f4a12215957af6a3aa80db6.
- Baseline `077e8df50da9efb0bb54451d585385d0a1568bfb` on main, live a153202612310001, report-only descendant of e9322030958c8e605406fbdb751bc6f8504a6bb5. Existing a153 candidate branch retained. Code-only rollback to a153, **never restore older student data**. Do not switch runtime partway through an uncommitted restore. A rollback of workflows as well as application code would also restore the old bot; retain read-only automation controls.
- [Manifest](core-manifest.json) 1,838 staged files; SHA-256 of manifest 0246c5383b7d4f8235c1ee6c1cc61b5ef579449424fccc10a0c3467a433b9ae6. Core workflow verified 274 requested resources byte-for-byte in **each** engine on staged Home/Daily/Recovery. Not a live a155 check.
- **Desktop Recovery and physical iPad Safari/Home Screen: WAIVED BY PARENT — NOT TESTED.** All results below are tests on synthetic data, not student outcomes. WebKit is not an iPad.

## Confirmed changes
1. **Visible practice navigation jump.** Hydration placed the new practice shell after the previous body-level rail. Waiting for a scheduled animation frame left the rail above the form. Chromium portrait/landscape reproduced top 14px versus form bottom 469.6/570.1px, consistent with earlier WebKit evidence. `assets/practice-studio-20261023.js` now restores source order in the mutation checkpoint before paint, independent of question availability. The first sampled layout after this checkpoint showed top 1194/782px in Chromium and WebKit; old scheduled fallback retained. No delay, overlay or extra submit handler.
2. **Historical evidence scans.** In `assets/year8-daily-v2-20261018.js`, every dated card passed the entire historical log to datedAssignmentEvidence despite the same build already needing a day projection. Hoisted the existing filter and shared its rows for this one build. Original independent eligibility and three-ID tests still run. No persistent index, cross-tab cache, mutation, truncation or score shortcut. 22 in-flight tests passed; added all-card route/date/target transition assertions in `tests/core-transition.mjs`. CDP 2ms sampling at 100k: datedAssignmentEvidence 92 self samples on a153, 114 on first cut, 0 observed on final; not proof of zero cost. Save verification, GC, display parsing and automatic export still consume time. Reducing those checks without proven equivalent protection was deferred.
3. **Three QA errors.** `tests/study-experience-qa.mjs` had omitted schoolOverlayIndex, releasedExamPapers and loader bindings. Now evaluates complete relevant production sections with injected transport and date. Retains original 30 September three-paper concurrency check and tests all four real banks with/without index, duplicate registration, shared in-flight reads, notes, source ID and answer-field parity. No production grading changes.
4. **Report bot wrote main even after failure.** `.github/workflows/gloria-practice-qa-20261024.yml` now read-only, checkout credentials disabled, artifact keyed by SHA/run/attempt, targets local checkout off main and live site on main. `tests/gloria-live-ipad-20261024.mjs` supports explicit origin. `sync-route-shells.yml` rejects drift rather than auto-committing. Prevents these workflows writing main **once approved and released**; not repository-wide branch protection. Main still has the old workflow. Version references advanced together.

## Student operations
[Route inventory](ROUTES.md) · [direct observations](OBSERVATIONS.md) · [history trials](history.json) · [timings](timings.json)
- Home → 11 enabled launch paths (175 total); standard, mastery, weak/due Review and Light covered by pinned, review, touch and regression paths. Not 175 individual answer submissions. Earlier issued vocabulary kept legacy order/IDs; new French and Latin plans used exposure-v1. Both engines: mixed Latin 5 + French 5 from Home, also 7 original + 3 recovered, interruption and original-date-only credit. No extra five questions.
- Both engines: French and Latin 20+10 dated vocabulary Recovery, Maths 9/10, reopened worked solutions, date isolation. 72-hour rules unchanged; date/compact job 84+8 logic assertions. Core checks exercise peer/stale pages, interrupted or mixed runtime rejection and deliberate retry. Retained historical and eligibility coverage; no manual syllabus re-review. No changes to 150 Maths rotation, 46/74 Physics split, or activation of 50 Maths + 34 Biology + 34 Physics proposals.
- Physics notes 15, all 11 original figure dimensions, workbook grading, drawing and reload, 33-item Mock navigation, submission and saved reviewed mark. Independent Exam Practice self-review and saved text reopened then advanced. 13 general papers × first five displays per engine including English, answers, next index and drafts. Representative results feedback in two sizes. Whole-site route checks supplement these mechanisms, not an assertion that every question, game, external PDF or account service was tested. No dedicated Computing task in the release.
- Both engines: 20,001 exact attempts including wrong first answer, 19,001 archived, 9,100 XP, 67 MP, assessment 90, Maths draft. Export 3,575,726 bytes; full/compact agreement, import, stale-write rejection, reread and a153 codec. Restore call 914/1,233ms in local Chromium/WebKit. This large synthetic transfer used the first cut; final release transition also verified on both engines. a153 → a155 → a153 retained the single original mark. No compensation or real restore. 100k interaction tests are **not** 100k full restore qualification. Existing quota rejection risk on large repeated imports remains; no storage reset.
- Offline: blocked uncached fetch and continued loaded Maths, then Home with 10 records after reload. Fresh no-cache reload failed offline. In a separate synthetic 600s warm-cache scenario using standalone flag, cached Home reopened in both, French in Chromium only; WebKit returned navigation error, both returned online. Do not depend on cold offline launch. No registered app worker added. Standalone flag, focus, reduced viewport and back/forward are simulations, not OS suspension, a physical keyboard or an installed PWA. Submit hit-test 210×52px in both engines. Manual device limitations remain.

## Final GitHub checks
15/15 triggered push workflows, 23/23 jobs, eight mandatory green on **7003d69**. Daily critical unit suite 1,323 passes, 0 failed/cancelled/skipped. Whole-site browser matrix 142 page cases, 0 failures. Additional local Notes navigation used an explicitly mocked external catalog/PDF, not live cloud verification.

|Gate|GitHub run|Jobs|
|---|---|---:|
|Required|[iPad Finish button and Daily receipt timeout QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52995392027)|1 PASS|
|Required|[Daily quiz-to-Home receipt regression](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52995392162)|1 PASS|
|Required|[Daily progress regression](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52995392204)|1 PASS|
|Required|[Daily tasks and progress reliability](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52995392315)|1 PASS|
|Required|[Recovery and Daily Record regression checks](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52995392095)|3 PASS|
|Required|[Higher Maths Daily credit](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52995392196)|1 PASS|
|Required|[Recovery dates and compact backup QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52995391984)|2 PASS|
|Required|[Daily critical regression](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52995392117)|3 PASS|
|Additional|[answer-key audit](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52995392082)|1 PASS|
|Additional|[Latin and French Daily Vocabulary 27 + 3 QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52995392096)|1 PASS|
|Additional|[Fixed-slot Daily touch retarget regression](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52995392327)|1 PASS|
|Additional|[Review fixed slot player integration](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52995392227)|2 PASS|
|Additional|[Core release integrity and interactions](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52995392010)|2 PASS|
|Additional|[Recovery touch retarget regression](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52995392046)|1 PASS|
|Additional|[Whole site QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52995392043)|2 PASS|

**Evidence retained separately, not counted as final runs:** first cut 5cf3ac9 had 25/26 workflows successful. The [failed Recovery browser](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52994880162) timed out at networkidle on the *second* Latin reopen after completion, tests/recovery-all-tasks-browser.mjs:268. No failed mark assertion. The unmodified scenario subsequently completed in both engines on [final SHA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52995391984), including original-date-only checks. Intermittent navigation timeout, exact underlying cause not proven; do not classify as lost credit. No extra wait or skipped assertions. Other retained first-cut evidence: [Synchronize production route shells](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52994880502), [Cloud Backup Client QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52994880538), [Notes quality](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52994880480), [Gloria automatic progress backup QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52994880461), [Staged Scholar restore interruption and restart](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52994880404), [Complete Scholar Progress Backup QA](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52994880182), [P0 Saving Fault Injection](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52994880185), [Academic QA - food tests and numeric marking](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52994880198), [Scholar export preserves Pet wallet without writes](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52994880083), [iPad storage quota recovery](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52994880090), [Gloria Practice iPad QA (24 October)](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/52994880208). The two subsequent files were the one-build evidence narrowing and transition test; retained workflows were not retriggered by their filters.

## Performance: a153 → a155 (milliseconds)
Loopback, synthetic, fixed UK dates. Times include browser automation. Network, storage, rendering and script work overlap; they must not be summed. Small series, not production percentiles.

### Navigation, Chromium
Two serial repeats per build (candidate, base, base, candidate). Pair of timings per version. Home waits for 11 tasks, subject pages for app readiness and content, assessment for the selector. Repeat Home means same context, not necessarily an HTTP cache hit.

|Route|a153|a155|
|---|---|---|
|Cold Home|816/833|1138/1048|
|Repeat Home|331/487|340/352|
|Latin learn|341/394|360/354|
|Assessment|189/94|120/98|
|French progress|308/325|284/319|
|Home return|334/349|358/431|

### Five synthetic H1 sizes
Chromium Daily Physics / Biology Recovery. Navigation to enabled question; median of three taps to visible Continue and three Continue-to-usable timings, median and max of paired sums. No credit inferred from speed. Three original attempts and full N+3 record count checked in each. Initial series included competing local jobs. One first-cut baseline navigation spanned the runtime change, correctly failed the version assertion and was discarded; its 100k Recovery baseline alone was remeasured from the frozen checkout.

|Rows |Path|Open|Feedback|Continue|Cycle|Max cycle|
|---:|:---|---:|---:|---:|---:|---:|
|3000|daily|945→724|170→260|105→140|291→400|545→429|
|3000|recovery|692→908|211→269|135→116|345→386|729→446|
|10000|daily|1190→784|216→206|132→128|388→326|728→577|
|10000|recovery|1080→778|206→180|103→93|312→323|531→664|
|20000|daily|1062→755|171→174|151→117|310→305|760→563|
|20000|recovery|912→898|352→195|126→127|477→366|696→946|
|50000|daily|1191→1308|225→453|188→120|445→573|1134→1110|
|50000|recovery|1461→1793|496→482|107→117|603→599|1275→1391|
|100000|daily|2227→4037|1054→624|261→153|1316→952|2638→2445|
|100000|recovery|2748→4916|337→673|362→143|739→815|928→942|

Serial repeat on an otherwise idle test runner (open; median cycle; max cycle):
- 50000 daily: 1155; 312; 1113 → 1217; 521; 1437
- 50000 recovery: 1144; 546; 1135 → 1052; 479; 1343
- 100000 daily: 1855; 759; 2315 → 2213; 744; 1100
- 100000 recovery: 2403; 911; 2057 → 2311; 681; 2151

### 20k mixed history, full operating sequence
Two trials per engine and build, in reversed build order. Series 1 included concurrent local jobs. Open = first usable control. Response = visible feedback / next question after Continue. Exact deterministic reopen after each response, including offline continuation in Maths. Reported separately, no pooled speedup.

|Path|Chromium a153|Chromium a155|WebKit a153|WebKit a155|
|---|---|---|---|---|
|home:cold|3802, 2150|4332, 3594|5261, 4549|7565, 3992|
|biology:first|737, 517|801, 727|858, 929|2151, 667|
|biology:warm|1164, 758|1295, 952|1909, 2104|4152, 2417|
|physics:first|1063, 512|803, 588|648, 829|1602, 845|
|physics:warm|1072, 647|932, 558|666, 749|930, 719|
|french:first|1291, 606|1065, 842|1417, 912|1670, 862|
|french:response|527/1676, 544/132|535/257, 482/160|842/621, 1174/80|1834/509, 923/125|
|french:warm|1013, 593|1127, 960|1396, 1344|2071, 1022|
|latin:first|759, 742|1176, 971|1464, 874|2730, 1436|
|latin:response|690/399, 379/114|639/273, 472/93|673/324, 641/104|781/233, 488/79|
|latin:warm|981, 562|1106, 675|907, 1784|1870, 854|
|maths:first|506, 156|1880, 254|401, 316|403, 308|
|maths:response|79/57, 62/49|361/54, 64/65|81/57, 79/48|109/75, 96/60|
|maths:warm|209, 134|558, 141|186, 302|255, 167|
|maths:offline-response|82/125, 65/46|96/96, 56/59|59/46, 78/47|98/56, 72/54|

### Interpretation and follow-up probes
- Cold start variation warranted five more interleaved Chromium starts per version. Median 848 → 860ms, ranges 830–1,073 and 796–1,538; no reliable broad speedup. The 20k focused Chromium crossover was 2,602/2,739 vs 2,889/1,971ms. Retained JS heap 3s after readiness and forced GC: a153 46.7/41.0 MB, a155 39.6/46.1 MB. Uncollected snapshots vary widely; not a sustained growth finding or a long-session leak guarantee.
- 50k repeat in reverse order: median cycle Daily 394 → 387ms, Recovery 404 → 389ms. Initial higher Daily median did not repeat. At 100k the first cycles can still exceed 2s. Large archives, export snapshots and full verified-state writes are the main remaining risks. Do not trade integrity for speed. 
- Example final Chromium cold Home (first serial probe) 223 resources / 19,240,665 transferred bytes, 9ms first byte, DOMContentLoaded 412ms, 1,064 local reads/8 writes (4/1ms native calls), 34 IDB transactions up to 84ms, residual image decode wait 51ms, 56/84/128ms main-thread long tasks. Separate 600s HTTP cache trial cold → warm 1,833 → 581ms Chromium, 5,504 → 936ms WebKit. These are local timings, not production CDN conditions. 20k benchmark reports server bytes; navigation probe reports browser transfer sizes.
- Controlled 20k WebKit observer trace: 0 rail moves on Home, 0–1 per practice navigation, no repeating motion. Warm Biology 1,927 → 1,166ms, first Latin 1,503 → 845ms, cold Home 4,423 → 4,400ms. French first open 880 → 1,380ms and feedback 904 → 1,152ms; earlier trials show mixed direction. No claim of universal smoothness. Recheck on reproducible stalls, not a reason to change credit logic.
- Native monotonic Chromium probe (20k): French/Latin answer+position transaction completion 152/230ms, marked store 295/359ms, visible feedback 288/369ms, Continue available 296/373ms, next 109/101ms. Measured from adjacent page/driver start points; IDB completion is not an independent exact timestamp of application readback. The first answer store, later marked mirror and UI are separate. Fixed-clock trial page deltas excluded; driver timing used. 
- Ten correct Higher Maths taps, first offline, completed with all ten records after reload. Chromium last Next → result 65 → 60ms; return to completed Home 647 → 678ms. Single samples with different prior navigation histories. No unsupported claim of universal Finish timing or physical-device latency.

## Disposition
Checklist A–J completed for the above representative scope. Code-only a153 recovery available; no authorised deployment or real-device intervention. Remaining limitations: no reliable cold offline start or WebKit offline deep-link guarantee; occasional long-tail latency and one earlier navigation timeout; quota-dependent very large imports; no manual device validation. No new academic content. **Stop here for explicit parental release approval.**