# Compatibility data format

Green (verified) means a reviewed Super Duper Android run reached an
interactive start screen, a menu or gameplay without a known unresolved
problem. A logo or loading screen alone is insufficient. Report the furthest
confirmed step. Untested features and incomplete playthroughs do not prevent
green. Keep numeric ratings and historical reports independent. When a bug
is observed or reported, update the affected version to issues (minor),
partial (major) or blocked as appropriate and record the symptom. Restore
green after a successful retest of that path. Use androidBundleVersions only
for documented CFBundleVersion values of the same tested release.

The catalogue follows the AppDB hierarchy: **app → version → report**.

- `data/index.json` is the Android catalogue index used by the web site.
- `data/source/touchhle/apps/<id>.json` holds imported app metadata, versions
  and Android-only touchHLE reference reports.
- `data/source/community/*.json` records reviewed launch evidence from other
  emulator communities. These records never change the Super Duper result or
  rating. Exact-version observations may provide a conservative black, red or
  yellow fallback badge in the Android launcher; they can never produce green.
- `data/games/<bundle-id>/<version>.json` holds a version-specific Super Duper
  Android test record. Moderator-approved Telegram observations are stored in
  its `reviewedUserReports` list.
- `data/profiles/<profile-id>.json` contains a reusable recommended profile.
- `schema/game-report.schema.json` documents a Super Duper game record.

Do not infer that an untested IPA revision has the same result. Use `unknown`,
`partial`, `verified`, `issues`, or `blocked` for a milestone and explain
non-obvious results in `notes`. A numeric `androidRating` uses the five-star
AppDB scale and may only be set for a tested Super Duper build.

Community evidence may be attached to a catalogue page only when the app title
is unambiguous. An unknown IPA revision or bundle identifier must remain null
and be shown as unresolved. Ambiguous app identities stay in the source queue
with a null `catalogueId`. Do not publish participant names, copied chat
screenshots or IPA files.

Community evidence uses five conservative outcomes: `launch-failed`,
`launch-confirmed`, `gameplay-blocked`, `gameplay-with-issues`, and
`gameplay-confirmed`. A forum claim never changes the Super Duper status or
rating. Preserve a public permalink to the exact post and paraphrase the
observation instead of copying its text or publishing participant names.

## Local validation and site build

Requires Node.js 20 or newer:

```sh
node compatibility-db/scripts/validate.mjs
node compatibility-db/scripts/build-pages.mjs
```

The generated static site is written to `compatibility-db/dist/`. GitHub Actions
validates the records and publishes this directory to GitHub Pages.

Published app details use directory-style URLs such as
`/game/?id=touchhle-139`. The legacy `/game.html?id=...` route is retained only
as a redirect so existing links do not break. During the build, reviewed files
from `data/games/` are merged into the published catalogue and into the compact
`data/android-index.json` endpoint consumed by the Android launcher. The source
catalogue remains generated data and does not need to be edited for every test.
That compact endpoint also contains exact-version touchHLE/community fallback
evidence. Rating 1 maps to black, ratings 2–3 to red and ratings 4–5 to yellow;
only a reviewed Super Duper `verified` result is green.

## Reporting rules

- Identify a game by its iOS bundle identifier and `CFBundleVersion`.
- Include the Android device/GPU, app build, active profile and observed
  milestones in a contribution.
- Do not upload the IPA, decrypted assets, account tokens, save data, or logs
  containing private paths or personal data.
- **Submit Android report** opens the form on this compatibility site. The
  form sends the game identity, observed result and optional screenshot to the
  Super Duper server, which creates a draft GitHub Pull Request for review.
  The report enters the published catalogue only after a maintainer merges it.
  Contributors do not need a GitHub account; repository credentials remain on
  the server, never in this site or the Android APK.
- The Android app may prepare a prefilled report, but it should open this same
  form rather than create a separate GitHub Issue or report database entry.
  Historical reports remain available for manual reconciliation.
- Do not add screenshots copied from another compatibility database. Screens
  from an app remain the copyright of that app's rightsholders.

## Importing the touchHLE AppDB catalogue

Run the following command with Node.js 20 or newer:

```sh
node compatibility-db/scripts/import-touchhle.mjs
```

The importer reads public AppDB pages, writes one source record per app, and
keeps only reports whose operating system is Android. It does not download or
mirror source screenshots. Use `--refresh` to refetch cached pages and
`--concurrency=8` to set request parallelism. The resulting data requires the
attribution in [`../ATTRIBUTION.md`](../ATTRIBUTION.md).

## Finding legal test copies

`find-ipaarchive-candidates.mjs` searches the public metadata in Internet
Archive's `ipaarchive` collection for titles from the compatibility catalogue:

```sh
node compatibility-db/scripts/find-ipaarchive-candidates.mjs --limit=12
node compatibility-db/scripts/find-ipaarchive-candidates.mjs --title="Orions"
```

It writes an ignored metadata queue to `.cache/ipaarchive/candidates.json`.
The result only links to archive item pages; it does not download IPA files,
does not publish download links in the catalogue and does not prove that a
candidate is the same application. Before any test, verify `CFBundleIdentifier`
and `CFBundleVersion` from an IPA you are legally entitled to use. Never commit
an IPA, decrypted assets, account data or a game screenshot you do not own.
