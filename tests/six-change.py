"""Walk up to Change in the main game, including both Wilmington waterfronts."""
from pathlib import Path
import os
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 14, 15)
    page.context.set_offline(True)
    # Observe the street that the movement engine actually stepped. Draw a
    # separate copy to read the feet of the two sprites at their current phase.
    page.evaluate("""() => {
      const step=FarmSixChange.step;
      FarmSixChange.step=args=>{ step(args); window.street=args; };
      window.streetWalkers=()=>{
        const {map,clock}=street,drawn=[],sprites=[];
        const d=document.createElement('canvas').getContext('2d');
        const translate=d.translate.bind(d);
        d.translate=(x,y)=>{drawn.push([x,y]);translate(x,y);};
        FarmSixChange.paint(d,map,clock,sprites);
        for(const sprite of sprites)sprite.draw();
        return drawn;
      };
      window.streetColors=()=>{
        const {camera,player}=FarmGame.inspect();
        const d=document.querySelector('#farm-canvas').getContext('2d');
        const pixels=d.getImageData(Math.round(player.x-camera.x)-2,
          Math.round(player.y-camera.y)-15,5,12);
        return Array.from(pixels.data);
      };
      window.checkStreet=area=>{
        if(street.area!==area)throw Error('Entered '+street.area+' instead of '+area);
        const {player,groundClear,map}=street;
        const people=streetWalkers();
        if(people.length!==2)throw Error('Missing street walker in '+map.name);
        // Walkability uses the same 4 × 2 foot radius as the farm controller.
        // Flood from the real arrival point until both patrols are in reach.
        const queue=[[Math.round(player.x),Math.round(player.y)]],seen=new Set();
        const reachable=people.map(()=>false);
        for(let i=0;i<queue.length&&!reachable.every(Boolean);i++){
          const [x,y]=queue[i];
          for(const [j,[u,v]] of people.entries()){
            if(Math.hypot(x-u,y-v)<10)reachable[j]=true;
          }
          for(const [a,b] of [[x-4,y],[x+4,y],[x,y-4],[x,y+4]]){
            const key=b*map.w+a;
            if(!seen.has(key)&&groundClear(a,b,4,2)){
              queue.push([a,b]);seen.add(key);
            }
          }
        }
        if(!reachable.every(Boolean))throw Error('Unreachable walker in '+map.name+' '+JSON.stringify(people));
        return people;
      };
    }""")

    def enter(place):
        page.evaluate("""k=>FarmTowns.all.some(c=>c.id===k)?
          FarmTowns.walk(k):FarmGame.visitPlace(k)""", place)
        page.clock.run_for(96)
        assert not errors, (place, errors)

    def hold(direction, ms):
        button = page.locator('.farm-dpad [data-dir="'+direction+'"]')
        box = button.bounding_box()
        page.mouse.move(box['x']+box['width']/2, box['y']+box['height']/2)
        page.mouse.down()
        page.clock.run_for(ms)
        page.mouse.up()
        assert not errors, errors

    def press(selector):
        button = page.locator(selector)
        assert button.is_visible() and button.is_enabled(), (selector, page.locator('#modal').inner_text())
        box = button.bounding_box()
        page.touchscreen.tap(box['x']+box['width']/2, box['y']+box['height']/2)
        page.clock.run_for(140)
        assert not errors, errors

    def check_return():
        assert not page.evaluate('modal.open'), page.locator('#modal').inner_text()
        assert page.evaluate("FarmGame.inspect().area==='crossroads'&&!document.querySelector('.cartridge')")
        assert page.evaluate("FarmLife.get('sixFeetApart')") == story
        assert page.evaluate('FarmLife.profile.appearance') == original
        assert not errors, errors

    cities = page.evaluate("FarmTowns.all.map(c=>c.id)")
    assert len(cities) >= 20
    for city in cities:
        enter(city)
        assert page.evaluate('FarmTowns.here().id') == city
        page.evaluate("checkStreet('crossroads')")
    for place in ['food-riverwalk', 'food-downtown']:
        enter(place)
        page.evaluate('k=>checkStreet(k)', place)
    # An automatic walk to the college goes past the encounters without
    # opening their editor. Intentional D-pad approaches still trigger it.
    farm['walk'](page, 'portal', 'cfcc', 'cfcc')
    page.clock.run_for(100)
    page.evaluate("checkStreet('cfcc')")

    enter('wilmington')
    original = page.evaluate('FarmLife.profile.appearance')
    page.evaluate("""FarmLife.set('sixFeetApart',{phase:'adventure',map:3,done:[10,11,12,13,19,20],
      wins:[0,1,2],items:['watch'],wear:{jason:'watch'},falls:1})""")
    story = page.evaluate("FarmLife.get('sixFeetApart')")
    hold('left', 1800)
    assert 'nickel' in page.locator('.street-editor').inner_text()
    # Close without accepting the proposed edit, then leave proximity and
    # walk back. A second encounter must require active movement.
    press('[data-change=shirtColor]')
    press('[data-change=leave]')
    check_return()
    assert not page.evaluate("FarmLife.get('streetLook')")
    hold('right', 780)
    check_return()
    hold('left', 1400)
    preview = page.locator('.street-look canvas')
    before = preview.evaluate('c=>c.toDataURL()')
    previous_clothes = page.evaluate('streetColors()')
    press('[data-change=shirtColor]')
    press('[data-change=pantsColor]')
    assert preview.evaluate('c=>c.toDataURL()') != before
    press('[data-change=wear]')
    check_return()
    colors = page.evaluate("FarmLife.get('streetLook')")
    assert set(colors) == {'shirtColor', 'pantsColor'}
    assert previous_clothes != page.evaluate('streetColors()')
    dressed = page.evaluate("FarmSixChange.dress(FarmLife.profile).appearance")
    assert all(dressed[k] == colors[k] for k in colors)
    assert page.evaluate("FarmLife.get('streetGone')") == {'wilmington.west': True}
    assert len(page.evaluate("streetWalkers()")) == 1
    enter('austin')
    assert len(page.evaluate("streetWalkers()")) == 2
    enter('wilmington')
    assert len(page.evaluate("streetWalkers()")) == 1
    hold('right', 2000)
    assert 'dime' in page.locator('.street-editor').inner_text()
    press('[data-change=fight]')
    assert page.locator('.sb-team>div').count() == 1
    assert 'Change' in page.locator('.six-head').inner_text()
    press('[data-act-six=run]')
    check_return()
    assert len(page.evaluate('streetWalkers()')) == 1
    assert page.evaluate("FarmLife.get('streetLook')") == colors
    hold('left', 820)
    hold('right', 1500)
    press('[data-change=fight]')
    for _ in range(10):
        if page.locator('[data-act-six=continue]').is_visible():
            break
        press('[data-act-six=hit]')
        page.clock.fast_forward(2000)
        page.clock.fast_forward(2100)
    press('[data-act-six=continue]')
    check_return()
    assert page.evaluate("FarmLife.get('streetLook')") == colors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS every town center, waterfront and CFCC, walk-up editor, outfit, flee and return')
