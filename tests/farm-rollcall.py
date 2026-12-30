"""Find a friend, meet a pair. Looking up a day never changes the household clock."""
import os
import runpy
from pathlib import Path
from ways import reveal, desk_drawer, follow_home_note
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def run(browser):
    p,errors=farm["household"](browser,10,30)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    p.set_viewport_size({"width":340,"height":720})
    p.emulate_media(reduced_motion="no-preference")
    def check():
        assert not errors,errors
        issue=p.evaluate("""()=>modal.open&&(modal.innerText.includes('undefined')||
          modal.scrollWidth>modal.clientWidth+2||
          [...modal.querySelectorAll('button')].some(q=>q.scrollWidth>q.clientWidth+3))""")
        assert not issue,p.evaluate("""()=>[modal.scrollWidth,modal.clientWidth,modal.innerText,[...modal.querySelectorAll('button')].filter(b=>b.scrollWidth>b.clientWidth+3).map(b=>b.innerText)]""")
    def tap(selector):
        btn=p.locator('#modal '+selector)
        assert btn.count()==1,(selector,p.evaluate("modal.innerText"),errors)
        reveal(p, btn)
        btn.evaluate("b=>b.scrollIntoView({block:'center',behavior:'instant'})")
        r=btn.bounding_box()
        p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
        p.clock.run_for(83)
        check()
    def pick(*keys):
        for k in keys:tap(f'[data-choice="{k}"]')
    def directory():
        desk_drawer(p, farm['walk'])
        tap('button[data-app=people]')
        pick('whos-out')
    directory()
    assert p.locator('#modal [data-friend]').count()==40
    tap('[data-area="0"]')
    assert p.locator('#modal [data-friend]').count()==7
    tap('[data-day="1"]')
    p.locator('#modal input[type=range]').evaluate("s=>{s.value=1170;s.dispatchEvent(new Event('input'))}")
    assert not p.evaluate('FarmDay.time().preview')
    tap('[data-day="0"]')
    p.locator('#modal input[type=search]').fill('deb')
    assert p.locator('#modal [data-friend]').count()==1
    tap('[data-friend=debbie]')
    pick('star','times','tomorrow','previous','person','friends','pair-breezy')
    assert 'wash house' in p.evaluate("modal.innerText").lower()
    assert not p.evaluate('FarmDay.time().preview')
    pick('both')
    assert p.evaluate("FarmGame.inspect().area")=='row-wash'
    assert p.evaluate("['row:breezy','row:debbie'].every(k=>FarmGame.inspect().actors.some(a=>a.id===k))")
    assert not p.evaluate('FarmDay.time().preview')
    p.reload()
    p.clock.run_for(490)
    directory()
    tap('[data-rolltab="2"]')
    assert p.evaluate('FarmGame.isOpen()')
    assert p.locator('#modal [data-friend]').count()==1
    tap('[data-friend=debbie]')
    pick('friends','pair-jenni','walk')
    assert p.locator('#modal [data-choice=begin]').count()==1
    pick('begin')
    p.evaluate("FarmLife.open('whos-out')")
    p.clock.run_for(150)
    assert p.evaluate("FarmGame.isOpen() && FarmRollTimes.own()")
    keys=p.evaluate("FarmRollTimes.F.keys")
    assert len(keys)==40
    for k in keys:
        # A local wait can only move forward. Find the next meeting
        # from the previous one, not from the start of the entire tour.
        date=p.evaluate("FarmRollTimes.now()")
        slot=p.evaluate("([k,n])=>FarmRollTimes.windowFor(k,n)", [k,date])
        assert slot and slot["room"],k
        p.evaluate("([k,when])=>FarmRollTimes.visit(k,when)",[k,slot['at']])
        p.clock.run_for(124)
        assert not errors,errors
        s=p.evaluate("FarmGame.inspect()")
        assert s['area']==slot['room'] and any(a['id']==slot['actor'] for a in s['actors']),(k,s['area'],slot['room'],[a["id"] for a in s['actors']],p.evaluate('[FarmGame.isOpen(),FarmDay.time(),modal.innerText.slice(0,160)]'))
    p.evaluate("FarmLife.open('whos-out')")
    check()
    assert p.evaluate('FarmDay.time().preview')
    pick('present')
    follow_home_note(p)
    assert p.evaluate("!FarmDay.time().preview && FarmGame.inspect().area==='rabbit'")
    assert not errors,errors
    p.close()


if __name__=="__main__":
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),args=["--no-sandbox"]) as browser:
            run(browser)
    print("PASS board, no clock drift, 40 actual meetings, two friends, saved star, touch and reload.")
