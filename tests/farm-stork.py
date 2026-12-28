"""Game-only family story and the separate Real life cycle log. No live requests."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 12, 0, day=28)
    p.context.set_offline(True)
    p.set_default_timeout(3000)
    ev = p.evaluate
    modal = p.locator('#modal')
    question = 'Who got you pregnant?'

    def tap(key, group='yh'):
        modal.locator(f'[data-{group}="{key}"]').tap()
        p.clock.run_for(90)
        assert not errors, errors

    def open_mei():
        ev('FarmYahweh.open()')
        tap('health')
        tap('cycle')
        tap('cycle-mei')

    def log(date, flow):
        tap('log', 'cycle')
        modal.locator('[name=day]').fill(date)
        tap(f'flow-{flow}', 'cycle')
        tap('save', 'cycle')

    def add(name):
        modal.locator('[name=father]').fill(name)
        tap('add-father')

    def no_story():
        text = modal.inner_text()
        assert question not in text and 'Aster' not in text and 'Finch' not in text, text
        assert not modal.locator('[name=father], [data-yh=add-father], [data-yh=maury], '
                                 '[data-yh=confirm-pregnant]').count()

    # The fixture is frozen at noon on December 28, so November 26 is 32 days ago.
    ev('()=>{window.opened=[]; window.open=url=>{opened.push(String(url)); return {}}}')
    open_mei()
    no_story()
    log('2026-11-26', 3)
    assert question in modal.inner_text(), modal.inner_text()
    maury = modal.locator('[data-yh=maury]')
    assert not maury.count()
    add('Aster')
    add('  aStEr  ')
    assert modal.inner_text().lower().count('aster') == 1
    assert not maury.count()
    add('Finch')
    assert maury.count() == 1
    assert ev('window.opened') == [], ev('window.opened')
    tap('maury')
    assert ev('window.opened') == ['https://titansoftalk.com/maury/']

    # Asking for a pregnancy is not itself consent to change the story.
    before = ev('FarmLife.copy()')
    tap('pregnant')
    assert ev('FarmLife.copy()') == before
    tap('confirm-pregnant')
    p.reload()
    p.clock.run_for(300)
    open_mei()
    assert 'pregnant' in modal.inner_text().lower() and question not in modal.inner_text()
    tap('cycle-ramya')
    no_story()
    assert 'pregnant' not in modal.inner_text().lower()
    tap('cycle-mei')
    tap('real')
    assert not modal.locator('[data-yh=pregnant]').count()
    no_story()
    assert not modal.locator('[data-yh^=cycle-]').count()
    before = ev('FarmLife.copy()')
    log('2026-11-25', 4)
    no_story()
    assert ev('FarmLife.copy()') == before
    private = ev("localStorage.getItem(FarmLife.keyFor(FarmLife.profile)+'.device-cycles')")
    assert '2026-11-25' in private and '2026-11-26' not in private
    assert 'Aster' not in private and 'Finch' not in private
    tap('game')
    assert 'pregnant' in modal.inner_text().lower()
    assert '2026-11-25' not in ev('JSON.stringify(FarmLife.copy())')
    assert not errors, errors
    p.close()


def clock_story(browser):
    p,errors=farm['household'](browser, 12, 0, day=28)
    p.context.set_offline(True)
    p.set_default_timeout(3500)
    ev=p.evaluate
    def cycle(day):
        farm['preview_date'](p,day)
        ev('FarmYahweh.open()')
        for choice in ['health','cycle']:
            p.locator('[data-yh="'+choice+'"]').tap()
            p.clock.run_for(60)
        assert not errors,errors
        return p.locator('#modal').inner_text()
    # A 30-day simulated interval. Starting dates and the result delivery
    # live on different sides of the device boundary.
    ev("""()=>{
      localStorage.setItem('ancestral.family-device.v1','7'.repeat(64));
      window.fixture={me:{id:'jason',as:'jason',enabled:true},peers:[],arrivals:[]};
      window.transfers=[];
      FarmTrust.api=async (op,...fields)=>{transfers.push([op,...fields]);return fixture;};
      FarmLife.set('yhwhCycle.jason',{days:{'2026-12-03':{period:3}},cycleLength:30});
      localStorage.setItem(FarmLife.keyFor(FarmLife.profile)+'.device-cycles','{"days":{"2026-12-28":{"period":4}}}');
      fixture.arrivals.push({id:'accepted-once',at:Date.now(),partner:'Finch'});
      FarmStork.receive(fixture);FarmStork.receive(fixture);
    }""")
    assert 'Finch' not in cycle('2027-01-02')
    text=cycle('2027-01-03')
    assert 'Who got you pregnant?' in text and text.count('Finch')==1 and 'is pregnant' not in text,text
    assert 'is pregnant' not in cycle('2027-01-08')
    text=cycle('2027-01-09')
    assert 'Jason is pregnant' in text and 'Finch' in text,text
    p.locator('[data-yh=real]').tap()
    assert 'pregnant' not in p.locator('#modal').inner_text()
    assert ev("JSON.parse(localStorage.getItem(FarmLife.keyFor(FarmLife.profile)+'.device-cycles')).days") == {'2026-12-28':{'period':4}}
    assert 'is pregnant' in cycle('2027-09-21')
    p.locator('[name=baby]').fill('River')
    p.locator('[data-yh=welcome]').tap()
    ev('FarmStork.receive(fixture)')
    text=cycle('2027-09-22')
    assert 'Welcome, River' in text and 'is pregnant' not in text,text
    assert ev("transfers.every(t=>t.length===1&&t[0]==='trust-vows')")
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium')) as browser:
            run(browser)
            clock_story(browser)
    print('PASS pregnancy confirmation, duplicate names, Maury link, saved story and private cycle log')
