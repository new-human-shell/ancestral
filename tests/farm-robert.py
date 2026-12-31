"""Robert's office handoff, Faces directions and a device-only contact file."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright
from space_access import linked

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 8, 59)
    linked(p)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    ev = p.evaluate
    home, west, north = 'carlsbad-home', 'la-jolla-aventine', 'la-jolla-aicadium'
    schedule = ev("""rooms=>[0,1,2,3,4,5,6].map(dayOfWeek=>[539,540,1019,1020].map(minutes=>{
        const time={...FarmDay.time(),day:13+dayOfWeek,dayOfWeek,minutes};
        return rooms.filter(id=>FarmElsewhere.locals(id,time).some(a=>a.cardKey==='robert-young'));
    }))""", [home, west, north])
    assert schedule == [[[home], [room], [room], [home]] for room in
                        [home, north, west, north, west, north, home]], schedule
    ev("FarmGame.visitPlace('carlsbad-home')")
    p.clock.run_for(200)
    assert 'past:robert-young' in farm['actors'](p)
    farm['preview'](p, 540)
    assert 'past:robert-young' not in farm['actors'](p)
    ev("FarmFaces.open('robert-young')")
    assert p.locator('.faces-position').count() == 8
    farm['click'](p, '[data-find-robert]')
    assert farm['data'](p)['area'] == north
    assert 'past:robert-young' in farm['actors'](p)
    farm['preview'](p, 1020)
    assert 'past:robert-young' not in farm['actors'](p)
    ev("FarmFaces.open()")
    p.fill('.faces-search input', 'Bobby')
    p.tap('[data-person=robert-young]')
    raw = {'key': 'robert-young', 'phone': '+12025550117', 'name': 'Robert Young',
           'pages': [ev("document.createElement('canvas').toDataURL()")]}
    with p.expect_file_chooser() as chooser:
        p.tap('[data-import-card]')
    chooser.value.set_files({'name': 'card.json', 'mimeType': 'application/json',
                             'buffer': json.dumps({'ancestralContacts': 1, 'cards': [raw]}).encode()})
    p.locator('[data-choice=back]').tap()
    assert p.locator('[data-profile=robert-young]').is_visible()
    assert not ev("FarmCards.privatePages('robert-young').length")
    ev("card=>FarmCards.receive({ancestralContacts:1,cards:[card]})", raw)
    p.locator('[data-choice=accept]').tap()
    p.clock.run_for(150)
    assert raw['phone'] in p.inner_text('#modal')
    p.tap('.faces-intro summary')
    assert ev("document.querySelector('.faces-intro img').decode().then(()=>true)")
    assert ev("FarmCards.privatePages('robert-young').length") == 1
    p.tap('.game-return')
    assert p.input_value('.faces-search input') == 'Bobby'
    saved = ev("JSON.stringify([FarmLife.copy(),FarmCards.identities(),state])")
    assert raw['phone'] not in saved and raw['pages'][0] not in saved
    ev("FarmLife.profile.story=true; FarmFaces.open('robert-young')")
    assert raw['phone'] not in p.inner_text('#modal')
    assert not p.locator('.faces-intro details, [data-import-card]').count()
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS Robert, office hours, directions, private contact file and isolation')
