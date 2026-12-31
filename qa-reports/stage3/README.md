# Stage 3 — incremental dated evidence (QA only)

Parent [8b246c7b2e59c8d66a5434c7dea6ff67663839b6](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/commit/8b246c7b2e59c8d66a5434c7dea6ff67663839b6). [Prior scoped evidence](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/blob/3a1dae19b6a040f9eda0a63fc88f94d21b354919/qa-reports/daily-continuity/RESULTS.md). Isolated runtime a149202612310001. Do not deploy, merge or use with an existing student's storage. Physical iPad Safari and installed Home Screen are **PENDING**.

## Decisions
- The prior full rebuild was measurable on a new history array in both ordinary fixed-slot Daily and pinned Recovery. Repeated lookups on the same snapshot were already cheap. Three taps led to six Daily builds (provisional score and published receipt) or three Recovery builds.
- appendIndexed constructs the child array itself and copies only changed date/task bucket paths. It never infers an append from matching endpoints on two different arrays. Chronological insertion is eligible only where existing order and the new timestamp permit. Bulk merge, late insertion, changed references, new grades, reordered data and restore fall back to the general path. No cache data is exported. Immutable snapshots are a requirement. Do not mutate published arrays or routing keys in place.
- Authoritative receipt validation and deduplication precede the append. The same original-day, attempt/slot, correction and scoring checks follow it. Unreadable input is not a new empty parent. No threshold, question, award or storage-format changes.
- Profiling also showed automatic backup encoding during real interactions. The automatic copy now asks for compact JSON from the same fully validated exporter and removes an extra parse/encode for comparison. Backup schedule and forced lifecycle writes are unchanged. Manual export stays formatted.
- In a two-document 20k restore test a peer could compact to H1 after a document opened. A stale reader failed closed while looking for an unavailable archive ID. A storage event or awaiting codec readiness now loads the new manifest read-only, verifies both physical copies and the restore generation, and does not permit stale writers to publish. An unavailable archive must block, not produce a zero-row result.

## Reproduce
Use isolated loopback contexts only. From the checkout root, Node 24, Playwright 1.56.1 with Chromium and WebKit:
1. node --test tests/stage3-index.test.mjs tests/adult-recovery-grade.test.mjs
2. QA_BASELINE_ROOT=/path/to/parent node tests/stage3-index-cost.mjs (columns: N, build, cold ms, sorted append + lookup ms, reused lookup microseconds; 11 measured iterations after two warmups).
3. SITE=. node tests/stage3-interactions.mjs chromium 3000 5000 10000 15000 20000; repeat with webkit. SITE may point to a separate immutable parent checkout. The harness runs on a random loopback port and rejects external traffic. Warm timing probes run after each measured pair. Unrelated network blocked; no service worker or real iPad.
4. Serve the checkout on loopback port 8765. QA_BASE_URL=http://127.0.0.1:8765 node tests/stage3-transfer.mjs. Set QA_ROLLBACK_CODEC to the verified a147 primary codec file for the separate settled-format rollback read.
5. Preserve exact job outcomes, failures, paired samples and limitations in the QA records branch. Never roll back through a pending undo transaction.
