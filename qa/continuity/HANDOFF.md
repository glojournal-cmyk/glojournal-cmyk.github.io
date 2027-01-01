# Synthetic probes only — do NOT merge this branch
Base adccf6e. No runtime changes. Run recovery-probe.mjs from the root of the candidate in a disposable Node 22+ process. It imports the candidate's modules, uses mock time and memory-only fixtures, prints one counterexample per failure class and exits nonzero on mismatch. Not a UI or storage test. If the app requires browser imports use its isolated test loader. Do not read any learner profile.

Observed in V8 on extracted adccf6e functions with a synthetic day filter; full Node entrypoint not executed here:
{"deadlineControls":{"cases":24,"failures":0},"timelyProofAfterExpiry":{"cases":12,"failures":12},"independentDates":{"cases":192,"failures":0},"mismatchedEvidence":{"cases":30,"failures":8}}
Two explicit unknown-slot tests with internally matching attempt IDs are additional to the original 28 negative cases. The normal submit path checks slot ownership separately. Verify actual reachability, including merged evidence; do not infer that production accepted these rows.

* Lock original input before any fallible read or await. retry-probe.mjs is a **base-only** reproduction and draft generator. Do not apply it to the candidate blindly. It checks the boundary before marking, not persistence.
* For Recovery, separate new submission eligibility from reconciliation of already durable, provenance-verified, on-time receipts. Never extend the deadline or trust invented timestamps. Preserve first answer, original date and existing legitimate legacy records. Explicit wrong slot must not fall back to question ID. Check typed receipt namespace/date/task/slot, including retries. Quarantine conflicts non-destructively. Reopening twice must not duplicate credit.
* Reproduce rapid departure after Daily done but before finish proof: previous 61 vs 62 ledger revisions is not proof of lost XP. Test leaving immediately, not just waiting for the last write. Verify XP, MP, rewards and first answers after reopening twice.
* Existing scope and release gates still apply. No deployment, migration, student data, bank expansion or general academic re-review from this handoff.
