# Autumn Science independent review handoff V3

Release status: HOLD. 180 questions in the independent review packet, out of 243 autumn candidates. The remaining 63 are held outside the packet. Some packet items also have scope holds. Neither CI success nor review-packet inclusion approves a question.

## Evidence
- [Current-main candidate evidence, verified run 47636355021](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/47636355021/artifacts/15982127559)
- Packet: science-autumn-independent-questions-v3-20261206.json
- Answer key: science-autumn-independent-key-v3-20261206.json
- Lane/source registry: science-autumn-independent-queue-v3-20261206.json
- Supply original school materials separately, not merely summaries or source filenames. Use source register and supplemental source register in this branch to identify them. Retrieve exact image assets from the isolated QA branch (paths are in each stimulus). Do not publish private school source files.

## Reviewer instructions
1. Use a separate reviewer (record actual identity and whether human or AI). Author is not the independent reviewer. Solve each item using packet, images and original source materials, without opening the answer key. Record uncertainty, ambiguous wording and missing material.
2. Return solutions.json with reviewer, attestsSolvedBeforeKey=true only if true, packetSHA256, and rows containing id, payloadSHA256, independentAnswer. Compute packetSHA256 as SHA256 of UTF-8 JSON.stringify(parsed packet), lowercase hex. Preserve all 180 IDs and hashes. When unable to answer, explain why rather than invent.
3. Only then inspect answer key. Compare all accepted forms, units, calculation tolerance, and question level. Review each image and check actual cited school source. Return review.json with reviewer, attestsSeparateReviewer (truthful declaration), packetSHA256, solutionsSHA256 (same hashing convention), and rows with id, payloadSHA256, decision (ACADEMIC_PASS, REVISE, HOLD), reason, accuracy, ambiguity, level (PASS, FAIL, UNRESOLVED), sourceStatus (VERIFIED, NOT_VERIFIED, NOT_APPLICABLE), sourceTitle, sourceLocator, sourceEvidence, answerComparison, visualReview (PASS, FAIL, UNRESOLVED for image items).
4. ACADEMIC_PASS requires verified source evidence, correct and unambiguous answer/level, and visual PASS if relevant. If source cannot be opened, use HOLD. Suggest repairs separately; never change the original payload or silently approve a changed question.
5. Run validator: node scripts/validate-science-independent-review-return-20261206.mjs packet.json solutions.json review.json validation.json
6. Parent or authorised reconciler independently checks reviewer identity and declared independence, actual source evidence, all decisions and hashes. Validator only checks structural validity; it cannot authenticate the reviewer, determine independence or certify academic correctness.

No return sets taughtVerified, independentApproved, formalApproved, dailyEligible or masteryEligible. Technical integration, Daily/Recovery, taught scope and physical iPad persistence remain separate gates. No student records required.
