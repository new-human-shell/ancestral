"""Collect a free volume at ten different churches without switching accounts."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright
from ways import reveal

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page,errors=day['household'](browser,11,20)
    page.context.set_offline(True)
    page.set_default_timeout(5000)
    ev=page.evaluate

    def choose(key):
        action=page.locator('[data-choice="'+key+'"]')
        reveal(page,action)
        action.tap()
        page.clock.run_for(90)
        assert not errors,errors

    def visit(city):
        ev("id=>{if(modal.open)closeModal();FarmGame.visitPlace('we-'+id)}",city)
        page.clock.run_for(220)
        assert ev("FarmGame.inspect().area")=='we-'+city
        day['walk'](page,'person','past:we-'+city+'-keeper','modal')
        assert not errors,errors

    assert ev('FarmSixChurch.canPlay()&&!FarmSixChurch.tally()&&!FarmSixChurch.active()')
    ev("window.account=FarmLife.profile;window.role=FarmLife.role;FarmKit.open()")
    page.locator('[data-kit-action=we-books]').tap()
    choose('cloud')
    assert ev("FarmSixChurch.active()&&FarmLife.profile===account&&FarmLife.role===role")
    ev('FarmSixChurch.open()')
    choose('cloud')
    # Simulate a regular player, independent of this fixture's family seat.
    ev("Object.defineProperty(FarmLife,'household',{get:()=>false});FarmAccess.status=()=> 'subscription'")
    assert not ev("FarmSixChurch.canPlay()")
    visit('austin')
    assert ev("modal.innerText.includes('Genesis')")
    choose('take-book')
    assert ev("FarmSixChurch.tally()===1")
    choose('church')
    choose('tax')
    choose('marketing')
    assert ev("modal.innerText.includes('We’ll see...')")
    page.clock.run_for(1700)
    choose('done')
    visit('boone')
    visit('austin')
    assert not page.locator('[data-choice=take-book]').count()
    assert ev('FarmSixChurch.tally()')==1

    # All three of Austin, Hyderabad and Waterloo normally stock Genesis.
    for i,city in enumerate(['hyderabad','waterloo','edmonton','santabarbara','boone',
                             'seattle','newyork','london','fujian'],start=2):
        visit(city)
        b=page.locator('[data-choice=take-book]')
        assert b.count(), (city,ev("modal.innerText"),ev("FarmLife.get('weVolumes')"))
        assert ('Genesis' not in b.inner_text())
        assert ('Dudetheyreontome' in b.inner_text())==(i==10)
        choose('take-book')
        assert ev('FarmSixChurch.tally()')==i
        assert ev('FarmSixChurch.canPlay()')==(i==10)
    expected={'Genesis','Exodus','Leviticus','Numbers','Deuteronomy','Joshua','Judges',
              'Samuel','Kings','Dudetheyreontome'}
    assert set(ev("FarmLife.get('weVolumes').map(v=>v.title)"))==expected
    choose('cloud')
    assert ev("FarmSixChurch.active()&&FarmLife.profile===account&&FarmLife.role===role")
    visit('beijing')
    assert not page.locator('[data-choice=take-book]').count()
    choose('shelf')
    assert page.locator('.little-life li').count()==10
    choose('cloud')
    assert not ev("FarmSixChurch.active()")
    ev("FarmLife.start({profile:{name:'Elsewhere',id:'other'}})")
    assert ev("!FarmSixChurch.canPlay()&&FarmSixChurch.tally()===0")
    ev("FarmLife.start({profile:account})")
    assert ev("FarmSixChurch.canPlay()&&FarmSixChurch.tally()===10")
    assert not errors,errors
    page.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS Church keepers, Austin, collection, tenth volume, local Yahweh unlock')
