"""A real greeting, the phone, nested replies and the controller under a paused clock."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=farm['household'](browser,12,5)
    p.set_default_timeout(4000)
    def tick(ms=60):
        p.clock.run_for(ms)
        assert not errors,errors
    def unread():
        return p.evaluate("""() => Array.from(CSS.highlights.get('farm-unread')||[],
            range=>range.toString()).join('')""")
    def selected():
        return p.locator('[data-speech-selected]').get_attribute('data-choice')
    def press(key):
        p.keyboard.press(key)
        tick()
    def tap(selector):
        p.locator(selector).tap()
        tick()
    def open_talk():
        p.evaluate("FarmCepTalk.meet('debbie',2016,true)")
        tick()
    def speed(value):
        p.evaluate("FarmKit.open()")
        tick()
        tap('[data-option="text"][data-value="'+value+'"]')
        assert p.evaluate("FarmKit.option('text')")==value
        tap('.dialog-head .close')
    def shot(key):
        if os.getenv('SPEECH_SHOTS'):
            p.screenshot(path='/tmp/speech-'+key+'.png')

    open_talk()
    page=p.locator('.life-speaker p')
    whole=page.inner_text()
    box=page.bounding_box()
    unread_first=unread()
    assert unread_first and whole.endswith(unread_first)
    assert selected()=='cep-first'
    tick(440)
    assert 0<len(unread())<len(unread_first)
    quick=len(unread())
    shot('reading')
    press('ArrowDown')
    assert selected()=='cep-second'
    press('a')
    assert not unread() and selected()=='cep-second'
    assert whole==page.inner_text() and box==page.bounding_box()
    shot('reply')
    press('Enter')
    assert unread() and selected()=='again'
    # Replacing a live dialog can leave keyboard focus on the body.
    press('Enter')
    assert not unread()
    press('ArrowUp')
    assert selected()=='leave'
    press('a')
    assert not p.evaluate('modal.open')

    # Plain travel dialogue uses the same reading controls. Skipping
    # never chooses a reply. A repeat visit starts with all the ink visible.
    def visit():
        p.evaluate("""() => FarmElsewhere.ui.page('Two platforms',
            'Do you remember the long way round? The last train leaves soon.',
            [['Wait here',()=>window.departures++],['Go home',()=>window.departures++]])""")
        tick()
    p.evaluate('window.departures=0')
    visit()
    assert unread()
    tap('.speech-skip')
    assert not unread() and p.evaluate('window.departures===0')
    visit()
    assert not unread() and not p.locator('.speech-skip').count()
    press('ArrowDown')
    press('a')
    assert p.evaluate('window.departures===1')
    p.evaluate("""()=>{
      FarmPage.scene('Parcel','There is one parcel left.',[
        FarmPage.group('Deliver the parcel',[
          ['Kitchen',()=>{},'kitchen'],['Hallway',()=>{},'hallway']]),
        ['Step away',closeModal,'leave']
      ]);
    }""")
    tick()
    tap('.way-choice')
    p.evaluate("""() => {
      modal.querySelector('[data-choice=kitchen]').hidden=true;
      modal.querySelector('[data-choice=hallway]').disabled=true;
    }""")
    tick()
    assert not p.locator('.way-back').is_visible()
    assert selected()=='leave' and p.locator('.way-choice').is_disabled()
    p.evaluate("modal.querySelector('[data-choice=kitchen]').hidden=false")
    tick()
    tap('.way-choice')
    assert selected()=='kitchen'
    tap('.dialog-head .close')

    p.evaluate("FarmCards.book()")
    tick()
    assert p.locator('.directory-contacts').count()==1 and not unread()
    tap('[data-shelf=joined]')
    tap('[data-choice=links]')
    assert selected()=='saved-contacts' and unread()
    tap('.farm-dialogue > p')
    assert not unread() and selected()=='saved-contacts'
    tap('[data-choice=contacts]')
    assert p.locator('.speech-flash').count()==1
    tick(3200)
    assert not p.locator('.speech-flash').count()
    assert not unread()
    shot('contacts')
    p.evaluate('Homestead.talk(state.members[0])')
    tick()
    assert unread() and p.locator('[data-speech-selected]').get_attribute('data-act')=='farm-chat'
    p.evaluate("document.querySelector('#farm-speech').textContent='Another greeting, right on the heels of the first.'")
    tick()
    assert unread().endswith('the first.')
    assert p.evaluate("FarmSpeech.press('a')")
    assert not unread()
    assert p.evaluate("FarmSpeech.press('down')")
    assert p.locator('#farm-teach[data-speech-selected]').count()==1
    shot('household')
    tap('.dialog-head .close')

    p.set_viewport_size({'width':320,'height':568})
    speed('slow')
    open_talk()
    tick(440)
    assert len(unread())>quick
    assert p.evaluate("modal.clientWidth===modal.scrollWidth")
    shot('narrow')
    speed('instant')
    open_talk()
    assert not unread()
    p.evaluate("""()=>{
        window.answer=0;
        FarmPage.scene('Walk home','Choose a path.',[
          FarmPage.group('Along the creek',[
            ['Over the bridge',()=>window.answer=1,'bridge'],
            ['Under the trees',()=>window.answer=2,'trees']
          ]),
          ['Step away',closeModal,'leave']
        ]);
    }""")
    tick()
    press('a')
    assert selected()=='bridge'
    press('ArrowDown')
    assert selected()=='trees'
    press('Escape')
    assert p.locator('.way-choice[data-speech-selected]').count()==1
    tap('.way-choice')
    tap('.way-back')
    assert p.locator('.way-choice[data-speech-selected]').count()==1
    assert p.evaluate("FarmSpeech.press('a')")
    assert p.evaluate("FarmSpeech.press('down')")
    assert p.evaluate("FarmSpeech.press('a')")
    assert p.evaluate('window.answer===2')
    press('Escape')
    assert p.locator('.way-choice').is_visible()
    press('Escape')
    assert p.locator('[data-choice=cep-first]').is_visible()
    press('Escape')
    assert not p.evaluate('modal.open')

    speed('quick')
    p.emulate_media(reduced_motion='reduce')
    open_talk()
    assert not unread()
    assert p.evaluate("""getComputedStyle(document.querySelector('[data-speech-selected]'),'::before').animationName==='none'""")
    tap('[data-choice=cep-second]')
    assert not unread() and not p.locator('.speech-flash').count()
    p.emulate_media(reduced_motion='no-preference')
    p.evaluate("""()=>FarmPage.show('Write a note','<textarea></textarea>',[
        ['Post',()=>window.answer=3,'send']])""")
    tick()
    assert not p.evaluate("FarmSpeech.press('a')")
    p.locator('textarea').focus()
    press('a')
    press('Enter')
    press('ArrowUp')
    assert p.locator('textarea').input_value()=='a\n'
    assert p.evaluate('window.answer===2')
    assert not p.locator('[data-speech-selected]').count()
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS speech timing, fast-forward, touch, controller, folders, editable fields and reduced motion')
