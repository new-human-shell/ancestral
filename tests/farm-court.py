"""Try every food counter and take a tray to an actual seat."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,runpy
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(b):
    p,errors=farm['household'](b,11,12)
    p.set_default_timeout(4000)
    p.context.set_offline(True)
    ev=p.evaluate
    def visit(id):
        ev('id=>FarmGame.visitPlace(id)',id)
        p.clock.run_for(180)
        assert not errors,errors
    def choose(id):
        p.locator('[data-choice="'+id+'"]').tap()
        p.clock.run_for(120)
        assert not errors,errors
    visit('food-court')
    coins=ev('state.farm?.coins??1000')
    def shot(k):
        if os.getenv('COURT_SHOTS'):p.screenshot(path=Path(os.environ['COURT_SHOTS'])/(k+'.png'))
    for i,(k,cost) in enumerate(zip(['boba','grill','italian','cafe','wok'],[4,6,3,4,6])):
        farm['walk'](p,'look',k,'modal')
        choose('dish-0')
        choose('done')
        shot(k)
        coins-=cost
        assert ev('state.farm.coins')==coins
        ev("FarmGame.walkTo({kind:'meal',id:'table-"+str(i)+"'})")
        for _ in range(20):
            p.clock.run_for(450)
            if ev('modal.open'):break
        assert ev("FarmGame.inspect().sitting==='meal'"),farm['data'](p)['player']
        choose('eat-0')
        choose('done')
        shot(k+'-sat')
        assert ev("FarmGame.inspect().sitting==='meal'&&state.farm.pantry.length===0")
        farm['back'](p)
        assert ev("!FarmGame.inspect().sitting")
    farm['walk'](p,'portal','exit','food-plaza',23000)
    assert ev("FarmGame.inspect().player.x>720")
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium')) as b:run(b)
    print('PASS five counters, price, meals at five seats and return to Garden Plaza')
