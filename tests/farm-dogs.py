"""Walk to Grandma’s pasture. Turn back the clock without writing or duplicating dogs."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright


modules = runpy.run_path(str(Path(__file__).with_name('farm-briar.py')))
farm, elsewhere = modules['farm'], modules['elsewhere']


def run(browser):
    p, errors = farm.household(browser, 10, 30, vacation=True)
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
    # Each transition and its eve cover every distinct roster. Use the same
    # local casts the walking engine combines, including the two apartments.
    failures=p.evaluate("""()=>{
      const dogs=Object.values(FarmDogs.records),dates=new Set([20261228,21000101]);
      const rooms=['grandma','briarwood','oakhurst','briar-fields','briar-kitchen',
                   'neighborhood','neighbor-scott','beijing-home','hyderabad-home','briar-pasture'];
      const issues=[];
      for(const d of dogs)for(const n of [d.joined,d.arrived])dates.add(n);
      for(const date of dates)for(const offset of [-1,0]){
        const t=FarmDay.time(new Date(Math.floor(date/10000),Math.floor(date/100)%100-1,date%100+offset,10));
        const n=FarmDogs.day(t),seen={};
        for(const id of rooms)for(const p of FarmElsewhere.locals(id,t)){
          if(p.placeDog)(seen[p.placeDog]??=[]).push(id);
        }
        for(const {key,joined,arrived,home} of dogs){
          const own=['beijing','hyderabad'].includes(home)?home+'-home':home;
          const expected=n<joined?'':n<arrived?own:'briar-pasture';
          const actual=(seen[key]||[]).join(',');
          if(actual!==expected)issues.push([n,key,expected,actual]);
        }
      }
      return issues;
    }""")
    assert not failures, failures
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
    # An album action must leave us next to Mickey. The reconstruction
    # is earned by sorting all six pages, never just by seeing the print.
    walk('person','past:mickey')
    old=p.evaluate('FarmBriar.plates()')
    choose(1)
    assert farm.data(p)['area']=='briar-pasture'
    assert p.locator('#modal .away-photo canvas').is_visible()
    assert 'Piper' in p.locator('#modal').inner_text()
    snap('mickey-photo')
    choose('flip')
    assert 'Wilmington' in p.locator('#modal').inner_text()
    choose('return')
    assert 'Open the old photograph' in p.locator('#modal').inner_text()
    choose(1)
    choose('flip')
    choose('activity')
    assert p.locator('#modal [data-away="mickey"]').is_visible()
    assert farm.data(p)['area']=='briar-pasture'
    assert p.evaluate('FarmBriar.plates()')==old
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
    visit('neighborhood')

    def acquaintance():
        return p.evaluate("""()=>{
          const s=FarmLife.get('elsewhere',{});
          return [s.dipperDay,s.knowNell,FarmLife.get('discoveries',[]).includes('away-nell')];
        }""")

    for date in ('2019-03-17','2032-08-09','2019-03-18','2051-08-22','2032-08-08'):
        farm.preview_date(p,date)
        alive='2019-03-18'<=date<'2032-08-09'
        assert ('past:dipper' in farm.actors(p)) == alive
        before=acquaintance()
        walk('person','past:neighbor')
        body=p.locator('#modal').inner_text()
        assert ('Walk to the corner together' in body)==alive, (date,body)
        if not alive:
            assert 'Dipper’s person' not in body and before==acquaintance()
            if date<'2019-03-18':
                assert 'Dipper' not in body
            else:
                assert 'Visit Grandma’s pasture' in body
        close()
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
        run(browser)
        browser.close()
        print('PASS farm gates, roll call, fetch, supper and 16 dog timelines')
