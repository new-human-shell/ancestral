"""Exercise solo names and a two-device code using only the local porch Worker."""
import json
import os
from pathlib import Path
import re
import subprocess
from playwright.sync_api import sync_playwright

HOME = Path('app/src/main/assets/index.html').resolve().as_uri()
FIELD = '[aria-label="Invitation or reply"]'
NO_ACCOUNT = """!FarmTogether.familyActive() && !FarmAccess.allowed() &&
    !FarmLife.profile.invited && !localStorage.getItem('ancestral.family-device.v1')"""


def choice(page, key):
    return page.locator('[data-choice="'+key+'"]')


def snap(page, name):
    assert page.evaluate('modal.scrollWidth <= modal.clientWidth + 1')
    if os.getenv('SNAPS'):
        page.screenshot(path=Path(os.environ['SNAPS'])/('code-'+name+'.png'))


def enter(page, code):
    choice(page, 'welcome-invite').tap()
    page.fill(FIELD, code)
    choice(page, 'keys-read').tap()


def run(browser):
    errors = []

    def device(relay=None, width=768, height=1024):
        page = browser.new_page(viewport={'width':width, 'height':height}, is_mobile=True, has_touch=True)
        page.context.set_offline(True)
        page.set_default_timeout(10000)
        page.on('pageerror', lambda e: errors.append(str(e)))
        if relay:
            page.expose_function('sendLocal', relay)
            page.add_init_script("""window.WebSocket=undefined;
              window.PorchNative={request:(id,raw)=>sendLocal(raw).then(
                ([status,result])=>porchResult(id,status,result))};""")
        page.goto(HOME)
        return page

    for name in ('LUNA', 'Mei', 'ramya', 'JaSoN'):
        guest = device(width=320, height=568)
        enter(guest, name)
        play = choice(guest, 'luna-play' if name == 'LUNA' else 'story-play')
        assert 'Play as '+name.title() in play.inner_text()
        snap(guest, name.lower())
        assert not guest.evaluate("localStorage.getItem('ancestral.chosen.v1')")
        play.tap()
        guest.reload()
        assert guest.evaluate("FarmLife.role") == name.lower()
        assert guest.evaluate(NO_ACCOUNT+" && !FarmTogether.active()")
        guest.close()
    assert not errors, errors
    print('PASS all four solo codes offline, preview, restart and account isolation', flush=True)
    if not os.getenv('ANCESTRAL_PORCH'):
        print('Set ANCESTRAL_PORCH to exercise a two-device code.')
        return

    server = subprocess.Popen(['node','tests/porch-test.mjs'], stdin=subprocess.PIPE,
                              stdout=subprocess.PIPE, text=True)

    def relay(raw):
        server.stdin.write(raw+'\n')
        server.stdin.flush()
        return json.loads(server.stdout.readline())

    try:
        host, guest = device(relay, 360, 730), device(relay)
        host.tap('[data-player=jason]')
        host.tap('#farm-telephone')
        host.tap('[data-shortcut=invite]')
        for key in ('invite-luna','invite-walk'):
            choice(host, key).tap()
        code = host.inner_text('[data-walk-code]')
        snap(host, 'offer')
        host.tap('#modal .close')
        host.tap('#farm-telephone')
        host.tap('[data-shortcut=invite]')
        choice(host,'invite-resume').tap()
        assert host.inner_text('[data-walk-code]') == code
        digits = ''.join(code.split())
        assert re.fullmatch(r'\d{6}', digits)
        enter(guest, f'{(int(digits)+1)%1000000:06d}')
        guest.wait_for_function("""() => {
            const hint=document.querySelector('#modal .porch-hint');
            return hint?.textContent && !hint.closest('[aria-busy]');
        }""")
        assert not guest.evaluate("localStorage.getItem('ancestral.porch.v1')")
        snap(guest, 'retry')
        guest.fill(FIELD, code)
        guest.press(FIELD, 'Enter')
        assert 'Play as Luna' in choice(guest,'porch-knock').inner_text()
        snap(guest, 'preview')
        assert not guest.evaluate("localStorage.getItem('ancestral.porch.v1')")
        choice(guest, 'porch-knock').tap()
        choice(host, 'porch-accept').wait_for()
        assert host.inner_text('.porch-code') == guest.inner_text('.porch-code')
        snap(host, 'confirm')
        assert not guest.evaluate('FarmTogether.active()')
        choice(host, 'porch-accept').tap()
        for page in (host, guest):
            choice(page, 'porch-go').tap()
        assert host.evaluate('FarmTogether.worldId()') == guest.evaluate('FarmTogether.worldId()')
        guest.reload()
        guest.wait_for_function("FarmTogether.active() && FarmLife.role==='luna'")
        assert guest.evaluate(NO_ACCOUNT)
        assert not errors, errors
        print('PASS Jason and Luna paired by code, host confirmation, restart and account isolation')
    finally:
        server.terminate()
        server.wait()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
