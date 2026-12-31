"""Walk the Square Mile, talk at the cab rank and keep a game-only card."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 12, 0, day=28)
    p.context.set_offline(True)
    p.set_default_timeout(3500)
    ev = p.evaluate
    modal = p.locator('#modal')
    address = 'jtwvacation@gmail'

    def tick(ms=100):
        p.clock.run_for(ms)
        assert not errors, errors
        assert ev('!modal.open || modal.scrollWidth <= modal.clientWidth + 1')

    def choose(key):
        modal.locator(f'[data-choice="{key}"]').tap()
        tick()

    def porters():
        return ev("FarmGame.inspect().actors.filter(a=>a.id.startsWith('past:rank-'))")

    def approach(color):
        farm['walk'](p, 'person', 'past:rank-' + color, 'modal', 9000)
        tick()
        assert modal.locator('#modal-title').inner_text() == ('Jeff' if color == 'blue' else 'Ghislaine')
        assert 'fictional' in modal.inner_text()
        still = modal.locator('.rank-photo')
        assert still.is_visible()
        assert still.evaluate("""el=>getComputedStyle(el).backgroundImage.includes('london-visitors.png')
                              && !el.getAnimations().length""")
        assert bool(modal.locator('.rank-gold').count()) == (color == 'gold')

    def check_card():
        assert modal.locator('.rank-card strong').inner_text() == address
        assert 'fake name or my real name' in modal.inner_text()
        assert 'vacation business' in modal.inner_text()
        assert not modal.locator('a, [data-choice=reach], [data-choice=link]').count()
        assert ev("FarmLife.get('exchanges').filter(c=>c.email).map(c=>c.email)") == [address]
        assert ev("FarmCards.people().map(c=>c.key)") == ['jeff']

    # An older contact with the same first name must keep its own card.
    ev("""FarmLife.set('exchanges',[{key:'jeff',name:'Jeff',place:'Town',year:2019}]);
          FarmLondon.travel('bank')""")
    tick()
    assert [a['label'] for a in porters()] == ['Porter in blue', 'Porter in gold']
    approach('blue')
    assert 'friends I work for' in modal.inner_text()
    choose('rank-name')
    choose('rank-friends')
    choose('rank-both')
    assert 'two questions' in modal.inner_text()
    choose('rank-home')
    assert 'I have an island' in modal.inner_text()
    choose('rank-island')
    assert 'postman' in modal.inner_text()
    ev("closeModal(); FarmLife.open('phone')")
    modal.locator('[data-shortcut=contacts]').tap()
    tick()
    check_card()
    choose('contacts')
    assert modal.locator('.directory-entry:is([data-choice=card-jeff],[data-choice=card-square-mile-vacation])').count() == 2
    choose('card-jeff')
    assert 'Jeff Hirst' in modal.inner_text() and address not in modal.inner_text()
    choose('contacts')
    choose('card-square-mile-vacation')
    check_card()
    choose('leave')

    approach('gold')
    choose('rank-name')
    assert 'pronounce' in modal.inner_text()
    choose('rank-cab')
    choose('rank-island')
    choose('rank-return')
    assert 'wrong questions' in modal.inner_text()
    choose('leave')
    ev("FarmYard.choose('card')")
    approach('blue')
    check_card()
    choose('leave')

    # The schedule changes at the half-hour without a manual scene reload.
    farm['preview'](p, 810)
    assert not porters()
    for minutes, stop in [(480, 'moorgate'), (1020, 'city')]:
        farm['preview'](p, minutes)
        ev('stop=>FarmLondon.travel(stop)', stop)
        tick()
        before = porters()
        assert len(before) == 2
        tick(3100)
        after = porters()
        assert all(a['x'] != b['x'] for a, b in zip(before, after))
        assert ev('rows=>rows.every(FarmLondon.underfoot)', after)
    farm['preview_date'](p, '1936-12-28')
    assert not porters()
    p.reload()
    tick(300)
    p.set_viewport_size({'width': 320, 'height': 568})
    ev("FarmCards.book('game')")
    choose('card-square-mile-vacation')
    check_card()
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium')) as browser:
            run(browser)
    print('PASS London walks, static cab encounters, private game card and Contacts')
