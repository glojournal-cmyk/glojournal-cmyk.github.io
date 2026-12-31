# Weighted vocabulary candidate

The language-wide Daily selector now weights the existing French and Latin word identities using prior dated exposure, a smoothed correct-answer proportion, and time since last seen. It draws without replacement from the existing a145 index and uses the existing date/session seed. When a word has no history it receives the largest exposure boost. Weak words regain priority as their spacing penalty expires. The no-history path retains the a145 order.

The selector reads the existing journal and vocabulary ledger. It counts one exposure per normalised word per past London date. An earlier independent formal answer takes precedence over legacy aggregates for the same word and date. Today’s credited words stay out of the remaining queue and today’s incorrect words retain first priority on continuation. Today’s events do not alter the historical draw. Existing booklet preference and rendering are unchanged. This gives reproducible selections for the same dated evidence, and the browser regression checks that the second item remains the same after reopening the route.

| Language | Day-30 previously unseen coverage, a145 → candidate | Repeat within 7 days, a145 → candidate | Mean repeat interval, a145 → candidate |
|---|---:|---:|---:|
| French | 73.0% → 97.1% | 22.4% → 8.2% | 8.5 → 11.6 days |
| Latin | 82.3% → 99.6% | 29.1% → 11.6% | 7.8 → 10.9 days |

The comparison used the real production pools and 12 uneven synthetic histories per language. It ran 30, 60 and 90 dated days and exercised the actual candidate selector. The figures describe exposures, not predictions of learning gains. The test also covers historical result precedence, present-day priority, answer-independent restarts and exclusion of assisted events. Both browser runs exercise one real typed answer and verify the exact next word after reopening. [Simulation and selector results](vocabulary-results.json)

Integration requires only the selector change in `assets/daily-vocab-20261003.js`. The candidate leaves the 30-per-language target, 5+5 grammar target, existing vocabulary credit path, read-only index projections, legacy selector branch and Recovery pool-only branch in place. Existing draft and first-answer integrity continue to belong to the existing player. A same-date import that changes available pre-today evidence can change future ranking. Test installation over already-open a145 sittings as part of coordinated release acceptance.
