"""The short code and private link expire separately. No network or real shares."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 10, 0)
    page.context.set_offline(True)
    page.set_default_timeout(6000)
    page.set_viewport_size({'width': 320, 'height': 568})
    ev = page.evaluate
    ev("""()=>{
        FarmTrust.device();
        window.cancelOnline=false;
        window.offers=0;
        FarmTogether.transport=async req=>{
            switch(req.op){
                case 'trust-me':return {code:200,body:{owner:true,linked:true,as:'jason',invites:[]}};
                case 'play-offer':
                    offers++;
                    return {code:200,body:{claim:'c'.repeat(32),group:'home',host:'jason',
                            code:'001234',remainingMs:1000,linkRemainingMs:120000}};
                case 'play-status':return {code:200,body:{done:false}};
                case 'play-cancel':
                    if(!cancelOnline)throw Error('offline');
                    return {code:200,body:{cancelled:true}};
                default:return {code:403,body:{}};
            }
        };
        Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.copied=s}});
    }""")

    def choose(name):
        page.tap('[data-choice="'+name+'"]')

    def fit():
        assert ev('modal.scrollWidth<=modal.clientWidth+1')
        assert not errors, errors

    page.tap('#farm-telephone')
    page.tap('[data-app=invite]')
    choose('invite-mei')
    assert page.inner_text('[data-walk-code]') == '001 234'
    assert page.get_by_label('Scan to join').is_visible()
    fit()
    page.clock.run_for(1050)
    assert not page.locator('[data-walk-code],.join-grid canvas').count()
    assert 'Link expires in 2 min' in page.inner_text('[data-minutes]')
    choose('join-copy')
    link = ev('window.copied')
    assert link.endswith('#play='+'c'*32+'.001234')
    fit()

    choose('invite-back')
    assert page.inner_text('[data-choice=join-resume]') == 'Show link for Mei'
    choose('join-resume')
    assert not page.locator('[data-walk-code]').count()
    assert ev('offers') == 1
    page.set_viewport_size({'width': 568, 'height': 320})
    choose('join-cancel')
    assert 'Couldn’t cancel' in page.inner_text('.porch-hint')
    assert ev('!!FarmJoin.pendingAction()')
    fit()
    ev('window.cancelOnline=true')
    choose('join-cancel')
    assert page.locator('.invite-picker').is_visible()
    assert not ev('FarmJoin.pendingAction()')

    # Expiring the link itself removes every sharing control.
    choose('invite-ramya')
    page.clock.fast_forward(120010)
    assert page.inner_text('#modal-title') == 'Invitation expired'
    assert not page.locator('[data-choice=join-share],[data-choice=join-copy]').count()
    assert not ev('FarmJoin.pendingAction()')
    fit()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS code expiry, private link recovery, cancellation retry and final expiry')
