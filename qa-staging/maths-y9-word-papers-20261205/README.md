# Year 9 Word papers → Maths Daily (16 Dec 2026 – 4 Jan 2027)

- **Bank:** `assets/math-study/y9-word-papers-bank-20261205.js`. It holds 200 items: Quadratic expressions 1–100 and Non-linear graphs 1–100. These are the corrected versions from 5 Dec 2026, with diagrams in `assets/math-study/y9-word-papers-20261205/`.
- **Rotation:** `assets/math-study/y9-word-papers-daily-20261216.js`. It has 20 fixed sets of 10 questions and is pinned to the bank by SHA-256. Each day has 5 quadratics and 5 non-linear items, including exactly one six-panel "Graph A–F" item. No answer letter appears more than twice in a day.
- **Wiring:** `assets/math-study/higher-daily-20261125.js` checks the existing 1–15 Dec rotation first, then this rotation, then the legacy rotation. The release id is `y9-word-papers-200-20261216`, the pass mark is 9/10, and only the first answer counts. The player is `study/maths/higher-practice/practice.js`, which renders through `y9-word-papers-render-20261205.js`.
- **Approval:** `approval-20261206.json` records that the owner accepted all 200 items (option A), including the 79 Extension items, as OWNER_ACCEPTED_FOR_YEAR9. Academic QA was done by Grok Bot on 5 Dec 2026.
- **Per-item records:** `records.json` holds each item's grade estimate, Extension flag, taught status, eligibility and Daily date. 142 items are below the previous G7+ estimate rule; the owner accepted them anyway, and the honest estimates are kept.
- **Corrections:** `corrections-log.xlsx`.
- **Tests:** `tests/y9-word-papers-daily-20261216.mjs` (node) and `tests/y9-word-papers-browser-20261216.mjs` (Chromium + WebKit).
