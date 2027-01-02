"""Wilmington's last porch, two visits, and Scott's changing gait."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 30)
    p.set_viewport_size({'width': 320, 'height': 640})
    p.emulate_media(reduced_motion='reduce')
    p.set_default_timeout(4000)
    p.evaluate("FarmTowns.walk('wilmington')")

    def walk(kind, key, expected='modal'):
        farm['walk'](p, kind, key, expected, 24000)
        assert not errors, errors
        if expected == 'modal':
            p.clock.run_for(1100)
            assert p.evaluate("modal.scrollWidth<=modal.clientWidth+2")
            return p.locator('#modal').inner_text()

    def choose(key):
        p.locator(f'#modal [data-choice="{key}"]').tap()
        p.clock.run_for(190)
        assert not errors, errors

    walk('portal', 'family-nc', 'neighbor-street')
    walk('portal', 'scott', 'neighbor-scott')
    people = farm['actors'](p)
    assert set(people) == {'past:neighbor-scott', 'past:neighbor-sheila', 'past:ashley'}, people
    assert people['past:ashley']['species'] == 'cat'
    p.evaluate("""() => {
      window.lines=[];
      AncestralNative.speakQuest=(v,line)=>lines.push([v,line]);
      FarmLife.set('abcHouse',{tickets:7,rounds:{house:4}});
      ABCHouse.open();
    }""")
    assert not errors, errors
    turns = p.evaluate("""() => Array.from({length:10},(_,i)=>{
      if(i)document.querySelector('[aria-label="Next idea"]').click();
      const line=document.querySelector('.ah-bubble').textContent;
      if(lines.at(-1)?.[1]!==line)throw Error('Speech mismatch: '+line);
      return line;
    })""")
    assert turns[0]==turns[9]=='Luna, can you find Ashley?'
    for word,line in zip(['Ashley','red ball','high five','I love you','kiss','hug','five times','white couch','chicken nuggets'],turns):
        assert word in line,line
    p.evaluate("ABCHouse.close()")
    assert p.evaluate("FarmLife.get('abcHouse').rounds.house===4 && FarmLife.get('abcHouse').tickets===7")
    assert 'Good kitty' in walk('person','past:ashley')
    choose('abc-visit')
    assert p.locator('.ah-bubble').inner_text()==turns[0]
    p.evaluate("ABCHouse.close()")
    people = farm['actors'](p)
    p.clock.run_for(2600)
    current = farm['actors'](p)
    assert all(a['x'] != current[k]['x'] or a['y'] != current[k]['y'] for k, a in people.items())
    assert p.evaluate("""() => [2015, 2026].map(year =>
      FarmElsewhere.locals('neighbor-scott', {...FarmDay.time(),year})[0].appearance.cane)""") == [False, True]
    if os.getenv('SCOTT_SHOTS'):
        p.screenshot(path='/tmp/visit-scott.png')
    assert 'daddy' in walk('person', 'past:neighbor-sheila')
    choose('pour')
    choose('done')
    assert 'son' in walk('person', 'past:neighbor-scott')
    choose('sit')
    choose('walk')
    choose('done')
    assert p.evaluate("FarmNeighbors.read().tea===FarmNeighbors.day() && FarmNeighbors.read().stayed===FarmNeighbors.day()")
    assert 'stepmom' in walk('look', 'family-frame')
    choose('done')
    walk('portal', 'exit', 'neighbor-street')

    p.evaluate("ABCHouse.open()")
    assert p.locator('#abc-yard').is_visible()
    p.evaluate("ABCHouse.close()")

    def date(value):
        farm['preview_date'](p, value)
        assert not errors, errors

    def home():
        return p.evaluate("FarmElsewhere.make('neighbor-scott', FarmDay.time()).w")

    current_width = home()
    date('2013-10-21')
    assert home() > current_width
    walk('portal', 'scott', 'neighbor-scott')
    assert set(farm['actors'](p)) == {'past:neighbor-scott', 'past:neighbor-sheila', 'past:roxy'}
    assert 'Roxy' in walk('person', 'past:roxy')
    farm['click'](p, '#modal .close')
    assert 'socks' in walk('look', 'roxy-bed')
    choose('done')
    assert 'muddy paw' in walk('look', 'family-frame')
    choose('done')
    for day, present in [('2001-07-12',False),('2001-07-13',True),('2016-07-12',True),('2016-07-13',False)]:
        date(day)
        assert ('past:roxy' in farm['actors'](p)) == present
        assert any(t['id']=='roxy-bed' for t in farm['data'](p)['targets']) == present

    walk('portal', 'exit', 'neighbor-street')
    date('1994-10-03')
    assert p.evaluate("""() => {
      const t=FarmDay.time(), map=FarmElsewhere.make('neighbor-street', t);
      return map.targets.find(q=>q.id==='scott').label.includes('5005 Pine Street') &&
        map.targets.find(q=>q.id==='family-nc').label==='Mark’s house' &&
        [500,660,1170].every(minutes=>['street','yard','music'].every(place=>
          !FarmNeighbors.visitors(place,{...t,minutes}).includes('susie')));
    }""")
    walk('portal', 'scott', 'neighbor-scott')
    # During class he cannot also be playing with his train on Pine Street.
    assert set(farm['actors'](p)) == {'past:neighbor-scott', 'past:neighbor-susie'}
    assert 'Winter Park' in walk('person', 'past:neighbor-susie')
    choose('done')
    farm['preview'](p, 14*60+34)
    assert 'past:neighbor-jason' not in farm['actors'](p)
    farm['preview'](p, 14*60+35)
    assert set(farm['actors'](p)) == {'past:neighbor-' + k for k in ('scott','susie','jason')}
    assert p.evaluate("""FarmElsewhere.locals('neighbor-scott', FarmDay.time())
      .some(c=>c.historyId==='jason' && c.age===7 && !c.appearance.facial && !c.appearance.glasses)""")
    assert 'Jason, 7' in walk('look', 'pencil')
    choose('done')
    assert 'engine' in walk('look', 'wood-train')
    choose('whistle')
    choose('done')
    assert 'Scott and Susie' in walk('look', 'family-frame')
    choose('done')
    assert 'Jason' in walk('person', 'past:neighbor-susie')
    choose('done')
    for day,pine in [('1989-12-31',False),('1990-01-01',True),('1996-12-31',True),('1997-01-01',False)]:
        date(day)
        assert ('past:neighbor-susie' in farm['actors'](p)) == pine
        assert ('past:neighbor-jason' in farm['actors'](p)) == pine
        assert ('past:neighbor-sheila' in farm['actors'](p)) != pine
    date('2026-12-14')
    assert home() == current_width
    walk('portal', 'exit', 'neighbor-street')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS Scott and Sheila, the family picture, tea and two rocking chairs')
