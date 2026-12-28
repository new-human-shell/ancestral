"""Launch the same packaged script groups as the native WKWebView."""
import importlib.util
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)
root = Path(__file__).resolve().parents[1]


def test_launch(browser, assets):
    farm.URL = (assets / "index.html").as_uri()
    page, errors = farm.household(browser, 10, 30)
    loaded = page.evaluate("Array.from(document.scripts, s=>s.src.split('/').pop())")
    assert loaded == ['homestead.js', 'app.js'], loaded
    assert page.locator('#farm-settings').is_visible()
    farm.walk(page, 'portal', 'town', 'town')
    farm.walk(page, 'look', 'bus', 'modal')
    for key in ('ride', 'ride', 'station'):
        farm.click(page, f'[data-choice="{key}"]')
    assert farm.data(page)['area'] == 'row-square'
    page.reload()
    page.clock.run_for(380)
    assert page.locator('#farm-settings').is_visible()
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        assets = Path(tmp) / 'Homestead'
        shutil.copytree(root / 'app/src/main/assets', assets)
        subprocess.run([sys.executable, root / 'ios/scripts/combine.py', assets], check=True)
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            test_launch(browser, assets)
    print('Combined native scripts passed startup, station travel and reload.')
