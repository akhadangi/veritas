# VERITAS — Impact Lab

**Beyond the h-index.** Scientific impact is a trajectory, not a score.

VERITAS is a Manifest V3 Chrome extension that adds a research analytics dashboard to Google Scholar. This repository contains the full source of the **v0.12.2 beta**, matching the Chrome Web Store submission package. No build step is needed to run it unpacked.

**Author:** Afshin Khadangi · [Website](https://verischolar.github.io/) · [Personal website](https://afshin.xyz) · [Contact](mailto:afshin.khadangi@gmail.com)

## Features

- V-index: an age-adjusted h-style citation-rate indicator, with precedent in Fassin's average citation h-index.
- Citation Momentum Index (CMI), annual citation velocity, growth, acceleration and jerk.
- Annual, 3-, 5-, 10-year and career acceleration spectra; regression and descriptive trend curves.
- Publication portfolio, concentration, effective publication breadth and historical snapshots.
- Citation independence analysis, author-overlap chart, separate strict classifications, evidence coverage and conditional bounds.
- Optional SerpApi retrieval and intelligent author recovery with user-controlled request budgets, local caching, and retry diagnostics.
- Native capture of Scholar citation result pages visited by the user; JSON export; typeset methodology.

## Install from source

1. Download or clone this repository, then extract it if needed.
2. Open `chrome://extensions/` in Chrome and enable **Developer mode**.
3. Click **Load unpacked** and select the directory containing `manifest.json`.
4. Open any Google Scholar researcher profile. The dashboard appears automatically.

The core dashboard requires no API key. For optional automated API analysis, use **Independence → API settings**, provide your own SerpApi key, grant optional host permission, and authorize a bounded retrieval or recovery job. Native capture in this release is user-driven; it does not automatically traverse Scholar pages.

If upgrading an unpacked installation, first export your research data and back up your existing extension. Keep the same extension folder path and reload it; different extension IDs have separate storage.

## Documentation

- [User guide](USER-GUIDE.md): installation, metrics, citation capture and author recovery.
- [Mathematical methodology](METHODOLOGY.md): definitions, assumptions and interpretations.
- [Testing](TESTING.md): reproducibility and validation limitations.
- [Privacy policy](https://verischolar.github.io/privacy/).

## Development and testing

The extension uses plain JavaScript, HTML and CSS. Runtime source files and `manifest.json` are in the repository root; `icons/` contains the extension icons. Node.js is needed only for algorithm tests. Python and Playwright are needed only for optional browser fixtures.

Run all nine Node test suites (313 assertions):

```sh
for test in tests/*.test.cjs; do node "$test" || exit 1; done
```

To reproduce the runtime-only ZIP for Chrome Web Store upload:

```sh
python3 scripts/build_store.py
```

The build script includes only the 22 runtime files, with `manifest.json` at the archive root. It does not include tests, documentation, personal research data, or credentials.

## Scientific limitations

VERITAS provides experimental, descriptive indicators, not a measure of research quality or a determination of misconduct. Incomplete author metadata, namesakes, duplicate versions, missing years, field differences and incomplete coverage can affect results. Citation relationships are not the same as unique citing works. The name-overlap chart ignores truncation and missing years for its visual comparison; no visible match does not establish independence. Strict VII and the independent metrics use the conservative classification, separately. Publication-version deduplication remains an outstanding limitation in v0.12.2.

## Privacy and external services

The core analysis is local. Optional SerpApi requests send the user's own API credential and necessary scholarly search parameters to that provider. Keys are not bundled, not included in research exports, and are not encrypted at rest by the extension. See the privacy policy and provider terms. Review applicable permissions and provider distribution terms before redistributing the integration. No affiliation with Google, Google Scholar or SerpApi is implied.

## Repository and licensing

Project: <https://github.com/akhadangi/veritas>.

The source is intended for public inspection and reproducibility. No redistribution or modification license has been selected in this package; public access alone does not grant an open-source license. The author should select and add a license if those permissions are intended.
