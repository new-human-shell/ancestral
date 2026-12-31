"""Shared sign-in by link and code on isolated devices with a local hub. No external delivery."""
import hashlib
import json
import os
from pathlib import Path
import re
import runpy
import subprocess
import tempfile
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
PORCH = Path(os.environ['ANCESTRAL_PORCH']).resolve()
GAME = 'https://ld0.org/yhwh/ios/ancestral/'
VERIFY = 'https://ld0.org/ancestral/verify/'
MEI = '+12025550110'
JASON = '+12025550101'


def verification_page():
    # Use the hub's actual CSP, fragment handling and confirmation code.
    source = """
      const {invitation}=await import(process.argv[1]);
      const request=new Request(process.argv[2]);
      const page=invitation(request,new URL(request.url));
      console.log(JSON.stringify({headers:Object.fromEntries(page.headers),body:await page.text()}));
    """
    return json.loads(subprocess.check_output([
        'node', '--input-type=module', '-e', source, PORCH.with_name('invitations.mjs').as_uri(), VERIFY
    ]))


def run(browser, server, assets):
    html = verification_page()
    errors, requests = [], []

    def command(raw):
        server.stdin.write(raw + '\n')
        server.stdin.flush()
        return server.stdout.readline().strip()

    def route(intercept):
        req = intercept.request
        if req.url == VERIFY:
            return intercept.fulfill(**html)
        if req.url == 'https://ld0.org/yhwh/icons/android-ancestral.png':
            return intercept.fulfill(path=assets / 'icon-192.png')
        if req.url == GAME + 'api/together' and req.method == 'POST':
            data = req.post_data_json
            requests.append(data['op'])
            status, result = json.loads(command(json.dumps(data)))
            return intercept.fulfill(status=status, json=result)
        if req.url.startswith(GAME):
            file = assets / (urlparse(req.url).path.split('/ancestral/')[1] or 'index.html')
            if file.is_file():
                return intercept.fulfill(path=file)
        return intercept.abort()

    def device(url=GAME):
        page = browser.new_page(viewport={'width': 390, 'height': 830}, is_mobile=True,
                                has_touch=True, service_workers='block')
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        page.set_default_timeout(15000)
        page.add_init_script('window.WebSocket=undefined')
        page.route('**/*', route)
        page.goto(url)
        return page

    def tap(page, choice):
        page.locator(f'[data-choice="{choice}"]').tap()

    def active(page, role):
        page.wait_for_function('role=>FarmTogether.familyActive()&&FarmFamilyKeys.authorized()&&FarmLife.role===role',
                               arg=role)
        assert page.evaluate('FarmTogether.playOnly()') == (role != 'jason')
        assert not page.evaluate('FarmJoin.waiting()')
        assert not errors, errors

    def signed_out(page):
        expect(page.locator('.invite-entry')).to_be_visible()
        assert not page.evaluate('FarmFamilyKeys.authorized()||FarmJoin.current()')

    def login(page, address, role, parent=None):
        signed_out(page)
        page.fill('.invite-entry', address)
        tap(page, 'keys-read')
        expect(page.locator('.sign-in-delivery')).to_contain_text('link from Ancestral')
        [(destination, message)] = json.loads(command('outbox'))
        assert destination == address and 'download' not in message
        link = re.search(re.escape(VERIFY) + r'#[0-9a-f]{64}', message)[0]
        before = requests.count('identity-confirm')
        verify = device(link)
        try:
            assert verify.url == VERIFY
            # Opening the delivered link is enough. Only shared addresses
            # should ever ask for a second tap to identify the character.
            if parent:
                choices = verify.locator('#choices button')
                expect(choices).to_have_count(2)
                assert set(choices.all_text_contents()) == {'Luna', parent}
                assert not page.evaluate('FarmFamilyKeys.authorized()')
                verify.get_by_role('button', name='Luna', exact=True).tap()
            expect(verify.locator('#heading')).to_have_text('Sign-in confirmed')
            assert requests.count('identity-confirm') == before + (2 if parent else 1)
        finally:
            verify.close()
        active(page, role)

    def profile(role):
        if jason.evaluate('modal.open'):
            jason.evaluate('closeModal()')
        jason.tap('#farm-telephone')
        jason.tap('[data-shortcut=invite]')
        jason.fill('.invite-picker input', role)
        assert not errors, errors
        tap(jason, 'invite-' + role)
        expect(jason.locator('[name=phone]')).to_be_visible()

    def save(number, shared, email=None):
        if jason.locator('[data-choice=identity-edit]').is_visible():
            tap(jason, 'identity-edit')
        if email is not None:
            jason.fill('[name=email]', email)
        jason.fill('[name=phone]', number)
        tap(jason, 'keys-prepare')
        expect(jason.locator('.invite-state')).to_contain_text('Saved')
        expect(jason.locator('[data-choice=identity-edit]')).to_be_visible()
        expect(jason.locator('[data-choice=identity-remove]')).to_be_enabled()
        if shared:
            expect(jason.locator('#modal')).to_contain_text('Shared sign-in')
        assert json.loads(command('outbox')) == []

    def pair(page, address, role):
        # An organizer approving their own contact must still choose who plays.
        start = len(requests)
        signed_out(page)
        page.fill('.invite-entry', address)
        tap(page, 'identity-pair')
        code = page.inner_text('strong.sign-in-number')
        assert re.fullmatch(r'\d{4} \d{4}', code)
        profile('luna')
        tap(jason, 'identity-help')
        if role == 'luna':
            tap(jason, 'identity-pending')
        else:
            jason.fill('#request-number', code)
            tap(jason, 'identity-review')
        expect(jason.locator('strong.sign-in-number')).to_have_text(code)
        buttons = jason.locator('[data-choice=identity-decide]')
        expect(buttons).to_have_count(2)
        child = buttons.filter(has_text='Approve Luna')
        organizer = buttons.filter(has_text='Approve Jason · Organizer')
        expect(child).to_be_visible()
        expect(organizer).to_be_visible()
        assert not page.evaluate('FarmFamilyKeys.authorized() || FarmJoin.current()')
        (child if role == 'luna' else organizer).tap()
        expect(jason.locator('[data-choice=identity-done]')).to_be_visible()
        active(page, role)
        if role == 'jason':
            # Wait for the old controller to see the transfer before clearing
            # the hub's in-memory presence on restart.
            jason.wait_for_function('()=>FarmJoin.current()?.paused && !FarmTogether.familyActive()')
        assert command('restart') == 'ok'
        page.reload()
        active(page, role)
        assert page.evaluate("FarmJoin.identity('identity-list').then(r=>!!r.devices)") == (role == 'jason')
        operations = requests[start:]
        assert operations.count('identity-pair') == operations.count('identity-approve') == 1
        assert not {'identity-request', 'identity-forward', 'identity-confirm'}.intersection(operations)
        assert json.loads(command('outbox')) == []

    jason = device()
    login(jason, 'owner@example.org', 'jason')
    profile('mei')
    save(MEI, False)
    mei = device()
    login(mei, MEI, 'mei')
    profile('luna')
    save(MEI, True)
    luna = device()
    login(luna, MEI, 'luna', 'Mei')
    assert mei.evaluate('FarmTogether.worldId()') == luna.evaluate('FarmTogether.worldId()')
    print('PASS shared Mei login grants only Luna on the requesting tablet', flush=True)

    # Reopen the saved card, move just Luna to Jason's contact, and sign in again.
    profile('luna')
    expect(jason.locator('[name=phone]')).to_have_value(MEI)
    save(JASON, True)
    signed_out(luna)
    active(mei, 'mei')
    login(luna, JASON, 'luna', 'Jason · Organizer')
    before = requests.count('identity-request')
    assert command('restart') == 'ok'
    for page, role in [(luna, 'luna'), (mei, 'mei'), (jason, 'jason')]:
        page.reload()
        active(page, role)
    assert requests.count('identity-request') == before
    assert json.loads(command('outbox')) == []
    print('PASS changing the shared contact disconnects only Luna and the new choice persists across restarts', flush=True)

    profile('luna')
    expect(jason.locator('[name=phone]')).to_have_value(JASON)
    tap(jason, 'identity-remove')
    tap(jason, 'identity-revoke')
    signed_out(luna)
    luna.reload()
    signed_out(luna)
    for page, role in [(mei, 'mei'), (jason, 'jason')]:
        page.reload()
        active(page, role)
    assert requests.count('identity-request') == before
    assert not errors, errors
    print('PASS revoking Luna leaves Jason and Mei signed in', flush=True)
    mei.close()

    profile('luna')
    save(JASON, True, 'Owner@Example.org')
    pair(luna, 'owner@example.org', 'luna')
    active(jason, 'jason')
    assert jason.evaluate('FarmTogether.worldId()') == luna.evaluate('FarmTogether.worldId()')
    print('PASS shared email pairing signs the tablet in as Luna and keeps Jason on the original device', flush=True)
    luna.close()
    tablet = device()
    pair(tablet, '(202) 555-0101', 'jason')
    print('PASS shared phone pairing grants organizer access only when Jason is chosen', flush=True)

    # Correct a tablet already playing as Jason without sending another code or link.
    start = len(requests)
    tablet.tap('#farm-telephone')
    tablet.tap('[data-shortcut=invite]')
    handoff = tablet.locator('[data-choice=identity-handoff]')
    expect(handoff).to_have_text('Play as Luna here')
    handoff.tap()
    expect(tablet.locator('[data-choice=identity-handoff-confirm]')).to_have_text('Play as Luna')
    active(tablet, 'jason')
    tap(tablet, 'identity-handoff-confirm')
    active(tablet, 'luna')
    assert command('restart') == 'ok'
    tablet.reload()
    active(tablet, 'luna')
    assert not tablet.evaluate("FarmJoin.identity('identity-list').then(r=>!!r.devices)")
    assert jason.evaluate("FarmJoin.identity('identity-list').then(r=>!!r.devices)")
    assert requests[start:].count('identity-handoff') == 1
    assert not {'identity-pair', 'identity-request', 'identity-forward', 'identity-confirm'}.intersection(requests[start:])
    assert json.loads(command('outbox')) == []
    print('PASS handoff remembers Luna without retaining organizer privileges or requesting another sign-in', flush=True)


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as pw:
        assets = Path(folder)
        runpy.run_path(str(ROOT / 'ios-web/build.py'))['build'](assets)
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            server = subprocess.Popen(['node', str(ROOT / 'tests/porch-test.mjs')], stdin=subprocess.PIPE,
                                      stdout=subprocess.PIPE, text=True, env={**os.environ,
                                      'ANCESTRAL_PORCH': str(PORCH),
                                      'TEST_FAMILY_PIN': hashlib.sha256(b'a' * 64).hexdigest(),
                                      'TEST_IDENTITY_DELIVERY': 'mock'})
            try:
                run(browser, server, assets)
            finally:
                for context in browser.contexts:
                    context.close()
                server.terminate()
                server.wait()
