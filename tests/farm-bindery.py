"""Print a two-sided volume, meet the nine readers and stage the actual copy."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('farm', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p, errors = farm.household(browser, 15, 30)
    p.context.set_offline(True)
    p.set_viewport_size({'width': 340, 'height': 720})
    p.set_default_timeout(4000)

    def shot(label):
        if os.getenv('BINDERY_SHOTS'):
            p.screenshot(path=os.environ['BINDERY_SHOTS'] + '/bd-' + label + '.png')

    def words():
        return p.locator('#modal').inner_text()

    def verify(key):
        assert not errors, (key, errors)
        if p.evaluate('modal.open'):
            assert 'undefined' not in words(), (key, words())
            assert p.evaluate('modal.scrollWidth <= modal.clientWidth+1'), (key, words())

    def visit(k):
        p.evaluate('k=>{ FarmLife.open(k) }', k)
        p.clock.run_for(120)
        verify(k)

    def pick(*keys):
        p.evaluate("""keys=>{for (const key of keys) {
          const button=modal.querySelector('[data-choice="'+key+'"]');
          if(!button || button.disabled)throw Error(key+' in '+modal.innerText);
          button.click();
        }}""", keys)
        p.clock.run_for(32)
        verify(keys)

    def wait_for_visit():
        for _ in range(45):
            p.clock.run_for(260)
            if p.evaluate('modal.open'):
                verify('visit')
                return
        raise AssertionError((farm.data(p)['area'], errors))

    def story(k, *keys):
        visit('bindery-guide')
        pick('almanac', 'story-' + k, *keys)

    def walk(key, target=''):
        farm.walk(p, 'portal' if target else 'look', key, target or 'modal', 22000)
        verify(key)

    def field(key, string):
        p.locator('[data-bd="'+key+'"]').fill(string)

    def state():
        return p.evaluate("FarmBindery.read()")

    def reload():
        p.reload()
        p.clock.run_for(300)
        verify('reload')

    def catalog(key):
        return p.evaluate("key=>FarmBinderyCast.people[key]", key)

    # All the neighbors who have a conversation also have an actual time
    # and room to meet. Every doorway points at a known room.
    assert p.evaluate("""()=>{
      const c=FarmBinderyCast, b=FarmBindery, e=FarmBinderyEditions;
      const pairs=new Set(), pair=(x,y)=>[x,y].sort().join('-');
      for(const weekday of [true,false])for(const minutes of c.slots){
        const t={weekday,minutes};
        for(const x of c.identifiers){
          const room=c.place(x,t);
          if(room)for(const y of c.here(room,t))if(x!==y)pairs.add(pair(x,y));
        }
      }
      for(const [x,y] of c.neighbors)if(!pairs.delete(pair(x,y)))throw Error(x+' '+y);
      if(pairs.size || c.neighbors.length!==36)throw Error('Missing pair');
      for(const k of c.identifiers)
        if(!c.next(k,c.people[k].home))throw Error('No shift for '+k);
      let count=0;
      for(const k of Object.keys(b.maps)){
        const m=b.make('bindery-'+k,FarmDay.time());
        for(const o of m.targets){
          if(o.kind==='portal'){
            if(!FarmElsewhere.isArea(o.to))throw Error(o.to);
            continue;
          }
          b.use(o);
          if(!modal.open || modal.innerText.includes('undefined'))throw Error(o.id);
          count++; closeModal();
        }
      }
      if(count!==44)throw Error('Unexpected number of objects '+count);
      for(let ms=0;ms<e.manuscripts.length;ms++){
        for(let bits=0;bits<32;bits++){
          const cuts=e.roles.map((_,i)=>(bits>>i)&1);
          const other=cuts.map(x=>1-x);
          if(e.total(ms,cuts)+e.total(ms,other)!==30)throw Error('Missing page');
          const q={ms,cuts};
          if(!e.valid({ms,cuts:e.closest(q)}))throw Error('No solution');
          if(e.valid(q)!==e.valid({ms,cuts:other}))throw Error('Unpaired forms');
        }
      }
      return true
    }""")
    verify('rooms')
    visit('loop-book')
    walk('stacks', 'bindery-stacks')
    walk('exit', 'bindery-yard')
    shot('start')
    walk('guide')
    shot('board')
    pick('walk', 'visit-edit')
    walk('wire', 'bindery-wire')
    walk('letter', 'bindery-letter')
    walk('garden', 'bindery-garden')
    walk('exit', 'bindery-stacks')
    walk('press', 'bindery-press')
    walk('lift', 'bindery-loft')
    walk('stage', 'bindery-stage')
    walk('dinner', 'bindery-dinner')
    walk('bells')
    pick('list', 'close')
    walk('exit', 'bindery-yard')
    walk('exit', 'loop-quay')
    walk('bindery', 'bindery-yard')
    walk('edit', 'bindery-edit')
    walk('cabinet')
    # Under reduced motion all the movable parts must still visibly update.
    p.emulate_media(reduced_motion='reduce')
    pick('ms-0')
    shot('cuts')
    frame = "modal.querySelector('.life-pixel').toDataURL()"
    old = p.evaluate(frame)
    pick('cut-0')
    assert old != p.evaluate(frame)
    pick('cut-0', 'cut-0', 'cut-0', 'cut-1', 'send')
    assert 'weigh' in words()
    pick('part-4', 'cut-0', 'read', 'back', 'send')
    shot('plates')
    pick('fold')
    assert 'Open your copy' in words()
    pick('plate-0', 'plate-1', 'plate-0', 'turn', 'clear')
    reload()
    visit('bindery-order')
    pick('plate-1', 'plate-3', 'plate-2', 'turn', 'clear', 'plate-3', 'turn', 'clear', 'fold')
    pick('color-3', 'frame', 'hole-1')
    assert 'loose loop' in words()
    old = p.evaluate(frame)
    p.locator('.bd-touch').tap()
    assert state()['draft']['path'] == [3] and old != p.evaluate(frame)
    pick('hole-2', 'hole-1', 'hole-2', 'hole-4')
    shot('stitch')
    pick('hole-5', 'hole-4', 'hole-3', 'tie')
    title = 'The first <book> & “us”'
    field('title', title)
    field('sign', 'M. <h1>First</h1>')
    reload()
    visit('bindery-order')
    assert p.locator('[data-bd=title]').input_value() == title
    pick('bind', 'read')
    assert title in words() and '<h1>First</h1>' in words()
    assert not p.locator('#modal book,#modal h1').count()
    pick('loan', 'to-eva')
    assert state()['loans']['0']['to'] == 'eva'
    # Attach the reverse edition while the book is out. The original
    # reader's note refers only to the text of the first cover.
    p.emulate_media(reduced_motion='no-preference')
    story('max', 'more', 'more', 'reverse', 'cut-0')
    assert state()['draft']['cuts'] == [1]*5
    pick('send', 'hint', 'hint', 'hint', 'hint', 'fold', 'color-2', 'frame')
    pick(*['hole-'+str(i) for i in [3, 4, 5, 4, 2, 1, 2, 3]], 'tie')
    field('title', 'The second front')
    pick('bind', 'read', 'flip')
    assert title in words()
    pick('loan', 'later', 'open')
    assert state()['letters']['0-eva']['other'] is False
    assert title in words()
    pick('next', 'to-kira', 'later', 'open', 'read')
    assert 'The second front' in words()
    pick('guide', 'present')
    assert not farm.data(p)['time']['preview']
    reload()
    shot('back')
    assert state()['books'][0]['other']['cuts'] == [1]*5

    # Each published story depends on people in the district.
    story('charles', 'part-1', 'part-0', 'part-2')
    assert 'bump' in words()
    pick('undo', 'undo', 'undo')
    for _ in range(3):
        pick('part-0', 'part-1', 'part-2', 'next')
    assert state()['calls']['done']
    story('tracy', 'job-1', 'time-0')
    assert 'Two jobs' in words()
    pick('time-7')
    shot('schedule')
    pick('read', 'read-0')
    assert title in words()
    story('kira', 'view-1', 'answer-0', 'stop')
    assert 'afternoon' in words()
    pick('almanac', 'story-kira', 'answer-1', 'next', 'answer-0', 'next', 'view-1', 'answer-2', 'next')
    assert state()['past']['done']
    story('linn', 'word-1')
    for i in range(3):
        pick(*['word-'+str((j+i)%3) for j in range(5)])
        shot('light'+str(i))
        pick('next')
    assert state()['theatre']['done']
    story('kathy', 'dish-1')
    assert 'bread' in words().lower()
    pick(*['dish-'+str(i) for i in range(6)])
    shot('table')
    pick('read', 'pass')
    assert state()['poem']['done'] and state()['poem']['verse'] == 1
    story('diana')
    for area in ['bindery-stacks', 'bindery-garden', 'bindery-letter']:
        pick('go')
        wait_for_visit()
        assert farm.data(p)['area'] == area
        pick('line-0')
    pick('line-1')
    field('extra', 'Meet me <here> tomorrow.')
    pick('post')
    assert '<here>' in words() and not p.locator('#modal here').count()
    story('jenni', 'food-1', 'book-0')
    field('name', 'May you have time for breakfast.')
    pick('sign')
    assert state()['books'][0]['stamp'] == 'May you have time for breakfast.'
    assert p.evaluate('FarmBinderyStories.completion(FarmBindery.read())') == 9
    pick('almanac')
    shot('lamps')
    pick('evening', 'play-0', 'left', 'right', 'both', 'undo', 'right')
    shot('play')
    pick('left', 'both')
    assert state()['show']['parts'] == [0, 1, 1, 0, 2]
    assert 'Tracy' in words()
    # Use the appointment system and actual walking mechanics to visit
    # every resident on shift, then cross the district carrying the parcel.
    for key in p.evaluate('FarmBinderyCast.identifiers'):
        dest = catalog(key)['package'][0]
        visit('bindery-people')
        pick(key, 'shift')
        wait_for_visit()
        assert 'quay:'+key in farm.actors(p)
        assert farm.data(p)['area'] == 'bindery-'+catalog(key)['home']
        if p.locator('[data-choice^="with-"]').count():
            button = p.locator('[data-choice^="with-"]').first
            pick(button.get_attribute('data-choice'), 'back')
        pick('parcel', 'take', 'route', 'shift')
        wait_for_visit()
        assert 'quay:'+dest in farm.actors(p)
        pick('deliver', 'take')
        assert state()['parcels'][key] == 2
    assert state()['pairs']
    assert p.evaluate('FarmBindery.summary().cast') == 9
    reload()
    visit('bindery-guide')
    pick('almanac', 'evening', 'program')
    assert 'spoon' in words()
    shot('moon')
    pick('again', 'play-0', *(['both']*5))
    assert 'different story' in words()
    # Each other manuscript has a working complementary cut and press.
    for i in range(1, 6):
        visit('bindery-order')
        pick('ms-'+str(i), *(['hint']*5), 'send', *(['hint']*4), 'fold', 'frame')
        pick(*['hole-'+str(x) for x in [3, 2, 1, 2, 4, 5, 4, 3]], 'tie', 'bind')
    reload()
    visit('bindery-books')
    assert p.evaluate('FarmBindery.summary().books') == 6
    assert not errors, errors
    p.close()

if __name__ == '__main__':
    with sync_playwright() as playwright:
        b = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        run(b)
        b.close()
    print('Bookbindery passed. Ten rooms, nine lives, two covers and a play.')
