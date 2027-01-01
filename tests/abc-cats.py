"""Play Cutie Sort through ABC House, including cold starts and interrupted animations."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

PAGE = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()


def play(browser):
    p = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(8000)
    p.set_default_navigation_timeout(60000)
    p.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
      localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));""")
    p.context.set_offline(True)

    def enter():
        p.goto(PAGE)
        if not p.locator('#abc-shortcut').is_visible():
            p.tap('[data-tablet=luna]')
            p.tap('[data-choice=luna-play]')
        p.tap('#abc-shortcut')
        p.tap('[data-abc-page="2"]')
        p.tap('[data-visit=cats]')

    def action(name):
        p.tap('#abc-cats [data-cat="' + name + '"]')

    def pick(index):
        p.tap('#abc-cats [data-perch="' + str(index) + '"]')

    def record():
        return p.evaluate("FarmLife.get('abcHouse',{}).kittens")

    def layout(w,h):
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_timeout(90)
        wrong = p.locator('#abc-cats button').evaluate_all("""nodes=>nodes.filter(n=>{
          const r=n.getBoundingClientRect();
          if(!r.width)return false;
          return r.left < -1 || r.top < -1 || r.right>innerWidth+1 || r.bottom>innerHeight+1 ||
            !n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        }).map(n=>n.outerHTML.slice(0,80))""")
        assert not wrong,(w,h,wrong)

    enter()
    assert p.locator('#abc-cats').get_attribute('aria-label')=='Cutie Sort'
    assert p.locator('#abc-cats').get_attribute('data-style')=='pixel'
    assert p.locator('.cs-shelves .cs-cat').count()==18
    assert p.locator('.cs-here').get_attribute('data-perch')=='1'
    # Only the exposed green pair should rise. The gold cat stays seated.
    pick(0)
    assert p.locator('.cs-raised').count()==2
    assert p.locator('.cs-raised[data-coat="2"]').count()==2
    pick(0)
    assert not p.locator('.cs-raised').count()
    pick(1)
    action('style')
    assert p.locator('.cs-raised').count()==3
    assert p.locator('[data-perch="1"]').get_attribute('aria-pressed')=='true'
    assert p.locator('#abc-cats').get_attribute('data-style')=='soft'
    # Hold the press so we catch a line that disappears on release.
    target=p.locator('[data-perch="4"]')
    target.hover()
    p.mouse.down()
    assert target.evaluate("b=>b.matches(':active') && getComputedStyle(b).boxShadow==='none'")
    p.mouse.up()
    assert record()['board']['turns']==[17]
    # A second play can overlap the red cats' flight without cutting it short.
    p.locator('[data-home="0"].cs-open').wait_for()
    pick(2)
    pick(0)
    assert p.locator('.cs-enroute').count()==3
    assert p.locator('[data-home="0"].cs-open').count()==1
    p.locator('[data-home="0"].cs-full').wait_for()
    assert not p.locator('.cs-enroute').count()
    action('undo')
    action('undo')
    assert record()['board']['turns']==[]
    action('hint')
    assert p.locator('.cs-here').get_attribute('data-perch')=='1'
    pick(1)
    pick(4)
    action('settings')
    action('switch')
    action('language')
    action('marks')
    action('sound')
    action('close')
    assert p.locator('[data-cat=style]').count()==0
    assert p.locator('.cs-shelves .cs-cat b').count()==12
    assert '第 1 关' in p.inner_text('.cs-level')
    keep=record()
    action('back')
    assert p.locator('#abc-yard').is_visible()
    p.tap('#abc-exit')
    enter()
    assert record()==keep
    assert p.locator('[data-cat=style]').count()==0
    assert p.locator('#abc-cats').get_attribute('data-style')=='soft'
    assert p.locator('.cs-full').count()==1
    action('settings')
    action('pixel')
    action('switch')
    action('language')
    action('marks')
    p.evaluate('ABCHouse.back()')
    assert p.locator('[data-cat=style]').is_visible()
    action('extra')
    assert p.locator('[data-perch]').count()==6
    action('restart')
    action('close')
    assert record()['board']['extra']
    # Restart must clear the selection before the spare perch disappears.
    pick(0)
    pick(5)
    pick(5)
    assert p.locator('[data-perch="5"] .cs-raised').count()==2
    action('restart')
    action('reset')
    assert p.locator('[data-perch]').count()==5
    for w,h in ((320,568),(320,480),(709,1536),(568,320),(1024,675),(390,844)):
        layout(w,h)
    # An interrupted flight must leave exactly the persisted board visible.
    pick(2)
    pick(0)
    p.emulate_media(reduced_motion='reduce')
    p.locator('.cs-enroute').first.wait_for(state='detached')
    assert p.locator('[data-perch="0"] .cs-cat:visible').count()==6
    action('undo')
    pick(1)
    pick(4)
    assert p.locator('.cs-full').count()==1
    assert not p.locator('.cs-open,.cs-raised,.cs-enroute').count()
    action('undo')
    p.emulate_media(reduced_motion='no-preference')
    # Real taps can outrun the animated jump. Only one reward should stick.
    for i,j in [(1,4),(2,0),(2,3),(0,2),(0,3)]:
        pick(i)
        pick(j)
    p.locator('[data-cat=next]').wait_for()
    assert p.text_content('.cs-title')=='Cutie Sort'
    assert p.locator('.cs-full').count()==3
    assert p.text_content('#abc-total')=='3'
    p.evaluate('ABCHouse.back()')
    p.tap('[data-visit=cats]')
    assert p.text_content('#abc-total')=='3'
    assert p.locator('[data-cat=next]').is_visible()
    action('next')
    assert record()['board']['level']==2
    assert p.locator('[data-perch]').count()==5
    action('back')
    p.tap('#abc-exit')
    p.evaluate("FarmKin.start('jason'); ABCHouse.open()")
    p.tap('[data-abc-page="2"]')
    p.tap('[data-visit=cats]')
    assert p.locator('.cs-level').inner_text().startswith('Level 1')
    assert p.text_content('#abc-total')=='0'
    # A late level at both orientations, with mystery cats and a spare perch.
    p.evaluate("""ABCCats.back();
      ABCCats.open(document.querySelector('#abc-house'),
        {tickets:0,kittens:{board:ABCCatEngine.save(ABCCatEngine.create(46))}},()=>{});""")
    action('extra')
    action('buy')
    assert p.locator('.cs-shelves [data-coat="10"]').count()
    for w,h in ((320,568),(568,320),(844,390),(1024,768),(390,844)):
        layout(w,h)
    action('settings')
    p.locator('.cs-paper summary').first.tap()
    action('room4')
    action('close')
    action('hint')
    assert p.locator('.cs-here').count()==1
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            play(browser)
            print('PASS Cutie Sort touch, guide, animation, saves, settings, seats, rotations and awards')
