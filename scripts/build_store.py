#!/usr/bin/env python3
"""Package the exact v0.12.2 runtime file set for Chrome Web Store upload."""
from pathlib import Path
import json
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
FILES = (
    'api-settings.css', 'api-settings.html', 'api-settings.js', 'authors.js',
    'citation-page.js', 'dynamics.js', 'impact.js', 'independence.js',
    'manifest.json', 'methodology.js', 'metrics.js', 'popup.html', 'popup.js',
    'reader.js', 'serp-engine.js', 'serp-ui.js', 'serp-worker.js', 'trend.js',
    'icons/128.png', 'icons/16.png', 'icons/32.png', 'icons/48.png',
)

def main():
    version = json.loads((ROOT / 'manifest.json').read_text(encoding='utf-8'))['version']
    out = ROOT / 'dist' / f'VERITAS-v{version}-Chrome-Web-Store.zip'
    out.parent.mkdir(exist_ok=True)
    with ZipFile(out, 'w', compression=ZIP_DEFLATED) as z:
        for name in FILES:
            z.write(ROOT / name, name)
    with ZipFile(out) as z:
        assert z.testzip() is None
        assert set(z.namelist()) == set(FILES)
    print(out)

if __name__ == '__main__':
    main()
