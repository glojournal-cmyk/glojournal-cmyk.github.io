# Core candidate · 31 Dec 2026
Base ffba1349292a4b38679b17e438260a734825c1e7. Isolated; no production release. No bank edits. Runtime query refreshes must be regenerated after integration, never blindly merged over content changes.

From the candidate checkout with Node 24, Python 3 and Playwright 1.56.1:
- python3 scripts/core-release.py build ../stage (fresh directory); verify with python3 scripts/core-release.py verify ../stage. Build using tracked inputs only. This is a static runtime mirror, not backup data or an API server.
- SITE=../stage node tests/core-check.mjs webkit (or chromium). Synthetic loopback only. Test a mixed core, interrupted module request, exact retry URL, offline answer on loaded player, simultaneous tabs, dated Recovery and keyboard.
- node tests/complete-backup-qa.mjs chromium (or webkit). Full browser import; no synthetic bypass of vault, receipt or live readback.
- CORE_URL=https://example-preview/ node tests/core-deployed.mjs webkit with MANIFEST pointing to the same build's core-manifest.json. Only loopback and specified deployment hosts accepted. No existing browser profile. Require both engines and correct runtime before promotion. Use a public accessible approved origin; protection/login is not a pass. Never embed preview credentials. Preserve the full staged tree including the allowlisted diagrams.
- GitHub workflow Core release integrity and interactions runs served-site checks on the staged candidate and accepts an explicit deployed origin for subsequent promotion checks.

No owned active service-worker registration was identified in the baseline. No CacheStorage purge, app uninstall, student storage deletion, new offline cache or automatic mid-answer refresh. The app shell and codec check versions. A failed module bootstrap offers explicit retry; only a paired release/nonce is consumed. This does not guarantee cold offline startup. A peer notification only triggers readback of the current attempt. It cannot manufacture credit. Pending choices remain under the existing lock. The student can reopen the slot after confirmation. Do not replace this with whole-store mirroring.

Work integration: request an immutable candidate reference, compare paths and semantic diff against the common ancestor, keep shared controller edits in Daily/Recovery views distinct from rendering changes, check primary bootstrap, route shells, compiled entrypoints, manifest dependencies and CI. Rebuild version references once; rerun combined checks on the resulting SHA. No production merge is authorised here.
