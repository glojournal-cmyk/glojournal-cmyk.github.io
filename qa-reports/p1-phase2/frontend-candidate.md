# Frontend performance candidate

## Implemented and checked

- Home and unrelated practice routes now build the curriculum catalogue from compact metadata at the existing URL. Released assessments, the September Year 9 bundle and the September delta load on demand. A cached a145 catalogue uses the previous loader. The a145 vocabulary index retains its digest and complete-pool checks.
- Mixed Daily and Recovery readers group exact requested IDs by topic, fetch at most four banks in parallel, preserve topic order and reject the complete request if any pin or bank changes. Selection eligibility and grading use their existing checks.
- Higher Maths Daily, dated review and Recovery render the required released IDs. The 200 original legacy articles are preserved as inert text. Legacy entry materialises only its requested cards. Manual practice still offers all 200 items.
- The shared background selects a 1448 × 1086 WebP and retains the original PNG fallback. It fell from 2,573,234 to 628,020 bytes, a **75.6% reduction**. The decoded mean channel difference was 1.91 out of 255, with 38.16 dB PSNR and unchanged alpha. Two decorative garden and dusk JPEGs save another 362 KB at their original dimensions. Educational diagrams and photos were excluded. [Side-by-side background](background-comparison.jpg) · [Image evidence](background-metrics.json)

## Browser evidence

Chromium and Windows WebKit confirmed identical catalogue and Daily assignment digests and matching IDs and answer evidence for five fetched banks. A cached a145 catalogue produced the same result. Both engines opened 26 November legacy Maths, 20 December Word Paper and 5 January revised Maths with six choices and the original pinned keys. Manual Maths navigation and all three standalone Thermal Physics entries passed.

Cold Maths built **10 articles instead of 200** on both engines. Median time to the first usable question was **594 → 396 ms in Chromium** and **878 → 542 ms in WebKit**. Both measured about **2.1 MiB less transfer** per cold French or Biology route. Each eliminated 17 eager course requests on Home. Chromium Home and WebKit Biology medians were slightly slower than baseline across the three cold samples despite transfer reductions. [Before-and-after results](benchmark-results.md) · [Chromium regression trace](frontend-regressions-chromium.json) · [WebKit regression trace](frontend-regressions-webkit.json)

The heavier profiles exercised real answers and Continue actions in both languages and Maths, with all 3,000 or 20,000 synthetic attempts visible in the app. Reopening both vocabulary routes resumed the same next question. The loaded Maths player accepted an answer and advanced with network disabled. This validates in-session offline behaviour. Physical iPad, PWA installation, and an offline hard reload through the deployed environment remain release checks.

## Remaining timing risk

The first 20,000-record Chromium sample took **12.4 s** to show French feedback versus **0.66 s** on a145. In the separate repeat, it took **1.63 vs 0.78 s**. Latin feedback was also slower in that repeat at **2.14 vs 0.53 s**. I then removed repeated word-identity normalisation from the selection hot path, with the same simulation output. Pure selector medians for 20,000 records fell from 54 to 29 ms in French and 49 to 26 ms in Latin. The final Chromium profile showed French feedback in **0.76 s** and Latin feedback in **0.38 s**. The earlier delay did not recur in that final sample. Confirm the large-history behaviour on the final integrated build before release. [Selector CPU measurements](selector-cpu.json)

One final WebKit profile emitted an access-control error while fetching the local note-update resource. All user operations still completed, and the clean repeat completed with no browser errors. Both raw samples are retained. [Final retest traces](benchmark-results.md)

September payloads remain co-packed. Opening a topic contained in a September pack loads that pack the first time. The confirmed eager requests and conversion on unrelated routes were removed, and subsequent requests reuse loaded banks.
