"""Operate the outdoor tools by tapping the artwork on an actual mobile viewport."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import reveal

spec = importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    page, errors = farm.household(browser,10,0)
    def targets():
        return {t['id']:t for t in farm.data(page)['targets'] if t['kind']=='yard'}
    def bag():
        return page.evaluate("FarmLife.get('yard',{})")
    def tool(key):
        b=page.locator(f'.yard-belt button[data-tool="{key}"]')
        if b.get_attribute('aria-pressed')!='true':
            b.tap()
        assert b.get_attribute('aria-pressed')=='true'
    def pick(key):
        b=page.locator(f'#modal [data-choice="{key}"]')
        reveal(page,b)
        b.tap()
        page.clock.run_for(400)
    def stand(x,y):
        page.evaluate("([x,y])=>FarmGame.standWhere({scene:'outside',x,y,face:'up'})",[x,y])
        page.clock.run_for(150)
    def tap(x,y,wait=2500):
        c=farm.data(page)['camera']
        rect=page.locator('#farm-canvas').bounding_box()
        u=rect['x']+(x-c['x'])*rect['width']/c['w']
        v=rect['y']+(y-c['y'])*rect['height']/c['h']
        target=page.evaluate("([x,y])=>document.elementFromPoint(x,y)?.id",[u,v])
        assert target=='farm-canvas',(x,y,u,v,target)
        page.touchscreen.tap(u,v)
        page.clock.run_for(wait)
        assert not errors,errors
    def screenshot(tag):
        if os.getenv('YARD_SHOTS'):
            page.screenshot(path=f'/tmp/yard-{tag}.png')

    plots=targets()
    assert {'soil','grass','rock','bench','pond','tree','well','bin'}=={t['resource'] for t in plots.values()}
    assert len([t for t in plots.values() if t['resource']=='soil'])>=3
    tool('axe')
    for width,height in [(320,640),(844,390),(390,844)]:
        page.set_viewport_size({'width':width,'height':height})
        page.clock.run_for(250)
        buttons=page.locator('.yard-belt button')
        assert {b.get_attribute('data-tool') for b in buttons.all()}=={
            'phone','card','glasses','axe','pick','can','sickle','line','seeds','pack','hoe',None}
        assert page.locator('.yard-belt .belt-latch').count()==1
        left=0
        for button in buttons.all():
            box=button.bounding_box()
            assert box['x']>=left and box['y']+box['height']<=height
            left=box['x']+box['width']
        assert left<=width
        screenshot(str(width))
    # A large fruit tree by the well is a real obstacle, even before the first swing.
    def blocked(kind,x,y):
        return any(b['key']==kind and b['x']<=x<b['x']+b['w'] and b['y']<=y<b['y']+b['h']
                   for b in farm.data(page)['blocks'])
    assert blocked('tree',-84,76)
    for hit in range(1,5):
        tap(-84,63,2500 if hit==1 else 600)
        assert bag()['energy']==12-hit
        if hit<4:
            assert blocked('tree',-84,76) and 'tree:-84:81' in targets()
            assert not bag()['stuff'].get('wood')
    assert bag()['stuff']['wood']==3 and 'tree:-84:81' not in targets()
    assert not blocked('tree',-84,76)
    stand(-84,76)
    assert farm.data(page)['player']['y']==76
    stand(-48,175)
    tool('pick')
    assert blocked('rock',-77,220)
    tap(-77,217)
    assert blocked('rock',-77,220) and bag()['energy']==7 and not bag()['stuff'].get('stone')
    tap(-77,217,600)
    assert bag()['energy']==6
    assert bag()['stuff']['stone']==2 and not blocked('rock',-77,220)
    tool('sickle')
    tap(-45,169)
    assert bag()['stuff']['grass']==1 and 'grass:-45:178' not in targets()
    stand(25,152)
    page.evaluate("FarmYard.addSeeds(6)")
    tool('seeds')
    tap(10,175)
    pick('bean')
    assert bag()['plots']['soil:10:181']['wet'] and bag()['water']==5
    # An indoor planter still needs the can.
    page.evaluate("FarmGame.standWhere({scene:'inside',house:'home',map:'rabbit',x:22,y:127,face:'up'})")
    page.clock.run_for(150)
    tap(21,105)
    pick('carrot')
    assert not bag()['plots']['plot:rabbit:21:110'].get('wet')
    tool('can')
    tap(21,105)
    assert bag()['water']==4 and bag()['plots']['plot:rabbit:21:110']['wet']
    assert bag()['plots']['soil:10:181']['crop']=='bean'
    # The west bank is blocked. Tapping the pond sends the player to the shore.
    stand(55,151)
    tap(118,190)
    assert bag()['water']==5 and farm.data(page)['player']['x']<80
    # The line can also be cast directly from the eastern shore with the use-tool button.
    stand(190,201)
    tool('line')
    assert farm.data(page)['near']['resource']=='pond'
    page.locator('#farm-telephone').tap()
    page.clock.run_for(650)  # cast animation lands before the pull prompt
    assert page.locator('[data-choice="pull"]').count()==1
    pick('leave')
    page.locator('.yard-belt button[data-tool="pack"]').tap()
    pick('rest')
    assert bag()['energy']==12
    stand(135,143)
    tool('axe')
    for hit in range(1,6):
        tap(166,86,2500 if hit==1 else 600)
        assert bag()['energy']==12-hit
    assert bag()['stuff']['wood']==6
    tap(94,126)
    pick('build')
    assert bag()['built'] and blocked('bench',94,126)
    farm.click(page,'#modal .close')
    screenshot('bench')
    page.reload()
    page.clock.run_for(300)
    assert blocked('bench',94,126) and 'rock:-77:225' not in targets()
    assert 'tree:-84:81' not in targets() and 'grass:-45:178' not in targets()
    # The completed bench can be chopped back into wood and rebuilt later.
    stand(94,150)
    tool('axe')
    for hit in range(1,4):
        tap(94,126,1200 if hit==1 else 600)
        assert blocked('bench',94,126)==(hit<3)
        assert bag()['stuff']['wood']==(2 if hit<3 else 5)
    assert not bag()['built'] and 'bench:94:130' in targets()
    # The live oak beside the Pflugerville porch uses its own footprint. Its
    # trunk and shade go away together, leaving the door and garage intact.
    page.locator('.yard-belt button[data-tool="pack"]').tap()
    pick('rest')
    stand(26,137)
    tool('axe')
    def pixels(x,y,w=1):
        return page.evaluate('''([x,y,w])=>{
            const {camera}=FarmGame.inspect();
            const d=document.querySelector('#farm-canvas').getContext('2d');
            return Array.from(d.getImageData(x-camera.x,y-camera.y,w,1).data);
        }''',[x,y,w])
    trunk, shade = pixels(28,92), pixels(48,86,32)
    assert blocked('tree',26,116) and 'tree:26:122' in targets()
    for hit in range(5):
        tap(27,96,1500 if not hit else 600)
        assert blocked('tree',26,116)==(hit<4)
    assert 'tree:26:122' not in targets() and pixels(28,92)!=trunk
    assert pixels(48,86,32)!=shade
    assert blocked('garage',66,90) and blocked('cottage',-48,94)
    farm.preview_date(page,'2026-12-21')
    assert blocked('tree',26,116) and pixels(28,92)==trunk
    page.evaluate('FarmDay.visit()')
    page.clock.run_for(150)
    assert farm.data(page)['visiting'] and not targets() and not page.locator('.yard-belt').is_visible()
    assert not errors,errors
    page.close()


if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:
            run(b)
    print('Outdoor tools, direct taps, obstruction removal, garden plots, bench and guest separation passed.')
