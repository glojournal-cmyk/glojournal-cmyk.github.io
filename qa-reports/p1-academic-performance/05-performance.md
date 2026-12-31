# Non-storage performance audit

The audit served a145 from a local gzip-enabled server and opened each route in a fresh Chromium context at a 1024 × 768 touch viewport on a synthetic London school date. Service-worker activity and external requests were blocked. I sampled successful responses, request URLs, executed functions, matched CSS, script time and DOM state. Payload sizes are response bodies in KiB. They support relative comparisons in this environment, with two passes showing some non-critical image timing variance. Production cache, network, iPad layout and user-perceived latency remain unmeasured. [Browser trace](performance-trace.json) · [Profiling harness](profile-browser.mjs)

| Route | Successful responses | Total KiB | JS KiB | CSS KiB | Image KiB | Fetch KiB |
|---|---:|---:|---:|---:|---:|---:|
| Home | 230 | 9,874 | 855 | 101 | 8,615 | 294 |
| French Daily vocabulary | 252 | 5,004 | 1,065 | 74 | 3,524 | 335 |
| Latin Daily vocabulary | 252 | 4,823 | 1,068 | 74 | 3,342 | 332 |
| Biology practice | 253 | 5,038 | 1,063 | 75 | 3,524 | 370 |
| Chemistry practice | 248 | 4,780 | 1,063 | 74 | 3,342 | 294 |
| English practice | 246 | 4,827 | 1,036 | 74 | 3,342 | 369 |
| Physics practice | 250 | 4,858 | 1,063 | 74 | 3,342 | 372 |
| Standalone Thermal notes | 7 | 20 | 16 | 1 | 0 | 3 |
| Standalone Thermal Workbook unit 1 | 7 | 42 | 16 | 1 | 0 | 25 |
| Standalone Thermal mock | 7 | 26 | 16 | 1 | 0 | 8 |
| Higher Maths Daily | 19 | 209 | 145 | 0 | 0 | 0 |

## Confirmed findings

1. **Large artwork dominates.** The same 2,513 KiB practice background is fetched on all six shared practice routes. It is declared in `assets/gloria-practice-stability-20261024.css`. Home includes the 924 KiB dusk image, 818 KiB garden view and multiple 700 KiB portraits or outfit layers. Home was 8,331–9,874 KiB across two captures. Some image requests arrived twice in one capture. Count their actual transferred bytes when deciding whether a preload is wasteful.
2. **The common shell performs expensive content setup on every inspected app route.** Each cold app page fetched the full curriculum catalogue, all 12 September Year 9 text chunks, the September delta, and shared Chemistry and French topic files. The three Chemistry files alone total about 66 KiB compressed, even on Home and both language vocabulary routes. Catalogue, Year 9 chunks and delta together account for roughly 173 KiB. The `buildSchoolCatalogue` path in `assets/index-BLVOhKhN.core.js` also calls `attachReleasedExamPapers`. Biology, English and Physics initially fetch one additional subject topic plus the same approximately 68 KiB note-update document. Chrome measured about 0.47–0.62 s of script execution on the shared practice routes in this particular run.
3. **Query variants cause duplicate module and style identities.** On a typical shared practice route, ten base paths loaded with multiple query strings, accounting for about 54 KiB of additional compressed fetch bodies across the measured variant requests. Non-storage examples include `daily-vocab-20261003.js`, `daily-vocab-y9-20261021.js`, `daily-curriculum-20261004.js`, `journey-navigation-20261004.js`, and `pet-art-hd-20261009.js`. Home loads `app.css` and `lux-theme.css` under two addresses. Some version strings encode historical surface dependencies. Preserve assigned routes and release checks when consolidating.
4. **The core bundle is oversized for the first view.** The shared core and wrapper are about 978 kB raw on disk and 266 KiB combined gzip in the trace. The core includes curriculum loaders and legacy language lists, and the wrapper imports broad task and UI features. The browser executed roughly 41% of reported core functions in the initial Home and practice traces. That percentage measures functions observed in these scenarios. It cannot establish dead code.
5. **Several stylesheets loaded before a selector matched.** Home had 12 stylesheets with zero matched bytes in the latest capture, including practice and play sheets. Shared practice initially loaded four with zero matches, such as Star Map CSS and the completion sheet. Some activate after interaction. Prefer route or interaction loading, with visual checks for completion, navigation and accessible focus states.
6. **The vocabulary index works.** French fetched its digest-versioned index once at about 41 KiB compressed and Latin at 38 KiB. No per-topic vocabulary fan-out was observed. The indexed loader keeps digest validation, caches the pack promise per module context and falls back to the complete requested topic set when unavailable. Keep these safeguards and parity tests.
7. **Repeated bank work is mainly eager cross-route setup.** There was no duplicate full URL for the same question-bank JSON within each cold trace. `readSchoolTopic` and its caller reuse resolved and in-flight reads within a page. Every separate fresh app context repeated the global setup, so a warm cross-navigation trace is needed before estimating CDN transfer from these counts. `loadMixedDailyQuestions` requests each distinct pinned topic once per invocation and walks topic batches sequentially. Mixed tasks with several topics may wait longer than a single-bank task.
8. **Higher Maths does unnecessary rendering.** Its entry HTML carries 200 legacy articles (64 KiB gzipped). The revised render path loads a 28 KiB module, builds 200 revised articles and jump options (including worked solutions), then replaces the panel for Daily presentation. The measured end state showed one article. Render the 10 pinned items directly on the current Daily path and initialise solution markup when viewed. Manual practice and historical question references need their existing data. The dated Word Paper renderer already accepts an explicit ID set.
9. **Standalone Physics is lean.** Thermal Notes, Workbook unit 1 and the mock each requested just one corresponding JSON, plus the same small four-module graph. Keep the a145 versioned entry points and layout. Physics general practice is much heavier because it uses the shared shell.

## Suspected or unmeasured

- `assets.zip` and `scholar.zip` have no observed runtime request or reference in the audited HTML/JS scan. They may still be archive or handover links. Verify packaging use before removal. Their presence on disk does not affect measured route payloads.
- CSS coverage reveals initial non-use, which can become use in a different viewport, later action or accessibility mode. Verify through an interaction matrix before deleting selectors.
- Sequential mixed-bank loading may be a meaningful cold-mobile bottleneck. Time the actual first question on science and language mixed tasks with 1, 4 and 8 distinct topic IDs, then test a bounded parallel prototype with the same validation.
- Current measurements do not establish a production transfer, memory, battery, animation or layout regression. Add a warm-run and physical iPad benchmark before committing performance budgets.
