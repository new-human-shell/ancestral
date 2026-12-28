"""Explore Briarwood Road, the album and every Elsewhen visit on a phone."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import journey

spec = importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)
AREAS = ('neighborhood grandma briarwood oakhurst elsewhen edmonton santabarbara garden '
         'neighbor-street neighbor-gage neighbor-music neighbor-yard neighbor-campbell neighbor-nash neighbor-scott '
         'neighbor-first neighbor-second neighbor-screening neighbor-cutting neighbor-glass neighbor-shed neighbor-oven neighbor-stairs '
         'california apartment trading escondido escondido-house escondido-low carolina annex clocks bits bindery stacks optimal-studio '
         'reach-square reach-hall reach-orchard reach-isle reach-summit reach-dock reach-press reach-tram reach-loft reach-song '
         'hours-home hours-town hours-panera hours-heb hours-school hours-ihop hours-reading hours-sound hours-garden '
         'campus-courtyard campus-office campus-class campus-dig campus-meeting campus-tide campus-snow campus-rink campus-shelves campus-glass campus-window '
         'noon-arcade noon-tower noon-hall noon-office noon-press noon-roof noon-club noon-lunch '
         'bindery-yard bindery-edit bindery-wire bindery-press bindery-loft bindery-stacks bindery-garden bindery-letter bindery-stage bindery-dinner '
         'cord-office cord-moon cord-cup cord-cat cord-house cord-field cord-paper cord-stairs cord-far '
         'thursday-car thursday-pier thursday-river '
         'dawn-porch dawn-wood dawn-bridge dawn-reed dawn-hide dawn-hill dawn-orchard '
         'hill-west hill-stone hill-east hill-shop hill-school hill-lamp '
         'nocturne-landing nocturne-frame nocturne-glass nocturne-scale nocturne-patch nocturne-road nocturne-breath nocturne-eaves '
         'flat-court0 flat-court1 flat-court2 flat-court3 flat-debbie flat-breezy flat-erin flat-sakura flat-avery flat-leda flat-isha flat-hayley flat-emily flat-michelle flat-rae flat-madeleine flat-jocelyn flat-marjorie flat-kara flat-rachel flat-serina flat-michael flat-nazanin flat-tadeg flat-joel flat-jami flat-danielle flat-vanessa flat-tamsin flat-chris flat-jaimie flat-daniel flat-janelle flat-andy flat-amelie flat-charles flat-max flat-tracy flat-eva flat-kira flat-linn flat-kathy flat-diana flat-jenni '
         'dayoff-yard dayoff-bus dayoff-garden dayoff-court dayoff-parade dayoff-hall dayoff-fields dayoff-cut dayoff-arches dayoff-lido dayoff-extra '
         'midnight-crossing midnight-market midnight-porch midnight-dock '
         'lot-market lot-hall lot-pier '
         'lift-yard lift-flat lift-car lift-0 lift-1 lift-2 lift-3 lift-4 lift-5 lift-6 lift-7 lift-8 lift-9 lift-10 lift-11 lift-12 lift-13 lift-14 lift-15 lift-seam0 lift-seam1 lift-seam2 lift-seam3 lift-seam4 lift-seam5 lift-seam6 lift-seam7 '
         'row-square row-wash row-signal row-lockup row-cinema row-river row-table row-studio row-roof '
         'loop-market loop-counter loop-garden loop-wye loop-tower loop-garage loop-strand loop-hall loop-booth '
         'loop-quay loop-book loop-steps').split()


def check_maps(page):
    # Verify the four-pixel foot grid reaches every entrance and interaction,
    # including every station platform. Agents can move out of the way.
    failures = page.evaluate("""ids=>{
      const errors=[];
      for(const id of ids){
        const t=FarmDay.time(),m=FarmElsewhere.make(id,t),b=m.bounds;
        const people=FarmElsewhere.locals(id,t);
        // A room can have spare seats for later visitors. Check capacity
        // and keep testing reachability even for temporarily empty seats.
        const seats=m.spots?.jing?[...m.seats,m.spots.jing]:m.seats;
        if(people.length>seats.length)errors.push([id,'cast',people.length,seats.length]);
        const clear=(x,y)=>x-4>=b.x&&y-2>=b.y&&x+4<=b.x+b.w&&y+2<=b.y+b.h&&
          !m.blocks.some(q=>x+4>q.x&&x-4<q.x+q.w&&y+2>q.y&&y-2<q.y+q.h);
        const nodes=[m.spawn],seen=new Set();
        for(const {x,y} of nodes){
          for(const [u,v] of [[x+4,y],[x-4,y],[x,y+4],[x,y-4]]){
            const key=u*m.h+v;
            if(!seen.has(key)&&clear(u,v)){seen.add(key);nodes.push({x:u,y:v});}
          }
        }
        for(const q of [...m.targets,...seats]){
          if(!nodes.some(p=>Math.hypot(p.x-q.x,p.y-q.y)<14))errors.push([id,q.id||q]);
          if(q.arrival&&!clear(q.arrival.x,q.arrival.y))errors.push([id,q.id,'arrival']);
          if(q.kind==='portal'&&q.to!=='town'&&!(q.to==='family-nc'&&q.townLink)&&!FarmElsewhere.isArea(q.to))errors.push([id,q.to]);
        }
      }
      return errors;
    }""", AREAS)
    assert not failures, failures


def test(browser):
    p, errors = farm.household(browser, 10, 15, day=14)
    p.set_default_navigation_timeout(20000)
    p.set_default_timeout(3000)
    check_maps(p)

    def visit(area):
        p.evaluate('(a)=>FarmGame.visitPlace(a)', area)
        p.clock.run_for(100)
        assert farm.data(p)['area'] == area

    def walk(key, kind='look', expected='modal'):
        farm.walk(p, kind, key, expected, 30000)

    def close():
        farm.click(p, '#modal .close')

    def body():
        return p.locator('#modal-content').inner_text()

    def choose(*ids):
        for name in ids:
            button = f'[data-away="{name}"]'
            assert p.locator(button).count(), (name, body(), errors)
            farm.click(p, button)

    def date(iso):
        farm.preview_date(p,iso)

    def marks():
        assert 'time travel void' in body()
        journey(p,'void')
        farm.click(p,'[data-choice="clocks"]')
        farm.click(p,'[data-choice="marks"]')

    def later(area, key):
        visit(area)
        walk(key)

    walk('town', 'portal', 'town')
    walk('neighborhood', 'portal', 'neighborhood')
    walk('past:neighbor', 'person')
    assert 'Dipper’s person' in body()
    close()
    walk('grandma', 'portal', 'grandma')
    walk('album')
    assert 'Jack in the woods' in body()
    choose('flip')
    assert 'Oct.' in body()
    choose('flip', 'guess', 0, 0)
    assert 'I told Grandma' in body()
    choose('there')
    assert farm.data(p)['area'] == 'oakhurst'
    walk('fence')
    choose(2)
    p.clock.run_for(2200)
    assert 'intact' in body()
    close()
    farm.back(p)
    assert farm.data(p)['area'] == 'grandma'
    date('2026-12-16')
    assert p.evaluate('FarmAlbum.newMail(FarmDay.time())')
    walk('notes')
    assert 'One reply' in body()
    close()
    date('2026-12-18')
    walk('notes')
    choose(0)
    assert 'I told Grandma “Jack.”' in body() and 'This one is Oscar' in body()
    assert not p.evaluate('FarmAlbum.newMail(FarmDay.time())')
    choose('next')
    assert 'swing' in body()
    close()
    farm.back(p)
    date('2028-06-13')
    walk('past:neighbor', 'person')
    assert 'Dipper’s person' in body()
    close()
    date('2028-06-14')
    walk('past:neighbor', 'person')
    assert 'Nell' in body()
    close()
    p.evaluate('FarmDay.localTime()')

    later('briarwood', 'big-stick')
    choose(*(['right']*5))
    assert 'stick caught' in body()
    choose('left', 'left', 'left', 'turn', *(['right']*4))
    choose('turn')
    assert 'Too close to turn' in body()
    choose(*(['right']*5))
    assert 'Terms accepted' in body()
    close()
    walk('retriever')
    choose(0, 0, 1, 0)
    assert 'pilot' in body() and 'Yogi' in body()
    choose(1, 'down', *(['right']*5), 'up', 'up', 'right', 'right', 'right', 'up')
    assert 'aboard' in body()
    choose(*(['left']*3 + ['down']*4 + ['left']*5 + ['up']*2))
    assert 'Safe in harbor' in body()
    close()
    walk('map-home')
    choose(0, 1, 0)
    assert 'nose' in body()
    close()

    visit('elsewhen')
    walk('edmonton', 'portal', 'edmonton')
    walk('physics')
    choose(2)
    p.clock.run_for(2600)
    assert 'acceleration' in body()
    close()
    walk('pendulum')
    choose(2)
    assert '4 m' in body()
    close()
    farm.back(p)
    walk('santabarbara', 'portal', 'santabarbara')
    walk('copier')
    choose('duplex', 'staple', 'batch', 'batch', 'print')
    assert '80 / 200' in body()
    choose('fill', 'print')
    assert 'Paper jam' in body()
    choose('print', 'print', 'fill', 'print')
    assert '200 / 200' in body()
    close()
    walk('lecture')
    choose(0, 1, 0, 0, 0, 0)
    assert 'πr' in body()
    close()
    walk('dissertation')
    p.locator('.away-panel textarea').fill('A question <em>only</em>')
    choose('save', 0)
    assert p.locator('.away-panel textarea').input_value() == 'A question <em>only</em>'
    assert not p.locator('.away-panel em').count()
    close()

    later('california', 'drive')
    choose(1, 0, 0, 0, 0, 0, 0, 0, 1)
    assert '我想你' in body()
    choose(1, 0, 0, 1, 0)
    assert 'Four hours each way' in body()
    close()
    walk('apartment', 'portal', 'apartment')
    walk('first-tea')
    choose(0, 1)
    assert 'oolong' in body()
    close()
    farm.back(p)
    assert farm.data(p)['area'] == 'california'

    later('trading', 'bell')
    choose(0, 0, 1, 0)
    assert 'New York Stock Exchange' in body() and 'It’s me' in body()
    choose(0, 0)
    assert 'sound in my hand' in body()
    close()
    later('escondido', 'moving')
    choose(0, 0, 0, 0, 0, 0)
    assert 'Texas' in body()
    close()
    walk('blocks')
    choose(2, 2, 0, 0)
    assert 'laugh' in body()
    close()

    p.evaluate("FarmLife.set('wrap',true)")
    later('carolina', 'gift')
    assert 'woven cloth' in body()
    choose(1, 0)
    assert 'handprint' in body()
    close()
    assert 'past:grown-luna' in farm.actors(p)
    walk('past:grown-luna', 'person')
    choose(1)
    assert 'change my mind' in body()
    close()
    walk('future-letter')
    choose(0)
    assert 'Letters in the house' in body()
    close()
    farm.back(p)
    walk('years')
    marks()
    farm.click(p, '[data-choice="apartment"]')
    assert farm.data(p)['area'] == 'apartment'
    walk('first-calendar')
    choose(1)
    marks()
    farm.click(p, '[data-choice="age28"]')
    assert 'time travel luna 28' in body()
    journey(p,'luna 28')
    assert farm.data(p)['viewpoint']=='luna'
    p.evaluate("FarmLife.open('growing')")
    farm.click(p, '[data-choice="before"]')
    assert farm.data(p)['area'] == 'santabarbara'
    walk('past:grad-jason', 'person')
    choose(0)
    assert 'Luna. Like the moon.' in body()
    close()
    visit('carolina')
    assert 'past:grown-luna' not in farm.actors(p)
    walk('place-setting')
    choose(2)
    marks()
    farm.click(p, '[data-choice="age3"]')
    assert 'time travel luna 3' in body()
    journey(p,'home')
    assert farm.data(p)['viewpoint']=='jason'
    assert p.evaluate("FarmLife.get('age')") == 3

    p.reload()
    p.clock.run_for(220)
    assert p.evaluate("FarmElsewhere.ui.get('copier').stack") == 200
    assert p.evaluate("FarmElsewhere.ui.get('prints')[0].guess") == 'Jack'
    assert p.evaluate("FarmElsewhere.ui.get('rang')") is True
    assert p.evaluate("FarmLife.get('age')") == 3
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        test(browser)
        browser.close()
    print('Briarwood Road, album, dogs, Elsewhen and future visits passed.')
