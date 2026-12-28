"""A private paper walk in public rooms. This uses only fictional sentences,
a local profile and the offline walking engine."""
from pathlib import Path
from ways import reveal
from playwright.sync_api import sync_playwright
import importlib.util
import os

spec=importlib.util.spec_from_file_location('farm',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p,errors=farm.household(browser,11,0)
    p.context.set_offline(True)
    p.set_default_timeout(3500)

    def body():return p.locator('#modal').inner_text()
    def name(k):return p.evaluate('k=>FarmLife.get(k)',k)
    def pages():return name('atlasPages')
    def save():return name('paperWalks')
    def first():return save()['walks'][0]
    def pins():return first()['pins']
    def take(label):
        if os.environ.get('WALK_SHOTS'):
            p.screenshot(path='/tmp/footsteps-'+label+'.png')
    def pause(n=100):
        p.clock.run_for(n)
        assert not errors,errors
        if p.locator('.fw').count():
            assert p.locator('.fw').evaluate('n=>n.scrollWidth<=n.clientWidth+2'),body()
    def tap(target):
        el=p.locator(target)
        assert el.count()==1,(target,body())
        reveal(p, el)
        el.evaluate('n=>n.scrollIntoView({block:"center",behavior:"instant"})')
        r=el.bounding_box()
        p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
        pause(125)
    def select(*keys):
        for k in keys:tap(f'#modal [data-choice="{k}"]')
    def close():tap('#modal .close')
    def op(k):
        p.evaluate('k=>FarmLife.open(k)',k)
        pause()
    def arrived(k):
        for i in range(60):
            if p.evaluate('modal.open'):break
            pause(500)
        assert p.evaluate('modal.open') and farm.data(p)['area']==k,(k,farm.data(p)['near'],errors)
        assert 'Take a rubbing' in body(),body()
    def write(s):
        op('atlas')
        select('new-place')
        p.locator('#atlas-input').fill(s)
        select('offline','keep')
        row=pages()[0]
        assert farm.data(p)['area']=='remember-'+row['id']
        farm.walk(p,'look','thing','modal',24000)
        select('footsteps')
        return row
    def rub():
        select('trace','rub','rub','rub','rub','next')

    a=write('Every Tuesday morning with Miri at Panera we turned a cup upside down. She said “An <i>island</i> & a boat!”. Unlisted source.')
    assert a['who']=='Miri' and a['day']==3 and a['time']==1 and a['prop']=='mug',a
    p.locator('.fw input').fill('The <i>secret</i> shortcut')
    p.locator('.fw textarea').fill('We made it to the pier.')
    select('paper-2','keep')
    assert p.locator('[data-choice="site-panera"]').get_attribute('aria-pressed')=='true'
    take('places')
    select('details','tone')
    tap('[data-take=line]')
    tap('[data-take=ritual]')
    p.locator('.fw input[type=text]').fill('Count the windows')
    select('preview')
    assert 'Unlisted' not in body() and 'Miri' in body() and 'island' in body()
    assert not p.locator('.fw i').count() and not save()['active']
    take('preview')
    select('place')
    assert save()['active']==first()['id'] and len(pins())==1
    assert 'Miri' not in str(save()) and 'island' not in str(save())
    close()
    b=write('We took our cat with Pepper to the library. A book on the carpet.')
    select('walk-'+first()['id'],'site-stacks','details','preview','place')
    close()
    c=write('On the pier with Ash by the sea stood a letter. Words nobody else knew.')
    select('walk-'+first()['id'],'site-loop-quay','details')
    tap('[data-take=name]')
    select('preview')
    assert 'Ash' not in body() and 'nobody' not in body()
    select('place')
    assert len(pins())==3
    key='pin-'+pins()[2]['id']
    select(key,'up')
    assert pins()[1]['place']=='loop-quay'
    select('undo','manage')
    assert pins()[2]['place']=='loop-quay'
    p.set_viewport_size({'width':320,'height':650})
    select('follow','go')
    arrived('panera')
    assert 'Come back' in body() and 'Miri' not in body() and 'island' not in body()
    select('wait')
    arrived('panera')
    assert p.evaluate('FarmDay.time().dayOfWeek')==2
    assert 'island' in body() and 'Unlisted' not in body()
    assert not p.locator('.fw i').count()
    take('booth')
    close()
    person=next(k for k in farm.actors(p) if k.startswith('paper-visitor-panera'))
    farm.walk(p,'person',person,'modal',24000)
    select('stay')
    assert len(next(row for row in pages() if row['id']==a['id'])['dates'])==1
    select('trace')
    paper=p.locator('.fw-rub')
    paper.evaluate('n=>n.scrollIntoView({block:"center",behavior:"instant"})')
    rect=paper.bounding_box()
    x,y=rect['x'],rect['y']+rect['height']/2
    p.mouse.move(x+1,y)
    p.mouse.down()
    p.mouse.move(x+rect['width']-1,y,steps=8)
    p.mouse.up()
    pause()
    assert pins()[0]['seen'] and pins()[0]['at']
    take('rubbing')
    select('next','go')
    arrived('stacks')
    assert 'Pepper' in body() and any(k.startswith('paper-visitor-stacks') for k in farm.actors(p))
    rub()
    select('go')
    arrived('loop-quay')
    assert 'Ash' not in body() and not any(k.startswith('paper-visitor') for k in farm.actors(p))
    rub()
    assert 'We made it to the pier.' in body()
    pause(4200)
    p.set_viewport_size({'width':812,'height':375})
    select('next','prev','reply')
    p.locator('.fw textarea').fill('There is room for two.')
    select('keep')
    assert first()['reply']=='There is room for two.'
    take('picture')
    select('manage','pause')
    assert not save()['active']
    close()
    p.reload()
    pause(350)
    op('footsteps')
    select('walk-'+first()['id'],'activate','open','follow')
    assert 'room for two' in body()
    select('manage',key,'remove','lift')
    assert len(pins())==2
    select('undo')
    assert len(pins())==3
    close()
    op('atlas')
    select('place-'+c['id'],'edit')
    p.locator('[data-at=title]').fill('A different afternoon')
    select('keep')
    op('footsteps')
    select('manage')
    assert 'Hidden' in body()
    select(key,'change','details','preview','place')
    assert 'Hidden' not in body()
    close()
    op('atlas')
    select('place-'+c['id'],'store','drawer','place-'+c['id'],'restore')
    close()
    op('footsteps')
    select('manage')
    assert 'Hidden' in body()
    select('remove','erase')
    assert 'undo' not in save() and not save()['walks'] and len(pages())==3
    close()

    # The line is a draft, never placed on first contact.
    op('my-words')
    select('mei')
    p.locator('.little-life textarea').fill('I put a lamp in the window.')
    select('keep','line0','footsteps')
    assert p.locator('[data-at=who]').input_value()=='Mei'
    assert len(pages())==3
    close()
    for visiting in [True,False]:
        p.evaluate('visiting=>FarmLife.start({profile:{id:"second",name:"Mara"},visiting})',visiting)
        op('footsteps')
        assert 'shortcut' not in body() and 'Miri' not in body()
        if visiting:assert 'own farm' in body()
        else:assert 'Fold a new walk' in body()
        close()
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS offline footsteps, permission proof, shared ritual, rubbing, panorama, archive, undo and profile boundaries.')
