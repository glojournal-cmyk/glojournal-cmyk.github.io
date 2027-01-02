## Tablet navigation review after e22cfb0

Same independent QA build. No changes to the formal question bank, answer keys, scoring, unlocks, receipts, XP or activation. The two expired November notices and permanent duplicate school shortcut were removed from the home panel. Assessment history stays on the existing navigation rail. A public link to the Study library is still intentional navigation. Standard Continue itself clears feedback; the automatic check also traces main-frame visits to /study. The intermittent real-device report is not proven fixed by this desktop test.

The fixed question footer had computed position relative and began 14 CSS px below the viewport. The former tests checked the header return rather than the rail. Standalone material without a rail now uses ordinary internal anchors; Recovery retains its own native nav. The mobile keyboard can temporarily hide the rail. Close or blur the editor to test restoration. Avoid adding navigation to import, install or emergency utilities.

With the independent clean staged app, Playwright 1.56.1, and absolute SITE pointing at staging/public, run for each e = chromium and webkit:

    node qa/ux/quests.mjs "$e"
    node qa/ux/rail.mjs "$e"
    node qa/ux/academy.mjs "$e"
    mkdir -p "../proof/standard/$e"
    GEOMETRY=1 QA_DAY=2027-01-05 ONLY=languages-standard,y8-standard-a,y8-standard-b PROOF="$PWD/../proof/standard" node qa/continuity/loopback.mjs qa/ux/day.mjs "$e"
    node qa/expansion/math-pair.mjs "$e" 3800 1

Use the original critical and capacity workflows as additional release gates. rail-server sets the correct MIME for the separate marking .mjs in the local test harness only. Screenshot files remain local. No public preview or deployment.

Follow-up: on 3f740b3 both CI engines caught an intercepted Continue in a resumed wrong Latin answer. A viewport-pinned rail was not sufficient: the old compact theme left the scrolling page too little bottom padding. Keep the rail and reserve an independent scrollport above it. Re-run qa/ipad-p0/sequence.mjs with full 3800 finish unchanged, plus the other CI gates. The tested Standard transitions did not independently reproduce a redirect to Study.

A long graph made all six options fall below the visible area on one historical Maths question. Wide layouts now put plot and choices side by side. Run node qa/ux/one-screen.mjs "$e" 3800 1 for a geometry check with exactly matched records after reopen; this is additional to the original math-pair.mjs check, not a substitute for it.
