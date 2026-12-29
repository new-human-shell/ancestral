"""The banking hall, cart-only access, storage failures and the journey home."""
import os, runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,10,23)
    p.context.set_offline(True)
    p.set_default_timeout(4200)
    ev=p.evaluate
    def wait(ms=150):
        p.clock.run_for(ms)
        assert not errors,errors
    def capture(tag):
        if os.getenv('BANK_QA'):
            p.screenshot(path=str(Path(os.environ['BANK_QA'])/(tag+'.png')))
    def act(name):
        p.locator('[data-choice='+name+']').tap()
        wait()
    def look(name):
        farm['walk'](p,'look',name,'modal')
        wait()
    def words():
        return p.locator('#modal').inner_text()
    def money():
        return ev('[state.farm?.coins??1000,FarmLife.get("londonAccount",0)]')
    def backup():
        return ev('''()=>{
          AncestralNative.exportBackup=raw=>window.backup=raw;
          exportBackup();return window.backup;
        }''')
    def restore(raw):
        ev('raw=>window.receiveBackup(raw)',raw)
        assert 'Game money stays' in words()
        p.locator('#modal button[type=submit]').first.tap()
        wait()
    def enter():
        ev("FarmLondon.travel('bank')")
        wait()
        look('bank')
        act('enter-bank')
        assert ev("FarmGame.inspect().area==='london-bank'&&FarmLondon.here()==='bank'")
    ev("FarmLondon.travel('bank');FarmLife.set('londonAccount',15)")
    wait()
    capture('atm-sign')
    empty_pocket_record=backup()
    look('atm-bank')
    capture('atm-title')
    assert p.locator('#modal-title').inner_text()=='Bank Machine™'
    assert ev("""() => {
        const c=document.createElement('canvas').getContext('2d');
        c.font='48px '+getComputedStyle(document.querySelector('#modal-title')).fontFamily;
        return c.measureText('™').actualBoundingBoxDescent < c.measureText('TM').actualBoundingBoxDescent;
    }"""), 'The trademark should be raised above the baseline'
    assert 'Vault £15' in words()
    assert not p.locator('[data-choice=deposit],[data-choice=withdraw]').count()
    act('guide')
    enter()
    capture('hall')
    for i in range(3):
        look('clerk-'+str(i))
        act('your' if i else 'sir')
        assert 'Rothschilds' in words()
        capture('clerk-'+str(i))
        act('sorry')
        act('done')
    for obj in ['coat','form']:
        look(obj)
        assert 'red shield' in words()
        if obj=='form':act('turn')
        act('done')
    look('cart')
    capture('platform')
    act('express')
    wait(1450)
    capture('express')
    assert not p.locator('[data-choice=deposit]').count()
    ev('closeModal()')
    wait(3100)
    assert not ev('modal.open') and money()==[1000,15]
    look('clerk-1')
    act('board')
    act('lake')
    wait(2100)
    capture('lake')
    act('brake')
    wait(3600)
    assert not p.locator('[data-choice=deposit]').count()
    act('brake')
    wait(2800)
    capture('vault')
    assert ev("modal.open") and 'Vault 17' in words(),words()
    assert money()==[1000,15]
    ev("window.nativeSave=AncestralNative.save;AncestralNative.save=()=>false")
    act('deposit')
    assert money()==[1000,15]
    ev("AncestralNative.save=window.nativeSave")
    act('deposit')
    assert money()==[990,25]
    act('amount')
    assert p.locator('[data-choice=withdraw]').is_disabled()
    act('deposit')
    assert money()==[940,75]
    act('withdraw')
    assert money()==[990,25]
    act('return')
    wait(3100)
    assert not ev('modal.open')
    farm['walk'](p,'portal','exit','london-city')
    assert ev("FarmLondon.here()==='bank'")
    # A family backup predating the first deposit has no explicit pocket.
    # It must not reset the pocket to the initial £1,000 while keeping £25.
    after_deposit=backup()
    restore(empty_pocket_record)
    assert money()==[990,25]
    p.reload()
    wait(300)
    assert money()==[990,25]
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size({'width':320,'height':568})
    enter()
    look('cart')
    act('express')
    wait(1000)
    capture('vault-small')
    assert ev("!!FarmLife.snapshot(1,true)")
    act('withdraw')
    assert money()==[1000,15]
    ev('closeModal()')
    assert ev("FarmLife.restore(1)")
    assert money()==[1000,15]
    assert ev("FarmLife.restore('undo')")
    assert money()==[1000,15]
    restore(after_deposit)
    assert money()==[1000,15]
    p.reload()
    wait(300)
    assert money()==[1000,15]
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium')) as browser:
            run(browser)
    print('PASS clerks, heraldry, underground lines, brake, vault-only cash, rollback, family restore and reload')
