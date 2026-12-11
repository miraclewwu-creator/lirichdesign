# Lirich Studio release approval gate

This is a **read-only** release check; it does not deploy, merge, edit site content, or grant approval. It runs with Python 3 and Git.

1. Freeze the currently live commit and exact release candidate. Run `make_plan.py` to produce a **draft** manifest. Add explicit `--forbid` entries for non-public drafts. Inspect the file set, destination and fragment for the desktop and mobile links, and the corresponding visual/content preview. A candidate-generated plan is not evidence of approval.
2. The release owner approves the exact base, candidate SHA and manifest. Hold the approved manifest independently of the change under review. Do not let the candidate replace the manifest, or run its copy of the gate. If any bytes or the base change, obtain fresh approval.
3. Run the trusted copy of the checker with the live base and the intended candidate (not an unrelated preview branch):

       python3 release-check/check.py --repo . \
         --base "$LIVE_SHA" --candidate "$CANDIDATE_SHA" \
         --approved-manifest "$OWNER_APPROVED_MANIFEST"

4. Only continue on exit 0. Publish the exact tree checked (an eventual squash/merge must be verified to match the approved tree); then check the live coverage, URL paths and fragments. Archive the approved manifest, comparison report, and the actual deployment ID.

The verifier compares the pinned candidate and base, exact changed paths, blob IDs and file modes (including added/deleted HTML, scripts, media and configuration), separate desktop/mobile nav links, destination files and anchor IDs, and forbidden public paths, even if the HTML says `noindex`. It is not a visual/browser test or proof of a GitHub approval. This checkout has a static Pages site; without a mandatory GitHub rule or a protected deploy workflow, a direct push/merge can still bypass a local check.

## Regression test

       python3 release-check/replay.py --repo .

The historical fixture freezes the known corrected release #8, reads its Git tree as the historical good case, and declares the three public routes independently of the candidate. It also replays #7, checks a wrong layout of links even when the comparison SHA is deliberately aligned, tests a stale base and rejects a missing manifest. This is not valid approval for any new release.

## Production activation

Keep this change on a review branch until authorized. For mandatory enforcement, place the check before publishing and ensure the author cannot approve their own manifest; require the owner approval on the exact revision, lock direct main pushes/bypasses, and verify the candidate actually uploaded is the one checked. Do not switch Pages source, alter branch rules or change live routing in this PR.
