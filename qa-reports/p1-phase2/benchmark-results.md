# Before-and-after benchmark evidence

All measurements use isolated loopback sessions on the same Windows machine. Browser timings include UI automation and scheduling. Transfer sizes are successful compressed response bodies observed by the local server.

## Cold independent contexts

Three samples per engine and route with a clean browser context each time. Times are medians with the full minimum–maximum range. The Biology milestone is the practice heading. Maths and French milestones require the first visible question. Home requires the eleven prepared task cards.

| Engine | Route | Ready median and range, ms | Local requests | Transfer, KiB | Created question articles |
|---|---|---:|---:|---:|---:|
| Chromium | home | 1813 [1812–3208] → 1856 [1841–2279] | 238 → 217 | 8413.8 → 7781.9 | — |
| Chromium | biology | 1600 [1549–1675] → 1432 [1369–1512] | 251 → 230 | 4856.4 → 2680.2 | — |
| Chromium | french | 2095 [1983–2404] → 1981 [1830–1991] | 250 → 229 | 4822.4 → 2646.2 | — |
| Chromium | maths | 594 [567–727] → 396 [353–406] | 19 → 19 | 209.0 → 207.0 | 200 → 10 |
| WebKit | home | 2904 [2485–3355] → 2744 [2680–3248] | 222 → 201 | 4961.0 → 4329.1 | — |
| WebKit | biology | 1969 [1930–2271] → 2108 [2104–2259] | 251 → 230 | 4856.4 → 2680.2 | — |
| WebKit | french | 3021 [2671–3276] → 2573 [2467–2592] | 250 → 229 | 4822.4 → 2646.2 | — |
| WebKit | maths | 878 [874–1047] → 542 [531–569] | 20 → 20 | 209.4 → 207.3 | 200 → 10 |

## User-facing operations with dated history

One complete browser profile per engine, build and volume, plus a separate 20,000-record Chromium repeat below. Both builds saw all 3,000 or all 20,000 synthetic attempts after boot. The cold Home row starts a new profile. “First” means the first route visit after Home in that profile. “Warm” is a revisit with normal browser caching and previous answers where applicable. Each cell is baseline → candidate in milliseconds.

| Operation | Chromium 3k | Chromium 20k | WebKit 3k | WebKit 20k |
|---|---:|---:|---:|---:|
| Prepare Home Daily cards | 3389 → 3142 | 7238 → 7855 | 3925 → 4424 | 10127 → 10744 |
| Open Biology, first | 1028 → 1071 | 1810 → 1247 | 1674 → 2059 | 3658 → 3822 |
| Open Biology, warm | 588 → 543 | 862 → 838 | 1683 → 1890 | 3368 → 3433 |
| Open Physics, first | 567 → 602 | 967 → 760 | 2175 → 1695 | 2627 → 1949 |
| Open Physics, warm | 550 → 544 | 977 → 771 | 1941 → 1722 | 4466 → 2767 |
| French first usable question | 1250 → 831 | 2681 → 5085 | 2583 → 2331 | 3212 → 2914 |
| French reopen and continue | 1303 → 711 | 2560 → 1517 | 2517 → 2422 | 5018 → 3099 |
| French answer to feedback | 686 → 595 | 662 → 12442 | 833 → 823 | 2207 → 1241 |
| French next question | 218 → 218 | 202 → 868 | 362 → 488 | 957 → 349 |
| Latin first usable question | 1318 → 699 | 3064 → 1887 | 2564 → 2256 | 3468 → 2952 |
| Latin reopen and continue | 1219 → 998 | 2960 → 1535 | 2383 → 2122 | 4834 → 5222 |
| Latin answer to feedback | 265 → 308 | 411 → 1271 | 782 → 1195 | 3460 → 971 |
| Latin next question | 202 → 224 | 189 → 174 | 297 → 269 | 1120 → 1432 |
| Maths first usable question | 513 → 312 | 759 → 439 | 714 → 401 | 821 → 540 |
| Maths reopen and continue | 444 → 209 | 713 → 302 | 814 → 412 | 750 → 500 |
| Maths answer to feedback | 83 → 87 | 90 → 82 | 203 → 152 | 135 → 185 |
| Maths next question | 81 → 76 | 71 → 74 | 107 → 111 | 103 → 108 |
| Loaded Maths, offline answer to feedback | 84 → 84 | 75 → 100 | 149 → 149 | 157 → 183 |
| Loaded Maths, offline next question | 75 → 75 | 76 → 74 | 128 → 108 | 74 → 117 |

## Transfer and memory with dated history

First Maths and French represent the first entry from the prepared profile. JavaScript heap is a point-in-time Chromium CDP reading and varies with garbage collection. Windows WebKit does not expose a comparable heap value through this harness. Article construction is deterministic and recorded separately.

| Engine and history | French first entry transfer, KiB | French warm entry transfer, KiB | Maths first entry transfer, KiB | Maths first JS heap, MiB | Maths created articles |
|---|---:|---:|---:|---:|---:|
| Chromium 3k | 46.1 → 46.1 | 0.0 → 0.0 | 121.0 → 118.9 | 70.67 → 69.54 | 200 → 10 |
| Chromium 20k | 46.1 → 46.1 | 0.0 → 0.0 | 121.0 → 106.8 | 97.18 → 16.01 | 200 → 10 |
| WebKit 3k | 340.8 → 62.1 | 340.8 → 62.1 | 121.3 → 119.3 | — → — | 200 → 10 |
| WebKit 20k | 376.4 → 675.4 | 340.8 → 62.1 | 121.3 → 119.3 | — → — | 200 → 10 |

The vocabulary projection itself is 40.6 KiB gzip for French and 37.7 KiB for Latin. The respective indexes were fetched on cold entry and were consumed without the per-topic fallback fan-out.

Both engines completed a Maths answer and moved to the next pinned question with network disabled after the page loaded. This experiment is an in-session offline check. PWA installation, runtime rollout and an offline hard reload through the deployment environment are separate release checks.

## Chromium 20,000-record repeat

The 20,000-record Chrome profile was repeated to investigate the long French interaction sample. The repeat additionally records the elapsed time for the browser’s tap command.

| Operation | Baseline → candidate repeat, ms |
|---|---:|
| Prepare Home Daily cards | 7368 → 7511 |
| Open Biology, first | 1288 → 1372 |
| Open Biology, warm | 1089 → 1380 |
| Open Physics, first | 948 → 865 |
| Open Physics, warm | 889 → 800 |
| French first usable question | 2596 → 1493 |
| French reopen and continue | 2927 → 1727 |
| French answer to feedback | 783 → 1632 |
| French next question | 189 → 282 |
| Latin first usable question | 3024 → 2180 |
| Latin reopen and continue | 2958 → 3040 |
| Latin answer to feedback | 526 → 2141 |
| Latin next question | 569 → 194 |
| Maths first usable question | 801 → 630 |
| Maths reopen and continue | 681 → 541 |
| Maths answer to feedback | 111 → 88 |
| Maths next question | 103 → 82 |
| Loaded Maths, offline answer to feedback | 89 → 96 |
| Loaded Maths, offline next question | 64 → 60 |
| French browser dispatch command | 440 → 427 |
| Latin browser dispatch command | 231 → 1368 |

## Final selector revision, 20,000 records

Follow-up samples after removing repeated word-identity normalisation inside the weighted selector. The samples are retained individually. Different runs have different cache and scheduling conditions.

| Trace | French first / feedback / next, ms | Latin first / feedback / next, ms | Notes |
|---|---:|---:|---|
| [operations-candidate-chromium-20000-final.json](operations-candidate-chromium-20000-final.json) | 512 / 761 / 309 | 516 / 383 / 200 | Operations and page checks passed |
| [operations-candidate-webkit-20000-final.json](operations-candidate-webkit-20000-final.json) | 1285 / 711 / 191 | 1263 / 501 / 189 | 0 failed operations, 1 browser errors in the raw trace |
| [operations-candidate-webkit-20000-final-repeat.json](operations-candidate-webkit-20000-final-repeat.json) | 757 / 499 / 193 | 1340 / 500 / 192 | Operations and page checks passed |

## Raw traces

- Cold samples [Chromium baseline](baseline-chromium.json), [Chromium candidate](candidate-chromium.json), [WebKit baseline](baseline-webkit.json), [WebKit candidate](candidate-webkit.json).
- User operations [Chromium baseline](operations-baseline-chromium.json), [Chromium candidate](operations-candidate-chromium.json), [WebKit baseline](operations-baseline-webkit.json), [WebKit candidate](operations-candidate-webkit.json).
- 20,000-record Chromium repeat [baseline](operations-baseline-chromium-20000.json) and [candidate](operations-candidate-chromium-20000.json).
