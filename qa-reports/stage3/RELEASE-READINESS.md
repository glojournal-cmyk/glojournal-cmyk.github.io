# a149 release readiness · 31 Dec 2026

**Ready for approval only. Production deployment NOT authorised.** This decision supersedes earlier pending manual acceptance gates. No code or runtime changes.

- Only eligible head: qa/a149-stage3-index-20261231 at ffba1349292a4b38679b17e438260a734825c1e7 (a149202612310001).
- main at bde3a9dd228bfb337cf0d679ef02e67dbb7b5e7d (a147202612310002). Comparison: candidate ahead 3, behind 0, merge base equal to main. Recheck both heads before an approved non-force fast-forward. Stop on drift. No Work P1, no record-branch changes included.
- Existing automated evidence accepted by parent. Rechecked 23/23 successful candidate push workflows, no reruns. See [integrated Chromium/WebKit, CI and archive tests](RESULTS.md), [timing limitations](REPEAT.md), [hosted end-to-end verification](PREVIEW-ACCEPTANCE.md). Includes 20,001 synthetic records read back by a147. Not evidence of physical-device performance.
- Desktop Daily: provisionally satisfactory.
- Desktop Recovery final manual acceptance: **WAIVED BY PARENT — NOT TESTED**.
- Physical iPad Safari: **WAIVED BY PARENT — NOT TESTED**.
- Physical iPad Home Screen PWA: **WAIVED BY PARENT — NOT TESTED**.
- These are not passes. Earlier partial observations and automated evidence remain distinct.

Rollback source retained and verified: qa/a147-p0-storage-20261231 at bde3a9dd228bfb337cf0d679ef02e67dbb7b5e7d. Preserve current locally saved progress, first answers, XP, MP and linked data. No reset, migration, clearing or forced backup import. Resolve pending restores and verify settled state before switching back. Use an authorised code-only revert to the pinned a147 tree, not a forced branch rewind. Check Pages, served runtime and critical assets after any authorised switch. No production operation performed here.
