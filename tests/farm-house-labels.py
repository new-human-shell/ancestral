"""Check the actual signs on Homestead Lane, including a move and a renamed house."""
import importlib.util, os
from pathlib import Path
from playwright.sync_api import sync_playwright
import farm
spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
day=importlib.util.module_from_spec(spec)
spec.loader.exec_module(day)


def verify(p,width,height,shot):
    p.set_viewport_size({'width':width,'height':height})
    p.clock.run_for(250)
    signs=p.locator('.farm-house-tag')
    assert signs.count()
    area=p.locator('.farm-stage').bounding_box()
    boxes=sorted((label.bounding_box() for label in signs.all()),key=lambda b:b['x'])
    left=area['x']
    for box in boxes:
        assert box['x']>=left and box['y']>=area['y'],(box,area)
        left=box['x']+box['width']
    assert left<=area['x']+area['width'],(boxes,area)
    if os.getenv('HOUSE_SHOTS'):p.screenshot(path=f'/tmp/house-{shot}-{width}.png')
    return signs.all_inner_texts()


def run(browser):
    p,errors=day.household(browser,10,0)
    for w,h in [(320,640),(390,844),(844,390)]:
        signs=verify(p,w,h,'story')
        assert any(all(name in sign for name in ['Rabbit’s Howse','Jason','Mei','Ramya','Luna']) for sign in signs),signs
    assert len(signs)==2 and 'Susie & Mark’s house' in signs,signs
    p.locator('.farm-house-tag').filter(has_text='Susie').tap()
    for _ in range(24):
        p.clock.run_for(400)
        if day.data(p)['area']=='parents':break
    assert day.data(p)['area']=='parents' and not p.locator('.farm-house-tag').count()
    p.evaluate("FarmGame.visitPlace('town')")
    p.clock.run_for(150)
    assert day.data(p)['area']=='town' and not p.locator('.farm-house-tag').count()
    assert not errors,errors
    p.close()

    p,_=farm.connect(browser)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.clock.install()
    p.goto((farm.ASSETS/'index.html').as_uri())
    assert 'Avery, Rowan, Piper' in verify(p,390,844,'family')[0]
    p.evaluate("""()=>{
        state.farm={version:1,names:{home:'Juniper Cottage','kin:ellis':'The Hill'},residence:{piper:'kin:ellis'}};
        save()
    }""")
    p.reload()
    signs=verify(p,844,390,'edit')
    assert any('Juniper Cottage' in s and 'Avery, Rowan' in s and 'Piper' not in s for s in signs),signs
    assert any('The Hill' in s and 'Piper, Ellis' in s for s in signs),signs
    p.evaluate("FarmGame.standWhere({scene:'outside',x:-205,y:140,face:'left'})")
    signs=verify(p,320,568,'west')
    assert 'The Hill' in signs[0] and 'Piper, Ellis' in signs[0]
    p.locator('.farm-house-tag').filter(has_text='The Hill').tap()
    p.clock.run_for(1500)
    assert farm.scene(p)['houseId']=='kin:ellis'
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:
            run(b)
    print('Homestead signs passed for family and story houses, portrait, landscape and custom assignments.')
