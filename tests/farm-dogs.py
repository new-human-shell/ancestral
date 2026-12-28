"""Walk to Grandma’s pasture. Turn back the clock without writing or duplicating dogs."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright


modules = runpy.run_path(str(Path(__file__).with_name('farm-briar.py')))
farm, elsewhere = modules['farm'], modules['elsewhere']


def run(browser):
    p, errors = farm.household(browser, 10, 30)
    p.context.set_offline(True)
    p.set_viewport_size({'width': 360, 'height': 740})
    elsewhere.AREAS = ['grandma', 'briarwood', 'oakhurst', 'briar-pasture']
    elsewhere.check_maps(p)

    def snap(label):
        if os.getenv('DOG_SHOTS'):
            p.screenshot(path=os.environ['DOG_SHOTS']+'/dogs-'+label+'.png')

    def visit(place):
        p.evaluate('(place)=>FarmGame.visitPlace(place)', place)
        p.clock.run_for(150)
        assert farm.data(p)['area'] == place

    def choose(key):
        farm.click(p, f'[data-away="{key}"]')

    def close():
        farm.click(p, '#modal .close')

    def walk(kind, key, scene='modal'):
        farm.walk(p, kind, key, scene, 32000)
        assert not errors, errors

    # All dates, including fixed projections, should give exactly one placement.
    assert p.evaluate("""()=>{
      const rows=Object.values(FarmDogs.records);
      const before=n=>{
        const d=new Date(Date.UTC(Math.floor(n/10000),Math.floor(n/100)%100-1,n%100-1));
        return Number(d.toISOString().slice(0,10).replaceAll('-',''));
      };
      return rows.length===16&&rows.every(row=>{
        const {key,joined,arrived}=row;
        const here=n=>FarmDogs.arrivals(n).filter(x=>x.key===key).length;
        return !FarmDogs.alive(key,before(joined))&&FarmDogs.alive(key,joined)
          &&FarmDogs.alive(key,before(arrived))&&!FarmDogs.alive(key,arrived)
          &&!here(before(arrived))&&here(arrived)===1&&here(21000101)===1;
      });
    }""")
    assert p.evaluate("""()=>{
      const sprite=(key,n)=>FarmDogs.frame(FarmDogs.actor(key,n),'right',1);
      return new Set([sprite('simba',20120401),sprite('simba',20150401),
         sprite('simba',20260401),sprite('peter',20010401)]).size===4;
    }""")
    visit('grandma')
    snap('door')
    walk('portal','briar-pasture','briar-pasture')
    snap('pasture')
    current=set(farm.actors(p))
    assert {'past:peter','past:petie','past:katie','past:rex','past:roxy'} <= current
    assert not {'past:simba','past:archie','past:dipper'} & current
    assert len(current)==13
    walk('look','arrivals')
    snap('book')
    assert 'Jack' in p.locator('#modal').inner_text()
    choose(0)
    close()
    walk('look','supper')
    choose(0)
    assert p.evaluate("FarmLife.get('pastureSupper')===20261228")
    close()
    walk('person','past:peter')
    choose(0)
    p.clock.run_for(1000)
    snap('fetch')
    assert p.evaluate("FarmLife.get('discoveries').includes('pasture-peter')")
    close()
    # Both transitions happen on the threshold day, in either direction.
    for date, has_peter in [('2013-04-10', False),('2013-04-11', True),('2013-04-10',False)]:
        farm.preview_date(p,date)
        assert ('past:peter' in farm.actors(p)) == has_peter, (date, farm.actors(p))
        assert p.evaluate("FarmDogs.alive('peter', FarmDay.time())") != has_peter
    farm.preview_date(p,'2051-08-22')
    assert len(farm.actors(p))==16
    snap('future')
    walk('portal','barn-road','briarwood')
    farm.preview_date(p,'1998-12-31')
    assert {'past:petie','past:jack','past:charles','past:yogi'}<=set(farm.actors(p))
    assert len(farm.actors(p))==8
    walk('portal','briar-pasture','briar-pasture')
    assert not {'past:petie','past:jack'} & set(farm.actors(p))
    farm.preview_date(p,'1962-04-01')
    assert not farm.actors(p)
    walk('portal','exit','grandma')
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
        run(browser)
        browser.close()
        print('PASS farm gates, roll call, fetch, supper and 16 dog timelines')
