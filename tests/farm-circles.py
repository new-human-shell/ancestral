"""Jason's People app. Preview dates, reader choices and replies survive reload."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import importlib.util
import os

spec=importlib.util.spec_from_file_location("farm_day",Path(__file__).with_name("farm-day.py"))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    p,errors=farm.household(b,10,0)
    def click(sel):
        farm.click(p,sel)
        assert not errors,errors
    def choose(key):
        click('[data-choice="'+key+'"]')
    def people(day=None):
        if p.evaluate('modal.open'): click('#modal .close')
        if day:
            click('#farm-clock')
            if not p.locator('#farm-preview-date').is_visible():
                p.locator('details:has(#farm-preview-date) summary').evaluate('s=>s.click()')
            p.fill('#farm-preview-date',day)
            click('#farm-apply-date')
        click('#farm-clock')
        click('#life-phone')
        click('button[data-app=people]')
    def read():
        return p.locator('#modal').inner_text()
    def unread():
        return p.evaluate('FarmCircles.unread()')

    people()
    for key in ('rest','bus','dots','keys','paper'):
        choose(key)
        choose('compare')
        assert p.locator('.life-pixel').count()==1
        choose('answer-1' if key in ('rest','dots') else 'answer-0')
        assert 'Folded and sent' in read()
        choose('back')
    assert unread()==0
    people('2026-12-29')
    assert unread()==1
    choose('keys')
    assert 'you already know' in read()
    assert unread()==0
    people('2026-12-31')
    assert unread()==1
    choose('rest')
    assert 'ring on Sundays' in read() and 'little curve above' not in read()
    p.reload()
    p.clock.run_for(300)
    people()
    choose('rest')
    assert 'ring on Sundays' in read()
    p.evaluate("FarmLife.set('regulars',{coffee:'chalk',reader:true,lesson:'dots',hung:true,fold:'boat'})")
    people('2029-01-05')
    assert unread()==5
    for key,words in [('keys',['roll call','chalk']),('rest',['little curve above']),
                      ('paper',['courtyard','boat']),('bus',['driver','Olive']),('dots',['Don’t Bump the Table','Tess'])]:
        choose(key)
        for phrase in words: assert phrase in read(),(key,read())
        choose('back')
    assert unread()==0
    assert not errors,errors
    b.close()
print('PASS People on the phone, five letter pairs, both answers, delayed replies and town echoes')
