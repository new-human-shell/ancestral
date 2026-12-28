"""The porch sign is a world prop. Its wording follows the current assignment."""
import importlib.util, os
from pathlib import Path
from playwright.sync_api import sync_playwright
import farm
spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
day=importlib.util.module_from_spec(spec)
spec.loader.exec_module(day)

def read(p,index=0):
    sign=[s for s in day.data(p)['targets'] if s['kind']=='sign'][index]
    assert not p.locator('.farm-house-tag,.farm-caption').count()
    if index==0:
        assert p.locator('.porch-post').first.inner_text()==''
        p.locator('.porch-post').first.tap()
        for _ in range(30):
            p.clock.run_for(140)
            if p.evaluate('modal.open'):break
    else:day.walk(p,'sign',sign['id'],'modal')
    assert p.locator('#modal').get_attribute('data-kind')=='life-sign'
    p.clock.run_for(1000)
    return p.locator('#modal').inner_text()

def run(browser):
    for w,h in [(320,640),(390,844),(844,390)]:
        p,errors=day.household(browser,10,0)
        p.set_viewport_size({'width':w,'height':h})
        p.clock.run_for(210)
        if os.getenv('HOUSE_SHOTS'):p.screenshot(path=f'/tmp/porch-{w}.png')
        words=read(p)
        assert all(n in words for n in ['Rabbit’s Howse','Jason','Mei','Ramya','Luna']),words
        if os.getenv('HOUSE_SHOTS'):p.screenshot(path=f'/tmp/read-{w}.png')
        p.evaluate('closeModal()')
        # The parents live in Wilmington now, not next door in Austin.
        assert len(day.data(p)['doors'])==1
        p.evaluate("FarmTowns.walk('wilmington')")
        door=next(t for t in day.data(p)['targets'] if t['id']=='family-nc')
        assert 'FAMILY' in door['label'],door
        day.walk(p,'portal','family-nc','neighbor-street')
        day.walk(p,'portal','family-nc','parents')
        assert not p.locator('.porch-post').count()
        assert not errors,errors
        p.close()
    p,_=farm.connect(browser)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.clock.install()
    p.goto((farm.ASSETS/'index.html').as_uri())
    assert 'Avery, Rowan, Piper' in read(p)
    p.evaluate("""()=>{
        state.farm={version:1,names:{home:'Juniper Cottage','kin:ellis':'The Hill'},residence:{piper:'kin:ellis'}};
        save()
    }""")
    p.reload()
    words=read(p)
    assert 'Juniper Cottage' in words and 'Avery, Rowan' in words and 'Piper' not in words,words
    p.evaluate('closeModal()')
    words=read(p,1)
    assert 'The Hill' in words and 'Piper, Ellis' in words,words
    assert not errors,errors
    p.close()
if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:run(b)
    print('PASS readable porch posts, changed households, renamed houses and knocking on doors')
