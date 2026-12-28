"""Two pilots, a chart workshop and a pupil who teaches the next pupil."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('farm', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    page, errors = farm.household(browser, 15, 30)
    page.set_viewport_size({'width': 340, 'height': 720})
    page.set_default_timeout(3000)
    page.context.set_offline(True)

    def check(key):
        page.clock.run_for(30)
        assert not errors, (key, errors)
        assert page.evaluate('modal.open && modal.scrollWidth <= modal.clientWidth+1'), key
        assert 'undefined' not in page.locator('#modal').inner_text(), key

    def press(*keys):
        page.evaluate("""keys=>{for(const k of keys){
          const b=modal.querySelector('[data-bk="'+k+'"]');
          if(!b||b.disabled)throw Error(k+' '+modal.innerText);
          b.click();
        }}""", list(keys))
        check(keys)

    def tile(i):
        rect = page.locator('.bk-scene').bounding_box()
        page.touchscreen.tap(rect['x']+rect['width']*(16+18*(i%9))/176,
                             rect['y']+rect['height']*(21+17*(i//9))/104)
        check(('tap', i))

    def field(name, text):
        page.locator('[data-bk-field="'+name+'"]').fill(text)

    def state():
        return page.evaluate("FarmLife.get('books').fold.paths.post")

    def summary():
        return page.evaluate("FarmBottlePost.summary()")

    def shot(label):
        if os.environ.get('BOTTLE_SHOTS'):
            page.screenshot(path=os.environ['BOTTLE_SHOTS']+'/bp-'+label+'.png')

    def reload():
        page.reload()
        page.clock.run_for(320)
        page.evaluate("FarmLife.open('bottle-post')")
        check('reload')

    # Each partner must still get both boats in on time. Reflections of a
    # course, including the waits, must meet at the same time as the original.
    courses = page.evaluate("""()=>{
      const P=FarmBottlePilots,I=FarmBottleIslands,paths=[];
      let peers=0;
      for(let i=0;i<45;i++){
        const q=i<13?I.chart(i):P.generate(159+i,i%4);
        if(!q||P.validate(q))throw Error('invalid '+i);
        const travel=P.course(q),hunt=P.course(q,'scout');
        const learned=P.course(q,'student',P.learn(q,hunt));
        if(learned!==travel)peers++;
        const a=P.planner(q),s=P.initial(q);
        if(travel.length/2!==a.fastest()||hunt.length/2!==a.fastest(s,true))
          throw Error('missed a shorter route '+i);
        for(const ink of [travel,hunt,learned]){
          const h=P.play(q,ink);
          if(!h.at(-1).won||h.length!==1+ink.length/2)throw Error('no delivery '+i);
          if(ink===hunt&&!h.at(-1).shell)throw Error('no shell '+i);
          for(const v of [false,true]){
            const m=P.turnOver(q,ink,v),g=P.play(m.chart,m.strip);
            if(!g.at(-1).won||g.some((step,t)=>step.exchanged!==h[t].exchanged||step.shell!==h[t].shell))
              throw Error('mirror '+i);
          }
        }
        if(i<13)paths.push(hunt);
      }
      if(!peers)throw Error('no learned strokes');
      return paths;
    }""")
    page.evaluate("FarmLife.open('fold')")
    press('promise', 'isle-math', *['go-'+k for k in 'nessne'],
          'land', 'flip-2', 'flip-3', 'lap', 'define', 'sea')
    field('vessel', 'Two Socks')
    press('sign', 'ports', 'post')
    shot('office')
    press('guide', 'return', 'start', 'pilots', 'choose-student')
    assert 'First let Moss' in page.locator('.bk-status').inner_text()
    press('return', 'sail')
    shot('steer')
    page.locator('[data-bk=go-e]').focus()
    page.keyboard.press('ArrowRight')
    check('keyboard')
    assert state()['sails']['island0']['strip'][0] == 'e'
    tile(20)
    assert state()['sails']['island0']['strip'][2] == 'e'
    press('swap', 'signal', 'tell-5', 'go-w')
    assert state()['sails']['island0']['strip'][-2:] == 'mw'
    press('save')
    reload()
    press('resume', 'swap', 'reset')
    # A manual detour misses the last bell. Recover to the latest possible departure.
    press(*['go-m']*6)
    assert page.locator('[data-bk=recover]').count()
    press('recover')
    assert len(state()['sails']['island0']['strip']) == 10
    press('reset', 'signal', 'tell-5', 'ride')
    assert state()['sails']['island0']['strip'][1] == 'm'
    press('undo', 'reset', 'pilots', 'choose-scout', 'return', 'advice', 'undo')

    # Steer both boats independently with the pennants on this crossing.
    for turn in range(0, len(courses[0]), 2):
        red, green = courses[0][turn:turn+2]
        press('signal', 'tell-'+str('neswdm'.index(green)), 'go-'+red)
    assert state()['sails']['island0']['strip'] == courses[0]
    press('trace')
    page.clock.run_for(2720)
    assert page.locator('[data-ink=time]').input_value() == '3'
    page.locator('[data-ink=play]').tap()
    page.locator('[data-ink=prev]').tap()
    page.clock.run_for(1600)
    assert page.locator('[data-ink=time]').input_value() == '2'
    shot('ink')
    press('back')
    assert state()['sails']['island0']['strip'] == courses[0] and summary()['cargo'] == 0
    for i in range(12):
        if i:
            press('next', 'sail')
            if i == 4:
                press('advice', 'save', 'map', 'island-0', 'sail', 'save')
                reload()
                assert len(state()['sails']) == 2
                press('map', 'island-4', 'sail')
            if i == 8:
                press('swap')
                shot('late')
            press('ride')
        press('dock')
        shot('land-'+str(i))
        note = state()['receipts'][str(i)]
        assert note['shell'] and note['visits'] == 1
        press('pick-'+str(i%2))
        assert summary()['islands'] == i+1
    press('night')
    text = '<Keep the lamp lit> & wait.'
    field('postLamp', text)
    press('write')
    reload()
    assert text in page.locator('#modal').inner_text()
    shot('keeper')
    press('ear', 'sail', 'ride', 'dock', 'pick-1', 'map')
    shot('all')
    press('island-0', 'sail', 'ride', 'dock', 'port', 'album', 'page-0')
    assert state()['receipts']['0']['choice'] == 0
    assert state()['receipts']['0']['visits'] == 2
    page.emulate_media(reduced_motion='reduce')
    press('trace')
    page.clock.run_for(1050)
    assert page.locator('[data-ink=time]').input_value() == '0'
    page.locator('[data-ink=next]').tap()
    assert page.locator('[data-ink=time]').input_value() == '1'
    press('back')
    page.emulate_media(reduced_motion='no-preference')
    press('album', 'page-12', 'port', 'cargo')
    for level in range(4):
        press('level-'+str(level), 'sail', 'ride', 'dock', 'next')
    assert summary()['cargo'] == 18 and state()['freight'] == 4
    press('port', 'workshop')
    shot('workshop')
    tile(5)
    assert state()['draft']['q']['rocks'] == [5]
    press('tool', 'tool-foam', 'tiles')
    shot('tiles')
    press('tile-15', 'tool', 'tool-green', 'tiles', 'tile-25')
    assert state()['draft']['q']['stops'][1] == [25]
    press('weather', 'wind-1', 'gust-3')
    shot('weather')
    press('shorter', *['less']*10, 'back', 'test')
    assert 'Give the crews' in page.locator('.bk-status').inner_text()
    press('weather', 'fit', 'back')
    title = 'The <last> little “ship”'
    field('postName', title)
    press('test', 'advice', 'edit', 'undo', 'weather', 'fit', 'back', 'test')
    assert state()['sails']['desk']['strip'] == ''
    press('ride', 'dock', 'keep')
    assert state()['books'][0]['name'] == title
    shot('teach')
    field('postLesson', 'Wait for me, I am learning.')
    press('teach', 'student')
    assert summary()['taught'] and summary()['latest'] == title
    shot('pupil')
    press('try', 'ride', 'dock', 'books', 'copy-0', 'cancel')
    press('books', 'blank', 'replace')
    assert state()['draft']['q']['rocks'] != state()['books'][0]['q']['rocks']
    press('books', 'sail-0', 'ride', 'dock', 'port', 'pilots')
    assert title in page.locator('#modal').inner_text()
    press('return', 'atlas', 'post', 'workshop', 'student')
    page.evaluate("FarmLife.set('age',28)")
    reload()
    assert 'Wait for me' in page.locator('#modal').inner_text()
    shot('return')
    press('turn', 'follow', 'example')
    assert state()['sails']['mirrorN']['example'] == state()['sails']['mirrorN']['strip']
    press('dock', 'wait', 'again', 'turn', 'follow', 'ride', 'dock', 'port')
    assert summary()['returned']
    assert page.evaluate("FarmLife.get('discoveries').includes('bottle-song')")
    reload()
    assert summary()['returned'] and summary()['latest'] == title
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        run(browser)
        browser.close()
    print('Bottle Post passed 13 islands, 3 pilots, 32 generated charts, the workshop and both generations.')
