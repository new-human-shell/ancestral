"""The Hill across seven ages, two banks, and four watches a day."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('hill', Path(__file__).with_name('farm-hill.py'))
hill = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hill)


def neighborhood(browser):
    h = hill.Hill(browser)
    p = h.p
    h.last_year()
    for via, target in [('west', 'west'), ('shop', 'shop'), ('school', 'school'),
                        ('lamp', 'lamp'), ('exit', 'east'), ('stone', 'stone')]:
        h.walk(via, target)
        h.shot('street-' + target)
    h.walk('atlas')
    assert h.state()['post']['crossings'] >= 1
    h.pick('people', 'visit-1')
    h.wait()
    h.pick('hear', 'talk')
    assert h.state()['talk']['6-1'] >= 2
    # Every keeper should have one seat in one house for every watch,
    # including the rainy days, the supper gathering, and the night watch.
    places = p.evaluate('FarmHill.order')
    assert len(places) == 6
    people = p.evaluate("""() => {
      const S=FarmHill,H=FarmHillScript,reports=[];
      for(let age=0;age<=6;age++){
        let citizens=new Set();
        for(let bell=0;bell<24;bell++){
          const old=S.read(),s={...old,view:age,step:bell};
          const residents=S.order.flatMap(k=>FarmHillLives.here(s,k));
          if(residents.sort().join(',')!=='0,1,2,3')throw Error([age,bell]);
          residents.forEach(i=>citizens.add(FarmHillLives.actor(i,s).name));
        }
        S.visitYear(S.read(),age);
        for(const k of S.order){
          const id=S.room(k),map=H.make(id);
          if(map.seats.length!==H.locals(id).length)throw Error(id+' seats');
          for(const t of map.targets){
            if(t.kind==='portal'&&!H.has(t.to))throw Error(t.to);
            if(t.kind==='look'&&t.hillScript!==k)throw Error(id+' tag');
          }
        }
        reports.push([...citizens]);
      }
      return reports;
    }""")
    assert all(len(group) == 4 for group in people)
    assert people[0][2:] == people[1][:2] and people[2][2:] == people[3][:2]
    for year in range(7):
        h.visit('hill-years')
        h.pick('year-' + str(year), 'enter')
        for k in places:
            h.visit('hill-album')
            h.pick('list-' + str(year), 'slip-' + k)
            h.wait()
            assert hill.farm.data(p)['area'] == 'hill-' + k
        assert len(h.state()['notes']) == (year + 1) * 6
        for i in range(4):
            h.visit('hill-post')
            h.pick('order-' + str(i))
            good = p.evaluate("i=>FarmHillLives.wish(FarmHill.read(),i)", i)
            if not h.state()['works'].get(str(good)):
                h.pick('job')
                day = h.state()['step'] // 4 + 1
                seq = [(day + good + 2) % 8, (good + year + 5) % 8, good]
                h.pick('hint', 'pack-' + str((seq[0] + 1) % 8), *['pack-' + str(q) for q in seq])
            h.pick('walk')
            h.wait()
            h.pick('parcel')
            assert h.state()['post'][str(year) + '-' + str(i)]['mark']
    h.visit('hill-post')
    h.pick('unasked', 'lodge', 'mirror', 'lodge', 'album', 'column', 'story-0',
           'column', 'next', 'next', 'album', 'key', 'room', 'goods',
           'buy-lamp', 'buy-carpet', 'buy-birds', 'buy-tree', 'buy-book', 'lodge',
           'cloth', 'slot-1', 'sound-3', 'dye-4')
    h.shot('cloth')
    h.pick('play', 'save', 'sleep', 'museum', 'album', 'ledger', 'lodge')
    h.shot('lodge')
    house = h.state()['house']
    assert house['trim'][1] == 3 and house['dye'] == 4 and house['museum'] and house['mirror']
    h.visit('hill-marks')
    h.pick('cut-4', 'toggle', 'save', 'menu', 'market', 'deal-4')
    money = h.state()['money']
    h.pick('buy', 'sell')
    assert h.state()['money'] == money + 1
    h.pick('buy', 'sell')
    assert h.state()['money'] == money
    h.reload()
    assert h.state()['house'] == house
    assert p.evaluate("FarmHillLives.received(FarmHill.read())") == 28
    assert p.evaluate("FarmHillScript.summary().memories") == 42
    h.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        neighborhood(browser)
        browser.close()
        print('Hill · six walks, seven generations of neighbors, 42 impressions and 28 orders passed')

