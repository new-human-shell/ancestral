"""Select, scene search and disposable college routes, including every guest."""
from pathlib import Path
import os
import runpy

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=day['household'](browser,11,0,vacation=True)
    p.context.set_offline(True)
    p.set_default_timeout(3800)
    ev=p.evaluate
    def step():
        p.clock.run_for(160)
        assert not errors,errors
    ev("""()=>{
      FarmLife.set('sixMusic','silent');
      window.original=()=>JSON.stringify([FarmLife.get('sixFeetApart'),FarmLife.get('sixFeetApartManual')]);
      for(const [i,key] of ['sixFeetApart','sixFeetApartManual'].entries()) FarmLife.set(key,
        {phase:'adventure',map:i+1,seen:i+1,done:[10],wins:[],items:[],wear:{},falls:0});
      window.initialStory=original();
    }""")
    p.locator('#farm-select').tap()
    step()
    for k,letter in [('zl','L'),('zr','R')]:
        assert p.locator('#farm-'+k).inner_text()==letter
    p.locator('#st [data-st-tab=narrative]').tap()
    step()
    if os.getenv('SNAPS'):
        p.screenshot(path=Path(os.environ['SNAPS'])/'narrative.png')
    keys=ev("""[...modal.querySelectorAll('#st [data-destination]')].map(b=>b.dataset.destination)""")
    guests=ev("FarmSixCollegeGrid.guests")
    assert len(keys)==len(set(keys)) and len(keys)>=85,keys
    for term,key in [('Harvard','high'),('Chapel Hill','guest-judy'),('Jeff Keller','guest-jeff-keller'),
                     ('Magus','storm'),('Jared','opening'),('Rolling Rice','school')]:
        p.locator('#st [type=search]').fill(term)
        step()
        assert p.locator('#st [data-destination="story-'+key+'"]').count(),(term,ev("modal.innerText"))
    # Go through the same rendered destinations, including every available
    # optional eighth student. No test can write either live save slot.
    for key in ['school','storm','center','nameless','wing','street','opening']+['guest-'+id for id in guests]:
        if key!='school':
            ev("FarmSpaceTime.open('narrative')")
            step()
        button='#st [data-destination="story-'+key+'"]'
        if key=='school':p.locator(button).tap()
        else:p.locator(button).evaluate('b=>b.click()')
        step()
        assert ev("!!modal.querySelector('.six-pct[data-test]')"),(key,ev('modal.innerText'))
        if key.startswith('guest-'):
            assert ev("!!modal.querySelector('[data-college=arrival]')"),(key,ev('modal.innerText'))
        ev("modal.querySelector('[data-exit]').click()")
        step()
        assert ev("initialStory===original()"),key
    p.context.close()
