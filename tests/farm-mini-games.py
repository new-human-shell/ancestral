"""Play short rounds at the arcade, in the laptop and on the street at 320px."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = day['household'](browser, 14, 5)
    page.context.set_offline(True)
    page.set_default_timeout(3500)
    page.set_viewport_size({'width':320, 'height':568})
    ev = page.evaluate

    def step():
        page.clock.run_for(140)
        assert not errors, errors

    def shot(name):
        step()
        if os.getenv('MINI_SHOTS'):
            page.screenshot(path=os.path.join(os.getenv('MINI_SHOTS'), name+'.png'))
        assert ev('!modal.open || modal.scrollWidth<=modal.clientWidth+1'), name

    def tap(selector):
        page.tap(selector)
        step()

    def in_view(selector):
        assert page.locator(selector).evaluate("""el => {
            const r = el.getBoundingClientRect()
            return [r.top + 2, r.bottom - 2].every(y =>
              el.contains(document.elementFromPoint(r.left + r.width / 2, y)))
        }"""), selector

    def pick(choice):
        tap('[data-choice="'+choice+'"]')

    ev("FarmMallShops.use({id:'counter',store:'games'})")
    shot('arcade')
    for n in range(1,8):
        def pattern():
            return [int(c)-1 for c in page.locator('#modal canvas').get_attribute('aria-label').split()[2:]]
        seq=pattern()
        assert len(seq)==n
        pick('ready')
        if n==3:
            shot('repeat')
            pads=page.locator('[data-choice^=pad-]')
            assert pads.evaluate_all("""buttons=>{
              const colors=buttons.map(b=>getComputedStyle(b).backgroundColor);
              return new Set(colors).size===3&&buttons.every(b=>
                b.offsetTop===buttons[0].offsetTop&&b.offsetHeight>=44&&b.offsetWidth>=44)
            }""")
            pick('pad-'+str((seq[0]+1)%3))
            pick('retry')
            assert seq==pattern() and ev('FarmLife.get("mallMemory")')==2
            pick('ready')
        for i in seq:
            pick('pad-'+str(i))
        if n<7:
            pick('next')
    assert ev('FarmLife.get("mallMemory")')==7
    pick('done')

    # A failed attempt and a retry are one visit, not a stack of old rounds.
    ev("FarmMallShops.use({id:'counter',store:'games'})")
    wrong=(pattern()[0]+1)%3
    pick('ready')
    pick('pad-'+str(wrong))
    pick('retry')
    tap('#modal .game-return')
    assert not ev('modal.open')

    ev("FarmLife.open('laptop')")
    tap('[data-laptop-tab=friends]')
    tap('[data-friend=sakura]')
    shot('cards')
    in_view('.fb-play')
    tap('.fb-play')
    shot('card')
    in_view('[data-guess="0"]')
    tap('[data-guess="0"]')
    shot('solved')
    in_view('[data-card="1"]')
    tap('.fb-back')
    tap('.fb-play')
    assert 'hon' in page.inner_text('.fb-study')
    tap('.fb-back')
    tap('.fb-back')
    tap('[data-friend=debbie]')
    tap('.fb-play')
    shot('bus')
    in_view('[data-next]')
    tap('[data-next]')
    in_view('[data-bell]')
    tap('[data-bell]')
    shot('rabbit')
    assert '1 of 3 home' in page.inner_text('.friendbook footer')
    ev('closeModal()')

    ev("FarmLife.open('ride-invite')")
    shot('invite')
    in_view('[data-choice=night]')
    pick('night')
    shot('seats')
    in_view('[data-choice=seat-Luna]')
    pick('seat-Luna')
    shot('ride')
    in_view('[data-choice=coast]')
    pick('coast')
    pick('park')
    ev("FarmDay.waitUntil(FarmNeighbors.day()*1440+1185);FarmLife.open('ride-invite')")
    pick('resume')
    assert ev("FarmLife.get('lightRide').progress.step===1 && FarmDay.time().minutes===1185")
    ev('closeModal()')
    ev("FarmLife.open('ride-shed')")
    shot('wheel')
    in_view('.life-actions .way-choice')
    for spoke,action in ((1,'loose'),(2,'tight'),(5,'tight'),(6,'loose')):
        assert page.locator(f'[data-choice=spoke-{spoke}]').get_attribute('aria-pressed')=='true'
        pick(action)
    in_view('[data-choice=spin].sr-ready')
    ev("FarmLife.open('ride-glass')")
    shot('glass')
    in_view('.life-actions .way-choice')
    pick('right')
    pick('right')
    pick('up')
    in_view('[data-choice=print].sr-ready')
    tap('.life-actions .way-choice')
    assert page.locator('[data-choice=shade]').is_visible()
    tap('.way-back')
    assert page.locator('[data-choice=print].sr-ready').is_visible()
    ev('closeModal()')
    ev("FarmLife.open('draw')")
    shot('crayons')
    assert ev("""[...modal.querySelectorAll('.life-line button')].every(
      b=>b.offsetWidth>=44&&b.offsetHeight>=44)""")
    def drawing():
        return ev("modal.querySelector('.life-pixel').toDataURL()")
    paper=drawing()
    tap('[aria-label=Red]')
    tap('.life-pixel')
    dot=drawing()
    assert dot!=paper
    pick('lulu')
    assert drawing()!=dot
    pick('undo')
    assert drawing()==dot
    tap('[aria-label=Eraser]')
    tap('.life-pixel')
    assert drawing()==paper
    pick('undo')
    assert drawing()==dot

    ev("FarmLife.open('numbers')")
    shot('eggs')
    for x in (22,108,22,44,53):
        page.tap('.life-pixel',position={'x':x*1.7,'y':40})
        step()
    assert 'Just right!' in page.inner_text('#modal')
    ev("FarmLife.open('nursery-song')")
    shot('bells')
    assert ev("""[...modal.querySelectorAll('.life-line button')].every(
      b=>b.offsetTop===modal.querySelector('.life-line button').offsetTop)""")
    for note in ('bell3','hear','bell2','bell0','bell2'):
        pick(note)
    assert ev("FarmLife.get('phoneKnows')")
    for room in ('little-preschool','lab'):
        ev("name=>FarmLife.open(name)",room)
        shot(room)
        in_view('[data-choice=abc-house]')
        assert ev('modal.scrollHeight<=modal.clientHeight+1')
    tap('[data-choice=abc-house] canvas')
    shot('abc-tablet')
    in_view('[data-choice=abc-install]')
    tap('[data-choice=abc-play]')
    tap('[data-visit=trace]')
    shot('trace')
    tap('[data-room=twins]')
    shot('twins')
    tap('.abc-doors button:first-child')
    assert 'Find its twin' in page.inner_text('.abc-finish')
    tap('[data-room=count]')
    shot('count')
    tap('[data-room=find]')
    shot('listen')
    page.close()


if __name__=='__main__':
    with sync_playwright() as p:
        with p.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS small-screen arcade retry, two-tap stories, saved bicycle ride and ABC House hints')
