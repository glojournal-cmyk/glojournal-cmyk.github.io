# Same-history validation • QA only • NO-GO for release

Bank input a2ae016f452743f691b9bf50b70aefe3b10ca847. Runtime baseline 4262c8713fe6d4fd253501912c197bfb0d1c5cc8. No application, persistence, question, academic or deployment change. Original 16-file staging manifest matched. All histories synthetic. No physical iPad test.

## Matched comparisons

A: each day both planners got the same pre-issue a157 history. B: both got the candidate history. Only the driver contributes answers, assignments and exposure to the following day. The other planner is a shadow, not an independently learning student. 365 days starting 2027-01-05, 28 days of plans, seven days of mixed journal, cumulative counts and deterministic errors with two/seven day review. Vocabulary uses the same driver log prefix, independent of mixed slots. Recovery reservations empty. See results.jsonl and replay.jsonl for 30/90/180/365 days. Not a clinical or individual forecast.

|Metric|A old → trial|B old → trial|
|---|---:|---:|
|Subject/year/task changes between arms|0 / 3,285|0 / 3,285|
|Weakness card: previously wrong / 3,650|1,002 → 1,317|1,617 → 1,888|
|Due card: due / 3,650|3,543 → 3,573|3,578 → 3,593|
|Mixed cross-task repeat ID placements|673 → 311|441 → 244|
|Mixed cross-task repeat family placements|673 → 311|441 → 246|
|Mixed within-task repeat families|0 → 0|0 → 0|
|All routes: same-day ID repeats|827 → 514|563 → 442|
|Mixed placements seen in driver's preceding day|10,926 → 2,452|4,482 → 2,178|
|Mixed unique IDs offered|791 → 860|734 → 973|
|Peak mixed ID offers|325 → 364|355 → 128|

A: mixed slots Latin 8,305, French 11,630, Biology 6,145, Physics 5,860, Chemistry 6,385 in each arm. Add the fixed 3,650 Maths and 10,950 per vocabulary language. No change to 11 cards or 175 slots/day. Repeated placement is not evidence of duplicate credit. Wrong-history placements across **all** mixed cards fell (4,561 → 2,206 in A; 6,182 → 5,366 in B), despite better dedicated-card matching. No blanket claim of stronger remediation.

**Difficulty is not neutral.** French source level 4: 0 → 2,024 of 11,630 (17.4%) in A; 0 → 450 of 11,900 (3.8%) in B. Biology and Physics have incomplete bands; unknown is retained rather than imputed in results (the source catalogue itself defaults some raw missing values to 2). Maths remains on the existing five-topic G7+ estimate, not a grade guarantee. The first 30 days of A covered 783 → 743 mixed IDs. The earlier 325 → 128 comparison across independent histories must not be presented as a causal reduction.

The A shadow offered fr-y8-src-frv3-21-0708-reflexive-translate-on-s-est-amuse 364 times; the driver offered it zero times. No shadow answer entered this history. selection.js rotate ranks uncapped exposure before topic breadth and does not constrain the original difficulty band. A new low-exposure item can therefore repeatedly win. It is NOT evidence a learner completing it will get 364 repeats. Before release test difficulty by taught cohort and transitions with missing/partial history, and constrain difficulty drift if approved. No change made here.

## Scoring

Chromium 158 and Playwright WebKit 26.0, 3,207 identical input verdicts per engine across 206 IDs. 115 MC: every option, 115 keys and 393 distractors including 225 wrong choices for 75 Physics IDs. 91 typed: 1,213 accepted inputs, 1,486 negatives (sentinels and trailing text). All matched. grades.csv is the per-ID ledger. Four previously rejected Physics items stay out. Mixed tests use actual Daily submission and original shared Recovery marker, with synthetic successful save and synthetic prior slots. Maths uses real Daily and Recovery answer functions for all six options. Not a storage or end-to-end integrated test, proof of every possible free-text response or a second academic review.

## Integration procedure

1. Check the exact immutable repair SHA against a157, not just its branch name. preflight.json at review: daa5aa4830d5591d359a1365b9e6c8bb981aab56 is tests and HANDOVER only. gate.py rejects it. Do not integrate a diagnostic SHA.
2. Once an actual verified repair exists, inspect its changed paths, tests and ownership. Create a fresh isolated qa/integration-bank-<shortSHA> from the repair, preserving both source branches; bring in only the bank QA overlay. Stage to a fresh sibling; compare every generated hunk with the 16-file manifest. Never overwrite shared files wholesale, patch persistence or adopt a changed grading key. Stop on unresolved overlap. Do not publish generated files automatically.
3. On a sealed candidate with consistent runtime and resources, replay paired comparisons, grade ledger, original guard/verify/lexical/home/markers, full Daily/Recovery routes including historical pins, 72h, first-answer locking, concurrency, reload, cross-task credit, failed writes, export/restore and rollback. Use isolated empty and populated synthetic archives. Require the eight named workflows in gate.py against that exact SHA, plus affected tests. Check branch/path filters and job conclusions; absent, cancelled, skipped or unrelated SHA results are not passes. Record runs and SHA. gate.py is only a consistency check on supplied evidence, never proof by itself.
4. Resolve open difficulty and stability risks with owner review. Stop before deployment. Never merge to main or release without separate explicit approval.

## Replay from checkout root (Node 24, Python 3, Playwright 1.56.1)

    Q=$PWD/qa/paired
    D=$PWD/../isolated-trial
    R=$PWD
    python3 qa/open-bank/stage.py . "$D"
    python3 qa/open-bank/guard.py . "$D"
    mkdir A B
    (cd A && node "$Q/paired.mjs" "$R" "$D" a157)
    (cd B && node "$Q/paired.mjs" "$R" "$D" candidate)
    python3 "$Q/metrics.py" A B
    python3 "$Q/replay.py" A B
    (cd B && SITE="$D" node "$Q/grade.mjs" chromium && SITE="$D" node "$Q/grade.mjs" webkit)
    python3 "$Q/grade_summary.py" B
    python3 "$Q/gate.py" "$Q/preflight.json"  # expected nonzero: no runtime repair

B contains all 206 candidate examples. A lacks 10 under fixed legacy exposure and is not used as the sole marking fixture. No generated student records should be committed.
