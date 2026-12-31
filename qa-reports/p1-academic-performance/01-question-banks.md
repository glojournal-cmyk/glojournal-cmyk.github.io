# Question-bank audit

**Baseline** a145, commit `d4cd40cf907a4a93945c175657c9d98ae90049eb`. The forward-looking simulations start on 5 January 2027. Counts cover the curriculum catalogue, both school overlays, the published assessment collections, vocabulary indices and generators, Higher Maths, published written Maths banks and standalone Physics. There were no unresolved curriculum catalogue files. No student records were read.

## Inventory and classification

| Subject | IDs in audited sources | Available route IDs | Current Daily candidates | Manual route IDs | Manual outside confirmed Daily paths | Recorded families |
|---|---:|---:|---:|---:|---:|---:|
| Biology | 2,393 | 2,393 | 1,195 | 2,356 | 1,198 | 1,174 |
| Chemistry | 1,953 | 1,866 | 430 | 1,866 | 1,436 | 760 |
| English | 148 | 148 | 0 | 148 | 148 | 148 |
| French | 8,577 | 7,543 | 5,633 | 6,736 | 1,910 | 4,118 |
| Latin | 5,580 | 5,580 | 3,142 | 4,964 | 2,438 | 2,701 |
| Maths | 935 | 900 | 150 | 700 | 550 | 482 |
| Physics | 2,045 | 2,045 | 560 | 2,035 | 1,485 | 1,062 |

Counts are distinct question IDs within a subject. Available route IDs combine practice-visible rows in enabled topics, standalone material and identified Daily routes. The Maths total includes 200 Word Paper IDs on dated assignments, plus 500 written and 200 revised Higher MC items. Another 35 legacy Maths IDs appear under their historical release. English assessment material mirrors 104 curriculum IDs. A published assessment JSON counts as bank supply, and route reachability and Academic QA status remain separate fields. Preview, disabled and ordinary-only flags are retained in the accompanying inventory. For example, curriculum sources contain 411 French preview IDs and 863 disabled French IDs, including records that occur in more than one source or state.

Current Daily candidates are the union of renderable approved or released IDs, certified Year 8 legacy source IDs, and formal vocabulary variants. This union measures route supply before topic choice, task scope, history, eligibility date and reservations. The 90-day forecast below measures actual choices under two synthetic histories. The separate legacy Year 9 topic-candidate sheet records a further structural opportunity set. Manual outside confirmed paths is therefore the best available restrictive-use estimate for those legacy topics. For vocabulary, a word and its directions are counted once in diversity and separately in the ID counts. Recorded families use authored concept IDs, source IDs or one ID per item where semantic tagging is absent.

## Subject findings

| Subject | Exact duplicate groups | Numeric shell candidates | Shared-family groups | Published difficulty codes 1 / 2 / 3 / 4 / 5 |
|---|---:|---:|---:|---|
| Biology | 27 | 10 | 446 | 582 / 1,511 / 124 / 20 / 0 |
| Chemistry | 22 | 17 | 386 | 68 / 1,268 / 223 / 129 / 8 |
| English | 0 | 0 | 0 | 0 / 71 / 45 / 32 / 0 |
| French | 160 | — | 967 | 1,825 / 3,994 / 615 / 201 / 20 |
| Latin | 3 | — | 1,227 | 1,860 / 2,280 / 582 / 65 / 0 |
| Maths | 0 | 108 | 42 | See independent Maths review |
| Physics | 26 | 26 | 279 | 62 / 1,255 / 344 / 168 / 51 |

Exact groups match normalised prompt, visible stimulus and answer evidence. A shared family can be deliberately written as recall, translation, multiple choice and spelling variants. Numeric shell groups identify candidates for editorial review, including authentic scaffold progressions. They replace numbers with placeholders and are kept out of the exact-duplicate count. The inventory separately lists 479 same-ID prompt or answer differences, many across assessment-to-curriculum adaptations. Inspect revisions and scope before consolidating an ID. Difficulty codes are author metadata within each bank. The JSON and CSV preserve marks, labels, formats and unlabelled items separately. Only the 150 Maths grades are a new, item-level difficulty judgment. The 500 written Maths items are labelled 280 skill, 60 foundation, 80 standard, 22 challenge and 58 extension.

The independent prompt-and-format screen below complements the published labels. It classifies every available source ID by visible demand cues, including reasoning verbs and extended format, quantitative/application tasks, and conventional recall and recognition. A short multiple-choice stem can still require substantial inference, so use this screen to prioritise human re-review. The topic file records the same screen for every topic.

| Subject | Recall or recognition | Application or interpretation | Extended reasoning | Insufficient cues |
|---|---:|---:|---:|---:|
| Biology | 1,704 | 287 | 33 | 369 |
| Chemistry | 1,246 | 313 | 51 | 256 |
| English | 110 | 3 | 10 | 25 |
| French | 5,453 | 1,922 | 31 | 137 |
| Latin | 4,707 | 542 | 3 | 328 |
| Physics | 1,146 | 527 | 86 | 286 |

Visible reasoning cues occur on seven Biology, 11 Chemistry and 25 Physics IDs within the identified Daily candidates. Languages' Daily candidates are dominated by recall, recognition and application formats. This lends weight to expanding approved response and reasoning families in addition to widening topic scope.

- **Biology.** Year 8 certified supply has 576 resolved concept groups across 37 topics. Twenty-seven reach 10 groups and two reach 20. Mixed Year 8 grows from 17 ordinary to 33 Mastery families. Year 9 has 50 renderable mixed families across seven topics, mapping to 87 IDs. Cell structure and food tests have large source counts. Prior QA for short answers, marking points and open responses is a better basis for widening coverage than counts alone.
- **Chemistry.** Three of eight Year 8 certified topics reach 10 and all three reach 20. Mixed Year 8 has 27 ordinary and 35 Mastery families. Year 9 has 91 families across five approved mixed topics. C1, C3 and C4 alone are large practice pools, but mixed eligibility depends on the reviewed ID and supported response. Prioritise practical reasoning, graph interpretation and applied calculations when approving additional families.
- **English.** All 148 IDs are in manual practice or assessment. English has no Daily task in this release. Its bank includes 82 typed-equivalent, 35 mark-point, 22 multiple-choice and nine extended-response items. The one-ID-per-family convention makes the family count an upper bound for semantic diversity.
- **French.** The 4,610 certified Year 8 IDs represent 1,763 groups. Mixed grammar has 112 Year 8 families across eight topics and 216 Year 9 families across three. There are 714 vocabulary identities across 1,393 variants. French has the largest number of same-content matches. Group direction, spelling, and recognition variants when counting lexical novelty. Keep whole sentences, tense operations and dialogue preparation in the separately reviewed grammar/application routes.
- **Latin.** The 2,502 certified Year 8 IDs represent 847 groups. Mixed grammar has 110 Year 8 families, with 121 ID variants, and 24 Year 9 families concentrated in one approved topic. There are 524 vocabulary identities across 1,223 variants. Large verb and declension banks contain repeated paradigms. Prioritise additional approved families in contextual morphology, syntax and short comprehension over extra forms of a single paradigm.
- **Maths.** The 150 approved Higher MCs are the only forward pinned supply from 5 January. The 15-day schedule issues two from each topic and repeats the complete set after 15 calendar days. The separately dated 200 Word Paper questions ran from 16 December to 4 January. Manual practice has 700 IDs. The difficulty report identifies only one Grade 9 Graphs item and 14 Grade 9 items overall.
- **Physics.** Three of 13 certified Year 8 topics reach 10 and those three reach 20. Mixed Year 8 has 16 ordinary and 32 Mastery families. Year 9 has 55 mixed families across 16 topics, including 46 eligible Thermal Workbook items. Thermal has 120 workbook and 33 mock items. The remaining Workbook and mock questions support standalone study, including written and drawing work. Existing Physics QA supports preserving the distinction between machine-checkable, written and graph items.

## All Daily tasks

The following results use the actual planner for 90 dates. The second profile submits synthetic pinned attempts with occasional errors and due dates, retaining plan history. Results describe issuance only. Exact question gaps are days between identical pinned IDs in the same task. First repeat day is numbered from 1. A lack of submitted answers can reproduce an unchanged set even when ample supply exists.

| Daily task | Quota | Synthetic completed-pin profile, unique IDs | First repeat day | Minimum / median gap | Confirmed supply rule |
|---|---:|---:|---:|---:|---|
| French Vocab | 30 correct | 714 eligible words | ~2.2 | See vocabulary simulation | Language-wide word identity, one per sitting |
| Latin Vocab | 30 correct | 524 eligible words | ~2.1 | See vocabulary simulation | Language-wide word identity, one per sitting |
| Languages Standard | 5 Latin + 5 French | 195 | 6 | 4 / 9 | Each section uses its own approved pool |
| Standard A | 10 | 155 | 5 | 1 / 7 | Year 8 scope, with a same-subject mixed pool where supported |
| Standard B | 10 | 352 | 3 | 1 / 15 | Year 9 scope, including the Workbook rotation |
| Mastery A | 20 | 329 | 6 | 1 / 7 | 20 distinct families for ordinary mixed issuance |
| Mastery B | 20 | 322 | 5 | 1 / 8 | 20 distinct families and competing task demand |
| Weakness Review | 10 | 308 | 5 | 1 / 13 | Wrong evidence raises priority in mixed issuance |
| Due Review | 10 nominal | 322 | 8 | 2 / 12 | Due evidence raises priority, with separate scheduled Year 8 recall paths |
| Year 9 Light | 15 | 402 | 6 | 1 / 10 | Year 9 subject scope; published legacy route can remain where mixed issuance is unavailable |
| Maths Daily | 10 | 150 | 16 | 15 / 15 | Immutable schedule |

Neither synthetic profile had an issuance block or a same-sitting duplicate. Without answers, the two grammar sections carried the same initial set into day two, and Standard B first repeated on day three. Those profiles use an empty reservation set and do not model how quickly a real learner completes or retries a sitting. The vocabulary row uses separate 30-presentation simulations. The theoretical coverage floors for non-repeating sets are 24 French and 18 Latin days.

## Confirmed constraints and shortages

- Biology and Physics have 17 and 16 ordinary mixed Year 8 families, respectively. With a single 10-slot task they can each support one fully distinct sitting before a second full sitting needs some repeats. Chemistry can support two. The Mastery supplements bring the Year 8 counts to 33, 35 and 32. Each is below the 40 families needed for two full 20-slot sittings without reuse.
- Latin's 24 mixed Year 9 families cover one 15-slot Light sitting and most of a second. French's 216 are concentrated in three topics. A large item count therefore understates the risk of reviewing the same material repeatedly.
- The strict one-topic selector requires five approved families per language or ten for Standard B. It can exclude a small approved topic even where safe same-subject aggregate supply exists. The a145 mixed route already provides an alternative where its scope resolves.
- A correct attempt on one variant can remove the whole approved concept from the fresh-only pool. That is reasonable for equivalent prompts. The same rule can hide a documented progression from recognition to unaided production when both use one family ID. Separate academic objectives before changing eligibility.
- Mixed review prefers due or wrong items and can fill from other reviewed material. A card can therefore be issuable even if the preferred review pool is empty. Keep review demand separate from generic supply in reporting. Activity in another slot can change the repeat gap, so the forecast also reports each profile's realised IDs.
- English exclusion and the current review-only, unsupported marker, preview, original-receipt, and instruction-scope gates are deliberate boundaries. None was overridden.

## Suspected problems and next checks

- Some matching ID pairs contain minor wording or formatting adaptations. Compare accepted answers, source lesson and marking semantics before declaring a true collision. Use the row evidence to prioritise the most consequential 479 candidates.
- A topic's enabled count can conceal preview-only formats, tightly repeated templates or a smaller independent family count. The legacy Year 9 Light catalogue still uses an enabled-count threshold. Validate topic-by-topic renderable supply before replacing the threshold with a family count.
- Singleton concept IDs in large school and assessment bundles may overstate semantic variety and understatement is also possible when variants target progressively harder reasoning. The confirmed Maths method families and the existing non-Maths QA give a starting point for hand review.

The machine ledger supplies all topic rows, exact and candidate duplicate groups, per-ID route admission, archival counts, task traces and the explicit gate screen. [Topic inventory](bank-topics.csv) · [Full audit ledger](bank-inventory.json)

Prior review evidence reused includes [Daily academic allowlists](../daily-v3-academic-20261122.md), [592-group reconciliation](../remaining-592-group-baseline-20261129.json), [assessment adjudications](../../assessment/ACADEMIC-CONTENT-QA-2026-11-14.md), [Year 8 supply certification](../../docs/question-supply-release-20261111.md), and [Physics workbook rules](../../assets/physics-stage9c-rules.js).
