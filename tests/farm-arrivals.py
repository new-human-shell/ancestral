"""Exercise new installs, saved roles, the reversible calendar and the holiday cutoff."""
from datetime import datetime,timezone
from pathlib import Path
import os,runpy
from playwright.sync_api import sync_playwright
from ways import journey
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    for role in ('jason','ramya','mei'):
        p=browser.new_page(viewport=dict(width=360,height=730),is_mobile=True,has_touch=True,timezone_id='UTC')
        errors=[]
        p.on('pageerror',lambda error: errors.append(str(error)))
        p.clock.install(time=datetime(2026,12,28,12,15,tzinfo=timezone.utc))
        p.clock.pause_at(datetime(2026,12,28,12,15,2,tzinfo=timezone.utc))
        p.context.set_offline(True)
        p.set_default_timeout(4500)
        p.set_default_navigation_timeout(30000)
        p.add_init_script("""if(!localStorage.getItem('ancestral.family-device.v1')){
          localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
          localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
        }""")
        p.goto(farm['URL'])
        def at(area):
            p.clock.run_for(250)
            data=farm['data'](p)
            assert not errors,errors
            assert data['area']==area,(role,data['area'],data['place'],data['time'])
            assert p.evaluate('FarmTowns.key')==('wilmington' if area in ('parents','airport','return-aa6089') else 'austin')
        at('parents')
        p.locator('[data-player='+role+']').tap()
        at('parents')
        assert p.evaluate('FarmLife.role')==role
        cast=farm['actors'](p)
        assert {'story:'+k for k in ('jason','ramya','mei','luna') if k!=role} <= cast.keys(),cast
        assert 'story:'+role not in cast
        assert p.evaluate('FarmSpaceTime.allowed()&&!FarmAccess.allowed()')
        era=p.locator('#farm-era')
        assert era.inner_text()=='0x09 P.A.'
        era.tap()
        assert era.inner_text().splitlines()==['2026','(old calendar)'],era.inner_text()
        p.evaluate("FarmLife.set('familyFlightLeg',2);FarmGame.goHome()")
        at('rabbit')
        cast=farm['actors'](p)
        assert {'austin:scarlet','austin:charlie','story:solomon'}<=cast.keys(),cast
        assert not {'story:mei','story:luna','story:jason','story:ramya'}.intersection(cast)
        assert p.evaluate("""()=>{
          const c=FarmTowns.sitters(FarmDay.time())[1].appearance;
          return !c.hat && c.hair!==AvatarMaker.namedPreset('luna').hair;
        }""")
        p.reload()
        at('parents')
        assert p.evaluate('FarmLife.role')==role and not p.locator('.kin-first').count()
        assert era.inner_text().splitlines()==['2026','(old calendar)']
        era.tap()
        assert era.inner_text()=='0x09 P.A.'
        p.evaluate("FarmLife.set('familyFlightLeg',0)")
        for day,year in [('2017-08-20','0x01 B.A.'),('2017-08-21','0x00 P.A.'),('2027-08-21','0x0A P.A.')]:
            journey(p,day)
            assert era.inner_text()==year,(day,era.inner_text())
        journey(p,'2011-03-01 Austin')
        at('rabbit')
        assert not {'story:mei','story:ramya'}.intersection(farm['actors'](p))
        journey(p,'home')
        at('parents')
        p.clock.fast_forward(int((datetime(2027,1,2,21,10,52)-datetime(2026,12,28,12,15,2)).total_seconds()*1000))
        # A walk already underway stays put. Reopening puts this character at ILM.
        p.reload()
        at('airport')
        p.clock.fast_forward(13000)
        at('return-aa6089')
        p.reload()
        at('return-aa6089')
        p.clock.fast_forward(18*3600000)
        p.reload()
        at('rabbit')
        assert 'austin:charlie' not in farm['actors'](p)
        assert 'story:solomon' in farm['actors'](p)
        p.close()
        print('PASS',role,'first launch, sitters, reboot, calendar, return and January 2')

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:run(b)
