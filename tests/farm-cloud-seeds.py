"""The seed packet is a walkable object, with one local inventory debit per crop."""
import os
from pathlib import Path
import runpy
from ways import reveal

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = day['household'](browser, 10, 5)
    p.context.set_offline(True)
    p.set_viewport_size(dict(width=320, height=568))
    p.set_default_timeout(4000)
    p.set_default_navigation_timeout(45000)
    ev = p.evaluate

    def step(ms=140):
        p.clock.run_for(ms)
        assert not errors, errors

    def shot(name):
        if os.getenv('SNAPS'):
            p.screenshot(path=Path(os.environ['SNAPS']) / (name+'.png'))

    def bag():
        return ev("FarmLife.get('yard').stuff")

    def packets():
        return ev("FarmGame.inspect().targets.filter(t=>t.kind==='seeds')")

    def tap(packet):
        rect = p.locator('#farm-canvas').bounding_box()
        cam = ev('FarmGame.inspect().camera')
        x = rect['x'] + (packet['x']-cam['x'])*rect['width']/cam['w']
        y = rect['y'] + (packet['y']-cam['y']-11)*rect['height']/cam['h']
        p.touchscreen.tap(x, y)
        step(1400)

    def bed(tool):
        ev("""tool=>{
            FarmYard.choose(tool);
            FarmYard.use(FarmGame.inspect().targets.find(t=>t.id==='soil:10:181'));
        }""", tool)
        step()

    def stage():
        return ev("FarmYard.visual({id:'soil:10:181',resource:'soil'}).stage")

    def choose(choice):
        b=p.locator('#modal [data-choice="'+choice+'"]')
        reveal(p,b)
        b.tap()
        step()

    # New gardens get their first packet from YHWH.
    assert p.inner_text('[data-tool=seeds] small') == '0'
    ev("""()=>{
        window.lines=new Set();
        const d=document.getElementById('farm-canvas').getContext('2d'),write=d.fillText;
        d.fillText=function(s,...args){lines.add(s);return write.call(this,s,...args);};
    }""")
    ev("FarmLife.set('yard',{stuff:{fish:1,seeds:0}})")
    bed('seeds')
    choose('summon')
    step(1100)
    assert not packets() and bag()['seeds'] == 0
    shot('fall')
    step(850)
    [packet] = packets()
    assert bag()['seeds'] == 0
    assert p.get_by_role('button', name='Collect 3 seeds').is_visible()
    shot('landed')
    tap(packet)
    assert not packets() and bag() == dict(fish=1,seeds=3)
    assert p.inner_text('[data-tool=seeds] small') == '3'
    assert ev("FarmLife.get('yard').seedKinds")==dict(carrot=1,wild=1,sunflower=1)
    step(4300)
    shot('promise')
    assert 'Abe, count the stars. That’s how your seed is going to be.' in ev("[...lines].join(' ')"),ev("[...lines]")
    ev("FarmGame.summonYahweh()")
    step(7500)
    shot('stars')
    assert 'You’re going to need more dirt.' in ev("[...lines].join(' ')"),ev("[...lines]")
    ev("FarmGame.summonYahweh()")
    step(7500)
    assert 'I kept my end of the covenant.' in ev("[...lines].join(' ')"),ev("[...lines]")
    bed('seeds')
    assert not p.locator('[data-choice=pumpkin]').count()
    choose('sunflower')
    assert bag()['seeds'] == 2 and stage() == 'seed'
    bed('can')
    p.clock.fast_forward(16000)
    step()
    assert stage() == 'sprout'
    p.clock.fast_forward(46000)
    step()
    assert stage() == 'ripe'
    bed('sickle')
    assert bag()['sunflower'] == 1 and bag()['seeds'] == 2 and stage() == 'bare'
    p.reload()
    step(300)
    assert bag()['seeds'] == 2
    assert ev("FarmLife.get('yard').seedKinds")==dict(carrot=1,wild=1,sunflower=0)
    assert ev('FarmYard.addSeeds(4)') and bag()['seeds'] == 6
    assert not ev('FarmYard.addSeeds(-1)') and bag()['seeds'] == 6

    # The City has its own rain and enough seeds for more than one garden.
    ev("FarmLondon.travel('moorgate');FarmGame.summonYahweh()")
    step(2100)
    shot('city-day')
    [packet] = packets()
    assert p.get_by_role('button', name='Collect 12 seeds').is_visible()
    tap(packet)
    assert bag()['seeds'] == 18
    day['preview'](p,1380)
    step(350)
    shot('city-night')
    assert ev('FarmDay.time().night')
    ev("FarmGame.visitPlace('beijing-home');FarmGame.summonYahweh()")
    step(2300)
    [packet] = packets()
    shot('indoors')
    # Walking over the packet also works without a tap.
    player=ev('FarmGame.inspect().player')
    key='ArrowRight' if packet['x']>player['x'] else 'ArrowLeft'
    p.keyboard.down(key)
    step(540)
    p.keyboard.up(key)
    assert bag()['seeds'] == 21 and not packets()
    # Each new crop can be planted, watered and harvested. A dry bed
    # cannot generate another packet when the player's bag runs out.
    ev("FarmGame.lane()")
    step()
    for crop in ['carrot','wild','pumpkin','tomato']:
        ev("FarmLife.set('yard',{...FarmLife.get('yard'),energy:12,water:5})")
        n=bag()['seeds']
        kind=ev("key=>FarmLife.get('yard').seedKinds[key]",crop)
        bed('seeds')
        choose(crop)
        assert bag()['seeds']==n-1 and ev("key=>FarmLife.get('yard').seedKinds[key]",crop)==kind-1
        bed('can')
        p.clock.fast_forward(61000)
        step()
        assert stage()=='ripe'
        bed('sickle')
        assert bag()[crop]==1

    ev("FarmGame.lane(); FarmLife.set('yard',{stuff:{seeds:0}})")
    step()
    bed('seeds')
    assert not p.locator('[data-choice=glean]').count()
    assert p.locator('[data-choice=summon]').is_visible()
    assert bag()['seeds'] == 0 and stage() == 'bare'
    assert not errors, errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS seed pickup, inventory, planting, sprout, harvest, saved seeds, London rain and indoor call')
