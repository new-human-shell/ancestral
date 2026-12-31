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
    p.context.set_offline(True)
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
    p.set_viewport_size({'width':320,'height':568})
    p.clock.run_for(150)
    p.tap('[data-mail-undo]')
    assert p.locator('[data-mail]').count()==24
    assert p.locator('[data-mail="0"].read').count()==1
    assert p.locator('[data-mail-undo]').count()==0
    assert p.evaluate("JSON.parse(localStorage['ancestral.pixel.mail.jason']).deleted")==[]
    p.locator('#pixel-mail-search').fill('Linux')
    assert p.locator('[data-mail]').count()==1
    farm.click(p,'[data-laptop-tab="notes"]')
    before=p.evaluate("state.farm?.notebook")
    p.locator('[name=notebook]').fill('Make more books')
    p.tap('[data-laptop-tab="mail"]')
    assert p.locator('#pixel-mail-search').input_value()=='Linux'
    p.tap('[data-laptop-tab="notes"]')
    assert p.locator('[name=notebook]').input_value()=='Make more books'
    assert p.evaluate("state.farm?.notebook")==before
    p.evaluate("document.querySelector('#editor').requestSubmit()")
    assert p.evaluate("JSON.parse(localStorage.family).farm.notebook")=='Make more books'
    assert not errors,errors
    b.close()
    print('PASS laptop: Panera work, all book pages, fictional mail, search, undo archive, draft and saved notes')
