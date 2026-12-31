"""Drive real farm controls and check foot placement, doorways, moving residents and routes."""
import math
import os
import runpy
from datetime import datetime, timezone
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

import farm


def hold(page, direction, ms):
    key = 'Arrow' + direction.capitalize()
    page.keyboard.down(key)
    page.clock.run_for(ms)
    data = farm.scene(page)
    page.keyboard.up(key)
    page.clock.run_for(50)
    return data


def verify_feet(data):
    everyone = [data['player'], *data['actors']]
    for i, actor in enumerate(everyone):
        x, y = actor['x'], actor['y']
        rx = 2 if actor.get('species') == 'rabbit' else 3 if actor.get('child') or actor.get('species') == 'cat' else 4
        for b in data['blocks']:
            assert not (x+rx > b['x'] and x-rx < b['x']+b['w']
                        and y+2 > b['y'] and y-2 < b['y']+b['h']), (actor, b)
        for peer in everyone[i+1:]:
            pw = 2 if peer.get('species') == 'rabbit' else 3 if peer.get('child') or peer.get('species') == 'cat' else 4
            assert abs(peer['x']-x) >= rx+pw or abs(peer['y']-y) >= 4, (actor, peer)


def nudge(page, direction, count):
    # Accessibility activations always take a five-pixel step. Use them for deterministic
    # staging while reserving actual key holds for impact, animation and route checks.
    page.locator('#farm-'+direction).evaluate('(button,count)=>{for(let i=0;i<count;i++)button.click()}',count)
    page.clock.run_for(40)


def test_outside(page):
    start = farm.scene(page)['player']
    # Approach the cottage between its door and the solid porch sign.
    move = hold(page, 'left', 230)['player']
    assert move['walking'] and move['face'] == 'left' and math.isclose(move['stride'], start['x']-move['x'], abs_tol=1)
    # Walk into the wall beside the door. Continuing to press up must leave the feet still.
    wall = hold(page, 'up', 1000)
    assert wall['scene'] == 'outside' and 105 <= wall['player']['y'] <= 108
    verify_feet(wall)
    pressed = hold(page, 'up', 520)['player']
    assert pressed['y'] == wall['player']['y'] and pressed['face'] == 'up' and not pressed['walking'] and pressed['stride'] == 0
    # Round the west wall and walk behind the eaves. The roof itself has no ground collision.
    nudge(page,'left',9)
    nudge(page,'up',9)
    nudge(page,'right',12)
    behind=farm.scene(page)
    assert -12 < behind['player']['x'] < 9 and behind['player']['y'] < 70
    back_wall = hold(page, 'down', 650)
    assert 68 <= back_wall['player']['y'] <= 71
    verify_feet(back_wall)

    page.reload()
    expect(page.locator('#farm-settings')).to_be_visible()
    # The town path and the crossing just below the front door are both open.
    rocks=[b for b in farm.scene(page)['blocks'] if b['key']=='rock']
    assert all(b['y']+b['h']<130 or b['y']>180 for b in rocks),rocks
    nudge(page,'down',4)
    lane=hold(page,'right',1700)
    assert lane['player']['x']>95 and lane['player']['walking'],lane['player']
    verify_feet(lane)
    page.reload()
    expect(page.locator('#farm-settings')).to_be_visible()
    nudge(page,'down',8)
    clear = hold(page, 'left', 1000)
    assert clear['player']['x'] < -55 and 168 < clear['player']['y'] < 176, clear['player']
    verify_feet(clear)
    nudge(page,'down',3)
    # The pond's sloped west bank stops the player rather than letting them enter the water.
    bank = hold(page, 'right', 2400)
    assert 72 < bank['player']['x'] < 87 and not bank['player']['walking'], bank['player']
    verify_feet(bank)


def test_inside(page):
    page.reload()
    expect(page.locator('#farm-settings')).to_be_visible()
    page.locator('#farm-action').tap()
    assert farm.scene(page)['scene'] == 'inside'
    nudge(page,'left',7)
    table = hold(page, 'up', 1000)
    assert 103 < table['player']['y'] < 106 and not table['player']['walking'], table['player']
    verify_feet(table)
    # Find the child through the same approach button the user sees; the walk ends beside them.
    page.get_by_role('button', name='Walk to Piper').tap()
    for _ in range(40):
        page.clock.run_for(120)
        verify_feet(farm.scene(page))
        if page.locator('#farm-speech').is_visible():
            break
    expect(page.locator('#farm-speech')).to_be_visible()
    page.click('#modal [data-act=close-modal]')
    # Walk toward the child, who also tries to take their own steps. No feet may occupy each other.
    for _ in range(45):
        s=farm.scene(page); p=s['player']; child=next(a for a in s['actors'] if a['id']=='piper')
        dx,dy=child['x']-p['x'],child['y']-p['y']
        direction=('right' if dx>0 else 'left') if abs(dx)>abs(dy) else ('down' if dy>0 else 'up')
        verify_feet(hold(page,direction,70))

    farm.interact(page,'phone')
    expect(page.get_by_role('heading',name='Farm telephone')).to_be_visible()
    page.click('#modal [data-act=close-modal]')


def test_wings(page):
    residents = [{'id':f'kin{i}','name':f'Resident {i}','relation':'Spouse'} for i in range(14)]
    page.evaluate("members=>{state.members=members;save()}",residents)
    page.reload()
    page.locator('#farm-action').tap()
    data=farm.scene(page)
    assert data['scene']=='inside' and len(data['actors'])==14
    seen=set()
    for _ in range(36):
        page.clock.run_for(250)
        s=farm.scene(page);verify_feet(s)
        seen.update(a['face'] for a in s['actors'] if a['walking'])
    assert {'up','down','left','right'} <= seen, seen
    # Shift+Tab starts at the exit. ZL now selects a tool instead.
    last_name='Resident '+data['actors'][-1]['id'][3:]
    for _ in range(3):page.keyboard.press('Shift+Tab')
    expect(page.locator('#farm-action')).to_have_accessible_name('Walk to · '+last_name)
    page.locator('#farm-action').tap()
    for _ in range(85):
        page.clock.run_for(140)
        s=farm.scene(page);verify_feet(s)
        if page.locator('#farm-speech').is_visible():break
    expect(page.locator('#modal-title')).to_have_text(last_name)
    assert farm.scene(page)['player']['x']>2*177-60


def test_wilmington(browser):
    household = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))['household']
    page, errors = household(browser, 17, 0, vacation=True, day=31)
    page.context.set_offline(True)

    def stand(x, y):
        assert page.evaluate("""([x,y]) => FarmGame.standWhere({
            scene:'inside', map:'parents', house:FarmGame.inspect().houseId, x, y, face:'up'
        })""", [x, y])
        s = farm.scene(page)
        assert (s['player']['x'], s['player']['y']) == (x, y)
        verify_feet(s)

    # Mark is seated at the end of the blue sofa. Start flush against it.
    # Repeated real D-pad taps must get past his feet without moving him.
    stand(485, 281)
    pad = page.locator('#farm-up').bounding_box()
    for _ in range(26):
        page.touchscreen.tap(pad['x'] + pad['width']/2, pad['y'] + pad['height']/2)
        page.clock.run_for(40)
        s = farm.scene(page)
        verify_feet(s)
        mark = next(a for a in s['actors'] if a['role'] == 'mark')
        assert (mark['x'], mark['y']) == (487, 258)
    assert 495 <= s['player']['x'] < 496 and s['player']['y'] < 250, s['player']

    # Holding left from the other side should slip into the gap between
    # the sofa and its side table, rather than steer into the cushions.
    stand(517, 258)
    s = hold(page, 'left', 1050)
    verify_feet(s)
    assert s['player']['x'] < 465 and 266 <= s['player']['y'] <= 275, s['player']

    # A near miss clears the coffee table. Its broad face stays solid.
    stand(527, 279)
    s = hold(page, 'up', 840)
    verify_feet(s)
    assert 524 <= s['player']['x'] <= 525 and s['player']['y'] < 235, s['player']
    stand(546, 275)
    s = hold(page, 'up', 840)
    verify_feet(s)
    assert s['player']['x'] == 546 and 253 <= s['player']['y'] < 254 and not s['player']['walking']

    # Back from the yard must not take a patio visitor to the garage.
    for name, x in [('patio', 441), ('garage', 94)]:
        stand(x, 56)
        page.evaluate("id=>FarmGame.walkTo({kind:'portal',id})", name)
        page.clock.run_for(250)
        assert farm.scene(page)['area'] == 'parents-yard'
        page.tap('#farm-telephone')
        assert page.evaluate('handleBack()')
        assert page.evaluate('handleBack()')
        s = farm.scene(page)
        assert s['area'] == 'parents' and s['player']['x'] == x, s['player']
    page.evaluate("FarmGame.visitParents('driveway')")
    assert page.evaluate('handleBack()')
    s = farm.scene(page)
    assert s['area'] == 'neighbor-street'
    assert s['player']['x'] == next(t['x'] for t in s['targets'] if t['id'] == 'driveway')
    assert not errors, errors
    page.close()


def run():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
        page,_=farm.connect(browser)
        page.set_default_navigation_timeout(30000)
        # Keep key holds precise even when many tests share the same browser host.
        page.clock.install(time=datetime(2026,12,14,14,5,tzinfo=timezone.utc))
        page.clock.pause_at(datetime(2026,12,14,14,5,3,tzinfo=timezone.utc))
        page.goto((farm.ASSETS/'index.html').as_uri())
        expect(page.locator('#farm-settings')).to_be_visible()
        test_outside(page)
        test_inside(page)
        test_wings(page)
        test_wilmington(browser)
        browser.close()
    print('Farm collision checks passed for walls, open lanes, water, furniture, moving feet, doorways and connected rooms.')


if __name__=='__main__':
    run()
