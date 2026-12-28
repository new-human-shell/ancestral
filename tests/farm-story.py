"""A blank install, a return to the farm and a little film on a second device."""
from ways import reveal
from pathlib import Path
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
import os,importlib.util,runpy
spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)

travel=runpy.run_path(str(Path(__file__).with_name("farm-habits.py")))["travel"]

def run(b):
    errors=[]
    def start():
        page=b.new_page(viewport={'width':360,'height':720},is_mobile=True,has_touch=True,timezone_id='UTC')
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.clock.install(time=datetime(2026,12,14,22,0,0,tzinfo=timezone.utc))
        page.clock.pause_at(datetime(2026,12,14,22,0,2,tzinfo=timezone.utc))
        page.goto(farm.URL)
        page.clock.run_for(350)
        assert not errors,errors
        return page
    def choose(s):
        assert p.locator(s).count(),(s,p.locator('#modal').inner_text()[:250],errors)
        reveal(p,p.locator(s).first)
        farm.click(p,s)
        assert not errors,errors
    def enter(*keys):
        for k in keys:choose('[data-choice="'+k+'"]')
    def story():
        choose('#farm-clock')
        choose('#life-player')
        enter('inside')
        assert farm.data(p)['role']=='jason'
        assert p.evaluate("state.profile.name==='You'&&state.members.length===0")
    def open_file(data):
        p.evaluate('data=>window.receiveBackup(JSON.stringify(data))',data)
        p.clock.run_for(120)
    p=start()
    story()
    assert 'story:mei' in farm.actors(p) and 'story:ramya' in farm.actors(p)
    assert farm.data(p)['area']=='rabbit'
    farm.walk(p,'bed','king','bed')
    choose('#farm-lights-out')
    p.reload()
    p.clock.run_for(350)
    assert farm.data(p)['asleep']
    choose('#farm-clock')
    choose('#life-player')
    assert not farm.data(p)['asleep'] and farm.data(p)['role']!='jason'
    choose('#farm-clock')
    choose('#farm-visit')
    choose('#farm-clock')
    assert not p.locator('#life-player').count() and not p.locator('#life-years').count()
    choose('#farm-return-home')
    story()
    assert farm.data(p)['asleep']
    farm.back(p)
    assert farm.actors(p)['story:solomon']['species']=='cat'
    farm.walk(p,'person','story:solomon','modal',27000)
    enter('toy2','toy1','toy0','ears','box')
    choose('#modal .close')
    travel(p,28,choose)
    assert farm.data(p)['viewpoint']=='luna' and farm.data(p)['area']=='rabbit'
    assert 'story:solomon' not in farm.actors(p)
    choose('#farm-clock')
    choose('#life-drawer')
    enter('photos','solomon')
    assert 'very small sock, then a scrap of paper, then a length of red yarn' in p.locator('#modal').inner_text()
    enter('behind')
    travel(p,3,choose)
    assert farm.data(p)['viewpoint']=='jason' and farm.data(p)['area']=='rabbit'
    choose('#farm-clock')
    choose('#life-drawer')
    choose('button[data-app=people]')
    enter('seminar','make','keep','shutter0','place2','finish')
    p.fill('[aria-label="Film title"]','A <b>film</b>')
    enter('ask0')
    choose('#modal .close')
    p.evaluate("""()=>{
        FarmElsewhere.ui.put('gardenVisits',[{age:3,day:20500,kind:'daisy',line:'Tiny white petals.'}]);
        FarmElsewhere.ui.put('other','do not send');
        FarmLife.set('chat',[{body:'also private'}]);
        window.AncestralNative={exportBackup:s=>window.out=JSON.parse(s)};
    }""")
    choose('#farm-clock')
    choose('#life-drawer')
    choose('button[data-app=journal]')
    enter('shelf','file')
    choose('[data-list=reels]')
    choose('[data-list=flowers]')
    enter('export')
    package=p.evaluate('window.out')
    assert set(package)=={'ancestralKeepsakes','reels','flowers'}
    assert set(package['reels'][0])=={'title','by','frames','who'}
    p.close()

    p=start()
    story()
    p.evaluate("FarmElsewhere.ui.put('other','keep me')")
    open_file({**package,'flowers':[dict(kind='nonsense',age=3,day=124)]})
    assert not p.evaluate("FarmLife.get('reels')")
    open_file({**package,'reels':[dict(package['reels'][0],frames=[[0,9],[0,1]])]})
    assert not p.evaluate("FarmElsewhere.ui.get('gardenVisits')")
    open_file(package)
    enter('add','projector')
    reveal(p,p.locator('[data-choice=own0]'))
    assert 'A <b>film</b>' in p.locator('#modal').inner_text()
    enter('own0','next','guess','pick0')
    assert 'Lights up' in p.locator('#modal').inner_text()
    assert p.evaluate("FarmElsewhere.ui.get('other')==='keep me'")
    assert p.evaluate("FarmElsewhere.ui.get('gardenVisits')[0].line")=='Tiny white petals.'
    open_file(package)
    assert not p.locator('[data-choice=add]').count()
    choose('#modal .close')
    choose('#farm-clock')
    choose('#life-drawer')
    choose('button[data-app=journal]')
    enter('shelf','undo')
    assert not p.evaluate("FarmLife.get('reels')") and not p.evaluate("FarmElsewhere.ui.get('gardenVisits')")
    assert p.evaluate("FarmElsewhere.ui.get('other')==='keep me'")
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
        run(b)
        b.close()
        print('PASS standalone story, dark reload, guest boundaries, projector and flower handoff, undo')
