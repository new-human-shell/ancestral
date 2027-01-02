"""Two separate installs play through a local Worker. No real push or SMS."""
import hashlib
import json
import os
from pathlib import Path
import runpy
import subprocess
import tempfile
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright
from legacy_fixture import linked_adult

ROOT = Path(__file__).resolve().parents[1]
HOME = 'https://ld0.org/yhwh/ios/ancestral/'
KEYS = dict(jason='a'*64, ramya='b'*64)


def run(browser, server, out):
    errors, frames, sockets = [], [], []

    def command(line):
        server.stdin.write(line+'\n')
        server.stdin.flush()
        return json.loads(server.stdout.readline())

    linked_adult(server, KEYS['jason'], KEYS['ramya'], 'ramya', '+12025550117',
                 dict(name='Ramya', sex='Female', appearance=dict(skin='#e8ad92', eyes='#442222',
                                                                  hair=11, hairColor='#201822')))

    def attach(ws):
        key = len(sockets)
        sockets.append(ws)

        def feed(raw):
            msg = json.loads(raw)
            if 'foos' in msg:
                frames.append(('ws', msg['foos']['frame']))
            for peer, value in command('socket '+json.dumps([key, raw])):
                if value is None:
                    sockets[peer].close()
                else:
                    sockets[peer].send(value)
        ws.on_message(feed)

    def serve(route):
        req = route.request
        if not req.url.startswith(HOME):
            return route.abort()
        if req.method == 'POST':
            op = req.post_data_json['op']
            if op == 'foosball-frame':
                frames.append(('http', req.post_data_json['frame']))
            status, data = command(req.post_data)
            if status >= 400 and op.startswith('foosball-'):
                # A final frame can cross a match-ending click in flight.
                assert op == 'foosball-frame' and status == 410, (op, status, data.get('error'))
            return route.fulfill(status=status, json=data)
        file = out / (urlparse(req.url).path.split('/ancestral/')[1] or 'index.html')
        return route.fulfill(path=file) if file.is_file() else route.abort()

    def device(role):
        p = browser.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True,
                             timezone_id='America/New_York', service_workers='block').new_page()
        p.set_default_navigation_timeout(120000)
        p.set_default_timeout(18000)
        p.on('pageerror', lambda error: errors.append(str(error)))
        p.route('**/*', serve)
        p.route_web_socket('**/*', attach)
        p.add_init_script("localStorage.setItem('ancestral.family-device.v1',"+json.dumps(KEYS[role])+")")
        p.add_init_script("""window.alerts=[]; window.AncestralFoosball={enabled:()=>true,
          configure:()=>{},notify:(id,kind)=>alerts.push([id,kind])};""")
        p.goto(HOME+'#family-keys')
        p.tap('[data-choice=keys-play]')
        p.wait_for_function('role=>FarmTogether.familyActive()&&FarmLife.role===role', arg=role)
        p.evaluate("""() => {
          window.received=[];
          const receive=FarmFoosballGame.receive;
          FarmFoosballGame.receive=f=>{received.push(f);receive(f)};
        }""")
        assert not errors, errors
        return p

    def seat(p, place):
        if place == 'rabbit':
            p.evaluate("FarmFoosball.visit('rabbit')")
        else:
            p.evaluate("FarmGame.visitPlace('food-pine-valley','foosball')")
            p.evaluate("FarmGame.walkTo({kind:'look',id:'foosball'})")
        rail = p.locator('.foosball-rail')
        expect(rail).to_have_attribute('aria-expanded', 'false')
        rail.tap()
        expect(rail).to_have_attribute('aria-label', 'Joey and Chandler were here · Oct 23 2003. Zoom out')
        rail.tap()

    def kick(p, rod):
        board = p.locator('.foos canvas').bounding_box()
        p.touchscreen.tap(board['x'] + (43 + rod * 34) * board['width'] / 324,
                          board['y'] + board['height'] / 2)

    def invite(place='food-pine-valley'):
        seat(host, place)
        host.tap('[data-choice=foos-invite]')
        host.tap('[data-choice=foos-player-ramya]')
        expect(host.locator('[data-choice=foos-wait]')).to_be_visible()
        host.tap('[data-choice=foos-wait]')
        expect(guest.locator('#foosball-invite')).to_be_visible()
        return guest.locator('#foosball-invite').get_attribute('data-match')

    host, guest = device('jason'), device('ramya')
    guest.evaluate("FarmGame.visitPlace('food-row')")
    # An ABC House invitation reuses the same phone bell and live seats.
    # Neither accepting the push nor answering a question may move a player.
    host.evaluate("ABCHouse.open()")
    host.tap('#abc-together')
    host.tap('[data-race=players]')
    host.tap('[data-race=invite-ramya]')
    expect(host.locator('[data-race=cancel]')).to_be_visible()
    expect(guest.locator('#foosball-invite')).to_contain_text('ABC House')
    first_id = guest.locator('#foosball-invite').get_attribute('data-match')
    assert guest.evaluate('alerts.at(-1)') == [first_id, 'abc-invite']
    guest.evaluate("ABCHouse.open()")
    guest.tap('#abc-together')
    expect(guest.locator('[data-race=join]')).to_be_visible()
    host.tap('[data-race=cancel]')
    guest.wait_for_function("()=>alerts.at(-1)?.[1]==='abc-cancel'")
    expect(guest.locator('#abc-duel')).to_be_hidden()
    guest.tap('#abc-exit')
    guest.evaluate('id=>FarmFoosball.openInvite(id)', first_id)
    guest.wait_for_timeout(3200)
    assert not guest.locator('#abc-house').is_visible()
    host.tap('#abc-together')
    host.tap('[data-race=players]')
    host.tap('[data-race=invite-ramya]')
    expect(guest.locator('#foosball-invite')).to_be_visible()
    places = [p.evaluate('FarmGame.presence().place') for p in (host,guest)]
    guest.evaluate("FarmFoosball.openInvite(alerts.at(-1)[0])")
    for person in (host,guest):
        expect(person.locator('#abc-house')).to_be_visible()
        expect(person.locator('.race-pictures')).to_be_visible()
    for n in range(1,6):
        p = guest
        p.wait_for_function("()=>!!document.querySelector('.race-pictures:not([inert])')")
        word = p.locator('[data-race=listen]').inner_text().split()[1]
        expect(host.locator('[data-race=listen]')).to_contain_text(word)
        p.tap('.race-pictures button[aria-label="'+word+'"]')
        expect(host.locator('.race-score b').last).to_have_text(str(n))
    expect(guest.locator('[data-race=done]')).to_be_visible()
    assert [p.evaluate('FarmGame.presence().place') for p in (host,guest)] == places
    guest.tap('[data-race=done]')
    expect(host.locator('#abc-duel')).to_be_hidden(timeout=12000)
    for person in (host,guest):
        person.tap('#abc-exit')
    print('PASS ABC House, cancellation, alert tap, race, points, world locations', flush=True)
    assert not errors, errors
    first = invite()
    assert guest.evaluate('alerts.at(-1)') == [first, 'invite']
    host.evaluate("FarmGame.visitPlace('food-row')")
    guest.wait_for_function("()=>alerts.some(a=>a[1]==='cancel')")
    assert guest.evaluate('alerts.at(-1)') == [first, 'cancel']
    expect(guest.locator('#foosball-invite')).to_have_count(0)
    guest.evaluate("id=>FarmFoosball.openInvite(id)", first)
    guest.wait_for_timeout(700)
    assert guest.evaluate('FarmGame.presence().place') == 'food-row'
    assert not guest.evaluate('FarmFoosballGame.active()')
    print('PASS walk-away notification and stale notification tap', flush=True)
    guest.wait_for_timeout(3200)
    match = invite()
    assert match != first
    guest.evaluate("id=>FarmFoosball.openInvite(id)", match)
    expect(guest.locator('.foos[data-side="1"]')).to_be_visible(timeout=20000)
    expect(host.locator('.foos[data-side="0"]')).to_be_visible()
    assert guest.evaluate("FarmTowns.key==='wilmington'&&FarmGame.presence().place==='food-pine-valley'")
    assert guest.evaluate("Math.hypot(FarmGame.presence().x-36,FarmGame.presence().y-220)<32")
    expect(guest.locator('.foos-touch')).to_contain_text('Swipe a blue rod')
    kick(guest, 6)
    host.wait_for_function("()=>received.some(f=>f.t==='i'&&f.k[1]>0)")
    guest.wait_for_function("()=>received.filter(f=>f.t==='s').some(f=>Math.abs(f.p[2])>0)")
    assert any(t == 'ws' for t, _ in frames)
    print('PASS live notification tap, travel, movement and kicks on two phones over WebSocket', flush=True)
    host.evaluate("FarmMotion.reset();FarmMotion.wants=()=>false;")
    guest.evaluate("FarmMotion.reset();FarmMotion.wants=()=>false;")
    frames.clear()
    kick(guest, 7)
    host.wait_for_function("()=>received.some(f=>f.t==='i'&&f.k[0]>0)")
    assert any(t == 'http' for t, _ in frames)
    host.tap('#modal .close')
    guest.wait_for_function("()=>!FarmFoosballGame.active()")
    print('PASS HTTP fallback and match exit', flush=True)
    guest.wait_for_timeout(3200)
    # Join the second table from the first without switching the host’s venue.
    invite('rabbit')
    expect(guest.locator('#foosball-invite')).to_contain_text('Yayayay House')
    guest.tap('#foosball-invite')
    expect(guest.locator('.foos[data-side="1"]')).to_be_visible()
    expect(host.locator('.foos[data-side="0"]')).to_be_visible()
    for p in (host, guest):
        assert p.evaluate("FarmGame.presence().place==='rabbit' && FarmGame.inspect().houseId==='home'")
        assert p.evaluate("Math.hypot(FarmGame.presence().x-227,FarmGame.presence().y-288)<=32")
    host.evaluate("received.length=0")
    kick(guest, 6)
    host.wait_for_function("()=>received.some(f=>f.t==='i'&&f.k[1]>0)")
    guest.tap('#modal .close')
    host.wait_for_function("()=>!FarmFoosballGame.active()")
    print('PASS invite from Yayayay House, travel from Pine Valley and live kick', flush=True)
    guest.wait_for_timeout(3200)
    # A tap can launch a closed game. Reopen this installation in a fresh tab
    # using only its saved account. The host may be in a different year.
    host.evaluate('FarmDay.previewMoment(Date.UTC(2014,8,10,12)/60000)')
    match = invite()
    context = guest.context
    old = guest
    guest = context.new_page()
    old.close()
    guest.set_default_navigation_timeout(120000)
    guest.set_default_timeout(20000)
    guest.on('pageerror', lambda error: errors.append(str(error)))
    guest.route('**/*', serve)
    guest.route_web_socket('**/*', attach)
    guest.goto(HOME+'#foosball='+match)
    expect(guest.locator('.foos[data-side="1"]')).to_be_visible(timeout=20000)
    assert guest.url == HOME
    assert guest.evaluate('FarmGame.presence().day') == 20140910
    assert guest.evaluate('FarmGame.presence().place') == 'food-pine-valley'
    print('PASS cold-start notification link across game dates', flush=True)
    assert not errors, errors


if __name__ == '__main__':
    env = {**os.environ, 'TEST_FAMILY_PIN': hashlib.sha256(KEYS['jason'].encode()).hexdigest(), 'TEST_SOCKETS': '1'}
    env.setdefault('ANCESTRAL_PORCH', str(ROOT.parent / 'hub/ancestral/porch.mjs'))
    with tempfile.TemporaryDirectory() as td, sync_playwright() as pw:
        out = Path(td)
        runpy.run_path(str(ROOT / 'ios-web/build.py'))['build'](out)
        server = subprocess.Popen(['node', str(ROOT / 'tests/porch-test.mjs')],
                                  stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, env=env)
        try:
            with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
                run(browser, server, out)
        finally:
            server.terminate()
            server.wait()
