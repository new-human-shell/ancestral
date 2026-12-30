"""The date of the move, campus timetable and two different Jasons."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 10, 30)
    ev = page.evaluate
    page.context.set_offline(True)
    key = 'past:boone-wilkes'

    def visit(date, room='boone-walker', minute=630):
        if ev('modal.open'):
            ev('closeModal()')
        farm['preview_date'](page, date)
        farm['preview'](page, minute)
        ev('id=>FarmGame.visitPlace(id)', room)
        page.clock.run_for(200)
        assert not errors, errors
        return farm['actors'](page)

    def talk(who=key):
        farm['walk'](page, 'person', who, 'modal')
        assert not errors, errors
        return page.locator('#modal').inner_text()

    def choose(role):
        ev('if(modal.open)closeModal();FarmKin.choose()')
        farm['click'](page, '[data-choice=inside-' + role + ']')
        assert ev('FarmLife.role') == role

    def pearson():
        return ev("""() => ['boone','boone-walker','boone-garwood'].flatMap(id=>
          FarmElsewhere.locals(id,FarmDay.time()).filter(p=>p.historyId==='pearson').map(p=>[
            p.id,id,p.name,p.cardKey,p.appearance.shirtColor===FarmSixGuests.look('pearson').appearance.shirtColor
          ]))""")

    assert 'past:boone-friend' in visit('2005-05-15','boone-garwood')
    assert not pearson()
    assert key not in visit('2005-08-14')
    assert ev('FarmTilt.era()')
    assert key in visit('2005-08-15')
    assert not ev('FarmTilt.era()')
    assert 'younger self' in talk()
    assert key in visit('2005-09-14', 'boone', 730)
    assert pearson() == [['past:boone-friend','boone','Jason','pearson',True]]
    assert 'past:boone-friend' in farm['actors'](page)
    assert 'lab sheet' in talk('past:boone-friend')
    farm['click'](page, '[data-choice=ask]')
    assert 'two planets' in ev('modal.innerText')
    farm['click'](page, '[data-choice=math]')
    assert 'weighted average' in ev('modal.innerText')
    ev('closeModal()')
    assert 'younger self' in talk()
    choose('mei')
    assert key in visit('2006-01-13')
    assert ev("FarmSchoolDays.jasonAge(FarmDay.time())") == 18
    assert 'physics and mathematics' in talk()
    farm['click'](page, '[data-choice=notebook]')
    assert 'fractions' in ev('modal.innerText')
    choose('ramya')
    assert key in visit('2006-01-14', 'boone-garwood', 870)
    assert ev("FarmSchoolDays.jasonAge(FarmDay.time())") == 19
    assert 'speed' in talk()
    farm['click'](page, '[data-choice=jarrod]')
    assert 'Wilmington' in ev('modal.innerText')
    assert 'past:boone-friend' in visit('2006-01-14','boone-garwood',630)
    assert pearson() == [['past:boone-friend','boone-garwood','Jason','pearson',True]]
    assert 'Have you seen Jason?' in talk('past:boone-friend')
    farm['click'](page, '[data-choice=math]')
    assert 'three textbooks and a ruler' in ev('modal.innerText')
    farm['click'](page, '[data-choice=cards]')
    farm['click'](page, '[data-choice=exchange]')
    assert ev("FarmLife.get('exchanges',[]).some(c=>c.key==='pearson'&&c.face)")
    assert key not in visit('2006-07-10')
    assert key in visit('2009-05-31')
    assert key not in visit('2009-06-01')
    assert 'past:boone-friend' in visit('2009-09-01','boone-garwood')
    assert not pearson()
    assert key not in visit('2026-10-06')
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Wilmington departure and the two Jasons at Appalachian State')
