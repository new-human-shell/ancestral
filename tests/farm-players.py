"""Three story books on one phone, the holiday house and the tiny game."""
from pathlib import Path
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
import os,runpy
day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p=browser.new_page(viewport={'width':360,'height':730},is_mobile=True,has_touch=True,timezone_id='UTC')
    errors=[]
    p.on('pageerror',lambda error:errors.append(str(error)))
    p.clock.install(time=datetime(2026,12,28,11,0,0,tzinfo=timezone.utc))
    p.clock.pause_at(datetime(2026,12,28,11,0,2,tzinfo=timezone.utc))
    p.set_default_timeout(3500)
    p.set_default_navigation_timeout(30000)
    def tap(selector):
        p.locator(selector).first.tap()
        p.clock.run_for(230)
        assert not errors,errors
    def choose(key):tap('[data-choice="'+key+'"]')
    def snap(name):
        if os.getenv('SNAPS'):p.screenshot(path=os.getenv('SNAPS')+'/players-'+name+'.png')
    def cast():return p.evaluate('FarmKin.roster().map(p=>p.name)')
    def switch(key):
        p.evaluate('if(modal.open)closeModal()')
        tap('#farm-settings');tap('#kit-player');choose('kin-switch');choose(key)
    # An existing verified device with no local story selected yet.
    p.add_init_script("""if(!localStorage.getItem('ancestral.family-device.v1')){
      localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
      localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
    }""")
    p.context.set_offline(True)
    p.goto(day['URL'])
    p.clock.run_for(500)
    assert p.locator('.kin-first [data-player]').evaluate_all('bs=>bs.map(b=>b.dataset.player)')==['jason','ramya','mei']
    for w,h in [(320,568),(640,320),(360,730)]:
        p.set_viewport_size(dict(width=w,height=h));p.clock.run_for(150)
        assert p.locator('.kin-first button').evaluate_all('''buttons=>buttons.every(b=>{
            const r=b.getBoundingClientRect();
            return r.x>=0&&r.right<=innerWidth&&r.y>=0&&r.bottom<=innerHeight&&
              [0.5,0.8].every(frac=>b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height*frac)));
        })''')
        snap('start-'+str(w))
    snap('start')
    tap('[data-player=ramya]')
    assert cast()==['Jason','Mei','Luna']
    assert p.evaluate('FarmGame.inspect().area')=='parents'
    assert 'story:jason' in day['actors'](p) and 'story:ramya' not in day['actors'](p)
    tap('#farm-settings');tap('#kit-player');choose('kin-book');choose('kin-known')
    p.fill('[aria-label="Find someone"]','scott');tap('[data-kin-rows] button')
    assert 'Scott' in cast()
    choose('kin-new')
    p.fill('[data-kin-name]','Testguest')
    p.fill('[data-kin-greeting]','I brought some tea!')
    tap('[data-choice="kin-save"]')
    assert 'Testguest' in cast()
    snap('ramya')
    p.evaluate('closeModal()')
    day['walk'](p,'portal','stairs','parents-up',limit=22000)
    day['walk'](p,'look','kin-mirror','modal',limit=22000)
    choose('mirror-stay')
    assert p.evaluate('FarmLife.role')=='ramya'
    day['walk'](p,'look','kin-mirror','modal')
    choose('mirror-switch')
    assert 'Testguest' not in cast() and {'Scott','Sheila','Nash','Ramya','Luna'}<=set(cast())
    assert p.evaluate('FarmLife.role')=='jason'
    assert 'story:ramya' in day['actors'](p) and 'story:jason' not in day['actors'](p)
    tap('#farm-telephone')
    tap('[data-shortcut=pocket]')
    tap('button:text-is("Mailbox")');tap('button:text-is("Light window")')
    p.clock.run_for(710)
    snap('tiny')
    assert p.evaluate("FarmLife.get('desk').tinyLight")
    tap('button:text-is("Laptop")');tap('button:text-is("Run Ancestral")')
    assert 'IHOP · 1' in p.locator('.dx-title').inner_text()
    p.evaluate("closeModal();FarmGame.visitPlace('town')")
    day['walk'](p,'portal','school','school',limit=25000)
    assert not p.evaluate('FarmDay.time().school')  # open play while class is out
    assert p.locator('[data-tablet=abc-class]').count()==1
    p.evaluate("FarmDay.previewDay('2027-01-04');FarmGame.visitPlace('school')")
    assert p.evaluate('FarmGame.inspect().area')=='school' and p.evaluate('FarmDay.time().school')
    day['preview_date'](p,'2026-12-27')
    assert p.evaluate('FarmGame.inspect().area')=='school'
    assert p.locator('[data-tablet=abc-class]').count()==1
    p.evaluate("FarmGame.goHome()")
    day['walk'](p,'portal','stairs','upstairs',limit=21000)
    day['walk'](p,'look','kin-mirror','modal',limit=23000)
    assert p.locator('[data-choice=mirror-switch]').inner_text()=='Play as Ramya'
    choose('mirror-mei')
    assert p.evaluate('FarmLife.role')=='mei' and 'Testguest' not in cast()
    p.evaluate("FarmLife.set('playerNote','A note for Mei')")
    switch('inside-ramya')
    assert p.evaluate("FarmLife.get('playerNote')") is None
    assert 'Testguest' in cast() and 'Scott' in cast()
    p.reload();p.clock.run_for(500)
    assert 'Testguest' in cast() and p.evaluate('FarmLife.role')=='ramya'
    switch('inside-mei')
    assert p.evaluate("FarmLife.get('playerNote')")=='A note for Mei'
    assert not errors,errors
    print('PASS three characters on a returning device, journals, nested game, preschool open play and return to class')
    p.close()

with sync_playwright() as pw:
    run(pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium')))
