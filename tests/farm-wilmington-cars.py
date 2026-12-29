"""The pickup, the Corolla, and the extra vehicle left on the driveway."""
import importlib.util
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
day = importlib.util.module_from_spec(spec)
spec.loader.exec_module(day)


def run(browser):
    p, errors = day.household(browser, 8, 0, vacation=True)
    p.context.set_offline(True)
    try:
        check(p, errors)
    finally:
        p.close()


def check(p, errors):
    p.emulate_media(reduced_motion='no-preference')

    def vehicle():
        return p.evaluate("""()=>{
          const {at,location}=FarmWilmingtonCars,t=FarmDay.time();
          return [at(t),location(t),at({...t,preview:false})];
        }""")

    def parked():
        assert not errors, errors
        return {t['id']:t['label'] for t in day.data(p)['targets']
                if t['id'] in ('wilm-car','wilm-deer')}

    def read(key, words):
        day.walk(p, 'look', key, 'modal', 20000)
        assert words in p.locator('#modal').inner_text()
        p.evaluate('closeModal()')
        p.clock.run_for(120)

    # Each switch is a date in the game calendar, including both summers.
    assert vehicle() == [None, None, None]
    for date, kind in [('2002-07-13', None), ('2002-07-14', 'nissan'),
                       ('2003-07-13', 'nissan'), ('2003-07-14', 'corolla'),
                       ('2005-08-14', 'corolla'), ('2005-08-15', None)]:
        day.preview_date(p, date)
        assert vehicle() == [kind, 'street' if kind else None, None], (date, vehicle())
        assert p.evaluate("""()=>{
          const paint=FarmWilmingtonCars.street(FarmDay.time(),500,80);
          if(!paint)return false;
          const c=document.createElement('canvas');
          c.width=500;
          const d=c.getContext('2d');
          paint(d,0);
          const first=c.toDataURL();
          d.clearRect(0,0,c.width,c.height);
          paint(d,2);
          return c.toDataURL()!==first;
        }""") == bool(kind)

    pickup, sedan = '1996 Nissan pickup', '1992 Toyota Corolla'
    day.preview_date(p, '2002-10-08')
    day.preview(p, 630)
    p.evaluate("FarmGame.visitPlace('hoggard')")
    assert parked() == {'wilm-car': pickup}
    read('wilm-car', 'learner’s permit is dated July 14, 2002')
    day.preview_date(p, '2003-01-14')
    read('wilm-car', 'Jason’s dad fitted boat cleats')
    day.preview(p, 930)
    assert not parked()

    day.preview_date(p, '2005-01-14')
    day.preview(p, 1265)
    p.evaluate("FarmGame.visitPlace('food-mall')")
    assert parked() == {'wilm-car': sedan}
    read('wilm-car', 'champagne')
    day.preview(p, 1320)
    assert not parked()
    p.evaluate("FarmGame.visitParents('driveway')")
    assert parked() == {'wilm-deer': pickup}
    read('wilm-deer', 'A deer was here.')
    day.preview(p, 1350)
    assert parked() == {'wilm-deer': pickup, 'wilm-car': sedan}
    read('wilm-car', 'champagne')
    day.preview_date(p, '2003-07-13')
    assert parked() == {'wilm-car': pickup}
    day.preview_date(p, '2005-08-15')
    assert not parked()
    assert not errors, errors


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Wilmington vehicle dates, driving, parking and deer note')
