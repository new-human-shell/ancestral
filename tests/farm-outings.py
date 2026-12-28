"""Walk to the new town locations with real collision/pathfinding and UI."""
from pathlib import Path
from datetime import datetime,timezone
import os,importlib.util
from playwright.sync_api import sync_playwright
spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec);spec.loader.exec_module(farm)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    p,errors=farm.household(browser,14,0)
    farm.walk(p,'portal','town','town')
    assert {'panera','school','heb','ihop'} <= {x['id'] for x in farm.data(p)['targets']}
    farm.walk(p,'portal','heb','heb',25000)
    farm.walk(p,'look','groceries','modal')
    farm.click(p,'[data-order="0"]')
    assert p.evaluate('state.farm.pantry')==['Apples']
    farm.click(p,'#modal .close')
    farm.walk(p,'portal','bbq','bbq',25000)
    farm.walk(p,'work','work','work')
    farm.click(p,'#farm-action')
    assert 'H-E-B BBQ' in p.locator('.pixel-laptop-top').inner_text()
    farm.click(p,'#modal .close')
    farm.back(p)
    farm.walk(p,'look','order','modal')
    farm.click(p,'[data-order="0"]')
    assert 'Chicken tenders' in p.evaluate('state.farm.pantry')
    farm.click(p,'#modal .close')
    farm.walk(p,'portal','exit','heb')
    farm.walk(p,'look','pharmacy','modal')
    assert '22nd' in p.locator('#modal').inner_text()
    farm.click(p,'#modal .close')
    farm.walk(p,'portal','exit','town')
    farm.walk(p,'portal','ihop','ihop',24000)
    farm.walk(p,'look','ketchup','modal')
    assert 'KATCHUP' in p.locator('#modal').inner_text()
    farm.click(p,'#extra-ketchup')
    assert 'CATCHUP' in p.locator('#modal').inner_text()
    farm.click(p,'#modal .close')
    farm.walk(p,'work','work','work')
    farm.click(p,'#farm-action')
    assert 'IHOP' in p.locator('.pixel-laptop-top').inner_text()
    farm.click(p,'#modal .close')
    farm.back(p)
    farm.walk(p,'portal','exit','town')
    farm.walk(p,'portal','lane','outside',30000)
    farm.walk(p,'door','home','rabbit')
    farm.preview(p,1245)
    farm.walk(p,'bed','king','bed')
    farm.click(p,'#farm-action')
    assert p.locator('[data-channel]').count()==4
    def screen():
        # Inspect only the bedroom screen so a moving actor cannot mask a frozen show.
        return p.evaluate('''()=>{
            const {camera,blocks}=FarmGame.inspect(),set=blocks.find(b=>b.key==='television');
            const ctx=document.querySelector('#farm-canvas').getContext('2d');
            const pixels=ctx.getImageData(set.x+3-camera.x,set.y-22-camera.y,set.w-6,22);
            return Array.from(new Uint32Array(pixels.data.buffer));
        }''')
    thumbnails=p.locator('.farm-tv-thumb').evaluate_all('nodes=>nodes.map(c=>c.toDataURL())')
    assert len(set(thumbnails))==4
    p.clock.run_for(3300)
    closeups=p.locator('.farm-tv-thumb').evaluate_all('nodes=>nodes.map(c=>c.toDataURL())')
    assert len(set(thumbnails[:3]+closeups[:3]))==6
    # Nothing may escape the bezel, even when the scenery and characters scroll.
    assert p.evaluate('''()=>{
        let inside=true;
        const brush={
          rect(x,y,w,h){inside &&= x>=0&&y>=0&&x+w<=40&&y+h<=22;},
          ellipse(x,y,w,h){inside &&= x-w>=0&&y-h>=0&&x+w<40&&y+h<22;}
        };
        for(let channel=0;channel<3;channel++)
          for(let i=0;i<600;i++)FarmOutings.drawTV(brush,0,0,channel,i/60);
        return inside;
    }''')
    for i,name in enumerate(['SpongeBob SquarePants','South Park','Harry Potter','Quiet sailboats']):
        button=f'[data-channel="{i}"]'
        assert name in p.locator(button).inner_text()
        farm.click(p,button)
        assert p.evaluate('FarmOutings.adultShow().name')==name
        if i==0:assert p.evaluate('FarmOutings.adultShow().title')=='Deep-sea Diner'
        if i<3:
            frame=screen()
            p.clock.run_for(510)
            assert frame!=screen(),name
        farm.click(p,'#farm-action')
        assert p.locator(button).get_attribute('aria-pressed')=='true'
    farm.click(p,'#farm-tv-off')
    off=screen()
    p.clock.run_for(510)
    assert off==screen() and p.evaluate('FarmOutings.adultShow().on') is False
    assert not errors,errors
    browser.close()
    print('PASS H-E-B grocery, BBQ menu and laptop, pharmacy, IHOP ketchup and laptop, bedroom TV')
