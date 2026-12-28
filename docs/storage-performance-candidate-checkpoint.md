# Archive-aware rollback candidate (not deployed)
Baseline production e73ff70186d70b00b3e9f1429a0fdf8271ee5451.
Rollback branch: qa/storage-performance-archive-rollback-20261228.
Parent is the verified P0 archive implementation d67ffe811d54360e080471e076ad1cb517bbd408. Retains P0 format, immutable verified archive, load gate, and final read-only emergency capture guards. Reverts P1–P4. No student data or fixtures. Candidate not deployed. Physical iPad not verified. Actual compatibility test of this exact branch pending.
Never deploy unmodified pre-archive baseline over H1 data. Parent approval required.
