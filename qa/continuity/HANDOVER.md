# Scholar’s Garden continuity handover

## Release decision

**NO-GO for production pending the required GitHub workflows.** The repair branch is `codex/garden-continuity-20270101`. Runtime checkpoint `aaf6369b712711cd6230892aeb5070895b5eeb7b` packages over Cloudflare wrapper `9338f3e95a971955d57f73e97f888b95ff0624b9`. The runtime manifest SHA-256 is `152d6b3ee7eb01177b8429a4f40d73ada4ae8a89f7ce28fbe3fb71ca1b52d04b`.

Production `main` resolved to `3deafe41c1adcf7c69f21272a268bdb75d6360e5`. Dot’s named continuity branch still resolved to `6ea9676f8aa086a6f65a731d41c29e6fc678221a` at the pre-publication check. This branch builds on that commit and inherits the frozen 17,822-question bank, the validated capacity preflight, the startup subscription repair and the adjusted French recordings. Tests used synthetic data on loopback origins. The branch carries no deployment job or learner exports.

## Findings and repairs

- **First-answer substitution.** The isolated baseline reproduced six cases where a storage read or peer reconciliation failed before the submitted input was fixed. The runtime now captures the editor and structured values synchronously and stages the input and question position in the checked-sitting store. If its transaction fails, the origin-wide draft lets a reopened or competing tab recover the original input. The receipt and original input must match before marking credit is published.
- **Repeated render work.** The baseline reads drafts during render and repeatedly captures review history. The mounted quiz now lazily reads its initial draft and captures its original question and review state once. The same-day vocabulary route skips the academic selection it already discarded. Dot’s render probe measured 60 to 2 draft reads and 30 to 1 review-history captures over 30 renders. These are operation counts.
- **Wrong-answer follow-up.** A transfer question queued during publication could change the repair queue used by Next. The checked position now records that follow-up before showing feedback and verifies it when advancing. The normal vocabulary continuation after an imperfect round uses the in-app router and keeps the original locked query parameters. Browser tests compare the full set of attempt IDs against the checked journal, including the second round.
- **Archive write timeout.** A WebKit trace reproduced a 30-second timeout in the single archive read/write transaction on both the supplied baseline and the first repair build. The archive stages insert-only rows in bounded transactions. It writes the order manifest only after the rows commit and verifies the complete logical history before switching the active primary. An interrupted second transaction kept the original primary readable. Retrying after reopening verified all 3,565 attempts and archived 2,565.
- **Fixed-slot Physics input.** The Physics Year 9 Light fixture rendered the released typed item, then WebKit occasionally reset the editor to empty before submission. The fixed-slot player now uses the native editor for each exact slot, snapshots the response at the start of a touch, and uses that snapshot only after validating that the touch completed on the same control. The published question, mark scheme and protected receipt path are the same.
- **Languages feedback overflow.** WebKit measured the baseline page at 1,203 px on a 1,194 px viewport. The disabled voice-cheer control extended beyond the feedback surface. The fixed player now hides that disabled control on the approved and pinned Recovery surfaces. Languages Standard feedback and Recovery passed locally at the tested tablet widths.
- **Cloudflare cache compatibility.** The staging recipe versions the modified modules and the codec inside the pinned wrapper. Existing receiver, restore and publisher checks stay in use. The normal and paused packages retain the same storage schema.

The iPad’s reported exit after one wrong answer remains unattributed. Windows WebKit exercised browser touch, storage and route behavior. iPad WebView process termination, installed-PWA suspension, device memory pressure and the on-device service-worker state remain unverified. The reported incomplete Physics and Maths cards had no common proven cause.

## Regression results

| Path | Evidence |
| --- | --- |
| French and Latin Vocabulary Daily | Both completed consecutively on Chromium with 3,500 historical attempts and on WebKit with 20,000 compressed historical attempts. Each session began with a wrong answer and reached 30 correct in 31 unique checked attempts. The additional round stayed in the app, and Home and reopening agreed on XP and progress. |
| First answer across reload and tabs | Both engines held the original wrong response after the French read exception, the Latin missing-primary fault, and forced checked-store write refusal in both languages. The Latin cases submitted the alternate answer from a second tab. The apps kept the first answer and awarded no new credit while each fault was active. |
| Daily and Recovery coverage | Chromium completed all 11 Daily and all 11 eligible synthetic Recovery task types. WebKit completed the eight shared academic Daily paths and both Vocabulary tasks. Selected WebKit Recovery passed for both Vocabulary tasks, Mastery B, Due Review, Year 9 Light and Maths. Recovery tests checked the original date and the current day separately. |
| Reported Physics routes | WebKit completed the Year 8 Physics Due Review at 10/10 on the January 6 fixture and Year 9 Physics Light at 15/15 on the January 8 fixture. The Year 9 run cleared the first editor at pointer release to verify the captured response. |
| Maths Daily and recovery | The paired UI fixture produced 20 unique answers, including two intentional errors, and verified both the Daily and original-date Recovery completion. Both engines also kept the Maths choice when the Next cursor write failed. |
| Mastery B navigation | Eight Home-touch openings passed in WebKit across two dates and two iPad-sized viewports, with synthetic foreground return events. The earlier intermittent redirect remains in Dot’s evidence. |
| Startup | Both engines passed the delayed store-binding check and attached the Home listener once. Several early runs hit test setup or startup timeouts. The final WebKit vocabulary run completed both tasks and returned Home. |
| Completion reward | An injected departure after the durable Finish decision reopened to 30 attempt proofs and one finish effect. The publisher interruption and rollback cases recovered exactly one award. Departure before Finish has not been established to publish the separate quiz-finish bonus. |
| Storage | Chromium passed quota, interrupted transaction, migration fence and publisher signal cases. The native quota probe left XP unchanged on rejection. Windows WebKit reproduced the bulk-write timeout and then passed the eight publisher-capacity cases and the bounded-write interruption case. Chromium completed both vocabulary workflows with 9,000 of 10,000 historical records archived. A 20,001-attempt backup, archive and restore round trip passed in both engines, including a stale-tab write fence and rejection of a changed first answer. |
| Unit and CI | 1,325 unit tests passed in the clean fixed-slot repair checkout. Local continuity bench, checked-cursor gates and Maths-next checks ran in the corresponding browser engines. GitHub recorded successful Daily critical and isolated capacity runs for Dot’s `adccf6e`. This handover is the pre-CI checkpoint. The new branch targets nine test workflows and disables automatic Vercel deployments for this branch. |

The first-input tests cover an unavailable primary image and a rejected checked write while origin storage is available. If the device loses all writable storage, the open page holds the captured input and its browser-history entry blocks substitution. Recovery from another tab requires that one of the copies reached storage.

The first hosted wrapper run stopped before the synthetic tests because Git rejected the container checkout’s ownership. The correction authorizes Git only for the job’s own workspace directory. [Original isolated capacity run](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53183089153)

The first hosted Daily critical browser run timed out waiting for the old checkpoint transaction count. The checked-retry fixture now injects its original failures inside the marking checkpoint and asserts the same saved-answer and cursor behavior. The separate stage-fault fixture exercises admission write refusal. [Original Critical Regression run](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53183089086)

The hosted vocabulary test exercised both storage faults successfully, then interrupted a real Home navigation with a second scripted navigation. The persistence check now finishes both language tasks consecutively on the same page, closes that page, and opens a new one in the same browser profile to verify both sets of attempts and the final XP. [Original vocabulary run](https://github.com/glojournal-cmyk/glojournal-cmyk.github.io/actions/runs/53183874359)

## Measured transitions

These are Windows Playwright observations in milliseconds from the continuation-repair checkpoint `619fcc9`. The larger Chromium and WebKit runs used different fixture sizes. Timings include a real UI tap and the app’s verified publication before feedback. The archive runs measure the full archive operation separately. Each table row is one session, and different workstation load limits comparisons. The final fallback checkpoint also completed both Chromium sessions at 3,500 records, under concurrent fault tests.

| Browser and history | Vocabulary | Entry | Submit to verified feedback median / p95 / max | Next median / p95 / max | Follow-up round |
| --- | --- | ---: | ---: | ---: | ---: |
| Chromium baseline, 3,500 raw | French | 1,259 | 237 / 522 / 566 | 87 / 105 / 835 | 835 |
| Chromium candidate, 3,500 raw | French | 1,332 | 285 / 330 / 487 | 86 / 100 / 119 | 85 |
| Chromium baseline, 3,500 raw | Latin | 1,024 | 241 / 338 / 499 | 82 / 94 / 715 | 715 |
| Chromium candidate, 3,500 raw | Latin | 1,034 | 290 / 302 / 303 | 86 / 94 / 95 | 89 |
| WebKit candidate, 20,000 compressed | French | 2,858 | 1,529 / 1,999 / 2,125 | 301 / 396 / 421 | 421 |
| WebKit candidate, 20,000 compressed | Latin | 1,777 | 1,523 / 2,374 / 2,394 | 305 / 464 / 524 | 299 |

The Chromium median submit took about 50 ms longer with durable first-input staging. In-app continuation saved about 0.6–0.75 seconds in these Chromium samples. Cold Home reached its 11 cards in 1.98 s on Chromium and 5.30 s on WebKit. WebKit Home return after a vocabulary finish took 1.97–2.01 s, with subsequent reopening at 1.71–2.02 s. The simulated foreground tests did not measure suspended iPad resumption.

After an injected second-transaction abort, the WebKit archive retry took 76.08 s with per-row reads and 39.29 s with insert-only writes for new IDs. Those are background archive timings for 2,565 rows. Bounded transactions remove the single 30-second write dependency. The aggregate archival work remains significant.

## French listening

The staged package verified all 446 ID mappings, 441 clip payloads and 23 previously modified recordings by digest. I used Dot’s two-model transcription evidence and made no human pronunciation assessment. The seven highest-priority unresolved questions below are held from new automatic Daily rotation and mixed Recovery allocation. Previously issued pins, original IDs, answer keys and audio remain readable.

- `fr-y8-gen-fv-19-0426-l-eps-listen`
- `fr-y8-gen-fv-19-0443-je-ne-comprends-rien-en-listen`
- `fr-y8-gen-fv-24-0476-mille-listen`
- `fr-y8-gen-fv-11-0318-mille-listen`
- `fr-y8-gen-fv-11-0313-quatre-vingt-un-listen`
- `fr-y8-gen-fv-25-0503-une-gomme-listen`
- `fr-y8-gen-fv-19-0441-je-suis-faible-en-listen`

All pre-existing exclusions remain in force, including the 118 disabled questions, the 88 unconfirmed Latin questions and the separate excluded bank. The approved Maths rotation, taught-content rules, marking keys and 72-hour Recovery entitlement were carried forward.

## Release and rollback

Use the candidate’s pinned-wrapper build only after the core workflows pass and the release owner has verified the branch tip. To pause issuance after activation, build the same source on a fresh pinned wrapper checkout using `python3 qa/p0-release/stage.py --continuity --pause`. Keep the same origin and reader so checked drafts, pending publication, archive manifests, new-format Daily plans and historical Recovery plans remain readable. The pause build disables new expanded issuance and new exposure ordering. The candidate-to-pause-to-candidate test on one synthetic origin recovered an interrupted award exactly once and retained the tested holdings.

After new-format records have been issued, roll back using the same-reader pause, reconcile outstanding writes, and keep existing student storage in place. The designated release owner controls deployment. This handover records local verification and the pending GitHub workflow gate.
