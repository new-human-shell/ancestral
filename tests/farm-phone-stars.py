"""The phone stays flat. Holding, scrolling and opening are separate gestures."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import reveal

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 0)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    ev = p.evaluate

    def click(q):
        reveal(p,p.locator(q))
        p.locator(q).tap()
        p.clock.run_for(90)
        assert not errors, errors

    def shot(name):
        if os.getenv('SNAPS'):
            p.screenshot(path=Path(os.environ['SNAPS'])/('apps-'+name+'.png'))

    def ordered(*pins):
        assert not p.locator('.pocket-apps .way-choice, .pocket-apps [data-within]').count()
        items = ev("""()=>Array.from(document.querySelectorAll('.pocket-dock button'), b=>[
          b.dataset.app,b.textContent.toLowerCase().replace(' •',''),b.hasAttribute('data-starred')
        ])""")
        assert items and len(items)==len({i[0] for i in items})
        assert [i[0] for i in items if i[2]] == list(pins), items
        assert items == sorted(items, key=lambda item: (not item[2],item[1])), items
        assert ev("modal.scrollWidth<=modal.clientWidth+1")
        assert ev("""()=>[...document.querySelectorAll('.pocket-apps button')].every(
          b=>b.scrollWidth<=b.clientWidth+1 && b.scrollHeight<=b.clientHeight+1)"""), ev("""()=>[...document.querySelectorAll('.pocket-apps button')]
          .filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>[b.textContent,b.clientWidth,b.scrollWidth])""")
        assert not errors, errors

    def press(app, move=False):
        b = p.locator('button[data-app="'+app+'"]')
        b.scroll_into_view_if_needed()
        pt = b.bounding_box()
        x,y = pt['x']+pt['width']/2, pt['y']+pt['height']/2
        p.mouse.move(x,y)
        p.mouse.down()
        if move:
            p.mouse.move(x+16, y)
        p.clock.run_for(620)
        p.mouse.up()
        p.clock.run_for(60)
        assert ev("modal.dataset.kind==='life-phone'")
        assert not errors, errors

    click('#farm-telephone')
    ordered()
    assert not p.locator('[data-shortcut=keys]').count()
    shot('personal')
    # A real touch release after pinning must never launch the icon below.
    client = p.context.new_cdp_session(p)
    box = p.locator('button[data-app=camera]').bounding_box()
    client.send('Input.dispatchTouchEvent', dict(type='touchStart',touchPoints=[
        dict(x=box['x']+box['width']/2,y=box['y']+box['height']/2)]))
    p.clock.run_for(640)
    client.send('Input.dispatchTouchEvent', dict(type='touchEnd',touchPoints=[]))
    p.clock.run_for(160)
    ordered('camera')
    press('camera')
    ordered()
    press('calls', move=True)
    ordered()
    press('updates')
    ordered('updates')
    press('ideas')
    ordered('ideas','updates')
    shot('starred')
    click('#modal .close')
    p.reload(timeout=30000)
    p.clock.run_for(320)
    click('#farm-telephone')
    ordered('ideas','updates')
    p.locator('button[data-app=updates]').press('f')
    ordered('ideas')
    press('ideas')
    ordered()
    def pins(*names):
        assert ev("[...document.querySelectorAll('.pocket-pins>*')].map(el=>el.dataset.app||null)")==list(names)
        assert ev("new Set([...document.querySelectorAll('[data-shortcut]')].map(b=>b.dataset.app)).size===document.querySelectorAll('[data-shortcut]').length")
        assert ev("modal.dataset.kind==='life-phone' && !document.querySelector('.pin-ghost,.pin-target,.pin-lifted')")
        ordered()

    def touch(kind,x=0,y=0):
        client.send('Input.dispatchTouchEvent',dict(type='touch'+kind,
                    touchPoints=[] if kind in ('End','Cancel') else [dict(x=x,y=y)]))

    def drag(app,target,cancel=False):
        source=p.locator(f'button[data-app="{app}"]')
        source.scroll_into_view_if_needed()
        bb=source.bounding_box()
        sx,sy=bb['x']+bb['width']/2,bb['y']+bb['height']/2
        rect=p.locator('.pocket-pins' if target else '.pocket-dock').bounding_box()
        tx=rect['x']+rect['width']*((target-.5)/5 if target else .5)
        ty=rect['y']+rect['height']/2
        touch('Start',sx,sy)
        p.clock.run_for(600)
        for i in range(1,5):
            touch('Move',sx+(tx-sx)*i/4,sy+(ty-sy)*i/4)
        if target:
            assert p.locator('.pocket-pins .pin-target').count()==1
        if app=='camera':shot('drag')
        touch('Cancel' if cancel else 'End')
        p.clock.run_for(100)
        assert not errors,errors

    pins('calls','messages','spacetime','invite','globe')
    assert p.locator('[data-shortcut=globe]').inner_text()=='Earth'
    drag('camera',2,cancel=True)
    pins('calls','messages','spacetime','invite','globe')
    drag('camera',2)
    pins('calls','camera','spacetime','invite','globe')
    drag('globe',1)
    pins('globe','calls','camera','spacetime','invite')
    drag('calls',None)
    pins('globe',None,'camera','spacetime','invite')
    drag('messages',2)
    pins('globe','messages','camera','spacetime','invite')
    p.reload(timeout=30000)
    p.clock.run_for(320)
    click('#farm-telephone')
    pins('globe','messages','camera','spacetime','invite')
    p.locator('[data-app=camera]').press('Delete')
    pins('globe','messages',None,'spacetime','invite')
    p.locator('[data-app=calls]').press('Alt+3')
    pins('globe','messages','calls','spacetime','invite')
    click('[data-shortcut=invite]')
    p.fill('.invite-picker input','Luna')
    assert p.locator('[data-choice=invite-luna]').count()==1
    click('#modal .close')
    assert ev("modal.dataset.kind==='life-phone'")
    click('button[data-shortcut=system]')
    assert p.evaluate("modal.dataset.kind==='farm-kit' && document.querySelector('#kit-panel').dataset.page==='settings'")
    click('#modal .close')
    farm['walk'](p,'door','home','rabbit')
    click('#farm-clock')
    click('#life-drawer')
    ordered()
    press('lab')
    ordered('lab')
    shot('drawer')
    click('#modal .close')
    ev("FarmDevices.drawer('ramya')")
    ordered()
    press('thoughts')
    ordered('thoughts')
    shot('borrowed')
    assert not p.locator('.pocket-pins').count()
    assert not ev("document.querySelector('[data-shortcut],[data-app=camera],[data-app=keys]')")
    ev("closeModal();FarmDevices.drawer('mei')")
    ordered()
    ev("closeModal();FarmDevices.drawer('ramya')")
    ordered('thoughts')
    ev("closeModal();FarmDevices.drawer()")
    ordered('lab')
    ev("closeModal();FarmLife.open('phone')")
    for w,h in [(320,568),(740,360),(1024,600)]:
        p.set_viewport_size({'width':w,'height':h})
        p.clock.run_for(320)
        shot(str(w))
        pins('globe','messages','calls','spacetime','invite')
        assert ev("modal.scrollHeight<=modal.clientHeight+1")
    # The list scrolls naturally if moved before a long hold, while the pin row stays fixed.
    box=p.locator('.pocket-dock').bounding_box()
    x,y=box['x']+box['width']*.4,box['y']+box['height']*.8
    base=p.locator('.pocket-pins').bounding_box()
    touch('Start',x,y)
    for i in range(1,9):
        touch('Move',x,y-12*i)
    p.clock.run_for(660)
    touch('End')
    p.wait_for_timeout(160)
    assert ev("document.querySelector('.pocket-dock').scrollTop>20")
    assert base==p.locator('.pocket-pins').bounding_box()
    pins('globe','messages','calls','spacetime','invite')
    drag('videos',1)
    pins('videos','messages','calls','spacetime','invite')
    assert not errors, errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium')) as b:
            run(b)
    print('PASS app dock, touch swap, reorder, unpin, cancellation, native scrolling, keyboard, saved stars, borrowed phones')
