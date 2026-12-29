"""A family with existing letters upgrades to Messages. All traffic stays in this test."""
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
KEYS = dict(jason='a'*64, mei='b'*64, ramya='c'*64, luna='d'*64)
OLD = 'Meet at the library <b>after lunch</b>?'
PRIVATE = 'Just for Ramya from Mei.'
REPLY = 'Yes, see you at the library.'
NEW = 'I saved a seat by the window.'


def run(browser, server, out):
    errors = []
    inboxes = {role: [] for role in KEYS}

    def command(line):
        server.stdin.write(line + '\n')
        server.stdin.flush()
        return server.stdout.readline().strip()

    def api(key, op, **fields):
        request = dict(id='0'*32, family=True, key=key, op=op)
        status, body = json.loads(command(json.dumps({**request, **fields})))
        assert status == 200, (op, status, body)
        return body

    def old_letter(sender, recipient, line):
        # This is what an older installation sent before an all-player inbox existed.
        key = KEYS[sender]
        seat = api(key, 'family-me')
        result = api(key, 'send', id=seat['id'], accountId=seat['accountId'], other=recipient,
                     session=key[:24], tick=1, since=-1, nonce=key[-24:], kind='note', line=line)
        assert [e['line'] for e in result['entries']] == [line]

    for role, phone in [('ramya', '+12025550117'), ('mei', '+12025550118')]:
        profile = dict(name=role.title(), sex='Female',
                       appearance=dict(skin='#e8ad92', eyes='#442222', hair=11, hairColor='#201822'))
        linked_adult(server, KEYS['jason'], KEYS[role], role, phone, profile)
    old_letter('ramya', 'jason', OLD)
    old_letter('mei', 'ramya', PRIVATE)
    # A later, play-only installation makes Luna the default contact for Jason.
    phone = '+12025550119'
    api(KEYS['jason'], 'identity-assign', role='luna', phone=phone)
    api(KEYS['luna'], 'identity-request', contact=phone)
    row = next(r for r in api(KEYS['jason'], 'identity-list')['assignments'] if r['role'] == 'luna')
    proof = row['requests'][0]['url'].split('#')[1]
    assert api(proof, 'identity-confirm')['confirmed']
    assert api(KEYS['luna'], 'identity-check')['role'] == 'luna'
    assert command('restart') == 'ok'

    def serve(route, role):
        request = route.request
        if not request.url.startswith(HOME):
            return route.abort()
        if request.method == 'POST':
            assert request.url == HOME + 'api/together'
            status, body = json.loads(command(request.post_data))
            # Check the response itself. A hidden conversation must never reach
            # an uninvolved installation, even the family organizer's.
            if 'inbox' in body:
                assert 'entries' not in body
                inboxes[role].append((body['other'], [e['line'] for e in body['inbox']]))
            for letter in body.get('inbox', []) + body.get('entries', []):
                if 'who' in letter:
                    assert role in (letter['who'], letter['to']), (role, letter)
            return route.fulfill(status=status, json=body)
        file = out / (urlparse(request.url).path.split('/ancestral/')[1] or 'index.html')
        return route.fulfill(path=file) if file.is_file() else route.abort()

    def ready(p, role):
        p.wait_for_function('role => FarmTogether.familyActive() && FarmLife.role === role', arg=role)
        assert not errors, errors

    def device(role):
        page = browser.new_page(viewport={'width': 320, 'height': 568}, has_touch=True,
                                is_mobile=True, service_workers='block')
        page.set_default_timeout(20000)
        page.set_default_navigation_timeout(120000)
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('**/*', lambda route: serve(route, role))
        page.add_init_script('window.WebSocket=undefined')
        if role == 'luna':
            session = dict(key=KEYS[role], role=role, group='home', identity=True)
            page.add_init_script("localStorage.setItem('ancestral.joined-world.v1'," + json.dumps(json.dumps(session)) + ")")
            page.goto(HOME)
        else:
            page.add_init_script("localStorage.setItem('ancestral.family-device.v1'," + json.dumps(KEYS[role]) + ")")
            page.goto(HOME + '#family-keys')
            page.tap('[data-choice=keys-play]')
        ready(page, role)
        return page

    def phone(p, unread):
        p.tap('#farm-telephone')
        app = p.locator('.pocket-pins [data-app=messages]')
        expect(app).to_be_in_viewport()
        expect(app).to_contain_text('Messages')
        badge = app.locator('.message-badge')
        if unread:
            expect(badge).to_have_text(str(unread))
        else:
            expect(badge).to_have_count(0)
        return app

    def thread(p, role):
        return p.locator('[data-choice=thread-' + role + ']')

    def reply(p, text):
        p.tap('[data-choice=porch-note]')
        p.fill('[aria-label=Letter]', text)
        p.tap('[data-choice=porch-send]')
        expect(p.locator('.porch-letters')).to_contain_text(text)

    j = device('jason')
    assert inboxes['jason'][0] == ('luna', [OLD]), inboxes['jason']
    phone(j, 1).tap()
    expect(thread(j, 'ramya')).to_contain_text('Meet at the library')
    expect(thread(j, 'ramya').locator('.message-unread')).to_have_text('1')
    expect(j.locator('#modal')).not_to_contain_text(PRIVATE)
    assert j.evaluate('modal.scrollWidth <= modal.clientWidth + 1')
    thread(j, 'ramya').tap()
    expect(j.locator('.porch-letters')).to_contain_text(OLD)
    assert not j.locator('.porch-letters b').count()
    reply(j, REPLY)
    j.tap('[data-choice=porch-inbox]')
    expect(thread(j, 'ramya')).to_contain_text(REPLY)
    expect(thread(j, 'ramya').locator('.message-unread')).to_have_count(0)
    print('PASS old Ramya letter outside the selected conversation, read and reply', flush=True)

    m, l = device('mei'), device('luna')
    phone(m, 0).tap()
    expect(thread(m, 'ramya')).to_contain_text(PRIVATE)
    phone(l, 0).tap()
    expect(l.locator('#modal')).not_to_contain_text(OLD)
    assert inboxes['mei'][0][1] == [PRIVATE] and inboxes['luna'][0][1] == []

    r = device('ramya')
    phone(r, 2).tap()
    expect(thread(r, 'mei').locator('.message-unread')).to_have_text('1')
    thread(r, 'jason').tap()
    expect(r.locator('.porch-letters')).to_contain_text(OLD)
    expect(r.locator('.porch-letters')).to_contain_text(REPLY)
    expect(r.locator('.porch-letters')).not_to_contain_text(PRIVATE)
    j.evaluate("FarmTogether.contact('mei'); closeModal()")
    app = phone(j, 0)
    reply(r, NEW)
    # A running phone must update without closing it or selecting Ramya.
    expect(app.locator('.message-badge')).to_have_text('1', timeout=15000)
    assert inboxes['jason'][-1][0] == 'mei'
    r.tap('[data-choice=porch-inbox]')
    expect(thread(r, 'mei').locator('.message-unread')).to_have_text('1')
    expect(thread(r, 'jason').locator('.message-unread')).to_have_count(0)
    print('PASS four player phones, private conversations and live unread badges', flush=True)

    assert command('restart') == 'ok'
    j.reload()
    ready(j, 'jason')
    phone(j, 1).tap()
    expect(thread(j, 'ramya')).to_contain_text(NEW)
    thread(j, 'ramya').tap()
    for line in (OLD, REPLY, NEW):
        expect(j.locator('.porch-letters')).to_contain_text(line)
    j.reload()
    ready(j, 'jason')
    phone(j, 0)
    assert not errors, errors
    print('PASS messages and per-conversation read state across worker and app restarts')


if __name__ == '__main__':
    env = {**os.environ, 'TEST_FAMILY_PIN': hashlib.sha256(KEYS['jason'].encode()).hexdigest()}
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
