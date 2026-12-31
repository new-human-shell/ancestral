"""Civil dates, local postmarks and card exchange in the story household."""
from pathlib import Path
import os, runpy
from playwright.sync_api import sync_playwright
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    page,errors=farm['household'](browser,12,5)
    page.context.set_offline(True)
    page.set_default_timeout(4000)
    def visit(day):
        page.evaluate("""day=>{
          if(modal.open)closeModal();
          FarmDay.previewMoment(Date.parse(day+'T12:05Z')/60000);
        }""",day)
        page.clock.run_for(100)
        assert not errors,errors
    def tap(selector):
        page.locator(selector).first.tap()
        page.clock.run_for(180)
        assert not errors,errors
    def words():return page.locator('#modal').inner_text()
    def show(script):
        page.evaluate("if(modal.open)closeModal();"+script)
        page.clock.run_for(150)
        assert not errors,errors
    def friends():
        show("FarmLife.open('laptop')")
        tap('[data-laptop-tab=friends]')
    def shot(name):
        if os.getenv('POST_SHOTS'):page.screenshot(path='/tmp/post-'+name+'.png')
    visit('2017-03-30')
    show('FarmPocket.dates()')
    assert 'Avery' in words() and 'dawn' in words()
    shot('calendar')
    friends()
    assert '2017-03-30' in words() and '2017-04-24' not in words()
    assert not page.locator('[data-kite-card], [data-friend]').count()
    shot('laptop')
    show("FarmCards.exchange(FarmIV.actor('avery'),'iv-houses',FarmDay.time())")
    tap('[data-choice=exchange]')
    tap('[data-choice=call]')
    assert 'awake' in words()
    visit('2017-03-29')
    # A story acquaintance without a device match stays on the NPC shelf.
    show("FarmCards.book('game')")
    tap('[data-choice=card-avery]')
    assert 'this point in the story' in words()
    assert not page.locator('[data-choice=call], [data-choice=message]').count()
    visit('2017-10-14')
    show("FarmCards.book('game')")
    tap('[data-choice=card-avery]')
    tap('[data-choice=call]')
    assert 'No answer' in words()
    visit('2018-04-19')
    show("FarmCep.use({id:'notice'},FarmDay.time())")
    assert 'Leda' in words() and 'John' not in words()
    visit('2018-06-04')
    show("FarmCep.use({id:'notice'},FarmDay.time())")
    assert 'John' in words() and 'five speakers' in words().lower()
    visit('2022-03-16')
    friends()
    assert 'Kite' in words() and 'Yuzheng' not in words()
    visit('2026-12-28')
    friends()
    tap('[data-friend=kite]')
    assert 'Yuzheng' in words() and 'Yuzheng Sun' not in words()
    shot('kite')
    tap('[data-kite-card]')
    assert 'Yuzheng' in words() and 'Yuzheng Sun' not in words()
    tap('[data-choice=exchange]')
    assert 'Yuzheng Sun' not in words() and 'University of Canterbury' in words() and 'Christchurch' in words() and page.locator('img.calling-face').count()==1
    shot('card')
    friends()
    tap('[data-friend=kite]')
    tap('[data-kite-card]')
    assert 'Yuzheng Sun' not in words() and 'University of Canterbury' in words() and 'Christchurch' in words()
    assert page.evaluate("FarmCards.people().filter(c=>c.key==='kite').length")==1
    # A saved card and a thread written before the correction still open together.
    show('''FarmLife.set('exchanges',[{key:'kite',name:'Yucheng',year:2026}]);
        FarmLife.set('directMessages',[{id:'yucheng',when:'2026-01-01 0900',label:'Jan 1',body:'At the bridge'}]);
        FarmPocket.contactActions(FarmCards.people().find(c=>c.key==='kite'))[0][1]()''')
    assert 'Yuzheng' in words() and 'At the bridge' in words()
    page.get_by_label('Write a message').fill('See you there')
    tap('[data-send]')
    assert 'At the bridge' in words() and page.evaluate("FarmLife.get('directMessages').at(-1).id")=='kite'
    assert not errors,errors
    page.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:run(b)
    print('PASS postmark dates, archive, call windows, lab circulars, Kite’s first name and exchanged card')
