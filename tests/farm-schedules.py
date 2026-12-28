"""Date-preview checks for recurring activities; no real API calls."""
from pathlib import Path
import importlib.util, os
from playwright.sync_api import sync_playwright
spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec);spec.loader.exec_module(farm)
def date(page,value):
    farm.click(page,'#farm-clock')
    page.evaluate("""d=>{document.querySelector('#farm-preview-date').value=d;document.querySelector('#farm-apply-date').click()}""",value)
    page.clock.run_for(150)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    p,errors=farm.household(b,14,0)
    date(p,'2026-12-23')
    farm.preview(p,1080)
    assert farm.data(p)['time']['trivia']
    farm.walk(p,'portal','town','town')
    farm.walk(p,'portal','heb','heb',25000)
    farm.walk(p,'portal','bbq','bbq')
    assert sum('Team' in a['label'] for a in farm.data(p)['actors'])==3
    farm.walk(p,'look','trivia','modal')
    farm.click(p,'[data-answer="0"]')
    farm.click(p,'#next-trivia')
    farm.click(p,'#modal .close')
    farm.walk(p,'work','work2','work')
    farm.click(p,'#farm-action')
    assert 'H-E-B BBQ' in p.locator('.pixel-laptop-top').inner_text()
    farm.click(p,'#modal .close')
    farm.back(p)
    farm.walk(p,'portal','exit','heb')
    date(p,'2026-12-22')
    farm.walk(p,'look','pharmacy','modal')
    if p.locator('#call-prescriber').count():
        farm.click(p,'#call-prescriber')
        farm.walk(p,'look','pharmacy','modal')
    assert '30 mg instant release' in p.locator('#modal').inner_text()
    farm.click(p,'#refill-pickup')
    assert p.evaluate('state.farm.refill.done') is True
    farm.walk(p,'portal','exit','town')
    date(p,'2026-12-26')
    farm.preview(p,540)
    assert farm.data(p)['time']['ihopBreakfast']
    farm.walk(p,'portal','ihop','ihop',22000)
    assert {'luna','mei'} <= set(farm.actors(p))
    farm.walk(p,'person','luna','modal')
    assert 'KATCHUP' in p.locator('#modal').inner_text()
    p.screenshot(path='/tmp/ancestral-ihop-plate.png')
    farm.click(p,'#modal .close')
    farm.walk(p,'portal','exit','town')
    farm.walk(p,'portal','lane','outside',30000)
    farm.walk(p,'door','home','rabbit')
    date(p,'2026-12-23')
    farm.preview(p,1170)
    assert farm.data(p)['time']['cartoons']
    farm.walk(p,'portal','stairs','upstairs')
    assert {'luna','mei'} <= set(farm.actors(p))
    farm.walk(p,'person','mei','modal',25000)
    assert '3 more episodes' in p.locator('#modal').inner_text()
    farm.click(p,'#modal .close')
    farm.preview(p,1210)
    farm.walk(p,'person','mei','modal',25000)
    assert '一百年' in p.locator('#modal').inner_text()
    farm.click(p,'#modal .close')
    farm.preview(p,1245)
    assert farm.actors(p)['luna']['asleep']
    farm.back(p)
    farm.preview(p,1350)
    assert farm.actors(p)['mei']['asleep'] and not farm.actors(p)['ramya']['asleep']
    farm.walk(p,'person','mei','modal')
    farm.click(p,'#wake-character')
    assert not farm.actors(p)['mei']['asleep']
    assert not errors,errors
    b.close()
    print('PASS Wednesday trivia, second BBQ desk, monthly refill, IHOP family breakfast, cartoons, countdown, pinky promise, sleep and wake')
