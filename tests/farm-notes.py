"""Phone Notes: preserve old text, follow bracket links and keep edits offline."""
from pathlib import Path
import os,runpy
from playwright.sync_api import sync_playwright
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,14,2)
    p.set_viewport_size({'width':335,'height':640})
    p.context.set_offline(True)
    p.set_default_timeout(4500)
    def tap(sel):
        p.locator(sel).first.tap()
        p.clock.run_for(90)
        assert not errors,errors
    def notes():
        p.evaluate("FarmLife.open('phone')")
        tap('[data-shortcut=notes]')
    def get():return p.locator('#modal textarea').input_value()
    def title():return p.locator('.note-heading h3').inner_text()
    def shot(id):
        if os.getenv('NOTE_SHOTS'):p.screenshot(path='/tmp/phone-notes-'+id+'.png')
    box=p.locator('#modal textarea')
    old='Get coffee with [[Kite]] near [[Campus]].'
    p.evaluate("s=>FarmLife.set('memo.jason',s)",old)
    notes()
    assert get()==old and title()=='My note'
    assert p.locator('[data-note-link]').inner_text()=='Link a note'
    shot('old')
    tap('[data-note-target=Kite]')
    assert title()=='Kite' and get()==''
    box.fill('Remember the sandwich.')
    tap('.note-incoming button')
    assert title()=='My note' and get()==old
    tap('[data-note-target=Campus]')
    assert title()=='Campus'
    box.press_sequentially('Visit [[')
    assert get()=='Visit [[]]'
    assert p.locator('[role=option]').count()==3
    box.press_sequentially('ki')
    shot('suggest')
    assert p.locator('[role=option]').first.inner_text()=='Kite'
    p.keyboard.press('Enter')
    assert get()=='Visit [[Kite]]'
    tap('[data-note-target=Kite]')
    assert get()=='Remember the sandwich.'
    assert p.locator('.note-incoming button').count()==2
    shot('incoming')
    tap('[data-note-prev]')
    assert title()=='Campus'
    box.focus()
    p.keyboard.press('End')
    p.keyboard.type(' [[Pond]]')
    assert get()=='Visit [[Kite]] [[Pond]]',get()
    tap('[data-note-target=Pond]')
    assert title()=='Pond'
    tap('[data-note-link]')
    assert p.locator('.note-help').is_visible()
    p.keyboard.press('ArrowDown')
    assert p.locator('[role=option][aria-selected=true]').inner_text()=='Kite'
    p.keyboard.press('Escape')
    assert p.locator('#modal').is_visible() and p.locator('#note-options').is_hidden()
    assert p.locator('.note-help').is_hidden()
    p.keyboard.type('Ca')
    tap('[role=option]')
    assert get()=='[[Campus]]'
    box.fill('[[Unknown|a name]] and [[KITE]] and [[<i>hello</i>]].')
    assert not p.locator('.note-ink i').count()
    assert p.locator('.note-ink .note-missing').count()==2
    tap('[data-note-target=KITE]')
    assert title()=='Kite'
    tap('[data-note-index]')
    p.locator('.note-book input').fill('Sandwich')
    assert p.locator('.note-search button').last.inner_text()=='Kite'
    tap('[data-note-new]')
    assert title()=='Sandwich'
    box.fill('Four lines\n' * 25 + '[[Campus]]')
    box.evaluate('(field)=>field.scrollTop=field.scrollHeight')
    p.clock.run_for(160)
    shot('wrapped')
    tap('[data-note-target=Campus]')
    assert title()=='Campus'
    p.reload(timeout=30000)
    p.clock.run_for(350)
    notes()
    assert title()=='Campus' and get()=='Visit [[Kite]] [[Pond]]'
    assert p.evaluate("FarmLife.get('memo.jason')")==old
    assert p.locator('#modal').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:run(b)
    print('PASS legacy note, inline links, touch and keyboard completion, backlinks, search and reload')
