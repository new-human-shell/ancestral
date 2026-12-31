"""Visit the baby in Wilmington on both sides of his birthday and first words."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 30, day=28)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    p.evaluate("FarmTowns.walk('wilmington');FarmLife.open('neighbor-nash')")
    p.clock.run_for(200)
    ev = p.evaluate

    def visit(day, expected):
        farm['preview_date'](p, day)
        people = ev("FarmElsewhere.locals('neighbor-nash',FarmDay.time())")
        assert [person['neighborKey'] for person in people] == expected
        ids = [a['id'] for a in farm['data'](p)['actors']]
        assert sorted(ids) == sorted('past:neighbor-' + key for key in expected)
        assert not errors, errors
        return people[-1]

    def talk():
        farm['walk'](p, 'person', 'past:neighbor-hayes', 'modal')
        assert not errors, errors
        return p.locator('.life-speaker').inner_text()

    def done():
        ev('closeModal()')
        p.clock.run_for(140)

    parents = ['nash', 'taylor']
    family = parents + ['hayes']
    visit('2026-08-21', parents)
    assert ev("FarmFamilyHistory.find('hayes',FarmDay.time())") is None
    newborn = visit('2026-08-22', family)
    assert newborn['birthday'] == '2026-08-22' and newborn['age'] == 0
    assert 'Newborn' in talk()
    done()
    baby = visit('2026-12-28', family)
    assert baby['appearance']['hair'] == 0 and baby['appearance']['swaddled']
    assert ev("""person=>{
      const sprite=FarmSprites.create(appearanceFor(person),0,person.age);
      const c=sprite.frame('down',0);
      const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      const top=Math.floor(data.findIndex((v,i)=>i%4===3&&v>0)/(4*c.width));
      return top===15 && sprite.frame('left',2)===c;
    }""", baby)
    assert '4 months old' in talk()
    portrait = p.locator('.life-speaker img').get_attribute('src')
    assert portrait == ev("p=>AvatarMaker.image(appearanceFor(p))", baby)
    # The infant gets a close-up, even if an adult style survives in a save.
    assert portrait != ev("p=>AvatarMaker.image({...appearanceFor(p),swaddled:false})", baby)
    assert portrait == ev("p=>AvatarMaker.image({...appearanceFor(p),facial:9,glasses:3})", baby)
    done()
    words = { '“Aaa… goo!”', '“Ooooh… ah!”', '“Brrr… pffft!”', '“Hee… hee!”' }
    for _ in range(4):
        words.remove(talk().splitlines()[0])
        done()
    assert not words
    ev("p=>FarmCards.exchange(p,'neighbor-nash',FarmDay.time())", baby)
    assert 'A wave will do.' in p.locator('#modal').inner_text()
    done()
    for key in family:
        entry = ev("key=>FarmFamilyHistory.find(key,{...FarmDay.time(),minutes:0})", key)
        assert entry['door'] == 'neighbor-nash'
        look = entry['person']['appearance']
        if key == 'hayes':
            assert entry['person'] == baby
        elif key == 'nash':
            dad = ev("AvatarMaker.namedPreset('nash','Male')")
            assert all(look[k] == dad[k] for k in ['hair', 'facial', 'expression'])
            assert (look['pants'], look['shoes']) == (8, 6)
        else:
            assert look['hairColor'] == '#6c402f' and look['stature'] == 'short'
    assert ev("""()=>{
      const [dad,mom]=FarmElsewhere.locals('neighbor-nash',FarmDay.time());
      const top=p=>FarmSprites.create(p.appearance,0,p.age).headOffset;
      return top(mom)>top(dad);
    }""")
    assert visit('2027-08-21', family)['appearance']['swaddled']
    toddler = visit('2027-08-22', family)
    assert toddler['age'] == 1 and toddler['appearance']['hair'] != 0
    assert not toddler['appearance'].get('swaddled')
    assert 'Moon!' in talk()
    assert p.locator('.life-speaker img').get_attribute('src') != portrait
    done()
    child = visit('2031-08-22', family)
    assert child['age'] == child['appearance']['visualAge'] == 5 and child['name'] == 'Hayes'
    # A return trip from childhood must restore the infant. The two voice
    # sounds play on the game's own Web Audio bus when music is enabled.
    visit('2026-12-28', family)
    p.clock.resume()
    ev("FarmScore.listenHere()")
    p.wait_for_function("FarmScore.inspect().state==='running' && FarmScore.inspect().track")
    played = ev("""()=>{
      const before=FarmScore.inspect().played;
      FarmElsewhere.talk({person:FarmElsewhere.locals('neighbor-nash',FarmDay.time())[2]},FarmDay.time());
      return FarmScore.inspect().played-before;
    }""")
    assert played == 2 and '4 months old' in p.locator('#modal').inner_text()
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium')) as b:
            run(b)
    print('PASS Hayes birthday, infant sprite, coos, family portraits and first words')
