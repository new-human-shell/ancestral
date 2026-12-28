"""Play through the house, the experiments and a letter across two clocks."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec=importlib.util.spec_from_file_location("farm_day",Path(__file__).with_name("farm-day.py"))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)

def run(browser):
    p,errors=farm.household(browser,18,0)
    def state():return farm.data(p)
    def get(name):return p.evaluate("k=>FarmLife.get(k)",name)
    def tap(s):
        assert p.locator(s).count(),(s,errors,p.locator('#modal').inner_text()[:400])
        farm.click(p,s)
        assert not errors,(s,errors)
        assert p.evaluate("!modal.open||modal.scrollWidth<=modal.clientWidth+1"),('overflow',s)
    def press(*ids):
        for i in ids:tap('[data-choice="'+i+'"]')
    def route(k):p.evaluate('k=>FarmLife.open(k)',k);p.clock.run_for(90);assert not errors,(k,errors)
    def walk(k,expect='modal',kind='look'):
        farm.walk(p,kind,k,expect,27000)
        assert not errors,(k,errors)
    def phone(app):
        tap('#farm-clock');tap('#life-drawer');tap('button[data-app='+app+']')
    def travel(age):
        if p.locator('[data-choice=outlet]').count():press('outlet')
        else:
            if p.evaluate('modal.open'):done()
            tap('#farm-clock');tap('#life-outlet')
        for _ in range(35):
            if p.evaluate('FarmVoid.plugged()'):break
            p.clock.run_for(300)
        assert p.evaluate('FarmVoid.plugged()'),state()['area']
        tap('#farm-action');tap('[data-laptop-tab=tty]')
        for command in ('su','time travel luna '+str(age)):
            p.fill('#tty-input',command)
            p.keyboard.press('Enter')
            p.clock.run_for(120)
        assert not errors and state()['yearAge']==age,(errors,age)
    def done():tap('#modal .close')
    def reload():
        p.reload();p.clock.run_for(340);assert not errors,errors
    walk('home','rabbit','door')
    walk('mei',kind='person')
    press('overhear')
    done()
    walk('ramya',kind='person');press('borrow','accept')
    tap('button[data-app=thoughts]');done()
    walk('mei',kind='person');press('project','cup','history')
    assert 'Mei' in p.locator('#modal').inner_text();done()
    walk('table');press('invite');assert 'whyFour' in get('discoveries');done()
    walk('lab')
    press('numbers','add','add','add','lab')
    press('light','mirror0','mirror1','next','mirror0','mirror1','mirror2','next')
    press('mirror0','mirror1','mirror2','mirror3','mirror5')
    assert get('windows')==7,get('windows')
    press('lab','magnet','flip','push','push','lab','bridge','fold','roll','next')
    press('fold','fold','roll','next','raise','roll')
    assert get('river')==3
    press('lab','seed',*(['grow']*5),'lab','police')
    press('up','up','up','right','right','down','right','down','right','right','up','up')
    assert set(('police','magnet','numbers','seed','light','bridge')).issubset(get('discoveries')),get('discoveries')
    press('lab','words')
    p.fill('.little-life input','<i>Two paws!</i>')
    press('keep','recording','play')
    assert not p.locator('.little-life i').count()
    done()
    phone('lab');press('draw','lulu')
    p.locator('.life-pixel').tap(timeout=3000)
    p.fill('.little-life input','On the wall');press('pin')
    assert get('drawings')[0]['caption']=='On the wall'
    press('letter')
    letter='The light was on in the kitchen. <img src=bad> I saw your red crayon.'
    p.fill('.little-life textarea',letter);press('fold','seal','visit');travel(28)
    assert state()['viewpoint']=='luna' and state()['yearAge']==28 and state()['time']['minutes']==1080
    assert 'luna' not in farm.actors(p)
    assert 'self' in farm.actors(p)
    route('growing');press('home')
    walk('fridge');press('envelope','letter1')
    assert letter in p.locator('#modal').inner_text()
    assert not p.locator('.life-paper img').count()
    done()
    walk('ducks');press('inspect');done()
    walk('stairs','upstairs','portal')
    walk('car');press('inspect');done()
    walk('capsule');press('letter0')
    assert 'blanket' in p.locator('#modal').inner_text()
    done()
    walk('toy');press('inspect','ring','answer','three');travel(3)
    if p.evaluate('modal.open'):done()
    assert state()['yearAge']==3 and state()['viewpoint']=='jason'
    if state()['area']=='rabbit':walk('stairs','upstairs','portal')
    walk('toy');press('ring')
    assert 'I’m here' in p.locator('#modal').inner_text()
    done()
    for age in [5,8,15,28]:
        travel(age);route('growing')
        assert state()['yearAge']==age
        if age==5:press('switch','switch','switch','stay')
        if age==15:
            press('knock')
            p.fill('.little-life textarea','That song from the kitchen')
            press('leave')
        if p.evaluate('modal.open'):done()
    reload()
    assert state()['viewpoint']=='luna'
    if state()['area']!='rabbit':p.evaluate('FarmGame.goHome()')
    tap('#farm-clock');tap('#life-drawer');press('old-home')
    assert '/home' in p.locator('#modal').inner_text();done()
    travel(3)
    p.set_viewport_size({"width":320,"height":610});p.clock.run_for(250)
    phone('journal');press('remember','mei')
    p.fill('.little-life textarea','One spoon for each of us.')
    press('keep');done()
    phone('journal');press('shelf','slot1','save');done()
    route('ideas');press('forget');done()
    assert len(get('forgotten'))==1
    farm.preview_date(p,'2027-01-10')
    route('traces')
    assert len(get('happenings'))==8
    done();route('save-world');press('slot1','restore')
    assert not get('forgotten')
    press('undo');assert get('forgotten')
    assert not errors,errors
    p.close()
    p,errors=farm.household(browser,17,0)
    p.evaluate("""()=>{state.members=[];save();Homestead.open()}""")
    tap('#farm-clock');tap('#life-story');press('cast')
    assert 'story:mei' in farm.actors(p)
    assert p.evaluate("state.members.length")==0
    reload()
    walk('home','rabbit','door')
    assert 'story:luna' in farm.actors(p)
    tap('#farm-clock');tap('#life-story');press('cast')
    assert not farm.actors(p)
    assert not errors,errors
    p.close()
    print('PASS family life, 6 experiments, art, five ages, a letter found at home, local shelves and opt-in cast')

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
        run(browser)
        browser.close()
