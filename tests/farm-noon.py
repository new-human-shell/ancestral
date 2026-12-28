"""Walk the arcade, find each resident and try all six lunches."""
import importlib.util, os
from pathlib import Path
from playwright.sync_api import sync_playwright
spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p,errors=farm.household(browser,11,55)
    def shot(name):
        if os.getenv('NOON_SHOTS'):p.screenshot(path='/tmp/noon-'+name+'.png')
    def words():
        return p.locator('#modal').inner_text()
    def pick(*keys):
        for key in keys:
            sel=f'[data-choice="{key}"]'
            assert p.locator(sel).count(),(key,words(),errors)
            farm.click(p,sel)
            assert not errors,errors
    def close():
        if p.evaluate('modal.open'):farm.click(p,'#modal .close')
    def visit(k):
        p.evaluate('k=>FarmLife.open(k)',k);p.clock.run_for(150)
        assert not errors,errors
    def walk(k,area=None):
        farm.walk(p,'portal' if area else 'look',k,area or 'modal',40000)
        assert not errors,errors
    def see(k):
        visit('noon-people')
        pick(k,'work')
        for _ in range(33):
            p.clock.run_for(275)
            assert not errors,errors
            if p.evaluate('modal.open'):break
        assert 'noon:'+k in farm.actors(p) and k.title() in words(),(k,words(),errors)
        assert p.evaluate('document.querySelector("#modal").scrollWidth<=innerWidth')
    def talk(k,*cmd):
        see(k)
        pick('talk',*cmd)
    def book(k):
        return p.evaluate('k=>FarmNoon.book(k)',k)
    visit('campus-courtyard')
    walk('notices')
    pick('west')
    assert farm.data(p)['area']=='noon-arcade'
    shot('arcade')
    for k in ['tower','office','hall','press','club','roof','lunch']:
        walk(k,'noon-'+k)
        shot(k)
        walk('object1')
        close()
        walk('exit','noon-arcade')
    walk('tree')
    pick('roof')
    walk('exit','noon-arcade')
    walk('exit','campus-courtyard')
    p.set_viewport_size({'width':320,'height':689})
    talk('vanessa','seat1','seat3','seat0','seat2','seat5')
    assert len(book('vanessa')['brought'])==5
    shot('chairs')
    pick('sit','guess','say')
    assert book('vanessa')['moved']
    talk('danielle','test','plug0','plug1','test','plug2','test')
    assert 'singing' in words()
    shot('movie')
    talk('joel','stack','keep','out','keep','out','keep','out')
    assert book('joel')['sorted']
    talk('jami','earlier','earlier','try')
    assert 'locked' in words()
    pick('earlier','try','stay','knock')
    assert book('jami')['slot']=='4:45 PM'
    talk('tamsin','word0','old','backpage','grade','yes','next','no','next','yes','next')
    assert book('chris')['votes']==[True,False,True]
    talk('chris','no','next','no','next','no','next','ask','move')
    talk('daniel','mo','mi','next','mo','next','mi','next','ma')
    assert book('daniel')['we']=='ma'
    talk('jaimie','line1','line0','line1','open')
    assert 'empty' in words()
    talk('janelle','left','right','keep')
    assert book('janelle')['word']=='almostbirthday'
    talk('andy','say0','say0','say1','letter')
    talk('amelie','turn')
    shot('strip')
    assert 'other side' in words()
    pick('turn','wrap2','turn','wrap0','turn')
    assert book('amelie')['loops']==[1,2,0]
    talk('tadeg','start','lunch','note','save')
    p.reload();p.clock.run_for(360)
    visit('noon-walk')
    pick('resume','skip')
    assert book('walk')['pictures'][0]['code']=='pocket'
    for code,route in [('terrace','skip'),('tree','kite skip'),('two','lunch note sit skip'),
                       ('down','note offer skip'),('up','table cart lunch note ride')]:
        visit('noon-walk')
        pick('start',*route.split())
        assert book('walk')['pictures'][0]['code']==code,(code,words())
    # A cart, two bags and a table can all get upstairs together.
    shot('elbows')
    pick('after','again')
    for k in p.evaluate('FarmNoon.keys'):
        assert book(k).get('done'),(k,book(k))
        see(k)
        pick('more')
        close()
    p.evaluate('FarmDay.present()')
    assert farm.data(p)['area']=='rabbit' and not farm.data(p)['time']['preview']
    assert not errors,errors
    p.close()


def audit(browser):
    p,errors=farm.household(browser)
    result=p.evaluate("""()=>{
      const errors=[],N=FarmNoon;
      for(const k of N.keys){
        const c=N.cast[k];
        if(c[7].length!==N.slots.length||c[8].length!==N.slots.length||!N.shift(k,N.base(k)))errors.push(k);
      }
      for(const id of Object.keys(N.rooms)){
        for(const weekday of [true,false])for(const minutes of N.slots){
          const t={...FarmDay.time(),weekday,minutes};
          if(N.here(id,t).length>12)errors.push([id,minutes]);
        }
        FarmLife.open('noon-'+id);
        // The shared street also has marks from the day off and camera.
        // Dispatch each native noon prop using its own target metadata.
        for(const o of N.make('noon-'+id,FarmDay.time()).targets.filter(t=>t.kind==='look')){
          try{
            N.use(o);
            if(!modal.open)errors.push([id,o.id,'no action']);
            else closeModal();
          }catch(e){errors.push([id,o.id,e.message]);}
        }
      }
      return errors;
    }""")
    assert not result and not errors,(result,errors)
    p.close()


if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:
            audit(b)
            run(b)
    print('Five to twelve passed every room, all twelve friends, the six lunches and the trip home.')
