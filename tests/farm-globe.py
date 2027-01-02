"""Offline navigation, globe rotation, handset layout and curbside rides."""
import os, runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
from space_access import linked

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def gestures(page,errors):
    linked(page)
    page.evaluate("FarmTowns.walk('austin')")
    client=page.context.new_cdp_session(page)
    def touch(kind,*points):
        client.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[
            dict(id=i,x=x,y=y) for i,(x,y) in enumerate(points)]))
        page.clock.run_for(100)
        assert not errors,errors
    for mode in ('#st','.geo'):
        if mode=='#st':
            assert page.evaluate('FarmSpaceTime.open()')
            assert page.inner_text('[data-st=globe]')=='Earth'
            page.tap('[data-st=globe]')
        else:
            page.evaluate('FarmGlobe.open()')
            assert page.inner_text('#modal-title')=='Earth'
        c=page.locator(mode+' canvas')
        pick=page.locator(mode+' select')
        for w,h in ((740,340),(320,568),(768,1024),(390,844)):
            page.set_viewport_size({'width':w,'height':h})
            c.scroll_into_view_if_needed()
            page.clock.run_for(140)
            assert c.evaluate("el=>Math.abs(el.clientWidth*el.height/el.width-el.clientHeight)<2")
        cx,cy,k=c.evaluate("""el=>{
            const r=el.getBoundingClientRect();
            return [r.left+el.clientLeft+el.clientWidth/2,r.top+el.clientTop+el.clientHeight/2,el.clientWidth/el.width]
        }""")
        def picture():
            return c.evaluate('el=>el.toDataURL()')
        def pinch(start,end):
            touch('Start',(cx-start,cy),(cx+start,cy))
            for dx in ((start+end)/2,end):touch('Move',(cx-dx,cy),(cx+dx,cy))
            touch('End')
        before=picture()
        assert pick.input_value()=='austin',pick.input_value()
        pinch(24,72)
        assert pick.input_value()=='austin' and before!=picture()
        # At 3×, Seattle is 61 logical pixels west and 71 north of Austin.
        # One click on its new location should center it without travel.
        page.touchscreen.tap(cx-61*k,cy-71*k)
        page.clock.run_for(100)
        assert pick.input_value()=='seattle' and page.evaluate("FarmTowns.key==='austin'")
        pinch(72,18)
        assert pick.input_value()=='seattle'
        pick.select_option('austin')
        page.clock.run_for(100)
        assert before==picture()
        touch('Start',(cx-25,cy),(cx+25,cy))
        touch('Cancel')
        touch('Start',(cx,cy));touch('Move',(cx-50,cy+5));touch('End')
        assert pick.input_value()=='austin' and before!=picture()
        page.evaluate('closeModal()')
    client.detach()

def run(browser):
    page,errors=farm['household'](browser,10,0)
    page.context.set_offline(True)
    page.set_default_timeout(2800)
    ev=page.evaluate
    def step(t=120):
        page.clock.run_for(t)
        assert not errors,errors
    def click(selector):
        ev('s=>document.querySelector(s).click()',selector)
        step()
    for width,height in [(320,568),(740,340),(390,844)]:
        page.set_viewport_size({'width':width,'height':height})
        ev("FarmLife.open('phone')")
        step()
        assert page.locator('.pocket-apps button').count()>=24
        assert page.locator('.pocket-apps [data-shortcut=globe]').inner_text()=='Earth'
        for scene in ['phone','roads','switch','cars']:
            if scene=='roads':click('[data-app=roads]')
            elif scene=='switch':click('[data-geo=switch]')
            elif scene=='cars':click('[data-choice=cars]')
            assert ev("modal.scrollWidth<=modal.clientWidth+1 && modal.scrollHeight<=modal.clientHeight+1"), (width,scene)
    ev("FarmGlobe.open()")
    step()
    img="document.querySelector('.geo canvas').toDataURL()"
    old=ev(img)
    page.locator('.geo canvas').press('ArrowRight')
    assert ev(img)!=old
    click('[data-geo=switch]')
    # Select Edmonton at its real lat/lon on the regional sheet.
    rect=page.locator('.geo canvas').bounding_box()
    page.touchscreen.tap(rect['x']+rect['width']*(132-113.49)/69,rect['y']+rect['height']*(56-53.55)/35)
    step()
    assert page.locator('.geo select').input_value()=='edmonton'
    click('[data-choice=guide]')
    assert ev("!modal.open && FarmTowns.guiding==='edmonton' && FarmTowns.key==='austin'")
    ev("FarmGlobe.usa()")
    click('[data-geo=local]')
    assert page.locator('.ow-tools input[type=search]').count()==1
    click('[data-map=usa]')
    click('[data-choice=cars]')
    click('[data-choice=ride]')
    ev('closeModal()')
    step(1900)
    assert ev("FarmGame.inspect().area!=='airport'")
    for ride in range(4):
        ev('FarmTowns.walk("austin")')
        step(260)
        ev("FarmGlobe.cars()")
        for _ in range(ride):click('[data-geo=next]')
        click('[data-choice=ride]')
        step(530)
        assert ev('modal.open')
        step(1300)
        if ride<2:
            assert ev("FarmTowns.guiding==='edmonton'&&modal.open")
            click('[data-choice=keep-route]' if ride==0 else '[data-choice=stop-route]')
            assert ev('FarmTowns.guiding')==('edmonton' if ride==0 else '')
        assert ev("!modal.open && FarmGame.inspect().area==='airport' && FarmTowns.key==='austin'")
    ev("FarmTowns.walk('boone')")
    step(300)
    page.emulate_media(reduced_motion='reduce')
    ev('FarmGlobe.cars()')
    click('[data-choice=ride]')
    assert ev("!modal.open && FarmGame.inspect().area==='airport' && FarmTowns.key==='charlotte'")
    gestures(page,errors)
    page.close()
if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser)
    print('PASS Earth and Space Time pinching, rotation, touch targets, directions, rides and reduced motion')
