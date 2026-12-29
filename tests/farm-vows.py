"""Three linked adults and one unsigned installation. Every request uses a disposable local relay."""
import hashlib
import json
import os
from pathlib import Path
from legacy_fixture import linked_adult
import runpy
import subprocess
import tempfile
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOME = 'https://ld0.org/yhwh/ios/ancestral/'
OWNER = 'b' * 64


def run(browser, out, server):
    errors, sent = [], []

    def respond(route):
        r = route.request
        path = urlparse(r.url).path.split('/ancestral/')[-1]
        if r.method == 'POST':
            assert path == 'api/together'
            server.stdin.write(r.post_data + '\n')
            server.stdin.flush()
            code, packet = json.loads(server.stdout.readline())
            if r.post_data_json.get('op') == 'trust-vows':
                sent.append(r.post_data_json)
            return route.fulfill(status=code, json=packet)
        file = out / (path or 'index.html')
        if file.is_file():
            return route.fulfill(path=file)
        return route.fulfill(status=404, body='')

    def new(owner=False):
        p = browser.new_page(viewport={'width': 320, 'height': 568}, is_mobile=True,
                             has_touch=True, service_workers='block')
        p.add_init_script("window.WebSocket=undefined")
        p.set_default_navigation_timeout(120000)
        p.set_default_timeout(20000)
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.route('**/*', respond)
        if owner:
            p.add_init_script("localStorage.setItem('ancestral.family-device.v1'," + json.dumps(OWNER) + ")")
        p.goto(HOME)
        return p

    a, m, r, guest = [new(x) for x in (True, False, False, False)]

    def api(p, op='trust-vows', **fields):
        return p.evaluate('([op, data])=>FarmTrust.api(op,data)', [op, fields])

    def link(p, role):
        profile = {'name': role.title(), 'sex': 'Female', 'appearance': {
            'skin': '#ecc29e', 'hairColor': '#512d30', 'eyes': '#453424', 'hair': 4, 'visualAge': 35}}
        linked_adult(server, OWNER, p.evaluate('FarmTrust.device()'), role, role+'@example.org', profile)

    def ready(p):
        p.locator('.vow-book:not([aria-busy])').wait_for()
        assert not errors, errors
        assert p.evaluate('modal.scrollWidth<=modal.clientWidth+1'), book(p)

    def book(p):
        return p.locator('.vow-book').inner_text()

    def choice(p, key):
        return p.locator(f'[data-vow="{key}"]')

    def tap(p, key):
        choice(p, key).tap()
        ready(p)

    def peer(p, name):
        choice(p, 'peer').filter(has_text=name).tap()
        ready(p)

    def enter(p):
        p.evaluate("FarmFamilyKeys.open()")
        p.get_by_role('button', name='Pressed flowers').tap()
        ready(p)

    def enable(p, title):
        enter(p)
        assert choice(p, 'enable').is_disabled(), book(p)
        tap(p, 'title-'+title.lower())
        p.locator('.vow-check input').check()
        tap(p, 'enable')
        assert title in book(p), book(p)

    def confirm_night(p):
        assert choice(p, 'confirm').is_disabled()
        p.locator('.vow-check input').check()
        tap(p, 'confirm')

    def stage(p, name):
        return next(q['stage'] for q in api(p)['peers'] if q['name'] == name)

    # An assigned play character does not verify an adult identity. Keep
    # a separate legacy trusted key on the same installation for adult use.
    def play(p, role):
        contact = role+'@example.org'
        api(a, 'identity-assign', role=role, email=contact)
        p.fill('#modal [name=contact]', contact)
        p.tap('[data-choice=keys-read]')
        p.wait_for_selector('[data-choice=identity-check]')
        row = next(r for r in api(a, 'identity-list')['assignments'] if r['role'] == role)
        [request] = row['requests']
        assert request['contact'] == contact
        assert api(a, 'identity-confirm', key=request['url'].split('#')[1])['confirmed']
        p.tap('[data-choice=identity-check]')
        for _ in range(100):
            if p.evaluate('FarmTogether.playOnly()'):
                break
            p.wait_for_timeout(75)
        assert p.evaluate('FarmTogether.playOnly()'), p.inner_text('#modal')
        assert p.evaluate('FarmLife.role') == role
        p.evaluate("FarmLife.open('phone')")
        p.tap('[data-shortcut=invite]')
        p.tap('[data-choice=invite-manage]')
        assert not p.locator('[data-choice=keys-vows]').count()
        assert not p.locator('[data-choice=keys-manage]').count()
        assert p.evaluate("FarmTrust.api('trust-vows').then(()=>0,e=>e.code)") == 403

    child = new()
    play(child, 'luna')
    assert 'Pressed flowers' not in child.inner_text('#modal')
    child.close()
    play(m, 'mei')
    assert 'Signed in as Mei' in m.inner_text('#modal')
    link(m, 'mei')
    assert m.evaluate('FarmTogether.playOnly()')
    m.evaluate('FarmFamilyKeys.open()')
    m.locator('[data-choice=keys-vows]').wait_for()
    assert not m.locator('[data-choice=keys-manage]').count()
    link(r, 'ramya')
    guest.evaluate('FarmFamilyKeys.open()')
    guest.locator('[data-choice=keys-retry]').wait_for()
    assert not guest.locator('[data-choice=keys-vows]').count()
    assert guest.evaluate("FarmTrust.api('trust-vows').then(()=>0,e=>e.code)") == 403
    enable(m, 'Girlfriend')
    assert not choice(m, 'peer').count()
    enable(a, 'Boyfriend')
    enable(r, 'Girlfriend')
    assert choice(r, 'peer').count() == 2
    tap(m, 'refresh')
    peer(m, 'Ramya')
    peer(r, 'Mei')
    assert not choice(r, 'night').count()
    tap(m, 'flowers')
    tap(m, 'confirm')
    tap(r, 'refresh')
    tap(r, 'review')
    tap(m, 'cancel')
    tap(r, 'confirm')  # The other person withdrew before this reply.
    assert 'A loose page' in book(r) and stage(r, 'Mei') == 'friends'
    tap(r, 'refresh')
    tap(m, 'flowers')
    tap(m, 'confirm')
    tap(r, 'refresh')
    tap(r, 'decline')
    assert stage(r, 'Mei') == 'friends'
    tap(m, 'refresh')

    def wedding(sender, recipient):
        for action in ('flowers', 'ring', 'wedding'):
            tap(sender, action)
            tap(sender, 'confirm')
            assert choice(sender, 'cancel').count()
            tap(recipient, 'refresh')
            tap(recipient, 'review')
            tap(recipient, 'confirm')
            if action == 'wedding':
                assert 'Married in Ancestral' in book(recipient)
            tap(recipient, 'return')
            tap(sender, 'refresh')
        assert choice(sender, 'album').count() and choice(recipient, 'album').count()

    wedding(m, r)
    # A third party never sees either side's relationship with someone else.
    assert all(q['stage'] == 'friends' for q in api(a)['peers'])
    tap(a, 'refresh')
    peer(a, 'Mei')
    tap(m, 'people')
    peer(m, 'Jason')
    wedding(a, m)
    assert [q['stage'] for q in api(m)['peers']] == ['married', 'married']
    tap(m, 'people')
    peer(m, 'Ramya')
    tap(m, 'night')
    tap(m, 'me')
    assert '1 in 4' in book(m)
    m.locator('.vow-check input').check()
    tap(m, 'change')
    tap(m, 'none')
    confirm_night(m)
    assert sent[-1]['carrier'] == 'none'
    tap(r, 'refresh')
    tap(r, 'review')
    assert 'No chance' in book(r)
    confirm_night(r)
    assert sent[-1]['carrier'] == 'none' and 'cricket' in book(r)
    tap(r, 'return')
    tap(m, 'refresh')
    tap(m, 'evening')
    assert 'cricket' in book(m)
    tap(m, 'return')
    tap(r, 'night')
    tap(r, 'them')
    assert '1 in 4' in book(r) and 'for Mei' in book(r)
    confirm_night(r)
    carrier = sent[-1]['carrier']
    tap(m, 'refresh')
    tap(m, 'review')
    assert 'for you' in book(m)
    confirm_night(m)
    assert sent[-1]['carrier'] == carrier and carrier == api(m)['me']['id']
    assert 'cricket' in book(m) and 'pregnan' not in book(m).lower()
    assert not any({'period', 'days', 'notes', 'contact'} & q.keys() for q in sent)
    tap(m, 'return')
    tap(m, 'end')
    tap(m, 'confirm-end')
    assert stage(m, 'Ramya') == 'friends' and stage(m, 'Jason') == 'married'
    tap(m, 'people')
    tap(m, 'disable')
    tap(m, 'confirm-disable')
    assert not api(m)['me']['enabled']
    assert all(q['name'] != 'Mei' for q in api(a)['peers'])
    assert not errors, errors


if __name__ == '__main__':
    env = {**os.environ, 'TEST_FAMILY_PIN': hashlib.sha256(OWNER.encode()).hexdigest()}
    env.setdefault('ANCESTRAL_PORCH', str(ROOT.parent / 'hub/ancestral/porch.mjs'))
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as pw:
        out = Path(folder)
        runpy.run_path(str(ROOT / 'ios-web/build.py'))['build'](out)
        server = subprocess.Popen(['node', str(ROOT / 'tests/porch-test.mjs')],
                                  stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, env=env)
        try:
            with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
                run(browser, out, server)
        finally:
            server.terminate()
            server.wait()
    print('PASS invited adults, opt-in, independent marriages, withdrawal, matching consent and privacy')
