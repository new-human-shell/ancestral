"""Conversations at the occupied dance cabinet and the next quarter."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = day['household'](browser, 16, 30, vacation=True)
    p.context.set_offline(True)
    p.emulate_media(reduced_motion='no-preference')
    ev = p.evaluate

    def click(key):
        day['click'](p, '#modal [data-choice="' + key + '"]')
        assert not errors, errors

    def choose(role):
        ev('if(modal.open)closeModal(); FarmKin.choose()')
        click('inside' if role == 'jason' else 'inside-' + role)

    def enter(friend):
        date, minute = slots[friend]
        day['preview_date'](p, date)
        day['preview'](p, minute)
        ev("FarmGame.visitPlace('food-games','dance')")
        dance()
        assert 'Talk to ' + friend.title() in ev('modal.innerText')

    def dance():
        day['walk'](p, 'look', 'dance', 'modal')
        assert not errors, errors

    def floor():
        # The two paths across the carpet are clear before and after the exit.
        return ev("""()=>{
          const c=document.createElement('canvas');
          FarmGame.roomPlan(c);
          return [131,180].map(x=>Array.from(c.getContext('2d').getImageData(x,145,29,44).data)
            .reduce((a,b)=>(a*31+b)>>>0,0));
        }""")

    choose('jason')
    slots = ev("""()=>{
      const slots={};
      for(let d=1;d<20;d++)for(let minutes=960;minutes<1080;minutes+=30){
        const t={...FarmDay.time(),year:2004,month:9,day:d,minutes,preview:true},s=FarmTilt.state(t);
        if(s.partner)slots[s.friend]??=['2004-10-'+String(d).padStart(2,'0'),minutes];
      }
      return slots;
    }""")
    enter('jarrod')
    click('talk')
    assert 'younger self' in ev('modal.innerText')
    ev('closeModal()')
    dance()
    click('partner')
    assert 'taking it on the road' in ev('modal.innerText')
    click('bye')
    assert ev('FarmTilt.state().playing')

    for friend, answer, reaction in [('judy', 'yes', 'laughs'), ('mandi', 'no', 'Oh.')]:
        enter(friend)
        click('partner')
        assert 'famous' in ev('modal.innerText')
        before = floor()
        click(answer)
        assert reaction in p.locator('#farm-context').inner_text()
        p.clock.run_for(1200)
        assert all(a != b for a, b in zip(before, floor()))
        p.clock.run_for(2600)
        assert floor() == before
        assert not ev('FarmTilt.state().playing')
        ev("FarmGame.visitPlace('food-games','dance')")
        dance()
        click('select')
        click('launch')
        assert 'one quarter' in ev('modal.innerText')
        ev('closeModal()')

    choose('mei')
    enter('judy')
    click('partner')
    assert 'pretzel' in ev('modal.innerText')
    assert ev('FarmTilt.state().playing')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Tilt right pad, famous answers, paired departures and free cabinet')
