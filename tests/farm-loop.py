"""Walk both directions, listen to twelve voices, and play the scenes on the Green Line."""
import importlib.util, os
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import journey
spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p,errors=farm.household(browser,12,5)
    def shot(name):
        if os.getenv('LOOP_SHOTS'):p.screenshot(path='/tmp/green-'+name+'.png')
    def pick(*keys):
        for key in keys:
            sel=f'[data-choice="{key}"]'
            assert p.locator(sel).count(),(key,words(),errors)
            farm.click(p,sel)
            assert not errors,errors
    def close():
        if p.evaluate('modal.open'):farm.click(p,'#modal .close')
    def words():
        return p.locator('#modal').inner_text()
    def visit(k):
        p.evaluate('k=>FarmLife.open(k)',k);p.clock.run_for(160)
        assert not errors,errors
    def walk(key,area=None):
        farm.walk(p,'portal' if area else 'look',key,area or 'modal',30000)
        assert not errors,errors
    def see(k):
        visit('green-people')
        pick(k,'work')
        for _ in range(36):
            p.clock.run_for(260)
            assert not errors,errors
            if p.evaluate('modal.open'):break
        assert 'tram:'+k in farm.actors(p) and p.evaluate('k=>FarmLoop.name(k)',k) in words(),(k,words(),errors)
    def story(k,*sequence):
        see(k)
        pick('work',*sequence)
        assert not errors,errors
    def info(k):
        return p.evaluate('k=>FarmLoop.book(k)',k)
    visit('row-square')
    walk('tram','loop-market')
    shot('market')
    walk('tram')
    shot('guide')
    pick('loop')
    shot('ride')
    pick('ride','reverse','ride','off')
    assert farm.data(p)['area']=='loop-market'
    for place,first,second,nxt in [('market','counter','garden','wye'),('wye','tower','garage','strand'),
                              ('strand','hall','booth','quay'),('quay','book','steps','market')]:
        assert farm.data(p)['area']=='loop-'+place
        shot(place)
        for room in [first,second]:
            walk(room,'loop-'+room)
            shot(room)
            walk('object1')
            close()
            walk('exit','loop-'+place)
        walk('east','loop-'+nxt)
    walk('west','loop-quay')
    walk('exit','row-square')
    # Preview a station and meet each person on an actual work shift.
    p.set_viewport_size({'width':354,'height':745})
    story('hayley','favorite','fruit','both')
    assert info('lunch')['apple']=='two-color'
    story('michelle','free','tomorrow')
    shot('chair')
    assert 'coat' in words()
    pick('present')
    assert 'time travel home' in words()
    journey(p,'home')
    assert not farm.data(p)['time']['preview']
    story('emily','part0','part2','send','five','more')
    story('rae','paper','fold0','fold1','fold1')
    assert 'wheels' in words()
    story('serina','foot2','there','foot2','foot2','foot1','foot0','foot1','show','crank','crank')
    shot('dino')
    story('madeleine','bell2','bell0','bell2','bell1','shift','bell2','bell1','bell2','bell0',
          'shift','bell1','bell0','bell1','bell2','bells','pitch2','down')
    assert info('madeleine')['ring']==[0,2,0,1]
    visit('loop-market')
    visit('green-line')
    pick('to-quay')
    assert 'Quay' in words() and 'to go' not in words()
    pick('off')
    assert farm.data(p)['area']=='loop-quay'
    visit('green-line')
    pick('to-wye','ride','bell')
    assert 'Madeleine' in words()
    pick('off')
    assert farm.data(p)['area']=='loop-wye'
    story('jocelyn','turn0','turn0','turn0','letter','read','read','read','read','read','read')
    story('marjorie','answer0','answer1','pause')
    p.reload();p.clock.run_for(340)
    story('marjorie','answer1','answer1','answer0','stay')
    assert info('marjorie')['stayed']
    story('kara','step0','step3','step4','step2','record1')
    shot('dance')
    pick('frame','frame','run','keep')
    story('rachel','take4','face4','photo','later','later','print')
    shot('booth-picture')
    story('michael','word0','word1','word4','next','next','keep')
    story('nazanin','guess6','next','next','next','next')
    shot('piano')
    pick('stay','apple')
    assert not info('lunch')['apple']
    assert all([info(k).get('piece') for k in p.evaluate('FarmLoop.keys')])
    for k in p.evaluate('FarmLoop.keys'):
        see(k)
        pick('more')
        close()
    visit('green-line')
    journey(p,'home')
    assert farm.data(p)['area']=='rabbit' and not farm.data(p)['time']['preview']
    assert not errors,errors
    p.close()


def audit(browser):
    p,errors=farm.household(browser)
    fail=p.evaluate("""()=>{
      const fail=[];
      for(const id in FarmLoop.maps){
        for(const weekday of [true,false])for(let minutes=0;minutes<1440;minutes+=30) {
          const t={...FarmDay.time(),minutes,weekday},n=FarmLoop.here(id,t).length;
          if(n>9)fail.push([id,weekday,minutes,n]);
        }
        const k='loop-'+id;
        FarmLife.open(k);
        for(const obj of FarmLoop.make(k,FarmDay.time()).targets.filter(t=>t.kind==='look')){
          try{
            FarmLoop.use(obj);
            if(!modal.open)fail.push([id,obj.id,'no action']);
            else closeModal();
          }catch(e){fail.push([id,obj.id,e.message]);}
        }
      }
      for(const k of FarmLoop.keys){
        if(!FarmLoop.next(k,FarmLoop.base(k)))fail.push([k,'no shifts']);
        if(!FarmTram.echo(k))fail.push([k,'no callback']);
      }
      return fail;
    }""")
    assert not fail and not errors,(fail,errors)
    p.close()


if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:
            audit(b)
            run(b)
    print('Green Line passed every stop, all twelve friends, the stair piano and the return trip.')
