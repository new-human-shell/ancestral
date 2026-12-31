"""Mix touches, Android's Back bridge and Escape in the same ABC/BTS visit."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

household = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))['household']


def run(browser):
    p, errors = household(browser, 10, 0)
    p.set_default_timeout(6000)
    p.context.set_offline(True)
    p.emulate_media(reduced_motion='reduce')

    def back():
        assert p.evaluate('handleBack()')

    def visible(selector):
        expect(p.locator(selector)).to_be_visible()

    p.evaluate("FarmLife.set('btsHouseInstalled',true)")
    p.tap('#farm-telephone')
    p.tap('[data-app=abcHouse]')
    p.tap('[data-visit=count]')
    visible('#abc-math[data-mode=quiz] .an-question')
    back()
    visible('#abc-yard')
    expect(p.locator('#abc-math')).to_have_count(0)
    p.tap('[data-host=pig]')
    back()
    expect(p.locator('#abc-caption')).to_be_hidden()
    p.tap('#abc-shop-open')
    p.tap('[data-item=bunny]')
    p.tap('#abc-shop .ts-close')
    visible('[data-item=bunny]')
    back()
    p.tap('[data-visit=trace]')
    p.tap('#abc-cards')
    p.locator('.abc-tabs button').nth(1).tap()
    picks = p.locator('.abc-picks')
    scroll = picks.evaluate('el=>{el.scrollTop=720;return el.scrollTop}')
    assert scroll > 0

    # Switching activities from a picker must preserve the picker and the drawing.
    p.tap('[data-room=build]')
    p.tap('.abc-postcard')
    back()
    visible('.abc-kit')
    p.tap('.abc-postcard')
    p.tap('[data-model=Barn]')
    p.tap('#abc-exit')
    visible('[data-model=Barn]')
    back()
    visible('.abc-kit')
    back()
    assert picks.evaluate('el=>el.scrollTop') == scroll
    p.tap('#abc-exit')
    assert p.locator('.abc-picks button').count() == 36
    p.tap('#abc-scripts')
    p.tap('[data-script=Greek]')
    p.tap('#as-back')
    visible('[data-script=Hanzi][aria-pressed=true]')
    p.tap('#as-name')
    p.locator('.as-answer').filter(has_text='tree').tap()
    p.tap('#as-draw')
    visible('#abc-ink')
    p.tap('#abc-exit')
    visible('#as-choices .as-right')
    assert p.inner_text('#abc-total') == '3'
    back()
    visible('#as-grid')
    p.keyboard.press('Escape')
    visible('#abc-scripts')
    back()
    visible('#abc-ink')
    p.tap('[data-room=count]')
    p.tap('[data-game=count] [data-math=plus]')
    p.tap('#abc-math [data-math=times]')
    p.tap('#abc-math [data-math=more]')
    p.tap('#abc-math [data-math=groups]')
    p.tap('#abc-math [data-operand="0"]')
    back()
    visible('#abc-math[data-mode=groups] .an-sum')
    back()
    visible('#abc-math[data-mode=more]')
    back()
    visible('#abc-math[data-mode=times] .an-product')
    p.tap('#abc-math [aria-label=Back]')
    visible('#abc-math[data-mode=plus]')
    back()
    visible('.abc-patch')
    back()
    visible('#abc-ink')

    # A second Back on the race exit prompt cancels the prompt.
    p.tap('#abc-together')
    p.tap('[data-race=Everly]')
    p.tap('[data-race=ready]')
    back()
    visible('[data-race=keep]')
    back()
    visible('[data-race=listen]')
    back()
    p.tap('[data-race=quit]')
    visible('#abc-ink')

    # No network activity. Exercise the local notification settings page.
    p.evaluate("""() => {
        FarmTogether.active=()=>true;
        FarmTogether.members=()=>['ramya'];
        FarmFoosball.raceInvite=guest=>ABCDuel.pending({id:'test',host:'jason',guest});
        FarmFoosball.raceExit=id=>window.cancelled=id;
        window.AncestralFoosball={enabled:()=>true};
    }""")
    p.tap('#abc-together')
    p.tap('[data-race=players]')
    p.tap('[data-race=invite-ramya]')
    visible('[data-race=cancel]')
    back()
    visible('[data-race=invite-ramya]')
    assert p.evaluate("window.cancelled==='test'")
    back()
    for control in ['[data-choice=foos-back]', '#modal .game-return']:
        p.tap('[data-race=alerts]')
        visible('[data-choice=foos-bell]')
        p.tap(control)
        visible('#abc-duel[open]')
    back()
    visible('#abc-ink')
    back()
    visible('#abc-yard')
    back()
    visible('[data-app=abcHouse]')
    expect(p.locator('#abc-house')).to_be_hidden()

    p.tap('[data-app=btsHouse]')
    expect(p.locator('#abc-exit')).to_have_text('Back')
    p.tap('#abc-exit')
    visible('[data-app=btsHouse]')
    p.tap('[data-app=btsHouse]')
    p.tap('#abc-together')
    p.tap('[data-race=back]')
    visible('#abc-yard')
    p.tap('[data-visit=trace]')
    for tab in [1, 2]:
        p.locator('#abc-hangul button').nth(tab).tap()
    for ch in ['ㄱ', 'ㅏ']:
        back()
        assert p.inner_text('#abc-character') == ch
    p.tap('#abc-cards')
    p.tap('#abc-scripts')
    p.tap('#as-name')
    p.evaluate('ABCHouse.close()')
    expect(p.locator('dialog[open][id^=abc]')).to_have_count(0)
    p.tap('[data-app=abcHouse]')
    visible('#abc-yard')
    expect(p.locator('#abc-exit')).to_have_text('Back')
    p.tap('#abc-exit')
    visible('[data-app=abcHouse]')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS ABC and BTS Back across phone, tabs, shelves, quizzes, number rooms and notifications')
