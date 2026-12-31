# Ancestral releases

Start from the latest `origin/master` and push releases to `master`. Keep older branches intact.

For a new player-facing feature, run `python3 release/bump.py minor`. A feature checkpoint counts as a feature release. For a fixes-only release use `python3 release/bump.py patch`. Reserve a major bump for an intentional incompatible change.

Push focused player-facing changes as soon as they work. Include a short player-facing summary with `--note` and the generated `app/src/main/assets/ancestral-checkpoint.json` in a release. Keep one current Ancestral download on each of CEO and COO. Verify the live signed package and the current Update All entry without waiting for a separate versioned archive.

Compare the three fields numerically. After 0.99.0 the next feature release is 0.100.0. The field width has no special meaning. Keep the Android and Apple build counters increasing independently. The web version comes from the Apple marketing version.

Run `python3 tests/release-version.py` to check version changes. Keep the published Android receipt tied to the package verified on the download hosts.

Use focused checks for normal releases. Opt into broader CI tests with `[regression]`, `[emulator]` or `[simulator]` in the release commit message.

Immediately after pushing a release to `origin/master`, update `.github/ancestral-source.txt` on `thedynamiclinker/thedynamiclinker.com` master with the exact 40-character release SHA and a trailing newline. Fetch first, confirm the release is still the tip of Ancestral master, and push only the marker by fast-forward. Never force-push. Skip receipt-only commits. Scheduled publishing remains the fallback.
