# Open eligibility · isolated a157 laboratory / qa-open-v2

**Not a release.** Based on 4262c8713fe6d4fd253501912c197bfb0d1c5cc8. Only this QA directory belongs in the preparation branch. No live entry point, storage patch, distribution of new content or change to a saved assignment. Do not publish the generated directory, which deliberately reuses a157 imports. Never point this fixture at an existing learner profile.

## Policy and boundaries

No percentage threshold. Evidence, not origin, qualifies a question: academic review tied to current identity, current teaching, standalone context, supported scoring and Recovery, no explicit hold. An unknown is not a negative academic verdict. compile.py accepts source batches and evaluates those gates before generating a compact 13,417-byte topic index; scope.json and policy.js supply already approved variants and Maths pins. No full content scan on answer submission or advancement. Stale source hashes/changed patch anchors fail the build. This is not a new approval of every item in an assessment. See gates.csv for original exclusions and the separate decision workbook for all 20,258 audit units.

- **24 Maths**: original revision IDs, original keys and original internal G7+ estimate (not proof of G8/9). qa-staging/maths-academic-gate-20261129/formal-approval-20261202.json. 174 across five topics. Two each per day; 666-day Standard Form ordering avoids family collisions. No ID repeated in less than 15 days in 1,400 simulated days.
- **25 Biology**: rotate the existing same-family school variants, not separate mastery targets. **7 outline + 12 Chemistry bridge**: original signed records from qa-reports/y8-mastery-fill-20261207, matched to 81dc97cf928231fdd4fee3c32d52cadcb8be3344. proof.covered is a concept crosswalk to the November school scope and subsequent qa-staging/chem-y9-c356-daily-20261206 scope, not evidence the individual mastered it. 35 advanced held (6 Biology, 5 Chemistry, 24 Physics) for taught evidence, not because a label says Y8.
- **60 French**: 40 independent and 20 same-family variants. Exact after-hashes and current technical verdicts from qa-reports/y8-mastery-crosscheck-20261206/question-verdicts.json. Exclude disabled mirrors.
- **73 Physics + 5 Chemistry**: independently usable, one-mark parts of existing November material; see assessment/ACADEMIC-CONTENT-QA-2026-11-14.md and proof.hashes. Six lazily loaded packets and one copied original SVG. No change to marking keys. Four rejected transfers: phys-nov26-d01, d15, d16, r15 (same prefix). Running all choices through markPinnedRecoveryQuestion accepted distractors on the exploratory Chromium build; d15 and d16 also reproduced in WebKit. A unique literal answer is NOT sufficient. Never use free-text equivalence as a substitute for verified option identity. This is not evidence the original assessment player is wrong.
- **182 Latin IDs**: exact booklet equivalents (same lexical identity, format, stimulus, direction, accepted set) in native Vocabulary and its Recovery pool. 160 former audit units; these are not new words. 89 non-equivalent signatures not promoted. Daily vocabulary credit for canonical + alias + replay is one. Separate from 182 mixed additions.
- mixed-additions.json columns = subject, year, source topic, source concept, ID, family, evidence class. 157 here plus the 25 existing Biology variants. science7 in scope.json overlaps the 157. Academic content is not re-authored. All 118 inactive IDs remain separate.

## Reproduction

With Python 3, Node 24 and Playwright 1.56.1 installed, from the isolated checkout (D must be a new sibling path):

    Q=$PWD/qa/open-bank
    D=$PWD/../open-qa
    python3 "$Q/stage.py" . "$D"
    python3 "$Q/guard.py" . "$D"
    node "$Q/simulate.mjs" . "$D"
    node "$Q/verify.mjs" . "$D"
    node "$Q/lexical.mjs" "$D"
    for e in chromium webkit; do
      SITE="$D" node "$Q/home.mjs" "$e"
      SITE="$D" node "$Q/markers.mjs" "$e"
    done
    (cd "$D" && node --test tests/*.test.mjs tests/*.test.cjs)

The simulator writes simresult.json and examples.json into the working directory. Do not commit these. manifest.json gives baseline/trial SHA-256 pairs for all 16 asset/content changes. The candidate overlay is isolated from any persistence changes.

## What passed locally

1,323 Node tests, zero skipped. Synthetic Chromium and WebKit: all 11 Home cards, Maths 9/10 with reload and identical assignment on return. The real pinned marker and loader tested the first accepted example and every non-key option (one nonsense input for typed items) for all 182 additional mixed IDs, with image decoding. This is not exhaustive academic review. verify.mjs exercised all 206 additional non-vocabulary IDs, old-vs-new dated plan compatibility, late rejection, synthetic ledger replay, foreign task exclusion on mixed cards and real Maths scoring. Mixed ledger tests use a synthetic score/save oracle, not a durable write or a full player walkthrough. No physical-device claim.

365 days from 5 Jan 2027 (synthetic start, not a launch date), 11 tasks / 175 slots daily. Same planner and response rule, separate evolving histories: 28 days of plans, seven days of recent mixed replies plus cumulative exposure, deterministic errors and 2/7-day review; Vocabulary sampled independently. No pending Recovery reservations in this simulation. results.csv gives raw-ID distribution including zeros at 30/90/180/365; concepts are observed subject/family keys, not a count of unique syllabus objectives. Same-day repetitions are across assignments, not a count of duplicated ledger awards. topic keys are source packets, not lesson counts. Within a card the new picker first groups variants by family. Existing task evidence and correction policy remain authoritative. Weak/due priorities precede uncapped family/ID counts, topic breadth and dated ties. Fall back to the original allocation if a quota, priority or reservation guard fails.

Mixed coverage 791/791 to 973/973. Peak 325 to 128. Median repeat gap 4 to 7 days. Weak/due hits 4,545 to 5,481 (not an efficacy estimate). All routes 3,227/3,229 to 3,614/3,617. Three vocabulary IDs unseen at 365 days were independently reachable with a prior error (lexical.mjs). No promise of equal exposure. Existing subject assignment is never replaced by this overlay, but later adaptive paths differ: 1,546 of 3,285 section coordinates differed by task, subject or year in the two evolving histories. Difficulty labels in difficulty.csv are partial and not standardised between banks; compare the shares before promotion. Do not infer equal difficulty or unchanged learning outcomes from static quotas.

## Remaining gates / plan

1. Keep source evidence and selector improvements separate from storage. 97 historical slots require current scope and version evidence. Of the 9,183 approval/usage cases: 40 admitted; 82 partial Science reviews (62 prior screening, 20 awaiting independent repair checks), 97 historical, 88 non-equivalent vocabulary units, 186 Latin context, 2,457 preview flags, 791 Science and 5,442 language records without conclusive current approval linkage. Absence of a mapped review is not proof of never reviewed. Obtain signed batch-to-ID and taught-topic mappings before extending. No need to re-review exact approved variants.
2. Of 4,913 technical cases 78 adapted here. Next reuse one-to-one option ID binding with adversarial choice tests, then reversible typed/unit scoring, structured matching/order replay, native audio/spelling and rubric equivalence. Do not convert manual points to boolean credit. Retain linked assessments until context is self-contained.
3. Only on a separate integrated branch after the persistence fix: rebase the overlay, refresh version and assets together, independently check stale partial history / archive rollback, same-history cohort and difficulty comparisons, cross-task family collisions, Recovery reservations, concurrent writes, browser reload, all Daily/Recovery and mandatory regressions. No integrated CI pass, production switch or manual acceptance implied. Explicit owner approval required.
