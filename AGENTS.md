# Ancestral releases

Start with `git switch master && git pull --ff-only origin master`. Keep older branches intact. Never force-push, copy a stale tree onto a new parent, or discard someone else's edits. Work in a separate checkout when another task uses the same index.

In a hosted workspace with a custom `SSL_CERT_FILE` and no `GIT_SSL_CAINFO`, run `export GIT_SSL_CAINFO="$SSL_CERT_FILE"` before pulling. Keep certificate verification enabled.

After integrating the feature, run `python3 release/bump.py minor --note "Short player-facing summary"`. A feature checkpoint counts as a feature release. Use `patch` for fixes and reserve `major` for intentional incompatible changes. The command fetches master again and fast-forwards before choosing the version. Include both native counters and the generated `app/src/main/assets/ancestral-checkpoint.json`.

Review the staged diff and run focused checks. Both push paths and both hosted builds check native asset routes against the exact Git tree before packaging. Push as soon as those pass.

- With Git, commit the release, then run `python3 release/sync.py push`. The command fetches master, checks ancestry and the release contents, and pushes the verified commit by fast-forward.
- With the GitHub connector, stage the intended changes and run `python3 release/sync.py staged`. Use its exact base tree and parent. Verify the new GitHub tree SHA equals the printed staged tree SHA. Call `update_ref` on master with `expected_sha` equal to that parent and `force=false`.
- If master advances, preserve the work, fetch again and integrate the actual feature diff onto the new tip. Resolve overlaps with both sets of changes in view. Recompute version fields and the checkpoint note from the integrated base and repeat the affected checks. Never retry by changing only the parent or version. Receipt-only arrivals can fast-forward without redoing a bump.
- If a file exactly matches an older version again, check for lost changes. For each intentional restoration, include a `Reviewed-Restore: relative/path` trailer in the commit message after a blank line. In the connector flow also pass `--reviewed-restore relative/path` to `staged`. This acknowledgement cannot waive ancestry or counter checks.

Compare the three fields numerically. After 0.99.0 the next feature release is 0.100.0. The field width has no special meaning. Keep the Android and Apple build counters increasing independently. The web version comes from the Apple marketing version.

Run `python3 tests/release-version.py` to check version changes. For changes to release tooling, run `python3 tests/release-sync.py` to simulate overlapping releases in temporary clones.

Use focused checks for normal releases. Opt into broader CI tests with `[regression]`, `[emulator]` or `[simulator]` in the release commit message.

Immediately after pushing a release to `origin/master`, update `.github/ancestral-source.txt` on `thedynamiclinker/thedynamiclinker.com` master with the exact 40-character release SHA and a trailing newline. Fetch first, confirm the release is still the tip of Ancestral master, and push only the marker by fast-forward. Never force-push. Skip receipt-only commits. Scheduled publishing remains the fallback.

Keep one current Ancestral download on each of CEO and COO. Verify the live signed package on both hosts and the current Update All entry without waiting for a separate versioned archive. Refresh master before recording the matching Android receipt. If a newer release already won the race, verify that release and keep its receipt.

## One game across platforms

Put game logic, assets and new app registrations in the shared mobile tree.
Linux and the browser use the same ios-web/build.py output. Keep input and
layout adaptations in ios-web/desktop.js and desktop.css. Add a browser
implementation or an explicit hardware fallback when extending a native
interface. Update tests/asset-routes.py after reviewing that boundary.

Build both Linux targets on each release. Run python3 tests/desktop-web.py
and make -C desktop check for input changes. See desktop/README.md for Nix
pin refreshes. Keep ix/logos unchanged and Ancestral opt-in.
