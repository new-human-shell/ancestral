"""Follow Ramya between Waterloo classes and her uncle’s apartment."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright
from ways import journey

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 15, vacation=True)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    ev = p.evaluate
    introduction = 'computer science at the University of Waterloo'
    preset = ev("AvatarMaker.namedPreset('ramya')")

    def visit(stamp, room, age):
        journey(p, stamp + ' Waterloo')
        data = farm['data'](p)
        assert data['area'] == room
        assert [a['id'] for a in data['actors'] if a['id'].endswith('ramya')] == ['history:ramya']
        entry = ev("FarmFamilyHistory.find('ramya',FarmDay.time())")
        assert entry == ev("FarmFamilyHistory.find('history:ramya',FarmDay.time())")
        assert entry['door'] == room and 'Computer science student' in entry['note']
        student = entry['person']
        assert (student['name'], student['age']) == ('Ramya', age)
        look = student['appearance']
        assert all(look[k] == preset[k] for k in ('glasses', 'hair', 'hairColor', 'skin'))
        assert (look['shirt'], look['shirtColor'], look['pantsColor']) == (6, '#fffdf6', '#20375c')
        assert not errors, errors

    visit('2019-05-22 09:00', 'waterloo-campus', 18)
    visit('2020-11-04 10:15', 'waterloo-campus', 19)
    farm['walk'](p, 'person', 'history:ramya', 'modal', 26000)
    assert introduction in p.locator('#modal').inner_text()
    p.locator('[data-choice=lab]').tap()
    assert 'Davis Centre' in p.locator('#modal').inner_text()
    ev('closeModal();FarmKin.book()')
    p.locator('[data-choice=kin-list]').tap()
    p.locator('[data-kin-rows]').get_by_text('Ramya', exact=True).tap()
    assert 'Waterloo · Computer science student · Davis Centre' in p.locator('#modal').inner_text()
    visit('2020-11-04 17:00', 'waterloo-home', 19)
    assert 'history:uncle' in farm['actors'](p)
    farm['walk'](p, 'person', 'history:ramya', 'modal', 26000)
    assert introduction in p.locator('#modal').inner_text()
    assert not p.locator('[data-choice=lab]').count()
    visit('2022-05-20 16:30', 'waterloo-campus', 20)
    visit('2022-05-21 11:00', 'waterloo-home', 20)
    journey(p, '2022-05-22 10:00 Seattle')
    entry = ev("FarmFamilyHistory.find('ramya', FarmDay.time())")
    assert entry['door'] == 'seattle-street'
    assert entry['person']['appearance']['shirtColor'] == preset['shirtColor']
    assert ev("AvatarMaker.namedPreset('ramya')") == preset
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
