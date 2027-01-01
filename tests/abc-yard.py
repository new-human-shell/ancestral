"""Finger play and character boundaries in the illustrated ABC House."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

URL = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()


def run(browser):
    p = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    p.set_default_timeout(7000)
    errors = []
    p.on('pageerror', lambda err: errors.append(str(err)))
    p.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
        window.lines=[];window.clips=[];
        Object.defineProperty(window,'speechSynthesis',{value:{
          getVoices:()=>[{lang:'en-US',localService:true}],speak:u=>lines.push(u.text),cancel:()=>{}
        }});
        window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
        const play=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(...args){
          if(this.buffer && this.buffer.getChannelData(0).some(v=>Math.abs(v)>.03))clips.push(this.buffer.duration);
          return play.apply(this,args);
        };""")
    p.context.set_offline(True)
    p.goto(URL, timeout=90000)
    p.tap('[data-tablet=luna]')
    p.tap('[data-choice=luna-play]')
    p.tap('#abc-shortcut')
    yard = p.locator('#abc-yard')
    expect(yard).to_be_visible()
    first = yard.locator('[data-abc-page="1"]')
    second = yard.locator('[data-abc-page="2"]')
    expect(first).to_have_attribute('aria-pressed', 'true')
    games = yard.locator('#abc-choices button:visible')
    expect(games).to_have_count(13)
    assert games.locator('b').all_text_contents()[:4] == ['ABC','House','Numbers','Family']
    expect(yard.locator('[data-visit=cats]')).to_be_hidden()
    expect(yard.locator('[data-visit=sudoku]')).to_be_hidden()

    def saved():
        return p.evaluate('FarmLife.get("abcHouse",{})')

    def back():
        p.tap('#abc-exit')
        expect(yard).to_be_visible()

    def room(name):
        p.tap(f'[data-visit={name}]')

    def visible_controls(selector):
        bad = p.locator(selector).evaluate_all("""buttons=>buttons.filter(b=>{
          const r=b.getBoundingClientRect();
          return r.width && (r.left < -1 || r.top < -1 || r.bottom>innerHeight+1 || r.right>innerWidth+1 ||
            r.width<39 || r.height<39 ||
            !b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)));
        }).map(b=>b.outerHTML.slice(0,90))""")
        assert not bad, (p.viewport_size, bad)

    for _ in range(40):
        if p.evaluate('clips.some(d=>d>3)'):
            break
        p.wait_for_timeout(50)
    assert p.evaluate('clips.some(d=>d>3)'), errors
    for w, h in ((320,480),(568,320),(360,740),(1024,768),(820,1180),(1280,800)):
        p.set_viewport_size({'width':w,'height':h})
        # Both columns are touch targets, even after scrolling to the last row.
        board = yard.locator('#abc-choices')
        board.evaluate('b=>b.scrollTop=0')
        visible_controls('.ah-pages button, #abc-exit, #abc-choices button:nth-child(-n+4)')
        boxes = [games.nth(i).bounding_box() for i in range(4)]
        for i in (0, 2):
            assert boxes[i]['y'] == boxes[i+1]['y']
            assert boxes[i]['x'] < boxes[i+1]['x']
        assert boxes[0]['x'] == boxes[2]['x'] and boxes[0]['y'] < boxes[2]['y']
        assert board.evaluate('b=>b.scrollHeight>b.clientHeight && b.scrollWidth===b.clientWidth')
        games.last.scroll_into_view_if_needed()
        visible_controls('#abc-together')
        second.tap()
        expect(second).to_have_attribute('aria-pressed', 'true')
        expect(yard.locator('[data-visit]:visible')).to_have_count(3)
        expect(yard.locator('[data-visit=fling]')).to_have_accessible_name('Family Fling')
        expect(yard.locator('[data-visit=cats]')).to_have_accessible_name('Cutie Sort')
        expect(yard.locator('[data-visit=sudoku]')).to_have_accessible_name('Cat Sudoku')
        visible_controls('#abc-yard button, #abc-exit')
        first.tap()
    room('house')
    expect(p.locator('.ah-bubble')).to_contain_text('pink')
    for _ in range(60):
        if p.evaluate("!!ABCSounds['pig-3']"):
            break
        p.wait_for_timeout(50)
    assert p.evaluate("Object.keys(ABCSounds['pig-3']).length")==34
    back()
    room('trace')
    expect(p.locator('[data-room=cats]')).to_have_accessible_name('Cutie Sort')
    expect(p.locator('[data-room=cats] b')).to_have_text('Cutie Sort')
    p.set_viewport_size({'width':480,'height':320})
    p.tap('#abc-cards')
    assert not saved()['traditional'], 'The opening touch activated another button in the picker'
    p.tap('#abc-exit')
    back()
    room('dress')
    p.tap('.dress-items [aria-label=Astronaut]')
    p.tap('.dress-tabs [aria-label=Extras]')
    p.tap('.dress-items [aria-label=Crown]')
    p.tap('.dress-actions [aria-label=Done]')
    expect(yard).to_be_visible()
    assert saved()['look']['clothes'] == 3 and saved()['look']['extra'] == 5
    room('music')
    for i in [0,2,3]:
        p.tap(f'[data-bird="{i}"]')
    p.tap('[data-music=rest]')
    assert saved()['music']['song']==[0,2,3,None]
    p.tap('[data-music=play]')
    back()
    room('picnic')
    p.locator('.pp-fruit').first.tap()
    back()
    room('picnic')
    expect(p.locator('.pp-fruit')).to_have_count(1)
    p.tap('.pp-fruit')
    p.tap('.pp-next')
    p.tap('.pp-hider:has(.pp-tail)')
    p.tap('.pp-next')
    p.tap('.pp-choice[data-pick="0"]')
    p.tap('.pp-next')
    for guest in p.locator('.pp-guest').all():
        guest.tap()
    p.tap('.pp-next')
    expect(p.locator('.pp-pal')).to_have_count(6)
    assert saved()['tickets']==3
    back()
    room('garden')
    for i in range(6):
        p.set_viewport_size({'width': [320,568,1024][i%3], 'height': [568,320,768][i%3]})
        visible_controls('.ah-garden button')
        if i in [0,3]:
            heights = saved()['garden']['height']
            target = heights.index(min(heights))
            for _ in range(abs(heights[0]-heights[1])):
                p.tap(f'[data-plant="{target}"]')
        else:
            old = saved()['garden']['height']
            p.tap('[data-action=rain]')
            new = saved()['garden']['height']
            values = new if i==1 else [b-a for a,b in zip(old,new)]
            target = values.index(max(values))
            if i==4:
                assert new[target]<new[1-target]
            p.tap(f'[data-plant="{1-target}"]')
            assert saved()['tickets']==3+3*i
            p.tap(f'[data-plant="{target}"]')
        p.tap('[data-plant="1"]')
        assert saved()['tickets']==6+3*i
        p.tap('[data-action=next]')
    p.tap('[data-grow=free]')
    p.tap('[data-plant="1"]')
    p.tap('#abc-exit')
    expect(p.locator('[data-grow=puzzle]')).to_have_attribute('aria-pressed', 'true')
    back()
    p.tap('#abc-exit')
    expect(p.locator('#abc-house')).not_to_be_visible()
    p.reload(timeout=90000)
    if not p.locator('#abc-shortcut').is_visible():
        p.tap('[data-tablet=luna]')
        p.tap('[data-choice=luna-play]')
    p.tap('#abc-shortcut')
    assert saved()['garden']['plot']==[1,2]
    assert saved()['music']['song']==[0,2,3,None]
    room('dress')
    expect(p.locator('[aria-label=Astronaut]')).to_have_attribute('aria-pressed','true')
    back()
    p.tap('#abc-exit')
    p.evaluate("FarmKin.start('jason'); ABCHouse.open()")
    room('dress')
    expect(p.locator('.dress-items [aria-label=Strawberries]')).to_have_attribute('aria-pressed','true')
    assert not saved().get('music') and not saved().get('picnic') and not saved().get('garden')
    assert not errors, errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS ABC House yard, dress up, picnic, bird songs, heights, changes and per-player saves')
