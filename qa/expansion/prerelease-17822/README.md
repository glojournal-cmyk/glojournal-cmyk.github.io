# Frozen pre-release acceptance • 2027-01-01 • NOT APPROVED FOR DEPLOYMENT

This folder contains offline evidence and build instructions, not a release trigger. No live test, backup import or student profile. The QA branch and Cloudflare wrapper have distinct Git histories.

## Reconstruct without publishing

In a local checkout containing all three pinned Git objects, use Python 3.12+ with assertions enabled. Call this directory's build.py with a **nonexistent** output directory and either candidate or pause. The script builds only local files and checks every input and output asset against pinned Git blobs. It does not deploy. Keep both outputs private and separate from real profiles.

* Independent Cloudflare wrapper **9338f3e95a971955d57f73e97f888b95ff0624b9**, core **cc83b388a1763c130a757e55402a19432dee6cdb**, frozen candidate **f5923826cfd10d0be327a742139c3c03c6f6b299**. No code edits to this candidate.
* Baseline 1,842 manifest entries. Overlay 105 assets (14 replacements, 91 additions). Verify 1,933 entries including split-PDF reconstruction. Candidate manifest SHA-256 41af5afd186d41a645b8801652a3648585803c1d5fc7ae63e2b3218739b5c48e.
* Pause manifest SHA-256 cf6a0d7d0a7d08a2442e822a3d24fa834efad402eda634a03197475dc676ad96. Only future expanded Daily issuance and fresh vocabulary reordering are switched off. All existing pinned handlers, assets, first-answer and history readers remain. This is a containment fallback, NOT a repair for a storage failure. It was tested on synthetic data and is not separately approved for release.

## Operator decision and continuity

1. No deployment now. Before a later release, compare the actual running version and the trusted independent wrapper, verify the private receiver configuration, preserve the last matching deployment and its archive-compatible recovery path. Never switch an active learner to another origin or mix versions mid-answer. No new work with outstanding save, publication, restore, generation or reconciliation flags.
2. Before **any** write concern: stop new attempts and keep the original tab open. Do not force reload, erase, uninstall, clear, import, replay activation, or create a second competing answer. Preserve the last known intact source; never push a raw record to Git or a public asset. Require verified first-answer readback and no outstanding intent before resuming.
3. If no candidate plan, answer or recovery receipt has ever been issued, a verified prior **same-origin** wrapper is a possible rollback after compatibility checks. Once any new pins exist, do not blindly downgrade to cc83b38, a168 or a163. Use the tested compatible pause path under separate approval, keep the current schema and immutable pins, reconcile before resuming. If compatibility cannot be certified, keep writes suspended. No destructive rollback.
4. Compare historical ID/first-answer digest, new receipts, XP, MP, rewards, review schedules, pinned assignments and original-date Recovery across reopening and the next London day. Never infer successful persistence from a success message alone. The synthetic drill checked history digest, first answers, XP/MP and pins; it is not proof of the live student's data or every reward.

## Outcome: NO-GO on the frozen build

The integrated tests used synthetic data only, with the previous 175-key teaching simulation (same values as batch5/taught.json; not a read of the actual device). 3,565 synthetic IDs across 2,237 distinct questions, 912 originally wrong IDs, 987 review rows, 107 topic summaries and 106 skill summaries. No original student history or activation secret was used. The stored parent restrictions and previous simulation are not independent proof that the iPad's local toggles match.

Chromium and simulated WebKit completed 11 Daily tasks apiece after archival. 3,740 unique attempts each; 11 completed cards retained on next day; XP 9,239 to 9,527. Recovery was tested separately for each missed task, 175 slots per engine. A direct WebKit navigation was interrupted in an earlier combined script; real Home taps in the repeated scenario passed. The earlier direct attempt remains recorded. No timer or production code was relaxed.

Blocking risks:
- An early uncompressed 1.90M-character primary can exceed local storage at the sg-v2-publishing write. Reproduced on baseline and candidate in Chromium. Similar first-save warning in WebKit, cause not proven. The separately tested packed primary with safety copy and the automatically archived primary both passed. Actual device layout is unknown.
- WebKit logged three store.getState errors at star-map-gallery-20261004.js:4 during a ten-open Recovery probe. All opens completed. This original file was unchanged; no inference of data loss.
- All 446 source/asset mappings verified. Vosk small-fr 0.22 independent decoding yielded 377 text matches, 34 more with equivalent eSpeak phonemes, and 35 differences. 15 exceeded the internal screening trigger of 6.5 estimated vowel nuclei per active second, giving 49 priority checks after overlap. Active span starts and ends at the first and last absolute PCM amplitude above 0.02. This is a screening heuristic only. l’EPS generated /lɛp/ instead of separated letters. No human or physical-device signoff. Resolve before approval.
