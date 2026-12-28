"""Four afternoons on the farm clock, witnessed or missed, and the same window at 28."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import importlib.util,os

spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)

def run(b):
    p,errors=farm.household(b,14,30)
    def go(*keys):
        for key in keys:
            farm.click(p,'[data-choice="'+key+'"]')
            assert not errors,errors
    def read():
        return p.locator('#modal').inner_text()
    def see(date,place='kitchen'):
        if p.evaluate('modal.open'):farm.click(p,'#modal .close')
        farm.click(p,'#farm-clock')
        p.evaluate("""date=>{document.querySelector('#farm-preview-date').value=date;
                        document.querySelector('#farm-apply-date').click()}""",date)
        p.clock.run_for(100)
        p.evaluate('place=>FarmLife.open(place)',place)
        go('afternoon')

    # The project exists before any visit to the table. Nothing here requires a player choice.
    farm.preview(p,960)
    see('2026-12-31','traces')
    assert 'Same time tomorrow?' in read()
    go('before','before','before')
    assert 'Jason was out' in read()
    go('leave')
    assert p.evaluate("FarmLife.get('afternoon',null)===null")
    see('2026-12-28')
    go('sort','color','pass')
    see('2026-12-29','traces')
    assert 'violet' in read()
    go('hold','turn','look')
    see('2026-12-30')
    go('tail','scrap','cut')
    see('2026-12-31')
    assert 'violet fish' in read()
    go('sit')
    assert 'spoon' in read()
    p.reload()
    p.clock.run_for(250)
    p.evaluate("FarmLife.open('years')")
    go('age28')
    p.evaluate("FarmLife.open('phone')")
    go('afternoon','sit')
    assert 'violet' in read()
    initial=p.locator('canvas.life-pixel').evaluate('c=>c.toDataURL()')
    go('turn','turn','turn')
    p.clock.run_for(810)
    assert 'Ramya’s handle' in read()
    assert initial!=p.locator('canvas.life-pixel').evaluate('c=>c.toDataURL()')
    go('look')
    assert 'round tail' in read()
    go('first')
    assert 'Jason was out' in read()
    assert not p.locator('[data-choice=sort]').count()
    p.evaluate("FarmLife.start({profile:{id:'guest',name:'Guest'},visiting:true});FarmLife.open('afternoon')")
    assert 'curtains are drawn' in read()
    assert not errors,errors
    p.close()

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    run(b)
    b.close()
print('PASS kitchen window, four dates, independent progress, handmade choices and grown Luna')
