"""Feed the browser Gamepad API real button edges while the farm is running."""
import os, runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    page,errors=farm['household'](browser,12,5)
    page.evaluate("""()=>{
      window.pad={connected:true,id:'USB Gamepad',mapping:'standard',
        axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false}))};
      Object.defineProperty(navigator,'getGamepads',{value:()=>[null,pad]});
      dispatchEvent(new Event('gamepadconnected'));
    }""")
    def press(i,ms=60):
        page.evaluate('i=>pad.buttons[i].pressed=true',i)
        page.clock.run_for(ms)
        page.evaluate('i=>pad.buttons[i].pressed=false',i)
        page.clock.run_for(40)
        assert not errors,errors
    def equip(k):assert page.evaluate('FarmYard.selected')==k
    def check_phone():
        # The catalog can grow independently of the controller layout.
        assert page.get_by_role('heading',name='My phone',exact=True).is_visible()
        apps=page.locator('.pocket-apps button:visible').evaluate_all('buttons=>buttons.map(b=>b.dataset.app)')
        assert {'calls','invite','contacts','messages'}<=set(apps) and len(set(apps))==len(apps)
    def shortcuts(x,b):
        for index,kind in [(x,'farm-directory'),(8,'farm-controls')]:
            press(index)
            assert page.evaluate('modal.open&&modal.dataset.kind')==kind
            press(b)
            assert not page.evaluate('modal.open')
    def talk():
        page.evaluate("""()=>{
          window.answer=0;
          // Each mapping needs a new page. Familiar lines skip typewriter
          // playback automatically for the rest of the session.
          const line=pad.id.startsWith('Pro Controller')
              ?'The garden gate is hanging from one hinge.'
              :'The path between the houses has almost grown over.';
          FarmPage.scene('Outside',line,[
            ['Take the path',()=>window.answer=1,'path'],
            ['Go around',()=>window.answer=2,'road']
          ]);
        }""")
        page.clock.run_for(70)
    def check_choices(confirm):
        talk()
        assert page.evaluate("CSS.highlights.has('farm-unread')")
        press(confirm)
        assert not page.evaluate("CSS.highlights.has('farm-unread')||window.answer")
        press(13,240)
        press(confirm)
        assert page.evaluate('window.answer')==2
        page.evaluate('closeModal()')
    assert page.evaluate('FarmABCTablets.install()')
    equip('phone')
    press(7,440)
    equip('axe')
    press(6)
    equip('phone')
    press(3)
    check_phone()
    page.evaluate("modal.querySelector('[data-app=familyBook]').click()")
    page.evaluate("main.querySelector('.family-profile[data-id=mei]').click()")
    press(1,300)
    assert page.evaluate("tab==='family'&&!detail")
    press(1,300)
    check_phone()
    page.evaluate("modal.querySelector('[data-app=abcHouse]').click()")
    assert page.locator('#abc-house').is_visible()
    press(1,300)
    check_phone()
    press(1)
    assert not page.evaluate('modal.open')
    shortcuts(2,1)
    check_choices(0)
    page.evaluate("pad.id='Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)'")
    press(2)
    check_phone()
    press(0)
    assert not page.evaluate('modal.open')
    shortcuts(3,0)
    check_choices(1)
    assert not errors,errors
    page.close()

if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:run(b)
    print('PASS Gamepad polling, triggers, held buttons, phone, skip, choose and Nintendo layout')
