# French and Latin vocabulary selection

## What a145 actually selects

Fresh single-student V3 cards use the language-wide `languageOnly` branch of `selectDailyVocabulary`. The branch groups variants by normalised word identity across years, excludes words credited on the current date, puts current-day wrong responses ahead of untouched words on continuation, then uses a deterministic seed hash for word order. It chooses booklet canonical variants where present, then hashes the variant. Historical attempt counts, previous review dates and historical mastery do not enter this branch's ranking. The older split route has different rules, including a successful-recall cycle and due-error behaviour. Current and legacy vocabulary were audited separately.

| Pool | Question variants | Unique current identities | Older identities | Newer identities | Shared across years | Dated split-route older / newer |
|---|---:|---:|---:|---:|---:|---:|
| French | 1,393 | 714 | 379 | 384 | 49 | 386 / 29 |
| Latin | 1,223 | 524 | 423 | 189 | 88 | 423 / 19 |

The active 30-correct card uses the single language-wide pool. The a145 index replaces per-topic reads for that pool. Its digest check, exact topic selection and all-or-fallback reader precede ranking. The older taught-word list and split quota are separate, so applying those filters to the current route would materially change coverage. Both current pools can issue 30 distinct words with substantial headroom.

**Confirmed.** a145 behaves close to independent random daily selection between dates. It lacks a mechanism to prefer less exposed words or space repeats across dates. Each eligible identity competes once, and chance leaves some words unserved while repeating others. Current-day wrong-first remains an intentional priority.

**Suspected.** Accent folding, punctuation removal and omitted parenthetical glosses can merge lexically distinct senses. The effect on a particular learner depends on source variants and accepted translations. Test suspected homographs individually before changing identity rules. An eligibility screen based on prompt patterns and punctuation can also exclude a qualified idiom or permit an unhelpful variant.

## Simulation

The input was the actual a145 French and Latin content. I generated 48 independent histories per language and history profile, using both new learners and uneven prior exposure. In the uneven profile, roughly 35% of identities started unseen, 35% had 1–3 attempts, and 30% had 8–20. Synthetic outcomes defaulted to a stable individual recall tendency with a modest lift after successes. Every method received 30 distinct presentations per simulated day. Presentation counts intentionally differ from correct-only product credit and exclude same-day continuation. The a145 simulator was checked against the actual selector on both languages and three dates, including wrong-first priority. Coverage is exposure in the simulated period.

| Language | Selector | Coverage at 30 / 60 / 90 days | Initially unseen covered at 30 / 60 / 90 | Repeat within 7 days at 30 / 60 / 90 |
|---|---|---|---|---|
| French | a145 | 72.53 / 92.28 / 97.89% | 73.27 / 92.33 / 97.86% | 22.62 / 24.46 / 24.96% |
| French | Fully random | 72.51 / 92.52 / 97.85% | 72.68 / 92.54 / 97.89% | 22.67 / 24.32 / 24.81% |
| French | Least attempted | 55.52 / 70.13 / 70.13% | 100 / 100 / 100% | 15.26 / 13.29 / 12.48% |
| French | Weighted | 79.11 / 95.23 / 98.85% | 95.73 / 99.92 / 100% | 7.71 / 8.48 / 8.83% |
| Latin | a145 | 82.78 / 97.03 / 99.46% | 83.35 / 97.07 / 99.52% | 29.75 / 31.77 / 32.44% |
| Latin | Fully random | 82.96 / 97.06 / 99.52% | 83.09 / 97.15 / 99.48% | 29.71 / 31.84 / 32.53% |
| Latin | Least attempted | 63.78 / 70.21 / 70.99% | 100 / 100 / 100% | 27.39 / 21.79 / 21.33% |
| Latin | Weighted | 89.77 / 98.60 / 99.80% | 99.34 / 100 / 100% | 11.47 / 12.77 / 13.22% |

In the new-learner simulation, least-attempted reached complete coverage by day 30 in both languages. In uneven histories it delivered virtually no presentations of the previously well-exposed cohort by day 90. The weighted policy delivered 22.43% French and 23.71% Latin from that cohort at day 90, compared with 29.93% and 29.63% under a145. This explains why least-attempted gives quicker new-word coverage but weaker retention coverage under uneven history. Random coverage variance and repeat gaps are in the results. [Simulation CSV](vocabulary-simulation.csv) · [Full results with 10th and 90th percentiles](vocabulary-simulation.json)

## Recommendation

Use seeded weighted sampling without replacement, retaining current-day wrong-first and existing eligibility/identity rules. Start with the tested weight

`(1 + 2.5 / (1 + attempts)) × (0.45 + 1.35 × (1 − mastery)) × recency`

where mastery is `(successes + 1.5) / (attempts + 3)` and recency is 0.08 for 0–2 days, 0.33 for 3–7, and 1 otherwise. Keep the two language quotas at 30. Place no requirement on a schema migration for the selection study. First verify directional balance, established word retention, and the carry-through of current-day continuation on synthetic fixtures. Use the indexed row loader as the same input and evaluate a pilot against coverage of initially unattempted words, repeat-within-seven-days and unaided recall. No production selection changes were made.
