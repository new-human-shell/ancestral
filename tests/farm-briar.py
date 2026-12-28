"""A century-long exposure, from Grandma's album through the back fields."""
import importlib.util
import os
from pathlib import Path
from ways import reveal
from playwright.sync_api import sync_playwright


def module(name):
    path = Path(__file__).with_name(name+'.py')
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


farm = module('farm-day')
elsewhere = module('farm-elsewhere')
areas = ['briar-'+name for name in 'fields barn wire signals garden woods yard kitchen'.split()]


def run(browser):
    p, errors = farm.household(browser, 15, 30)
    p.context.set_offline(True)
    p.set_viewport_size({'width': 340, 'height': 720})
    p.set_default_timeout(3500)
    elsewhere.AREAS = ['briarwood', 'neighborhood', 'grandma', 'elsewhen',
                       'annex', 'clocks', 'bits', 'bindery', 'stacks', 'carolina', 'garden',
                       'edmonton', 'santabarbara', 'trading', 'california', 'apartment', 'escondido'] + areas
    elsewhere.check_maps(p)

    def page(key):
        p.clock.run_for(120)
        assert not errors, (key, errors)
        assert p.evaluate("!modal.open || modal.scrollWidth <= modal.clientWidth+1"), ('horizontal scroll', key)

    def press(*keys):
        p.evaluate("""keys => {for(const key of keys){
          const b=modal.querySelector('[data-away="'+key+'"]');
          if(!b)throw Error(key+' '+modal.innerText);
          b.click();
        }}""", list(keys))
        page(keys)

    def state():
        return p.evaluate('FarmBriar.state()')

    def tap(key):
        reveal(p, p.locator(f'[data-away="{key}"]'))
        p.locator(f'[data-away="{key}"]').tap()
        page(key)

    def snapshot(label, ms=350):
        if os.environ.get('BRIAR_SHOTS'):
            p.clock.run_for(ms)
            p.screenshot(path=os.environ['BRIAR_SHOTS']+'/br-'+label+'.png')

    def visit(place):
        p.evaluate('(id)=>FarmGame.visitPlace(id)', place)
        page(place)
        assert farm.data(p)['area'] == place

    def walk(key, kind='look', expected='modal'):
        farm.walk(p, kind, key, expected, 36000)
        page(key)

    def close():
        farm.click(p, '#modal .close')

    def body():
        return p.locator('#modal-content').inner_text()

    def reload():
        p.reload()
        p.clock.run_for(300)
        page('reload')

    def open_task(id, key):
        p.evaluate("""([id,key])=>{
           const t=FarmDay.time(),m=FarmElsewhere.make('briar-'+id,t);
           FarmElsewhere.use(m.targets.find(q=>q.id===key),t);
        }""", [id,key])
        page(key)

    # All props and all cast members lead to a real page on a clean save.
    failures=p.evaluate("""ids=>{
      const out=[];
      for(const id of ids){
        const t=FarmDay.time(),m=FarmElsewhere.make(id,t);
        for(const q of m.targets.filter(q=>q.kind==='look')){
          FarmElsewhere.use(q,t);
          if(!modal.open||!modal.innerText)out.push([id,q.id]);
          closeModal();
        }
        for(const person of FarmElsewhere.locals(id,t)){
          FarmElsewhere.talk({person},t);
          if(!modal.open||!modal.innerText)out.push([id,person.name]);
          closeModal();
        }
      }
      return out;
    }""",areas)
    assert not failures and not errors, (failures,errors)
    assert len(state()['met']) == 11

    visit('briarwood')
    walk('field-map')
    snapshot('map')
    tap('walk')
    assert farm.data(p)['area'] == 'briar-fields'
    snapshot('fields')
    walk('barn','portal','briar-barn')
    walk('past:petie','person')
    snapshot('petie')
    press('task')
    snapshot('gate-0')
    press('left','left','turn')
    assert 'clips' in body()
    press('reset','hint')
    assert 'Archie' in body()
    press('up','up')
    reload()
    p.evaluate("FarmLife.open('briar-court')")
    assert len(state()['mission']['trail']) == 3
    press('up','up','turn',*['right']*8,'next')
    snapshot('gate-1')
    press(*['up']*5,'turn',*['right']*7,'turn',*['down']*5,'next')
    snapshot('gate-2')
    press(*['up']*6,'turn',*['right']*6,'turn',*['down']*6,'turn',*['right']*6)
    assert state()['plates'] == ['barn']
    snapshot('barn')
    press('next')
    walk('letters')
    snapshot('diaries')
    press('charles')
    assert 'Pipes' in body()
    press('mickey','charles','mickey','charles','mickey','charles','wish','next')

    walk('rescue')
    press('chart','listen-0','listen-1')
    snapshot('flare')
    press('right','right','up','chart','tin','listen-1','listen-2')
    snapshot('drift')
    img=p.locator('canvas.away-picture')
    box=img.bounding_box()
    img.tap(position={'x':box['width']*120/170,'y':box['height']*35/110})
    press('chart','rub','another','another')
    snapshot('towel')
    press('done','next')
    assert state()['towels'] == 3

    walk('timer')
    press('wait','wait','wait','wait')
    assert 'attractive' in body() or 'photograph' in body()
    press('reset','hide','hide')
    snapshot('timer')
    press('hide','walk')
    snapshot('portrait')
    press('keep','next')

    walk('comic')
    snapshot('comic')
    img=p.locator('canvas.away-picture')
    box=img.bounding_box()
    img.tap(position={'x':box['width']*41/166,'y':box['height']*21/126})
    press('panel-2','panel-2','panel-3','panel-3','panel-4','panel-7')
    snapshot('comic-solved')
    press('finish','next')

    walk('fence')
    press('raise','raise')
    snapshot('jump')
    press('door-0','door-2','door-1','inspect','order','beam-0')
    snapshot('laser')
    reload()
    p.evaluate("FarmLife.open('briar-fence')")
    press('beam-3','test')
    snapshot('escape')
    press('throw','kitchen')
    walk('negative-tray')
    press('plate-4')
    assert 'overlap' in body()
    snapshot('tray')
    press(*['plate-'+str(i) for i in range(6)],'light')
    snapshot('sitting',4400)
    assert len(state()['plates']) == 6
    p.evaluate("FarmLife.set('age',28)")
    reload()
    open_task('kitchen','negative-tray')
    press('sign','notes','editor')
    for i in range(6):
        press('slip-'+areas[i+1].replace('briar-',''),'claim-'+str(i%2),'tray','notes','editor')
    assert len(state()['slips']) == 6
    assert p.evaluate("FarmLife.get('discoveries').includes('briar-grown')")

    open_task('fields','deposit')
    press('steak','withdraw','ball','withdraw','ball','withdraw','ball','withdraw','ribbon')
    assert state()['ribbon']
    open_task('kitchen','negative-tray')
    snapshot('ribbon')
    for i,key in enumerate(['woods','yard','barn','garden','signals']):
        p.evaluate('n=>FarmAlbum.photo(n,FarmDay.time())',i)
        press('print')
        assert farm.data(p)['area'] == 'briar-'+key
        farm.back(p)
        assert farm.data(p)['area'] == 'briar-fields'
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
        run(browser)
        browser.close()
        print('Back fields, six negatives, darkroom and the next generation passed')
