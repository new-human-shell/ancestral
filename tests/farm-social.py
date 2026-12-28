"""Exercise the offline Career feed and Friends conversations from Panera."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def laptop(page):
    farm.walk(page, 'portal', 'town', 'town')
    farm.walk(page, 'portal', 'panera', 'panera')
    farm.walk(page, 'work', 'work', 'work')
    farm.click(page, '#farm-action')


def tab(page, name):
    farm.click(page, f'[data-laptop-tab="{name}"]')


def career(page):
    tab(page, 'career')
    assert page.locator('.career-scroll article').count() >= 5
    page.locator('#career-text').fill('Hello <b>world</b>')
    farm.click(page, '#career-post')
    assert page.locator('.career-copy').first.inner_text() == 'Hello <b>world</b>'
    assert page.locator('.career-praise').is_visible()
    assert page.locator('.career-comments p').count() >= 3
    # The career site is just as impressed with an empty update.
    farm.click(page, '#career-post')
    assert page.locator('.career-praise').count() == 2
    farm.click(page, '[data-career-remove="0"]')
    farm.click(page, '[data-career-tab="messages"]')
    unread = page.locator('[data-career-spam]').count()
    assert unread >= 3 and int(page.locator('.career-count').inner_text()) == unread
    farm.click(page, '[data-career-spam="0"] summary')
    assert page.locator('[data-career-spam="0"] p').is_visible()
    assert int(page.locator('.career-count').inner_text()) == unread - 1


def thread(page, name):
    farm.click(page, f'[data-friend="{name}"]')


def send(page, text):
    page.locator('.fb-compose input').fill(text)
    farm.click(page, '.fb-send')


def friends(page):
    page.evaluate('Math.random = () => .99')
    tab(page, 'friends')
    ids = {'kite', 'jing', 'eran', 'debbie', 'bagel', 'breezy', 'avery'}
    cards = page.locator('[data-friend]')
    assert set(cards.evaluate_all('rows => rows.map(b => b.dataset.friend)')[:7]) == ids
    years = [d[-4:] for d in page.locator('.fb-list time').all_inner_texts()]
    assert len(years) > 7 and years[:7] == ['2026'] * 7 and set(years[7:]) == {'2017'}
    assert page.locator('.fb-list canvas').evaluate_all(
        'cs => cs.length > 7 && cs.every(c => c.width === 24 && c.height === 24) && '
        'new Set(cs.slice(0,7).map(c => c.toDataURL())).size === 7')
    thread(page, 'old-0')
    assert '2017' in page.locator('.fb-log').inner_text() and not page.locator('.fb-send').count()
    farm.click(page, '.fb-back')
    for contact in ('debbie', 'eran', 'bagel'):
        thread(page, contact)
        send(page, 'Hello')
        assert page.locator('.fb-blocked').is_visible()
        assert not page.locator('.fb-log .mine').count()
        farm.click(page, '.fb-back')
    for contact, text in [('breezy', 'Congrats!'), ('avery', 'Coffee?'), ('jing', 'Hi!')]:
        thread(page, contact)
        before = page.locator('.fb-log p').count()
        send(page, text)
        assert page.locator('.fb-log p').count() == before + 2
        assert page.locator('.fb-log .mine').last.inner_text() == text
        if contact == 'jing':
            page.evaluate('Math.random = () => 0')
            send(page, 'Hello again')
            assert 'talk to me' in page.locator('.fb-log p').last.inner_text().lower()
        farm.click(page, '.fb-back')
    thread(page, 'kite')
    send(page, 'Test note')
    assert page.locator('.fb-sent').is_visible()
    return page.locator('.fb-log p').all_inner_texts()


def persisted(page, saved):
    page.reload()
    page.clock.run_for(300)
    laptop(page)
    tab(page, 'career')
    assert page.locator('.career-own .career-copy').all_inner_texts() == ['Hello <b>world</b>']
    farm.click(page, '[data-career-tab="messages"]')
    assert page.locator('[data-career-spam].read').count() == 1
    # The initial .99 roll schedules a delivery after 11 days. Reloading,
    # sending a reply and checking again must not change that date.
    page.evaluate('Math.random = () => 0')
    tab(page, 'friends')
    thread(page, 'kite')
    assert page.locator('.fb-log p').all_inner_texts() == saved

    def check(days):
        tab(page, 'career')
        page.clock.fast_forward(days * 86400000)
        tab(page, 'friends')
        return page.locator('.fb-log p').all_inner_texts()

    assert check(10) == saved
    first = check(1)
    burst = first[len(saved):]
    assert len(burst) >= 2 and 'structural' in ' '.join(burst).lower(), burst
    assert not page.locator('.fb-sent').count()
    # Zero gives a six-day interval. Missing weeks still delivers one group.
    assert check(5) == first
    second = check(24)
    assert 'arcgis' in ' '.join(second[len(first):]).lower()
    assert check(1) == second
    check(5)
    assert not page.locator('.fb-recall').count()
    check(6)
    assert page.locator('.fb-recall').count() == 1
    assert page.locator('.fb-log .mine').all_inner_texts() == ['Test note']
    farm.click(page, '.fb-back')
    thread(page, 'avery')
    assert page.locator('.fb-log .mine').last.inner_text() == 'Coffee?'


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
    page, errors = farm.household(browser, 14, 0)
    laptop(page)
    career(page)
    saved = friends(page)
    persisted(page, saved)
    assert not errors, errors
    browser.close()
    print('PASS Career posts, praise and spam, Friends archive, replies, blocks, sent status and scheduled messages')
