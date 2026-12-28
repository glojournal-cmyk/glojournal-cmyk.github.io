# Archive-aware rollback candidate (not deployed)
Baseline production e73ff70186d70b00b3e9f1429a0fdf8271ee5451.
Rollback branch: qa/storage-performance-archive-rollback-20261228.
Parent is the verified P0 archive implementation d67ffe811d54360e080471e076ad1cb517bbd408. Retains P0 format, immutable verified archive, load gate, and final read-only emergency capture guards. Reverts P1–P4. No student data or fixtures. Candidate not deployed. Physical iPad not verified. Actual compatibility test of this exact branch pending.
Never deploy unmodified pre-archive baseline over H1 data. Parent approval required.

## Verified rollback evidence
Code commit 254f1ae2c79d9416f365d505c80d198dd2bbf7ca tested directly. 6/6 codec/rescue tests passed Chromium and WebKit at 3,059, 10,000 and 20,000 synthetic rows. Actual isolated full-app same-origin candidate -> rollback switch in both engines after three real-fixture French Vocabulary answers preserved 3,062/3,062 exact attempts, unique IDs, 7,910 XP (7,902 baseline + 8 legitimate test XP), permanent rewards/outfits/pet/progress, and no quota flag. Both engines successfully loaded rollback home. Tested with local server no-store / service workers blocked, not physical iPad or production. Do not roll back to pre-H1 baseline. No deployment.

Versioned rollback 00b64c84899e5277ce0c1912bd4e2c14153ecc61, cache token a129202612280001, coordinated shell and runtime refs. Exact release rollback compatibility testing pending; not deployed.
Release retry hardening a8abee279d51c9e18466e0709b4aa665cbf54764: persistent failed-update overlay, interaction and primary/safety storage guard, explicit retry requests cache-busted codec with parser-blocking load order; stale incompatible no-gate codec blocks primary removal and clear. Initial WebKit actual cached old->new test passed migration, interrupted retry, stale block, 3 ordinary/2 Maths new answers. Initial Chromium interruption did not expose retry reliably, so targeted rerun with hardened gate required before release. Exact versioned rollback acceptance pending. No production change.
