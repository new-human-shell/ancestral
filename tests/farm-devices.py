"""The phone travels with its owner. The household collection stays at home."""
from pathlib import Path
import os,runpy
from playwright.sync_api import sync_playwright
from ways import reveal

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,10,0)
    p.context.set_offline(True)
    p.set_default_timeout(4500)
    def tap(selector):
        el=p.locator(selector).first
        reveal(p,el)
        el.tap()
        p.clock.run_for(130)
        assert not errors,errors
    def close():tap('#modal .close')
    def pocket():
        tap('#farm-telephone')
        keys=p.locator('button[data-shortcut]').evaluate_all('nodes=>nodes.map(n=>n.dataset.shortcut)')
        assert {'calls','contacts','messages','roads'}<=set(keys)
        assert not p.locator('button[data-app=lab]').count()
        tap('[data-shortcut=calls]')
        assert p.locator('[data-choice=voicemail]').count()
        close()
    pocket()
    farm['walk'](p,'door','home','rabbit')
    tap('#farm-clock')
    tap('#life-drawer')
    assert p.locator('#modal-title').inner_text()=='The desk drawer'
    for app in ('lab','journal','shelf','desk','pocket','photos','people','family','phone'):
        assert p.locator(f'button[data-app={app}]').count()==1
    tap('button[data-app=lab]')
    assert p.locator('[data-choice=numbers]').count()
    close()
    p.evaluate("FarmGame.visitPlace('panera')")
    pocket()
    tap('#farm-clock')
    assert not p.locator('#life-drawer').count()
    close()
    assert not errors,errors
    p.context.close()

if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('The phone, home drawer and local apps passed.')
