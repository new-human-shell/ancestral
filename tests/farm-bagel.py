"""Walk from the Station Row sign to the footbridge. Find Bagel's name the long way."""
import importlib.util, os
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import reveal
spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p,errors=farm.household(browser,23,0)
    def words():
        return p.locator('#modal').inner_text()
    def pick(*keys):
        for key in keys:
            assert 'Sakura' not in words(),words()
            button=p.locator(f'#modal [data-choice="{key}"]')
            assert button.count()==1,(key,words(),errors)
            reveal(p,button)
            button.tap(timeout=3000)
            p.clock.run_for(150)
            assert not errors,errors
    p.evaluate("FarmLife.open('row-square')")
    p.clock.run_for(150)
    farm.walk(p,'look','sign-4','modal',30000)
    assert 'Three Lines Footbridge' in words(),words()
    pick('near-river')
    for _ in range(24):
        p.clock.run_for(250)
        if farm.data(p)['area']=='row-river':break
    assert farm.data(p)['area']=='row-river'
    walked=paused=False
    for _ in range(36):
        p.clock.run_for(500)
        a=farm.actors(p)['row:sakura']
        assert a['label']=='Bagel'
        walked |= a['walking'] and a['face'] in ('left','right')
        paused |= not a['walking'] and a['face']=='up' and a['y']<112
        if walked and paused:break
    assert walked and paused,(a,errors)
    farm.walk(p,'person','row:sakura','modal',24000)
    assert '気持ちのいいことしよう' in words(),words()
    pick('in-step','song')
    assert 'Lilac' in words() and 'Vampillia' in words(),words()
    pick('two-moons','ring')
    assert not p.locator('#modal [data-choice="unfold"]').count()
    pick('supper','tile0','tile1','tile2','walk','words','two-moons','ring','unfold')
    assert 'Sakura.' in words(),words()
    assert p.evaluate("FarmRow.entry('sakura').piece")
    p.reload()
    p.clock.run_for(250)
    assert p.evaluate("FarmRow.entry('sakura').hummed && FarmRow.name('sakura')==='Bagel'")
    p.evaluate("FarmDay.previewMoment(FarmRow.day(FarmDay.time())*1440+600)")
    p.evaluate("FarmLife.open('station-row')")
    pick('sakura','moonlight')
    for _ in range(30):
        p.clock.run_for(400)
        if p.evaluate('modal.open'):break
    assert farm.data(p)['area']=='row-river' and '気持ちのいいことしよう' in words(),words()
    pick('greet','more')
    assert 'Sakura' not in words() and not errors,(words(),errors)
    p.close()


if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:
            run(b)
    print('Bagel passed, including the station sign, moonlit walk, dinner hunt and the folded note.')
