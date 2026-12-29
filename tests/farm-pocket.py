"""Mobile game contacts, local conversations and date-specific phone apps."""
import os,runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import reveal
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def contacts(browser):
    p,errors=farm['household'](browser,12,5)
    p.context.set_offline(True)
    p.set_default_timeout(3000)
    ev=p.evaluate
    farm['preview_date'](p,'2017-03-30')
    ev("()=>{window.picks=0;AncestralNative.pickContact=()=>picks++;}")
    def check():
        p.clock.run_for(120)
        assert not errors, errors
        assert ev("modal.scrollWidth<=modal.clientWidth+1 && modal.scrollHeight<=modal.clientHeight+1"),p.inner_text('#modal')
    def tap(key):
        p.tap('[data-choice='+key+']')
        check()
    for w,h in [(320,568),(740,340),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        ev("FarmCards.exchange(FarmIV.actor('avery'),'iv-houses',FarmDay.time())")
        check()
        if w==320:
            assert p.inner_text('[data-choice=exchange]')=='Add to Contacts'
            tap('leave')
            assert not ev('FarmCards.people().length')
            ev("FarmCards.exchange(FarmIV.actor('avery'),'iv-houses',FarmDay.time())")
            tap('exchange')
        assert ev('FarmCards.people().length')==1
        assert 'stay in the game' in p.inner_text('#modal')
        assert not p.locator('[data-choice=reach], [href^="sms:"], [href^="tel:"]').count()
        for key in ('message','call'):
            button=p.locator('[data-choice='+key+']')
            assert button.bounding_box()['height']>=44
            assert button.evaluate("""b=>{
                const range=document.createRange();
                range.selectNodeContents(b.lastChild);
                return range.getClientRects().length===1;
            }""")
        tap('message')
        assert p.locator('[data-send]').is_visible() and 'stay in the game' in p.inner_text('#modal')
        tap('call')
        assert 'awake' in p.inner_text('#modal')
        ev("closeModal();FarmCards.exchange(FarmIV.actor('avery'),'iv-houses',FarmDay.time())")
        tap('link')
        assert ev('picks')==0 and 'Game calls and messages stay in the game' in p.inner_text('#modal')
        ev('closeModal()')
    # The real address book opens only on an explicit request. Picking a
    # number is still a preview until the player presses Save.
    ev("FarmCards.exchange(FarmIV.actor('avery'),'iv-houses',FarmDay.time())")
    tap('link')
    tap('pick')
    assert ev('picks')==1
    ev("receiveContact(JSON.stringify({name:'Private Avery',phone:'202-555-0119'}))")
    assert p.input_value('[name=number]')=='+12025550119'
    tap('keep')
    assert 'Private Avery' not in p.inner_text('#modal') and '5550119' not in ev('JSON.stringify(FarmLife.copy())')
    tap('link')
    assert p.input_value('[name=fullname]')=='Private Avery'
    tap('unlink')
    assert ev("FarmCards.people().length===1 && !JSON.parse(localStorage.getItem(FarmLife.keyFor(FarmLife.profile)+'.private-cards')).length")
    p.close()

def run(browser):
    contacts(browser)
    page,errors=farm['household'](browser,12,5,day=28)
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
        assert page.locator('.pocket-apps [data-app="'+id+'"]:visible').count()==1
        tap('[data-app="'+id+'"]')
    def choose(id):tap('[data-choice="'+id+'"]')
    def words():return page.locator('#modal').inner_text()
    page.evaluate("FarmGame.visitPlace('boone')")
    app('messages')
    assert page.locator('.directory-tabs button').all_text_contents()==['Players','Characters']
    for w,h in [(320,568),(740,360),(390,844)]:
        page.set_viewport_size({'width':w,'height':h})
        assert page.locator('.pocket-return').is_visible()
        assert not page.locator('.directory-tools [data-choice=phone]').is_visible()
        for key in ('invite','message-history'):
            assert page.locator('.directory-tools [data-choice='+key+']').evaluate('''b=>{
                const r=b.getBoundingClientRect(),box=modal.getBoundingClientRect();
                return r.top>=box.top && r.bottom<=box.bottom && r.height>=44;
            }'''), (w,key)
    choose('to-mei')
    assert 'Story chat' in page.inner_text('#modal-title')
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
    for action,note in (('back','Meet at noon'),('close','Lunch at the window'),('back','')):
        page.locator('textarea').fill(note)
        assert page.inner_text('[data-note-status]')=='Saved'
        if action=='back':
            page.evaluate('handleBack()')
            tap('[data-app=dates]')
        else:
            tap('#modal .close')
            app('dates')
        assert page.locator('textarea').input_value()==note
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
