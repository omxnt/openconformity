# Release

This document is the release procedure, the steps from a develop branch that holds the release to a published release with its offline copy and the live software checked. It is followed in order at each release and changed when a step changes. The checks a commit passes on the way are in `docs/security.md` under CT-30, and the reviews made at a release are in `tests/manual.md`.

## 1. Procedure

1. Bump `VERSION` in `app/modules/version.js` in a commit of its own.
2. Paste the release's entry at the top of `CHANGELOG.md`, in the Keep a Changelog form, with the compare link at the foot.
3. Run the suite with `./run.sh` and the drives with `python3 drives.py` from `tests`, and every file and every drive passes.
4. Push develop and wait for the check on the Actions tab to show green on that commit.
5. Fast-forward main to develop and push it, which the rule on main accepts because the commit already passed.
6. Tag the commit as an annotated tag named `v` and the version, and push the tag.
7. Open the draft release the workflow made for the tag, with the zip of `app/` already attached, paste the changelog entry without its heading, add the contributing line, and publish it as a full release.
8. Download the asset, unzip it, and compare the folder with `app/` at the tag, file for file.
9. Fetch every file under `app/` and `site/` from the hosts and compare each with the tag, byte for byte.
10. Read the response headers of both hosts against `app/_headers` and `site/_headers`, and read `security.txt` on both, renewing its expiry if the year has turned.
11. Load both pages in a browser and check the console shows nothing.
12. Close the milestone and move what it still holds to the next one.

## 2. References

| No. | Reference | Link |
|---|---|---|
| [1] | Keep a Changelog 1.1.0 | https://keepachangelog.com/en/1.1.0/ |
| [2] | Semantic Versioning 2.0.0 | https://semver.org/spec/v2.0.0.html |
