# Isolated review · no publication

Use the SHA at the tip of qa/garden-ux-575016a-20270102. The files at the repository root are NOT the independent application. Follow the isolated-capacity staging step including the pinned wrapper, validated ancestor, and GITHUB_SHA. Use a clean checkout for tests. Keep the served app on loopback, never a real origin. Nothing in this branch should be copied into a real learner profile. No deployment or migration step is included.

## Checkpoints

- a834ca4: baseline audit and viewport harness. No application changes.
- a85e84b / d4b30b2: contextual links & scoped styles; Daily Critical Regression 53253937481 and Isolated Capacity 53253937470. Improved layout, but a direct Recovery return could still fail intermittently.
- 9845c50: restore the open modal flags only while the corresponding dialog is alive. On the old build the trace captured hydration removing the Recovery-open class before the lazy component mounted. The old Chromium check failed 3 of 6, the first UX candidate 2 of 6. The fix ran 10/10 on both engines. This fixes presentation, not the Recovery ledger. Real return clicks on Due Review and French vocabulary now assert the selected date. Earlier tests went to the root directly.
- Follow-up: prevent the router from normalising a second slash during Back, and suppress the fallback rail only while all seven dedicated links exist. Reproduced duplicate Scholar rails in WebKit; the shell Home icon intercepted the visible custom link. Mobile Back and the Garden > Pet > Wardrobe > Home touch journey repeated on Chromium and WebKit. Verify installed iPad separately.

## Synthetic checks (Playwright 1.56.1 with bundled browsers)

Run from checkout after staging. Set SITE to the absolute staging/public path. No input data file is necessary. The harness uses synthetic days and the existing scoped fixture.

    node --test qa/ux/routes.test.cjs
    python3 qa/ux/dated.py
    export QA_DAY=2027-01-05
    for e in chromium webkit; do
      unset PROOF
      node qa/ux/sweep.mjs "$e" after
      node qa/ux/journeys.mjs "$e" after
      node qa/ux/free-probe.mjs "$e"
      node qa/ux/reentry.mjs "$e" 10
      export PROOF="$PWD/../proof/combined"
      mkdir -p "$PROOF/$e"
      node qa/continuity/loopback.mjs qa/ux/whole.mjs "$e"
      ONLY=y8-standard-a ONWARD=1 node qa/continuity/loopback.mjs qa/ux/day.mjs "$e"
      MATRIX_ENGINE="$e" ONLY=due-review,french-vocab node qa/continuity/loopback.mjs qa/ux/dated-generated.mjs
      MATRIX_ENGINE="$e" node qa/continuity/loopback.mjs qa/expansion/recover-time.mjs
      MATRIX_ENGINE="$e" node qa/continuity/loopback.mjs qa/expansion/extra-complete.mjs
      node qa/expansion/math-pair.mjs "$e" 3800 1
    done

Keep screenshots outside the checkout; dated-generated.mjs is generated, not a checked-in change to the upstream test. Use the independent HTML with correct text/javascript MIME for .mjs when interpreting scholar-marking-v8 (the original loopback helper otherwise returns octet-stream on baseline and candidate). Geometry summaries are heuristics, not accessibility certification. A card count alone is not a hydration barrier: log both initial and settled Maths completion, then verify on return and reload. Never grant completion from a click. Reuse this evidence only when the affected code is unchanged.
