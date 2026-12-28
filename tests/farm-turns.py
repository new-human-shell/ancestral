"""The local cast, shared clock and controller handoff. No relay needed."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def open_pair(browser, role, hour, *, date=7, vacation=False):
    p, errors = day['household'](browser, hour, day=date, vacation=vacation)
    # Simulate the presence adapter, keeping the real owner, scene, clock,
    # family, movement, interaction and rendering code in place.
    p.evaluate("""([role,hour,date])=>{
      window.testPeer=role==='ramya'?'jason':'ramya';
      window.testLinked=true;window.friendPlace='';
      window.testGuest={id:'porch:'+testPeer,role:testPeer,kind:'person',person:Homestead.actor(testPeer),
        online:true,face:'down',anchor:{fixed:true},x:71,y:157};
      FarmTogether.worldId=()=>testLinked?'porch-test':'';
      FarmTogether.partner=k=>testLinked&&k===testPeer;
      FarmTogether.peerRole=()=>friendPlace?testPeer:'';
      FarmTogether.companion=where=>friendPlace&&friendPlace===where?testGuest:null;
      window.FarmWorld={...window.FarmWorld,now:()=>new Date(2026,11,date,hour,0)};
      const me={...Homestead.actor(role),story:false,id:'my-avatar'};
      window.emptyHouses=[{id:'home',name:'My house',residents:[]}];
      FarmGame.open({profile:me,houses:emptyHouses});
    }""", [role, hour, date])
    p.clock.run_for(120)
    assert not errors, errors
    return p, errors


def verify(p, ids):
    p.clock.run_for(190)
    actual = p.evaluate("""()=>{
       const g=FarmGame.inspect(),of=arr=>arr.filter(x=>x.role===testPeer||x.label===FarmLife.names[testPeer]).map(x=>x.id);
       return [of(g.actors),of(g.targets)];
    }""")
    assert actual == [ids, ids], (actual, ids, day['data'](p)['place'])


def exercise(browser):
    for role, date in [('ramya', 7), ('jason', 8)]:
        p, errors = open_pair(browser, role, 9, date=date)
        testPeer = p.evaluate("testPeer")
        routine = p.evaluate("FarmGame.routineFor(testPeer)")
        assert routine['place'] == 'panera' and routine['activity']
        assert p.evaluate("FarmGame.routineFor('unknown')===null")
        p.evaluate("FarmGame.goHome()")
        verify(p, [])
        p.evaluate("FarmGame.visitPlace('panera')")
        verify(p, ['story:' + testPeer])
        assert p.evaluate("FarmGame.inspect().actors.find(a=>a.role===testPeer).activity") == routine['activity']
        p.evaluate("FarmGame.walkTo({kind:'person',id:'story:'+testPeer});friendPlace='panera'")
        verify(p, ['porch:' + testPeer])
        p.clock.run_for(1700)
        assert not p.evaluate("modal.open")
        assert p.locator('.farm-name-tag[aria-label="Walk to '+testPeer.title()+'"]').count() == 1
        p.evaluate("FarmGame.walkTo({kind:'person',id:'porch:'+testPeer});friendPlace='outside'")
        verify(p, [])
        assert p.locator('.farm-name-tag[aria-label="Walk to '+testPeer.title()+'"]').count() == 0
        p.clock.run_for(1200)
        assert p.evaluate("!modal.open && FarmGame.inspect().near?.role!==testPeer")
        p.evaluate("friendPlace=''")
        verify(p, ['story:' + testPeer])
        day['walk'](p, 'person', 'story:' + testPeer, 'modal')
        assert p.locator('[data-choice=porch-write]').count() == 1
        p.evaluate("friendPlace='outside'")
        verify(p, [])
        assert not p.evaluate("modal.open")
        p.evaluate("friendPlace='';FarmGame.visitPlace('apartment')")
        assert p.evaluate("FarmGame.inspect().targets.some(a=>a.id==='past:first-jason'&&a.kind==='look')")
        assert not p.evaluate("FarmGame.inspect().actors.some(a=>a.label==='Jason')")
        p.evaluate("FarmGame.goHome();testLinked=false;FarmGame.recast()")
        verify(p, [])
        assert p.evaluate("emptyHouses[0].residents.length===0")
        assert not errors, errors
        p.close()

    for role, hour, date, vacation, expected in [
        ('jason', 14, 28, True, 'parents-up'), ('ramya', 14, 28, True, 'parents'),
        ('jason', 9, 7, False, 'panera'), ('ramya', 9, 8, False, 'panera'),
        ('ramya', 21, 7, False, 'ihop'), ('jason', 23, 7, False, 'rabbit')
    ]:
        p, errors = open_pair(browser, role, hour, date=date, vacation=vacation)
        assert p.evaluate("FarmGame.routineFor(FarmLife.role).place") == expected
        assert p.evaluate("!FarmGame.takeTurn(testPeer) && FarmGame.takeTurn(FarmLife.role)"), role
        assert day['data'](p)['area'] == expected
        assert p.evaluate("!FarmGame.takeTurn(FarmLife.role) && !FarmGame.inspect().actors.some(a=>a.role===FarmLife.role)")
        assert not errors, errors
        p.close()

    p, errors = open_pair(browser, 'ramya', 14, date=28, vacation=True)
    assert p.evaluate("FarmGame.routineFor('jason')") == {'place':'parents-up','activity':'Working on Ancestral'}
    p.evaluate("FarmDay.previewMoment(Date.UTC(2016,9,1,12)/60000)")
    assert p.evaluate("!FarmGame.takeTurn('ramya') && FarmGame.inspect().time.year===2016")
    p.evaluate("""()=>{
      const card={...Homestead.actor('jason'),id:'card',story:false};
      FarmGame.refresh({houses:[...emptyHouses,{id:'his-home',name:'Jason',residents:[card,{...card,id:'extra'}]}]});
      FarmGame.goHome();
    }""")
    verify(p,['card'])
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox'])
        exercise(browser)
        browser.close()
    print("PASS shared households, handoff, daily work and time travel")
