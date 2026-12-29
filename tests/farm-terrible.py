"""The silly side show is optional at the counter and in the library."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright
from ways import reveal

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 12, 0)
    p.context.set_offline(True)
    p.set_default_timeout(3800)
    ev = p.evaluate

    def check(name):
        p.clock.run_for(90)
        assert not errors, errors
        assert ev('modal.clientWidth+1>=modal.scrollWidth'), name
        if os.getenv('TRIVIA_SHOTS'):
            p.screenshot(path=f'/tmp/terrible-{width}-{name}.png')

    def play(*keys):
        for key in keys:
            p.tap(f'[data-choice="{key}"]')
            check(key)

    def screen():
        return p.inner_text('#modal')

    for width, height in ((320,568), (740,340), (390,844)):
        p.set_viewport_size(dict(width=width,height=height))
        ev("FarmBooks.open()")
        book=p.locator('[data-bk=to-terrible]')
        reveal(p, book)
        book.tap()
        check('intro')
        assert 'Lud Omega' in screen()
        play('plate-8', 'retry', 'plate-1', 'retry', 'plate-7')
        assert 'More than one rule fits' in screen()
        play('lamp', 'flip')
        assert 'lamp is off' in screen()
        play('flip')
        assert 'lamp is on again' in screen()
        play('pair' if width==320 else 'bulb', 'biggest', 'raise', 'raise', 'raise', 'raise')
        assert '1000001' in screen() and not p.locator('[data-choice=raise]').count()
        play('more')
        assert 'Golden Gherkin' in screen()
        play('again', 'back')
        assert p.is_visible('[data-book=library]')
    assert ev("FarmLife.get('journal').filter(j=>j.id==='terrible-trivia').length") == 1
    for book in ('sudo', 'math'):
        ev("FarmLife.open('terrible')")
        play('plate-1', 'lamp', 'flip', 'flip', 'pair', 'biggest', 'more', book)
        assert p.is_visible(f'[data-book={book}]')
    ev("closeModal()")
    farm['preview_date'](p, '2026-12-23')
    for minutes in (720, 1080):
        farm['preview'](p,minutes)
        ev("FarmOutings.look('bbq',{id:'trivia'},FarmDay.time())")
        play('terrible','back')
        assert 'Wednesday trivia' in screen()
        assert bool(p.locator('[data-answer]').count()) == (minutes==1080)
        ev("closeModal()")
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None) as browser:
            run(browser)
    print('PASS Terrible Trivia, alternative rules, the light, one more, journal, both books and BBQ')
