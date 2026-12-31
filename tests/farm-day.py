"""A school day, evening and night using the actual farm clock and walking engine."""
from pathlib import Path
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
import os

URL=(Path(__file__).resolve().parents[1]/"app/src/main/assets/index.html").as_uri()
def household(browser,hour=20,minute=29,*,vacation=False,day=None):
    # Separate ordinary Mondays from the December visit, with no mutation
    # of the player's boarding passes or game calendar.
    if day is None:day=28 if vacation else 14
    page=browser.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,timezone_id='UTC')
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.clock.install(time=datetime(2026,12,day,hour,minute,0,tzinfo=timezone.utc))
    page.clock.pause_at(datetime(2026,12,day,hour,minute,2,tzinfo=timezone.utc))
    page.add_init_script("""if(window===top){if(!localStorage.getItem('ancestral.family-device.v1')){
        localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.jason');
      }
      window.calls=[];window.AncestralNative={
      load:()=>localStorage.family||JSON.stringify((()=>{
        function make(name){
          const id=name.toLowerCase(),sex=['jason','mark'].includes(id)?'Male':'Female';
          return {id,name,sex,appearance:AvatarMaker.namedPreset(id==='susie'?'susie-older':id,sex)};
        }
        return {version:1,profile:make('Jason'),members:['Mei','Ramya','Luna','Mark','Susie'].map(make),projects:[]};
      })()),
      save:json=>{localStorage.family=json;return true},smsAccess:()=>'{"read":false,"send":false}',
      bedtime:(op,data)=>calls.push([op,JSON.parse(data)])
    };}""")
    page.goto(URL)
    page.clock.run_for(250)
    assert not errors,errors
    return page,errors

def data(page):
    return page.evaluate("FarmGame.inspect()")

def walk(page,kind,key,expected=None,limit=14000):
    page.evaluate("([kind,id])=>FarmGame.walkTo({kind,id})",[kind,key])
    for _ in range(limit//500):
        page.clock.run_for(500)
        result=page.evaluate("""() => {
          const s=FarmGame.inspect();return modal.open?'modal':s.sitting||s.area||s.scene
        }""")
        if result==expected:return
    raise AssertionError((kind,key,expected,result,data(page)['player'],data(page)['near']))

def preview(page,n):
    # Fixtures set a civil clock independent of the user's forward-only wait menu.
    page.evaluate("""n=>{
        if(n===''){if(modal.open)closeModal();FarmDay.localTime();return;}
        const t=FarmDay.time();
        FarmDay.previewMoment(Date.UTC(t.year,t.month,t.day)/60000+Number(n));
    }""",n)
    page.clock.run_for(120)
def preview_date(page,value):
    page.evaluate("""value=>{
        const [year,month,day]=value.split('-').map(Number);
        FarmDay.previewMoment(Date.UTC(year,month-1,day)/60000+FarmDay.time().minutes);
    }""",value)
    page.clock.run_for(150)

def click(page,selector):
    page.evaluate('s=>document.querySelector(s).click()',selector)
    page.clock.run_for(100)
def back(page):
    page.evaluate('FarmGame.back()')
    page.clock.run_for(150)
def actors(page):
    return {a['id']:a for a in data(page)['actors']}

def run(browser):
    p,errors=household(browser,day=7)
    assert len(data(p)['doors'])==1
    assert p.evaluate("FarmDay.role({name:'May'})")== 'mei'
    assert p.evaluate("FarmDay.role({name:'Amy'})")== 'ramya'
    walk(p,'door','home','rabbit')
    assert set(actors(p))=={'luna','mei','ramya'}
    p.clock.fast_forward(58000)
    p.clock.run_for(1200)
    assert all(a['trip'] for a in actors(p).values()),actors(p)
    assert p.evaluate("FarmDay.texts(FarmDay.time()).length")==1
    p.clock.run_for(18000)
    pair=actors(p)
    assert set(pair)=={'mei','ramya'} and all(a['bed'] and not a['asleep'] for a in pair.values()),pair
    walk(p,'portal','stairs','upstairs')
    assert actors(p)['luna']['asleep']
    walk(p,'look','bear','modal')
    click(p,'#modal .close')
    walk(p,'look','cartoons','modal',20000)
    click(p,'#modal .close')
    walk(p,'portal','stairs','rabbit')
    preview(p,1245)
    p.evaluate('window.showBedtimeTexts()')
    assert not data(p)['time']['preview']
    assert p.locator('.evening-text').count()==1
    click(p,'#modal .close')
    preview(p,1245)
    walk(p,'bed','king','bed')
    assert not p.evaluate("calls.some(x=>x[0]==='goodnight')")
    back(p)
    preview(p,'')
    walk(p,'bed','king','bed')
    assert pair['mei']['x']<data(p)['player']['x']<pair['ramya']['x']
    assert p.evaluate("calls.filter(x=>x[0]==='goodnight').length")==1
    p.clock.fast_forward(600000)
    p.clock.run_for(1500)
    assert p.evaluate("FarmDay.texts(FarmDay.time()).length")==0
    back(p)
    walk(p,'look','library','modal')
    assert p.evaluate('state.farm.story')==1
    click(p,'#modal .close')
    walk(p,'portal','yard','yard')
    walk(p,'look','bridge','modal')
    assert p.evaluate('state.farm.story')==2
    click(p,'#modal .close')
    walk(p,'swing','swings','swing')
    back(p)
    walk(p,'portal','exit','rabbit')
    walk(p,'portal','exit','outside')
    p.evaluate('FarmGame.visitParents()')
    assert data(p)['area']=='parents'
    assert set(actors(p))=={'susie','mark'}
    assert {'tree','aquarium'}<={a['id'] for a in data(p)['targets']}
    preview(p,1320)
    assert not actors(p)
    walk(p,'portal','stairs','parents-up')
    assert all(actors(p)[r]['asleep'] for r in ['mark','susie'])
    back(p);back(p)
    assert data(p)['area']=='neighbor-street',data(p)['area']
    p.evaluate('FarmGame.lane()')
    preview(p,540)
    walk(p,'portal','town','town')
    walk(p,'portal','school','school')
    assert 'luna' in actors(p)
    walk(p,'look','art','modal')
    click(p,'#modal .close')
    walk(p,'portal','exit','town')
    preview(p,960)
    assert {'mei','luna'}<=set(actors(p))
    walk(p,'portal','panera','panera')
    walk(p,'look','bread','modal')
    click(p,'#modal .close')
    walk(p,'work','work','work')
    click(p,'#farm-action')
    click(p,'[data-laptop-tab="notes"]')
    p.evaluate("""() => {document.querySelector('[name=notebook]').value='Saved from the window seat';document.querySelector('#editor').requestSubmit()}""")
    assert p.evaluate("JSON.parse(localStorage.family).farm.notebook")=='Saved from the window seat'
    back(p);back(p)
    walk(p,'portal','lane','outside')
    walk(p,'door','home','rabbit')
    walk(p,'portal','stairs','upstairs')
    walk(p,'look','bear','modal')
    assert p.evaluate('JSON.parse(localStorage.family).farm.story')==5
    click(p,'#modal .close')
    back(p);back(p)
    preview(p,'')
    assert p.evaluate("""() => ['2026-11-30','2026-12-01','2027-01-03','2027-01-04'].map(day=>FarmDay.time(new Date(day+'T12:00')).christmas)""")==[False,True,True,False]
    assert p.evaluate("""() => ['12T09:00','14T07:59','14T08:00','14T14:59','14T15:00','28T10:00'].map(x=>FarmDay.time(new Date('2026-12-'+x)).school)""")==[False,False,True,True,False,False]
    p.reload()
    p.clock.run_for(300)
    p.keyboard.down('ArrowRight')
    p.clock.run_for(4800)
    p.keyboard.up('ArrowRight')
    assert data(p)['area']=='town',data(p)['player']
    p.evaluate("""() => {state.farm.residence.luna='kin:luna';Homestead.refresh()}""")
    preview(p,540)
    walk(p,'portal','school','school')
    assert 'luna' in actors(p)
    assert not errors,errors
    p.close()
    # A fresh install now shows code entry. Exercise the visitor's empty
    # household from an admitted session, like the guest fixture in farm-night.
    p,errors=household(browser,10,0)
    p.evaluate("""() => {
      state.profile={id:'guest',name:'Visitor'};
      state.members=[];
      Homestead.open();
    }""")
    click(p,'#farm-clock')
    click(p,'#farm-visit')
    assert data(p)['visiting'] and len(data(p)['doors'])==1
    click(p,'#farm-clock')
    click(p,'#farm-return-home')
    assert not data(p)['visiting'] and p.evaluate('state.members.length')==0
    assert not errors,errors
    p.close()
    print("PASS two houses, bedtime, school, backyard, town, Panera, native bridge, holidays")
def test_routines(browser):
    p,errors=household(browser,6,29,day=14)
    walk(p,'door','home','rabbit')
    assert all(actors(p)[k]['asleep'] for k in ['mei','ramya'])
    p.clock.fast_forward(58000)
    p.clock.run_for(1500)
    assert actors(p)['mei']['trip']
    assert actors(p)['ramya']['asleep']
    p.clock.run_for(13000)
    pair=actors(p)
    assert not pair['mei']['trip'] and pair['mei']['face']=='up' and pair['mei']['x']==108,pair
    assert 'luna' not in pair and pair['ramya']['asleep']
    walk(p,'look','breakfast','modal')
    click(p,'#modal .close')
    preview(p,540)
    assert 'luna' not in actors(p)
    assert not actors(p)['ramya']['bed']
    preview(p,750)
    assert set(actors(p))=={'ramya'}
    walk(p,'portal','stairs','upstairs')
    a=actors(p)['mei']
    assert a['bed'] and not a['asleep'] and a['x']==273
    walk(p,'person','mei','modal')
    assert 'quilt' in p.locator('#modal').inner_text()
    click(p,'#modal .close')
    preview(p,1410)
    assert set(actors(p))=={'luna'}
    back(p)
    assert all(actors(p)[k]['asleep'] for k in ['mei','ramya'])
    preview(p,'')
    assert p.evaluate("""() => ['26T13:00','28T11:59','28T12:00','28T13:59','28T14:00'].map(x=>FarmDay.time(new Date('2026-12-'+x)).nap)""")==[False,False,True,True,False]
    assert p.evaluate("""() => ['26T06:29','26T06:30','27T07:59','28T08:00'].map(x=>FarmDay.time(new Date('2026-12-'+x)).breakfast)""")==[False,True,True,False]
    assert not errors,errors
    p.close()
    print('PASS wake-up, breakfast, weekday guest-room nap and late-night sleep')

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
        test_routines(b)
        run(b)
        b.close()
