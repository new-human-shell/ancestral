"""Come on isolated touch devices using a local Worker. Install zxing-cpp and
Pillow to scan the displayed QR. Otherwise follow the matching copyable URL.
"""
import hashlib
import io
import json
import os
from pathlib import Path
import re
import runpy
import subprocess
import tempfile
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright
from identity_fixture import delivered_link

ROOT = Path(__file__).resolve().parents[1]
PORCH = Path(os.getenv('ANCESTRAL_PORCH', ROOT.parent / 'site/ancestral/porch.mjs')).resolve()
GAME = 'https://ld0.org/yhwh/ios/ancestral/'


def read_link(owner):
    qr = owner.locator('canvas.come-qr')
    expect(qr).to_be_visible()
    assert qr.evaluate('c => c.width === c.height && c.width > 0')
    try:
        import zxingcpp
        from PIL import Image
    except ImportError:
        print('Using copyable link (QR decoder unavailable)', flush=True)
        url = owner.locator('.come-link').input_value()
    else:
        result = zxingcpp.read_barcode(Image.open(io.BytesIO(qr.screenshot())))
        assert result, 'Could not scan the displayed QR'
        url = result.text
        if owner.locator('.come-link').count():
            assert owner.locator('.come-link').input_value() == url
        print('PASS scanned the displayed QR with ZXing', flush=True)
    assert re.fullmatch(re.escape(GAME) + r'#come=[a-f0-9]{32}', url)
    return url


def run(browser, server, assets):
    errors, operations, matches = [], [], []

    def command(message):
        server.stdin.write(message + '\n')
        server.stdin.flush()
        return server.stdout.readline().strip()

    def route(intercept):
        req = intercept.request
        if req.url == GAME + 'api/together' and req.method == 'POST':
            operations.append(req.post_data_json['op'])
            status, result = json.loads(command(json.dumps(req.post_data_json)))
            if req.post_data_json['op'] == 'identity-come-join' and status == 200:
                matches.append(result['match'])
            return intercept.fulfill(status=status, json=result)
        if req.url.startswith(GAME) and req.method == 'GET':
            file = assets / (urlparse(req.url).path.split('/ancestral/')[1] or 'index.html')
            if file.is_file():
                return intercept.fulfill(path=file)
        return intercept.abort()

    def device(url=GAME, tablet=False):
        size = {'width': 960, 'height': 620} if tablet else {'width': 390, 'height': 830}
        page = browser.new_page(viewport=size, is_mobile=True, has_touch=True, service_workers='block')
        page.set_default_timeout(30000)
        page.set_default_navigation_timeout(60000)
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        page.add_init_script('window.WebSocket=undefined')
        page.route('**/*', route)
        page.goto(url)
        return page

    def tap(page, choice):
        page.locator(f'[data-choice="{choice}"]').tap()

    def snap(page, label):
        if os.getenv('SNAPS'):
            page.screenshot(path=Path(os.environ['SNAPS']) / f'come-{label}.png')

    def playing(page, name):
        page.wait_for_function('''name => FarmTogether.familyActive() && FarmFamilyKeys.authorized()
            && FarmLife.profile.name === name && !FarmJoin.waiting()''', arg=name)
        role = page.evaluate('FarmLife.role')
        assert page.evaluate('FarmTogether.playOnly()') == (name != 'Jason')
        if name == 'Jason':
            assert role == 'jason'
        else:
            assert re.fullmatch(r'p[a-f0-9]{12}', role)
            assert page.evaluate('FarmJoin.current().role') == role
            assert page.evaluate('FarmTogether.worldId()') == owner.evaluate('FarmTogether.worldId()')
            assert not page.evaluate('FarmFamilyKeys.switchAdmin() || location.hash')
        assert not errors, errors
        return role

    owner = device()
    owner.fill('.invite-entry', 'owner@example.org')
    tap(owner, 'keys-read')
    expect(owner.locator('.sign-in-delivery')).to_be_visible()
    proof = delivered_link(server, 'owner@example.org')
    status, reply = json.loads(command(json.dumps(dict(op='identity-confirm', family=True,
                                                      id='0'*32, key=proof))))
    assert status == 200 and reply['confirmed']
    playing(owner, 'Jason')
    operations.clear()
    assert command('refuse-delivery') == 'ok'

    roles = set()
    for name, scan in [('Ivy Example', True), ('Sam Example', False)]:
        if owner.evaluate('modal.open'):
            owner.tap('#modal .close')
        owner.tap('#farm-telephone')
        expect(owner.locator('[data-app=come]')).to_be_visible()
        if scan:
            snap(owner, 'phone')
        owner.tap('[data-app=come]')
        expect(owner.locator('#come-name')).to_be_visible()
        snap(owner, 'home' if scan else 'returning')
        owner.fill('#come-name', name)
        tap(owner, 'come-start')
        number = ''.join(owner.inner_text('.come-number').split())
        assert re.fullmatch(r'[0-9]{8}', number)
        if scan:
            snap(owner, 'qr')
            guest = device(read_link(owner), tablet=True)
        else:
            guest = device()
            tap(guest, 'come-enter')
            guest.fill('#come-ticket', number)
        expect(guest.locator('[data-choice=come-join]')).to_be_visible()
        snap(guest, 'join' if scan else 'manual')
        expect(owner.locator('[data-choice=come-admit]')).not_to_be_visible()
        tap(guest, 'come-join')
        expect(owner.locator('[data-choice=come-admit]')).to_be_visible(timeout=15000)
        assert len(matches) == len(roles) + 1
        for page in [owner, guest]:
            expect(page.locator('#modal')).to_contain_text(matches[-1], ignore_case=True)
        if scan:
            snap(owner, 'approval')
            snap(guest, 'waiting')
        assert not guest.evaluate('FarmFamilyKeys.authorized() || FarmJoin.current()')
        tap(owner, 'come-admit')
        role = playing(guest, name)
        assert role not in roles
        roles.add(role)
        assert command('restart') == 'ok'
        guest.reload()
        assert playing(guest, name) == role
        playing(owner, 'Jason')
        guest.close()
        assert operations.count('identity-come-admit') == len(roles)
        assert not {'identity-request', 'identity-pair', 'identity-forward'}.intersection(operations)
        assert json.loads(command('outbox')) == []
        method = 'link' if scan else 'number'
        print(f'PASS Come by {method} needs host approval and remembers the guest after restart', flush=True)


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as pw:
        assets = Path(folder)
        runpy.run_path(str(ROOT / 'ios-web/build.py'))['build'](assets)
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            server = subprocess.Popen(['node', str(ROOT / 'tests/porch-test.mjs')], stdin=subprocess.PIPE,
                                      stdout=subprocess.PIPE, text=True, env={**os.environ,
                                      'ANCESTRAL_PORCH': str(PORCH),
                                      'TEST_FAMILY_PIN': hashlib.sha256(b'a'*64).hexdigest(),
                                      'TEST_IDENTITY_DELIVERY': 'mock'})
            try:
                run(browser, server, assets)
            finally:
                for context in browser.contexts:
                    context.close()
                server.terminate()
                server.wait()
