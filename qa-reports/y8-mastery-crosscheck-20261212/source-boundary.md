# Year 8 Mastery source boundary — 12 December 2026

Review-only. Existing learner tasks, previous approval decisions, historical results and live releases are not changed by this report.

## Evidence read
- `qa-reports/y8-mastery-crosscheck-20261206/source-evidence.md`: individual printed teacher answer keys and vocabulary booklets were not available to that review. Repository-derived model sentences are not original teacher evidence.
- `qa-reports/y8-mastery-crosscheck-20261206/question-verdicts.json`: 82 earlier verdict rows, not a full mapping for the 15 current Mastery banks.
- `qa-reports/y8-mastery-fill-20261207/approval.md`: prior approval for passed/retested items; food-tests explicitly retains the legacy raw concept-ID rule.
- `qa-reports/y8-mastery-fill-20261207/new-item-provenance.json`: 130 new-item provenance records, of which 110 explicitly use "TGS GCSE spec (ahead of Y8)" and 20 use "TGS Y8 outline". 17 earth-rocks items are preview (13 GCSE, 4 outline). After removing preview, 97 GCSE-ahead and 16 outline candidates remain. An outline alone is not proof of an individual item having been taught.
- `tests/fixtures/y8-mastery-fill-cases-20261207.json`: marker fixture, not a semantic family certificate.

## Decisions for new fixed-slot Mastery path
Do not auto-promote any of these records to taught-item approval. Do not reinterpret the historic parent approval or rewrite current issued assignments. Obtain the exact school booklet/lesson references for the current item, compare its complete prompt and answer payload to the source, review semantic family collisions, and replay the real scorer before authorizing the new fixed-slot release. The previously approved 15 French participles are the only current overlap with the narrow Daily whitelist, and cannot alone establish twenty independent families.

The new provenance audit checks all 130 IDs against actual current topic banks and fixture IDs. All resulting rows are review-only, including the 16 outline candidates. No new Daily content or Mastery stage is authorized.
