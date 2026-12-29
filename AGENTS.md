# Ancestral releases

For a new player-facing feature, run `python3 release/bump.py minor`. A feature checkpoint counts as a feature release. For a fixes-only release use `python3 release/bump.py patch`. Reserve a major bump for an intentional incompatible change.

Compare the three fields numerically. After 0.99.0 the next feature release is 0.100.0. The field width has no special meaning. Keep the Android and Apple build counters increasing independently. The web version comes from the Apple marketing version.

Run `python3 tests/release-version.py` to check version changes. Keep the published Android receipt tied to the package verified on the download hosts.
