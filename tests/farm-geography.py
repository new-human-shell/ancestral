"""Follow the little cards. Keep the book and December entry points intact."""
import os,runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,14,20)
    p.context.set_offline(True)
    pairs=[('iv-plaza','row-square'),('ualberta-legislature','loop-market'),
           ('iv-coast','bindery-yard'),('santabarbara','noon-arcade'),
           ('jing-landing','row-river'),('cherokee-top','reach-square')]
    def open_card(area):
        p.evaluate('id=>FarmLife.open(id)',area)
        p.clock.run_for(100)
        assert farm['data'](p)['area']==area,(area,errors)
        farm['walk'](p,'look','keepsake','modal')
        assert not errors,errors
        farm['click'](p,'#modal [data-choice="follow"]')
        assert not errors,errors
    for a,b in pairs:
        if a=='cherokee-top':p.evaluate('FarmDay.previewMoment(Date.UTC(2024,10,12,14,20)/60000)')
        open_card(a)
        assert farm['data'](p)['area']==b,(a,b,errors)
        farm['walk'](p,'look','keepsake','modal')
        farm['click'](p,'#modal [data-choice="follow"]')
        assert farm['data'](p)['area']==a,(b,a,errors)
    for area in ('edmonton','boone'):
        open_card(area)
        assert p.evaluate('modal.open') and farm['data'](p)['area']==area,(area,errors)
        farm['click'](p,'#modal .close')
    assert not errors,errors
    p.context.close()

if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('Six walkable keepsake routes and two story entrances passed.')
