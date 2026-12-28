"""Walk both waterfronts and visit the points of interest and their hosts."""
import os, runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def run(browser):
    page, errors = farm['household'](browser, 15, 20)
    ev, walk = page.evaluate, farm['walk']
    visits = {
        'fujian-coast': ('temple', 'island', 'noodles'),
        'fujian-village': ('tulou', 'harvest', 'wuyi'),
        'fujian-home': ('quilt', 'sill', 'stove', 'fold'),
        'shanghai-bund': ('clock', 'pudong', 'boat', 'nanjing'),
        'shanghai-garden': ('gate', 'tea', 'bridge', 'buns')
    }
    for area, sights in visits.items():
        if area in ('fujian-coast', 'shanghai-bund'):
            ev('id=>FarmTowns.walk(id)', area.split('-')[0])
            page.clock.run_for(250)
            walk(page, 'portal', area, area)
        else:
            door = {'fujian-village': 'village', 'fujian-home': 'fujian-home',
                    'shanghai-garden': 'garden'}[area]
            walk(page, 'portal', door, area)
        for key in sights:
            walk(page, 'look', key, 'modal')
            assert page.locator('[data-choice=try]').count(), (area, key, ev('modal.innerText'),errors)
            farm['click'](page, '[data-choice=try]')
            page.clock.run_for(300)
            if key == 'boat':
                assert ev("FarmPage.get('paperBoat')")
                farm['click'](page, '[data-choice=again]')
                farm['click'](page, '[data-choice=launch]')
                assert not ev("FarmPage.get('paperBoat')")
            ev('closeModal()');page.clock.run_for(150)
            assert not errors, (area, key, errors)
        assert ev("""id=>{
          const t=FarmDay.time();
          for(const person of FarmElsewhere.locals(id,t).filter(p=>p.chinaCoast)){
            FarmElsewhere.talk({person},t);
            if(!document.querySelector('[data-choice="'+person.activity+'"]'))throw Error(person.name);
            closeModal();
          }
          for(const year of [1990,1996,2000,2009,2019,2026]){
            const map=FarmChinaCoast.make(id,{...t,year,night:true});
            const canvas=document.createElement('canvas');canvas.width=map.w;canvas.height=map.h;
            const d=canvas.getContext('2d');
            map.paint(d,FarmArt.brush(d),12);
          }
          return true;
        }""", area)
        assert not errors, errors
        print('PASS', area, *sights, flush=True)
    walk(page, 'portal', 'bund', 'shanghai-bund')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
