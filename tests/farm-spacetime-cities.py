"""A flat, offline city picker, with folders and Earth one tap away."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright
from space_access import linked

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 0)
    linked(p)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    ev = p.evaluate
    towns = ev("FarmTowns.all.map(t=>t.id)")
    assert len(towns) == 30 and 'pyongyang' in towns

    def step():
        p.clock.run_for(150)
        assert not errors, errors

    def show():
        assert ev('FarmSpaceTime.open()')
        step()
        assert p.locator('[data-st=cities]').get_attribute('aria-pressed') == 'true'
        assert p.locator('.st-cities button').count() == len(towns)

    def press(key):
        p.tap('[data-st='+key+']')
        step()

    def go(city):
        p.locator('[data-city='+city+'] canvas').tap()
        step()
        assert ev("!modal.open && FarmTowns.key") == city, city

    for width, height in ((320, 568), (740, 340), (390, 844), (768, 1024)):
        p.set_viewport_size(dict(width=width, height=height))
        show()
        assert ev("""[modal,modal.querySelector('.st-list')].every(el=>el.scrollWidth<=el.clientWidth+1)
          &&modal.scrollHeight<=modal.clientHeight+1""")
        assert ev("""[...modal.querySelectorAll('.st-cities button')].every(b=>{
          const c=b.querySelector('canvas');
          return b.clientWidth>=60 && b.clientHeight>=48 && b.scrollWidth<=b.clientWidth+1 &&
            c.width===80 && c.height===48 && Math.abs(c.clientWidth*.6-c.clientHeight)<1;
        })""")
        groups = ev("""[...modal.querySelectorAll('.st-tiles')].map(g=>[
          g.previousElementSibling.textContent,[...g.children].map(b=>b.dataset.city)])""")
        assert [(name, len(ids)) for name, ids in groups] == [('North America', 20), ('Europe', 2), ('Asia', 8)]
        assert sorted(city for _, ids in groups for city in ids) == sorted(towns)
        assert groups[1][1] == ['london', 'paris']
        assert 'hyderabad' in groups[2][1] and 'edmonton' in groups[0][1]
        assert ev("modal.querySelector('[aria-current=location]').dataset.city===FarmTowns.key")
        p.locator('[data-city=yunnan]').scroll_into_view_if_needed()
        step()
        scroll = ev("modal.querySelector('.st-list').scrollTop")
        assert scroll > 0
        press('globe')
        assert p.locator('.st-orbit canvas').is_visible()
        assert ev("modal.querySelector('.st-orbit').scrollHeight<=modal.querySelector('.st-orbit').clientHeight+1"),(width,ev("[...modal.querySelectorAll('.st-orbit,.st-tools,.st-trip,.st-list,.st-tabs,.st-pages')].map(e=>[e.className,e.scrollHeight,e.clientHeight])"))
        press('back')
        assert abs(ev("modal.querySelector('.st-list').scrollTop")-scroll) < 2
        press('folders')
        assert p.locator('[data-destination=Europe]').is_visible()
        press('cities')
        assert p.locator('.st-cities').is_visible()
        press('globe')
        p.locator('.st-orbit select').select_option('paris')
        press('explore')
        assert p.locator('[data-st=folders]').get_attribute('aria-pressed') == 'true'
        assert 'Paris' in p.locator('.st-trip').inner_text()
        press('cities')
        assert not p.locator('.st-trip').is_visible()
        ev("closeModal()")

    p.set_viewport_size(dict(width=320, height=568))
    origin = ev('FarmSpaceTime.at()')
    for city in towns:
        show()
        go(city)
        assert ev('FarmGame.inspect().area') == ('london-city' if city == 'london' else 'crossroads')
        assert ev('FarmSpaceTime.at()') == origin

    # The same controls drive a city tile, the globe and folder destinations.
    show()
    p.locator('#st [type=date]').fill('')
    p.tap('[data-city=paris]')
    step()
    assert ev("modal.open && FarmTowns.key") == towns[-1]
    assert 'valid' in p.locator('.st-msg').inner_text()
    p.locator('#st [type=date]').fill('2023-09-21')
    p.locator('#st [type=time]').fill('10:00')
    press('run')
    go('london')
    assert ev("FarmGame.inspect().area==='london-street' && !FarmDay.time().ticking")
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS one-tap Space Time travel to all 30 cities, small screens, folders, globe and dates')
