# VERITAS v0.12.2 — Testing

## Algorithm tests

Run from the repository root with Node.js:

```sh
for test in tests/*.test.cjs; do node "$test" || exit 1; done
```

| Suite | Assertions |
| --- | ---: |
| Metrics | 26 |
| Trend / V-index and sparse cohort regression | 23 |
| Dynamics | 107 |
| Independence | 44 |
| SerpApi normalization and planning | 40 |
| Author evidence diagnostics | 25 |
| Cite / BibTeX recovery | 27 |
| Retry, year recovery and cache handling | 13 |
| Name-only pie chart | 8 |
| **Total** | **313** |

All nine suites passed in a fresh run while preparing this repository package. The tests use synthetic records and a bibliographic regression fixture based on publicly available publication metadata. No private research exports or live API credentials are required.

## Browser fixtures

Install Python Playwright (`python3 -m pip install playwright`) and Chromium. The fixtures currently expect the executable at `/usr/bin/chromium`; adapt that path for your operating system if needed.

```sh
python3 tests/browser_fixture.py
python3 tests/independence_browser.py
python3 tests/serp_browser.py
```

These exercise dashboard rendering and mathematical methodology, simulated citation capture, author imports, API budgets, cached search reuse, author recovery, retries and diagnostic exports. Chrome messaging, storage, IndexedDB and provider responses are mocked where appropriate. They are not end-to-end live Chrome/Scholar tests. Fixtures may create screenshots in the working directory.

## Scope

The store runtime files are unchanged from the v0.12.2 beta submission archive. The repository build script packages only those files. Scientific validity, field normalization, author identity and complete citation coverage are not established by passing software tests. Live provider and browser compatibility require separate testing. The known cross-version publication deduplication limitation remains.
