"""Conversation, date and locality checks for the twelve-app phone."""
import os,runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import reveal
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
def run(browser):
    page,errors=farm['household'](browser,12,5)
    page.set_default_timeout(3500)
    page.context.set_offline(True)
    def tap(key):
        button=page.locator(key).first
        reveal(page,button)
        button.tap()
        page.clock.run_for(130)
        assert not errors,errors
    def app(id):
        if page.evaluate('modal.open'):page.evaluate('closeModal()')
        tap('#farm-telephone')
        assert page.locator('.pocket-apps button:visible').count()==12
        tap('[data-app="'+id+'"]')
    def choose(id):tap('[data-choice="'+id+'"]')
    def words():return page.locator('#modal').inner_text()
    page.evaluate("FarmGame.visitPlace('boone')")
    app('messages')
    choose('to-mei')
    page.locator('[aria-label="Write a message"]').fill('Where are you?')
    tap('[data-send]')
    assert page.locator('.life-chat .out').count()==1 and page.locator('.life-chat .in').count()==1,words()
    choose('call')
    assert 'Bunny' in words()
    choose('end')
    assert 'Mei' in words()
    app('messages')
    choose('family')
    assert not page.locator('[data-choice="list"]').count()
    app('dates')
    assert 'Preschool' not in words()
    page.locator('textarea').fill('Look for the window')
    choose('save')
    tap('[data-app=dates]')
    assert page.locator('textarea').input_value()=='Look for the window'
    page.evaluate("closeModal(); FarmDay.showClock()")
    assert not page.locator('#life-drawer,#life-years,#farm-present').count()
    assert 'Luna' not in words() and 'Ramya' not in words(),words()
    tap('[data-hour="540"]') if page.locator('[data-hour="540"]:visible').count() else page.evaluate("document.querySelector('[data-hour=\"540\"]').click()")
    assert page.evaluate('FarmDay.time().day')==29
    # Historical dates do not leak the modern group thread or family contacts.
    page.evaluate("FarmDay.previewMoment(Date.UTC(2015,8,12,12)/60000); FarmGame.visitPlace('iv-abrego')")
    app('messages')
    assert 'Indian Provokers' in words() and 'Howse' not in words()
    choose('iv-chat')
    assert 'Indian Provokers' in words()
    app('calls')
    assert 'Mei' not in words() and 'Ramya' not in words() and 'Luna' not in words()
    app('field')
    assert 'Key · Abrego' in words(),words()
    page.evaluate("closeModal();FarmLife.open('years')")
    assert 'time travel void' in words() and not page.locator('[data-choice=clocks]').count()
    page.evaluate("closeModal();FarmDay.present()")
    assert page.evaluate('FarmDay.time().year')==2015
    page.evaluate("closeModal();FarmLife.open('era',28)")
    assert page.evaluate('FarmYears.age()')==3 and 'time travel luna 28' in words()
    page.evaluate("closeModal();FarmDay.waitUntil(Date.UTC(2010,0,1)/60000)")
    assert page.evaluate("FarmDay.time().year") == 2015
    assert not errors,errors
    page.close()
if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser)
    print('PASS local phone, family calls and messages, notes, dated keys, waits and root-only time travel')
