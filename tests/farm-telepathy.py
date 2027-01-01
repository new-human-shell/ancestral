"""Exercise the Telepathy phone UI with the same per-player replies as a linked phone."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

household = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))['household']


def run(browser):
    p, errors = household(browser, 14, 0)
    p.context.set_offline(True)
    p.clock.resume()
    p.set_default_timeout(8000)
    ev = p.evaluate
    dialog = p.locator('#telepathy-reader[open]')

    def tap(action):
        dialog.locator('[data-tp="' + action + '"]').first.tap()

    def refresh(change):
        # A foreground refresh uses the same status path as a regular poll.
        ev("() => {" + change + "; window.dispatchEvent(new Event('online'))}")

    def last(action):
        return ev("action=>tpSent.filter(f=>f.action===action).at(-1)", action)

    ev("""() => {
        const identity=FarmJoin.identity;
        window.tpSent=[];
        window.tpOffer={id:'invitation',from:'ramya',name:'Ramya'};
        window.tpRoom={me:'jason',players:[
          {role:'mei',name:'Mei',online:true},{role:'ramya',name:'Ramya',online:true}],
          game:{id:tpOffer.id,host:'ramya',guest:'jason',phase:'invite',round:1,
            clue:'Sulking',mine:null,other:null,otherLocked:false,ready:false,
            otherReady:false,matches:0,streak:0,played:0}};
        FarmJoin.identity=async(op,f)=>{
          if(op!=='telepathy')return identity(op,f);
          tpSent.push(f);
          if(window.tpOffline)throw new Error('Offline');
          const g=tpRoom.game;
          switch(f.action){
            case 'inbox':return {telepathy:g?.phase==='invite'?tpOffer:null};
            case 'accept':g.phase='pick';break;
            case 'pick':g.mine={place:f.place,reason:f.reason};break;
            case 'next':g.ready=true;break;
            case 'leave':case 'cancel':case 'decline':tpRoom.game=null;break;
            case 'invite':tpRoom.game={id:'rematch',host:'jason',guest:f.other,
              phase:'invite',round:1,clue:f.clue||'Sulking',matches:0,played:0,streak:0};break;
          }
          return structuredClone(tpRoom);
        };
    }""")
    # A recipient can play from an invitation without visiting Seoul first.
    assert not ev('FarmTelepathy.installed()')
    p.tap('#farm-telephone')
    assert not p.locator('[data-app=telepathy]').count()
    ev('FarmTelepathy.signal(tpOffer)')
    p.tap('#tp-invite [data-tp=join]')
    assert ev('FarmTelepathy.installed()')
    assert 'Ramya' in dialog.inner_text() and 'Sulking' in dialog.inner_text()
    tap('accept')
    assert last('accept')['game'] == 'invitation'
    assert dialog.locator('.tp-pin').count() == 7
    assert dialog.locator('[data-tp=lock]').is_disabled()
    dialog.locator('.tp-pin[data-place="0"]').tap()
    reason = 'The practice room <again>'
    p.fill('#tp-reason', reason)
    refresh('window.tpOffline=true')
    assert dialog.locator('.tp-error').is_visible()
    refresh('window.tpOffline=false')
    assert not dialog.locator('.tp-error').is_visible()
    assert p.input_value('#tp-reason') == reason
    assert dialog.locator('.tp-places [data-place="0"]').get_attribute('aria-pressed') == 'true'
    assert not last('pick')
    tap('lock')
    assert last('pick') == dict(action='pick', game='invitation', round=1, place=0, reason=reason)
    assert reason in dialog.inner_text() and 'Waiting for Ramya' in dialog.inner_text()
    assert not dialog.locator('.tp-other, [data-place], [data-tp=next]').count()

    # Back suspends a game on two phones. Opening the phone restores the lock.
    assert ev('handleBack()') and not dialog.count() and not last('leave')
    p.locator('[data-app=telepathy]').first.tap()
    assert reason in dialog.inner_text()
    refresh("""Object.assign(tpRoom.game,{phase:'reveal',otherLocked:true,
        other:{place:0,reason:'<b>Dumplings</b>'},played:1,matches:1,streak:1})""")
    assert '<b>Dumplings</b>' in dialog.locator('.tp-other').inner_text()
    assert not dialog.locator('.tp-other b').count()
    assert reason in dialog.locator('.tp-mine').inner_text()
    assert '1 / 1' in dialog.locator('.tp-stats').inner_text()
    tap('replay')
    assert ev("tpSent.filter(f=>f.action==='pick').length") == 1
    dialog.locator('.tp-custom summary').tap()
    p.fill('#tp-clue', 'After the show')
    refresh('tpRoom.game.otherReady=false')
    assert p.input_value('#tp-clue') == 'After the show'
    tap('next')
    assert last('next') == dict(action='next',game='invitation',round=1,clue='After the show')
    assert not dialog.locator('[data-tp=next]').count()
    refresh("""Object.assign(tpRoom.game,{phase:'pick',round:2,clue:'After the show',
        mine:null,other:null,ready:false,otherLocked:true})""")
    assert 'After the show' in dialog.inner_text()
    assert not p.input_value('#tp-reason') and dialog.locator('[data-tp=lock]').is_disabled()
    assert 'locked' in p.inner_text('#tp-status').lower()
    assert 'Dumplings' not in dialog.inner_text()
    tap('end')
    assert ev('handleBack()') and not last('leave')
    tap('end')
    tap('leave')
    assert last('leave')['round'] == 2
    assert dialog.locator('[data-invite]').first.get_attribute('data-invite') == 'ramya'
    dialog.locator('[data-invite=ramya]').tap()
    assert last('invite')['other'] == 'ramya'
    tap('cancel')
    assert last('cancel')['game'] == 'rematch'

    # No picks leave this phone during pass-and-play. Hide the first reason
    # and clear the first pick before the second player takes the phone.
    refresh('window.tpOffline=true')
    assert dialog.locator('.tp-error').is_visible()
    tap('local')
    count = ev('tpSent.length')
    dialog.locator('.tp-places [data-place="2"]').tap()
    p.fill('#tp-reason','The encore')
    tap('lock')
    assert 'The encore' not in dialog.inner_text() and not dialog.locator('canvas').count()
    tap('take')
    assert not p.input_value('#tp-reason') and dialog.locator('[data-tp=lock]').is_disabled()
    dialog.locator('.tp-places [data-place="4"]').tap()
    tap('lock')
    assert 'The encore' in dialog.inner_text() and 'Karaoke' in dialog.inner_text()
    assert '0 / 1' in dialog.locator('.tp-stats').inner_text()
    assert ev('tpSent.length') == count
    assert ev('handleBack()')
    tap('stay')
    assert 'The encore' in dialog.inner_text()
    tap('end')
    tap('leave')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS Telepathy invitation, secret choices, reconnect, reveal, next round and offline play')
