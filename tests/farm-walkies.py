"""Two neighborhoods, a gym day, and wearing Ramya's cap as the player."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import reveal

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
preview, data, walk = [farm[k] for k in ('preview','data','walk')]


def run(browser, vacation):
    p, errors = farm['household'](browser, 11, 29, vacation=vacation)
    p.set_default_timeout(3500)
    p.context.set_offline(True)
    ev = p.evaluate
    def ramya():
        return [a for a in data(p)['actors'] if a.get('role') == 'ramya']

    def where():
        return ev("FarmDay.location('ramya','rabbit',FarmDay.time())")

    home, lane = ('parents','neighbor-street') if vacation else ('rabbit','outside')
    assert where() == home
    preview(p,690)
    assert where() == lane
    assert ev("FarmWalkies.schedule({...FarmDay.time(),year:2012})")==''  # Ramya is in Hyderabad
    if vacation:
        assert not ramya()
        walk(p,'portal','side-street',lane)
    assert len(ramya()) == 1, (ramya(),errors)
    a = ramya()[0]
    p.clock.run_for(1400)
    b = ramya()[0]
    assert b['walking'] and abs(a['x']-b['x']) > 10, (a,b)
    walk(p,'person',a['id'],'modal')
    assert 'Walkies!' in p.locator('#modal').inner_text()
    farm['click'](p,'#modal .close')
    preview(p,709)
    assert len(ramya()) == 1
    before = data(p)['time']['key']
    preview(p,710)
    assert before != data(p)['time']['key']
    assert not ramya() and where() == home
    preview(p,1050)
    assert len(ramya()) == 1
    preview(p,1070)
    assert not ramya()
    preview(p,900)
    assert where() == (home if vacation else 'cowboys')
    if not vacation:
        ev("FarmGame.visitPlace('cowboys')")
        assert len(ramya()) == 1 and 'walk:Avery' in farm['actors'](p) and 'walk:Jordan' in farm['actors'](p)
        walk(p,'person','ramya','modal')
        assert 'sets' in p.locator('#modal').inner_text()
        farm['click'](p,'#modal .close')
        preview(p,960)
        assert not ramya() and where() == home
        assert ev("FarmDay.location('ramya','rabbit',{...FarmDay.time(),day:15,dayOfWeek:2,minutes:900})") == home
    # A local player walks out the actual door. No second Ramya is spawned,
    # and neither her contact nor her ordinary sprite permanently wears the cap.
    ev("""FarmDay.localTime();localStorage.setItem('ancestral.story-player.v1','file:ramya');Homestead.open();""")
    p.clock.run_for(200)
    if vacation:
        ev('FarmGame.visitParents()')
    else:
        walk(p,'door','home','rabbit')
    assert data(p)['area']==home,(data(p)['area'],errors)
    def toggle():
        ev('FarmDay.showClock()')
        reveal(p,p.locator('#life-walkies'))
        farm['click'](p,'#life-walkies')
    toggle()
    for _ in range(24):
        p.clock.run_for(400)
        if (data(p)['area'] or data(p)['scene']) == lane:
            break
    assert (data(p)['area'] or data(p)['scene']) == lane, (data(p)['area'],errors)
    assert not ramya()
    hat = "FarmWalkies.outfit(FarmLife.profile,FarmGame.inspect().area||'outside',FarmDay.time()).appearance.hat"
    assert ev(hat)==2 and ev("FarmLife.profile.appearance.hat") != 2
    ev("FarmLife.set('walkiesCap',1)")
    assert ev(hat + "Color===FarmRamyaApp.capColor()")
    toggle()
    assert ev(hat) != 2
    assert ev("FarmRamyaApp.total('walk')") == 0
    farm['click'](p,'[data-choice=walkies-log]')
    assert ev("FarmRamyaApp.total('walk')") == 1
    assert not errors, errors
    p.context.close()


if __name__ == '__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium')) as browser:
            run(browser, True)
            run(browser, False)
    print('Walkies in Wilmington and Pflugerville, Cowboys Fit and playable Ramya passed')
