"""Go to class with a kindergartner, print a seal and fly the flock."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import reveal

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 11, 20)
    page.set_default_timeout(4000)
    page.context.set_offline(True)
    ev = page.evaluate

    def enter(city):
        ev("id=>FarmGame.visitPlace('we-'+id)", city)
        page.clock.run_for(230)
        assert not errors, errors
        data = farm['data'](page)
        assert data['area'] == 'we-'+city
        assert len(data['actors']) == 12
        assert data['actors'][-1]['id'] == 'past:we-'+city+'-keeper'
        assert 2 <= sum(bool(a.get('child')) for a in data['actors']) < 9
        assert data['exit']['to'] == ev("id=>FarmWeDoors.door(id).area", city)
        return data

    def try_station(key, kind='look'):
        farm['walk'](page, kind, key, 'modal', limit=22000)
        assert not errors, errors
        return page.locator('#modal').inner_text()

    def choose(key):
        button = page.locator('[data-choice="'+key+'"]')
        reveal(page, button)
        button.tap()
        page.clock.run_for(80)
        assert not errors, errors

    def dismiss():
        page.locator('#modal .close').tap()
        page.clock.run_for(100)

    def shot(name):
        if os.getenv('WE_SHOTS'):
            page.clock.run_for(2600)
            page.screenshot(path=Path(os.environ['WE_SHOTS'])/('we-'+name+'.png'))

    cast = enter('austin')['actors']
    shot('austin')
    # Use the same local cast and meeting handler as a visit through each
    # hall's actual door. Each name belongs to a classroom seat only.
    rows=ev("""() => {
      const rows=[],t=FarmDay.time();
      for(const town of FarmTowns.all){
        if(town.id==='pyongyang')continue;
        const locals=FarmElsewhere.locals('we-'+town.id,t);
        const keeper=locals.pop();
        if(!keeper.weKeeper||!keeper.weHall||keeper.city!==town.id||keeper.name!=='The Nameless')throw Error(town.id);
        if(locals.length!==11||new Set(locals.map(a=>a.name)).size!==11)throw Error(town.id);
        for(const [seat,person] of locals.entries()){
          if(!person.weHall||person.city!==town.id||person.seat!==seat||person.id!=='past:we-'+town.id+'-'+seat)throw Error(person.id);
          FarmWeRegion.meet(person,t);
          const line=modal.querySelector('.little-life p').innerText;
          const tag=modal.querySelector('.life-note').innerText;
          const buttons=modal.querySelectorAll('[data-choice]');
          if(!modal.open||buttons.length!==3||buttons[0].dataset.choice!=='join'||buttons[2].dataset.choice!=='done')
            throw Error(town.id+' '+person.name+' '+modal.innerText);
          rows.push({line,tag,name:person.name,age:person.age,project:buttons[1].dataset.choice});
          closeModal();
        }
      }
      return rows;
    }""")
    cities=ev("FarmTowns.all.filter(c=>FarmWeDoors.door(c.id)).length")
    assert len(rows)==len({r['line'] for r in rows})==cities*11
    assert sum('teacher' in r['tag'] and r['age']>18 for r in rows)==cities*3
    assert {r['project'] for r in rows}=={'dove','two-names','bridge','open-math','computer'}
    assert any('రా' in r['line'] for r in rows) and any('一样' in r['line'] for r in rows)
    page.clock.run_for(2000)
    assert any(a.get('walking') for a in farm['data'](page)['actors'])
    assert 'twelfth grade' in try_station(cast[0]['id'], 'person')
    choose('join')
    for _ in range(3):
        choose('fold')
    choose('fly-1')
    assert ev("!modal.open && FarmLife.get('weWorkshop').wing === 2")
    page.set_viewport_size({'width':320,'height':568})
    page.clock.run_for(180)
    assert 'Noah' in try_station(cast[1]['id'], 'person')
    shot('student')
    choose('dove')
    for i,phrase in enumerate(['ark','feet','olive leaf','window stays empty']):
        if i: choose('send-dove')
        assert phrase in page.locator('#modal').inner_text()
        shot('dove'+str(i))
    choose('fold-bird')
    assert page.locator('[data-choice=fold]').is_visible()
    choose('done')
    assert 'Geometry teacher' in try_station(cast[6]['id'], 'person')
    shot('teacher')
    choose('join')
    choose('half')
    assert '3 o’clock' in page.locator('#modal').inner_text()
    choose('half')
    for move,phrase in [('quarter','9 o’clock'),('half','12 o’clock'),('quarter','one full turn')]:
        choose(move)
        assert phrase in page.locator('#modal').inner_text()
    shot('orbit')
    choose('again')
    choose('done')
    for seat,key,book in [(2,'two-names','Samuel'),(4,'bridge','Burn Math Class'),(8,'computer','Sudocode')]:
        try_station(cast[seat]['id'],'person')
        choose(key)
        assert book in page.locator('#modal').inner_text()
        dismiss()
    page.set_viewport_size({'width':390,'height':844})
    page.clock.run_for(180)
    try_station('press')
    choose('press')
    assert ev("FarmLife.get('weWorkshop').stamp === true")
    choose('read-leaf')
    assert 'A clay impression' not in page.locator('#modal').inner_text()
    dismiss()
    for key in ['genesis', 'samuel', 'math', 'sudocode', 'desk-copy']:
        try_station(key)
        if key in ('genesis','samuel'):
            assert ev("modal.dataset.kind==='we-preview'")
            assert page.locator('.title-book').inner_text().strip()==key.title()
            page.locator('[data-read=chapter]').tap()
            assert page.locator('.wr-verse').count()==(31 if key=='genesis' else 28)
        else:
            assert ev("modal.dataset.kind==='we-reader'")
            assert page.locator('[data-leaf="next"]').count()
        dismiss()
        shot(key)
    try_station('song')
    choose('count')
    assert 'neighbors' in page.locator('#modal').inner_text()
    choose('retry')
    choose('sort')
    choose('count')
    assert 'Two finches' in page.locator('#modal').inner_text()
    shot('birds')
    choose('done')
    try_station('kettle')
    choose('tea')
    choose('done')
    assert 'doorknob' in try_station('orbit')
    choose('done')
    try_station('square')
    for _ in range(4):
        choose('lay')
    shot('tiles')
    choose('done')
    assert ev("FarmLife.get('discoveries').includes('we-flock')")
    for c in ['paris', 'newyork', 'charlotte', 'wilmington', 'hyderabad', 'seoul', 'beijing']:
        enter(c)
        shot(c)
    assert ev("FarmLife.get('weWorkshop').square === 5")
    try_station('leaf')
    dismiss()
    farm['walk'](page,'portal','exit','beijing-lobby',limit=14000)
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium')) as b:
            run(b)
    print('PASS Church of We neighbors, school projects, books, notices, five kinds of room and saved flock')
