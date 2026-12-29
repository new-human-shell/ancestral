"""Walk the fallback map and leave it without an unlocked time machine."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 14, 27)
    page.context.set_offline(True)
    page.set_default_timeout(4500)
    ev = page.evaluate

    def tap(x, y):
        rect = page.locator('#farm-canvas').bounding_box()
        cam = ev('FarmGame.inspect().camera')
        page.touchscreen.tap(rect['x'] + (x - cam['x']) * rect['width'] / cam['w'],
                             rect['y'] + (y - cam['y']) * rect['height'] / cam['h'])
        page.clock.run_for(2000)

    def present():
        s = farm['data'](page)
        assert s['houseId'] == 'home' and s['yearAge'] == 3, s['area']
        assert not s['time']['preview']
        assert not ev('modal.open')
        assert not errors, errors

    ev("""FarmLife.set('age', 28);
        FarmDay.previewMoment(Date.UTC(2036, 10, 7, 20, 30) / 60000);
        FarmEndOfTime.enter()""")
    page.clock.run_for(350)
    s = farm['data'](page)
    assert s['place'] == 'End of Time' and s['area'] == 'end-of-time'
    assert s['yearAge'] == 28 and s['time']['preview']
    assert {a['label'] for a in s['actors']} == {'Author', 'Reader'}
    assert s['exit']['label'] == 'Return to the present'
    assert not ev('modal.open')

    # Compare only the drifting Mathematics sprite, independent of clock and player.
    assert ev("""() => {
        const m=FarmEndOfTime.make(),c=document.createElement('canvas');
        c.width=m.w; c.height=m.h;
        const d=c.getContext('2d'),p=FarmArt.brush(d);
        function frame(t) {
            m.paint(d,p,t);
            return d.getImageData(110,74,60,30).data;
        }
        const a=frame(0),b=frame(2);
        return a.some((v,i)=>v!==b[i]);
    }""")

    for name in ('Author', 'Reader', 'Mathematics'):
        if name == 'Mathematics':
            tap(140, 88)
        else:
            farm['walk'](page, 'person', 'past:time-' + name.lower(), 'modal', 5000)
        words = page.locator('#modal').inner_text()
        assert name in words and 'Return to the present' in words, words
        if name == 'Author':
            assert 'update removed' in words
        page.locator('#modal [data-choice=stay]').tap()
        page.clock.run_for(100)

    tap(140, 211)
    present()
    ev("FarmGame.refresh({profile:state.members.find(m=>m.name==='Mark')})")
    assert not ev("FarmSpaceTime.allowed()")
    ev("FarmEndOfTime.enter()")
    farm['back'](page)
    present()
    ev("FarmEndOfTime.enter()")
    farm['walk'](page, 'portal', 'exit', 'rabbit', 5000)
    present()
    page.context.close()


if __name__ == '__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS End of Time, three conversations, Mathematics fog, free steps and Back')
