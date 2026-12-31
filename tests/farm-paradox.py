"""The four story players meet their younger selves but never make contact."""
import math, os, runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import journey
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
def run(browser):
    for role,stamp,child in [
        ('jason','1994-12-25 Wilmington','jason'),  # At home, outside school hours.
        ('ramya','2001-05-22','ramya'),
        ('mei','1995-04-11','mei'),
        ('luna','2024-08-01 Escondido','luna'),
        ('jason','1995-04-11','mei')
    ]:
        p,errors=farm['household'](browser,10,15,vacation=True)
        p.set_default_timeout(4000)
        p.evaluate('if(modal.open)closeModal();FarmKin.choose()')
        p.locator('[data-choice=inside'+('' if role=='jason' else '-'+role)+']').tap()
        p.clock.run_for(200)
        assert p.evaluate('FarmLife.role')==role,(role,p.evaluate('FarmLife.role'))
        if role=='jason':
            members=p.evaluate('Object.fromEntries(FarmKin.roster().map(c=>[c.name,c.relation]))')
            for name,relation in [('Nash','Stepbrother'),('Satish','Father-in-law'),('Roopa','Mother-in-law'),('梅松林','Father-in-law'),('钟立民','Mother-in-law')]:
                assert members.get(name)==relation,(name,members)
        journey(p,stamp)
        actors=farm['actors'](p)
        print(role,stamp,farm['data'](p)['area'],list(actors),errors,flush=True)
        key=next(a for a in actors if a.endswith(child))
        farm['walk'](p,'person',key,'modal',26000)
        message=p.locator('#modal').inner_text().lower()
        assert ('younger self' in message)==(role==child),(role,child,message)
        if role==child:
            pt=farm['data'](p)['player']
            pos=farm['actors'](p)[key]
            r=math.hypot(pt['x']-pos['x'],pt['y']-pos['y'])
            assert 23<=r<=35,(role,r)
            p.locator('[data-choice=paradox-back]').tap()
        assert not errors,errors
        p.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:run(b)
    print('PASS four personal warnings, stand-off distance and ordinary interaction')
