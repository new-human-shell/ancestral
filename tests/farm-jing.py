"""Walk to the pear tree, watch the film and follow a lending-library book."""
import importlib.util, os
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import journey

spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p,errors=farm.household(browser,19,30)
    def shot(name):
        if os.getenv('JING_SHOTS'):p.screenshot(path='/tmp/jing-'+name+'.png')
    def pick(k):
        sel=f'[data-choice="{k}"]'
        assert p.locator(sel).count(),(k,p.locator('#modal').inner_text(),errors)
        farm.click(p,sel)
        assert not errors,errors
    def close():
        if p.evaluate('modal.open'):farm.click(p,'#modal .close')
    def words():
        return p.locator('#modal').inner_text()
    def visit(k):
        p.evaluate('k=>FarmLife.open(k)',k);p.clock.run_for(200)
        assert not errors,errors
    def walk(key,person=False,area=None):
        farm.walk(p,'person' if person else 'portal' if area else 'look',key,area or 'modal',24000)
        assert not errors,errors
    def who():
        walk('past:jing',True)
    def no(key):
        assert not p.locator('[data-choice="%s"]'%key).count()
    walk('town',area='town')
    walk('court',area='jing-landing')
    shot('court')
    walk('bell-note')
    pick('enter')
    assert set(farm.actors(p))=={'past:jing','past:doctor'}
    assert farm.actors(p)['past:doctor']['species']=='cat'
    shot('apartment')
    p.evaluate('''()=>{window.chimes=[];FarmScore.chime=s=>chimes.push(s)}''')
    p.clock.run_for(3800)
    assert p.evaluate('chimes.length')>0
    who()
    shot('hello')
    assert 'Jing' in words() and 'Jing Lin' not in words() and '26' in words()
    pick('name')
    assert 'Quiet Forest' in words()
    pick('home')
    assert 'Fujian' in words() and 'Shanghai' in words()
    pick('family')
    pick('keep')
    pick('bell')
    close()
    walk('tv')
    shot('film')
    pic=p.locator('canvas.life-pixel')
    frame=pic.evaluate('c=>c.toDataURL()')
    p.clock.run_for(1000)
    assert pic.evaluate('c=>c.toDataURL()')!=frame
    pick('pause')
    frame=pic.evaluate('c=>c.toDataURL()')
    p.clock.run_for(1000)
    assert pic.evaluate('c=>c.toDataURL()')==frame
    pick('notes')
    pick('arch')
    assert 'Arch Linux' in words() and 'window' in words()
    shot('arch')
    def terminal(cmd):
        p.evaluate('c=>{let a=document.getElementById("jing-keys");a.value=c;a.form.requestSubmit()}',cmd)
    terminal('cat doctor')
    assert 'line break' in words()
    terminal('<b>try</b>')
    assert '<b>try</b>' in words() and not p.locator('.jing-screen b').count()
    terminal('ring')
    assert p.evaluate("FarmLife.get('quietForest').rang")
    close()
    walk('past:doctor',True)
    pick('pet')
    pick('film')
    assert 'orange hair' in words()
    close()
    who()
    pick('job')
    assert '“Prostitute.”' in words()
    pick('ask')
    assert 'giggle' in words() and 'No.' in words()
    pick('hug')
    assert farm.data(p)['area']=='jing-landing'
    farm.walk(p,'look','bell','jing-flat',24000)
    who()
    pick('job')
    no('ask')
    close()
    p.evaluate('FarmLife.profile.age=14')
    who()
    no('job')
    close()
    p.evaluate('delete FarmLife.profile.age')
    walk('exit',area='jing-landing')
    walk('notice')
    pick('night')
    assert 'past:jing' in farm.actors(p)
    shot('bench')
    walk('bench')
    shot('visit')
    pick('sit')
    pick('stay')
    pick('later')
    pick('yes')
    walk('notice')
    pick('meet')
    assert 'past:jing' in farm.actors(p) and 'past:eli' in farm.actors(p)
    shot('club')
    who()
    assert 'good day' in words()
    pick('major')
    pick('question')
    for i in range(3):
        pick('q'+str(i))
        pick('answer'+str(i))
        pick('next')
    pick('library')
    pick('loan1')
    pick('bus')
    walk('bus')
    pick('drop')
    pick('hospital')
    walk('book')
    pick('ruth')
    pick('visit')
    walk('mail')
    pick('read')
    assert 'got off' in words()
    close()
    walk('folder')
    pick('future')
    assert 'time travel luna 5' in words()
    journey(p,'luna 5')
    assert 'I love him' in words() and 'can stay' in words()
    assert farm.data(p)['yearAge']==5
    shot('wedding')
    pick('guest')
    pick('draw0')
    pick('wedding')
    pick('after')
    assert 'two little bells' in words()
    pick('present')
    journey(p,'home')
    assert farm.data(p)['area']=='rabbit' and farm.data(p)['yearAge']==3 and not farm.data(p)['time']['preview']
    p.reload();p.clock.run_for(400)
    assert p.evaluate("FarmLife.get('quietForest').guest")=='Two little trees'
    visit('jing-landing')
    p.evaluate('FarmDay.previewMoment(FarmCallClock.day(FarmDay.time())*1440+752)')
    walk('exit',area='town')
    assert 'past:jing' in farm.actors(p)
    who()
    pick('flat')
    walk('bell')
    pick('wait')
    farm.walk(p,'look','bell','jing-flat',24000)
    assert 'past:jing' in farm.actors(p)
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:
            run(b)
    print('Jing, Doctor, the film, Arch, the bench, book cart and wedding passed.')
