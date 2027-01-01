"""Private, offline explorer. Bedtime, past homes and a more frequent passing cloud."""
from datetime import datetime, timezone
import os
from pathlib import Path
import runpy
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

# Sample real map-space draws. The same role and random stream are used in
# both browsers so the comparison isolates the local visitor setting.
sky="""chase=>{
    const weather=FarmWeather.create(()=>.5);
    const d=document.createElement('canvas').getContext('2d');
    const player={x:560,y:186,face:'right'},camera={x:500,y:0};
    const path=[];let passes=0,drawn,prior=false;
    d.drawImage=()=>{
        drawn=true;
        if(!prior)passes++;
        if(passes===1){
            const {e,f}=d.getTransform();
            path.push([e,f]);
        }
    };
    for(let clock=.5;clock<9000;clock+=.5){
        if(chase&&passes===1&&path.length>5){
            player.x+=32;camera.x+=32;
        }
        drawn=false;
        weather.paint({d,p:{rect(){}},area:'london-street',width:195,height:264,
            clock,time:{minutes:615},day:20261214,player,camera,actors:[],role:'nameless'});
        prior=drawn;
        if(chase&&passes===1&&!drawn)break;
    }
    return {passes,path};
}"""


def explorer(browser):
    p=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,
                       timezone_id='UTC',service_workers='block')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    def respond(route):
        url=urlparse(route.request.url)
        if url.hostname!='ancestral.run' or route.request.method!='GET':
            return route.abort()
        file=(assets/(url.path.lstrip('/') or 'index.html')).resolve()
        if assets in file.parents and file.is_file():
            return route.fulfill(path=file)
        return route.fulfill(status=404,body='')
    p.route('**/*',respond)
    p.clock.install(time=datetime(2026,12,14,20,30,0,tzinfo=timezone.utc))
    p.clock.pause_at(datetime(2026,12,14,20,30,2,tzinfo=timezone.utc))
    p.goto('https://ancestral.run/')
    p.clock.run_for(400)
    return p,errors


def run(browser):
    regular,errors=farm['household'](browser,20,30)
    regular.context.set_offline(True)
    assert regular.evaluate("""()=>{
      const t=FarmDay.time();
      return !t.sleep&&!t.meiSleep&&!t.ramyaSleep&&!window.FarmNameless?.active;
    }""")
    ordinary=regular.evaluate(sky,False)
    assert not errors,errors
    regular.close()
    p,errors=explorer(browser)
    ev=p.evaluate
    assert not errors,errors
    assert ev("""FarmNameless.active&&FarmLife.profile.nameless&&FarmLife.role==='nameless'&&
      FarmLife.household&&!FarmLife.visiting&&!FarmTogether.active()&&FarmGame.isOpen()""")
    assert ev('FarmSpaceTime.allowed()')
    ev("""document.querySelector('.farm-stage [data-nameless]')?.click()""")
    def tick():
        p.clock.run_for(250)
        assert not errors,errors
    def moment(when):
        ev("when=>FarmDay.previewMoment(Date.parse(when+'Z')/60000)",when)
        tick()
    def room(place,x=292,y=107):
        house='story:parents' if place.startswith('parents') else 'home'
        assert ev("pic=>FarmGame.standWhere(pic)",dict(scene='inside',map=place,house=house,x=x,y=y,face='up')),place
        tick()
        s=farm['data'](p)
        assert s['area']==place and not s['visiting'],(place,s['area'])
        return s['actors']
    def sleeping(place,roles,x=292,y=107):
        actors=[a for a in room(place,x,y) if a['role'] in ('jason','mei','ramya','luna')]
        assert sorted(a['role'] for a in actors)==sorted(roles),(place,actors)
        assert all(a['bed'] and a['asleep'] for a in actors),(place,actors)
        if place in ('rabbit','parents-up'):
            assert len({a['y'] for a in actors})==1 and len({a['x'] for a in actors})==3
            assert max(a['x'] for a in actors)-min(a['x'] for a in actors)<=50
        if os.getenv('SNAPS'):p.screenshot(path=Path(os.environ['SNAPS'])/('nameless-'+place+'.png'))
    adults=['jason','mei','ramya']
    assert not ev('FarmDay.time().preview')
    sleeping('rabbit',adults)
    sleeping('upstairs',['luna'],61,99)
    moment('2026-12-17T20:29')
    assert not any(a['bed'] for a in room('rabbit') if a['role'] in adults)
    # The ordinary laptop outing would otherwise take two people away.
    for when in ['2026-12-17T21:12','2026-12-18T01:10','2025-02-09T20:30']:
        moment(when)
        sleeping('rabbit',adults)
        sleeping('upstairs',['luna'],61,99)
    moment('2026-12-28T20:30')
    # The anonymous traveler has no key to the Wilmington house.
    assert not ev('FarmGame.visitParents()')
    for place in ['parents','parents-up','parents-loft']:
        assert not ev("map=>FarmGame.standWhere({scene:'inside',map,house:'story:parents',x:100,y:114,face:'up'})",place)
    moment('2026-12-29T06:45')
    assert ev('FarmGame.visitParents()')
    # Historical family members still appear only at their earlier homes.
    moment('2010-05-07T20:30')
    assert not any(a['role'] in ['mei','ramya'] for a in room('rabbit'))
    assert 'history:mei' in [a['id'] for a in room('beijing-home')]
    assert 'history:ramya' in [a['id'] for a in room('hyderabad-home')]
    assert not ev('FarmTogether.active()') and not errors,errors
    visit=ev(sky,False)
    ratio=visit['passes']/ordinary['passes']
    assert 1.27<ratio<1.33,ratio
    assert ev(sky,True)['path']==visit['path']
    assert visit['path'][0][1]>ordinary['path'][0][1]
    for sample in [ordinary,visit]:
        path=sample['path']
        assert len(path)>15
        assert all(12<=abs(x[0]-y[0])<=13 for x,y in zip(path,path[2:]))
    print('YHWH visits',ordinary['passes'],'→',visit['passes'],'in 9000 seconds')
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
        run(browser)
        browser.close()
    print('PASS Nameless bedtime, holiday loft, historic homes, closer cloud, visit rate and independent speed')
