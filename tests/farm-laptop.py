"""Real WebView-asset smoke test for the tabletop computer."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
import importlib.util
spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    p,errors=farm.household(b,14,0)
    farm.walk(p,'portal','town','town')
    farm.walk(p,'portal','panera','panera')
    farm.walk(p,'work','work','work')
    farm.click(p,'#farm-action')
    assert p.locator('.pixel-site').is_visible()
    for i,title in enumerate(['We: The Nameless','Sudocode','Burn Math Class']):
        farm.click(p,f'[data-book="{i}"]')
        assert title in p.locator('.pixel-store').inner_text()
        farm.click(p,'.pixel-store [data-laptop-tab="site"]')
    farm.click(p,'[data-laptop-tab="mail"]')
    assert p.locator('[data-mail]').count()==24
    farm.click(p,'[data-mail="0"]')
    assert 'calculus' in p.locator('.pixel-letter').inner_text() or 'derivative' in p.locator('.pixel-letter').inner_text()
    farm.click(p,'[data-trash="0"]')
    assert p.locator('[data-mail]').count()==23
    p.locator('#pixel-mail-search').fill('Linux')
    assert p.locator('[data-mail]').count()==1
    farm.click(p,'[data-laptop-tab="notes"]')
    p.evaluate("""()=>{document.querySelector('[name=notebook]').value='Make more books';document.querySelector('#editor').requestSubmit()}""")
    assert p.evaluate("JSON.parse(localStorage.family).farm.notebook")=='Make more books'
    assert not errors,errors
    b.close()
    print('PASS laptop: Panera work, all book pages, fictional mail, search/archive, saved notes')
